"use client";

import { useEffect, useRef, useState } from "react";
import GameShell from "../GameShell";
import { buildRootsGame, checkRoots, quoted, NAME } from "../logic";
import { disorders } from "../../data/disorders";
import { track } from "../../stats/track";

const ROUNDS = 5;
const names = (ids) => ids.map((id) => NAME[id]).join(", ");

export default function OneHabitManyRoots({ fx, addStars, onExit }) {
  const [phase, setPhase] = useState("start"); // start | play | end
  const [rounds, setRounds] = useState([]);
  const [i, setI] = useState(0);
  const [picks, setPicks] = useState([]);
  const [result, setResult] = useState(null);
  const [log, setLog] = useState([]);
  const nextRef = useRef(null);
  const promptRef = useRef(null);
  const endRef = useRef(null);

  useEffect(() => {
    if (result && nextRef.current) nextRef.current.focus();
  }, [result]);
  useEffect(() => {
    if (phase === "play") promptRef.current?.focus();
    if (phase === "end") endRef.current?.focus();
  }, [phase, i]);

  function start() {
    setRounds(buildRootsGame(ROUNDS));
    setI(0);
    setPicks([]);
    setResult(null);
    setLog([]);
    setPhase("play");
    track("g", "roots", "play");
  }

  function toggle(id) {
    if (result) return;
    fx.sfx("flip");
    setPicks((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  }

  function check(e) {
    const round = rounds[i];
    const r = checkRoots(round.truth, picks);
    setResult(r);
    setLog((l) => [...l, { found: r.right.length, total: round.truth.length, perfect: r.perfect }]);
    track("g", "roots", r.perfect ? "right" : "wrong");
    addStars(r.right.length + (r.perfect ? 1 : 0));
    if (r.perfect) {
      fx.sfx("good");
      fx.burst(e.currentTarget, 14);
    } else {
      fx.sfx("pop");
    }
  }

  function next() {
    if (i + 1 >= rounds.length) {
      setPhase("end");
      track("g", "roots", "done");
      fx.sfx("win");
      fx.burst({ x: window.innerWidth / 2, y: window.innerHeight / 3 }, 26);
    } else {
      setI(i + 1);
      setPicks([]);
      setResult(null);
    }
  }

  if (phase === "start") {
    return (
      <GameShell title="One Habit, Many Roots" onExit={onExit}>
        <div className="game-start">
          <p>
            The big idea of this project: one everyday habit can come from many places. You’ll see a habit and pick
            every condition in the guide that it can show up with. {ROUNDS} habits, no timer.
          </p>
          <p className="game-fineprint">
            Everyone has these habits sometimes, and most of the time they’re just part of being human. The answers
            come from this guide’s survey page, and real life overlaps more than any list can show.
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
    const found = log.reduce((s, l) => s + l.found, 0);
    const total = log.reduce((s, l) => s + l.total, 0);
    return (
      <GameShell title="One Habit, Many Roots" onExit={onExit} status="All done">
        <div className="game-end" ref={endRef} tabIndex={-1}>
          <p className="game-score">
            <span className="game-score-num">{found}</span> of {total} links found
          </p>
          <p>
            The big idea: one habit can come from many places, and it can also just be an ordinary hard day. That’s
            why talking with a professional, not guessing, is the right next step if something keeps getting in the way.
          </p>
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
  const last = i + 1 >= rounds.length;

  return (
    <GameShell title="One Habit, Many Roots" onExit={onExit} status={`Habit ${i + 1} of ${rounds.length}`}>
      <div className="game-dots" aria-hidden="true">
        {rounds.map((r, k) => (
          <span key={r.key} className={k < log.length ? "is-done" : k === i ? "is-now" : ""} />
        ))}
      </div>

      <div className="game-prompt" ref={promptRef} tabIndex={-1}>
        <p className="game-kicker">Someone says…</p>
        <blockquote className="game-quote">{quoted(round.text)}</blockquote>
      </div>

      <p className="roots-hint">
        Pick the <strong>{round.truth.length}</strong> conditions in the guide that this habit can show up with.
      </p>

      <div className="roots-grid" role="group" aria-label="Conditions">
        {disorders.map((d) => {
          const picked = picks.includes(d.id);
          const onList = round.truth.includes(d.id);
          let state = "";
          let tag = "";
          if (result) {
            if (picked && onList) { state = "is-right"; tag = "✓ You found it"; }
            else if (picked && !onList) { state = "is-extra"; tag = "Not on this list"; }
            else if (!picked && onList) { state = "is-missed"; tag = "On the list"; }
            else state = "is-dim";
          }
          return (
            <button
              key={d.id}
              type="button"
              data-fun-silent=""
              aria-pressed={picked}
              disabled={Boolean(result)}
              className={`roots-chip ${picked ? "is-picked" : ""} ${state}`}
              onClick={() => toggle(d.id)}
            >
              <span className="roots-name">{d.name}</span>
              {tag ? <span className="roots-tag">{tag}</span> : null}
            </button>
          );
        })}
      </div>

      {!result ? (
        <div className="game-actions">
          <button type="button" className="btn primary" disabled={picks.length === 0} onClick={check}>
            Check my picks
          </button>
          <span className="roots-count" aria-live="polite">
            {picks.length} picked
          </span>
        </div>
      ) : null}

      <div className="game-feedback" role="status" aria-live="polite">
        {result ? (
          <>
            <p className="game-verdict">
              {result.perfect
                ? "You found them all!"
                : result.right.length
                  ? "Nice, you found some."
                  : "Not this time. That overlap is what makes these easy to miss."}
            </p>
            {result.missed.length ? (
              <p>
                <strong>Also on the list:</strong> {names(result.missed)}.
              </p>
            ) : null}
            {result.extra.length ? (
              <p>
                <strong>Not on this habit’s list in the guide:</strong> {names(result.extra)}.
              </p>
            ) : null}
            <p className="game-everyday">{round.everyday}</p>
            {round.careNote ? <p className="game-care">{round.careNote}</p> : null}
            <div className="game-actions">
              <button type="button" className="btn primary" ref={nextRef} onClick={next}>
                {last ? "See how you did" : "Next habit"}
              </button>
            </div>
          </>
        ) : null}
      </div>
    </GameShell>
  );
}
