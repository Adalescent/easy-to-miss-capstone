"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import "./play.css";
import { useFun } from "../fun/FunProvider";
import useFx from "../fun/useFx";
import SignSorter from "./games/SignSorter";
import MemoryMatch from "./games/MemoryMatch";
import OneHabitManyRoots from "./games/OneHabitManyRoots";
import ChillCorner from "./games/ChillCorner";

function Icon({ children }) {
  return (
    <svg viewBox="0 0 48 48" width="40" height="40" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      {children}
    </svg>
  );
}

const GAMES = [
  {
    id: "sorter",
    title: "Sign Sorter",
    blurb: "Match a quiet sign to the guide entry that lists it.",
    meta: "8 quick rounds",
    Game: SignSorter,
    icon: (
      <Icon>
        <path d="M24 5v14m0 0l-6-6m6 6l6-6" />
        <rect x="5" y="27" width="16" height="15" rx="4" />
        <rect x="27" y="27" width="16" height="15" rx="4" />
      </Icon>
    ),
  },
  {
    id: "memory",
    title: "Memory Match",
    blurb: "Flip cards to pair each condition with one of its quiet signs.",
    meta: "6 pairs",
    Game: MemoryMatch,
    icon: (
      <Icon>
        <rect x="5" y="9" width="21" height="29" rx="5" />
        <rect x="22" y="12" width="21" height="29" rx="5" />
        <circle cx="32.5" cy="26.5" r="3" />
      </Icon>
    ),
  },
  {
    id: "roots",
    title: "One Habit, Many Roots",
    blurb: "Pick every condition that one everyday habit can come from.",
    meta: "5 habits",
    Game: OneHabitManyRoots,
    icon: (
      <Icon>
        <path d="M24 43V22" />
        <path d="M24 30c-9 0-13-5-13-13 9 0 13 5 13 13z" />
        <path d="M24 23c0-8 4-13 13-13 0 8-4 13-13 13z" />
      </Icon>
    ),
  },
  {
    id: "chill",
    title: "Chill Corner",
    blurb: "A pop-it to fidget with and a slow-breathing bubble. No score.",
    meta: "No end",
    Game: ChillCorner,
    icon: (
      <Icon>
        <circle cx="20" cy="29" r="12" />
        <circle cx="36" cy="14" r="6" />
        <circle cx="40" cy="33" r="3" />
      </Icon>
    ),
  },
];

export default function PlayClient() {
  const { prefs, setOn } = useFun();
  const fx = useFx();
  const [gameId, setGameId] = useState(null);
  const [stars, setStars] = useState(0);
  const [bump, setBump] = useState(0);
  const headingRef = useRef(null);
  const lastGame = useRef(null);
  const fromInvite = useRef(false);

  const addStars = useCallback((n) => {
    if (n <= 0) return;
    setStars((s) => s + n);
    setBump((b) => b + 1);
  }, []);

  // After using the invite button, land on the arcade heading. The page only
  // becomes visible a moment after fun mode switches on, so wait until it is.
  useEffect(() => {
    if (!prefs.on || !fromInvite.current) return undefined;
    fromInvite.current = false;
    let frames = 0;
    let raf = 0;
    const focusHeading = () => {
      const el = headingRef.current;
      if (el && el.offsetParent !== null) {
        el.focus();
      } else if (frames++ < 30) {
        raf = requestAnimationFrame(focusHeading);
      }
    };
    raf = requestAnimationFrame(focusHeading);
    return () => cancelAnimationFrame(raf);
  }, [prefs.on]);

  // Coming back from a game puts focus on that game's tile.
  useEffect(() => {
    if (gameId === null && lastGame.current) {
      document.getElementById(`tile-${lastGame.current}`)?.focus();
      lastGame.current = null;
    }
  }, [gameId]);

  const current = GAMES.find((g) => g.id === gameId);

  return (
    <>
      <div className="play-invite callout note">
        <h3>The games live on the fun side of the site</h3>
        <p>
          Flip the switch in the top-right corner to turn on divergent-interactive mode, or press the button below.
          Everything on the rest of the site stays just as it is.
        </p>
        <button
          type="button"
          className="btn primary"
          onClick={() => {
            fromInvite.current = true;
            setOn(true);
          }}
        >
          Turn on fun mode
        </button>
      </div>

      <div className="play-arcade">
        <div className="play-bar">
          <p className="play-note">
            Short games built from what’s in the guide. No timers, nothing saved, and nothing here can diagnose
            anything.
          </p>
          <p className="play-stars">
            <span className="play-star" aria-hidden="true" />
            <span className="sr-only">Stars collected this visit: </span>
            <span key={bump} className="play-stars-num">{stars}</span>
          </p>
        </div>

        {current ? (
          <current.Game
            fx={fx}
            addStars={addStars}
            onExit={() => {
              lastGame.current = gameId;
              setGameId(null);
            }}
          />
        ) : (
          <>
            <h2 className="play-heading" tabIndex={-1} ref={headingRef}>
              Pick a game
            </h2>
            <ul className="game-tiles">
              {GAMES.map((g) => (
                <li key={g.id}>
                  <button type="button" id={`tile-${g.id}`} className="game-tile" onClick={() => setGameId(g.id)}>
                    <span className="game-tile-icon">{g.icon}</span>
                    <span className="game-tile-body">
                      <span className="game-tile-title">{g.title}</span>
                      <span className="game-tile-blurb">{g.blurb}</span>
                      <span className="game-tile-meta">{g.meta}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </>
  );
}
