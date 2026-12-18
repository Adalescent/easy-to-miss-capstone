/*
  Community-rule checks for the Experiences page.

  Used in two places:
  - in the browser, to warn people while they type (nothing is decided there), and
  - on the server, which makes the real decision before anything is saved.

  What it checks:
  - checkUsername(): safe-for-work usernames (no cuss words, slurs, sexual or
    violent words, hate figures or names that pretend to be the site owner).
  - findRuleBreaks(): cuss words, slurs and explicit words in posts and replies.
  - findSensitive(): signs that a post goes into upsetting detail
    (self-harm, suicide, abuse, violence, eating disorders, drugs). Those posts
    wait for the site owner and are shown blurred.
  - mentionsCrisis(): words that suggest someone may be in danger right now,
    so the page can show the 988 Lifeline to them.

  Word lists: the cuss-word and slur list comes from the "obscenity" package,
  which also catches sneaky spellings like sh1t or b!tch. The extra lists below
  are stored scrambled (ROT13) so that hate names and slurs don't sit in plain
  text in the code. To add a word, scramble it at rot13.com and add it.
*/
import {
  RegExpMatcher,
  DataSet,
  englishDataset,
  englishRecommendedTransformers,
  pattern,
} from "obscenity";

export const LIMITS = {
  postWords: 600,
  postParagraphs: 10,
  replyWords: 50, // "half a paragraph"
  usernameMin: 3,
  usernameMax: 20,
};

const rot13 = (s) => s.replace(/[a-z]/gi, (c) => {
  const b = c <= "Z" ? 65 : 97;
  return String.fromCharCode(((c.charCodeAt(0) - b + 13) % 26) + b);
});
const unscramble = (list) => list.map(rot13);

// Words that are fine to mention in a personal story (they are about what happened to someone),
// so they don't count as a rule break in posts. Posts that use them are checked as "sensitive" instead.
const STORY_WORDS = new Set(["rape", "sex", "incest", "penis", "vagina", "anus", "semen", "ejaculate"]);

const postData = new DataSet()
  .addAll(englishDataset)
  .removePhrasesIf((p) => STORY_WORDS.has(p.metadata?.originalWord))
  .addPhrase((phrase) => phrase.setMetadata({ originalWord: "shiitake" }).addWhitelistedTerm("shiitake"));
const postMatcher = new RegExpMatcher({ ...postData.build(), ...englishRecommendedTransformers });

const usernameData = new DataSet()
  .addAll(englishDataset)
  .addPhrase((phrase) => phrase.setMetadata({ originalWord: "shiitake" }).addWhitelistedTerm("shiitake"));
const usernameMatcher = new RegExpMatcher({ ...usernameData.build(), ...englishRecommendedTransformers });

/* Extra names and words that are never allowed in a username (scrambled, see top). These are
   hate figures and groups, people known for abuse, abuse and violent words, sexual words and
   squashed spellings of slurs. */
const USERNAME_ROOTS = unscramble([
  // hate figures, groups and slogans
  "uvgyre", "anmv", "urvy", "fjnfgvxn", "xxx", "xynafzna", "tbroory", "uvzzyre", "zratryr", "rvpuznaa",
  "juvgrcbjre", "juvgrcevqr", "fvrturvy", "zhffbyvav", "ovaynqra", "jrgonpx",
  // people known for abuse, abuse and violence
  "rcfgrva", "rcfgrna", "rcfgrra", "rcfgvra", "rcfgnva", "qvqql", "cqvqql", "fnivyr", "crqb", "cnrqb", "crqbcuvyr",
  "encvfg", "encvat", "encr", "xvyy", "zheqre", "fubbgre", "fhvpvqr", "frysunez",
  // sexual and adult words
  "cbea", "ahqr", "anxrq", "frkl", "ubeal", "afsj", "baylsnaf", "kkk", "uragnv",
  // squashed spellings of slurs (the main list catches the usual spellings)
  "avtt", "avttn", "snttbg", "sntt", "ergneq", "erggneq",
]);
// Everyday words that happen to contain one of the roots above; they are taken out before checking.
const USERNAME_SAFE = unscramble(["fxvyy", "tencr", "qencr", "fpencr", "gencrmr", "gbecrqb", "fcrrqb", "crqbzrgre", "gubea", "gurencvfg", "gurencl"]);

// Names that would pretend to be the site owner or staff. The first list can't appear anywhere in a
// name; the second can't be the whole name or the start of a short one (so "Modern_Art" is fine).
const RESERVED_ANYWHERE = ["nykayla", "admin", "moderator", "easytomiss", "siteowner"];
const RESERVED_START = ["mod", "owner", "staff", "official", "support", "system", "claude", "anthropic", "deleted", "anonymous"];

const LEET = { 0: "o", 1: "i", 2: "z", 3: "e", 4: "a", 5: "s", 6: "g", 7: "t", 8: "b", 9: "g", "@": "a", $: "s", "!": "i", "|": "l", "€": "e", "£": "l" };

function normalize(s) {
  return String(s || "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .split("")
    .map((c) => LEET[c] || c)
    .join("")
    .replace(/[^a-z]/g, "");
}
const squash = (s) => s.replace(/(.)\1+/g, "$1");

// "f u c k" or "f.u.c.k" -> "fuck", so spaced-out letters are caught too
function joinSpacedLetters(text) {
  return String(text || "").replace(/\b(?:[A-Za-z0-9@$!][\s._*\-]{1,3}){2,}[A-Za-z0-9@$!]\b/g, (m) => m.replace(/[\s._*\-]/g, ""));
}

function matchWords(matcher, data, text) {
  const out = new Set();
  for (const t of [text, joinSpacedLetters(text)]) {
    for (const m of matcher.getAllMatches(t)) {
      const meta = data.getPayloadWithPhraseMetadata(m).phraseMetadata;
      out.add(meta?.originalWord || t.slice(m.startIndex, m.endIndex + 1).toLowerCase());
    }
  }
  return [...out];
}

/** Rule breaks in a post or reply: returns a list of the words found (empty = fine). */
export function findRuleBreaks(text) {
  return matchWords(postMatcher, postData, text);
}

/** Checks a username. Returns { ok, reason, value } where value is the cleaned-up name. */
export function checkUsername(raw) {
  const value = String(raw || "").trim();
  if (!value) return { ok: true, value: "", isDefault: true };
  if (value.length < LIMITS.usernameMin || value.length > LIMITS.usernameMax)
    return { ok: false, value, reason: `Use ${LIMITS.usernameMin} to ${LIMITS.usernameMax} characters.` };
  if (!/^[A-Za-z0-9_.$\-]+$/.test(value))
    return { ok: false, value, reason: "Use only letters, numbers and _ . $ - (no spaces)." };
  if (!/[A-Za-z0-9]/.test(value)) return { ok: false, value, reason: "Include at least one letter or number." };
  let n = normalize(value);
  for (const w of USERNAME_SAFE) n = n.split(w).join("-");
  const sq = squash(n);
  if (RESERVED_ANYWHERE.some((r) => normalize(value).includes(r)) || RESERVED_START.some((r) => n === r || (n.startsWith(r) && n.length <= r.length + 3)))
    return { ok: false, value, reason: "That name could look like it belongs to the site owner. Please pick another." };
  const broken =
    matchWords(usernameMatcher, usernameData, value.replace(/[_.\-$]+/g, " ")).length > 0 ||
    matchWords(usernameMatcher, usernameData, value).length > 0 ||
    USERNAME_ROOTS.some((r) => n.includes(r) || (squash(r).length >= 5 && sq.includes(squash(r)))) ||
    // each word in the name on its own, so "TheRapist" is caught even though "therapist" is fine
    value.split(/[_.$\-]+|(?<=[a-z0-9])(?=[A-Z])/).map(normalize).some((w) => USERNAME_ROOTS.some((r) => w.startsWith(r))) ||
    /1488/.test(value);
  if (broken)
    return { ok: false, value, reason: "That username isn't allowed here. Usernames must be safe for school: no cuss words, slurs, explicit or violent words, or names of hateful people." };
  return { ok: true, value };
}

export function defaultUsername(rand = Math.random) {
  return "User_" + String(Math.floor(rand() * 90000) + 10000);
}

/* ---- Sensitive (graphic) content ---- */
const SENSITIVE = [
  ["self-harm", /\b(self[\s-]?harm(ing|ed)?|cut(ting|s)? (my|her|him|them)sel(f|ves)|cut myself|cutting myself|cuts on my|burn(ed|ing)? myself|hurt(ing)? myself|razors?|razor blades?|scars? on my (arms?|legs?|wrists?|thighs?)|slit (my|her|his) wrists?)\b/i],
  ["suicide", /\b(suicid(e|al)|kill(ed|ing)? (my|him|her|them)sel(f|ves)|end(ed|ing)? (my|his|her|their) life|want(ed)? to die|wanted to be dead|take my (own )?life|tried to die|overdos(e|ed|ing)|\bod'?d\b|noose|hang(ed|ing)? myself|jump(ed)? off)\b/i],
  ["abuse", /\b(rap(e|ed|ist|ing)|molest(ed|ation|er)?|sexual(ly)? (abus|assault)\w*|incest|groom(ed|ing)|touched me|abus(e|ed|ive|er)|beat (me|us|her|him)|hit (me|us) (with|until)|choked? (me|her|him)|strangl\w*)\b/i],
  ["violence", /\b(stab(bed|bing)?|shot (him|her|them|me|at)|gun to|murder(ed)?|dead body|corpse|gore|gory|knife to)\b/i],
  ["eating disorder", /\b(purg(e|ed|ing)|threw up (after|on purpose)|made myself (throw up|sick|vomit)|starv(e|ed|ing) myself|laxatives?|\d{2,4}\s?calories|pro[\s-]?ana)\b/i],
  ["drugs", /\b(snort(ed|ing)?|inject(ed|ing)|shooting up|heroin|meth\b|fentanyl|cocaine|pills? to (die|sleep forever))\b/i],
];

/** Returns the kinds of upsetting detail found (empty = not sensitive). */
export function findSensitive(text) {
  const t = String(text || "");
  return SENSITIVE.filter(([, re]) => re.test(t)).map(([k]) => k);
}

const CRISIS = /\b(want(ing)? to (die|kill myself|end (it|my life))|going to (kill|hurt) myself|kill myself|end my life|i('| a)?m (going to|gonna) end it|no reason to (live|be alive)|don'?t want to (be alive|live|wake up)|suicidal)\b/i;
export function mentionsCrisis(text) {
  return CRISIS.test(String(text || ""));
}

/* ---- Counting ---- */
export function countWords(text) {
  const m = String(text || "").trim().match(/\S+/g);
  return m ? m.length : 0;
}
export function countParagraphs(text) {
  return String(text || "").split(/\n\s*\n|\n/).filter((p) => p.trim()).length;
}
/** Tidies a post: trims, keeps paragraph breaks, removes runs of blank lines. */
export function tidyPost(text) {
  return String(text || "")
    .replace(/\r\n?/g, "\n")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .split("\n")
    .map((l) => l.replace(/\s+$/g, ""))
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}
export function tidyReply(text) {
  return tidyPost(text).replace(/\s*\n+\s*/g, " ");
}

/** Everything the post box needs to say while someone types. */
export function reviewPost(text) {
  const words = countWords(text);
  const paragraphs = countParagraphs(text);
  return {
    words,
    paragraphs,
    tooLong: words > LIMITS.postWords || paragraphs > LIMITS.postParagraphs,
    ruleBreaks: findRuleBreaks(text),
    sensitive: findSensitive(text),
    crisis: mentionsCrisis(text),
  };
}
