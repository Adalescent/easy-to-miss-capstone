"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useFun } from "../FunProvider";
import useFx from "../useFx";
import { Sticker } from "../../stickers/StickerLayer";
import { UPDATES } from "../../data/updates";
import { ProfileBannerArt, ProfilePortrait } from "./art";
import { TUNES, playTune } from "./tunes";
import "./sprinkle.css";
import { track as countIt } from "../../stats/track";

/*
  The extra parts of the Sprinkle Profile theme (a lucky-star theme from the Trade Market):
  a bakeshop banner above the menu, and a profile sidebar in the style of a 2000s profile page.
  Their boxes are always on the page but hidden unless this theme is on, so nothing jumps.
*/

export const PROFILE_THEME = "lucky-sprinkle";
const PROFILE_KEY = "etm-profile-v1";

function useActive() {
  const { prefs } = useFun();
  return prefs.on && prefs.theme === PROFILE_THEME;
}

function loadProfile() {
  try {
    const s = JSON.parse(localStorage.getItem(PROFILE_KEY) || "null") || {};
    return { mood: typeof s.mood === "string" ? s.mood : "cozy", visits: Number.isFinite(s.visits) ? s.visits : 0 };
  } catch {
    return { mood: "cozy", visits: 0 };
  }
}
function saveProfile(p) {
  try { localStorage.setItem(PROFILE_KEY, JSON.stringify(p)); } catch { /* ignore */ }
}

export function ProfileBanner() {
  const active = useActive();
  return (
    <div className="pf-top">
      {active ? (
        <>
          <div className="pf-awning" aria-hidden="true" />
          <div className="pf-banner">
            <ProfileBannerArt />
            <Link href="/" className="pf-title">
              Easy to Miss
              <span className="pf-title-sub">subtle &amp; hidden mental disorders</span>
            </Link>
          </div>
          <div className="pf-ticker" aria-hidden="true">
            <span>
              ♡ welcome to the bakeshop ♡ take your time, read gently, and be kind to yourself ♡ grab a cupcake ♡ you are
              doing better than you think ♡
            </span>
          </div>
        </>
      ) : null}
    </div>
  );
}

const MOODS = [
  ["cozy", "cozy", "(ᵔᴥᵔ)"],
  ["sleepy", "sleepy", "(－_－) zzZ"],
  ["hopeful", "hopeful", "(✿◠‿◠)"],
  ["wobbly", "a bit wobbly", "(・_・;)"],
  ["proud", "proud of myself", "(๑•̀ᴗ•́)و"],
  ["calm", "calm", "( ˘ ³˘)♡"],
];
const LINES = [
  "Drink some water, okay?",
  "Rest counts as doing something.",
  "You're doing better than you think!",
  "Small steps are still steps.",
  "Asking for help is brave.",
  "I saved you a cupcake!",
];

function ProfileBox() {
  const [p, setP] = useState({ mood: "cozy", visits: 0 });
  const [line, setLine] = useState("");
  const [n, setN] = useState(0);
  const { sfx, burst, lively } = useFx();
  const picRef = useRef(null);
  useEffect(() => {
    const cur = loadProfile();
    // count one visit per browser session
    let counted = false;
    try { counted = sessionStorage.getItem("etm-profile-visit") === "1"; sessionStorage.setItem("etm-profile-visit", "1"); } catch { /* ignore */ }
    const next = counted ? cur : { ...cur, visits: cur.visits + 1 };
    if (!counted) saveProfile(next);
    setP(next);
  }, []);
  const mood = MOODS.find((m) => m[0] === p.mood) || MOODS[0];
  const pat = useCallback(() => {
    setLine(LINES[(n + Math.floor(Math.random() * LINES.length)) % LINES.length]);
    setN((x) => x + 1);
    sfx("pop");
    if (lively) burst(picRef.current, 12);
  }, [n, sfx, burst, lively]);
  return (
    <section className="pf-box pf-profile" aria-labelledby="pf-profile-h">
      <h2 id="pf-profile-h" className="pf-box-title">Pudding &amp; Meringue</h2>
      <div className="pf-profile-row">
        <button type="button" className="pf-portrait" onClick={pat} ref={picRef} aria-label="Pat Pudding" data-fun-silent="">
          <span key={n} className={n ? "pf-portrait-in is-happy" : "pf-portrait-in"}><ProfilePortrait /></span>
        </button>
        <div className="pf-profile-info">
          <p className="pf-quote">&ldquo;be gentle with your brain&rdquo;</p>
          <p className="pf-online"><span className="pf-dot" aria-hidden="true" /> Online now!</p>
          <p className="pf-visits">
            Visits on this device: <span className="pf-counter">{String(p.visits).padStart(5, "0")}</span>
          </p>
        </div>
      </div>
      <p className="pf-say" role="status">{line ? <span key={n}>Pudding says: {line}</span> : null}</p>
      <div className="pf-mood">
        <label htmlFor="pf-mood">Mood:</label>
        <select id="pf-mood" value={mood[0]} onChange={(e) => { const next = { ...p, mood: e.target.value }; setP(next); saveProfile(next); }}>
          {MOODS.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
        </select>
        <span className="pf-mood-face" aria-hidden="true">{mood[2]}</span>
      </div>
    </section>
  );
}

function QuickLinks() {
  return (
    <section className="pf-box" aria-labelledby="pf-links-h">
      <h2 id="pf-links-h" className="pf-box-title">Things to do here</h2>
      <ul className="pf-links">
        <li><Link href="/survey"><span aria-hidden="true">☁</span> Take the check-in</Link></li>
        <li><Link href="/play"><span aria-hidden="true">★</span> Play a game</Link></li>
        <li><Link href="/experiences"><span aria-hidden="true">✉</span> Read experiences</Link></li>
        <li><Link href="/medical-and-insurance"><span aria-hidden="true">♡</span> Find support</Link></li>
      </ul>
    </section>
  );
}

function MusicPlayer() {
  const [track, setTrack] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [vol, setVol] = useState(0.5);
  const [secs, setSecs] = useState(0);
  const player = useRef(null);
  const active = useActive();

  const stop = useCallback(() => {
    player.current?.stop();
    player.current = null;
    setPlaying(false);
    setSecs(0);
  }, []);
  const start = useCallback((i) => {
    player.current?.stop();
    player.current = playTune(TUNES[i], vol);
    if (player.current) countIt("tune", i);
    setPlaying(Boolean(player.current));
    setSecs(0);
  }, [vol]);
  useEffect(() => {
    if (!playing) return undefined;
    const t = setInterval(() => setSecs((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [playing]);
  useEffect(() => () => player.current?.stop(), []);
  useEffect(() => { if (!active) stop(); }, [active, stop]);

  const go = (d) => {
    const i = (track + d + TUNES.length) % TUNES.length;
    setTrack(i);
    if (playing) start(i);
  };
  const time = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, "0")}`;
  return (
    <section className="pf-box pf-player" aria-labelledby="pf-player-h">
      <h2 id="pf-player-h" className="pf-box-title">Now playing</h2>
      <div className="pf-screen">
        <div className="pf-screen-top">
          <span className="pf-time" aria-label={`Time ${time}`}>{time}</span>
          <span className={`pf-bars${playing ? " is-playing" : ""}`} aria-hidden="true">
            {Array.from({ length: 9 }, (_, i) => <i key={i} style={{ "--d": `${0.45 + ((i * 37) % 30) / 60}s` }} />)}
          </span>
        </div>
        <p className="pf-track" aria-live="polite"><span>{track + 1}. {TUNES[track].title}</span></p>
      </div>
      <div className="pf-controls">
        <button type="button" onClick={() => go(-1)} aria-label="Previous song" data-fun-silent="">⏮</button>
        {playing ? (
          <button type="button" className="is-main" onClick={stop} aria-label="Stop" data-fun-silent="">■</button>
        ) : (
          <button type="button" className="is-main" onClick={() => start(track)} aria-label={`Play ${TUNES[track].title}`} data-fun-silent="">▶</button>
        )}
        <button type="button" onClick={() => go(1)} aria-label="Next song" data-fun-silent="">⏭</button>
        <label className="pf-vol">
          <span className="sr-only">Volume</span>
          <input type="range" min="0" max="1" step="0.05" value={vol} onChange={(e) => { const v = Number(e.target.value); setVol(v); player.current?.setVolume(v); }} />
        </label>
      </div>
      <p className="pf-fine">Original tunes. Music only plays when you press play.</p>
    </section>
  );
}

const TOP8 = [["fox", "Fox"], ["pumpkin", "Pumpkin"], ["acorn", "Acorn"], ["sunflower", "Sunny"], ["cinnamon", "Cinna"], ["cat", "Marmalade"], ["bee", "Buzz"], ["candle", "Glow"]];

function TopEight() {
  return (
    <section className="pf-box" aria-labelledby="pf-top8-h">
      <h2 id="pf-top8-h" className="pf-box-title">Top 8 friends</h2>
      <ul className="pf-top8">
        {TOP8.map(([s, name]) => (
          <li key={s}>
            <Sticker name={s} style={{ "--size": "54px" }} />
            <span className="pf-friend">{name}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function BakeryBlog() {
  return (
    <section className="pf-box" aria-labelledby="pf-blog-h">
      <h2 id="pf-blog-h" className="pf-box-title">Bakery blog</h2>
      <ul className="pf-blog">
        {UPDATES.map((u) => (
          <li key={u.text}><span className="pf-blog-date">{u.date}</span> {u.text}</li>
        ))}
      </ul>
    </section>
  );
}

const BLINKIES = ["kindness zone ♡", "rest is ok", "brains are cool", "ask for help ★"];

export function ProfileSidebar() {
  const active = useActive();
  return (
    <aside className="pf-side" aria-label="Profile">
      {active ? (
        <>
          <ProfileBox />
          <QuickLinks />
          <MusicPlayer />
          <TopEight />
          <BakeryBlog />
          <div className="pf-blinkies" aria-hidden="true">
            {BLINKIES.map((b, i) => <span key={b} className={`pf-blinkie b${i}`}>{b}</span>)}
          </div>
        </>
      ) : null}
    </aside>
  );
}
