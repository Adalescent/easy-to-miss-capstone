// The lucky-star wallet's storage (no "use client" here, so the before-paint script in
// prefs.js can use the key too). The React hook is in stars.js.
export const STARS_KEY = "etm-stars-v1";
export const EMPTY_WALLET = Object.freeze({ balance: 0, earned: 0, owned: Object.freeze([]) });
export const int = (v) => (Number.isFinite(v) && v > 0 ? Math.min(Math.floor(v), 1_000_000) : 0);

export function readWallet() {
  try {
    const s = JSON.parse(window.localStorage.getItem(STARS_KEY) || "null");
    if (!s || typeof s !== "object") return EMPTY_WALLET;
    return {
      balance: int(s.balance),
      earned: int(s.earned),
      owned: Array.isArray(s.owned) ? [...new Set(s.owned.filter((x) => typeof x === "string" && x.length < 60))].slice(0, 200) : [],
    };
  } catch {
    return EMPTY_WALLET;
  }
}
