"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { useFun } from "./FunProvider";
import { THEMES } from "./prefs";
import { play, unlockSound } from "./sounds";

/*
  The floating "Fun settings" button and its panel. Only visible while
  divergent-interactive mode is on (fun.css hides it otherwise).
*/

export default function FunPanel() {
  const { prefs, reduced, setTheme, setSound, setMotion, setFont, reroll, reset } = useFun();
  const [open, setOpen] = useState(false);
  const buttonRef = useRef(null);
  const panelRef = useRef(null);
  const pathname = usePathname();

  // Close when the page changes or the mode is turned off.
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!prefs.on) setOpen(false);
  }, [prefs.on]);

  // Move keyboard focus into the panel when it opens; Escape closes it.
  useEffect(() => {
    if (!open) return undefined;
    panelRef.current?.focus();
    const onKey = (e) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  function toggleSound(next) {
    setSound(next);
    if (next) {
      unlockSound(); // allowed because this runs from a click
      play("pop");
    }
  }

  return (
    <div className="fun-root">
      <button
        ref={buttonRef}
        type="button"
        className="fun-fab"
        aria-expanded={open}
        aria-controls={open ? "fun-panel" : undefined}
        onClick={() => setOpen((o) => !o)}
      >
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
          <path d="M10 2l2 6 6 2-6 2-2 6-2-6-6-2 6-2 2-6z" fill="currentColor" />
          <path d="M19 14l.9 2.6 2.6.9-2.6.9L19 21l-.9-2.6-2.6-.9 2.6-.9L19 14z" fill="currentColor" />
        </svg>
        <span className="fun-fab-text">Fun settings</span>
      </button>

      {open ? (
        <div id="fun-panel" ref={panelRef} className="fun-panel" role="dialog" aria-label="Fun settings" tabIndex={-1}>
          <div className="fun-panel-head">
            <h2>Make it yours</h2>
            <button type="button" className="fun-close" aria-label="Close fun settings" onClick={() => { setOpen(false); buttonRef.current?.focus(); }}>
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
                <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" fill="none" />
              </svg>
            </button>
          </div>

          <fieldset className="fun-field">
            <legend>Color theme</legend>
            <div className="fun-themes">
              {THEMES.map((t) => (
                <label className="fun-theme" key={t.id}>
                  <input
                    type="radio"
                    name="fun-theme"
                    value={t.id}
                    checked={prefs.theme === t.id}
                    onChange={() => setTheme(t.id)}
                  />
                  <span
                    className="fun-swatch"
                    style={{
                      background:
                        t.id === "surprise"
                          ? "conic-gradient(#FF5E7E, #FFB703, #3DDC84, #3EA8FF, #A855F7, #FF5E7E)"
                          : `linear-gradient(135deg, ${t.from} 50%, ${t.to} 50%)`,
                    }}
                  />
                  <span className="fun-theme-name">{t.name}</span>
                </label>
              ))}
            </div>
            <button type="button" className="fun-link" onClick={reroll}>
              Roll a new surprise color
            </button>
          </fieldset>

          <fieldset className="fun-field">
            <legend>Motion</legend>
            <div className="fun-seg">
              <label>
                <input type="radio" name="fun-motion" value="calm" checked={reduced || prefs.motion === "calm"} disabled={reduced} onChange={() => setMotion("calm")} />
                <span>Calm</span>
              </label>
              <label>
                <input type="radio" name="fun-motion" value="lively" checked={!reduced && prefs.motion === "lively"} disabled={reduced} onChange={() => setMotion("lively")} />
                <span>Lively</span>
              </label>
            </div>
            <p className="fun-hint">
              {reduced
                ? "Your device asks for less motion, so effects stay calm."
                : "Lively adds sparkles, pop-ins and bouncy buttons. Calm keeps things still."}
            </p>
          </fieldset>

          <div className="fun-field">
            <label className="fun-toggle">
              <input type="checkbox" role="switch" checked={prefs.sound} onChange={(e) => toggleSound(e.target.checked)} />
              <span className="fun-toggle-track" aria-hidden="true"><span className="fun-toggle-knob" /></span>
              <span className="fun-toggle-text">
                Sound effects
                <small>Off until you turn it on. Soft blips and whooshes.</small>
              </span>
            </label>
            <label className="fun-toggle">
              <input type="checkbox" role="switch" checked={prefs.font} onChange={(e) => setFont(e.target.checked)} />
              <span className="fun-toggle-track" aria-hidden="true"><span className="fun-toggle-knob" /></span>
              <span className="fun-toggle-text">
                Easier-to-read font
                <small>Roomier letters and lines.</small>
              </span>
            </label>
          </div>

          <div className="fun-actions">
            <button type="button" className="fun-link" onClick={reset}>Reset these</button>
            <p className="fun-hint">Saved on this device only.</p>
          </div>
        </div>
      ) : null}
    </div>
  );
}
