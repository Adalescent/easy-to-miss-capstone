"use client";

import { useEffect, useRef, useState } from "react";
import "./mode-switch.css";

/*
  The switch in the top-right corner of every page.

    OFF  gray, knob on the left,  "typical-basic" is dark and "divergent-interactive" is grayed out
    ON   random color, knob on the right, "divergent-interactive" takes the color and "typical-basic" grays out

  Every time the switch is turned ON it picks a brand-new random color.

  While it is on, <html> gets data-mode="divergent" and the color is shared as the CSS
  variable --mode-color, so any other part of the site can react to the mode too.
  The look of the switch lives in mode-switch.css.
*/

// Same as --paper in globals.css. Random colors are checked against it so they stay readable.
const PAPER = [243, 246, 244];
const SATURATION = 74; // how rich the colors are (percent)
const MIN_CONTRAST = 4.6; // readable small text needs 4.5
const MIN_HUE_GAP = 50; // degrees around the color wheel, so a new color never looks like the last one

function toLinear(value) {
  const c = value / 255;
  return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

function luminance([r, g, b]) {
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

function contrast(a, b) {
  const [lighter, darker] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (lighter + 0.05) / (darker + 0.05);
}

function hslToRgb(h, s, l) {
  const sat = s / 100;
  const lig = l / 100;
  const a = sat * Math.min(lig, 1 - lig);
  const channel = (n) => {
    const k = (n + h / 30) % 12;
    return lig - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
  };
  return [channel(0), channel(8), channel(4)].map((v) => Math.round(v * 255));
}

function hueGap(a, b) {
  const d = Math.abs(a - b) % 360;
  return d > 180 ? 360 - d : d;
}

// Any hue on the color wheel; the lightness is lowered just enough to stay readable.
function randomColor(previousHue) {
  let hue;
  do {
    hue = Math.floor(Math.random() * 360);
  } while (previousHue !== null && hueGap(hue, previousHue) < MIN_HUE_GAP);

  let lightness = 55;
  while (lightness > 20 && contrast(hslToRgb(hue, SATURATION, lightness), PAPER) < MIN_CONTRAST) {
    lightness -= 1;
  }
  return { hue, css: `hsl(${hue}, ${SATURATION}%, ${lightness}%)` };
}

export default function ModeSwitch() {
  const [on, setOn] = useState(false);
  const [color, setColor] = useState(null);
  const lastHue = useRef(null);

  function choose(next) {
    if (next === on) return;
    if (next) {
      const pick = randomColor(lastHue.current);
      lastHue.current = pick.hue;
      setColor(pick.css);
    }
    setOn(next);
  }

  // Let the rest of the site know which mode we are in.
  useEffect(() => {
    const root = document.documentElement;
    if (on && color) {
      root.dataset.mode = "divergent";
      root.style.setProperty("--mode-color", color);
    } else {
      delete root.dataset.mode;
    }
  }, [on, color]);

  useEffect(() => {
    return () => {
      delete document.documentElement.dataset.mode;
    };
  }, []);

  return (
    <div className="mode-strip">
      <div className="wrap mode-strip-inner">
        <div
          className={on ? "mode-switch is-on" : "mode-switch"}
          style={color ? { "--mode-color": color } : undefined}
        >
          <span
            className="mode-label mode-label--left"
            aria-hidden="true"
            onClick={() => choose(false)}
          >
            typical-basic
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={on}
            aria-label="Divergent-interactive mode"
            className="mode-track"
            onClick={() => choose(!on)}
          >
            <span className="mode-knob" />
          </button>
          <span
            className="mode-label mode-label--right"
            aria-hidden="true"
            onClick={() => choose(true)}
          >
            divergent-interactive
          </span>
        </div>
      </div>
    </div>
  );
}
