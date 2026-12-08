import Link from "next/link";

export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="wrap">
          <p className="eyebrow">A Senior Capstone Project</p>
          <h1>
            Some of the hardest things to live with are the{" "}
            <span className="mark">easiest to miss</span>.
          </h1>
          <p className="lede">
            Many mental disorders don’t look the way people expect. They hide
            inside everyday habits — the quiet avoidance, the unfinished
            projects, the constant tiredness — and get brushed off as
            personality instead of recognized as something a person can get
            help for. This site is a plain-language guide to the signs that get
            overlooked, and to finding real support.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="stats">
            <div className="stat">
              <div className="num">1 in 8</div>
              <div className="cap">
                people worldwide live with a mental disorder — and many are
                undiagnosed.
              </div>
              <div className="src">Source: World Health Organization (2019)</div>
            </div>
            <div className="stat">
              <div className="num">Most</div>
              <div className="cap">
                common conditions are anxiety and depression — often masked as
                stress or fatigue.
              </div>
              <div className="src">Source: World Health Organization</div>
            </div>
            <div className="stat">
              <div className="num">1/3+</div>
              <div className="cap">
                of the U.S. lives in an area short on mental health
                professionals, making care hard to reach.
              </div>
              <div className="src">Source: American Medical Association</div>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <p className="section-label">The problem</p>
          <h2>Why the subtle ones slip through</h2>
          <hr className="rule" />
          <div className="prose" style={{ marginTop: 20 }}>
            <p>
              When a condition is dramatic, people notice. But most mental
              disorders aren’t dramatic — they’re quiet. A person who
              over-prepares looks responsible. A teenager who is irritable and
              tired looks like a teenager. Someone who never finishes tasks
              looks careless. Each of these can be a{" "}
              <span className="mark">branched-off sign</span> of something
              larger, and because it’s easy to explain away, the person may go
              years without knowing there’s a name for what they feel — or that
              support exists.
            </p>
            <p>
              This capstone project turns scattered information into one clear,
              accessible place. It explains overlooked symptoms in everyday
              language, connects them to the larger conditions they can stem
              from, and points toward evaluation, coverage, and help — so that
              recognizing a pattern becomes a first step, not a dead end.
            </p>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <p className="section-label">Start here</p>
          <h2>Explore the guide</h2>
          <hr className="rule" />
          <div className="cards" style={{ marginTop: 20 }}>
            <Link href="/information" className="card card-link">
              <h3>Information</h3>
              <p>
                The overlooked signs behind common conditions — and what each is
                often mistaken for.
              </p>
              <span className="go">Read the field guide →</span>
            </Link>
            <Link href="/medical-and-insurance" className="card card-link">
              <h3>Medical &amp; Insurance</h3>
              <p>
                How evaluation works, what coverage can look like, and steps to
                reach real support.
              </p>
              <span className="go">Find care →</span>
            </Link>
            <Link href="/personal-experiences" className="card card-link">
              <h3>Personal Experiences</h3>
              <p>
                Stories from people who lived with the signs before they had a
                name for them.
              </p>
              <span className="go">Read &amp; share →</span>
            </Link>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <Link href="/survey" className="card card-link">
            <h3>Habit check-in</h3>
            <p>
              A short, private survey that shows how everyday habits can overlap
              across several conditions, and which patterns come up most often
              for you.
            </p>
            <span className="go">Take the check-in →</span>
          </Link>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="callout note">
            <h3>How to use this site</h3>
            <p>
              Read it as a starting point for understanding and conversation —
              not as a way to diagnose yourself or anyone else. If something
              here sounds familiar, the most useful next step is talking with a
              licensed professional, who can look at the full picture.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
