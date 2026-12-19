"use client";

import Link from "next/link";
import { useStars } from "../fun/stars";

// The bar at the top of the Play section: Games / Trade Market tabs and the lucky-star count.
export default function PlayTabs({ current, bump = 0 }) {
  const { balance } = useStars();
  return (
    <div className="play-bar">
      <nav className="play-tabs" aria-label="Play section">
        <Link href="/play" className={current === "games" ? "is-current" : ""} aria-current={current === "games" ? "page" : undefined}>
          Games
        </Link>
        <Link href="/play/market" className={current === "market" ? "is-current" : ""} aria-current={current === "market" ? "page" : undefined}>
          Trade Market
        </Link>
      </nav>
      <p className="play-stars">
        <span className="play-star" aria-hidden="true" />
        <span className="sr-only">Lucky stars: </span>
        <span key={bump} className="play-stars-num">{balance}</span>
        <span className="play-stars-label" aria-hidden="true">lucky stars</span>
      </p>
    </div>
  );
}
