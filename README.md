# Easy to Miss — Subtle & Hidden Mental Disorders

Capstone informational website by **Nykayla Boyer Moore**. Built with
**Next.js** (App Router) so it deploys cleanly on **Vercel**.

Live site: <https://easy-to-miss-capstone.vercel.app>

Seven pages: the six from the capstone's website plan, plus Give:

- **Home** — the problem, key statistics, and a guide to the site
- **Information** — a field guide of overlooked signs behind 11 conditions, plus
  four topic pages reached from its own small menu (so the main menu stays the
  same size): **Your brain** (`/information/brain`), **History**
  (`/information/history`), **Kinds of help** (`/information/kinds-of-help`:
  screening tools, therapy approaches, medicine) and **Around the world**
  (`/information/around-the-world`)
- **Medical & Insurance** — how evaluation and coverage work, plus steps to get help
- **Survey** — a private habit check-in (17 questions in 6 areas) plus the capstone's Google Form
- **Experiences** — visitors share their own experiences under safe-for-school usernames (see section 4)
- **Sources** — grouped APA references with links
- **Side projects** (`/side-projects`, in the footer) — Nykayla's shop,
  Lighthouse Ask on Shopify, with its product; just to look, nothing to buy
  on this site. Links add `utm_source=easy-to-miss` so Shopify's reports show
  visits from here.
- **Give** (`/donate`) — eight checked nonprofits with free check-ins, free
  support and lower-cost therapy (each "Donate" button opens the group's own
  site), plus the **Support Easy to Miss** Stripe donation link (see section 6)

There is also one more page, **Play** (four short mini-games). It only appears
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
| The disorder entries (signs, overviews, "By the numbers" facts) | `app/data/disorders.js` (an entry with `inGames: false` stays out of the mini-games, like Personality Disorders and Psychopathy) |
| The four topic pages under Information | `app/information/brain/`, `history/`, `kinds-of-help/`, `around-the-world/` (each `page.js`); the small topic menu is `app/components/GuideNav.js` |
| **Survey questions, answer choices, and the Google Form link** | `app/data/survey.js` |
| The reference list | `app/data/sources.js` |
| Home page wording | `app/page.js` |
| Medical & Insurance page | `app/medical-and-insurance/page.js` |
| Side projects page (the shop and its products) | `app/data/sideProjects.js` (page: `app/side-projects/page.js`; linked from the footer) |
| The Give page: the groups, their ratings and donate links, and the Stripe link | `app/data/donate.js` (the page itself is `app/donate/page.js`; the thank-you page is `app/donate/thanks/page.js`) |
| Colors and fonts | `app/globals.css` (top `:root` section) |
| The top-right **typical-basic / divergent-interactive** switch | `app/components/ModeSwitch.js` (what it does) and `app/components/mode-switch.css` (how it looks) |
| Fun mode: color themes, effects, sound, settings panel | the `app/fun/` folder: `prefs.js` (theme list and saved settings), `fun.css` (the look), `sounds.js` (the sounds), `FunPanel.js` (the Fun settings box) |
| The mini-games: questions, scoring, wording | `app/play/games/` (one file per game) and `app/play/logic.js` (how rounds are built) |
| The short card labels and "not this one" lists the games use | `app/data/games.js` |
| Mini-game styling | `app/play/play.css` |

### The Survey page

The habit check-in runs entirely in the visitor's browser. **It does not save
or send any answers anywhere**, and the page says so. The site only counts that
a check-in was started or finished (see section 5). Each question belongs to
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
- **Stickers:** clickable fall stickers (a fox, pumpkin, acorn, sunflower,
  cinnamon roll and more) beside the page on wide screens, and on a little shelf
  above the footer on phones. Each one moves and says a word when tapped. They
  are original drawings in `app/stickers/art.js`; the placement is in
  `app/stickers/StickerLayer.js`.
- **Fun settings** (the button at the bottom right): theme, Calm or Lively,
  sound on/off, an easier-to-read font, stickers on/off, and **Reset these**.
- **Play page:** four mini-games, and the **Trade Market** (below).

Fun mode remembers the visitor's choices **on their own device only** (in the
browser's local storage under the names `etm-fun-v1`, `etm-stars-v1` for lucky
stars and unlocked items, and `etm-profile-v1` for the Sprinkle Profile mood and
visit counter). The settings themselves are never sent anywhere; the site only adds anonymous daily totals (section 5).

#### The Play page (mini-games)

All four games are built from the guide's own content and have no timers:

- **Sign Sorter** — 8 rounds: match a quiet sign to the entry that lists it.
- **Memory Match** — flip cards to pair each condition with one short label.
- **One Habit, Many Roots** — pick every condition a habit can come from
  (uses the six areas from the Survey page).
- **Chill Corner** — a pop-it board and a slow-breathing bubble. No score.

Every star earned in a game is a **lucky star**, saved on the device. The Play
page says up front that the games are for learning, not for diagnosing, and the
mood habit shows the 988 line.

#### The Trade Market and lucky-star themes

`/play/market` (the "Trade Market" tab on the Play page) is where lucky stars are
traded for extras. It asks before every trade. Anything unlocked shows up in Fun
settings under a new **Lucky stars** group (hidden until the first unlock).

- What's for sale and the prices: `app/data/market.js`
- The wallet (earning, spending, saving): `app/fun/stars.js` and `app/fun/wallet.js`
- A lucky-star theme is listed in `THEMES` in `app/fun/prefs.js` with
  `group: "lucky"` and the market item that unlocks it. A theme that hasn't been
  unlocked can't be turned on (it falls back to Surprise).

**Sprinkle Profile** (50 stars) — a strawberry-milk bakeshop page in the style of
a 2000s profile page. It changes the whole layout: the site sits in a framed
window with a striped awning and a banner (two original mascots, Pudding the
hamster baker and Meringue the lamb), a scrolling welcome ticker, scalloped
cookie buttons, a profile sidebar (Pudding's picture to pat, a mood picker, a
visit counter, "Things to do here", a little music player with three original
tunes made by the browser, a Top 8 of sticker friends, a "Bakery blog" of site
updates, and blinkies), and a cocoa footer with sprinkles. Files:
`app/fun/premium/` (`ProfileChrome.js` for the pieces, `art.js` for the
drawings, `tunes.js` for the songs, `sprinkle.css` for the look) and
`app/data/updates.js` for the Bakery blog. Music only plays when someone presses
play. The extra layout boxes (`.site-frame`, `.site-body`) have no effect in any
other theme or on the normal site.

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

## 4. The Experiences page (posts, replies, rules, admin)

Visitors can share what living with an easy-to-miss condition has been like.

**How it works for visitors**

- Before posting, replying, reacting or reporting, they read the community rules
  and tick "I've read the rules, I'm 13 or older, and I agree".
- They pick a safe-for-school username (letters, numbers and `_ . $ -`), or leave
  it empty and get `User_` plus a number. Usernames are unique, and names with cuss
  words, slurs, explicit or violent words, hateful people, or anything that looks
  like the site owner are refused.
- Posts can be up to **600 words and 10 paragraphs**. Long posts sit in a scroll box.
- If a post looks graphic (self-harm, suicide, abuse, violence, eating disorders,
  drugs), the writer sees a heads-up flag while typing. The post is **blurred with
  a sensitive-content warning** (with a border in the theme's color) and **waits for
  the site owner** before others can see it. Readers click "Show post" to fade the
  blur away.
- Replies are a short sentence (up to 50 words, nothing graphic) or **one emoji**.
- Only the writer can edit or delete their post (and delete their reply).
- Anyone who has agreed to the rules can report a post or reply.

**Rule breaks** (cuss words, slurs, explicit words — caught automatically, or
removed by the site owner after a report): the first one is **not posted**, counts
as the one warning, and blocks posting, replying and reacting for **24 hours**.
Breaking the rules again after that is a **permanent block**. Blocked people can
send an appeal (what they said, what they meant, why they should be let back, and
an optional screenshot) on `/experiences/appeal`.

**The site owner's page:** `/admin` (not linked anywhere, hidden from search
engines). Sign in with the admin password. It is a full dashboard (section 5);
its **Experiences** section has the moderation lists:

- **Waiting** — posts that may be graphic: Approve (shows blurred), Remove, or
  Remove + rule break.
- **Flags** — what the word check caught (with the words) and visitors' reports.
- **Appeals** — with the screenshot and what the word check caught: Unblock,
  Unblock + clean record, or Keep blocked.
- **Blocked** — everyone blocked right now.
- **Recent posts** — to remove anything that slipped through.

**Setting it up (once, in Vercel):**

1. Vercel → this project → **Storage** → **Create Database** → **Upstash for
   Redis** (the free plan) → connect it to this project. Vercel adds the
   `KV_REST_API_URL` and `KV_REST_API_TOKEN` settings by itself.
2. Vercel → this project → **Settings → Environment Variables** → add
   `ADMIN_PASSWORD` with a password of 8 or more characters that only you know.
3. Redeploy (Deployments → the newest one → Redeploy).

Until then the page says "Sharing opens soon" and `/admin` shows a checklist.

**Where to edit**

- The rules text: `app/experiences/Rules.js`
- What counts as a rule break, a graphic post or a bad username: `app/lib/moderation.js`
  (the extra word lists are scrambled with ROT13 so hateful words don't sit in plain
  text; scramble new words at rot13.com)
- Limits, the 24-hour block and how strikes work: `app/lib/exp/service.js`
- The reply emoji: `app/data/reactions.js`. Custom emoji go in `public/emoji/`
  and are added there with `image: "/emoji/name.png"`.

**Privacy:** no names, emails or passwords are collected. Each visitor gets a
random ID in a cookie that only the server can read; that is how it knows whose
posts are whose and who is blocked. A person who clears their browser data or
switches devices gets a new ID, so blocks are per device.

---

## 5. The admin dashboard and the site's counts

`/admin` opens a dashboard for the site owner (sign in with `ADMIN_PASSWORD`).
It takes over the whole screen, works on phones (a tab bar at the bottom), and
has a time range for every number: **Today, 7 days, 30 days, All time**.

- **Overview** — visits, page views, stars, check-ins and posts at a glance;
  what's waiting for you (posts to approve, flags, appeals); a **visits
  calendar** (each day shaded by visits; tap a day for that day's numbers);
  visits, page views or stars per day; and three rings: how much of the site
  is seen in fun mode, how many check-ins get finished, and how often game
  answers are right.
- **Visitors** — pages people open, phones/tablets/computers, new and
  returning visitors, normal site vs fun mode, and taps on help lines, the
  Google Form and outside links.
- **Games & stars** — **stars earned by everyone, all together**, each game
  (opened, rounds started, right, missed, finished; Chill Corner pops and
  breaths), Trade Market trades and stars spent, themes picked, stickers tapped
  and songs played.
- **Survey** — check-ins started and finished, and Google Form opens. The
  check-in's answers never leave the visitor's device, and Google Form answers
  stay in Google Forms (the form's Responses tab).
- **Experiences** — posts, posts held for review, replies, emoji reactions,
  new usernames, reports, rule breaks, appeals, the favorite reactions, and the
  moderation lists.
- **Donations** — money given through the Stripe link (total, count, and
  the date and amount of each, read from Stripe), the link itself (test mode
  for now, with a "Try the test link" button), and anonymous Give-page counts:
  page views, taps to give to each group, taps on "Donate to Easy to Miss" and
  thank-you page views. See section 6.
- The **⋮** menu: refresh, **download every day as a spreadsheet** (CSV, for
  the capstone write-up), **don't count this device** (so your own testing
  doesn't add up), view the site, sign out. The bell jumps to anything waiting.

**How counting works (and what it never does):** the browser sends small
batches of counts to `/api/stats`, and the server adds them to one total per
day (in New York time) in the same Upstash database as the Experiences page.
Only totals are kept: no names, accounts, IDs, internet addresses or survey
answers. Two small notes stay on the device: when it last visited (a new visit
starts after 30 minutes away) and whether it has visited before. Not counted:
browsers that ask not to be tracked (Global Privacy Control / Do Not Track),
search-engine bots, devices switched off in the ⋮ menu, and the owner while
signed in to `/admin`. The footer tells visitors this in one line. Counts are
best effort: someone determined could add fake counts, so treat them as a
good picture, not an exact record. Counting began on Dec 18, 2026 (Experiences
posts made before that were added in once, on their own days).

**Vercel Web Analytics is lined up with it.** Web Analytics is turned on for
the Vercel project, and `app/stats/VercelAnalytics.js` adds Vercel's
`<Analytics />` (from `@vercel/analytics`) to every page (not on a local test
computer, where Vercel's script doesn't exist). Its `beforeSend` rule skips exactly what the site's own counter
skips (the `/admin` pages, Global Privacy Control / Do Not Track, devices
switched off with "Don't count this device", and the owner while signed in to
`/admin`), so **page views match**. The dashboard also counts **Visitors** the
way Vercel does (each device once a day), next to Visits (a new visit after 30
minutes away). Expect small differences: some ad blockers block Vercel's
counter, Vercel's days may start at a different hour, and Vercel's free plan
keeps one month of data and doesn't count custom events, so games, stars, the
survey and Experiences are only in the site's own dashboard. Open Vercel's
numbers from the dashboard's Visitors section or the ⋮ menu, or in Vercel →
the project → Analytics.

- What is counted, and the limits on it: `app/lib/stats/events.js`
- The browser side: `app/stats/track.js` (and `app/stats/SiteStats.js` for page views and links, `app/stats/VercelAnalytics.js` for Vercel)
- The server side: `app/api/stats/route.js` and `app/lib/stats/store.js`
- The dashboard: `app/admin/` (`AdminClient.js`, `charts.js`, `data.js`, `admin.css`)

Each page view uses a few database commands. Upstash's free plan allows
hundreds of thousands a month, which is plenty for a school project; if the site
ever gets very busy, Vercel → Storage shows how much is used.

---

## 6. Donations (Give page and Stripe)

**Giving to the groups.** The Give page lists eight nonprofits, each checked
on Dec 20, 2026: a registered 501(c)(3), a good independent review
(CharityWatch, the BBB Wise Giving Alliance or Charity Navigator, or a state
health directory), and a "Donate" button that opens the group's **own**
donation page. That money never passes through this site. Re-check the ratings
once a year in `app/data/donate.js`.

**Support Easy to Miss (Stripe).** A Stripe **Payment Link** lets people give
to the site itself:

- The giver chooses the amount ($1–$500, $5 suggested). The button says
  "Donate", the page says what the money is for and that it isn't
  tax-deductible, and afterwards Stripe sends them to `/donate/thanks`.
- **It's live (since Dec 20, 2026)** in the Stripe account "Easy To Miss
  Capstone" (`acct_1UocsJGjgyL6ep7y`): product "Support Easy to Miss"
  (`prod_VqM510BpOAwEAN`), link `plink_1Uog6mGjgyL6ep7yqtbE8C0a` =
  <https://donate.stripe.com/00w14n99U5Txemr62EdjO00>. Real money; payouts go
  to the bank account in Stripe.
- A test copy stays in the Stripe sandbox (`acct_1UobRdGiVkbQtMhg`, link
  `plink_1UoeGPGiVkbQtMhgD0HymJjL`) for trying changes with the test card
  4242 4242 4242 4242.
- To pause donations, set `STRIPE.liveLink` to `null` in `app/data/donate.js`
  and push (the page goes back to "Opening soon"), or turn the link off in Stripe.
- Stripe's rules: donations must go to the purpose the page describes
  (keeping the site online), and you can't collect money on behalf of another
  group. Stripe needs Managed Payments turned off for donation links.

**Tracking.** Every payment is in Stripe (the link's page lists them). To see
them on `/admin` → Donations too, create a **restricted key** in Stripe with
only **Checkout Sessions: Read**, add it in Vercel → Settings → Environment
Variables as `STRIPE_SECRET_KEY`, and redeploy. `app/api/admin/donations/route.js`
reads the paid checkouts for the link (test key → test link, live key → live
link) and sends only the date and amount of each: no names, emails or cards.
Taps on the Give page are counted like everything else (anonymous daily totals).

---

## 7. Before you submit — quick checklist

- [ ] Show the survey questions to your capstone advisor or a school
      counselor before sharing the page, since the topic is sensitive.
- [ ] On the Sources page, confirm the dates marked **[confirm]** (WHO,
      Project HOPE, AMA) and remove the bracket note once verified.
- [ ] Double-check the statistics against their sources and note the year.
- [ ] Read every page once on your phone to make sure it looks right.
- [ ] Before sharing the Experiences page, check with your advisor or a school
      counselor, and plan how often you'll check `/admin` for waiting posts.

---

*This site is an educational student project. It shares general information and
is not medical advice, diagnosis, or treatment. If you or someone you know is in
crisis, call or text 988 (U.S.) for the Suicide & Crisis Lifeline.*
