/*
  Anonymous counting, in the browser.

  track("g", "sorter", "right") adds one to a daily total on the server.
  Events are grouped and sent every few seconds (and when the page is
  hidden), so a busy game sends one small request, not hundreds.

  Nothing identifying is sent: no IDs, no names, no answers. Two little notes
  are kept on the device: when it last visited (to tell a new visit from the
  next page of the same visit) and whether it has visited before.

  Not counted at all: browsers that ask not to be tracked (Global Privacy
  Control or Do Not Track), devices the site owner switched off in /admin, and
  the owner's browser while she is signed in to /admin. Vercel Web Analytics
  follows exactly the same rules (app/stats/VercelAnalytics.js), so the two
  stay in step.
*/

const LAST_KEY = "etm-last-v1";
const SEEN_KEY = "etm-seen-v1";
const DAY_KEY = "etm-day-v1";
export const NOCOUNT_KEY = "etm-nocount-v1";
const OWNER_KEY = "etm-owner-until-v1";
const OWNER_HOURS = 12; // same as the admin sign-in
const VISIT_GAP = 30 * 60 * 1000; // 30 minutes without a page view starts a new visit

let queue = new Map(); // JSON of [name, ...details] -> count
let timer = 0;
let firstAt = 0;
let hooked = false;

// Storage can be missing or blocked (private browsing, strict settings): never let that break the page.
function getItem(key) {
  try { return window.localStorage.getItem(key); } catch { return null; }
}
function setItem(key, value) {
  try { window.localStorage.setItem(key, value); } catch { /* not saved */ }
}

export function countingAllowed() {
  if (typeof window === "undefined") return false;
  const n = window.navigator;
  if (n.globalPrivacyControl === true || n.doNotTrack === "1" || window.doNotTrack === "1") return false;
  if (getItem(NOCOUNT_KEY) === "1") return false;
  return !(Number(getItem(OWNER_KEY)) > Date.now());
}

/** The owner signed in to /admin on this browser: count nothing here until she signs out (or 12 hours pass). */
export function markOwner(signedIn) {
  try {
    if (signedIn) window.localStorage.setItem(OWNER_KEY, String(Date.now() + OWNER_HOURS * 3600 * 1000));
    else window.localStorage.removeItem(OWNER_KEY);
  } catch {
    /* not saved */
  }
}

// Today's date in New York (the dashboard's days), e.g. "2026-12-19".
function today() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
}

function send(useBeacon) {
  clearTimeout(timer);
  timer = 0;
  firstAt = 0;
  if (!queue.size) return;
  const e = [...queue].map(([k, n]) => [n, ...JSON.parse(k)]);
  queue = new Map();
  const body = JSON.stringify({ e });
  try {
    if (useBeacon && navigator.sendBeacon) {
      navigator.sendBeacon("/api/stats", new Blob([body], { type: "application/json" }));
    } else {
      fetch("/api/stats", { method: "POST", headers: { "Content-Type": "application/json" }, body, keepalive: true }).catch(() => {});
    }
  } catch {
    /* counting is best-effort */
  }
}

function hook() {
  if (hooked) return;
  hooked = true;
  const flushNow = () => send(true);
  window.addEventListener("pagehide", flushNow);
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") flushNow(); });
}

export function track(name, ...details) {
  try {
    queueEvent(name, details);
  } catch {
    /* counting is best-effort and must never break the page */
  }
}

function queueEvent(name, details) {
  if (!countingAllowed()) return;
  hook();
  const key = JSON.stringify([name, ...details]);
  queue.set(key, (queue.get(key) || 0) + 1);
  const t = Date.now();
  if (!firstAt) firstAt = t;
  clearTimeout(timer);
  // Page views go out right away (a visitor may leave or reload any moment).
  // Everything else waits until things go quiet for 3 seconds, but never more than 10.
  if (name === "pv") timer = setTimeout(() => send(false), 400);
  else if (queue.size >= 40 || t - firstAt > 10_000) send(false);
  else timer = setTimeout(() => send(false), 3000);
}

/** A page view. Works out whether it starts a new visit and whether the device is new. */
export function trackPageView(path) {
  if (!countingAllowed()) return;
  const t = Date.now();
  const last = Number(getItem(LAST_KEY)) || 0;
  const isVisit = !last || t - last > VISIT_GAP;
  const isNew = !getItem(SEEN_KEY);
  // "Visitors" the way Vercel counts them: each device once per day.
  const day = today();
  const isDaily = getItem(DAY_KEY) !== day;
  setItem(LAST_KEY, String(t));
  if (isNew) setItem(SEEN_KEY, "1");
  if (isDaily) setItem(DAY_KEY, day);
  const w = window.innerWidth;
  const device = w < 640 ? "phone" : w < 1024 ? "tablet" : "computer";
  const mode = document.documentElement.getAttribute("data-mode") === "divergent" ? "fun" : "typical";
  track("pv", path, mode, isVisit, isVisit && isNew, isVisit ? device : null, isDaily);
}
