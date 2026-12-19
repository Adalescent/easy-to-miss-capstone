"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { DEFAULTS, applyPrefs, loadPrefs, savePrefs } from "./prefs";
import { randomColor } from "./color";
import { track } from "../stats/track";

/*
  Shared settings for divergent-interactive ("fun") mode.

  - The switch in the top-right corner turns the mode on and off.
  - Each time it is turned ON a new random color is picked.
  - Everything is mirrored onto <html> (data-mode, data-theme, data-motion,
    data-font, --mode-color, --mode-hue) so fun.css can restyle the whole site.
  - Choices are remembered in this browser only, after the visitor changes something.
*/

const FunContext = createContext(null);

export function useFun() {
  return useContext(FunContext);
}

export default function FunProvider({ children }) {
  const [prefs, setPrefs] = useState(DEFAULTS);
  const [ready, setReady] = useState(false);
  const [reduced, setReduced] = useState(false); // the device asks for less motion
  const prefsRef = useRef(prefs);
  const lastHue = useRef(null);
  const dirty = useRef(false);
  prefsRef.current = prefs;

  // Pick up saved settings once the page is running in the browser.
  useEffect(() => {
    const saved = loadPrefs();
    if (saved) {
      setPrefs(saved);
      lastHue.current = saved.hue;
    }
    setReady(true);

    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(query.matches);
    const onChange = (e) => setReduced(e.matches);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  // Mirror onto <html>, and remember it (only after the visitor has changed something).
  useEffect(() => {
    if (!ready) return;
    applyPrefs(prefs, reduced);
    if (dirty.current) savePrefs(prefs);
  }, [prefs, ready, reduced]);

  const update = useCallback((patch) => {
    dirty.current = true;
    setPrefs((p) => ({ ...p, ...patch }));
  }, []);

  const setOn = useCallback((next) => {
    const current = prefsRef.current;
    if (next === current.on) return;
    dirty.current = true;
    if (next) {
      const pick = randomColor(lastHue.current);
      lastHue.current = pick.hue;
      setPrefs({ ...current, on: true, hue: pick.hue, color: pick.css });
      window.dispatchEvent(new CustomEvent("fun:on"));
    } else {
      setPrefs({ ...current, on: false });
    }
  }, []);

  // New random color without touching the switch (also selects the Surprise theme).
  const reroll = useCallback(() => {
    if (!prefsRef.current.on) return;
    const pick = randomColor(lastHue.current);
    lastHue.current = pick.hue;
    update({ hue: pick.hue, color: pick.css, theme: "surprise" });
  }, [update]);

  const reset = useCallback(() => {
    update({ theme: DEFAULTS.theme, sound: DEFAULTS.sound, motion: DEFAULTS.motion, font: DEFAULTS.font, stickers: DEFAULTS.stickers });
  }, [update]);

  const value = useMemo(
    () => ({
      prefs,
      reduced,
      motion: reduced ? "calm" : prefs.motion, // what is actually used
      setOn,
      setTheme: (theme) => { track("theme", theme); update({ theme }); },
      setSound: (sound) => update({ sound }),
      setMotion: (motion) => update({ motion }),
      setFont: (font) => update({ font }),
      setStickers: (stickers) => update({ stickers }),
      reroll,
      reset,
    }),
    [prefs, reduced, setOn, update, reroll, reset]
  );

  return <FunContext.Provider value={value}>{children}</FunContext.Provider>;
}
