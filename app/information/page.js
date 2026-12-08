import { disorders } from "../data/disorders";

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
                  <p className="block-label">Often-overlooked signs</p>
                  <ul className="signs">
                    {d.signs.map((s, i) => (
                      <li key={i}>{s}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="block-label rose">Often mistaken for</p>
                  <p className="mistaken">{d.mistaken}</p>
                </div>
              </div>
              <p className="cite">
                Source:{" "}
                <a href={d.source.href} target="_blank" rel="noopener noreferrer">
                  {d.source.label}
                </a>
              </p>
            </article>
          ))}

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
