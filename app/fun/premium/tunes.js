/*
  Three short original tunes for the Sprinkle Profile music player, played with
  the browser's own sound maker (no music files). Notes are written as
  [note, beats]; "-" is a rest. They loop until stopped.
*/

export const TUNES = [
  {
    title: "Strawberry Milk",
    bpm: 104,
    wave: "triangle",
    melody: [
      ["E5", 1], ["G5", 1], ["C6", 2], ["B5", 1], ["A5", 1], ["G5", 2],
      ["E5", 1], ["F5", 1], ["G5", 1], ["E5", 1], ["D5", 4],
      ["E5", 1], ["G5", 1], ["C6", 2], ["D6", 1], ["C6", 1], ["A5", 2],
      ["G5", 1], ["E5", 1], ["D5", 1], ["E5", 1], ["C5", 4],
    ],
    bass: [["C3", 4], ["G2", 4], ["A2", 4], ["G2", 4], ["F2", 4], ["C3", 4], ["G2", 4], ["C3", 4]],
  },
  {
    title: "Rainy Window",
    bpm: 84,
    wave: "sine",
    melody: [
      ["A4", 1], ["C5", 1], ["E5", 2], ["D5", 1], ["C5", 1], ["B4", 2],
      ["C5", 1], ["A4", 1], ["G4", 2], ["A4", 4],
      ["E5", 1], ["G5", 1], ["F5", 2], ["E5", 1], ["D5", 1], ["C5", 2],
      ["B4", 1], ["C5", 1], ["D5", 2], ["E5", 4],
    ],
    bass: [["A2", 4], ["E2", 4], ["F2", 4], ["A2", 4], ["C3", 4], ["F2", 4], ["G2", 4], ["E2", 4]],
  },
  {
    title: "Cocoa Nap",
    bpm: 92,
    wave: "triangle",
    melody: [
      ["F5", 2], ["A5", 1], ["C6", 3], ["A5", 1], ["G5", 1], ["F5", 1], ["G5", 3],
      ["E5", 2], ["G5", 1], ["Bb5", 3], ["A5", 1], ["G5", 1], ["E5", 1], ["F5", 3],
    ],
    bass: [["F2", 3], ["C3", 3], ["Bb2", 3], ["C3", 3], ["C3", 3], ["Bb2", 3], ["C3", 3], ["F2", 3]],
  },
];

const NOTES = { C: 0, "C#": 1, Db: 1, D: 2, "D#": 3, Eb: 3, E: 4, F: 5, "F#": 6, Gb: 6, G: 7, "G#": 8, Ab: 8, A: 9, "A#": 10, Bb: 10, B: 11 };
function freq(note) {
  const m = /^([A-G](?:#|b)?)(\d)$/.exec(note);
  if (!m) return 0;
  const n = NOTES[m[1]] + (Number(m[2]) + 1) * 12;
  return 440 * Math.pow(2, (n - 69) / 12);
}

/** Starts a tune looping. Returns { stop, setVolume }. */
export function playTune(tune, volume = 0.5) {
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  const ctx = new Ctx();
  const master = ctx.createGain();
  master.gain.value = 0.18 * volume;
  master.connect(ctx.destination);
  const beat = 60 / tune.bpm;

  const voice = (f, start, dur, type, level) => {
    if (!f) return;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f, start);
    g.gain.setValueAtTime(0.0001, start);
    g.gain.exponentialRampToValueAtTime(level, start + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, start + Math.max(0.08, dur * 0.95));
    o.connect(g).connect(master);
    o.start(start);
    o.stop(start + dur + 0.05);
  };

  const loopBeats = tune.melody.reduce((s, [, b]) => s + b, 0);
  let loopStart = ctx.currentTime + 0.08;
  const schedule = () => {
    let t = loopStart;
    for (const [n, b] of tune.melody) {
      if (n !== "-") voice(freq(n), t, b * beat, tune.wave, 0.9);
      t += b * beat;
    }
    let tb = loopStart;
    for (const [n, b] of tune.bass) {
      if (tb - loopStart >= loopBeats * beat) break;
      voice(freq(n), tb, b * beat, "sine", 0.5);
      tb += b * beat;
    }
    loopStart += loopBeats * beat;
  };
  schedule();
  const timer = setInterval(() => {
    if (loopStart - ctx.currentTime < 1.5) schedule();
  }, 400);

  return {
    setVolume(v) {
      master.gain.setTargetAtTime(0.18 * v, ctx.currentTime, 0.05);
    },
    stop() {
      clearInterval(timer);
      master.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.04);
      setTimeout(() => ctx.close().catch(() => {}), 250);
    },
  };
}
