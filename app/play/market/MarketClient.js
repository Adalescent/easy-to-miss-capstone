"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useFun } from "../../fun/FunProvider";
import { useStars } from "../../fun/stars";
import useFx from "../../fun/useFx";
import { MARKET, COMING_SOON } from "../../data/market";
import PlayTabs from "../PlayTabs";

// Small pictures of each item on the shelf.
function Preview({ id }) {
  if (id === "theme-sprinkle-profile") {
    return (
      <svg viewBox="0 0 160 110" className="mk-preview-art" aria-hidden="true" focusable="false">
        <rect width="160" height="110" fill="#F9D3E0" />
        {[[14, 12], [44, 30], [128, 16], [146, 70], [20, 84], [96, 98]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="3" fill="#FFFFFF" opacity="0.7" />)}
        <rect x="18" y="8" width="124" height="96" rx="8" fill="#FFF8EE" stroke="#6B4433" strokeWidth="2.5" />
        <path d="M20 10 H140 V22 H20 Z" fill="#FFFFFF" />
        {Array.from({ length: 10 }, (_, i) => <rect key={i} x={20 + i * 12} y="10" width="6" height="12" fill="#F6B6CB" />)}
        {Array.from({ length: 10 }, (_, i) => <circle key={i} cx={26 + i * 12} cy="22" r="6" fill={i % 2 ? "#FFFFFF" : "#F6B6CB"} />)}
        <rect x="24" y="30" width="112" height="22" rx="4" fill="#F9C9DA" />
        <text x="80" y="46" textAnchor="middle" fontSize="12" fontWeight="700" fill="#FFFFFF" stroke="#C9708E" strokeWidth="0.6" fontFamily="Georgia, serif">sweet page</text>
        <rect x="24" y="55" width="112" height="5" rx="2" fill="#CFE8F7" />
        {[0, 1, 2, 3].map((i) => <rect key={i} x={26 + i * 28} y="63" width="24" height="8" rx="4" fill="#FFF8EE" stroke="#E8A7BE" strokeWidth="1.2" />)}
        <rect x="24" y="75" width="30" height="25" rx="3" fill="#FCE4EC" stroke="#E8A7BE" strokeWidth="1" />
        <circle cx="39" cy="85" r="6" fill="#FFFFFF" stroke="#6B4433" strokeWidth="1" />
        <rect x="58" y="75" width="78" height="25" rx="3" fill="#FFFFFF" stroke="#E8A7BE" strokeWidth="1" />
        <rect x="62" y="79" width="40" height="5" rx="2" fill="#F6B6CB" />
        <rect x="62" y="88" width="68" height="3" rx="1.5" fill="#D9C4BA" />
        <rect x="62" y="93" width="58" height="3" rx="1.5" fill="#D9C4BA" />
      </svg>
    );
  }
  return null;
}

function Item({ item }) {
  const { balance, buy, owns } = useStars();
  const { prefs, setTheme } = useFun();
  const fx = useFx();
  const [asking, setAsking] = useState(false);
  const [msg, setMsg] = useState("");
  const btnRef = useRef(null);
  const owned = owns(item.id);
  const inUse = item.kind === "theme" && prefs.theme === item.theme;
  const short = item.price - balance;

  function trade() {
    const r = buy(item);
    setAsking(false);
    if (r === "ok") {
      fx.sfx("win");
      fx.burst(btnRef.current, 26);
      setMsg(`Unlocked! ${item.name} is now in Fun settings under Lucky stars.`);
    } else if (r === "short") {
      setMsg(`You need ${item.price - balance} more stars.`);
    }
  }

  return (
    <li className={`mk-item card${owned ? " is-owned" : ""}`}>
      <div className="mk-preview"><Preview id={item.id} /></div>
      <h3>{item.name}</h3>
      <p className="mk-kind">{item.kind === "theme" ? "Lucky-star theme" : "Item"}</p>
      <p className="mk-blurb">{item.blurb}</p>
      <p className="mk-price"><span className="play-star" aria-hidden="true" /> {item.price} lucky stars</p>
      <div className="mk-actions" ref={btnRef}>
        {owned ? (
          inUse ? (
            <p className="mk-inuse">In use now</p>
          ) : (
            <button type="button" className="btn primary" onClick={() => { setTheme(item.theme); setMsg(`Now using ${item.name}.`); }}>
              Use it now
            </button>
          )
        ) : asking ? (
          <div className="mk-confirm" role="group" aria-label={`Trade for ${item.name}?`}>
            <p>Trade {item.price} lucky stars for {item.name}?</p>
            <div className="exp-row">
              <button type="button" className="btn primary" onClick={trade}>Yes, trade</button>
              <button type="button" className="btn" onClick={() => setAsking(false)}>Not yet</button>
            </div>
          </div>
        ) : short > 0 ? (
          <>
            <button type="button" className="btn" disabled>Need {short} more star{short === 1 ? "" : "s"}</button>
            <Link href="/play" className="mk-earn">Earn stars in the games</Link>
          </>
        ) : (
          <button type="button" className="btn primary" onClick={() => { setMsg(""); setAsking(true); }}>
            Trade {item.price} stars
          </button>
        )}
      </div>
      <p className="mk-msg" role="status">{msg}</p>
    </li>
  );
}

export default function MarketClient() {
  const { setOn } = useFun();
  return (
    <>
      <div className="play-invite callout note">
        <h3>The Trade Market lives on the fun side of the site</h3>
        <p>Flip the switch in the top-right corner, or press the button below, to see it.</p>
        <button type="button" className="btn primary" onClick={() => setOn(true)}>Turn on fun mode</button>
      </div>
      <div className="play-arcade">
        <PlayTabs current="market" />
        <div className="mk-shop">
          <div className="mk-awning" aria-hidden="true" />
          <h2 className="mk-title">On the shelf</h2>
          <ul className="mk-shelf">
            {MARKET.map((item) => <Item key={item.id} item={item} />)}
            {Array.from({ length: COMING_SOON }, (_, i) => (
              <li key={`soon-${i}`} className="mk-item mk-soon" aria-label="Coming soon">
                <span aria-hidden="true">?</span>
                <p>Coming soon</p>
              </li>
            ))}
          </ul>
          <p className="mk-fine">Stars and unlocked items are saved on this device only. Clearing your browser data clears them.</p>
        </div>
      </div>
    </>
  );
}
