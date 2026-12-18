"use client";

import { useCallback, useMemo } from "react";
import { useFun } from "./FunProvider";
import { play } from "./sounds";

/*
  Sound and sparkles for the games.
  - sfx(name) plays a soft sound, but only if the visitor turned sound on.
  - burst(elementOrPoint, count) throws sparkles, but only in Lively motion
    (FunEffects.js listens for the "fun:burst" event and decides).
*/
export default function useFx() {
  const { prefs, motion } = useFun();
  const sound = prefs.on && prefs.sound;

  const sfx = useCallback(
    (name) => {
      if (sound) play(name);
    },
    [sound]
  );

  const burst = useCallback((target, count = 12) => {
    let x;
    let y;
    if (target && typeof target.getBoundingClientRect === "function") {
      const r = target.getBoundingClientRect();
      x = r.left + r.width / 2;
      y = r.top + r.height / 2;
    } else if (target) {
      x = target.x;
      y = target.y;
    } else {
      return;
    }
    window.dispatchEvent(new CustomEvent("fun:burst", { detail: { x, y, count } }));
  }, []);

  return useMemo(() => ({ sfx, burst, lively: prefs.on && motion === "lively" }), [sfx, burst, prefs.on, motion]);
}
