"use client";

import { useCallback, useEffect, useState } from "react";

/*
  The site owner's page (only reachable at /admin with the admin password).
  - Waiting: posts that may be graphic. Approve shows them blurred; Remove deletes them.
  - Flags: rule breaks the word check caught (those people are already blocked) and reports from visitors.
  - Appeals: blocked people asking for their access back, with their screenshot.
  - Blocked: everyone blocked right now.
  - Recent posts: the newest public posts, to remove anything that slipped through.
*/

const when = (t) => new Date(t).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });

async function call(op, args = {}) {
  const res = await fetch("/api/admin", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ op, ...args }),
  });
  const d = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(d.error || "That didn't work.");
  return d;
}

function Login({ onDone }) {
  const [pw, setPw] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await call("login", { password: pw });
      onDone();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <form className="card adm-login" onSubmit={submit}>
      <h1>Site owner</h1>
      <p className="adm-meta">Sign in to review posts, flags and appeals.</p>
      <label className="exp-label" htmlFor="adm-pw">Admin password</label>
      <input id="adm-pw" type="password" value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="current-password" />
      {error ? <p className="exp-error" role="alert">{error}</p> : null}
      <div className="exp-row"><button className="btn primary" type="submit" disabled={busy || !pw}>Sign in</button></div>
    </form>
  );
}

function Shot({ appealId }) {
  const [img, setImg] = useState("");
  const [busy, setBusy] = useState(false);
  async function load() {
    setBusy(true);
    const r = await fetch(`/api/admin?appealImage=${encodeURIComponent(appealId)}`, { cache: "no-store" });
    const d = await r.json().catch(() => ({}));
    setImg(d.image || "missing");
    setBusy(false);
  }
  if (!img) return <button type="button" className="exp-linkbtn" onClick={load} disabled={busy}>Show their screenshot</button>;
  if (img === "missing") return <p className="adm-meta">The screenshot is no longer available.</p>;
  return <img src={img} alt="Screenshot sent with the appeal" className="adm-shot" />;
}

export default function AdminClient() {
  const [data, setData] = useState(null);
  const [tab, setTab] = useState("pending");
  const [msg, setMsg] = useState("");

  const load = useCallback(async () => {
    const r = await fetch("/api/admin", { cache: "no-store" });
    setData(await r.json().catch(() => ({ error: "Couldn't load." })));
  }, []);
  useEffect(() => { load(); }, [load]);

  async function act(op, args, done) {
    setMsg("");
    try {
      await call(op, args);
      setMsg(done);
      await load();
    } catch (err) {
      setMsg(err.message);
    }
  }

  if (!data) return <p role="status">Loading…</p>;
  if (!data.setup?.database || !data.setup?.password) {
    return (
      <div className="callout note adm">
        <h3>The admin page isn&rsquo;t set up yet</h3>
        <p>{data.setup?.database ? "✓" : "✗"} Database connected (Upstash Redis in Vercel → Storage)</p>
        <p>{data.setup?.password ? "✓" : "✗"} ADMIN_PASSWORD set in Vercel → Settings → Environment Variables (8 characters or more), then redeploy</p>
      </div>
    );
  }
  if (!data.signedIn) return <Login onDone={load} />;

  const tabs = [
    ["pending", "Waiting", data.pending.length],
    ["flags", "Flags", data.flags.length],
    ["appeals", "Appeals", data.appeals.length],
    ["blocked", "Blocked", data.blocked.length],
    ["recent", "Recent posts", 0],
  ];

  return (
    <div className="adm">
      <div className="adm-top">
        <div>
          <h1>Site owner</h1>
          <p className="adm-meta">Personal Experiences moderation</p>
        </div>
        <div className="exp-row" style={{ marginTop: 0 }}>
          <button type="button" className="btn" onClick={load}>Refresh</button>
          <button type="button" className="btn" onClick={async () => { await call("logout"); load(); }}>Sign out</button>
        </div>
      </div>
      <div className="adm-tabs" role="group" aria-label="Sections">
        {tabs.map(([id, label, n]) => (
          <button key={id} type="button" aria-pressed={tab === id} onClick={() => { setTab(id); setMsg(""); }}>
            {label}{n ? <span className="adm-count">{n}</span> : null}
          </button>
        ))}
      </div>
      {msg ? <p className="exp-note" role="status">{msg}</p> : null}

      {tab === "pending" ? (
        <div className="adm-list">
          {data.pending.length === 0 ? <p className="adm-empty">Nothing is waiting.</p> : null}
          {data.pending.map((p) => (
            <div className="card adm-item" key={p.id}>
              <h3>{p.username}</h3>
              <p className="adm-meta">{when(p.createdAt)} · may be graphic: {p.sensitive.join(", ")}</p>
              <div className="adm-text">{p.text}</div>
              <div className="exp-row">
                <button type="button" className="btn primary" onClick={() => act("approve", { postId: p.id }, "Approved. It now shows, blurred with the warning.")}>Approve (shows blurred)</button>
                <button type="button" className="btn" onClick={() => act("removePost", { postId: p.id }, "Removed.")}>Remove</button>
                <button type="button" className="btn danger" onClick={() => act("removePost", { postId: p.id, strike: true }, "Removed, and the writer got a rule break.")}>Remove + rule break</button>
              </div>
            </div>
          ))}
        </div>
      ) : null}

      {tab === "flags" ? (
        <div className="adm-list">
          {data.flags.length === 0 ? <p className="adm-empty">No flags.</p> : null}
          {data.flags.map((f) => (
            <div className="card adm-item" key={f.id}>
              {f.type === "rule" ? (
                <>
                  <h3><span className="adm-pill is-red">Caught by the word check</span>{f.username}</h3>
                  <p className="adm-meta">
                    {when(f.at)} · in a {f.where} · {f.by === "admin" ? "you removed it" : `words: ${(f.words || []).join(", ")}`} ·{" "}
                    {f.result === "permanent" ? "now blocked permanently" : "warned + 24-hour block"}
                  </p>
                  <div className="adm-text">{f.text}</div>
                  <div className="exp-row">
                    <button type="button" className="btn" onClick={() => act("dismissFlag", { flagId: f.id }, "Marked as reviewed.")}>Mark as reviewed</button>
                    <button type="button" className="btn" onClick={() => act("unblock", { userId: f.userId }, `${f.username} can post again.`)}>Undo the block</button>
                  </div>
                </>
              ) : (
                <>
                  <h3><span className="adm-pill">Report</span>{f.replyId ? "Reply" : "Post"} by {f.username}</h3>
                  <p className="adm-meta">{when(f.at)} · reported by {f.reporter} · {f.why || "no reason given"}</p>
                  <div className="adm-text">{f.text}</div>
                  <div className="exp-row">
                    <button type="button" className="btn" onClick={() => act(f.replyId ? "removeReply" : "removePost", { postId: f.postId, replyId: f.replyId, flagId: f.id }, "Removed.")}>Remove it</button>
                    <button type="button" className="btn danger" onClick={() => act(f.replyId ? "removeReply" : "removePost", { postId: f.postId, replyId: f.replyId, flagId: f.id, strike: true, reason: `Reported: ${f.why || "broke the rules"}` }, "Removed, and the writer got a rule break.")}>Remove + rule break</button>
                    <button type="button" className="btn" onClick={() => act("dismissFlag", { flagId: f.id }, "Report dismissed.")}>It&rsquo;s fine</button>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      ) : null}

      {tab === "appeals" ? (
        <div className="adm-list">
          {data.appeals.length === 0 ? <p className="adm-empty">No appeals.</p> : null}
          {data.appeals.map((a) => (
            <div className="card adm-item" key={a.id}>
              <h3>{a.username}</h3>
              <p className="adm-meta">{when(a.at)} · {a.block?.permanent ? "blocked permanently" : "on a 24-hour break"}</p>
              {a.flagged?.length ? (
                <>
                  <p className="adm-label">What the word check caught</p>
                  {a.flagged.map((f, i) => <div className="adm-text" key={i}>{f.text}</div>)}
                </>
              ) : null}
              <p className="adm-label">What they say they said</p>
              <div className="adm-text">{a.said || "(left empty)"}</div>
              <p className="adm-label">What they meant</p>
              <div className="adm-text">{a.meaning}</div>
              <p className="adm-label">Why they should get access back</p>
              <div className="adm-text">{a.why}</div>
              {a.hasImage ? <Shot appealId={a.id} /> : <p className="adm-meta">No screenshot.</p>}
              <div className="exp-row">
                <button type="button" className="btn primary" onClick={() => act("unblock", { userId: a.userId }, `${a.username} can post again. Their next rule break is permanent.`)}>Unblock</button>
                <button type="button" className="btn" onClick={() => act("unblock", { userId: a.userId, clear: true }, `${a.username} can post again with a clean record.`)}>Unblock + clean record</button>
                <button type="button" className="btn danger" onClick={() => act("denyAppeal", { appealId: a.id }, "Appeal turned down. They stay blocked.")}>Keep blocked</button>
              </div>
            </div>
          ))}
        </div>
      ) : null}

      {tab === "blocked" ? (
        <div className="adm-list">
          {data.blocked.length === 0 ? <p className="adm-empty">Nobody is blocked.</p> : null}
          {data.blocked.map((u) => (
            <div className="card adm-item" key={u.id}>
              <h3>{u.username}</h3>
              <p className="adm-meta">
                {u.permanent ? "Blocked permanently" : `On a break until ${when(u.until)}`} · {u.strikes.length} rule break{u.strikes.length === 1 ? "" : "s"}
                {u.appealStatus === "open" ? " · has an appeal waiting" : ""}
              </p>
              <div className="exp-row">
                <button type="button" className="btn" onClick={() => act("unblock", { userId: u.id }, `${u.username} can post again.`)}>Unblock</button>
                <button type="button" className="btn" onClick={() => act("unblock", { userId: u.id, clear: true }, `${u.username} can post again with a clean record.`)}>Unblock + clean record</button>
              </div>
            </div>
          ))}
        </div>
      ) : null}

      {tab === "recent" ? (
        <div className="adm-list">
          {data.recent.length === 0 ? <p className="adm-empty">No posts yet.</p> : null}
          {data.recent.map((p) => (
            <div className="card adm-item" key={p.id}>
              <h3>{p.username}</h3>
              <p className="adm-meta">{when(p.createdAt)}{p.sensitive?.length ? ` · blurred (${p.sensitive.join(", ")})` : ""}</p>
              <div className="adm-text">{p.text}</div>
              <div className="exp-row">
                <button type="button" className="btn" onClick={() => act("removePost", { postId: p.id }, "Removed.")}>Remove</button>
                <button type="button" className="btn danger" onClick={() => act("removePost", { postId: p.id, strike: true }, "Removed, and the writer got a rule break.")}>Remove + rule break</button>
              </div>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
