/*
  What the site counts, in one place (used by the browser, the server and the
  admin dashboard).

  Only totals per day are kept: "12 page views of Information", "3 stars
  earned". Nothing about who did it: no names, no IDs, no internet addresses,
  no survey answers.
*/
import { THEMES } from "../../fun/prefs";
import { MARKET } from "../../data/market";
import { REACTIONS } from "../../data/reactions";
import { STICKER_NAMES } from "../../stickers/art";
import { ORG_IDS } from "../../data/donate";

// Days are counted in the site owner's time zone.
export const TIME_ZONE = "America/New_York";

export function dayKey(time = Date.now()) {
  // en-CA formats as YYYY-MM-DD
  return new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(time));
}

export const PAGES = [
  ["/", "Home"],
  ["/information", "Information"],
  ["/information/brain", "Your brain"],
  ["/information/history", "History"],
  ["/information/kinds-of-help", "Kinds of help"],
  ["/information/around-the-world", "Around the world"],
  ["/medical-and-insurance", "Medical & Insurance"],
  ["/survey", "Survey"],
  ["/experiences", "Experiences"],
  ["/experiences/appeal", "Appeal a block"],
  ["/sources", "Sources"],
  ["/play", "Play"],
  ["/play/market", "Trade Market"],
  ["/donate", "Give"],
  ["/donate/thanks", "Give: thank-you page"],
  ["/side-projects", "Side projects"],
];
export const PAGE_NAMES = Object.fromEntries(PAGES);
export const pageOf = (path) => (PAGE_NAMES[path] ? path : "other");

export const DEVICES = [
  ["phone", "Phones"],
  ["tablet", "Tablets"],
  ["computer", "Computers"],
];
export const deviceOf = (width) => (width < 640 ? "phone" : width < 1024 ? "tablet" : "computer");

export const GAMES = [
  ["sorter", "Sign Sorter"],
  ["memory", "Memory Match"],
  ["roots", "One Habit, Many Roots"],
  ["chill", "Chill Corner"],
];
const GAME_IDS = new Set(GAMES.map((g) => g[0]));
const GAME_ACTS = new Set(["open", "play", "right", "wrong", "done", "pop", "breath"]);
const THEME_IDS = new Set(THEMES.map((t) => t.id));
const ITEMS = Object.fromEntries(MARKET.map((m) => [m.id, m]));
const STICKERS = new Set(STICKER_NAMES);
export const REACTION_LABELS = Object.fromEntries(REACTIONS.map((r) => [r.id, r.label]));

const MAX_COUNT = 50; // one event type, per request
const MAX_STARS = 30; // stars, per request (a whole game gives about 8)

/**
  Turns what the browser sent into the counters to add, e.g. { pv: 1, "p:/survey": 1 }.
  Each event is [count, name, ...details]. Anything unknown is ignored.
*/
export function countersFor(events) {
  const out = {};
  const add = (field, n = 1) => { out[field] = (out[field] || 0) + n; };
  if (!Array.isArray(events)) return out;
  let stars = 0;
  for (const raw of events.slice(0, 60)) {
    if (!Array.isArray(raw)) continue;
    const [c, name, a, b, d, e] = raw;
    const n = Math.max(1, Math.min(MAX_COUNT, Math.floor(Number(c)) || 1));
    switch (name) {
      case "pv": {
        // [n, "pv", path, mode, isVisit, isNewDevice, device, isFirstToday] -- a, b, d, e, raw[6], raw[7]
        const m = Math.min(n, 10);
        add("pv", m);
        add(`p:${pageOf(String(a))}`, m);
        if (b === "fun") add("pvfun", m);
        if (d === true) {
          add("visits");
          const dev = raw[6];
          if (DEVICES.some(([id]) => id === dev)) add(`dev:${dev}`);
          if (e === true) add("new");
        }
        if (raw[7] === true) add("uv"); // a visitor, once per device per day (like Vercel's "Visitors")
        break;
      }
      case "fun": add("funon", Math.min(n, 5)); break;
      case "theme": if (THEME_IDS.has(a)) add(`th:${a}`, Math.min(n, 5)); break;
      case "g": if (GAME_IDS.has(a) && GAME_ACTS.has(b)) add(`g:${a}:${b}`, n); break;
      case "stars": stars += n; break;
      case "trade": if (ITEMS[a]) { add(`buy:${a}`); add("spent", ITEMS[a].price); } break;
      case "sticker": if (STICKERS.has(a)) { add("stk", n); add(`stk:${a}`, n); } break;
      case "tune": add("tune", Math.min(n, 10)); break;
      case "sv": if (a === "start" || a === "done") add(`sv:${a}`, Math.min(n, 3)); break;
      case "form": add("form", Math.min(n, 3)); break;
      case "help": add("help", Math.min(n, 5)); break;
      case "out": add("out", Math.min(n, 10)); break;
      // Give page: a tap on a group's "Donate" button, or on "Donate to Easy to Miss"
      case "give": if (ORG_IDS.has(a)) { const m = Math.min(n, 5); add("give", m); add(`give:${a}`, m); } break;
      case "don": if (a === "open") add("don:open", Math.min(n, 3)); break;
      default: break;
    }
  }
  if (stars) add("stars", Math.min(stars, MAX_STARS));
  return out;
}

/* Labels for the dashboard. */
export const THEME_NAMES = Object.fromEntries(THEMES.map((t) => [t.id, t.name]));
export const ITEM_NAMES = Object.fromEntries(MARKET.map((m) => [m.id, m.name]));
