// Settings for divergent-interactive ("fun") mode.
//
// They are saved in this browser only (localStorage) and never sent anywhere
// (picking a theme only adds one to an anonymous daily total, see app/stats/track.js).
// The tiny BOOT_SCRIPT at the bottom runs before the page is painted, so a
// returning visitor never sees a flash of the plain site before their theme.

import { readWallet, STARS_KEY } from "./wallet";

export const STORAGE_KEY = "etm-fun-v1";

export const THEMES = [
  { id: "surprise", name: "Surprise", from: "#FF5E7E", to: "#3EA8FF" },
  { id: "sunny", name: "Sunny", from: "#FFF5CF", to: "#FFB703" },
  { id: "ocean", name: "Ocean", from: "#E4F4FF", to: "#00B4D8" },
  { id: "berry", name: "Berry", from: "#FFE9F4", to: "#FF4DA6" },
  { id: "forest", name: "Forest", from: "#E5F6E7", to: "#2EC866" },
  { id: "midnight", name: "Midnight", from: "#0F1124", to: "#FFD166" },
  // Autumn themes: each one also shows its own picture under the menu (app/fun/AutumnScene.js).
  // For these, "from" is the button's background and "to" is the color of its little picture.
  { id: "autumn-woods", name: "Leafy woods", group: "autumn", icon: "leaf", from: "#FCE09B", to: "#E8620F" },
  { id: "autumn-study", name: "Sunset study", group: "autumn", icon: "lamp", from: "#2B1810", to: "#F4A340" },
  { id: "autumn-harvest", name: "Harvest table", group: "autumn", icon: "pumpkin", from: "#A3181C", to: "#F59E0B" },
  // Lucky-star themes: bought in the Trade Market (app/data/market.js), then listed under "Lucky stars".
  { id: "lucky-sprinkle", name: "Sprinkle Profile", group: "lucky", item: "theme-sprinkle-profile", icon: "cupcake", from: "#F9D3E0", to: "#6B4433" },
];
const THEME_IDS = THEMES.map((t) => t.id);
// lucky-star themes and the Trade Market item that unlocks each one
const LUCKY_ITEMS = Object.fromEntries(THEMES.filter((t) => t.item).map((t) => [t.id, t.item]));
export function themeAllowed(theme, owned) {
  const item = LUCKY_ITEMS[theme];
  return Boolean(THEME_IDS.includes(theme) && (!item || (owned || []).includes(item)));
}

export const DEFAULTS = {
  on: false, // the switch in the top-right corner
  hue: null, // hue of the current random color
  color: null, // the random color itself (readable on light pages)
  theme: "surprise",
  sound: false, // sound effects are OFF until someone turns them on
  motion: "lively", // "lively" or "calm"
  font: false, // easier-to-read font
  stickers: true, // clickable stickers in the background
};

// Fonts used only while fun mode is on.
export const FONT_URL =
  "https://fonts.googleapis.com/css2?family=Cherry+Bomb+One&family=Fredoka:wght@400;500;600;700&family=Lexend:wght@400;500;600&family=Silkscreen&display=swap";

export function loadPrefs() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const s = JSON.parse(raw);
    const prefs = {
      on: s.on === true && typeof s.color === "string" && typeof s.hue === "number",
      hue: typeof s.hue === "number" ? s.hue : null,
      color: typeof s.color === "string" ? s.color : null,
      theme: themeAllowed(s.theme, readWallet().owned) ? s.theme : DEFAULTS.theme,
      sound: s.sound === true,
      motion: s.motion === "calm" ? "calm" : "lively",
      font: s.font === true,
      stickers: s.stickers !== false,
    };
    return prefs;
  } catch (e) {
    return null; // storage blocked or damaged: just use the defaults
  }
}

export function savePrefs(prefs) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
  } catch (e) {
    /* storage blocked: settings simply last until the page is closed */
  }
}

function ensureFonts() {
  if (document.getElementById("etm-fun-fonts")) return;
  const link = document.createElement("link");
  link.id = "etm-fun-fonts";
  link.rel = "stylesheet";
  link.href = FONT_URL;
  document.head.appendChild(link);
}

// Copies the settings onto <html> so the stylesheet (fun.css) can react to them.
export function applyPrefs(prefs, reducedMotion) {
  const root = document.documentElement;
  if (prefs.on && prefs.color) {
    root.setAttribute("data-mode", "divergent");
    root.setAttribute("data-theme", prefs.theme);
    root.setAttribute("data-motion", reducedMotion ? "calm" : prefs.motion);
    if (prefs.font) root.setAttribute("data-font", "readable");
    else root.removeAttribute("data-font");
    if (prefs.stickers === false) root.setAttribute("data-stickers", "off");
    else root.removeAttribute("data-stickers");
    root.style.setProperty("--mode-color", prefs.color);
    root.style.setProperty("--mode-hue", String(prefs.hue));
    ensureFonts();
  } else {
    ["data-mode", "data-theme", "data-motion", "data-font", "data-stickers"].forEach((a) => root.removeAttribute(a));
  }
}

// Runs in <head> before the first paint. Keep it small and dependency free.
export const BOOT_SCRIPT = `(function(){try{var s=JSON.parse(localStorage.getItem("${STORAGE_KEY}")||"null");if(!s||s.on!==true||typeof s.color!=="string"||typeof s.hue!=="number")return;var r=document.documentElement;var calm=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;r.setAttribute("data-mode","divergent");var t=${JSON.stringify(THEME_IDS)}.indexOf(s.theme)>-1?s.theme:"surprise";var L=${JSON.stringify(LUCKY_ITEMS)};if(L[t]){var w=null;try{w=JSON.parse(localStorage.getItem("${STARS_KEY}")||"null")}catch(e){}if(!w||!Array.isArray(w.owned)||w.owned.indexOf(L[t])<0)t="surprise"}r.setAttribute("data-theme",t);r.setAttribute("data-motion",calm||s.motion==="calm"?"calm":"lively");if(s.font===true)r.setAttribute("data-font","readable");if(s.stickers===false)r.setAttribute("data-stickers","off");r.style.setProperty("--mode-color",s.color);r.style.setProperty("--mode-hue",String(s.hue));var l=document.createElement("link");l.id="etm-fun-fonts";l.rel="stylesheet";l.href="${FONT_URL}";document.head.appendChild(l)}catch(e){}})();`;
