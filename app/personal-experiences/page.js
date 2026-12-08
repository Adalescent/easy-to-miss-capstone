export const metadata = {
  title: "Personal Experiences",
  description:
    "Real stories from people who lived with overlooked signs before they had a name for them.",
};

export default function PersonalExperiencesPage() {
  return (
    <>
      <section className="pageblock">
        <div className="wrap">
          <p className="eyebrow">In Their Own Words</p>
          <h1>Personal experiences</h1>
          <p className="lede">
            Facts explain what a condition is. Stories explain what it feels like
            to live with one before anyone — including you — has a name for it.
            This page is for lived experience: the small signs that were brushed
            off, the moment something finally clicked, and what helped.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          {/*
            ------------------------------------------------------------------
            NYKAYLA — ADD YOUR STORIES HERE.
            Copy the block below for each story. Keep names/details only as
            much as the person is comfortable sharing, and get permission
            before publishing anyone else's words.

            <div className="vignette">
              <p className="who">Shared by — First name or “Anonymous”</p>
              <p>Their story goes here…</p>
            </div>
            ------------------------------------------------------------------
          */}

          <div className="callout note">
            <h3>Stories coming soon</h3>
            <p>
              This page is being built with real, first-person experiences.
              Check back as more are added.
            </p>
          </div>

          <div className="callout">
            <h3>Share your experience</h3>
            <p>
              Have a story about a sign that was easy to miss — in yourself or
              someone you care about? Your experience could help another person
              recognize theirs sooner. Sharing is always optional, and you can
              stay anonymous.
            </p>
            <p style={{ marginTop: 8 }}>
              {/* Replace “#” with your Google Form link when it’s ready. */}
              <a href="#" aria-disabled="true">
                Share your story (submission form link coming soon)
              </a>
            </p>
          </div>

          <p style={{ fontSize: "0.9rem", color: "var(--muted)" }}>
            Please remember: personal stories are lived experiences, not medical
            advice. If a story resonates with you, the{" "}
            <a href="/medical-and-insurance">Medical &amp; Insurance</a> page
            has steps for finding professional support.
          </p>
        </div>
      </section>
    </>
  );
}
