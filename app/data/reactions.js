/*
  The emoji people can reply with on the Experiences page.

  These are stand-ins drawn from the site's stickers until the custom emoji
  arrive. To swap in a custom one later: put the image in public/emoji/
  (for example public/emoji/heart-leaf.png), then add or change a line here
  with  image: "/emoji/heart-leaf.png"  — the id is what gets saved with each
  reply, so keep old ids around (or replies using them show a plain dot).
*/
export const REACTIONS = [
  { id: "fox", label: "Sleepy fox", sticker: "fox" },
  { id: "pumpkin", label: "Pumpkin", sticker: "pumpkin" },
  { id: "leaf", label: "Maple leaf", sticker: "maple" },
  { id: "acorn", label: "Acorn", sticker: "acorn" },
  { id: "cinnamon", label: "Cinnamon roll", sticker: "cinnamon" },
  { id: "candle", label: "Candle", sticker: "candle" },
  { id: "sunflower", label: "Sunflower", sticker: "sunflower" },
  { id: "mug", label: "Warm drink", sticker: "coffee" },
];

export const REACTION_IDS = new Set(REACTIONS.map((r) => r.id));
