// Random colors for divergent-interactive mode.
//
// Any hue on the color wheel can come up, but the lightness is lowered just
// enough that text in that color stays readable on a light page. A new color is
// also never close to the previous one, so you can always see it change.

const SATURATION = 74; // how rich the colors are (percent)
const MIN_CONTRAST = 5; // readable small text needs 4.5; the extra gives headroom on tinted pages
const BG_LUMINANCE = 0.85; // about the darkest light-theme background a color can sit on
export const MIN_HUE_GAP = 50; // degrees around the color wheel

function toLinear(value) {
  const c = value / 255;
  return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

function luminance([r, g, b]) {
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

function contrastOnLight(rgb) {
  return (BG_LUMINANCE + 0.05) / (luminance(rgb) + 0.05);
}

function hslToRgb(h, s, l) {
  const sat = s / 100;
  const lig = l / 100;
  const a = sat * Math.min(lig, 1 - lig);
  const channel = (n) => {
    const k = (n + h / 30) % 12;
    return lig - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
  };
  return [channel(0), channel(8), channel(4)].map((v) => Math.round(v * 255));
}

function hueGap(a, b) {
  const d = Math.abs(a - b) % 360;
  return d > 180 ? 360 - d : d;
}

// The readable color for one given hue (0-359).
export function colorForHue(hue) {
  let lightness = 55;
  while (lightness > 20 && contrastOnLight(hslToRgb(hue, SATURATION, lightness)) < MIN_CONTRAST) {
    lightness -= 1;
  }
  return { hue, css: `hsl(${hue}, ${SATURATION}%, ${lightness}%)` };
}

// A brand-new random color. previousHue is the hue of the last color (or null the very first time).
export function randomColor(previousHue) {
  let hue;
  do {
    hue = Math.floor(Math.random() * 360);
  } while (previousHue != null && hueGap(hue, previousHue) < MIN_HUE_GAP);
  return colorForHue(hue);
}
