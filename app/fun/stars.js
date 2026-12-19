"use client";

import { useCallback, useSyncExternalStore } from "react";
import { STARS_KEY, EMPTY_WALLET, int, readWallet } from "./wallet";
import { track } from "../stats/track";

export { STARS_KEY };

/*
  The lucky-star wallet: stars earned in the games, and what has been bought
  in the Trade Market with them. It is kept on this device only (localStorage),
  like the fun settings. The site only adds each star earned and each trade to
  its anonymous daily totals (app/stats/track.js).
*/

const EMPTY = EMPTY_WALLET;

let cache = null;
const listeners = new Set();
const snapshot = () => (cache === null ? (cache = readWallet()) : cache);
const serverSnapshot = () => EMPTY;

function write(next) {
  cache = next;
  try {
    window.localStorage.setItem(STARS_KEY, JSON.stringify(next));
  } catch {
    /* storage blocked: the stars still work until the page is closed */
  }
  listeners.forEach((l) => l());
}

function subscribe(listener) {
  listeners.add(listener);
  // keep other open tabs in step
  const onStorage = (e) => {
    if (e.key === STARS_KEY || e.key === null) {
      cache = readWallet();
      listener();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function useStars() {
  const wallet = useSyncExternalStore(subscribe, snapshot, serverSnapshot);

  const add = useCallback((n) => {
    const k = int(n);
    if (!k) return;
    const w = snapshot();
    write({ ...w, balance: w.balance + k, earned: w.earned + k });
    for (let i = 0; i < k; i++) track("stars");
  }, []);

  /** Buys a Trade Market item. Returns "ok", "owned" or "short". */
  const buy = useCallback((item) => {
    const w = snapshot();
    if (w.owned.includes(item.id)) return "owned";
    if (w.balance < item.price) return "short";
    write({ ...w, balance: w.balance - item.price, owned: [...w.owned, item.id] });
    track("trade", item.id);
    return "ok";
  }, []);

  const owns = useCallback((id) => wallet.owned.includes(id), [wallet]);

  return { ...wallet, add, buy, owns };
}
