/*
  Turning the daily counts from the server into the dashboard's numbers.
  stats = { start: { at, day }, today: "YYYY-MM-DD", days: { "YYYY-MM-DD": { field: n } } }
  Field names are listed in app/lib/stats/events.js.
*/
import { PAGES, DEVICES, GAMES } from "../lib/stats/events";

export const RANGES = [
  ["today", "Today"],
  ["7", "7 days"],
  ["30", "30 days"],
  ["all", "All time"],
];

export function shiftDay(day, n) {
  const d = new Date(`${day}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

export function dayRange(from, to) {
  const out = [];
  for (let d = from; d <= to && out.length < 800; d = shiftDay(d, 1)) out.push(d);
  return out;
}

/** The days a range covers, oldest first. */
export function daysFor(range, stats) {
  const { today, start } = stats;
  if (range === "today") return [today];
  if (range === "all") return dayRange(start.day < today ? start.day : today, today);
  return dayRange(shiftDay(today, -(Number(range) - 1)), today);
}

/** Adds up every field over the given days. */
export function sum(stats, days) {
  const t = {};
  for (const d of days) {
    const row = stats.days[d];
    if (!row) continue;
    for (const [f, n] of Object.entries(row)) t[f] = (t[f] || 0) + n;
  }
  return t;
}

export const n = (t, f) => t[f] || 0;
export const pct = (a, b) => (b > 0 ? Math.round((a / b) * 100) : null);

export function fmt(v) {
  if (v == null) return "—";
  return new Intl.NumberFormat("en-US").format(v);
}

export function fmtDay(day, opts = { month: "short", day: "numeric" }) {
  return new Date(`${day}T12:00:00Z`).toLocaleDateString("en-US", { timeZone: "UTC", ...opts });
}

/* The numbers the dashboard shows, from one set of totals. */
export function summarize(t) {
  const visits = n(t, "visits");
  const fresh = n(t, "new");
  const pv = n(t, "pv");
  const games = GAMES.map(([id, name]) => ({
    id, name,
    open: n(t, `g:${id}:open`), play: n(t, `g:${id}:play`), right: n(t, `g:${id}:right`),
    wrong: n(t, `g:${id}:wrong`), done: n(t, `g:${id}:done`), pop: n(t, `g:${id}:pop`), breath: n(t, `g:${id}:breath`),
  }));
  const scored = games.filter((g) => g.id !== "chill");
  const right = scored.reduce((a, g) => a + g.right, 0);
  const wrong = scored.reduce((a, g) => a + g.wrong, 0);
  const pick = (prefix) =>
    Object.entries(t)
      .filter(([f]) => f.startsWith(prefix))
      .map(([f, v]) => [f.slice(prefix.length), v])
      .sort((a, b) => b[1] - a[1]);
  return {
    visitors: n(t, "uv"),
    visits, fresh, returning: Math.max(0, visits - fresh), pv,
    pvFun: n(t, "pvfun"),
    funShare: pct(n(t, "pvfun"), pv),
    funOn: n(t, "funon"),
    pages: [...PAGES.map(([path, name]) => [name, n(t, `p:${path}`)]), ["Other addresses", n(t, "p:other")]],
    devices: DEVICES.map(([id, name]) => [name, n(t, `dev:${id}`)]),
    themes: pick("th:"),
    games, right, wrong,
    rightShare: pct(right, right + wrong),
    gamesFinished: scored.reduce((a, g) => a + g.done, 0),
    gamesOpened: games.reduce((a, g) => a + g.open, 0),
    stars: n(t, "stars"), spent: n(t, "spent"),
    buys: pick("buy:"),
    stickers: n(t, "stk"), stickerList: pick("stk:"),
    tunes: n(t, "tune"),
    svStart: n(t, "sv:start"), svDone: n(t, "sv:done"),
    svShare: pct(n(t, "sv:done"), Math.max(n(t, "sv:start"), n(t, "sv:done"))),
    form: n(t, "form"), help: n(t, "help"), out: n(t, "out"),
    give: n(t, "give"), giveList: pick("give:"), donOpen: n(t, "don:open"),
    givePage: n(t, "p:/donate"), giveThanks: n(t, "p:/donate/thanks"),
    joins: n(t, "x:join"), posts: n(t, "x:post"), pending: n(t, "x:pending"),
    replies: n(t, "x:reply"), reacts: n(t, "x:react"), reactList: pick("x:r:"),
    reports: n(t, "x:report"), breaks: n(t, "x:break"), appeals: n(t, "x:appeal"),
  };
}

/* A spreadsheet of every day, for the capstone write-up. */
const CSV_COLUMNS = [
  ["Date", null],
  ["Visitors (each device once a day)", "uv"], ["Visits", "visits"], ["Page views", "pv"], ["New visitors", "new"], ["Page views in fun mode", "pvfun"],
  ["Fun mode turned on", "funon"], ["Stars earned", "stars"], ["Stars spent", "spent"],
  ["Games opened", (s) => GAMES.reduce((a, [id]) => a + (s[`g:${id}:open`] || 0), 0)],
  ["Games finished", (s) => GAMES.reduce((a, [id]) => a + (s[`g:${id}:done`] || 0), 0)],
  ["Right answers and matches", (s) => GAMES.reduce((a, [id]) => a + (s[`g:${id}:right`] || 0), 0)],
  ["Stickers tapped", "stk"], ["Check-ins started", "sv:start"], ["Check-ins finished", "sv:done"],
  ["Google Form opened", "form"], ["Help links tapped", "help"], ["Links to other sites", "out"],
  ["Taps to give to a group", "give"], ["Taps on Donate to Easy to Miss", "don:open"],
  ["New usernames", "x:join"], ["Posts", "x:post"], ["Posts held for review", "x:pending"], ["Replies", "x:reply"],
  ["Emoji reactions", "x:react"], ["Reports", "x:report"], ["Rule breaks", "x:break"], ["Appeals", "x:appeal"],
  ...PAGES.map(([path, name]) => [`Views: ${name}`, `p:${path}`]),
  ...DEVICES.map(([id, name]) => [`Visits from ${name.toLowerCase()}`, `dev:${id}`]),
];

export function toCsv(stats) {
  const days = dayRange(stats.start.day, stats.today);
  const cell = (v) => (/[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v));
  const rows = [CSV_COLUMNS.map(([h]) => cell(h)).join(",")];
  for (const d of days) {
    const s = stats.days[d] || {};
    rows.push(CSV_COLUMNS.map(([, f]) => (f === null ? d : typeof f === "function" ? f(s) : s[f] || 0)).join(","));
  }
  return rows.join("\n");
}
