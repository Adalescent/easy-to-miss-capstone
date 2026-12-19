"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import GameShell from "../GameShell";
import { buildSorterGame, quoted, NAME } from "../logic";
import { track } from "../../stats/track";

const ROUNDS = 8;

function endMessage(score, total) {
  if (score === total) return "You matched every one. Sharp eyes!";
  if (score >= total * 0.6) return "Nice work. You’re spotting the quiet signs.";
  return "These really are easy to miss, which is the whole point of this project. Want another round?";
}

export default function SignSorter({ fx, addStars, onExit }) {
  const [phase, setPhase] = useState("start"); // start | play | end
  const [rounds, setRounds] = useState([]);
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState(null);
  const [log, setLog] = useState([]);
  const nextRef = useRef(null);
  const promptRef = useRef(null);
  const endRef = useRef(null);

  useEffect(() => {
    if (picked && nextRef.current) nextRef.current.focus();
  }, [picked]);
  useEffect(() => {
    if (phase === "play") promptRef.current?.focus();
    if (phase === "end") endRef.current?.focus();
  }, [phase, i]);

  function start() {
    setRounds(buildSorterGame(ROUNDS));
    setI(0);
    setPicked(null);
    setLog([]);
    setPhase("play");
    track("g", "sorter", "play");
  }

  function choose(id, el) {
    if (picked) return;
    const round = rounds[i];
    const ok = id === round.item.from;
    setPicked(id);
    setLog((l) => [...l, { item: round.item, ok }]);
    track("g", "sorter", ok ? "right" : "wrong");
    if (ok) {
      addStars(1);
      fx.sfx("good");
      fx.burst(el, 10);
    } else {
      fx.sfx("bad");
    }
  }

  function next() {
    if (i + 1 >= rounds.length) {
      setPhase("end");
      track("g", "sorter", "done");
      fx.sfx("win");
      fx.burst({ x: window.innerWidth / 2, y: window.innerHeight / 3 }, 26);
    } else {
      setI(i + 1);
      setPicked(null);
    }
  }

  if (phase === "start") {
    return (
      <GameShell title="Sign Sorter" onExit={onExit}>
        <div className="game-start">
          <p>
            Each round shows one quiet sign (or one “often mistaken for” line) from the field guide. Pick the
            entry that lists it. {ROUNDS} rounds, no timer.
          </p>
          <p className="game-fineprint">
            Signs overlap a lot in real life. Here you’re only matching each one to where this guide lists it.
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

  if (phase === "end") {
    const score = log.filter((l) => l.ok).length;
    const missed = log.filter((l) => !l.ok);
    return (
      <GameShell title="Sign Sorter" onExit={onExit} status="All done">
        <div className="game-end" ref={endRef} tabIndex={-1}>
          <p className="game-score">
            <span className="game-score-num">{score}</span> of {log.length}
          </p>
          <p>{endMessage(score, log.length)}</p>
          {missed.length ? (
            <>
              <h3 className="game-sub">Worth another look</h3>
              <ul className="game-review">
                {missed.map((m) => (
                  <li key={m.item.key}>
                    {quoted(m.item.text)} is listed under{" "}
                    <Link href={`/information#${m.item.from}`}>{NAME[m.item.from]}</Link>.
                  </li>
                ))}
              </ul>
            </>
          ) : null}
          <div className="game-actions">
            <button type="button" className="btn primary" onClick={start}>
              Play again
            </button>
            <button type="button" className="btn" onClick={onExit}>
              All games
            </button>
          </div>
        </div>
      </GameShell>
    );
  }

  const round = rounds[i];
  const answered = picked !== null;
  const right = answered && picked === round.item.from;
  const last = i + 1 >= rounds.length;

  return (
    <GameShell title="Sign Sorter" onExit={onExit} status={`Round ${i + 1} of ${rounds.length}`}>
      <div className="game-dots" aria-hidden="true">
        {rounds.map((r, k) => (
          <span key={r.item.key} className={k < log.length ? (log[k].ok ? "is-done" : "is-missed") : k === i ? "is-now" : ""} />
        ))}
      </div>

      <div className="game-prompt" ref={promptRef} tabIndex={-1}>
        <p className="game-kicker">
          {round.item.kind === "sign" ? "Which entry in the guide lists this sign?" : "Which entry in the guide says this?"}
        </p>
        <blockquote className="game-quote">{round.item.text}</blockquote>
      </div>

      <div className="game-opts" role="group" aria-label="Choices">
        {round.options.map((id) => {
          const state = !answered ? "" : id === round.item.from ? "is-right" : id === picked ? "is-miss" : "is-dim";
          return (
            <button
              key={id}
              type="button"
              data-fun-silent=""
              className={`game-opt ${state}`}
              disabled={answered}
              onClick={(e) => choose(id, e.currentTarget)}
            >
              {NAME[id]}
              {state === "is-right" ? (
                <>
                  <span className="game-badge" aria-hidden="true">✓</span>
                  <span className="sr-only"> (the guide lists it here)</span>
                </>
              ) : null}
              {state === "is-miss" ? <span className="sr-only"> (your pick)</span> : null}
            </button>
          );
        })}
      </div>

      <div className="game-feedback" role="status" aria-live="polite">
        {answered ? (
          <>
            <p className="game-verdict">{right ? "Yes!" : "Not quite."}</p>
            <p>
              That one is listed under <strong>{NAME[round.item.from]}</strong>.
              {right ? "" : " Signs overlap a lot, which is part of why they’re easy to miss."}
            </p>
            <p>
              <Link className="game-link" href={`/information#${round.item.from}`}>
                See it in the guide →
              </Link>
            </p>
            <div className="game-actions">
              <button type="button" className="btn primary" ref={nextRef} onClick={next}>
                {last ? "See how you did" : "Next"}
              </button>
            </div>
          </>
        ) : null}
      </div>
    </GameShell>
  );
}
