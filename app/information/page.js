import Link from "next/link";
import { disorders } from "../data/disorders";
import GuideNav from "../components/GuideNav";

export const metadata = {
  title: "Information",
  description:
    "A plain-language field guide to overlooked signs behind common mental health conditions.",
};

export default function InformationPage() {
  return (
    <>
      <section className="pageblock">
        <div className="wrap">
          <p className="eyebrow">The Field Guide</p>
          <h1>Signs that are easy to miss</h1>
          <p className="lede">
            Each entry below pairs a short, plain-language overview with the
            quiet signs that often get overlooked — and what the condition is
            commonly mistaken for. This is general educational information, not a
            checklist for diagnosis. Only a licensed professional can diagnose a
            mental health condition.
          </p>
          <GuideNav current="/information" />
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          {disorders.map((d) => (
            <article className="entry" key={d.id} id={d.id}>
              <div className="entry-head">
                <h3>{d.name}</h3>
                <span className="tag">{d.tag}</span>
              </div>
              <p className="overview">{d.overview}</p>
              <div className="two-col">
                <div>
                  <p className="block-label">{d.signsLabel || "Often-overlooked signs"}</p>
                  <ul className="signs">
                    {d.signs.map((s, i) => (
                      <li key={i}>{s}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="block-label rose">{d.mistakenLabel || "Often mistaken for"}</p>
                  <p className="mistaken">{d.mistaken}</p>
                </div>
              </div>
              {d.fact ? (
                <p className="entry-fact">
                  <strong>By the numbers:</strong> {d.fact}
                </p>
              ) : null}
              <p className="cite">
                Source:{" "}
                <a href={d.source.href} target="_blank" rel="noopener noreferrer">
                  {d.source.label}
                </a>
              </p>
            </article>
          ))}

          <p className="section-label" style={{ marginTop: 40 }}>Go deeper</p>
          <h2>More from the guide</h2>
          <hr className="rule" />
          <div className="cards two" style={{ marginTop: 20 }}>
            <Link href="/information/brain" className="card card-link">
              <h3>Your brain</h3>
              <p>How the brain learns, why practiced habits feel automatic, and a few brain facts.</p>
              <span className="go">Read about the brain →</span>
            </Link>
            <Link href="/information/history" className="card card-link">
              <h3>History</h3>
              <p>9,000 years of explaining mental illness, from skull drilling to the DSM.</p>
              <span className="go">See the timeline →</span>
            </Link>
            <Link href="/information/kinds-of-help" className="card card-link">
              <h3>Kinds of help</h3>
              <p>Screening tools, the main kinds of therapy, medicine, and what research says works.</p>
              <span className="go">Compare the options →</span>
            </Link>
            <Link href="/information/around-the-world" className="card card-link">
              <h3>Around the world</h3>
              <p>How common these conditions are, why most people can&rsquo;t get care, and who is changing that.</p>
              <span className="go">See the world picture →</span>
            </Link>
          </div>

          <div className="callout help">
            <h3>Recognizing a pattern is a beginning, not a verdict</h3>
            <p>
              Seeing yourself in a few of these signs doesn’t mean you have a
              disorder — many are part of ordinary life. What it can mean is that
              a conversation with a professional is worth having. See{" "}
              <a href="/medical-and-insurance">Medical &amp; Insurance</a> for
              how to take that step.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
