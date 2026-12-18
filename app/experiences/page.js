import ExperiencesClient from "./ExperiencesClient";
import "./experiences.css";

export const metadata = {
  title: "Personal Experiences",
  description:
    "Visitors share what living with hidden or easy-to-miss conditions has been like, under safe-for-school usernames.",
};

export default function ExperiencesPage() {
  return (
    <>
      <section className="pageblock">
        <div className="wrap">
          <p className="eyebrow">Personal Experiences</p>
          <h1>In their own words</h1>
          <p className="lede">
            People share what living with an easy-to-miss condition has been like. Read with care: some posts talk
            about hard things and are blurred until you choose to read them.
          </p>
        </div>
      </section>

      <section className="section exp-section">
        <div className="wrap">
          <div className="callout help exp-help">
            <p>
              <strong>This isn&rsquo;t a crisis line.</strong> If you&rsquo;re thinking about suicide or you&rsquo;re
              in danger, call or text <a href="tel:988">988</a> (Suicide &amp; Crisis Lifeline) or call 911.
            </p>
          </div>
          <ExperiencesClient />
        </div>
      </section>
    </>
  );
}
