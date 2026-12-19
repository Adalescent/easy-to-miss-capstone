"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import GameShell from "../GameShell";
import { buildMatchDeck, NAME } from "../logic";
import { matchLabels } from "../../data/games";
import { track } from "../../stats/track";

const PAIRS = 6;

export default function MemoryMatch({ fx, addStars, onExit }) {
  const [deck, setDeck] = useState(null); // null = start screen
  const [open, setOpen] = useState([]); // positions currently face up (not yet matched)
  const [matched, setMatched] = useState([]); // pair ids found
  const [moves, setMoves] = useState(0);
  const [note, setNote] = useState("");
  const timer = useRef(null);
  const endRef = useRef(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  const done = deck && matched.length === deck.length / 2;
  useEffect(() => {
    if (done) endRef.current?.focus();
  }, [done]);

  function start() {
    clearTimeout(timer.current);
    setDeck(buildMatchDeck(PAIRS));
    setOpen([]);
    setMatched([]);
    setMoves(0);
    setNote("");
    track("g", "memory", "play");
  }

  function flip(idx, el) {
    const card = deck[idx];
    if (matched.includes(card.pairId) || open.includes(idx)) return;

    // Two cards that did not match are still showing: put them back and open this one.
    if (open.length === 2) {
      clearTimeout(timer.current);
      fx.sfx("flip");
      setOpen([idx]);
      setNote(`Flipped: ${card.text}`);
      return;
    }
    if (open.length === 0) {
      fx.sfx("flip");
      setOpen([idx]);
      setNote(`Flipped: ${card.text}`);
      return;
    }

    // Second card of a try.
    const first = deck[open[0]];
    const tries = moves + 1;
    setMoves(tries);
    if (first.pairId === card.pairId) {
      const found = [...matched, card.pairId];
      setMatched(found);
      setOpen([]);
      track("g", "memory", "right");
      addStars(1);
      fx.burst(el, 10);
      if (found.length === deck.length / 2) {
        track("g", "memory", "done");
        fx.sfx("win");
        fx.burst({ x: window.innerWidth / 2, y: window.innerHeight / 3 }, 26);
        setNote(`You found all ${found.length} pairs in ${tries} ${tries === 1 ? "try" : "tries"}!`);
      } else {
        fx.sfx("good");
        setNote(`Match! ${NAME[card.pairId]} goes with “${matchLabels[card.pairId]}”.`);
      }
    } else {
      track("g", "memory", "wrong");
      fx.sfx("flip");
      setOpen([open[0], idx]);
      setNote(`Not a match: ${first.text} and ${card.text}. Flip another card to keep going.`);
      timer.current = setTimeout(() => setOpen([]), 1400);
    }
  }

  if (!deck) {
    return (
      <GameShell title="Memory Match" onExit={onExit}>
        <div className="game-start">
          <p>
            Flip two cards at a time to pair each condition with one of its quiet signs. {PAIRS} pairs, no timer, and
            you can take as many tries as you like.
          </p>
          <div className="game-actions">
            <button type="button" className="btn primary" onClick={start}>
              Start
            </button>
          </div>
        </div>
      </GameShell>
    );
  }

  const pairIds = [...new Set(deck.map((c) => c.pairId))];

  return (
    <GameShell title="Memory Match" onExit={onExit} status={`${matched.length} of ${pairIds.length} pairs · ${moves} ${moves === 1 ? "try" : "tries"}`}>
      <div className="mm-grid" role="group" aria-label="Cards">
        {deck.map((c, idx) => {
          const isMatched = matched.includes(c.pairId);
          const faceUp = isMatched || open.includes(idx);
          const label = faceUp
            ? `${c.text}${isMatched ? ", matched" : ""}`
            : `Card ${idx + 1} of ${deck.length}, face down`;
          return (
            <button
              key={c.key}
              type="button"
              data-fun-silent=""
              aria-label={label}
              aria-disabled={isMatched ? "true" : undefined}
              className={`mm-card ${faceUp ? "is-up" : ""} ${isMatched ? "is-matched" : ""} ${c.kind === "name" ? "is-name" : "is-label"}`}
              onClick={(e) => flip(idx, e.currentTarget)}
            >
              {faceUp ? <span className="mm-text">{c.text}</span> : <span className="mm-back" aria-hidden="true" />}
            </button>
          );
        })}
      </div>

      <p className="mm-note" role="status" aria-live="polite">
        {note || "Flip a card to begin."}
      </p>

      {done ? (
        <div className="game-end" ref={endRef} tabIndex={-1}>
          <p className="game-verdict">All matched!</p>
          <ul className="game-review">
            {pairIds.map((id) => (
              <li key={id}>
                <Link href={`/information#${id}`}>{NAME[id]}</Link>: {matchLabels[id]}
              </li>
            ))}
          </ul>
          <div className="game-actions">
            <button type="button" className="btn primary" onClick={start}>
              Play again
            </button>
            <button type="button" className="btn" onClick={onExit}>
              All games
            </button>
          </div>
        </div>
      ) : null}
    </GameShell>
  );
}
