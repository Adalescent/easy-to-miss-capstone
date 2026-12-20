import Link from "next/link";

export const metadata = {
  title: "Medical & Insurance",
  description:
    "How mental health evaluation works, what coverage can look like, and practical steps to find support.",
};

export default function MedicalPage() {
  return (
    <>
      <section className="pageblock">
        <div className="wrap">
          <p className="eyebrow">Getting Support</p>
          <h1>From noticing a sign to finding real help</h1>
          <p className="lede">
            Recognizing a pattern is the first step. The next is knowing how
            evaluation works, what your coverage might include, and where to
            begin. This page explains the process in plain language. It is
            general information, not medical, legal, or insurance advice — always
            confirm details with a professional and with your own plan. To
            compare screening tools, kinds of therapy and medicine, see{" "}
            <Link href="/information/kinds-of-help">Kinds of help</Link>.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="wrap prose">
          <h2>How an evaluation usually works</h2>
          <p>
            A mental health evaluation often starts with a primary care provider
            or a licensed mental health professional — a psychologist, licensed
            counselor, clinical social worker, or psychiatrist. A first visit
            usually includes a conversation about what you’ve been experiencing,
            sometimes a short screening questionnaire, and a plan for next steps.
            Clinicians use professional criteria (such as the DSM-5-TR) to make a
            diagnosis; a screening tool on its own is only a starting signal, not
            a diagnosis.
          </p>

          <h2>What coverage can look like</h2>
          <p>
            In the United States, federal “parity” rules require many health
            plans to cover mental health and substance-use care at a level
            comparable to physical health care. Marketplace plans, Medicaid, and
            Medicare generally include mental health services, though the
            specific providers, visit limits, and out-of-pocket costs vary a lot
            from plan to plan. The most reliable move is to check your own plan’s
            list of in-network providers and your copay before booking.
          </p>
          <ul>
            <li>Ask your insurer for “in-network behavioral health providers.”</li>
            <li>Confirm the copay or coinsurance for an office visit.</li>
            <li>
              Ask whether telehealth visits are covered — they often expand who
              you can see.
            </li>
            <li>
              If you’re uninsured, ask providers about sliding-scale fees or
              community mental health centers. Groups with free check-ins and
              lower-cost therapy are listed on the{" "}
              <Link href="/donate">Give</Link> page.
            </li>
          </ul>

          <h2>Why care can be hard to reach</h2>
          <p>
            Access is a real barrier, not a personal failing. More than a third
            of the U.S. population lives in an area with a shortage of mental
            health professionals, and many rural counties have no psychiatrist at
            all. Cost, long waitlists, and stigma add to the gap. Knowing this
            ahead of time makes it easier to be persistent — and to lean on
            telehealth, helplines, and community clinics when the nearest office
            is far away.
          </p>

          <h2>Practical steps to get started</h2>
          <ol className="steps">
            <li>
              <strong>Write down what you’ve noticed.</strong> A few specific
              examples and how long they’ve lasted give a provider a clear place
              to start.
            </li>
            <li>
              <strong>Check your coverage.</strong> Call the number on your
              insurance card or log in to find in-network behavioral health
              providers and your copay.
            </li>
            <li>
              <strong>Pick an entry point.</strong> A primary care provider can
              screen and refer, or you can contact a therapist or your school
              counselor directly.
            </li>
            <li>
              <strong>Ask about telehealth and waitlists.</strong> Virtual visits
              and cancellation lists can shorten the wait a lot.
            </li>
            <li>
              <strong>Bring support.</strong> A trusted friend or family member
              can help you prepare questions and remember the answers.
            </li>
          </ol>

          <div className="callout help">
            <h3>If you need help right now</h3>
            <p>
              <strong>988 Suicide &amp; Crisis Lifeline</strong> — call or text{" "}
              <strong>988</strong> anytime in the U.S. for free, confidential
              support.
            </p>
            <p>
              <strong>NAMI HelpLine</strong> — call{" "}
              <strong>1-800-950-6264</strong> or text{" "}
              <strong>“HelpLine” to 62640</strong> for information and referrals.
            </p>
            <p>
              <strong>Outside the U.S.</strong> —{" "}
              <a href="https://findahelpline.com/" target="_blank" rel="noopener noreferrer">Find A Helpline</a>{" "}
              lists free, confidential support lines in more than 175 countries.
            </p>
          </div>

          <p style={{ fontSize: "0.9rem", color: "var(--muted)" }}>
            Sources for this page include the American Medical Association on
            access to care, and NAMI, NIMH, and the 988 Lifeline on finding
            support. Full citations are on the{" "}
            <a href="/sources">Sources</a> page.
          </p>
        </div>
      </section>
    </>
  );
}
