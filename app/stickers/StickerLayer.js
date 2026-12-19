"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { useFun } from "../fun/FunProvider";
import useFx from "../fun/useFx";
import { STICKERS, StickerArt } from "./art";
import "./stickers.css";
import { track } from "../stats/track";

/*
  Clickable stickers in fun mode (they can be turned off in Fun settings).
  - Wide screens: stickers sit in the empty space beside the page, all the way down.
  - Phones and tablets: a little sticker shelf just above the footer.
  Clicking one makes it move (Lively only), shows a little word and, if sound is on, a pop.
*/

export function Sticker({ name, style, className = "", tabIndex = 0, onFocus }) {
  const { sfx, burst, lively } = useFx();
  const [playing, setPlaying] = useState(0);
  const ref = useRef(null);
  const timer = useRef(0);
  const s = STICKERS[name];
  const onClick = useCallback(() => {
    track("sticker", name);
    sfx("pop");
    if (lively) burst(ref.current, 10);
    setPlaying((n) => n + 1);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setPlaying(0), 1400);
  }, [sfx, burst, lively, name]);
  useEffect(() => () => clearTimeout(timer.current), []);
  return (
    <button
      ref={ref}
      type="button"
      className={`sticker ${playing ? `is-playing st-${s.react}` : ""} ${className}`}
      style={style}
      onClick={onClick}
      onFocus={onFocus}
      tabIndex={tabIndex}
      aria-label={`${s.label} sticker`}
      data-fun-silent=""
    >
      <span className="sticker-inner" key={playing}>
        <StickerArt name={name} />
      </span>
      {playing ? <span className="sticker-word" key={`w${playing}`} aria-hidden="true">{s.caption}</span> : null}
    </button>
  );
}

// One Tab stop per group of stickers; the arrow keys move between them (so keyboard users
// don't have to Tab through every sticker to reach the rest of the page).
function StickerGroup({ className, items, wrapClass }) {
  const [active, setActive] = useState(0);
  const ref = useRef(null);
  const onKeyDown = (e) => {
    const keys = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1, Home: "first", End: "last" };
    if (!(e.key in keys)) return;
    e.preventDefault();
    const buttons = [...ref.current.querySelectorAll(".sticker")];
    const n = buttons.length;
    if (!n) return;
    const k = keys[e.key];
    const next = k === "first" ? 0 : k === "last" ? n - 1 : (active + k + n) % n;
    setActive(next);
    buttons[next].focus();
  };
  const list = items.map((it, i) => (
    <Sticker key={it.key} name={it.name} className={it.className} style={it.style} tabIndex={i === Math.min(active, items.length - 1) ? 0 : -1} onFocus={() => setActive(i)} />
  ));
  return (
    <div className={className} role="group" aria-label="Stickers (use the arrow keys to move between them)" ref={ref} onKeyDown={onKeyDown}>
      {wrapClass ? <div className={wrapClass}>{list}</div> : list}
    </div>
  );
}

const MARGIN_ORDER = ["fox", "pumpkin", "sunflower", "acorn", "cinnamon", "maple", "cat", "candle", "mushrooms", "bee", "apple", "oak", "coffee", "goldfish", "pinecone", "pie", "bow", "snail", "cookie", "orange", "sun"];
const SHELF = ["fox", "pumpkin", "acorn", "sunflower", "cinnamon", "candle", "cat", "bee", "mushrooms", "apple"];

export default function StickerLayer() {
  const { prefs } = useFun();
  const pathname = usePathname();
  const [height, setHeight] = useState(0);
  const show = prefs.on && prefs.stickers !== false;

  useEffect(() => {
    if (!show) return undefined;
    const measure = () => setHeight(document.documentElement.scrollHeight);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(document.querySelector("main") || document.body);
    return () => ro.disconnect();
  }, [show, pathname]);

  if (!show) return null;

  // spread stickers down both sides of the page, a little crooked, never past the footer
  const spots = [];
  const footer = 420;
  for (let i = 0, y = 540; y < height - footer && i < MARGIN_ORDER.length; i++, y += 330) {
    spots.push({
      name: MARGIN_ORDER[i],
      side: i % 2 ? "right" : "left",
      top: y + ((i * 53) % 90),
      tilt: ((i * 37) % 24) - 12,
      size: 78 + ((i * 29) % 22),
      nudge: ((i * 41) % 50) - 25,
    });
  }

  return (
    <>
      <StickerGroup
        className="sticker-margins"
        items={spots.map((p) => ({
          key: `${pathname}-${p.name}`,
          name: p.name,
          className: `is-${p.side}`,
          style: { top: p.top, "--tilt": `${p.tilt}deg`, "--size": `${p.size}px`, "--nudge": `${p.nudge}px` },
        }))}
      />
      <StickerGroup
        className="sticker-shelf"
        wrapClass="wrap sticker-shelf-row"
        items={SHELF.map((n, i) => ({ key: n, name: n, style: { "--tilt": `${((i * 37) % 20) - 10}deg`, "--size": "68px" } }))}
      />
    </>
  );
}

