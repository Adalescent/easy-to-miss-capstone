"use client";

import { useCallback, useEffect, useState } from "react";
import Icon from "./icons";
import { BarList } from "./charts";
import { fmt } from "./data";
import { dayKey } from "../lib/stats/events";
import { ORG_NAMES, STRIPE, DONATIONS_OPEN } from "../data/donate";

/*
  The Donations view of the admin page: money given through the
  "Support Easy to Miss" Stripe link (read from Stripe by /api/admin/donations),
  and anonymous taps on the Give page (from the site's own counts).
*/

// Stripe dashboard pages for the live account (or the sandbox, while the live link is off)
const STRIPE_LINK = DONATIONS_OPEN
  ? `https://dashboard.stripe.com/${STRIPE.account}/payment-links/${STRIPE.liveLinkId}`
  : `https://dashboard.stripe.com/${STRIPE.testAccount}/test/payment-links/${STRIPE.testLinkId}`;
const STRIPE_KEYS = DONATIONS_OPEN
  ? `https://dashboard.stripe.com/${STRIPE.account}/apikeys`
  : `https://dashboard.stripe.com/${STRIPE.testAccount}/test/apikeys`;
const VERCEL_ENV = "https://vercel.com/nykaylabm-8626/easy-to-miss-capstone/settings/environment-variables";

const money = (cents, currency = "usd") =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: currency.toUpperCase() }).format(cents / 100);
const when = (at) =>
  new Date(at).toLocaleDateString("en-US", { timeZone: "America/New_York", month: "short", day: "numeric", year: "numeric" });

export default function Donations({ Panel, Stat, s, days, rangeName }) {
  const [d, setD] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setBusy(true);
    try {
      const r = await fetch("/api/admin/donations", { cache: "no-store" });
      setD(await r.json().catch(() => ({ error: "Couldn’t load donations." })));
    } catch {
      setD({ error: "Couldn’t load donations. Check your connection." });
    } finally {
      setBusy(false);
    }
  }, []);
  useEffect(() => { load(); }, [load]);

  const list = d?.donations || [];
  const total = list.reduce((a, x) => a + x.amount, 0);
  const inRange = new Set(days);
  const ranged = list.filter((x) => inRange.has(dayKey(x.at)));
  const rangeTotal = ranged.reduce((a, x) => a + x.amount, 0);
  const isTest = d?.connected ? !d.live : !DONATIONS_OPEN;

  return (
    <div className="adm-grid2">
      <section className="adm-hero adm-span2" aria-labelledby="do-hero">
        <span className="adm-hero-icon" aria-hidden="true"><Icon name="heart" size={34} /></span>
        <div>
          <h2 id="do-hero">Given through your donation link{isTest ? " (test mode)" : ""}</h2>
          <p className="adm-hero-value">{d?.connected && !d.error ? money(total) : "—"}</p>
          <p>
            {!d ? "Loading…"
              : !d.connected ? "Connect Stripe below to see donations here."
              : d.error ? d.error
              : `${fmt(list.length)} donation${list.length === 1 ? "" : "s"} all time. ${money(rangeTotal)} from ${fmt(ranged.length)} in ${rangeName}.`}
          </p>
        </div>
      </section>

      <Panel
        title="Your donation link"
        id="do-link"
        action={<span className="adm-chip">{DONATIONS_OPEN ? "Live" : "Test mode"}</span>}
      >
        {DONATIONS_OPEN ? (
          <>
            <p>The Give page shows the <strong>Donate to Easy to Miss</strong> button. People choose ${STRIPE.minimum}–${STRIPE.maximum}, and Stripe sends them to the thank-you page after. This link takes <strong>real money</strong>.</p>
            <p className="adm-muted">Payouts go to the bank account in your Stripe account. Refunds are made in Stripe.</p>
          </>
        ) : (
          <>
            <p>
              The link works, but only in Stripe&rsquo;s <strong>test mode</strong>: no real money moves. The Give page says
              &ldquo;Opening soon&rdquo; until your live Stripe account is ready.
            </p>
            <p className="adm-muted">
              Try it with the test card <strong>4242 4242 4242 4242</strong>, any future date, any 3-digit code and any ZIP.
            </p>
          </>
        )}
        <div className="adm-actions">
          <a className="adm-btn is-primary" href={DONATIONS_OPEN ? STRIPE.liveLink : STRIPE.testLink} target="_blank" rel="noreferrer">
            {DONATIONS_OPEN ? "Open the donation link" : "Try the test link"}
          </a>
          <a className="adm-btn" href={STRIPE_LINK} target="_blank" rel="noreferrer">Open in Stripe</a>
        </div>
      </Panel>

      <Panel
        title="Donations"
        id="do-list"
        action={d?.connected ? <button type="button" className="adm-btn" onClick={load} disabled={busy}>{busy ? "Checking…" : "Check again"}</button> : null}
      >
        {!d ? (
          <p className="adm-muted" role="status">Loading…</p>
        ) : !d.connected ? (
          <div className="adm-note">
            <p>To see donations here, give this page a read-only Stripe key (one time):</p>
            <ol className="adm-steps">
              <li>In Stripe, open <a href={STRIPE_KEYS} target="_blank" rel="noreferrer">API keys</a> and choose <strong>Create restricted key</strong>.</li>
              <li>Name it &ldquo;Easy to Miss admin&rdquo;. Set <strong>Checkout Sessions</strong> to <strong>Read</strong> and leave everything else at None. Create it and copy it.</li>
              <li>In <a href={VERCEL_ENV} target="_blank" rel="noreferrer">Vercel &rarr; Environment Variables</a>, add <strong>STRIPE_SECRET_KEY</strong> with that key, then redeploy.</li>
            </ol>
            <p className="adm-muted">Until then, every donation is listed in Stripe under &ldquo;Open in Stripe&rdquo;.</p>
          </div>
        ) : d.error ? (
          <p className="adm-error" role="alert">{d.error}</p>
        ) : list.length ? (
          <div className="adm-tablewrap">
            <table className="adm-table">
              <thead><tr><th scope="col">Date</th><th scope="col">Amount</th></tr></thead>
              <tbody>
                {list.slice(0, 25).map((x, i) => (
                  <tr key={`${x.at}-${i}`}><th scope="row">{when(x.at)}</th><td>{money(x.amount, x.currency)}</td></tr>
                ))}
              </tbody>
            </table>
            <p className="adm-muted adm-small">
              {list.length > 25 ? `Newest 25 of ${fmt(list.length)}. ` : ""}Only the date and amount are shown here. Refunds and payouts are in Stripe.
            </p>
          </div>
        ) : (
          <p className="adm-empty">No donations yet.</p>
        )}
      </Panel>

      <Panel title="On the Give page" id="do-site" className="adm-span2">
        <div className="adm-stats is-tight">
          <Stat label="Give page views" value={s.givePage} note={`in ${rangeName}`} />
          <Stat label="Taps to give to a group" value={s.give} note="opens the group’s own site" />
          <Stat label="Donate to Easy to Miss taps" value={s.donOpen} />
          <Stat label="Thank-you page views" value={s.giveThanks} note="after giving through Stripe" />
        </div>
        <BarList rows={s.giveList.map(([id, v]) => [ORG_NAMES[id] || id, v])} empty="No taps on the groups yet in this range." suffix="taps" />
        <p className="adm-muted adm-small">Taps are counted like everything else here: anonymous daily totals. What people give to the groups goes to them directly and isn&rsquo;t shown anywhere.</p>
      </Panel>
    </div>
  );
}
