import Link from "next/link";
import { GROUPS, ORGS, STRIPE, DONATIONS_OPEN } from "../data/donate";

export const metadata = {
  title: "Give",
  description:
    "Checked nonprofits that offer free mental health check-ins, free crisis support and lower-cost therapy, and how to support Easy to Miss.",
};

const ext = { target: "_blank", rel: "noopener noreferrer" };

function OrgCard({ o }) {
  return (
    <article className="card give-card">
      <div className="give-top">
        <h3>{o.name}</h3>
        <span className="give-price">{o.price}</span>
      </div>
      <p>{o.does}</p>
      {o.try ? (
        <p className="card-meta">
          <a href={o.try.href} {...ext}>{o.try.label}</a>
        </p>
      ) : null}
      <p className="give-trust">
        <strong>Why it&rsquo;s trusted:</strong> {o.trust}{" "}
        <a href={o.check} {...ext}>See the review</a>
      </p>
      <div className="give-actions">
        <a className="btn primary" href={o.give} {...ext} data-give={o.id} aria-label={`Donate to ${o.name} on their own website (opens in a new tab)`}>
          Donate on their site
        </a>
        <span className="give-site">{o.site}</span>
      </div>
    </article>
  );
}

export default function GivePage() {
  return (
    <>
      <section className="pageblock">
        <div className="wrap">
          <p className="eyebrow">Give</p>
          <h1>Help someone get help</h1>
          <p className="lede">
            The quickest way to help is to give straight to a group that already
            does the work. Each one below offers free or lower-cost mental health
            help, and each was checked before it was listed. Your money goes to
            them directly, not through this website.
          </p>
        </div>
      </section>

      {GROUPS.map((g) => (
        <section className="section give-group" key={g.id} aria-labelledby={`give-${g.id}`}>
          <div className="wrap">
            <h2 id={`give-${g.id}`}>{g.label}</h2>
            <p className="give-intro">{g.intro}</p>
            <div className="cards two give-cards">
              {ORGS.filter((o) => o.group === g.id).map((o) => <OrgCard key={o.id} o={o} />)}
            </div>
          </div>
        </section>
      ))}

      <section className="section" aria-labelledby="give-own">
        <div className="wrap">
          <div className="give-own">
            <h2 id="give-own">Support Easy to Miss</h2>
            <p>
              Easy to Miss is a student capstone with no ads, and it costs nothing
              to use. A gift here pays only for keeping this website online and
              growing: its web address, hosting and database if it outgrows the
              free plans, and new pages and resources.
            </p>
            <ul className="give-facts">
              <li>You choose the amount, from ${STRIPE.minimum} to ${STRIPE.maximum}. Stripe handles the payment, so this website never sees your card.</li>
              <li>Easy to Miss is a student project, not a registered charity, so gifts aren&rsquo;t tax-deductible.</li>
              <li>If you&rsquo;re under 18, ask a parent or guardian before you give.</li>
              <li>If you&rsquo;d rather your money go straight to helping people, the groups above are the better choice.</li>
            </ul>
            {DONATIONS_OPEN ? (
              <a className="btn primary give-own-btn" href={STRIPE.liveLink} data-donate="">
                Donate to Easy to Miss
              </a>
            ) : (
              <div className="give-soon" role="note">
                <span className="give-soon-tag">Opening soon</span>
                <p>Online giving to Easy to Miss isn&rsquo;t open yet. Until it is, please give to one of the groups above.</p>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="give-how">
        <div className="wrap">
          <div className="prose">
            <h2 id="give-how">How these groups were checked</h2>
            <ul>
              <li>Each is a registered U.S. nonprofit (a 501(c)(3)), so gifts to them are usually tax-deductible.</li>
              <li>
                Each has a good review from an independent charity reviewer:{" "}
                <a href="https://www.charitywatch.org/" {...ext}>CharityWatch</a>, the{" "}
                <a href="https://give.org/" {...ext}>BBB Wise Giving Alliance</a> or{" "}
                <a href="https://www.charitynavigator.org/" {...ext}>Charity Navigator</a>, or is listed
                by a state health department. &ldquo;See the review&rdquo; on each card opens it.
              </li>
              <li>Every &ldquo;Donate&rdquo; button opens the group&rsquo;s own website. Easy to Miss never handles that money and isn&rsquo;t paid by any of these groups.</li>
              <li>Before you give anywhere, check that the web address matches the group&rsquo;s real website.</li>
            </ul>
            <p className="src-note">Last checked December 20, 2026. Ratings can change, so they&rsquo;re re-checked every year.</p>
            <p className="give-more">
              Looking for help for yourself instead? See{" "}
              <Link href="/medical-and-insurance">Medical &amp; Insurance</Link> and{" "}
              <Link href="/information/kinds-of-help">Kinds of help</Link>.
            </p>
          </div>
          <div className="callout help">
            <h3>If you need help now</h3>
            <p>
              Call or text <strong>988</strong> (U.S.) any time, or text <strong>HOME</strong> to{" "}
              <strong>741741</strong>. Both are free and confidential.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
