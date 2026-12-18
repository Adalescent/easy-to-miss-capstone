import PlayClient from "./PlayClient";

export const metadata = {
  title: "Play",
  description:
    "Short, no-timer mini-games that use what is in the guide: match signs, flip cards, and see how one habit can come from many places.",
};

export default function PlayPage() {
  return (
    <>
      <section className="pageblock">
        <div className="wrap">
          <p className="eyebrow">Mini-Games</p>
          <h1>Learn it by playing</h1>
          <p className="lede">
            Sometimes reading is not the easiest way to take something in. These short games use the same
            information as the rest of the site, in a more hands-on way. They are for learning, not for diagnosing.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <PlayClient />
        </div>
      </section>
    </>
  );
}
