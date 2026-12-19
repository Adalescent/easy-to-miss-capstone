/*
  What's for sale in the Trade Market (on the Play page), paid for with the
  lucky stars earned in the games.

  kind "theme": unlocks a premium look. Its "theme" must match an id in
  THEMES in app/fun/prefs.js (those entries have group: "lucky").
  To change a price, change the number here.
*/
export const MARKET = [
  {
    id: "theme-sprinkle-profile",
    kind: "theme",
    theme: "lucky-sprinkle",
    name: "Sprinkle Profile",
    price: 50,
    blurb:
      "A strawberry-milk bakeshop page in the style of a 2000s profile: a framed layout, scalloped buttons, a profile box with a mood, a Top 8 of friends, a visitor counter and a little music player.",
  },
];

// Empty shelf spots shown as "coming soon" until more items are added.
export const COMING_SOON = 3;
