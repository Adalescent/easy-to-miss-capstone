import "server-only";
import { randomBytes } from "node:crypto";
import { db } from "./db";
import {
  LIMITS, checkUsername, defaultUsername, findRuleBreaks, findSensitive, mentionsCrisis,
  countWords, countParagraphs, tidyPost, tidyReply,
} from "../moderation";
import { REACTION_IDS } from "../../data/reactions";
import { bump } from "../stats/store";

/*
  The rules of the Experiences page, enforced on the server.

  Data (all in Redis, keys start with "exp:"):
    exp:user:<uid>            a visitor: username, rules agreement, strikes, block
    exp:uname:<name>          makes each username unique
    exp:post:<id>             a post        exp:posts:public / exp:posts:pending  (lists, newest last)
    exp:userposts:<uid>       a visitor's own posts
    exp:reply:<id>            a reply       exp:replies:<postId>
    exp:flag:<id>             something for the admin to look at   exp:flags:open
    exp:appeal:<id>           an appeal     exp:appeals:open, exp:appealimg:<id> (the screenshot)
    exp:blocked               people who are blocked right now
*/

export const RULES_VERSION = 1;
export const TEMP_BLOCK_HOURS = 24;
const PAGE = 10;
const MAX_REPLIES = 100;
const FLAG_KEEP_DAYS = 180;

export class RuleError extends Error {
  constructor(message, extra = {}) {
    super(message);
    this.extra = extra;
  }
}
const fail = (message, extra) => { throw new RuleError(message, extra); };

const id = () => randomBytes(9).toString("base64url");
const now = () => Date.now();
const k = {
  user: (u) => `exp:user:${u}`,
  uname: (n) => `exp:uname:${n.toLowerCase()}`,
  post: (p) => `exp:post:${p}`,
  pub: "exp:posts:public",
  pending: "exp:posts:pending",
  userPosts: (u) => `exp:userposts:${u}`,
  reply: (r) => `exp:reply:${r}`,
  replies: (p) => `exp:replies:${p}`,
  flag: (f) => `exp:flag:${f}`,
  flags: "exp:flags:open",
  appeal: (a) => `exp:appeal:${a}`,
  appeals: "exp:appeals:open",
  appealImg: (a) => `exp:appealimg:${a}`,
  blocked: "exp:blocked",
  reported: (u, item) => `exp:reported:${u}:${item}`,
  rate: (bucket, who) => `exp:rate:${bucket}:${who}`,
};

/* ---------------- people ---------------- */

export function blockState(user) {
  if (!user) return { blocked: false };
  if (user.permanent) return { blocked: true, permanent: true };
  if (user.blockedUntil && user.blockedUntil > now()) return { blocked: true, permanent: false, until: user.blockedUntil };
  return { blocked: false };
}

export async function getUser(uid) {
  return uid ? db().get(k.user(uid)) : null;
}

export function publicMe(user) {
  if (!user) return null;
  return {
    username: user.username,
    agreed: user.rulesVersion === RULES_VERSION,
    block: blockState(user),
    warned: Boolean(user.hadTempBlock),
    appeal: user.appealId ? { status: user.appealStatus } : null,
  };
}

async function rateLimit(bucket, who, max, seconds) {
  const key = k.rate(bucket, who);
  const n = await db().incr(key);
  if (n === 1) await db().expire(key, seconds);
  if (n > max) fail("That's a lot at once. Please wait a little and try again.", { code: "slow" });
}

/** First step: agree to the rules and pick a username (or get User_12345). */
export async function join(uid, ip, { username, agree }) {
  if (agree !== true) fail("Please read the rules and tick the box to agree first.");
  let user = await getUser(uid);
  // generous, because a whole class on school Wi-Fi can share one internet address
  if (!user) await rateLimit("join", ip, 60, 3600);
  const check = checkUsername(username);
  if (!check.ok) fail(check.reason, { field: "username" });

  if (user && user.username && (!check.value || check.value === user.username)) {
    user.rulesVersion = RULES_VERSION;
    user.agreedAt = now();
    await db().set(k.user(uid), user);
    return user;
  }
  if (user && user.username) fail("You already have a username on this device.", { field: "username" });

  let name = check.value;
  if (name) {
    if (!(await db().set(k.uname(name), uid, { nx: true }))) fail("Someone already has that username. Try adding a number or a word.", { field: "username" });
  } else {
    for (let i = 0; i < 20 && !name; i++) {
      const tryName = defaultUsername();
      if (await db().set(k.uname(tryName), uid, { nx: true })) name = tryName;
    }
    if (!name) fail("Couldn't make a username. Please try again.");
  }
  user = {
    id: uid, username: name, createdAt: now(), agreedAt: now(), rulesVersion: RULES_VERSION,
    strikes: [], hadTempBlock: false, blockedUntil: 0, permanent: false, appealId: null, appealStatus: null,
  };
  await db().set(k.user(uid), user);
  await bump({ "x:join": 1 });
  return user;
}

async function mustBeAllowed(uid) {
  const user = await getUser(uid);
  if (!user || user.rulesVersion !== RULES_VERSION) fail("Please read and agree to the rules first.", { code: "rules" });
  const b = blockState(user);
  if (b.blocked) fail(b.permanent ? "You're blocked from posting, replying and reacting." : "You're blocked from posting, replying and reacting for now.", { code: "blocked", block: b });
  return user;
}

/** A rule break: the first one is a warning and a 24-hour block, the next one is permanent. */
async function addStrike(user, { reason, words = [], text = "", where, by = "filter" }) {
  const at = now();
  let result;
  if (user.hadTempBlock) {
    user.permanent = true;
    user.blockedUntil = 0;
    result = "permanent";
  } else {
    user.hadTempBlock = true;
    user.blockedUntil = at + TEMP_BLOCK_HOURS * 3600 * 1000;
    result = "temporary";
  }
  const flagId = id();
  user.strikes = [...(user.strikes || []), { at, reason, where, flagId, result }].slice(-20);
  await db().set(k.user(user.id), user);
  await db().zadd(k.blocked, { score: at, member: user.id });
  await saveFlag({
    id: flagId, type: "rule", by, at, userId: user.id, username: user.username, reason, words,
    text: String(text).slice(0, 4000), where, result,
  });
  await bump({ "x:break": 1 });
  return { result, block: blockState(user) };
}

async function saveFlag(flag) {
  await db().set(k.flag(flag.id), { status: "open", ...flag }, { ex: FLAG_KEEP_DAYS * 86400 });
  await db().zadd(k.flags, { score: flag.at, member: flag.id });
}

async function checkRules(user, text, where) {
  const words = findRuleBreaks(text);
  if (words.length) {
    const s = await addStrike(user, { reason: "Used words that aren't allowed", words, text, where });
    fail(
      s.result === "permanent"
        ? "That wasn't posted because it broke the community rules again. You're now blocked from posting, replying and reacting. You can ask the site owner to review this."
        : `That wasn't posted because it broke the community rules (words that aren't allowed). This is your one warning: you can't post, reply or react for ${TEMP_BLOCK_HOURS} hours. If it happens again after that, the block is permanent.`,
      { code: "strike", strike: s.result, block: s.block, words },
    );
  }
}

/* ---------------- posts ---------------- */

function checkPostSize(text) {
  if (!text) fail("Write something first.");
  if (countWords(text) > LIMITS.postWords) fail(`Posts can be up to ${LIMITS.postWords} words.`);
  if (countParagraphs(text) > LIMITS.postParagraphs) fail(`Posts can be up to ${LIMITS.postParagraphs} paragraphs.`);
}

export async function createPost(uid, raw) {
  const user = await mustBeAllowed(uid);
  const text = tidyPost(raw);
  checkPostSize(text);
  await rateLimit("post", uid, 4, 3600);
  await checkRules(user, text, "post");
  const sensitive = findSensitive(text);
  const post = {
    id: id(), authorId: uid, username: user.username, text, createdAt: now(), editedAt: 0,
    sensitive, status: sensitive.length ? "pending" : "public",
  };
  await db().set(k.post(post.id), post);
  await db().zadd(post.status === "public" ? k.pub : k.pending, { score: post.createdAt, member: post.id });
  await db().zadd(k.userPosts(uid), { score: post.createdAt, member: post.id });
  await bump(post.status === "pending" ? { "x:post": 1, "x:pending": 1 } : { "x:post": 1 });
  return { post: shapePost(post, uid, []), crisis: mentionsCrisis(text) };
}

async function ownPost(uid, postId) {
  const post = await db().get(k.post(postId));
  if (!post) fail("That post isn't here anymore.", { code: "gone" });
  if (post.authorId !== uid) fail("Only the person who wrote a post can change it.", { code: "notyours" });
  return post;
}

export async function editPost(uid, postId, raw) {
  const user = await mustBeAllowed(uid);
  const post = await ownPost(uid, postId);
  const text = tidyPost(raw);
  checkPostSize(text);
  await rateLimit("edit", uid, 20, 3600);
  await checkRules(user, text, "edit");
  const sensitive = findSensitive(text);
  const nextStatus = sensitive.length ? "pending" : "public";
  if (nextStatus !== post.status) {
    await db().zrem(post.status === "public" ? k.pub : k.pending, post.id);
    await db().zadd(nextStatus === "public" ? k.pub : k.pending, { score: post.createdAt, member: post.id });
  }
  Object.assign(post, { text, sensitive, status: nextStatus, editedAt: now() });
  await db().set(k.post(post.id), post);
  return { post: shapePost(post, uid, await getReplies(post.id, uid)), crisis: mentionsCrisis(text) };
}

async function removePostData(post) {
  const replyIds = await db().zrange(k.replies(post.id), 0, -1);
  if (replyIds.length) await db().del(...replyIds.map(k.reply));
  await db().del(k.replies(post.id), k.post(post.id));
  await db().zrem(k.pub, post.id);
  await db().zrem(k.pending, post.id);
  await db().zrem(k.userPosts(post.authorId), post.id);
}

export async function deletePost(uid, postId) {
  const post = await ownPost(uid, postId); // deleting your own post is always allowed, even while blocked
  await removePostData(post);
  return { ok: true };
}

/* ---------------- replies ---------------- */

async function getReplies(postId, uid) {
  const ids = await db().zrange(k.replies(postId), 0, MAX_REPLIES - 1);
  if (!ids.length) return [];
  const list = await db().mget(...ids.map(k.reply));
  return list.filter(Boolean).map((r) => shapeReply(r, uid));
}

export async function addReply(uid, postId, { text: raw, emoji }) {
  const user = await mustBeAllowed(uid);
  const post = await db().get(k.post(postId));
  if (!post || post.status !== "public") fail("That post isn't open for replies.", { code: "gone" });
  if ((await db().zcard(k.replies(postId))) >= MAX_REPLIES) fail("This post has as many replies as it can hold.");
  await rateLimit("reply", uid, 30, 3600);
  let reply;
  if (emoji) {
    if (!REACTION_IDS.has(emoji)) fail("Pick one of the emoji shown.");
    reply = { kind: "emoji", emoji };
  } else {
    const text = tidyReply(raw);
    if (!text) fail("Write a reply or pick an emoji.");
    if (countWords(text) > LIMITS.replyWords) fail(`Replies can be up to ${LIMITS.replyWords} words.`);
    await checkRules(user, text, "reply");
    if (findSensitive(text).length) fail("Replies can't go into graphic detail. Please keep replies gentle and short.", { code: "sensitive" });
    reply = { kind: "text", text };
  }
  Object.assign(reply, { id: id(), postId, authorId: uid, username: user.username, createdAt: now() });
  await db().set(k.reply(reply.id), reply);
  await db().zadd(k.replies(postId), { score: reply.createdAt, member: reply.id });
  await bump(reply.kind === "emoji" ? { "x:react": 1, [`x:r:${reply.emoji}`]: 1 } : { "x:reply": 1 });
  return { reply: shapeReply(reply, uid) };
}

export async function deleteReply(uid, postId, replyId) {
  const reply = await db().get(k.reply(replyId));
  if (!reply || reply.postId !== postId) fail("That reply isn't here anymore.", { code: "gone" });
  if (reply.authorId !== uid) fail("Only the person who wrote a reply can delete it.", { code: "notyours" });
  await db().del(k.reply(replyId));
  await db().zrem(k.replies(postId), replyId);
  return { ok: true };
}

/* ---------------- reading ---------------- */

function shapePost(p, uid, replies) {
  return {
    id: p.id, username: p.username, text: p.text, createdAt: p.createdAt, editedAt: p.editedAt || 0,
    sensitive: p.sensitive || [], status: p.status, mine: Boolean(uid && p.authorId === uid), replies,
  };
}
function shapeReply(r, uid) {
  return {
    id: r.id, username: r.username, kind: r.kind, text: r.text || "", emoji: r.emoji || "",
    createdAt: r.createdAt, mine: Boolean(uid && r.authorId === uid),
  };
}

export async function feed(uid, offset = 0) {
  const ids = await db().zrange(k.pub, offset, offset + PAGE - 1, { rev: true });
  let pendingMine = [];
  if (uid && offset === 0) {
    const mineIds = await db().zrange(k.userPosts(uid), 0, 49, { rev: true });
    if (mineIds.length) {
      const mine = await db().mget(...mineIds.map(k.post));
      pendingMine = mine.filter((p) => p && p.status === "pending");
    }
  }
  const posts = ids.length ? (await db().mget(...ids.map(k.post))).filter(Boolean) : [];
  const all = [...pendingMine, ...posts];
  const shaped = await Promise.all(all.map(async (p) => shapePost(p, uid, p.status === "public" ? await getReplies(p.id, uid) : [])));
  const total = await db().zcard(k.pub);
  return { posts: shaped, hasMore: offset + PAGE < total, nextOffset: offset + PAGE };
}

/* ---------------- reports ---------------- */

export async function report(uid, { postId, replyId, why }) {
  const user = await getUser(uid);
  if (!user) fail("Please join first so the report can be counted.", { code: "rules" });
  const item = replyId ? `r:${replyId}` : `p:${postId}`;
  await rateLimit("report", uid, 20, 3600);
  if (!(await db().set(k.reported(uid, item), 1, { nx: true, ex: 90 * 86400 }))) return { ok: true, already: true };
  const target = replyId ? await db().get(k.reply(replyId)) : await db().get(k.post(postId));
  if (!target) fail("That isn't here anymore.", { code: "gone" });
  await saveFlag({
    id: id(), type: "report", at: now(), reporterId: uid, reporter: user.username,
    postId: target.postId || target.id, replyId: replyId || null, userId: target.authorId, username: target.username,
    text: (target.text || (target.emoji ? `[emoji: ${target.emoji}]` : "")).slice(0, 4000),
    why: String(why || "").slice(0, 300),
  });
  await bump({ "x:report": 1 });
  return { ok: true };
}

/* ---------------- appeals ---------------- */

const IMG = /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/;

export async function submitAppeal(uid, { said, meaning, why, image }) {
  const user = await getUser(uid);
  if (!user || !blockState(user).blocked) fail("You're not blocked, so there's nothing to appeal.");
  if (user.appealStatus === "open") fail("Your appeal is already waiting for the site owner.");
  await rateLimit("appeal", uid, 3, 86400);
  const clean = (v, n) => String(v || "").replace(/\r\n?/g, "\n").trim().slice(0, n);
  const entry = { said: clean(said, 1500), meaning: clean(meaning, 1500), why: clean(why, 1500) };
  if (!entry.meaning || !entry.why) fail("Please fill in what it meant and why your access should come back.");
  let hasImage = false;
  if (image) {
    if (!IMG.test(image) || image.length > 1_600_000) fail("The screenshot needs to be a PNG, JPG or WebP picture under about 1 MB.");
    hasImage = true;
  }
  const appeal = {
    id: id(), userId: uid, username: user.username, ...entry, hasImage, at: now(), status: "open",
    block: blockState(user), strikes: user.strikes || [],
  };
  if (hasImage) await db().set(k.appealImg(appeal.id), image, { ex: 180 * 86400 });
  await db().set(k.appeal(appeal.id), appeal);
  await db().zadd(k.appeals, { score: appeal.at, member: appeal.id });
  user.appealId = appeal.id;
  user.appealStatus = "open";
  await db().set(k.user(uid), user);
  await bump({ "x:appeal": 1 });
  return { ok: true };
}

/* ---------------- admin ---------------- */

async function many(zkey, keyFn, count = 100) {
  const ids = await db().zrange(zkey, 0, count - 1, { rev: true });
  if (!ids.length) return [];
  return (await db().mget(...ids.map(keyFn))).filter(Boolean);
}

export async function adminOverview() {
  const [pending, flags, appeals, blockedIds, recent, showing] = await Promise.all([
    many(k.pending, k.post),
    many(k.flags, k.flag, 200),
    many(k.appeals, k.appeal),
    db().zrange(k.blocked, 0, 199, { rev: true }),
    many(k.pub, k.post, 50),
    db().zcard(k.pub),
  ]);
  const blockedUsers = blockedIds.length ? (await db().mget(...blockedIds.map(k.user))).filter(Boolean) : [];
  const blocked = blockedUsers
    .map((u) => ({ id: u.id, username: u.username, ...blockState(u), strikes: u.strikes || [], appealStatus: u.appealStatus }))
    .filter((u) => u.blocked);
  // tidy the list of blocked people whose 24 hours are over
  const expired = blockedUsers.filter((u) => !blockState(u).blocked).map((u) => u.id);
  if (expired.length) await db().zrem(k.blocked, ...expired);
  // appeals show what the person actually wrote
  const flagIds = new Set(appeals.flatMap((a) => (a.strikes || []).map((s) => s.flagId)).filter(Boolean));
  const flagTexts = flagIds.size ? (await db().mget(...[...flagIds].map(k.flag))).filter(Boolean) : [];
  const byId = Object.fromEntries(flagTexts.map((f) => [f.id, { text: f.text, words: f.words, at: f.at, where: f.where }]));
  return {
    pending,
    flags,
    appeals: appeals.map((a) => ({ ...a, flagged: (a.strikes || []).map((s) => byId[s.flagId]).filter(Boolean) })),
    blocked,
    showing,
    recent: recent.map((p) => ({ id: p.id, username: p.username, text: p.text, createdAt: p.createdAt, sensitive: p.sensitive })),
  };
}

export async function adminAppealImage(appealId) {
  return db().get(k.appealImg(appealId));
}

async function resolveFlag(flagId, status) {
  const f = await db().get(k.flag(flagId));
  if (f) await db().set(k.flag(flagId), { ...f, status, resolvedAt: now() }, { ex: FLAG_KEEP_DAYS * 86400 });
  await db().zrem(k.flags, flagId);
}

export async function adminAction(op, args) {
  switch (op) {
    case "approve": {
      const post = await db().get(k.post(args.postId));
      if (!post || post.status !== "pending") fail("That post isn't waiting anymore.");
      post.status = "public";
      post.approvedAt = now();
      await db().set(k.post(post.id), post);
      await db().zrem(k.pending, post.id);
      await db().zadd(k.pub, { score: post.createdAt, member: post.id });
      return { ok: true };
    }
    case "removePost": {
      const post = await db().get(k.post(args.postId));
      if (post) {
        await removePostData(post);
        if (args.strike) {
          const user = await getUser(post.authorId);
          if (user) await addStrike(user, { reason: args.reason || "Post broke the community rules", text: post.text, where: "post", by: "admin" });
        }
      }
      if (args.flagId) await resolveFlag(args.flagId, "removed");
      return { ok: true };
    }
    case "removeReply": {
      const reply = await db().get(k.reply(args.replyId));
      if (reply) {
        await db().del(k.reply(reply.id));
        await db().zrem(k.replies(reply.postId), reply.id);
        if (args.strike) {
          const user = await getUser(reply.authorId);
          if (user) await addStrike(user, { reason: args.reason || "Reply broke the community rules", text: reply.text || reply.emoji, where: "reply", by: "admin" });
        }
      }
      if (args.flagId) await resolveFlag(args.flagId, "removed");
      return { ok: true };
    }
    case "dismissFlag":
      await resolveFlag(args.flagId, "dismissed");
      return { ok: true };
    case "unblock": {
      const user = await getUser(args.userId);
      if (!user) fail("That person isn't here anymore.");
      user.permanent = false;
      user.blockedUntil = 0;
      if (args.clear) { user.hadTempBlock = false; user.strikes = []; }
      if (user.appealStatus === "open" && user.appealId) {
        const a = await db().get(k.appeal(user.appealId));
        if (a) await db().set(k.appeal(a.id), { ...a, status: "approved", decidedAt: now() });
        await db().zrem(k.appeals, user.appealId);
        user.appealStatus = "approved";
      }
      await db().set(k.user(user.id), user);
      await db().zrem(k.blocked, user.id);
      return { ok: true };
    }
    case "denyAppeal": {
      const a = await db().get(k.appeal(args.appealId));
      if (!a) fail("That appeal isn't here anymore.");
      await db().set(k.appeal(a.id), { ...a, status: "denied", decidedAt: now() });
      await db().zrem(k.appeals, a.id);
      const user = await getUser(a.userId);
      if (user) { user.appealStatus = "denied"; await db().set(k.user(user.id), user); }
      return { ok: true };
    }
    default:
      fail("Unknown action.");
  }
}
