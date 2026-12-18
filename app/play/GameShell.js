"use client";

import { useEffect, useRef } from "react";

// The frame every game shares: a back button, the title, and an optional status line
// (like "Round 3 of 8"). Focus moves to the title when a game opens so screen readers
// and keyboard users land in the right place.
// data-fun-silent: the site-wide click sparkles and sounds stay out of the games,
// which make their own (so a right answer is one clear sound, not two).
export default function GameShell({ title, onExit, status, children }) {
  const headingRef = useRef(null);
  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  return (
    <section className="game" aria-labelledby="game-title" data-fun-silent="">
      <div className="game-top">
        <button type="button" className="btn game-back" onClick={onExit}>
          ← All games
        </button>
        {status ? <p className="game-status">{status}</p> : null}
      </div>
      <h2 id="game-title" className="game-title" tabIndex={-1} ref={headingRef}>
        {title}
      </h2>
      {children}
    </section>
  );
}
