import Link from "next/link";
import GuideNav from "../../components/GuideNav";

export const metadata = {
  title: "Your brain",
  description:
    "How the brain learns, why practiced habits feel automatic, and a few brain facts — in plain language.",
};

const SRC = {
  brainfacts: "https://www.brainfacts.org/thinking-sensing-and-behaving/learning-and-memory/2023/how-does-the-brain-learn-101923",
  washu: "https://source.washu.edu/2018/09/diving-in-to-how-our-brains-process-information/",
  dent: "https://www.dentinstitute.com/22-facts-about-the-brain-world-brain-day/",
  noba: "https://nobaproject.com/modules/dissociative-disorders",
};

// Ink colors that don't match the word, for the "say the color" demo.
const STROOP = [
  ["YELLOW", "#1F5FBF", "blue"],
  ["RED", "#2E7D32", "green"],
  ["BLUE", "#B3261E", "red"],
  ["GREEN", "#6A3FA0", "purple"],
  ["PURPLE", "#1F5FBF", "blue"],
  ["BLUE", "#2E7D32", "green"],
];

export default function BrainPage() {
  return (
    <>
      <section className="pageblock">
        <div className="wrap">
          <p className="eyebrow">Your brain</p>
          <h1>How your brain learns, and why habits stick</h1>
          <p className="lede">
            Every sign in the field guide shows up as a habit: something a person
            does, thinks, or avoids over and over. This page looks at what is going
            on in the brain when something is learned and repeated, so the habits
            in the rest of the guide make a little more sense.
          </p>
          <GuideNav current="/information/brain" />
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="prose">
          <p className="section-label">Learning</p>
          <h2>Learning means stronger connections, not new cells</h2>
          <p>
            Your brain is made of billions of nerve cells called neurons. Each one
            takes in signals through branches called dendrites and passes them on
            through a long fiber called an axon. Inside a neuron the signal is
            electrical; to cross the tiny gap to the next neuron (a synapse), it
            becomes chemical, carried by messengers called neurotransmitters.
          </p>
          <p>
            When neurons work together again and again, the connections between them
            get better at passing signals: faster and more accurate. That is what
            learning is. Practicing piano, for example, strengthens the pathways the
            skill uses. Pathways that go unused weaken, but a skill you learned really
            well can stay strong even after a long break.
          </p>
          <p>
            A common myth is that learning means growing new brain cells. In one study
            described by BrainFacts.org, about 82% of future teachers either believed
            that or weren&rsquo;t sure how learning works.
          </p>
          <div className="callout note">
            <h3>Why this matters for habits</h3>
            <p>
              The same thing happens with everyday habits, helpful or not. A
              well-practiced pattern, like checking things three times or staying
              home instead of going out, runs along a well-worn path, which is part of
              why it feels automatic. Changing it usually takes repeated practice of
              something new, not just deciding to stop. That is also how therapies
              like exposure and CBT work (see <Link href="/information/kinds-of-help">Kinds of help</Link>).
            </p>
          </div>
          <p className="src-note">
            Source:{" "}
            <a href={SRC.brainfacts} target="_blank" rel="noopener noreferrer">
              BrainFacts.org / Society for Neuroscience — How does the brain learn? (2023)
            </a>
          </p>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="prose">
          <p className="section-label">Paying attention</p>
          <h2>The same brain works differently for different goals</h2>
          <p>
            Your brain changes how it handles the same information depending on what
            you are trying to do. Scientists call this <strong>cognitive control</strong>.
            It is what stops you from eating a friend&rsquo;s lunch just because you
            are hungry.
          </p>
          <figure className="stroop">
            <div className="stroop-words" aria-hidden="true">
              {STROOP.map(([word, color], i) => (
                <span key={i} style={{ color }}>{word}</span>
              ))}
            </div>
            <figcaption>
              <strong>Try it:</strong> say the <em>ink color</em> of each word out loud, not the
              word. Most people slow down, because reading is so practiced that it
              jumps in first. (The words are YELLOW, RED, BLUE, GREEN, PURPLE and BLUE,
              printed in blue, green, red, purple, blue and green ink.)
            </figcaption>
          </figure>
          <p>
            This color-word test is called the Stroop task. It shows the brain
            processing the same word two ways: reading it, or naming its color.
            Everyone&rsquo;s brain does this a little differently, which makes it
            hard to study. In 2018, researchers at Washington University in St. Louis
            (engineer ShiNung Ching and psychologist Todd Braver) got a National
            Science Foundation grant to build a separate model of each person&rsquo;s
            brain activity, instead of averaging everyone together. They hope it could
            one day help diagnose problems with thinking and attention.
          </p>
          <p>
            That idea fits this whole site: the same condition can look different in
            different people, which is one reason the signs are so easy to miss.
          </p>
          <p className="src-note">
            Source:{" "}
            <a href={SRC.washu} target="_blank" rel="noopener noreferrer">
              The Source, Washington University in St. Louis — Diving in to how our brains process information (2018)
            </a>
          </p>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <p className="section-label">By the numbers</p>
          <h2>A few brain facts</h2>
          <hr className="rule" />
          <div className="stats">
            <div className="stat">
              <div className="num">~3 lb</div>
              <div className="cap">is what an adult brain weighs, only about 2% of body weight.</div>
            </div>
            <div className="stat">
              <div className="num">20%</div>
              <div className="cap">of the body&rsquo;s oxygen and blood goes to the brain.</div>
            </div>
            <div className="stat">
              <div className="num">~75%</div>
              <div className="cap">of the brain is water. Being even a little dehydrated can affect how well it works.</div>
            </div>
            <div className="stat">
              <div className="num">Billions</div>
              <div className="cap">of neurons (one common estimate is about 100 billion), linked by trillions of synapses.</div>
            </div>
            <div className="stat">
              <div className="num">~25</div>
              <div className="cap">is roughly the age the brain finishes maturing. Teen brains are still under construction.</div>
            </div>
            <div className="stat">
              <div className="num">0</div>
              <div className="cap">true multitasking. The brain switches quickly between tasks, which raises mistakes and slows you down.</div>
            </div>
          </div>
          <p className="src-note">
            Source:{" "}
            <a href={SRC.dent} target="_blank" rel="noopener noreferrer">
              Dent Neurologic Institute — 22 facts about the brain (2019, updated 2022)
            </a>
            . These are rounded estimates from a clinic&rsquo;s fact list.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="prose">
          <p className="section-label">Taking care of it</p>
          <h2>Everyday things that affect how your brain works</h2>
          <ul>
            <li>
              <strong>Sleep.</strong> Not getting enough sleep makes judgment, memory and
              reaction time worse. Researchers have also found that losing sleep makes
              dissociation (spacing out, feeling unreal) more likely.
            </li>
            <li>
              <strong>Movement.</strong> Aerobic exercise is linked to the growth of new
              neurons and to brain chemicals that affect mood, like serotonin.
            </li>
            <li>
              <strong>One thing at a time.</strong> Since the brain switches rather than
              multitasks, a habit of juggling many things at once can look like a focus
              problem even when it isn&rsquo;t one, and it can hide one that is.
            </li>
            <li>
              <strong>Patience with change.</strong> New habits are new pathways. They get
              easier with repetition.
            </li>
          </ul>
          <p className="src-note">
            Sources:{" "}
            <a href={SRC.dent} target="_blank" rel="noopener noreferrer">Dent Neurologic Institute</a>;{" "}
            <a href={SRC.noba} target="_blank" rel="noopener noreferrer">Noba Project — Dissociative Disorders</a>;{" "}
            <a href={SRC.brainfacts} target="_blank" rel="noopener noreferrer">BrainFacts.org</a>
          </p>
          <div className="callout help">
            <h3>Noticing your own habits</h3>
            <p>
              The <Link href="/survey">habit check-in</Link> walks through everyday habits
              and shows which conditions in the <Link href="/information">field guide</Link>{" "}
              they can overlap with. It&rsquo;s for learning, not diagnosing.
            </p>
          </div>
          </div>
        </div>
      </section>
    </>
  );
}
