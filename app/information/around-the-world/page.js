import Link from "next/link";
import GuideNav from "../../components/GuideNav";

export const metadata = {
  title: "Around the world",
  description:
    "How common mental disorders are worldwide, why so many people can't get care, and who is working to change that.",
};

const SRC = {
  who: "https://www.who.int/news-room/fact-sheets/detail/mental-disorders",
  hope: "https://www.projecthope.org/news-stories/story/the-global-mental-health-crisis-10-numbers-to-note/",
  ama: "https://www.ama-assn.org/about/leadership/lack-access-evidence-based-mental-health-care-poses-grave-threat",
  wfmh: "https://wfmh.global/",
  ugmh: "https://unitedgmh.org/mental-health-support",
  helpline: "https://findahelpline.com/",
};

export default function AroundTheWorldPage() {
  return (
    <>
      <section className="pageblock">
        <div className="wrap">
          <p className="eyebrow">Around the world</p>
          <h1>Mental health around the world</h1>
          <p className="lede">
            The conditions in this guide are not rare and not just an American topic.
            They affect people in every country, and in most places the hardest part
            is not knowing what helps, but being able to get it.
          </p>
          <GuideNav current="/information/around-the-world" />
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <p className="section-label">The big picture</p>
          <h2>By the numbers</h2>
          <hr className="rule" />
          <div className="stats">
            <div className="stat">
              <div className="num">1 in 7</div>
              <div className="cap">people worldwide, about 1.2 billion, lived with a mental disorder in 2023.</div>
              <div className="src">World Health Organization (2026)</div>
            </div>
            <div className="stat">
              <div className="num">470M</div>
              <div className="cap">people had an anxiety disorder and 322 million had depression, the two most common.</div>
              <div className="src">World Health Organization (2026)</div>
            </div>
            <div className="stat">
              <div className="num">1 in 7</div>
              <div className="cap">young people ages 10 to 19 has a mental health condition.</div>
              <div className="src">Project HOPE (2024)</div>
            </div>
            <div className="stat">
              <div className="num">9%</div>
              <div className="cap">of people with depression around the world get adequate treatment.</div>
              <div className="src">Project HOPE (2024)</div>
            </div>
            <div className="stat">
              <div className="num">~2%</div>
              <div className="cap">of the average country&rsquo;s health budget goes to mental health.</div>
              <div className="src">Project HOPE (2024)</div>
            </div>
            <div className="stat">
              <div className="num">$16T</div>
              <div className="cap">is the estimated cost of mental health conditions to the world economy from 2011 to 2030.</div>
              <div className="src">Project HOPE (2024)</div>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="prose">
          <p className="section-label">The treatment gap</p>
          <h2>Help exists, but most people can&rsquo;t reach it</h2>
          <p>
            Effective treatments exist. Talk therapies work for anxiety, depression and
            PTSD, medicine can help depending on age and severity, and there are proven
            treatments for many other conditions too. Even so, the World Health
            Organization says most people don&rsquo;t have access to effective care:
            only about 4 in 10 people with psychosis and about 1 in 3 people with
            depression get formal mental health care.
          </p>
          <p>
            Some groups carry a heavier load. About 1 in 5 people who live through war
            or conflict develop a condition like depression, anxiety or PTSD. People with
            serious mental illness are about twice as likely to develop heart and
            metabolic diseases, which is a reminder that mental and physical health are
            connected.
          </p>
          <p className="src-note">
            Sources:{" "}
            <a href={SRC.who} target="_blank" rel="noopener noreferrer">World Health Organization — Mental disorders fact sheet (2026)</a>;{" "}
            <a href={SRC.hope} target="_blank" rel="noopener noreferrer">Project HOPE — The global mental health crisis: 10 numbers to note (2024)</a>
          </p>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="prose">
          <p className="section-label">Closer to home</p>
          <h2>Why care is hard to reach in the U.S.</h2>
          <ul>
            <li>More than a third of people in the U.S. live where there aren&rsquo;t enough mental health professionals.</li>
            <li>About 80% of rural counties don&rsquo;t have a single psychiatrist.</li>
            <li>Two-thirds of Americans with a mental health condition couldn&rsquo;t get treatment in 2021, even though they had health insurance.</li>
            <li>The American Medical Association says insurers often don&rsquo;t follow the law that requires mental health to be covered as well as physical health.</li>
          </ul>
          <p>The AMA&rsquo;s ideas for closing the gap:</p>
          <ul>
            <li>
              <strong>Mental health care in the regular doctor&rsquo;s office.</strong> Up to 70% of
              primary care visits involve a mental or behavioral health concern, so family
              doctors and their teams can screen and treat, with psychiatrists helping.
            </li>
            <li><strong>Train more psychiatrists</strong> by adding residency spots.</li>
            <li><strong>Make insurers follow the rules</strong> about covering mental health care.</li>
            <li><strong>Keep telehealth</strong>, so people far from an office can still see someone.</li>
          </ul>
          <p className="src-note">
            Sources:{" "}
            <a href={SRC.ama} target="_blank" rel="noopener noreferrer">American Medical Association — Lack of access to evidence-based mental health care poses grave threat (2022)</a>;{" "}
            <a href={SRC.hope} target="_blank" rel="noopener noreferrer">Project HOPE (2024)</a>
          </p>
          <p>
            For what this means when you are looking for care, see{" "}
            <Link href="/medical-and-insurance">Medical &amp; Insurance</Link>.
          </p>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <p className="section-label">Who is working on it</p>
          <h2>Organizations to know</h2>
          <hr className="rule" />
          <div className="cards two" style={{ marginTop: 20 }}>
            <div className="card">
              <h3>World Health Organization</h3>
              <p>
                Leads a worldwide mental health action plan running to 2030, focused on
                leadership, care in communities, prevention, and research. Its mhGAP program
                trains regular health workers to recognize and treat mental disorders where
                specialists are scarce.
              </p>
              <p className="card-meta"><a href={SRC.who} target="_blank" rel="noopener noreferrer">who.int</a></p>
            </div>
            <div className="card">
              <h3>World Federation for Mental Health</h3>
              <p>
                One of the oldest mental health advocacy groups, founded in 1948. It
                started World Mental Health Day, held every year on October 10, and works
                on awareness, prevention, and recovery-focused care.
              </p>
              <p className="card-meta"><a href={SRC.wfmh} target="_blank" rel="noopener noreferrer">wfmh.global</a></p>
            </div>
            <div className="card">
              <h3>United for Global Mental Health</h3>
              <p>
                A charity based in the U.K. that pushes governments and organizations to
                change the policies that keep people from getting care. It doesn&rsquo;t
                offer support itself, but points people to free helplines and trusted
                resources.
              </p>
              <p className="card-meta"><a href={SRC.ugmh} target="_blank" rel="noopener noreferrer">unitedgmh.org</a></p>
            </div>
            <div className="card">
              <h3>Find A Helpline</h3>
              <p>
                A free directory of checked crisis and support lines in more than 175
                countries, by phone, text or chat. You don&rsquo;t have to be in crisis to
                use one; feeling like &ldquo;I need help but don&rsquo;t know where to
                start&rdquo; is enough.
              </p>
              <p className="card-meta"><a href={SRC.helpline} target="_blank" rel="noopener noreferrer">findahelpline.com</a></p>
            </div>
          </div>
          <p className="src-note">
            Sources:{" "}
            <a href={SRC.who} target="_blank" rel="noopener noreferrer">WHO (2026)</a>;{" "}
            <a href={SRC.wfmh} target="_blank" rel="noopener noreferrer">World Federation for Mental Health</a>;{" "}
            <a href={SRC.ugmh} target="_blank" rel="noopener noreferrer">United for Global Mental Health — Mental health support resources</a>;{" "}
            <a href="https://findahelpline.com/about" target="_blank" rel="noopener noreferrer">Find A Helpline — About</a>
          </p>
          <div className="callout help">
            <h3>Wherever you are</h3>
            <p>
              In the U.S., call or text <strong>988</strong> any time. Anywhere else, <a href={SRC.helpline} target="_blank" rel="noopener noreferrer">findahelpline.com</a>{" "}
              shows free, confidential support near you.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
