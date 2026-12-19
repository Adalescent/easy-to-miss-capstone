"use client";

import { useEffect, useRef, useState } from "react";
import GameShell from "../GameShell";
import { track } from "../../stats/track";

// Two small, no-score toys: a pop-it to fidget with and a slow-breathing bubble.

const POP_COUNT = 30;

function PopIt({ fx }) {
  const [popped, setPopped] = useState(() => Array(POP_COUNT).fill(false));
  const [focusIdx, setFocusIdx] = useState(0);
  const gridRef = useRef(null);
  const total = popped.filter(Boolean).length;

  function toggle(i) {
    fx.sfx(popped[i] ? "flip" : "pop");
    if (!popped[i]) track("g", "chill", "pop");
    setPopped((p) => {
      const n = p.slice();
      n[i] = !n[i];
      return n;
    });
  }

  // Arrow keys move around the grid (one Tab stop for the whole board).
  function onKeyDown(e, i) {
    const cols = getComputedStyle(gridRef.current).gridTemplateColumns.split(" ").length;
    let n = i;
    if (e.key === "ArrowRight") n = Math.min(POP_COUNT - 1, i + 1);
    else if (e.key === "ArrowLeft") n = Math.max(0, i - 1);
    else if (e.key === "ArrowDown") n = Math.min(POP_COUNT - 1, i + cols);
    else if (e.key === "ArrowUp") n = Math.max(0, i - cols);
    else return;
    e.preventDefault();
    setFocusIdx(n);
    gridRef.current.children[n]?.focus();
  }

  return (
    <div className="pop">
      <div className="pop-grid" ref={gridRef} role="group" aria-label="Pop-it board">
        {popped.map((isPopped, i) => (
          <button
            key={i}
            type="button"
            data-fun-silent=""
            className={`pop-cell c${(Math.floor(i / 6) + (i % 6)) % 4}`}
            aria-label={`Bubble ${i + 1}`}
            aria-pressed={isPopped}
            tabIndex={i === focusIdx ? 0 : -1}
            onFocus={() => setFocusIdx(i)}
            onKeyDown={(e) => onKeyDown(e, i)}
            onClick={() => toggle(i)}
          />
        ))}
      </div>
      <div className="pop-bar">
        <p className="pop-count" role="status" aria-live="polite">
          {total === POP_COUNT ? "All popped!" : `Popped: ${total} of ${POP_COUNT}`}
        </p>
        <button type="button" className="btn" onClick={() => setPopped(Array(POP_COUNT).fill(false))}>
          Reset
        </button>
      </div>
    </div>
  );
}

const IN_MS = 4000;
const OUT_MS = 4000;
const CYCLES = 5;

function Breathe({ fx }) {
  const [running, setRunning] = useState(false);
  const [phase, setPhase] = useState("ready"); // ready | in | out | done
  const [cycles, setCycles] = useState(0);
  const fxRef = useRef(fx);
  fxRef.current = fx;

  useEffect(() => {
    if (!running) return undefined;
    let cancelled = false;
    let timer = 0;
    let count = 0;
    const run = (p) => {
      if (cancelled) return;
      setPhase(p);
      if (p === "in") {
        timer = window.setTimeout(() => run("out"), IN_MS);
      } else {
        timer = window.setTimeout(() => {
          count += 1;
          setCycles(count);
          if (count >= CYCLES) {
            setRunning(false);
            setPhase("done");
            track("g", "chill", "breath");
            fxRef.current.sfx("good");
          } else {
            run("in");
          }
        }, OUT_MS);
      }
    };
    run("in");
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [running]);

  const text = {
    ready: "Ready when you are",
    in: "Breathe in…",
    out: "Breathe out…",
    done: "Nicely done",
  }[phase];

  return (
    <div className="breathe">
      <div className="breathe-stage" aria-hidden="true">
        <div className="breathe-orb" data-phase={phase} />
      </div>
      <p className="breathe-text" role="status" aria-live="polite">
        {text}
      </p>
      <p className="game-fineprint">
        A slow-breathing bubble: breathe in as it grows, out as it shrinks. {CYCLES} slow breaths. Stop any time.
      </p>
      <div className="game-actions">
        {running ? (
          <button
            type="button"
            className="btn"
            onClick={() => {
              setRunning(false);
              setPhase("ready");
            }}
          >
            Stop
          </button>
        ) : (
          <button
            type="button"
            className="btn primary"
            onClick={() => {
              setCycles(0);
              setRunning(true);
            }}
          >
            {phase === "done" ? "Go again" : "Start"}
          </button>
        )}
        {running ? <span className="roots-count">Breath {Math.min(cycles + 1, CYCLES)} of {CYCLES}</span> : null}
      </div>
    </div>
  );
}

export default function ChillCorner({ fx, onExit }) {
  const [tab, setTab] = useState("pop");
  return (
    <GameShell title="Chill Corner" onExit={onExit}>
      <p className="game-fineprint">No score and no end. Just something to do with your hands, or with your breath.</p>
      <div className="chill-tabs" role="group" aria-label="Pick a toy">
        <button type="button" aria-pressed={tab === "pop"} onClick={() => setTab("pop")}>
          Pop-it
        </button>
        <button type="button" aria-pressed={tab === "breathe"} onClick={() => setTab("breathe")}>
          Breathe
        </button>
      </div>
      {tab === "pop" ? <PopIt fx={fx} /> : <Breathe fx={fx} />}
    </GameShell>
  );
}
