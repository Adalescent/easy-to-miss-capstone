import AppealClient from "./AppealClient";
import "../experiences.css";

export const metadata = {
  title: "Ask for a review",
  description: "If you were blocked from the Personal Experiences page, ask the site owner to review it.",
  robots: { index: false },
};

export default function AppealPage() {
  return (
    <>
      <section className="pageblock">
        <div className="wrap">
          <p className="eyebrow">Personal Experiences</p>
          <h1>Ask for a review</h1>
          <p className="lede">
            If you were blocked from posting, replying and reacting, you can explain what happened. Only the site
            owner reads this.
          </p>
        </div>
      </section>
      <section className="section exp-section">
        <div className="wrap">
          <AppealClient />
        </div>
      </section>
    </>
  );
}
