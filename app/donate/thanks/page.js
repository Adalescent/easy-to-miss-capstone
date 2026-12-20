import Link from "next/link";

// Stripe sends people here after they give through the "Support Easy to Miss" link.
export const metadata = {
  title: "Thank you",
  description: "Thank you for supporting Easy to Miss.",
  robots: { index: false },
};

export default function ThanksPage() {
  return (
    <section className="pageblock give-thanks">
      <div className="wrap">
        <p className="eyebrow">Thank you</p>
        <h1>Thank you for supporting Easy to Miss</h1>
        <p className="lede">
          Your gift went through. It will be used only to keep this website online
          and to add new pages and resources.
        </p>
        <p className="give-thanks-links">
          <Link className="btn primary" href="/information">Explore the field guide</Link>
          <Link className="btn" href="/donate">Back to Give</Link>
        </p>
      </div>
    </section>
  );
}
