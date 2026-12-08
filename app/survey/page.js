import Link from "next/link";
import SurveyClient from "../components/SurveyClient";
import { GOOGLE_FORM_URL, GOOGLE_FORM_EMBED_URL } from "../data/survey";
import "./survey.css";

export const metadata = {
  title: "Survey",
  description:
    "A short, private habit check-in showing how everyday habits can overlap across several conditions.",
};

export default function SurveyPage() {
  const hasForm = Boolean(GOOGLE_FORM_URL);

  return (
    <>
      <section className="pageblock">
        <div className="wrap">
          <p className="eyebrow">Habit Check-In</p>
          <h1>Habits can point in more than one direction</h1>
          <p className="lede">
            A habit like trouble finishing tasks can show up with ADHD, anxiety,
            depression, or just a hard season of life. This short check-in walks
            through six areas of daily life, then shows which patterns came up
            often and which conditions they can overlap with.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <p className="survey-note" style={{ marginTop: 0, marginBottom: 18 }}>
            It takes about three minutes. It is a way to reflect, not a
            screening test or a diagnosis, and your answers stay on this page.
          </p>
          <SurveyClient />
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <p className="section-label">Help this capstone</p>
          <h2>Share your answers anonymously</h2>
          <hr className="rule" />
          <div className="prose" style={{ marginTop: 20 }}>
            <p>
              The check-in above is private. To help this project learn how
              well people recognize these signs, anonymous answers are also
              collected through a short Google Form. It asks nothing that
              identifies you, and you can skip any question.
            </p>
          </div>

          {hasForm ? (
            <>
              <p>
                <a
                  className="btn primary"
                  href={GOOGLE_FORM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Open the anonymous survey
                </a>
              </p>
              {GOOGLE_FORM_EMBED_URL ? (
                <div className="form-embed">
                  <iframe
                    src={GOOGLE_FORM_EMBED_URL}
                    title="Anonymous capstone survey (Google Form)"
                    loading="lazy"
                  >
                    Loading…
                  </iframe>
                </div>
              ) : null}
            </>
          ) : (
            <div className="callout note">
              <h3>Survey link coming soon</h3>
              <p>The anonymous Google Form will be posted here.</p>
            </div>
          )}

          <p style={{ fontSize: "0.9rem", color: "var(--muted)", marginTop: 18 }}>
            The habit descriptions draw on the same sources as the{" "}
            <Link href="/information">Information</Link> page. See{" "}
            <Link href="/sources">Sources</Link> for the full list.
          </p>
        </div>
      </section>
    </>
  );
}
