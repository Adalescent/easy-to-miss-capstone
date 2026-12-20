import Link from "next/link";
import { SIDE_PROJECTS } from "../data/sideProjects";

export const metadata = {
  title: "Side projects",
  description: "Things Nykayla makes outside of Easy to Miss, like her shop, Lighthouse Ask. Just to look around: nothing to buy here.",
};

const ext = { target: "_blank", rel: "noopener noreferrer" };

export default function SideProjectsPage() {
  return (
    <>
      <section className="pageblock">
        <div className="wrap">
          <p className="eyebrow">Side projects</p>
          <h1>Side projects</h1>
          <p className="lede">
            Things Nykayla makes outside of Easy to Miss. Look around if you&rsquo;re
            curious. None of it is part of the capstone, and you never need to buy
            anything to use this website.
          </p>
        </div>
      </section>

      {SIDE_PROJECTS.map((sp) => (
        <section className="section side-project" key={sp.id} aria-labelledby={`sp-${sp.id}`}>
          <div className="wrap">
            <div className="side-head">
              <h2 id={`sp-${sp.id}`}>{sp.name}</h2>
              <p className="side-kind">{sp.kind}</p>
            </div>
            <p className="give-intro">{sp.blurb}</p>

            {sp.products.map((p) => (
              <article className="card side-product" key={p.id}>
                <img src={p.image} alt={p.alt} width="720" height="720" loading="lazy" decoding="async" className="side-img" />
                <div className="side-body">
                  <h3>{p.title}</h3>
                  <p className="side-price">
                    <strong>{p.price}</strong> <span>{p.format}</span>
                  </p>
                  <p>{p.blurb}</p>
                  <div className="give-actions">
                    <a className="btn primary" href={p.url} {...ext} aria-label={`See ${p.title} in the ${sp.name} shop (opens in a new tab)`}>
                      See the product
                    </a>
                    <a className="btn" href={sp.url} {...ext} aria-label={`Visit the ${sp.name} shop (opens in a new tab)`}>
                      Visit the shop
                    </a>
                  </div>
                  <p className="src-note">
                    Opens {sp.name} on Shopify in a new tab. Shopify handles any purchase,
                    not this website.
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>
      ))}

      <section className="section">
        <div className="wrap">
          <p className="give-more">
            Back to the capstone: <Link href="/information">the field guide</Link>,{" "}
            <Link href="/medical-and-insurance">Medical &amp; Insurance</Link> or{" "}
            <Link href="/donate">Give</Link>.
          </p>
        </div>
      </section>
    </>
  );
}
