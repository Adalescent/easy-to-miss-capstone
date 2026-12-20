import Link from "next/link";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="cols">
          <div>
            <h4>About this project</h4>
            <p style={{ color: "var(--muted)", fontSize: "0.92rem", maxWidth: "42ch" }}>
              A senior capstone by Nykayla Boyer Moore on the mental disorders
              that are easy to overlook — and how to recognize them, understand
              them, and find real support.
            </p>
          </div>
          <div>
            <h4>Pages</h4>
            <Link href="/">Home</Link>
            <Link href="/information">Information</Link>
            <Link href="/medical-and-insurance">Medical &amp; Insurance</Link>
            <Link href="/survey">Survey</Link>
            <Link href="/experiences">Experiences</Link>
            <Link href="/sources">Sources</Link>
            <Link href="/donate">Give</Link>
            <Link href="/side-projects">Side projects</Link>
            <Link href="/play" className="fun-only">Play</Link>
          </div>
          <div>
            <h4>If you need help now</h4>
            <p style={{ color: "var(--muted)", fontSize: "0.92rem" }}>
              988 Suicide &amp; Crisis Lifeline — call or text{" "}
              <strong>988</strong> (U.S.).
            </p>
            <p style={{ color: "var(--muted)", fontSize: "0.92rem" }}>
              NAMI HelpLine — <strong>1-800-950-6264</strong>, or text{" "}
              <strong>“HelpLine” to 62640</strong>.
            </p>
          </div>
        </div>
        <p className="disclaimer">
          This website is an educational student project. It shares general
          information and is <strong>not medical advice, diagnosis, or
          treatment</strong>. Only a licensed professional can diagnose a mental
          health condition. If you are worried about yourself or someone else,
          please reach out to a qualified provider or one of the resources above.
        </p>
        <p className="disclaimer">
          Visits, game plays and check-ins are counted only as anonymous daily
          totals (by this site, and page views by Vercel Web Analytics): no
          names, accounts, survey answers or tracking cookies.
        </p>
      </div>
    </footer>
  );
}
