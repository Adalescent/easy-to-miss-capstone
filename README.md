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

### The top-right switch

The small **typical-basic / divergent-interactive** switch sits in the top-right
corner of every page. It is gray while off. Each time it is turned on it picks a
new random color (always dark enough to read). Its behavior is in
`app/components/ModeSwitch.js`; its look (size, gray, speed) is in
`app/components/mode-switch.css`.

While it is on, the page gets `data-mode="divergent"` and the color is available
to any style as `var(--mode-color)`. To make something else change when the
switch is on, add a rule like this to `app/globals.css`:

```css
[data-mode="divergent"] .card { border-color: var(--mode-color); }
```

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
