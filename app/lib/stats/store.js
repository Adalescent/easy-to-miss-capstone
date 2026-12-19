import "server-only";
import { db, isConfigured } from "../exp/db";
import { dayKey, countersFor } from "./events";

/*
  Where the site's counts live (in the same Upstash Redis database as the
  Experiences page):

    st:day:<YYYY-MM-DD>   one hash per day: field -> count (see events.js)
    st:start              when counting began: { at, day }
    st:backfilled         set once the Experiences posts made before counting
                          began have been added in

  Every page view costs only a handful of database commands, so the free
  Upstash plan has plenty of room for a school project.
*/

const dayHash = (day) => `st:day:${day}`;
const MAX_DAYS = 400;

// Ten seconds of slack, so a post saved a moment before the very first count
// isn't also added in by the one-time backfill below.
const startMark = () => ({ at: Date.now() - 10_000, day: dayKey() });
function markStart(p) {
  p.set("st:start", startMark(), { nx: true });
}

/** Adds counters to today. `fields` is { field: n }. */
async function addToday(fields, { start = false } = {}) {
  const entries = Object.entries(fields).filter(([, n]) => Number.isFinite(n) && n > 0);
  if (!entries.length || !isConfigured()) return;
  const p = db().pipeline();
  const key = dayHash(dayKey());
  for (const [field, n] of entries) p.hincrby(key, field, n);
  if (start) markStart(p);
  await p.exec();
}

/** Counts from the browser (page views, games, stars...). */
export async function recordEvents(events) {
  const fields = countersFor(events);
  await addToday(fields, { start: Boolean(fields.visits) });
  return fields;
}

/** Counts from the Experiences page's own server code. Never throws. */
export async function bump(fields) {
  try {
    await addToday(fields, { start: true });
  } catch (e) {
    console.error("stats bump", e);
  }
}

function daysBetween(fromDay, toDay) {
  const out = [];
  const d = new Date(`${fromDay}T12:00:00Z`);
  const end = new Date(`${toDay}T12:00:00Z`);
  while (d <= end && out.length < MAX_DAYS) {
    out.push(d.toISOString().slice(0, 10));
    d.setUTCDate(d.getUTCDate() + 1);
  }
  return out;
}

/** Everything the dashboard needs: { start, today, days: { "2026-12-18": { pv: 12, ... } } }. */
export async function readStats() {
  const today = dayKey();
  if (process.env.EXPERIENCES_STORE === "memory" && process.env.STATS_DEMO === "1") await demoHistory(today);
  await backfillExperiences();
  let start = await db().get("st:start");
  if (!start) start = { at: Date.now(), day: today };
  const list = daysBetween(start.day, today).slice(-MAX_DAYS);
  const p = db().pipeline();
  for (const d of list) p.hgetall(dayHash(d));
  const rows = list.length ? await p.exec() : [];
  const days = {};
  list.forEach((d, i) => {
    const row = rows[i];
    if (!row) return;
    const clean = {};
    for (const [f, v] of Object.entries(row)) { const n = Number(v); if (n) clean[f] = n; }
    if (Object.keys(clean).length) days[d] = clean;
  });
  return { start, today, days };
}

/* ---- one time: count the Experiences activity from before counting began ---- */

async function scanAll(match) {
  const keys = [];
  let cursor = "0";
  for (let i = 0; i < 200; i++) {
    const [next, batch] = await db().scan(cursor, { match, count: 500 });
    keys.push(...batch);
    cursor = String(next);
    if (cursor === "0") break;
  }
  return keys;
}

async function readAll(match) {
  const keys = await scanAll(match);
  const out = [];
  for (let i = 0; i < keys.length; i += 100) {
    const vals = await db().mget(...keys.slice(i, i + 100));
    out.push(...vals.filter((v) => v && typeof v === "object"));
  }
  return out;
}

export async function backfillExperiences() {
  if (await db().get("st:backfilled")) return;
  // Mark the start first, so anything made from now on is counted by bump() and not twice.
  await db().set("st:start", startMark(), { nx: true });
  if (!(await db().set("st:backfilled", Date.now(), { nx: true }))) return;
  try {
    const start = await db().get("st:start");
    const before = (t) => Number(t) > 0 && Number(t) < start.at;
    const byDay = {};
    const add = (t, field, n = 1) => {
      const d = dayKey(Number(t));
      byDay[d] = byDay[d] || {};
      byDay[d][field] = (byDay[d][field] || 0) + n;
    };
    const [users, posts, replies, flags, appeals] = await Promise.all([
      readAll("exp:user:*"), readAll("exp:post:*"), readAll("exp:reply:*"), readAll("exp:flag:*"), readAll("exp:appeal:*"),
    ]);
    users.filter((u) => before(u.createdAt)).forEach((u) => add(u.createdAt, "x:join"));
    posts.filter((p) => before(p.createdAt)).forEach((p) => {
      add(p.createdAt, "x:post");
      if (p.sensitive?.length) add(p.createdAt, "x:pending");
    });
    replies.filter((r) => before(r.createdAt)).forEach((r) => {
      if (r.kind === "emoji") { add(r.createdAt, "x:react"); add(r.createdAt, `x:r:${r.emoji}`); }
      else add(r.createdAt, "x:reply");
    });
    flags.filter((f) => before(f.at)).forEach((f) => add(f.at, f.type === "report" ? "x:report" : "x:break"));
    appeals.filter((a) => before(a.at)).forEach((a) => add(a.at, "x:appeal"));
    const days = Object.entries(byDay);
    if (days.length) {
      const p = db().pipeline();
      for (const [d, fields] of days) for (const [f, n] of Object.entries(fields)) p.hincrby(dayHash(d), f, n);
      // counting "began" on the earliest of these days
      const first = days.map(([d]) => d).sort()[0];
      if (first < start.day) p.set("st:start", { ...start, day: first });
      await p.exec();
    }
  } catch (e) {
    console.error("stats backfill", e);
    await db().del("st:backfilled"); // try again next time
  }
}

/* Testing only (in-memory store + STATS_DEMO=1): six weeks of made-up history so
   the dashboard can be checked with realistic shapes. Never runs on Vercel. */
async function demoHistory(today) {
  if (await db().get("st:demo")) return;
  await db().set("st:demo", 1);
  let seed = 7;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const days = daysBetween(shiftDayKey(today, -41), shiftDayKey(today, -1));
  const p = db().pipeline();
  days.forEach((d, i) => {
    const visits = Math.round(8 + i * 0.9 + rand() * 14 + (new Date(`${d}T12:00:00Z`).getUTCDay() % 6 === 0 ? -6 : 4));
    const f = {
      visits, new: Math.round(visits * 0.55), pv: Math.round(visits * (2.2 + rand())),
      "dev:phone": Math.round(visits * 0.6), "dev:computer": Math.round(visits * 0.3), "dev:tablet": Math.round(visits * 0.1),
      "p:/": visits, "p:/information": Math.round(visits * 0.8), "p:/survey": Math.round(visits * 0.4),
      "p:/medical-and-insurance": Math.round(visits * 0.3), "p:/experiences": Math.round(visits * 0.35),
      "p:/sources": Math.round(visits * 0.15), "p:/play": Math.round(visits * 0.25), "p:/play/market": Math.round(visits * 0.08),
      funon: Math.round(visits * 0.2), stars: Math.round(visits * 1.6), "sv:start": Math.round(visits * 0.3), "sv:done": Math.round(visits * 0.2),
      "g:sorter:open": 3, "g:sorter:play": 3, "g:sorter:right": 14, "g:sorter:wrong": 6, "g:sorter:done": 2,
      "g:memory:open": 2, "g:memory:play": 2, "g:memory:right": 9, "g:memory:wrong": 7, "g:memory:done": 1,
      "g:chill:open": 2, "g:chill:pop": 40, "g:chill:breath": 1, stk: 12, "stk:fox": 5, "stk:cat": 4, "stk:pumpkin": 3,
      "th:autumn-woods": 1, "th:ocean": 1, form: 2, help: i % 5 === 0 ? 1 : 0, out: 3,
      "x:post": i % 3 === 0 ? 1 : 0, "x:reply": i % 2, "x:react": 2, "x:r:fox": 1, "x:r:leaf": 1, "x:join": i % 4 === 0 ? 1 : 0,
    };
    f.pvfun = Math.round(f.pv * 0.3);
    for (const [k, v] of Object.entries(f)) if (v > 0) p.hincrby(dayHash(d), k, v);
  });
  p.set("st:start", { at: Date.now() - 42 * 86400000, day: days[0] });
  await p.exec();
}

function shiftDayKey(day, n) {
  const d = new Date(`${day}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
