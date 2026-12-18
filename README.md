# Easy to Miss — Subtle & Hidden Mental Disorders

Capstone informational website by **Nykayla Boyer Moore**. Built with
**Next.js** (App Router) so it deploys cleanly on **Vercel**.

Live site: <https://easy-to-miss-capstone.vercel.app>

Five pages, matching the website plan from the capstone:

- **Home** — the problem, key statistics, and a guide to the site
- **Information** — a field guide of overlooked signs behind common conditions
- **Medical & Insurance** — how evaluation and coverage work, plus steps to get help
- **Survey** — a private habit check-in (17 questions in 6 areas) plus the capstone's Google Form
- **Sources** — grouped APA references with links

There is also a sixth page, **Play** (four short mini-games). It only appears
while the top-right switch is set to **divergent-interactive** (see "Fun mode"
below); in **typical-basic** it is hidden and the site looks the way it always did.

---

## 1. Run it on your own computer (optional)

You need **Node.js 20 or newer** installed (get it at <https://nodejs.org>).

```bash
# from inside the project folder
npm install
npm run dev
```

Then open <http://localhost:3000> in your browser. Edit files and the page
updates live. Press **Ctrl + C** in the terminal to stop.

To test the real production build the way Vercel runs it:

```bash
npm run build
npm start
```

---

## 2. How the site is published

This repo is connected to Vercel. Every time a change is saved (committed) to
the `main` branch here on GitHub, Vercel rebuilds the site and updates
<https://easy-to-miss-capstone.vercel.app> in about a minute.

**To change something without any tools:**

1. Open the file on GitHub (for example `app/data/survey.js`).
2. Click the **pencil** icon, make your edit, and click **Commit changes**.
3. Wait about a minute, then refresh the live site.

If a change breaks the build, Vercel keeps showing the last working version
and shows the error under **Deployments** in your Vercel dashboard.

**Which link to share:** use the main address above, which is public. Links
for individual deployments are protected by Vercel sign-in by default.

---

## 3. Where to edit the content

You don't need to touch the design to change words. The main content lives in:

| What you want to change | File |
| --- | --- |
| The disorder entries (signs, overviews) | `app/data/disorders.js` |
| **Survey questions, answer choices, and the Google Form link** | `app/data/survey.js` |
| The reference list | `app/data/sources.js` |
| Home page wording | `app/page.js` |
| Medical & Insurance page | `app/medical-and-insurance/page.js` |
| Colors and fonts | `app/globals.css` (top `:root` section) |
| The top-right **typical-basic / divergent-interactive** switch | `app/components/ModeSwitch.js` (what it does) and `app/components/mode-switch.css` (how it looks) |
| Fun mode: color themes, effects, sound, settings panel | the `app/fun/` folder: `prefs.js` (theme list and saved settings), `fun.css` (the look), `sounds.js` (the sounds), `FunPanel.js` (the Fun settings box) |
| The mini-games: questions, scoring, wording | `app/play/games/` (one file per game) and `app/play/logic.js` (how rounds are built) |
| The short card labels and "not this one" lists the games use | `app/data/games.js` |
| Mini-game styling | `app/play/play.css` |

### The Survey page

The habit check-in runs entirely in the visitor's browser. **It does not save
or send any answers anywhere**, and the page says so. Each question belongs to
one of six areas, and each area lists the conditions its habits can stem from
(linked to the matching entry on the Information page).

- **Change a question:** edit its `text` in `app/data/survey.js`.
- **Change which conditions an area links to:** edit that area's `stemsFrom`
  list. The `id` values must match the entries in `app/data/disorders.js`.
- **Change the Google Form:** replace the links in `app/data/survey.js`.
  `GOOGLE_FORM_URL` is the link for the button. `GOOGLE_FORM_EMBED_URL` is the
  copy shown on the page itself: it's the same link ending in
  `?embedded=true` (or copy it from Google Forms → Send → the `<>` tab, the
  part inside `src="..."`). Set either one to `""` to hide it; if
  `GOOGLE_FORM_URL` is empty the page shows a "Survey link coming soon" note.

**If you collect answers,** collect them only through the Google Form, keep it
anonymous (don't ask for names or emails), and turn off "Collect email
addresses" in the form settings.

### The top-right switch and fun mode

The small **typical-basic / divergent-interactive** switch sits in the top-right
corner of every page. **typical-basic** is the plain site. Turning the switch on
(**divergent-interactive**) turns on **fun mode**. The switch is gray while off,
and each time it is turned on it picks a new random color (always dark enough to
read). Its behavior is in `app/components/ModeSwitch.js`; its look (size, gray,
speed) is in `app/components/mode-switch.css`.

#### What fun mode changes

- **Look:** a color theme (Surprise, Sunny, Ocean, Berry, Forest or Midnight),
  rounder fonts, soft shapes in the background, bigger and bouncier buttons.
- **Autumn themes:** three cozy fall themes, each with its own drawn picture in
  a band under the menu:
  - **Leafy woods** — oranges and yellows; a sunlit forest with falling leaves.
  - **Sunset study** — browns, dark oranges and reds; a lamp-lit study with a
    sunset out the window and leaves falling outside.
  - **Harvest table** — deep reds and dark oranges; a candlelit table set with
    pie, bread, apples, corn and pumpkins.
- **Effects:** sparkles when something is clicked, pages and cards that pop in,
  and a reading-progress bar along the top. These only happen in **Lively**
  motion. **Calm** turns all of them off, and it is switched on automatically
  for anyone whose device asks for reduced motion.
- **Sound:** soft blips and whooshes (made by the browser, no sound files).
  **Sound is off by default** and only plays after a visitor turns it on in
  Fun settings, because sudden sound can be hard on some people.
- **Fun settings** (the button at the bottom right): theme, Calm or Lively,
  sound on/off, an easier-to-read font, and **Reset these**.
- **Play page:** four mini-games (below).

Fun mode remembers the visitor's choices **on their own device only** (in the
browser's local storage under the name `etm-fun-v1`). Nothing is sent anywhere.
Playing the games saves nothing at all.

#### The Play page (mini-games)

All four games are built from the guide's own content and have no timers:

- **Sign Sorter** — 8 rounds: match a quiet sign to the entry that lists it.
- **Memory Match** — flip cards to pair each condition with one short label.
- **One Habit, Many Roots** — pick every condition a habit can come from
  (uses the six areas from the Survey page).
- **Chill Corner** — a pop-it board and a slow-breathing bubble. No score.

Stars are counted for the current visit only. The Play page says up front that
the games are for learning, not for diagnosing, and the mood habit shows the
988 line.

The games read their content straight from `app/data/disorders.js` and
`app/data/survey.js`, so editing a sign or a survey question there updates the
games too. To change how a game plays, edit its file in `app/play/games/`.
`app/data/games.js` holds the two small extras the games need:

- **`matchLabels`** — one short card label per condition for Memory Match. If you
  add a new condition to the Information page, add a label for it here to bring
  it into that game (without one it is simply left out of Memory Match).
- **`sorterNot`** — for each sign, the conditions that must never be offered as a
  wrong answer because the sign could also fairly fit them. Each list follows the
  order of that condition's `signs` in `disorders.js`, so if you reorder or insert
  signs, adjust it to match. If you skip this nothing breaks; Sign Sorter may just
  offer a wrong answer that is a little too close.

#### How fun mode is kept separate from the normal site

While fun mode is on, the page carries `data-mode="divergent"` and the color is
available to any style as `var(--mode-color)`. **Every** fun style starts with
`html[data-mode="divergent"]`, which is why the normal site is unchanged.

```css
/* in app/fun/fun.css */
html[data-mode="divergent"] .card { border-color: var(--mode-color); }
```

Two small conventions worth knowing:

- Add the class **`fun-only`** to anything that should exist only in fun mode
  (the Play link and the Home page's Play card use it).
- Add **`data-fun-silent`** to an area where the site-wide click sparkles and
  sounds should stay out of the way (the games do this so their own feedback is
  not doubled up).

To add a color theme, copy one theme block in `app/fun/fun.css`, give it a new
`data-theme` name, then add one line to `THEMES` in `app/fun/prefs.js`.

The autumn pictures are drawn in code (no image files) in `app/fun/AutumnScene.js`,
one function per theme (`Woods`, `Study`, `Harvest`). Each is drawn 1600 wide by
200 tall and trimmed from the sides on phones, so keep the important things in
the middle (about 480 to 1120 across). Anything with the class `scene-leaf`,
`scene-flame`, `scene-steam`, `scene-twinkle` or `scene-ray` moves in **Lively**
and stands still in **Calm**. The band's height and the animations are in
section 7 of `app/fun/fun.css`. They are original drawings inspired by cozy
autumn clip-art, not copies of anyone's artwork.

---

## 4. Before you submit — quick checklist

- [ ] Show the survey questions to your capstone advisor or a school
      counselor before sharing the page, since the topic is sensitive.
- [ ] On the Sources page, confirm the dates marked **[confirm]** (WHO,
      Project HOPE, AMA) and remove the bracket note once verified.
- [ ] Double-check the statistics against their sources and note the year.
- [ ] Read every page once on your phone to make sure it looks right.

---

*This site is an educational student project. It shares general information and
is not medical advice, diagnosis, or treatment. If you or someone you know is in
crisis, call or text 988 (U.S.) for the Suicide & Crisis Lifeline.*
