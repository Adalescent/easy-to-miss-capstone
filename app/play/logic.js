// The rules of the mini-games, kept free of React so they are easy to test.
// (Imports end in .js on purpose: it lets Node run this file directly in tests.)

import { disorders } from "../data/disorders.js";
import { surveyAreas } from "../data/survey.js";
import { sorterNot, matchLabels } from "../data/games.js";

// The games use the conditions marked for them (entries with inGames: false,
// like Personality Disorders and Psychopathy, are on the Information page only).
export const GAME_CONDITIONS = disorders.filter((d) => d.inGames !== false);
export const NAME = Object.fromEntries(GAME_CONDITIONS.map((d) => [d.id, d.name]));
export const IDS = GAME_CONDITIONS.map((d) => d.id);

// Wraps a line in curly quotes. Quotes already inside it become single quotes,
// so “like “this”” never happens.
export function quoted(text) {
  return `“${text.replace(/“/g, "‘").replace(/”/g, "’")}”`;
}

export function shuffle(list, rng = Math.random) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ---------- Sign Sorter ----------

// Every sign and every "often mistaken for" line in the guide.
export function sorterBank() {
  const bank = [];
  for (const d of GAME_CONDITIONS) {
    const notes = sorterNot[d.id] || { signs: [], mistaken: [] };
    d.signs.forEach((text, index) =>
      bank.push({ key: `${d.id}-s${index}`, from: d.id, kind: "sign", text, not: notes.signs[index] || [] })
    );
    bank.push({ key: `${d.id}-m`, from: d.id, kind: "mistaken", text: d.mistaken, not: notes.mistaken || [] });
  }
  return bank;
}

// One round: the line plus four answer choices (the right one and three that are not confusing).
export function buildSorterRound(item, rng = Math.random) {
  const candidates = IDS.filter((id) => id !== item.from && !item.not.includes(id));
  const wrong = shuffle(candidates, rng).slice(0, 3);
  return { item, options: shuffle([item.from, ...wrong], rng) };
}

// A game: n different lines, no more than two from the same condition,
// and no more than two "often mistaken for" lines, so every game feels varied.
export function buildSorterGame(n = 8, rng = Math.random) {
  const pool = shuffle(sorterBank(), rng);
  const perCondition = {};
  let mistaken = 0;
  const chosen = [];
  for (const item of pool) {
    if (chosen.length === n) break;
    if ((perCondition[item.from] || 0) >= 2) continue;
    if (item.kind === "mistaken" && mistaken >= 2) continue;
    perCondition[item.from] = (perCondition[item.from] || 0) + 1;
    if (item.kind === "mistaken") mistaken++;
    chosen.push(item);
  }
  return chosen.map((item) => buildSorterRound(item, rng));
}

// ---------- Memory Match ----------

// 2 x pairs cards: each condition's name and one short label for it.
// Only conditions that have a label in app/data/games.js are used, so adding a
// new condition to the guide can never make a blank card.
export function buildMatchDeck(pairs = 6, rng = Math.random) {
  const ids = shuffle(IDS.filter((id) => matchLabels[id]), rng).slice(0, pairs);
  const cards = [];
  for (const id of ids) {
    cards.push({ key: `${id}-name`, pairId: id, kind: "name", text: NAME[id] });
    cards.push({ key: `${id}-label`, pairId: id, kind: "label", text: matchLabels[id] });
  }
  return shuffle(cards, rng);
}

// ---------- One Habit, Many Roots ----------

export function buildRootsGame(n = 5, rng = Math.random) {
  return shuffle(surveyAreas, rng)
    .slice(0, n)
    .map((area) => ({
      key: area.id,
      title: area.title,
      text: area.questions[Math.floor(rng() * area.questions.length)].text,
      truth: area.stemsFrom.map((s) => s.id),
      everyday: area.everyday,
      careNote: area.careNote || null,
    }));
}

// Compare what was picked with the guide's list for that habit.
export function checkRoots(truth, picks) {
  const right = picks.filter((id) => truth.includes(id));
  const extra = picks.filter((id) => !truth.includes(id));
  const missed = truth.filter((id) => !picks.includes(id));
  return { right, extra, missed, perfect: extra.length === 0 && missed.length === 0 };
}
