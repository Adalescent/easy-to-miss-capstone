import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { isAdmin } from "../../../lib/exp/auth";
import { STRIPE } from "../../../data/donate";

/*
  Donations through the "Support Easy to Miss" Stripe link, for the admin page.

  Needs STRIPE_SECRET_KEY in Vercel: a restricted key with only
  "Checkout Sessions: Read" (rk_test_... for the sandbox, rk_live_... later).
  Only the amount and the date of each paid donation are sent to the page:
  no names, emails or card details.
*/

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const json = (body, status = 200) =>
  NextResponse.json(body, { status, headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });

const MAX_PAGES = 10; // 1,000 donations is plenty for a student site

function stripeProblem(status, body) {
  const type = body?.error?.type;
  if (status === 401) return "Stripe didn’t accept the key saved as STRIPE_SECRET_KEY. Check it in Vercel and redeploy.";
  if (status === 403 || type === "permission_error") return "The Stripe key can’t read payments. Give it “Checkout Sessions: Read” in Stripe.";
  if (status === 429) return "Stripe is busy. Try again in a minute.";
  return "Stripe couldn’t be reached just now. Try again in a minute.";
}

export async function GET() {
  if (!isAdmin(await cookies())) return json({ error: "Please sign in again." }, 401);

  const key = (process.env.STRIPE_SECRET_KEY || "").trim();
  if (!key) return json({ connected: false });

  const live = /^(sk|rk)_live_/.test(key);
  const link = live ? STRIPE.liveLinkId : STRIPE.testLinkId;
  if (!link) return json({ connected: true, live, link: null, donations: [] });

  const donations = [];
  let after = "";
  try {
    for (let page = 0; page < MAX_PAGES; page++) {
      const q = new URLSearchParams({ payment_link: link, status: "complete", limit: "100" });
      if (after) q.set("starting_after", after);
      const res = await fetch(`https://api.stripe.com/v1/checkout/sessions?${q}`, {
        headers: { Authorization: `Bearer ${key}` },
        cache: "no-store",
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) return json({ connected: true, live, link, error: stripeProblem(res.status, body) }, 502);
      for (const cs of body.data || []) {
        if (cs.payment_status !== "paid") continue;
        donations.push({ amount: cs.amount_total || 0, currency: cs.currency || "usd", at: (cs.created || 0) * 1000 });
      }
      if (!body.has_more || !body.data?.length) break;
      after = body.data[body.data.length - 1].id;
    }
  } catch (e) {
    console.error("donations", e);
    return json({ connected: true, live, link, error: "Stripe couldn’t be reached just now. Try again in a minute." }, 502);
  }
  donations.sort((a, b) => b.at - a.at);
  return json({ connected: true, live, link, donations });
}
