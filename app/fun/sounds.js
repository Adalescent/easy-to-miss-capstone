// Tiny sound effects made on the fly with the browser's Web Audio (no sound files).
//
// Everything here is quiet and soft on purpose, and nothing plays unless the
// visitor has turned sound on in Fun settings.

const MASTER = 0.12; // overall volume (0 to 1); kept low

let ctx = null;

function audio() {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try {
      ctx = new AC();
    } catch (e) {
      return null;
    }
  }
  if (ctx.state === "suspended") ctx.resume().catch(() => {});
  return ctx;
}

// One soft note: starts at f1 and glides to f2, with a short fade in and out.
function note(c, { f1, f2 = f1, at = 0, dur = 0.12, type = "sine", vol = 1 }) {
  const t = c.currentTime + at;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(f1, t);
  if (f2 !== f1) osc.frequency.exponentialRampToValueAtTime(f2, t + dur);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(vol * MASTER, t + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain);
  gain.connect(c.destination);
  osc.start(t);
  osc.stop(t + dur + 0.03);
}

// A soft "whoosh": filtered noise that sweeps upward.
function whoosh(c) {
  const t = c.currentTime;
  const length = Math.floor(c.sampleRate * 0.35);
  const buffer = c.createBuffer(1, length, c.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
  const src = c.createBufferSource();
  src.buffer = buffer;
  const filter = c.createBiquadFilter();
  filter.type = "bandpass";
  filter.Q.value = 0.9;
  filter.frequency.setValueAtTime(350, t);
  filter.frequency.exponentialRampToValueAtTime(2600, t + 0.3);
  const gain = c.createGain();
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(MASTER * 0.9, t + 0.12);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.33);
  src.connect(filter);
  filter.connect(gain);
  gain.connect(c.destination);
  src.start(t);
  src.stop(t + 0.36);
}

const effects = {
  pop: (c) => note(c, { f1: 700, f2: 480, dur: 0.09, type: "triangle" }),
  tab: (c) => {
    note(c, { f1: 520, dur: 0.07, type: "triangle" });
    note(c, { f1: 780, at: 0.07, dur: 0.1, type: "triangle" });
  },
  on: (c) => {
    note(c, { f1: 523, dur: 0.1, type: "triangle" });
    note(c, { f1: 659, at: 0.09, dur: 0.1, type: "triangle" });
    note(c, { f1: 784, at: 0.18, dur: 0.16, type: "triangle" });
  },
  flip: (c) => note(c, { f1: 420, f2: 640, dur: 0.08, type: "sine" }),
  good: (c) => {
    note(c, { f1: 660, dur: 0.1, type: "triangle" });
    note(c, { f1: 880, at: 0.09, dur: 0.16, type: "triangle" });
  },
  bad: (c) => note(c, { f1: 260, f2: 200, dur: 0.18, type: "sine", vol: 0.8 }), // soft, never a harsh buzz
  win: (c) => {
    [523, 659, 784, 1047].forEach((f, i) => note(c, { f1: f, at: i * 0.1, dur: 0.18, type: "triangle" }));
  },
  whoosh,
};

// Call once from a click (for example when sound is switched on) so the browser allows audio.
export function unlockSound() {
  audio();
}

export function play(name) {
  const c = audio();
  if (!c) return;
  const effect = effects[name];
  if (effect) effect(c);
}
