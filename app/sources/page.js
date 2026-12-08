import { sourceGroups } from "../data/sources";

export const metadata = {
  title: "Sources",
  description:
    "The research and references behind this capstone project, in APA style.",
};

export default function SourcesPage() {
  return (
    <>
      <section className="pageblock">
        <div className="wrap">
          <p className="eyebrow">References</p>
          <h1>Where this information comes from</h1>
          <p className="lede">
            Every page on this site draws on the sources below. Information is
            paraphrased and cited; nothing here is copied from the originals. A
            few dates are marked <em>[confirm]</em> because they still need to be
            verified against the source before final submission.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          {sourceGroups.map((group) => (
            <div className="src-group" key={group.title}>
              <h3>{group.title}</h3>
              <ul className="ref-list">
                {group.refs.map((ref, i) => (
                  <li key={i}>
                    {ref.text}{" "}
                    <a
                      href={ref.href}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {ref.href}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div className="callout note">
            <h3>A note on the numbers</h3>
            <p>
              Prevalence and access figures come from the World Health
              Organization and the American Medical Association. Statistics are
              rounded and described in plain language; check each source for the
              exact wording and the year of the estimate.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
