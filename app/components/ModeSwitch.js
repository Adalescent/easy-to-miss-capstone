"use client";

import "./mode-switch.css";
import { useFun } from "../fun/FunProvider";

/*
  The switch in the top-right corner of every page.

    OFF  gray, knob on the left,  "typical-basic" is dark and "divergent-interactive" is grayed out
    ON   random color, knob on the right, "divergent-interactive" takes the color and "typical-basic" grays out

  Every time the switch is turned ON it picks a brand-new random color.
  The state lives in app/fun/FunProvider.js (it is saved on this device), and the
  look of the switch is in mode-switch.css. When the mode is on, <html> has
  data-mode="divergent", which is what mode-switch.css and fun.css react to.
*/

export default function ModeSwitch() {
  const { prefs, setOn } = useFun();
  const on = prefs.on;

  return (
    <div className="mode-strip">
      <div className="wrap mode-strip-inner">
        <div className="mode-switch">
          <span
            className="mode-label mode-label--left"
            aria-hidden="true"
            onClick={() => setOn(false)}
          >
            typical-basic
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={on}
            aria-label="Divergent-interactive mode"
            className="mode-track"
            onClick={() => setOn(!on)}
          >
            <span className="mode-knob" />
          </button>
          <span
            className="mode-label mode-label--right"
            aria-hidden="true"
            onClick={() => setOn(true)}
          >
            divergent-interactive
          </span>
        </div>
      </div>
    </div>
  );
}
