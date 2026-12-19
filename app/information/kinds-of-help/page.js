import Link from "next/link";
import GuideNav from "../../components/GuideNav";

export const metadata = {
  title: "Kinds of help",
  description:
    "What screening tools are, the main kinds of therapy, how medicine fits in, and what research says works.",
};

const SRC = {
  amwa: "https://www.americanmentalwellness.org/intervention/screening-tools/",
  therapy: "https://nobaproject.com/modules/therapeutic-orientations",
  history: "https://nobaproject.com/modules/history-of-mental-illness",
  social: "https://nobaproject.com/modules/social-anxiety",
  personality: "https://nobaproject.com/modules/personality-disorders",
  dissociation: "https://nobaproject.com/modules/dissociative-disorders",
};

const APPROACHES = [
  {
    name: "Cognitive-behavioral therapy (CBT)",
    what: "Works on the thoughts and habits that keep a problem going, using practice between sessions and, for fears, gradual exposure. Usually about 12–16 weekly sessions.",
    evidence: "The strongest research support of any approach, often as good as or better than medicine. A first choice for many conditions.",
  },
  {
    name: "Mindfulness and acceptance",
    what: "Instead of arguing with upsetting thoughts, you learn to notice them without judging. Includes mindfulness-based programs, acceptance and commitment therapy (ACT), and dialectical behavior therapy (DBT).",
    evidence: "Growing support, especially for mood and anxiety, though experts don’t fully agree yet on how well it works.",
  },
  {
    name: "Person-centered (humanistic) therapy",
    what: "Created by Carl Rogers. The therapist offers warmth, empathy and no judgment, and mostly asks questions so you find your own direction.",
    evidence: "People like it, but research results are mixed.",
  },
  {
    name: "Psychodynamic therapy",
    what: "Grew out of Sigmund Freud’s work. Looks for hidden conflicts, often from childhood, using talking freely and exploring dreams and the relationship with the therapist.",
    evidence: "Weaker evidence overall. Some long-term studies look promising, others don’t.",
  },
  {
    name: "Medicine",
    what: "Prescribed by a doctor for conditions such as depression, anxiety, bipolar disorder and schizophrenia, sometimes together with therapy.",
    evidence: "Often about as effective as CBT. The best choice depends on the person, the condition and anything else going on.",
  },
  {
    name: "Mixing and new tools",
    what: "Many therapists combine approaches. Newer options include therapy delivered by internet or phone app, which can reach people who can’t get to an office.",
    evidence: "Promising, and still being studied.",
  },
];

export default function KindsOfHelpPage() {
  return (
    <>
      <section className="pageblock">
        <div className="wrap">
          <p className="eyebrow">Kinds of help</p>
          <h1>Screening, therapy and medicine, explained</h1>
          <p className="lede">
            Noticing a sign is the first step. This page explains what happens next:
            quick screening tools, the main kinds of therapy, how medicine fits in,
            and what the research says. For how to find a provider and pay for care,
            see <Link href="/medical-and-insurance">Medical &amp; Insurance</Link>.
          </p>
          <GuideNav current="/information/kinds-of-help" />
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="prose">
          <p className="section-label">Step one</p>
          <h2>Screening tools: a quick check, not a diagnosis</h2>
          <p>
            A screening tool is a short set of questions, on paper or online, that helps
            show whether you might be having symptoms worth looking into. The American
            Mental Wellness Association keeps a list of free ones. It is clear that they
            are not an official diagnosis or medical advice: if your answers point to
            symptoms, the next step is to bring them to a primary care or family doctor.
          </p>
          <p>Their list covers:</p>
          <ul>
            <li>a 9-question early-warning check for a developing mental health or addiction problem, for yourself or someone you care about</li>
            <li>depression and anxiety</li>
            <li>alcohol, drugs, gambling and other addictions</li>
            <li>eating disorders, hoarding, and dating violence</li>
          </ul>
          <p>
            <a className="btn" href={SRC.amwa} target="_blank" rel="noopener noreferrer">
              See the screening tools
            </a>
          </p>
          <p>
            This site&rsquo;s <Link href="/survey">habit check-in</Link> is different: it
            teaches how habits overlap across conditions and doesn&rsquo;t score you.
          </p>
          <p className="src-note">
            Source:{" "}
            <a href={SRC.amwa} target="_blank" rel="noopener noreferrer">
              American Mental Wellness Association — Screening tools
            </a>
          </p>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <p className="section-label">Therapy and medicine</p>
          <h2>The main approaches</h2>
          <hr className="rule" />
          <div className="cards two" style={{ marginTop: 20 }}>
            {APPROACHES.map((a) => (
              <div className="card" key={a.name}>
                <h3>{a.name}</h3>
                <p>{a.what}</p>
                <p className="card-meta">
                  <strong>What research says:</strong> {a.evidence}
                </p>
              </div>
            ))}
          </div>
          <p className="src-note">
            Source:{" "}
            <a href={SRC.therapy} target="_blank" rel="noopener noreferrer">
              Boettcher, H., Hofmann, S. G., &amp; Wu, Q. J. — Therapeutic Orientations, Noba Project
            </a>
          </p>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="prose">
          <p className="section-label">From the field guide</p>
          <h2>What helps, condition by condition</h2>
          <ul>
            <li>
              <strong>Social anxiety:</strong> facing feared situations step by step,
              starting small and dropping &ldquo;safety&rdquo; habits like rehearsing
              every sentence, is the most effective strategy. CBT and medicine each help
              about 6 in 10 people, and CBT&rsquo;s benefits tend to last longer.
            </li>
            <li>
              <strong>Borderline personality disorder:</strong> dialectical behavior
              therapy (DBT) combines one-on-one therapy, group skills classes, phone
              coaching and a support team for the therapist. It usually lasts about a
              year. Personality disorders were once thought untreatable; researchers
              now call that a myth.
            </li>
            <li>
              <strong>Dissociation:</strong> in one clinic, an eight-week program that
              improved patients&rsquo; sleep came with less dissociation, a newer idea
              that is still being studied.
            </li>
          </ul>
          <p className="src-note">
            Sources:{" "}
            <a href={SRC.social} target="_blank" rel="noopener noreferrer">Noba — Social Anxiety</a>;{" "}
            <a href={SRC.personality} target="_blank" rel="noopener noreferrer">Noba — Personality Disorders</a>;{" "}
            <a href={SRC.dissociation} target="_blank" rel="noopener noreferrer">Noba — Dissociative Disorders</a>
          </p>

          <div className="callout note">
            <h3>The relationship matters most</h3>
            <p>
              There are more than 400 kinds of therapy, but studies suggest that what
              they have in common, like a trusting relationship with the therapist,
              matters more than which technique is used. If the first person you see
              isn&rsquo;t a good fit, it&rsquo;s okay to try someone else.
            </p>
            <p className="src-note">
              Source:{" "}
              <a href={SRC.history} target="_blank" rel="noopener noreferrer">Noba — History of Mental Illness</a>
            </p>
          </div>

          <div className="callout help">
            <h3>If you need help right now</h3>
            <p>
              In the U.S., call or text <strong>988</strong> (Suicide &amp; Crisis
              Lifeline) any time. Outside the U.S., <a href="https://findahelpline.com/" target="_blank" rel="noopener noreferrer">Find A Helpline</a>{" "}
              lists free, confidential lines in more than 175 countries.
            </p>
          </div>
          </div>
        </div>
      </section>
    </>
  );
}
