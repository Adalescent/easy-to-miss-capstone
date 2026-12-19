import { cookies, headers } from "next/headers";
import { isConfigured } from "../../lib/exp/db";
import { isAdmin, ipKey, sameOrigin } from "../../lib/exp/auth";
import { recordEvents } from "../../lib/stats/store";

/*
  The browser sends small batches of counts here (see app/stats/track.js).
  Nothing about the visitor is stored: the internet address is only used, in
  memory, to stop one device from flooding the counts.
*/

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const BOTS = /bot|crawl|spider|slurp|headless|lighthouse|preview|facebookexternalhit|embedly|monitor/i;
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 120;
const seen = new Map(); // ipKey -> { n, until }

function tooMany(who) {
  const t = Date.now();
  if (seen.size > 5000) for (const [k, v] of seen) if (v.until < t) seen.delete(k);
  const e = seen.get(who);
  if (!e || e.until < t) { seen.set(who, { n: 1, until: t + WINDOW_MS }); return false; }
  e.n += 1;
  return e.n > MAX_PER_WINDOW;
}

const done = () => new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });

export async function POST(request) {
  if (!isConfigured() || !sameOrigin(request)) return done();
  const h = await headers();
  if (BOTS.test(h.get("user-agent") || "")) return done();
  // The site owner's own visits (while signed in to /admin) aren't counted.
  if (isAdmin(await cookies())) return done();
  if (tooMany(ipKey(h))) return done();
  let body;
  try {
    const text = await request.text();
    if (text.length > 8000) return done();
    body = JSON.parse(text);
  } catch {
    return done();
  }
  try {
    await recordEvents(body?.e);
  } catch (e) {
    console.error("stats", e);
  }
  return done();
}
