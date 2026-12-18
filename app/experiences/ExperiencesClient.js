"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { LIMITS, reviewPost, checkUsername, countWords } from "../lib/moderation";
import { REACTIONS } from "../data/reactions";
import { RulesList, StrikeRule } from "./Rules";
import { Emoji, REACTION_BY_ID } from "./Emoji";

/* ---------------- helpers ---------------- */

async function api(op, body = {}) {
  const res = await fetch("/api/experiences", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ op, ...body }),
  });
  let data = {};
  try { data = await res.json(); } catch { /* ignore */ }
  if (!res.ok) {
    const err = new Error(data.error || "Something went wrong. Please try again.");
    err.data = data;
    throw err;
  }
  return data;
}

const dateFmt = typeof Intl !== "undefined" ? new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }) : null;
const fullDate = (t) => (dateFmt ? dateFmt.format(new Date(t)) : new Date(t).toLocaleString());
function ago(t) {
  const s = Math.round((Date.now() - t) / 1000);
  if (s < 60) return "just now";
  const m = Math.round(s / 60);
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} hour${h === 1 ? "" : "s"} ago`;
  const d = Math.round(h / 24);
  if (d < 30) return `${d} day${d === 1 ? "" : "s"} ago`;
  return fullDate(t);
}
const listWords = (arr) => (arr.length < 2 ? arr.join("") : `${arr.slice(0, -1).join(", ")} and ${arr[arr.length - 1]}`);

function useDebounced(value, ms = 250) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}

function Paragraphs({ text }) {
  return text.split(/\n\s*\n/).map((p, i) => (
    <p key={i}>
      {p.split("\n").map((line, j, all) => (
        <span key={j}>
          {line}
          {j < all.length - 1 ? <br /> : null}
        </span>
      ))}
    </p>
  ));
}

function CrisisCard() {
  return (
    <div className="exp-crisis" role="note">
      <strong>You don&rsquo;t have to go through this alone.</strong> If you&rsquo;re thinking about suicide or might
      hurt yourself, call or text <a href="tel:988">988</a> any time, or text HOME to 741741. If you&rsquo;re in
      danger right now, call 911.
    </div>
  );
}

function BlockNotice({ me }) {
  const b = me?.block;
  if (!b?.blocked) return null;
  return (
    <div className="exp-block" role="status">
      {b.permanent ? (
        <p>
          <strong>You&rsquo;re blocked from posting, replying and reacting</strong> because the community rules were
          broken again after a warning. You can still read and delete your own posts.
        </p>
      ) : (
        <p>
          <strong>You&rsquo;re on a break from posting, replying and reacting until {fullDate(b.until)}.</strong> This
          is your one warning for breaking the community rules. Breaking them again after that makes the block
          permanent.
        </p>
      )}
      {me.appeal?.status === "open" ? (
        <p>Your appeal is waiting for the site owner to read it.</p>
      ) : (
        <p>
          Think this was a mistake? <a href="/experiences/appeal">Ask the site owner to review it</a>.
        </p>
      )}
    </div>
  );
}

/* The writing box used for new posts and edits, with the live counter and heads-up flags. */
function PostBox({ id, label, value, onChange, autoFocus }) {
  const r = useMemo(() => reviewPost(value), [value]);
  const late = useDebounced(r, 300);
  const over = r.words > LIMITS.postWords || r.paragraphs > LIMITS.postParagraphs;
  return (
    <div className="exp-postbox">
      <label htmlFor={id} className="exp-label">{label}</label>
      <textarea
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={8}
        maxLength={6000}
        autoFocus={autoFocus}
        aria-describedby={`${id}-count ${id}-flags`}
      />
      <p id={`${id}-count`} className={`exp-count${over ? " is-over" : ""}`} aria-live="polite">
        {r.words} of {LIMITS.postWords} words · {r.paragraphs} of {LIMITS.postParagraphs} paragraphs
        {over ? " (too long)" : ""}
      </p>
      <div id={`${id}-flags`} aria-live="polite">
        {late.sensitive.length ? (
          <p className="exp-flag exp-flag--sensitive">
            <span className="exp-flag-icon" aria-hidden="true">⚑</span>
            <span>
              <strong>Heads up:</strong> this may go into graphic detail ({listWords(late.sensitive)}). If you post it,
              it will be blurred with a sensitive-content warning for everyone, you included, and it will show up after
              the site owner checks it.
            </span>
          </p>
        ) : null}
        {late.ruleBreaks.length ? (
          <p className="exp-flag exp-flag--rule">
            <span className="exp-flag-icon" aria-hidden="true">!</span>
            <span>
              <strong>This has a word that isn&rsquo;t allowed here</strong>, even when quoting. If you post it, it
              counts as breaking the rules. Try describing it instead, like &ldquo;a slur&rdquo; or &ldquo;a cuss
              word&rdquo;.
            </span>
          </p>
        ) : null}
        {late.crisis ? <CrisisCard /> : null}
      </div>
    </div>
  );
}

/* ---------------- join (rules + username) ---------------- */

function JoinPanel({ me, onJoined, onCancel, tempBlockHours }) {
  const [username, setUsername] = useState("");
  const [agree, setAgree] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [nameError, setNameError] = useState("");
  const headRef = useRef(null);
  const live = useDebounced(username, 300);
  const nameCheck = live ? checkUsername(live) : { ok: true };
  const hasName = Boolean(me?.username);
  useEffect(() => headRef.current?.focus(), []);

  async function submit(e) {
    e.preventDefault();
    setError("");
    setNameError("");
    if (!agree) { setError("Please tick the box to agree to the rules."); return; }
    setBusy(true);
    try {
      const data = await api("join", { username: hasName ? "" : username, agree: true });
      onJoined(data.me);
    } catch (err) {
      if (err.data?.field === "username") setNameError(err.message);
      else setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="exp-join card" onSubmit={submit} noValidate>
      <h2 ref={headRef} tabIndex={-1}>Before you post, reply or react</h2>
      <p className="exp-sub">Please read the community rules. They keep this a safe place to share.</p>
      <RulesList />
      <StrikeRule hours={tempBlockHours} />
      {hasName ? (
        <p className="exp-sub">You&rsquo;ll post as <strong>{me.username}</strong>.</p>
      ) : (
        <div className="exp-field">
          <label htmlFor="exp-username" className="exp-label">Username (optional)</label>
          <input
            id="exp-username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            maxLength={LIMITS.usernameMax}
            autoComplete="off"
            spellCheck={false}
            aria-describedby="exp-username-hint exp-username-error"
            aria-invalid={Boolean(nameError || !nameCheck.ok)}
          />
          <p id="exp-username-hint" className="exp-hint">
            Safe for school, {LIMITS.usernameMin} to {LIMITS.usernameMax} letters, numbers or _ . $ -. For example
            Appledarling$ or CinnamonRoll_BBY. Leave it empty to be User_ and a number.
          </p>
          <p id="exp-username-error" className="exp-error" aria-live="polite">
            {nameError || (!nameCheck.ok ? nameCheck.reason : "")}
          </p>
        </div>
      )}
      <label className="exp-agree">
        <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
        <span>I&rsquo;ve read the rules, I&rsquo;m 13 or older, and I agree to follow them.</span>
      </label>
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="exp-hp" aria-hidden="true" />
      {error ? <p className="exp-error" role="alert">{error}</p> : null}
      <div className="exp-row">
        <button type="submit" className="btn primary" disabled={busy}>{busy ? "Saving…" : "Agree and continue"}</button>
        <button type="button" className="btn" onClick={onCancel}>Not now</button>
      </div>
      <p className="exp-fine">
        No names, emails or passwords are collected. This device remembers your username with a cookie so only you can
        edit or delete your posts.
      </p>
    </form>
  );
}

/* ---------------- one post ---------------- */

function ReplyBox({ post, onAdd, onClose, onProblem }) {
  const [mode, setMode] = useState("words");
  const [text, setText] = useState("");
  const [emoji, setEmoji] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const uid = useId();
  const words = countWords(text);
  const late = useDebounced(text, 300);
  const r = useMemo(() => reviewPost(late), [late]);

  async function send(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const data = await api("reply", mode === "emoji" ? { postId: post.id, emoji } : { postId: post.id, text });
      onAdd(data.reply);
      setText("");
      setEmoji("");
      onClose();
    } catch (err) {
      if (!onProblem(err)) setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="exp-replybox" onSubmit={send}>
      <div className="exp-toggle" role="group" aria-label="Reply with">
        <button type="button" aria-pressed={mode === "words"} onClick={() => setMode("words")}>Words</button>
        <button type="button" aria-pressed={mode === "emoji"} onClick={() => setMode("emoji")}>Emoji</button>
      </div>
      {mode === "words" ? (
        <>
          <label htmlFor={`${uid}-t`} className="sr-only">Your reply</label>
          <textarea id={`${uid}-t`} rows={2} value={text} maxLength={500} onChange={(e) => setText(e.target.value)} autoFocus placeholder="A short, kind reply" />
          <p className={`exp-count${words > LIMITS.replyWords ? " is-over" : ""}`}>{words} of {LIMITS.replyWords} words</p>
          {r.ruleBreaks.length ? <p className="exp-flag exp-flag--rule"><span className="exp-flag-icon" aria-hidden="true">!</span><span>This has a word that isn&rsquo;t allowed here. Sending it counts as breaking the rules.</span></p> : null}
          {r.sensitive.length ? <p className="exp-flag exp-flag--sensitive"><span className="exp-flag-icon" aria-hidden="true">⚑</span><span>Replies can&rsquo;t go into graphic detail. Please keep it gentle.</span></p> : null}
        </>
      ) : (
        <div className="exp-emoji-grid" role="radiogroup" aria-label="Pick one emoji">
          {REACTIONS.map((r2) => (
            <button
              type="button"
              key={r2.id}
              role="radio"
              aria-checked={emoji === r2.id}
              aria-label={r2.label}
              className="exp-emoji-btn"
              onClick={() => setEmoji(r2.id)}
            >
              <Emoji id={r2.id} />
            </button>
          ))}
        </div>
      )}
      {error ? <p className="exp-error" role="alert">{error}</p> : null}
      <div className="exp-row">
        <button type="submit" className="btn primary" disabled={busy || (mode === "emoji" ? !emoji : !text.trim() || words > LIMITS.replyWords)}>
          {busy ? "Sending…" : "Send reply"}
        </button>
        <button type="button" className="btn" onClick={onClose}>Cancel</button>
      </div>
    </form>
  );
}

const REPORT_REASONS = ["Rude or disrespectful", "Cuss words, slurs or hateful words", "Graphic and not blurred", "Shares someone's private information", "Something else"];

function ReportBox({ postId, replyId, onDone, onClose, onProblem }) {
  const [why, setWhy] = useState(REPORT_REASONS[0]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const uid = useId();
  async function send(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await api("report", { postId, replyId, why });
      onDone();
    } catch (err) {
      if (!onProblem(err)) setError(err.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <form className="exp-reportbox" onSubmit={send}>
      <label htmlFor={`${uid}-why`} className="exp-label">Report this {replyId ? "reply" : "post"} to the site owner</label>
      <select id={`${uid}-why`} value={why} onChange={(e) => setWhy(e.target.value)}>
        {REPORT_REASONS.map((r) => <option key={r}>{r}</option>)}
      </select>
      {error ? <p className="exp-error" role="alert">{error}</p> : null}
      <div className="exp-row">
        <button type="submit" className="btn primary" disabled={busy}>Send report</button>
        <button type="button" className="btn" onClick={onClose}>Cancel</button>
      </div>
    </form>
  );
}

function PostCard({ post, me, onChange, onRemove, onProblem, needJoin }) {
  const [revealed, setRevealed] = useState(false);
  const [panel, setPanel] = useState(""); // "reply" | "report" | "edit" | "delete"
  const [draft, setDraft] = useState(post.text);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  const [reportReply, setReportReply] = useState("");
  const [confirmReply, setConfirmReply] = useState("");
  const textRef = useRef(null);
  const editRef = useRef(null);
  const baseId = `post-${post.id}`;
  const sensitive = post.sensitive.length > 0;
  const hidden = sensitive && !revealed;
  const long = countWords(post.text) > 140 || post.text.split(/\n\s*\n/).length > 4;
  const canAct = me?.agreed && !me?.block?.blocked;

  function open(which) {
    setError("");
    setNote("");
    if ((which === "reply" || which === "report") && !me?.agreed) { needJoin(); return; }
    setPanel(panel === which ? "" : which);
    if (which === "edit") setDraft(post.text);
  }

  function reveal() {
    setRevealed(true);
    requestAnimationFrame(() => textRef.current?.focus());
  }

  async function saveEdit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const data = await api("edit", { postId: post.id, text: draft });
      onChange(data.post, data.crisis);
      setPanel("");
      setNote(data.post.status === "pending" ? "Saved. Because it may be graphic, your post is blurred and waiting for the site owner to check it." : "Saved.");
    } catch (err) {
      if (!onProblem(err)) setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    setBusy(true);
    try {
      await api("delete", { postId: post.id });
      onRemove(post.id);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  async function removeReply(replyId) {
    try {
      await api("deleteReply", { postId: post.id, replyId });
      onChange({ ...post, replies: post.replies.filter((r) => r.id !== replyId) });
      setConfirmReply("");
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <article className={`exp-post card${sensitive ? " is-sensitive" : ""}`} aria-labelledby={`${baseId}-by`}>
      <header className="exp-post-head">
        <span className="exp-avatar" aria-hidden="true">{post.username.replace(/[^A-Za-z0-9]/g, "").charAt(0).toUpperCase() || "?"}</span>
        <div>
          <h3 id={`${baseId}-by`} className="exp-by">{post.username}{post.mine ? <span className="exp-you"> (you)</span> : null}</h3>
          <p className="exp-when">
            <time dateTime={new Date(post.createdAt).toISOString()} title={fullDate(post.createdAt)}>{ago(post.createdAt)}</time>
            {post.editedAt ? <span> · edited</span> : null}
          </p>
        </div>
        {post.status === "pending" ? <span className="exp-tag exp-tag--wait">Waiting for the site owner</span> : null}
      </header>

      {panel === "edit" ? (
        <form onSubmit={saveEdit} className="exp-edit">
          <PostBox id={`${baseId}-edit`} label="Edit your post" value={draft} onChange={setDraft} autoFocus />
          {error ? <p className="exp-error" role="alert">{error}</p> : null}
          <div className="exp-row">
            <button type="submit" className="btn primary" disabled={busy}>{busy ? "Saving…" : "Save changes"}</button>
            <button type="button" className="btn" onClick={() => setPanel("")}>Cancel</button>
          </div>
        </form>
      ) : (
        <div className={`exp-body${sensitive ? " exp-sensitive" : ""}${hidden ? " is-hidden" : ""}`}>
          <div
            ref={textRef}
            className={`exp-text${long ? " is-long" : ""}`}
            tabIndex={hidden ? -1 : long ? 0 : -1}
            role={long && !hidden ? "region" : undefined}
            aria-label={long && !hidden ? `Post by ${post.username} (scrolls)` : undefined}
            aria-hidden={hidden ? "true" : undefined}
            inert={hidden ? true : undefined}
          >
            <Paragraphs text={post.text} />
          </div>
          {long && !hidden ? <p className="exp-scrollhint">Long post: scroll inside the box to read it all.</p> : null}
          {hidden ? (
            <div className="exp-warning">
              <p className="exp-warning-title"><span aria-hidden="true">⚑</span> Sensitive content</p>
              <p>This post talks about {listWords(post.sensitive)}. It may be upsetting to read.</p>
              <button type="button" className="btn primary" onClick={reveal}>Show post</button>
              <p className="exp-warning-help">Need to talk to someone? Call or text <a href="tel:988">988</a>.</p>
            </div>
          ) : sensitive ? (
            <button type="button" className="exp-linkbtn exp-hide" onClick={() => setRevealed(false)}>Blur it again</button>
          ) : null}
        </div>
      )}

      {note ? <p className="exp-note" role="status">{note}</p> : null}

      {post.status === "public" && post.replies.length ? (
        <ul className="exp-replies" aria-label={`Replies to ${post.username}`}>
          {post.replies.map((r) => (
            <li key={r.id} className={`exp-reply${r.kind === "emoji" ? " is-emoji" : ""}`}>
              <span className="exp-reply-by">{r.username}{r.mine ? " (you)" : ""}</span>
              {r.kind === "emoji" ? (
                <span className="exp-reply-emoji" role="img" aria-label={REACTION_BY_ID[r.emoji]?.label || "emoji"}><Emoji id={r.emoji} /></span>
              ) : (
                <span className="exp-reply-text">{r.text}</span>
              )}
              <span className="exp-reply-actions">
                {r.mine ? (
                  confirmReply === r.id ? (
                    <>
                      <button type="button" className="exp-linkbtn is-danger" onClick={() => removeReply(r.id)}>Yes, delete</button>
                      <button type="button" className="exp-linkbtn" onClick={() => setConfirmReply("")}>Keep</button>
                    </>
                  ) : (
                    <button type="button" className="exp-linkbtn" onClick={() => setConfirmReply(r.id)}>Delete</button>
                  )
                ) : (
                  <button type="button" className="exp-linkbtn" onClick={() => { if (!me?.agreed) { needJoin(); return; } setReportReply(reportReply === r.id ? "" : r.id); }}>Report</button>
                )}
              </span>
              {reportReply === r.id ? (
                <ReportBox postId={post.id} replyId={r.id} onProblem={onProblem} onClose={() => setReportReply("")} onDone={() => { setReportReply(""); setNote("Thanks. The site owner will look at that reply."); }} />
              ) : null}
            </li>
          ))}
        </ul>
      ) : null}

      {panel !== "edit" ? (
        <footer className="exp-actions">
          {post.status === "public" ? (
            <button type="button" className="exp-linkbtn" aria-expanded={panel === "reply"} onClick={() => open("reply")} disabled={me?.agreed && !canAct}>Reply</button>
          ) : null}
          {post.mine ? (
            <>
              <button type="button" className="exp-linkbtn" onClick={() => open("edit")} disabled={!canAct}>Edit</button>
              <button type="button" className="exp-linkbtn" aria-expanded={panel === "delete"} onClick={() => open("delete")}>Delete</button>
            </>
          ) : (
            <button type="button" className="exp-linkbtn" aria-expanded={panel === "report"} onClick={() => open("report")}>Report</button>
          )}
        </footer>
      ) : null}

      {panel === "reply" ? (
        <ReplyBox post={post} onProblem={onProblem} onClose={() => setPanel("")} onAdd={(r) => onChange({ ...post, replies: [...post.replies, r] })} />
      ) : null}
      {panel === "report" ? (
        <ReportBox postId={post.id} onProblem={onProblem} onClose={() => setPanel("")} onDone={() => { setPanel(""); setNote("Thanks. The site owner will look at this post."); }} />
      ) : null}
      {panel === "delete" ? (
        <div className="exp-confirm" role="group" aria-label="Delete this post?">
          <p>Delete this post and its replies? This can&rsquo;t be undone.</p>
          <div className="exp-row">
            <button type="button" className="btn danger" onClick={remove} disabled={busy}>Delete post</button>
            <button type="button" className="btn" onClick={() => setPanel("")}>Keep it</button>
          </div>
        </div>
      ) : null}
      {error && panel !== "edit" ? <p className="exp-error" role="alert">{error}</p> : null}
    </article>
  );
}

/* ---------------- the page ---------------- */

export default function ExperiencesClient() {
  const [data, setData] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [joinOpen, setJoinOpen] = useState(false);
  const [composerOpen, setComposerOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState(null); // a rule-break message for the whole page
  const [notice, setNotice] = useState(null);
  const [more, setMore] = useState(false);
  const shareRef = useRef(null);
  const problemRef = useRef(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/experiences", { cache: "no-store" });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || "Couldn't load posts.");
      setData(d);
      setLoadError("");
    } catch (e) {
      setLoadError("The posts couldn't load right now. Please try again in a moment.");
    }
  }, []);
  useEffect(() => { load(); }, [load]);

  const me = data?.me;
  const hours = data?.rules?.tempBlockHours || 24;

  // A rule break or block from anywhere on the page: show it once at the top of the sharing area.
  const onProblem = useCallback((err) => {
    const d = err.data || {};
    if (d.me) setData((x) => ({ ...x, me: d.me }));
    if (d.code === "strike" || d.code === "blocked") {
      setProblem({ kind: d.code, message: err.message });
      setComposerOpen(false);
      requestAnimationFrame(() => problemRef.current?.focus());
      return true;
    }
    if (d.code === "rules") { setJoinOpen(true); return true; }
    return false;
  }, []);

  const needJoin = useCallback(() => {
    setJoinOpen(true);
    requestAnimationFrame(() => shareRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  }, []);

  async function submitPost(e) {
    e.preventDefault();
    setBusy(true);
    setNotice(null);
    try {
      const d = await api("post", { text: draft });
      setData((x) => ({ ...x, posts: [d.post, ...x.posts] }));
      setDraft("");
      setComposerOpen(false);
      setNotice({ posted: true, pending: d.post.status === "pending", crisis: d.crisis });
    } catch (err) {
      if (!onProblem(err)) setNotice({ error: err.message });
    } finally {
      setBusy(false);
    }
  }

  async function loadMore() {
    setMore(true);
    try {
      const res = await fetch(`/api/experiences?offset=${data.nextOffset}`, { cache: "no-store" });
      const d = await res.json();
      setData((x) => {
        const seen = new Set(x.posts.map((p) => p.id));
        return { ...x, posts: [...x.posts, ...d.posts.filter((p) => !seen.has(p.id))], hasMore: d.hasMore, nextOffset: d.nextOffset };
      });
    } finally {
      setMore(false);
    }
  }

  if (loadError && !data) return <p className="exp-error" role="alert">{loadError} <button type="button" className="exp-linkbtn" onClick={load}>Try again</button></p>;
  if (!data) return <p className="exp-loading" role="status">Loading posts…</p>;

  if (!data.configured) {
    return (
      <div className="callout note">
        <h3>Sharing opens soon</h3>
        <p>The site owner is finishing the setup for this page. Check back soon.</p>
      </div>
    );
  }

  const blocked = me?.block?.blocked;
  const r = reviewPost(draft);
  const tooLong = r.words > LIMITS.postWords || r.paragraphs > LIMITS.postParagraphs;

  return (
    <div className="exp">
      <div className="exp-share" ref={shareRef}>
        {problem ? (
          <div className={`exp-problem${problem.kind === "strike" ? " is-strike" : ""}`} role="alert" tabIndex={-1} ref={problemRef}>
            <p>{problem.message}</p>
            {problem.kind === "strike" ? <p><a href="/experiences/appeal">Ask the site owner to review this</a></p> : null}
          </div>
        ) : null}
        <BlockNotice me={me} />

        {joinOpen && !blocked ? (
          <JoinPanel
            me={me}
            tempBlockHours={hours}
            onCancel={() => setJoinOpen(false)}
            onJoined={(m) => { setData((x) => ({ ...x, me: m })); setJoinOpen(false); setComposerOpen(true); }}
          />
        ) : composerOpen && me?.agreed && !blocked ? (
          <form className="exp-composer card" onSubmit={submitPost}>
            <p className="exp-sub">Posting as <strong>{me.username}</strong></p>
            <PostBox id="exp-new" label="Your experience" value={draft} onChange={setDraft} autoFocus />
            <div className="exp-row">
              <button type="submit" className="btn primary" disabled={busy || !draft.trim() || tooLong}>
                {busy ? "Posting…" : r.sensitive.length ? "Post (it will be blurred)" : "Post"}
              </button>
              <button type="button" className="btn" onClick={() => setComposerOpen(false)}>Cancel</button>
            </div>
          </form>
        ) : !blocked ? (
          <div className="exp-cta">
            <button type="button" className="btn primary" onClick={() => (me?.agreed ? setComposerOpen(true) : setJoinOpen(true))}>
              Share your experience
            </button>
            {me?.username ? <span className="exp-sub">You&rsquo;re {me.username}.</span> : null}
          </div>
        ) : null}

        {notice ? (
          <div className={notice.error ? "exp-problem" : "exp-note"} role={notice.error ? "alert" : "status"}>
            {notice.error ? (
              <p>{notice.error}</p>
            ) : notice.pending ? (
              <p>
                <strong>Your post is saved and blurred.</strong> Because it may be graphic, it&rsquo;s waiting for the
                site owner to check it before others can see it. You can still edit or delete it.
              </p>
            ) : notice.posted ? (
              <p><strong>Posted.</strong> Thank you for sharing.</p>
            ) : null}
            {notice.crisis ? <CrisisCard /> : null}
          </div>
        ) : null}
      </div>

      <h2 className="exp-feed-title">Shared experiences</h2>
      {data.posts.length === 0 ? (
        <p className="exp-empty">No one has shared yet. Your experience could be the first.</p>
      ) : (
        <div className="exp-feed">
          {data.posts.map((p) => (
            <PostCard
              key={p.id}
              post={p}
              me={me}
              needJoin={needJoin}
              onProblem={onProblem}
              onChange={(np, crisis) => {
                setData((x) => ({ ...x, posts: x.posts.map((q) => (q.id === np.id ? np : q)) }));
                if (crisis) setNotice({ crisis: true });
              }}
              onRemove={(pid) => setData((x) => ({ ...x, posts: x.posts.filter((q) => q.id !== pid) }))}
            />
          ))}
        </div>
      )}
      {data.hasMore ? (
        <div className="exp-more">
          <button type="button" className="btn" onClick={loadMore} disabled={more}>{more ? "Loading…" : "Show more"}</button>
        </div>
      ) : null}

      <details className="exp-rules-box">
        <summary>Community rules</summary>
        <RulesList />
        <StrikeRule hours={hours} />
      </details>
    </div>
  );
}
