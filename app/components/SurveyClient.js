"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { scale, surveyAreas } from "../data/survey";
import { track } from "../stats/track";

const TOTAL = surveyAreas.length;
const OFTEN = 2; // "Often" or higher counts as a frequent pattern

function scrollBehavior() {
  if (typeof window === "undefined") return "auto";
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ? "auto"
    : "smooth";
}

export default function SurveyClient() {
  const [step, setStep] = useState(0); // 0..TOTAL-1 are questions, TOTAL is results
  const [answers, setAnswers] = useState({});
  const cardRef = useRef(null);
  // Only "a check-in was started / finished" is counted, never the answers.
  const counted = useRef({ start: false, done: false });

  const onResults = step >= TOTAL;
  const area = surveyAreas[step];

  function goTo(next) {
    setStep(next);
    if (next > 0 && !counted.current.start) {
      counted.current.start = true;
      track("sv", "start");
    }
    if (next >= TOTAL && !counted.current.done) {
      counted.current.done = true;
      track("sv", "done");
    }
    // Wait for the new step to render, then bring it into view.
    requestAnimationFrame(() => {
      const el = cardRef.current;
      if (!el) return;
      el.focus({ preventScroll: true });
      el.scrollIntoView({ behavior: scrollBehavior(), block: "start" });
    });
  }

  function choose(questionId, value) {
    if (!counted.current.start) {
      counted.current.start = true;
      track("sv", "start");
    }
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
  }

  function restart() {
    counted.current = { start: false, done: false };
    setAnswers({});
    goTo(0);
  }

  if (!onResults) {
    return (
      <div className="survey-card" ref={cardRef} tabIndex={-1}>
        <div className="survey-progress">
          <span className="survey-step">
            Part {step + 1} of {TOTAL}
          </span>
          <div
            className="progress-bar"
            role="progressbar"
            aria-label="Survey progress"
            aria-valuemin={0}
            aria-valuemax={TOTAL}
            aria-valuenow={step}
          >
            <div
              className="progress-fill"
              style={{ width: `${(step / TOTAL) * 100}%` }}
            />
          </div>
        </div>

        <h2 className="survey-area-title">{area.title}</h2>
        <p className="survey-blurb">{area.blurb}</p>
        <p className="survey-hint">
          Think about the last few months. How often does each of these sound
          like you?
        </p>

        {area.questions.map((q) => (
          <fieldset className="q" key={q.id}>
            <legend className="q-text">{q.text}</legend>
            <div className="opts">
              {scale.map((o) => {
                const on = answers[q.id] === o.value;
                return (
                  <label key={o.value} className={on ? "opt on" : "opt"}>
                    <input
                      type="radio"
                      name={q.id}
                      value={o.value}
                      checked={on}
                      onChange={() => choose(q.id, o.value)}
                    />
                    <span>{o.label}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>
        ))}

        <div className="survey-nav">
          <button
            type="button"
            className="btn"
            onClick={() => goTo(step - 1)}
            disabled={step === 0}
          >
            Back
          </button>
          <button
            type="button"
            className="btn primary"
            onClick={() => goTo(step + 1)}
          >
            {step === TOTAL - 1 ? "See what came up" : "Next"}
          </button>
        </div>

        <p className="survey-note">
          Private: your answers stay on this page and are never saved or sent.
          The site only counts that a check-in was started or finished. You can
          skip any question.
        </p>
      </div>
    );
  }

  // ---------- Results ----------
  const totalQuestions = surveyAreas.reduce((n, a) => n + a.questions.length, 0);
  const answeredCount = Object.keys(answers).length;

  // Areas where at least one habit was marked "Often" or "Almost always".
  const results = surveyAreas
    .map((a) => {
      const marked = a.questions.filter((q) => (answers[q.id] ?? -1) >= OFTEN);
      const score = a.questions.reduce((sum, q) => sum + (answers[q.id] ?? 0), 0);
      return { area: a, marked, score };
    })
    .filter((r) => r.marked.length > 0)
    .sort((x, y) => y.marked.length - x.marked.length || y.score - x.score);

  return (
    <div className="survey-card" ref={cardRef} tabIndex={-1}>
      <h2 className="survey-area-title">What came up</h2>
      <p className="survey-blurb">
        You answered {answeredCount} of {totalQuestions} questions. Below are
        the areas where at least one habit showed up often. Each habit can stem
        from more than one condition, and many also show up in ordinary life.
      </p>

      <div className="callout note">
        <h3>A reflection, not a result</h3>
        <p>
          This is not a screening test or a diagnosis, and it can’t tell you
          whether you have a condition. Only a licensed professional can do
          that.
        </p>
      </div>

      {results.length === 0 ? (
        <div className="entry">
          <h3>No habit stood out as frequent</h3>
          <p className="overview">
            None of these showed up often for you, or you skipped some
            questions. That is useful to know too. The{" "}
            <Link href="/information">Information</Link> page still shows how
            these signs can look in other people.
          </p>
        </div>
      ) : (
        results.map(({ area: a, marked }) => (
          <article className="entry" key={a.id}>
            <div className="entry-head">
              <h3>{a.title}</h3>
              <span className="tag">
                {marked.length} of {a.questions.length} often
              </span>
            </div>
            <div className="two-col" style={{ marginTop: 14 }}>
              <div>
                <p className="block-label">Habits you marked often</p>
                <ul className="signs">
                  {marked.map((q) => (
                    <li key={q.id}>{q.text}</li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="block-label rose">Can stem from more than one thing</p>
                <div className="chips">
                  {a.stemsFrom.map((s) => (
                    <Link
                      key={s.id}
                      className="chip"
                      href={`/information#${s.id}`}
                    >
                      {s.label}
                    </Link>
                  ))}
                </div>
                <p className="mistaken" style={{ marginTop: 12 }}>
                  {a.everyday}
                </p>
              </div>
            </div>
            {a.careNote ? <p className="survey-care">{a.careNote}</p> : null}
          </article>
        ))
      )}

      <div className="callout help">
        <h3>What to do with this</h3>
        <p>
          Talk it over with someone you trust or a school counselor. If a
          pattern has lasted for months and keeps getting in the way, a primary
          care provider or therapist can look at the full picture.
        </p>
        <p>
          If anything here feels heavy, you can call or text <strong>988</strong>{" "}
          (U.S.) at any time.
        </p>
      </div>

      <div className="survey-nav">
        <button type="button" className="btn" onClick={restart}>
          Start over
        </button>
        <Link href="/medical-and-insurance" className="btn primary">
          How to get support
        </Link>
      </div>
    </div>
  );
}
