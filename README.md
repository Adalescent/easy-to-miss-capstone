# Easy to Miss — Subtle &amp; Hidden Mental Disorders

Capstone informational website by **Nykayla Boyer Moore**. Built with
**Next.js** (App Router) so it deploys cleanly on **Vercel**.

Five pages, matching the website plan from the capstone:

- **Home** — the problem, key statistics, and a guide to the site
- **Information** — a field guide of overlooked signs behind common conditions
- **Medical &amp; Insurance** — how evaluation and coverage work, plus steps to get help
- **Personal Experiences** — ready for you to add real stories
- **Sources** — grouped APA references with links

---

## 1. Run it on your own computer first (optional but recommended)

You need **Node.js 18.17 or newer** installed (get it at <https://nodejs.org>).

```bash
# from inside the project folder
npm install
npm run dev
```

Then open <http://localhost:3000> in your browser. Edit files and the page
updates live. Press **Ctrl + C** in the terminal to stop.

---

## 2. Put the code on GitHub

1. Create a free account at <https://github.com> if you don't have one.
2. Click **New repository**. Name it something like `capstone-website`.
   Leave it **empty** (do not add a README — you already have one). Create it.
3. In your terminal, inside the project folder, run these commands
   (replace `YOUR-USERNAME` and the repo name if different):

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

## 3. Deploy to Vercel

1. Go to <https://vercel.com> and **Sign up with GitHub** (easiest — it links
   the two automatically).
2. Click **Add New… → Project**.
3. Find your `capstone-website` repo in the list and click **Import**.
4. Vercel auto-detects Next.js. You don't need to change any settings —
   just click **Deploy**.
5. Wait about a minute. You'll get a live link like
   `https://capstone-website-yourname.vercel.app`. That's your site. 🎉

**Updating the site later:** every time you `git push` a change to GitHub,
Vercel rebuilds and updates the live site automatically.

---

## 4. Where to edit the content

You don't need to touch the design to change words. The main content lives in:

| What you want to change | File |
| --- | --- |
| The disorder entries (signs, overviews) | `app/data/disorders.js` |
| The reference list | `app/data/sources.js` |
| Home page wording | `app/page.js` |
| Medical &amp; Insurance page | `app/medical-and-insurance/page.js` |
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

### Link your survey

In the same file, find `href="#"` and replace `#` with your Google Form link.

---

## 5. Before you submit — quick checklist

- [ ] Add your real personal stories on the Personal Experiences page.
- [ ] Paste your Google Form survey link where marked.
- [ ] On the Sources page, confirm the dates marked **[confirm]** (WHO,
      Project HOPE, AMA) and remove the bracket note once verified.
- [ ] Double-check the statistics against their sources and note the year.
- [ ] Read every page once on your phone to make sure it looks right.

---

*This site is an educational student project. It shares general information and
is not medical advice, diagnosis, or treatment. If you or someone you know is in
crisis, call or text 988 (U.S.) for the Suicide &amp; Crisis Lifeline.*
