import { cookies, headers } from "next/headers";
import { NextResponse } from "next/server";
import { isConfigured } from "../../lib/exp/db";
import { readUid, newUid, uidCookie, ipKey, sameOrigin } from "../../lib/exp/auth";
import * as S from "../../lib/exp/service";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const json = (body, status = 200) => NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });

function asError(e) {
  if (e instanceof S.RuleError) return json({ error: e.message, ...e.extra }, 400);
  console.error("experiences api", e);
  return json({ error: "Something went wrong on our side. Please try again in a moment." }, 500);
}

// The page's data: who you are (if you've joined) and the posts.
export async function GET(request) {
  if (!isConfigured()) return json({ configured: false, posts: [], hasMore: false, me: null });
  try {
    const uid = readUid(await cookies());
    const offset = Math.max(0, Math.min(10000, Number(new URL(request.url).searchParams.get("offset")) || 0));
    const [user, data] = await Promise.all([S.getUser(uid), S.feed(uid, offset)]);
    return json({ configured: true, me: S.publicMe(user), rules: { tempBlockHours: S.TEMP_BLOCK_HOURS }, ...data });
  } catch (e) {
    return asError(e);
  }
}

// Every change goes through here: { op: "join" | "post" | "edit" | "delete" | "reply" | "deleteReply" | "report" | "appeal", ... }
export async function POST(request) {
  if (!isConfigured()) return json({ error: "Sharing isn't open yet." }, 503);
  if (!sameOrigin(request)) return json({ error: "Not allowed." }, 403);
  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: "That request couldn't be read." }, 400);
  }
  if (!body || typeof body !== "object") return json({ error: "That request couldn't be read." }, 400);
  if (body.website) return json({ ok: true }); // a hidden box only robots fill in
  const store = await cookies();
  let uid = readUid(store);
  let setCookie = null;
  try {
    let result;
    switch (body.op) {
      case "join": {
        if (!uid) { uid = newUid(); setCookie = uidCookie(uid); }
        const user = await S.join(uid, ipKey(await headers()), { username: body.username, agree: body.agree });
        result = { me: S.publicMe(user) };
        break;
      }
      case "post": result = await S.createPost(uid, body.text); break;
      case "edit": result = await S.editPost(uid, String(body.postId || ""), body.text); break;
      case "delete": result = await S.deletePost(uid, String(body.postId || "")); break;
      case "reply": result = await S.addReply(uid, String(body.postId || ""), { text: body.text, emoji: body.emoji }); break;
      case "deleteReply": result = await S.deleteReply(uid, String(body.postId || ""), String(body.replyId || "")); break;
      case "report": result = await S.report(uid, { postId: String(body.postId || ""), replyId: body.replyId ? String(body.replyId) : null, why: body.why }); break;
      case "appeal": result = await S.submitAppeal(uid, body); break;
      default: return json({ error: "Unknown request." }, 400);
    }
    const res = json({ ok: true, ...result });
    if (setCookie) res.cookies.set(setCookie);
    return res;
  } catch (e) {
    if (!(e instanceof S.RuleError)) return asError(e);
    const out = { error: e.message, ...e.extra };
    // a rule break blocks the person: send back their updated status so the page can show it
    if (uid && (e.extra?.code === "strike" || e.extra?.code === "blocked")) out.me = S.publicMe(await S.getUser(uid));
    const res = json(out, 400);
    if (setCookie) res.cookies.set(setCookie);
    return res;
  }
}
