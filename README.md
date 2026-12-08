# Easy to Miss — Subtle & Hidden Mental Disorders

Capstone informational website by **Nykayla Boyer Moore**. Built with
**Next.js** (App Router) so it deploys cleanly on **Vercel**.

Six pages, matching the website plan from the capstone:

- **Home** — the problem, key statistics, and a guide to the site
- **Information** — a field guide of overlooked signs behind common conditions
- **Medical & Insurance** — how evaluation and coverage work, plus steps to get help
- **Personal Experiences** — ready for you to add real stories
- **Survey** — a private habit check-in (17 questions in 6 areas) plus a spot for your anonymous Google Form
- **Sources** — grouped APA references with links

---

## 1. Run it on your own computer first (optional but recommended)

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

## 2. Put the code on GitHub

First unzip the project. Then pick **one** way:

### Option A — in the browser (no terminal)

1. Create a free account at <https://github.com> if you don't have one.
2. Click **New repository**. Name it something like `capstone-website`.
   Leave it **empty** (do not add a README — you already have one). Create it.
3. On the empty repo page click **uploading an existing file**.
4. Drag in everything **inside** the project folder: the `app` folder,
   `package.json`, `next.config.mjs`, `jsconfig.json`, `README.md` and
   `.gitignore`. (If you ran `npm install` first, do **not** upload the
   `node_modules` or `.next` folders.)
5. Click **Commit changes**.

### Option B — with the terminal

In the project folder (replace `YOUR-USERNAME` and the repo name if different):

```bash
git init
git add .
git commit -m "Capstone website: initial version"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/capstone-website.git
git push -u origin main
```

If it asks you to sign in, use your GitHub username and a
**personal access token** as the password (GitHub → Settings → Developer
settings → Personal access tokens). Refresh your repo page and you should
see all the files.

---

## 3. Put it on Vercel

### If the site is already live on Vercel

It was deployed straight from the files, so it isn't linked to GitHub yet.
Once your code is on GitHub (step 2), link them:

1. Open the project in your Vercel dashboard → **Settings → Git**.
2. Click **Connect Git Repository** and choose your `capstone-website` repo.

From then on, every time you push a change to GitHub, Vercel rebuilds and
updates the live site automatically.

### If you're starting from GitHub

1. Go to <https://vercel.com> and **Sign up with GitHub** (easiest — it links
   the two automatically).
2. Click **Add New… → Project**.
3. Find your `capstone-website` repo in the list and click **Import**.
4. Vercel auto-detects Next.js. You don't need to change any settings —
   just click **Deploy**.
5. Wait about a minute. You'll get a live link like
   `https://capstone-website-yourname.vercel.app`. That's your site.

**Which link to share:** use the main (production) address, which is public.
Links for individual deployments are protected by Vercel sign-in by default.

---

## 4. Where to edit the content

You don't need to touch the design to change words. The main content lives in:

| What you want to change | File |
| --- | --- |
| The disorder entries (signs, overviews) | `app/data/disorders.js` |
| **Survey questions, answer choices, and your Google Form link** | `app/data/survey.js` |
| The reference list | `app/data/sources.js` |
| Home page wording | `app/page.js` |
| Medical & Insurance page | `app/medical-and-insurance/page.js` |
| **Add your personal stories** | `app/personal-experiences/page.js` |
| Colors and fonts | `app/globals.css` (top `:root` section) |

### Add a personal story

Open `app/personal-experiences/page.js`. There's a comment showing the exact
block to copy. Paste one of these for each story:

```jsx
<div className="vignette">
  <p className="who">Shared by — First name or “Anonymous”</p>
  <p>Their story goes here…</p>
</div>
```

For the "share your story" button on that page, find `href="#"` and replace
`#` with your Google Form link.

### The Survey page

The habit check-in runs entirely in the visitor's browser. **It does not save
or send any answers anywhere**, and the page says so. Each question belongs to
one of six areas, and each area lists the conditions its habits can stem from
(linked to the matching entry on the Information page).

- **Change a question:** edit its `text` in `app/data/survey.js`.
- **Change which conditions an area links to:** edit that area's `stemsFrom`
  list. The `id` values must match the entries in `app/data/disorders.js`.
- **Turn on the Google Form section:** paste your form's share link into
  `GOOGLE_FORM_URL`. To also show the form on the page, paste the embed
  address (Google Forms → Send → the `<>` tab → copy the part inside
  `src="..."`) into `GOOGLE_FORM_EMBED_URL`. While both are empty, the page
  shows a "Survey link coming soon" note.

**If you collect answers,** collect them only through the Google Form, keep it
anonymous (don't ask for names or emails), and turn off "Collect email
addresses" in the form settings.

---

## 5. Before you submit — quick checklist

- [ ] Add your real personal stories on the Personal Experiences page.
- [ ] Paste your Google Form link in `app/data/survey.js` (and in
      `app/personal-experiences/page.js` if you use a separate story form).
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
