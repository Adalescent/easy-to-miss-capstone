"use client";

import { useState } from "react";
import Icon from "./icons";

/*
  Moderation for the Personal Experiences page.
  - Waiting: posts that may be graphic. Approve shows them blurred; Remove deletes them.
  - Flags: rule breaks the word check caught (those people are already blocked) and reports from visitors.
  - Appeals: blocked people asking for their access back, with their screenshot.
  - Blocked: everyone blocked right now.
  - Recent posts: the newest public posts, to remove anything that slipped through.
*/

const when = (t) => new Date(t).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });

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
  if (!img) return <button type="button" className="adm-textbtn" onClick={load} disabled={busy}>Show their screenshot</button>;
  if (img === "missing") return <p className="adm-meta">The screenshot is no longer available.</p>;
  return <img src={img} alt="Screenshot sent with the appeal" className="adm-shot" />;
}

export default function Moderation({ data, act, msg, tab, setTab }) {
  const tabs = [
    ["pending", "Waiting", data.pending.length, "hourglass"],
    ["flags", "Flags", data.flags.length, "flag"],
    ["appeals", "Appeals", data.appeals.length, "appeal"],
    ["blocked", "Blocked", data.blocked.length, "pause"],
    ["recent", "Recent posts", 0, "posts"],
  ];
  return (
    <section className="adm-panel adm-mod" aria-labelledby="adm-mod-title">
      <h2 id="adm-mod-title" className="adm-panel-title">Moderation</h2>
      <div className="adm-subtabs" role="group" aria-label="Moderation lists">
        {tabs.map(([id, label, count, icon]) => (
          <button key={id} type="button" aria-pressed={tab === id} onClick={() => setTab(id)}>
            <Icon name={icon} size={17} />
            {label}
            {count ? <span className="adm-badge">{count}</span> : null}
          </button>
        ))}
      </div>
      {msg ? <p className="adm-msg" role="status">{msg}</p> : null}

      {tab === "pending" ? (
        <div className="adm-list">
          {data.pending.length === 0 ? <p className="adm-empty">Nothing is waiting.</p> : null}
          {data.pending.map((p) => (
            <div className="adm-card adm-item" key={p.id}>
              <h3>{p.username}</h3>
              <p className="adm-meta">{when(p.createdAt)} · may be graphic: {p.sensitive.join(", ")}</p>
              <div className="adm-text">{p.text}</div>
              <div className="adm-row">
                <button type="button" className="adm-btn is-primary" onClick={() => act("approve", { postId: p.id }, "Approved. It now shows, blurred with the warning.")}>Approve (shows blurred)</button>
                <button type="button" className="adm-btn" onClick={() => act("removePost", { postId: p.id }, "Removed.")}>Remove</button>
                <button type="button" className="adm-btn is-danger" onClick={() => act("removePost", { postId: p.id, strike: true }, "Removed, and the writer got a rule break.")}>Remove + rule break</button>
              </div>
            </div>
          ))}
        </div>
      ) : null}

      {tab === "flags" ? (
        <div className="adm-list">
          {data.flags.length === 0 ? <p className="adm-empty">No flags.</p> : null}
          {data.flags.map((f) => (
            <div className="adm-card adm-item" key={f.id}>
              {f.type === "rule" ? (
                <>
                  <h3><span className="adm-pill is-red">Caught by the word check</span>{f.username}</h3>
                  <p className="adm-meta">
                    {when(f.at)} · in a {f.where} · {f.by === "admin" ? "you removed it" : `words: ${(f.words || []).join(", ")}`} ·{" "}
                    {f.result === "permanent" ? "now blocked permanently" : "warned + 24-hour block"}
                  </p>
                  <div className="adm-text">{f.text}</div>
                  <div className="adm-row">
                    <button type="button" className="adm-btn" onClick={() => act("dismissFlag", { flagId: f.id }, "Marked as reviewed.")}>Mark as reviewed</button>
                    <button type="button" className="adm-btn" onClick={() => act("unblock", { userId: f.userId }, `${f.username} can post again.`)}>Undo the block</button>
                  </div>
                </>
              ) : (
                <>
                  <h3><span className="adm-pill">Report</span>{f.replyId ? "Reply" : "Post"} by {f.username}</h3>
                  <p className="adm-meta">{when(f.at)} · reported by {f.reporter} · {f.why || "no reason given"}</p>
                  <div className="adm-text">{f.text}</div>
                  <div className="adm-row">
                    <button type="button" className="adm-btn" onClick={() => act(f.replyId ? "removeReply" : "removePost", { postId: f.postId, replyId: f.replyId, flagId: f.id }, "Removed.")}>Remove it</button>
                    <button type="button" className="adm-btn is-danger" onClick={() => act(f.replyId ? "removeReply" : "removePost", { postId: f.postId, replyId: f.replyId, flagId: f.id, strike: true, reason: `Reported: ${f.why || "broke the rules"}` }, "Removed, and the writer got a rule break.")}>Remove + rule break</button>
                    <button type="button" className="adm-btn" onClick={() => act("dismissFlag", { flagId: f.id }, "Report dismissed.")}>It&rsquo;s fine</button>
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
            <div className="adm-card adm-item" key={a.id}>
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
              <div className="adm-row">
                <button type="button" className="adm-btn is-primary" onClick={() => act("unblock", { userId: a.userId }, `${a.username} can post again. Their next rule break is permanent.`)}>Unblock</button>
                <button type="button" className="adm-btn" onClick={() => act("unblock", { userId: a.userId, clear: true }, `${a.username} can post again with a clean record.`)}>Unblock + clean record</button>
                <button type="button" className="adm-btn is-danger" onClick={() => act("denyAppeal", { appealId: a.id }, "Appeal turned down. They stay blocked.")}>Keep blocked</button>
              </div>
            </div>
          ))}
        </div>
      ) : null}

      {tab === "blocked" ? (
        <div className="adm-list">
          {data.blocked.length === 0 ? <p className="adm-empty">Nobody is blocked.</p> : null}
          {data.blocked.map((u) => (
            <div className="adm-card adm-item" key={u.id}>
              <h3>{u.username}</h3>
              <p className="adm-meta">
                {u.permanent ? "Blocked permanently" : `On a break until ${when(u.until)}`} · {u.strikes.length} rule break{u.strikes.length === 1 ? "" : "s"}
                {u.appealStatus === "open" ? " · has an appeal waiting" : ""}
              </p>
              <div className="adm-row">
                <button type="button" className="adm-btn" onClick={() => act("unblock", { userId: u.id }, `${u.username} can post again.`)}>Unblock</button>
                <button type="button" className="adm-btn" onClick={() => act("unblock", { userId: u.id, clear: true }, `${u.username} can post again with a clean record.`)}>Unblock + clean record</button>
              </div>
            </div>
          ))}
        </div>
      ) : null}

      {tab === "recent" ? (
        <div className="adm-list">
          {data.recent.length === 0 ? <p className="adm-empty">No posts yet.</p> : null}
          {data.recent.map((p) => (
            <div className="adm-card adm-item" key={p.id}>
              <h3>{p.username}</h3>
              <p className="adm-meta">{when(p.createdAt)}{p.sensitive?.length ? ` · blurred (${p.sensitive.join(", ")})` : ""}</p>
              <div className="adm-text">{p.text}</div>
              <div className="adm-row">
                <button type="button" className="adm-btn" onClick={() => act("removePost", { postId: p.id }, "Removed.")}>Remove</button>
                <button type="button" className="adm-btn is-danger" onClick={() => act("removePost", { postId: p.id, strike: true }, "Removed, and the writer got a rule break.")}>Remove + rule break</button>
              </div>
            </div>
          ))}
        </div>
      ) : null}
    </section>
  );
}
