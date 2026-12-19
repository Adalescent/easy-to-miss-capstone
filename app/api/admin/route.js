import { cookies, headers } from "next/headers";
import { NextResponse } from "next/server";
import { isConfigured, db } from "../../lib/exp/db";
import { isAdmin, adminIsSetUp, checkAdminPassword, adminCookie, ADMIN_COOKIE, ipKey, sameOrigin } from "../../lib/exp/auth";
import * as S from "../../lib/exp/service";
import { readStats } from "../../lib/stats/store";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const json = (body, status = 200) => NextResponse.json(body, { status, headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });

export async function GET(request) {
  const setup = { database: isConfigured(), password: adminIsSetUp() };
  const signedIn = isAdmin(await cookies());
  if (!signedIn || !setup.database) return json({ setup, signedIn: false });
  try {
    const img = new URL(request.url).searchParams.get("appealImage");
    if (img) return json({ image: await S.adminAppealImage(img) });
    // If the numbers can't be read, moderation still works.
    const [overview, stats] = await Promise.all([
      S.adminOverview(),
      readStats().catch((e) => { console.error("admin stats", e); return null; }),
    ]);
    return json({ setup, signedIn: true, ...overview, stats });
  } catch (e) {
    console.error("admin api", e);
    return json({ error: "Couldn't load the admin page data." }, 500);
  }
}

export async function POST(request) {
  if (!sameOrigin(request)) return json({ error: "Not allowed." }, 403);
  let body;
  try { body = await request.json(); } catch { return json({ error: "That request couldn't be read." }, 400); }
  const store = await cookies();
  if (body?.op === "login") {
    if (!adminIsSetUp() || !isConfigured()) return json({ error: "The admin page isn't set up yet." }, 503);
    const who = ipKey(await headers());
    const key = `exp:rate:adminlogin:${who}`;
    const tries = await db().incr(key);
    if (tries === 1) await db().expire(key, 900);
    if (tries > 8) return json({ error: "Too many tries. Wait 15 minutes and try again." }, 429);
    if (!checkAdminPassword(body.password)) return json({ error: "That password isn't right." }, 401);
    const res = json({ ok: true });
    res.cookies.set(adminCookie());
    return res;
  }
  if (body?.op === "logout") {
    const res = json({ ok: true });
    res.cookies.set({ name: ADMIN_COOKIE, value: "", path: "/", maxAge: 0 });
    return res;
  }
  if (!isAdmin(store)) return json({ error: "Please sign in again." }, 401);
  try {
    return json(await S.adminAction(String(body?.op || ""), body || {}));
  } catch (e) {
    if (e instanceof S.RuleError) return json({ error: e.message }, 400);
    console.error("admin api", e);
    return json({ error: "That didn't work. Please try again." }, 500);
  }
}
