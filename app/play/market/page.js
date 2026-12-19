import MarketClient from "./MarketClient";
import "../play.css";
import "./market.css";

export const metadata = {
  title: "Trade Market",
  description: "Trade the lucky stars you earn in the games for new looks for the site.",
};

export default function MarketPage() {
  return (
    <>
      <section className="pageblock">
        <div className="wrap">
          <p className="eyebrow">Play</p>
          <h1>Trade Market</h1>
          <p className="lede">
            Trade the lucky stars you earn in the games for new looks for the site. Anything you unlock shows up in Fun
            settings under Lucky stars.
          </p>
        </div>
      </section>
      <section className="section">
        <div className="wrap">
          <MarketClient />
        </div>
      </section>
    </>
  );
}
