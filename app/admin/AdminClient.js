"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Icon from "./icons";
import Moderation from "./Moderation";
import Donations from "./Donations";
import { Ring, ColumnChart, BarList, SplitBar, VisitCalendar } from "./charts";
import { RANGES, daysFor, dayRange, shiftDay, sum, summarize, fmt, fmtDay, toCsv } from "./data";
import { THEME_NAMES, ITEM_NAMES, REACTION_LABELS, dayKey } from "../lib/stats/events";
import { STICKERS } from "../stickers/art";
import { Emoji } from "../experiences/Emoji";
import { NOCOUNT_KEY, markOwner } from "../stats/track";

// Vercel's own analytics page for this project (page views and visitors).
const VERCEL_ANALYTICS = "https://vercel.com/nykaylabm-8626/easy-to-miss-capstone/analytics";

/*
  The site owner's dashboard (only reachable at /admin with the admin password).
  Overview, Visitors, Games & stars, Survey, Experiences (with moderation) and Donations.
  Every number is an anonymous daily total; see app/lib/stats/events.js.
*/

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

const VIEWS = [
  ["overview", "Overview", "overview"],
  ["visitors", "Visitors", "visitors"],
  ["games", "Games & stars", "games"],
  ["survey", "Survey", "survey"],
  ["experiences", "Experiences", "posts"],
  ["donations", "Donations", "heart"],
];
const VIEW_IDS = VIEWS.map((v) => v[0]);

/* ---------------- signed out ---------------- */

function Frame({ children }) {
  return (
    <div id="etm-admin" data-fun-silent="" className="adm-solo">
      <div className="adm-solo-card">
        <p className="adm-brand">Easy to <span>Miss</span></p>
        {children}
      </div>
    </div>
  );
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
    <form onSubmit={submit} className="adm-login">
      <h1>Site owner</h1>
      <p className="adm-muted">Sign in to see the site&rsquo;s numbers and review posts, flags and appeals.</p>
      <label htmlFor="adm-pw">Admin password</label>
      <input id="adm-pw" type="password" value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="current-password" />
      {error ? <p className="adm-error" role="alert">{error}</p> : null}
      <button className="adm-btn is-primary" type="submit" disabled={busy || !pw}>Sign in</button>
    </form>
  );
}

export default function AdminClient() {
  const [data, setData] = useState(null);
  const load = useCallback(async () => {
    const r = await fetch("/api/admin", { cache: "no-store" });
    const d = await r.json().catch(() => ({ error: "Couldn't load." }));
    // While signed in, this browser isn't counted by the site or by Vercel.
    if (d.setup) markOwner(Boolean(d.signedIn));
    setData(d);
  }, []);
  useEffect(() => { load(); }, [load]);

  if (!data) return <Frame><p role="status" className="adm-muted">Loading…</p></Frame>;
  if (data.error && !data.setup) return <Frame><p role="alert">{data.error} Try refreshing the page.</p></Frame>;
  if (!data.setup?.database || !data.setup?.password) {
    return (
      <Frame>
        <h1>Almost ready</h1>
        <p>{data.setup?.database ? "✓" : "✗"} Database connected (Upstash Redis in Vercel → Storage)</p>
        <p>{data.setup?.password ? "✓" : "✗"} ADMIN_PASSWORD set in Vercel → Settings → Environment Variables (8 characters or more), then redeploy</p>
      </Frame>
    );
  }
  if (!data.signedIn) return <Frame><Login onDone={load} /></Frame>;
  if (!data.stats) {
    const today = dayKey();
    return <Dashboard data={{ ...data, stats: { start: { day: today }, today, days: {} }, statsMissing: true }} reload={load} />;
  }
  return <Dashboard data={data} reload={load} />;
}

/* ---------------- signed in ---------------- */

function useView() {
  const [view, setView] = useState("overview");
  useEffect(() => {
    const read = () => {
      const h = window.location.hash.slice(1);
      setView(VIEW_IDS.includes(h) ? h : "overview");
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);
  const go = useCallback((v) => {
    setView(v);
    window.history.replaceState(null, "", v === "overview" ? window.location.pathname : `#${v}`);
    document.getElementById("adm-main")?.focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
  }, []);
  return [view, go];
}

function Panel({ title, id, className = "", action, children }) {
  return (
    <section className={`adm-panel ${className}`} aria-labelledby={id}>
      <div className="adm-panel-head">
        <h2 id={id} className="adm-panel-title">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

function Segmented({ label, options, value, onChange, small }) {
  return (
    <div className={`adm-seg ${small ? "is-small" : ""}`} role="group" aria-label={label}>
      {options.map(([id, text]) => (
        <button key={id} type="button" aria-pressed={value === id} onClick={() => onChange(id)}>{text}</button>
      ))}
    </div>
  );
}

function Stat({ label, value, note }) {
  return (
    <div className="adm-stat">
      <p className="adm-stat-label">{label}</p>
      <p className="adm-stat-value">{fmt(value)}</p>
      {note ? <p className="adm-stat-note">{note}</p> : null}
    </div>
  );
}

function OverTime({ stats, days, idBase }) {
  const [metric, setMetric] = useState("pv");
  const metrics = [["pv", "Page views", "page views"], ["uv", "Visitors", "visitors"], ["visits", "Visits", "visits"], ["stars", "Stars", "stars"]];
  const [, name, unit] = metrics.find((m) => m[0] === metric);
  const points = days.map((d) => ({ day: d, value: stats.days[d]?.[metric] || 0, counted: d >= stats.start.day }));
  return (
    <Panel
      title={`${name} per day`}
      id={`${idBase}-time`}
      className="adm-time"
      action={<Segmented small label="What to show" value={metric} onChange={setMetric} options={metrics} />}
    >
      <ColumnChart points={points} label={`${name} per day`} unit={unit} />
    </Panel>
  );
}

function Dashboard({ data, reload }) {
  const { stats } = data;
  const [view, go] = useView();
  const [range, setRange] = useState("7");
  const [day, setDay] = useState(stats.today);
  const [modTab, setModTab] = useState("pending");
  const [msg, setMsg] = useState("");
  const [menu, setMenu] = useState(false);
  const [nocount, setNocount] = useState(false);
  const [busy, setBusy] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    try { setNocount(window.localStorage.getItem(NOCOUNT_KEY) === "1"); } catch { /* private browsing */ }
  }, []);
  useEffect(() => {
    if (!menu) return undefined;
    const close = (e) => {
      if (e.type === "keydown" && e.key !== "Escape") return;
      if (e.type === "pointerdown" && menuRef.current?.contains(e.target)) return;
      setMenu(false);
      if (e.type === "keydown") menuRef.current?.querySelector("button")?.focus();
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
    return () => { document.removeEventListener("pointerdown", close); document.removeEventListener("keydown", close); };
  }, [menu]);

  const days = useMemo(() => daysFor(range, stats), [range, stats]);
  const s = useMemo(() => summarize(sum(stats, days)), [stats, days]);
  const all = useMemo(() => summarize(sum(stats, dayRange(stats.start.day, stats.today))), [stats]);
  // the chart always shows at least a week
  const chartDays = days.length < 7 ? dayRange(shiftDay(stats.today, -6), stats.today) : days;
  const waiting = data.pending.length + data.flags.length + data.appeals.length;
  const rangeName = RANGES.find((r) => r[0] === range)[1].toLowerCase();
  const since = fmtDay(stats.start.day, { month: "long", day: "numeric", year: "numeric" });

  async function refresh() {
    setBusy(true);
    await reload();
    setBusy(false);
  }
  async function act(op, args, done) {
    setMsg("");
    try {
      await call(op, args);
      setMsg(done);
      await reload();
    } catch (err) {
      setMsg(err.message);
    }
  }
  function download() {
    const blob = new Blob([toCsv(stats)], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `easy-to-miss-numbers-${stats.today}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }
  function toggleCount() {
    const next = !nocount;
    try {
      if (next) window.localStorage.setItem(NOCOUNT_KEY, "1");
      else window.localStorage.removeItem(NOCOUNT_KEY);
    } catch { /* private browsing */ }
    setNocount(next);
  }
  const openMod = (tab) => { setModTab(tab); setMsg(""); go("experiences"); };

  const viewTitle = VIEWS.find((v) => v[0] === view)[1];

  return (
    <div id="etm-admin" data-fun-silent="" className="adm-app">
      <div className="adm-shell">
        <aside className="adm-side">
          <p className="adm-brand">Easy to <span>Miss</span></p>
          <div className="adm-me">
            <span className="adm-avatar" aria-hidden="true">N</span>
            <p><strong>Nykayla Boyer Moore</strong><span>Site owner</span></p>
          </div>
          <nav className="adm-nav" aria-label="Dashboard sections">
            {VIEWS.map(([id, label, icon]) => (
              <button key={id} type="button" aria-current={view === id ? "page" : undefined} onClick={() => go(id)}>
                <Icon name={icon} />
                <span>{label}</span>
                {id === "experiences" && waiting ? <span className="adm-badge" aria-label={`${waiting} waiting`}>{waiting}</span> : null}
              </button>
            ))}
          </nav>
          <div className="adm-side-foot">
            <a href="/" className="adm-sidelink"><Icon name="site" /> View the site</a>
            <button type="button" className="adm-sidelink" onClick={async () => { await call("logout"); markOwner(false); reload(); }}><Icon name="logout" /> Sign out</button>
          </div>
        </aside>

        <div className="adm-body">
          <header className="adm-top">
            <div className="adm-hello">
              <h1>Hello, Nykayla!</h1>
              <p className="adm-muted">{view === "overview" ? "Here’s how Easy to Miss is doing" : viewTitle}. Counting since {since}.</p>
            </div>
            <div className="adm-tools">
              <Segmented label="Time range" value={range} onChange={setRange} options={RANGES} />
              <button type="button" className="adm-iconbtn adm-bell" onClick={() => openMod(data.pending.length ? "pending" : data.flags.length ? "flags" : data.appeals.length ? "appeals" : "pending")} aria-label={waiting ? `${waiting} thing${waiting === 1 ? "" : "s"} waiting for you` : "Nothing is waiting for you"}>
                <Icon name="bell" />
                {waiting ? <span className="adm-dot" aria-hidden="true">{waiting}</span> : null}
              </button>
              <div className="adm-menu" ref={menuRef}>
                <button type="button" className="adm-iconbtn" aria-expanded={menu} aria-label="More" onClick={() => setMenu((m) => !m)}>
                  <Icon name="dots" />
                </button>
                {menu ? (
                  <div className="adm-menu-list">
                    <button type="button" onClick={() => { setMenu(false); refresh(); }}><Icon name="refresh" size={18} /> Refresh the numbers</button>
                    <button type="button" onClick={() => { setMenu(false); download(); }}><Icon name="download" size={18} /> Download every day (spreadsheet)</button>
                    <button type="button" role="switch" aria-checked={nocount} onClick={toggleCount}>
                      <Icon name="eye" size={18} /> Don&rsquo;t count this device
                      <span className="adm-switch" aria-hidden="true" />
                    </button>
                    <a href={VERCEL_ANALYTICS} target="_blank" rel="noreferrer"><Icon name="visitors" size={18} /> Open Vercel Analytics</a>
                    <a href="/"><Icon name="site" size={18} /> View the site</a>
                    <button type="button" onClick={async () => { await call("logout"); markOwner(false); reload(); }}><Icon name="logout" size={18} /> Sign out</button>
                  </div>
                ) : null}
              </div>
            </div>
          </header>
          {busy ? <p className="adm-sr" role="status">Refreshing…</p> : null}
          {data.statsMissing ? (
            <p className="adm-msg" role="alert">The numbers couldn&rsquo;t be loaded just now, so they show as zero. Moderation still works. Try &ldquo;Refresh the numbers&rdquo; in the ⋮ menu in a minute.</p>
          ) : null}

          <div id="adm-main" tabIndex={-1} className={`adm-main is-${view}`} role="region" aria-label={viewTitle}>
            {view === "overview" ? (
              <div className="adm-ov">
                <Panel title="At a glance" id="ov-glance" className="adm-glance" action={<span className="adm-chip">{RANGES.find((r) => r[0] === range)[1]}</span>}>
                  <ul className="adm-rows">
                    <GlanceRow icon="visitors" label="Visitors" note={`${fmt(s.visits)} visits, ${fmt(s.fresh)} new`} value={s.visitors} onGo={() => go("visitors")} goLabel="Open Visitors" />
                    <GlanceRow icon="eye" label="Page views" note={s.funShare == null ? "No pages opened yet" : `${s.funShare}% in fun mode`} value={s.pv} onGo={() => go("visitors")} goLabel="Open Visitors" />
                    <GlanceRow icon="star" label="Stars earned" note="By everyone, all together" value={s.stars} onGo={() => go("games")} goLabel="Open Games & stars" />
                    <GlanceRow icon="survey" label="Check-ins finished" note={`${fmt(s.svStart)} started`} value={s.svDone} onGo={() => go("survey")} goLabel="Open Survey" />
                    <GlanceRow icon="posts" label="Posts shared" note={`${fmt(s.replies)} replies, ${fmt(s.reacts)} reactions`} value={s.posts} onGo={() => go("experiences")} goLabel="Open Experiences" />
                  </ul>
                </Panel>

                <Panel title="Waiting for you" id="ov-waiting" className="adm-waiting">
                  <ul className="adm-rows">
                    <WaitRow icon="hourglass" label="Posts to approve" note="May be graphic" value={data.pending.length} onGo={() => openMod("pending")} />
                    <WaitRow icon="flag" label="Flags" note="Rule breaks and reports" value={data.flags.length} onGo={() => openMod("flags")} />
                    <WaitRow icon="appeal" label="Appeals" note="People asking to be unblocked" value={data.appeals.length} onGo={() => openMod("appeals")} />
                  </ul>
                  <p className="adm-muted adm-small">{waiting ? "Tap a row to review it." : "All caught up."} {fmt(data.showing)} post{data.showing === 1 ? " is" : "s are"} showing on the page now.</p>
                </Panel>

                <Panel title="Visits calendar" id="ov-cal" className="adm-calpanel">
                  <div className="adm-calwrap">
                    <VisitCalendar stats={stats} selected={day} onSelect={setDay} />
                    <DayDetail stats={stats} day={day} />
                  </div>
                </Panel>

                <OverTime stats={stats} days={chartDays} idBase="ov" />

                <aside className="adm-rings" aria-label={`Rates for ${rangeName}`}>
                  <Ring label="Fun mode" value={s.funShare} tone="coral" note="of page views" />
                  <Ring label="Check-ins finished" value={s.svShare} tone="teal" note="of those started" />
                  <Ring label="Right answers" value={s.rightShare} tone="gold" note="in the games" />
                  <button type="button" className="adm-seemore" onClick={download}>Download every day <Icon name="download" size={18} /></button>
                </aside>
              </div>
            ) : null}

            {view === "visitors" ? (
              <div className="adm-grid2">
                <div className="adm-stats adm-span2">
                  <Stat label="Visitors" value={s.visitors} note="each device once a day, like Vercel" />
                  <Stat label="Page views" value={s.pv} note={`in ${rangeName}`} />
                  <Stat label="Visits" value={s.visits} note={s.visits ? `${(s.pv / s.visits).toFixed(1)} pages per visit` : "a new visit after 30 minutes away"} />
                  <Stat label="New visitors" value={s.fresh} note="first time on that device" />
                  <Stat label="Fun mode turned on" value={s.funOn} note="times" />
                </div>
                <Panel title="Vercel Analytics" id="vi-vercel" className="adm-span2 adm-note" action={<a className="adm-btn" href={VERCEL_ANALYTICS} target="_blank" rel="noreferrer">Open Vercel Analytics</a>}>
                  <p>
                    Vercel counts the same <strong>page views</strong> and <strong>visitors</strong> as this page, and leaves out the same people
                    (the admin pages, browsers that ask not to be tracked, devices you switched off, and you while signed in).
                  </p>
                  <p className="adm-muted">
                    Small differences are normal: some ad blockers block Vercel&rsquo;s counter, Vercel&rsquo;s days can start at a different hour,
                    and the free plan keeps one month of data there. Games, stars, the survey and Experiences are only counted here
                    (Vercel&rsquo;s free plan doesn&rsquo;t count those).
                  </p>
                </Panel>
                <div className="adm-span2"><OverTime stats={stats} days={chartDays} idBase="vi" /></div>
                <Panel title="Pages people opened" id="vi-pages">
                  <BarList rows={[...s.pages].sort((a, b) => b[1] - a[1]).filter((r) => r[1] || r[0] !== "Other addresses")} empty="No page views yet in this range." suffix="views" />
                </Panel>
                <div className="adm-stack">
                  <Panel title="Devices" id="vi-dev">
                    <SplitBar label="Visits by device" parts={s.devices} empty="No visits yet in this range." />
                  </Panel>
                  <Panel title="New and returning" id="vi-new">
                    <SplitBar label="New and returning visits" parts={[["New", s.fresh], ["Returning", s.returning]]} empty="No visits yet in this range." />
                  </Panel>
                  <Panel title="Normal site and fun mode" id="vi-mode">
                    <SplitBar label="Page views by mode" parts={[["Normal site", s.pv - s.pvFun], ["Fun mode", s.pvFun]]} empty="No page views yet in this range." />
                  </Panel>
                  <Panel title="Links tapped" id="vi-links">
                    <BarList rows={[["Help lines (988 and others)", s.help], ["Google Form", s.form], ["Other websites (sources)", s.out]]} empty="No links tapped yet in this range." suffix="taps" />
                  </Panel>
                </div>
              </div>
            ) : null}

            {view === "games" ? (
              <div className="adm-grid2">
                <section className="adm-hero adm-span2" aria-labelledby="ga-hero">
                  <span className="adm-hero-icon" aria-hidden="true"><Icon name="star" size={34} /></span>
                  <div>
                    <h2 id="ga-hero">Stars earned by everyone</h2>
                    <p className="adm-hero-value">{fmt(all.stars)}</p>
                    <p>
                      All time, counted since {since}. {fmt(s.stars)} in {rangeName}, {fmt(all.spent)} spent in the Trade Market.
                    </p>
                  </div>
                </section>
                <Panel title="The games" id="ga-games" className="adm-span2">
                  <div className="adm-tablewrap">
                    <table className="adm-table is-wide">
                      <thead>
                        <tr><th scope="col">Game</th><th scope="col">Opened</th><th scope="col">Rounds started</th><th scope="col">Right</th><th scope="col">Missed</th><th scope="col">Finished</th></tr>
                      </thead>
                      <tbody>
                        {s.games.map((g) => (
                          <tr key={g.id}>
                            <th scope="row">{g.name}</th>
                            <td>{fmt(g.open)}</td>
                            {g.id === "chill" ? (
                              <td colSpan={4} className="adm-left">{fmt(g.pop)} bubbles popped, {fmt(g.breath)} breathing sessions finished</td>
                            ) : (
                              <>
                                <td>{fmt(g.play)}</td><td>{fmt(g.right)}</td><td>{fmt(g.wrong)}</td><td>{fmt(g.done)}</td>
                              </>
                            )}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <p className="adm-muted adm-small">Memory Match counts each pair found as right and each two cards that didn&rsquo;t match as missed.</p>
                </Panel>
                <Panel title="Trade Market" id="ga-market">
                  <div className="adm-stats is-tight">
                    <Stat label="Trades" value={s.buys.reduce((a, b) => a + b[1], 0)} />
                    <Stat label="Stars spent" value={s.spent} />
                  </div>
                  <BarList rows={s.buys.map(([id, v]) => [ITEM_NAMES[id] || id, v])} empty="No trades yet in this range." suffix="unlocked" />
                </Panel>
                <Panel title="Themes picked" id="ga-themes">
                  <BarList rows={s.themes.map(([id, v]) => [THEME_NAMES[id] || id, v])} empty="No themes picked yet in this range." suffix="picks" />
                </Panel>
                <Panel title="Stickers tapped" id="ga-stickers">
                  <p className="adm-big">{fmt(s.stickers)} <span>taps</span></p>
                  <BarList rows={s.stickerList.map(([id, v]) => [STICKERS[id]?.label || id, v])} limit={6} empty="No sticker taps yet in this range." />
                </Panel>
                <Panel title="Fun extras" id="ga-extras">
                  <div className="adm-stats is-tight">
                    <Stat label="Fun mode turned on" value={s.funOn} />
                    <Stat label="Songs played" value={s.tunes} note="Sprinkle Profile player" />
                  </div>
                </Panel>
              </div>
            ) : null}

            {view === "donations" ? (
              <Donations Panel={Panel} Stat={Stat} s={s} days={days} rangeName={rangeName} />
            ) : null}

            {view === "survey" ? (
              <div className="adm-grid2">
                <div className="adm-stats adm-span2">
                  <Stat label="Check-ins started" value={s.svStart} note={`in ${rangeName}`} />
                  <Stat label="Check-ins finished" value={s.svDone} note={s.svShare == null ? null : `${s.svShare}% of those started`} />
                  <Stat label="Google Form opened" value={s.form} note="from the Survey page" />
                </div>
                <Panel title="Check-ins started per day" id="su-time" className="adm-span2">
                  <ColumnChart
                    points={chartDays.map((d) => ({ day: d, value: stats.days[d]?.["sv:start"] || 0, counted: d >= stats.start.day }))}
                    label="Check-ins started per day"
                    unit="started"
                  />
                </Panel>
                <Panel title="What isn't here" id="su-private" className="adm-span2 adm-note">
                  <p>
                    The habit check-in&rsquo;s answers never leave the visitor&rsquo;s device, so they can&rsquo;t show up here.
                    Only &ldquo;started&rdquo; and &ldquo;finished&rdquo; are counted.
                  </p>
                  <p>
                    Answers to your Google Form (&ldquo;Psychology capstone questions&rdquo;) are in Google Forms, on the form&rsquo;s{" "}
                    <strong>Responses</strong> tab.{" "}
                    <a href="https://docs.google.com/forms/u/0/" target="_blank" rel="noreferrer">Open Google Forms</a>
                  </p>
                </Panel>
              </div>
            ) : null}

            {view === "experiences" ? (
              <div className="adm-grid2">
                <div className="adm-stats adm-span2">
                  <Stat label="Posts shared" value={s.posts} note={`${fmt(data.showing)} showing now`} />
                  <Stat label="Held for review" value={s.pending} note={`${fmt(data.pending.length)} waiting now`} />
                  <Stat label="Replies" value={s.replies} />
                  <Stat label="Emoji reactions" value={s.reacts} />
                  <Stat label="New usernames" value={s.joins} />
                  <Stat label="Reports" value={s.reports} />
                  <Stat label="Rule breaks" value={s.breaks} note="caught or by you" />
                  <Stat label="Appeals" value={s.appeals} />
                </div>
                <Panel title="Favorite reactions" id="ex-react" className="adm-span2">
                  {s.reactList.length ? (
                    <ul className="adm-reacts">
                      {s.reactList.map(([id, v]) => (
                        <li key={id}><Emoji id={id} /><span>{REACTION_LABELS[id] || id}</span><strong>{fmt(v)}</strong></li>
                      ))}
                    </ul>
                  ) : <p className="adm-empty">No reactions yet in this range.</p>}
                </Panel>
                <div className="adm-span2">
                  <Moderation data={data} act={act} msg={msg} tab={modTab} setTab={(t) => { setModTab(t); setMsg(""); }} />
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>

      <nav className="adm-tabbar" aria-label="Dashboard sections">
        {VIEWS.map(([id, label, icon]) => (
          <button key={id} type="button" aria-current={view === id ? "page" : undefined} onClick={() => go(id)}>
            <Icon name={icon} />
            <span>{id === "games" ? "Games" : id === "experiences" ? "Posts" : id === "donations" ? "Give" : label}</span>
            {id === "experiences" && waiting ? <span className="adm-dot" aria-label={`${waiting} waiting`}>{waiting}</span> : null}
          </button>
        ))}
      </nav>
    </div>
  );
}

function GlanceRow({ icon, label, note, value, onGo, goLabel }) {
  return (
    <li className="adm-rowitem">
      <span className="adm-rowicon" aria-hidden="true"><Icon name={icon} /></span>
      <span className="adm-rowtext"><strong>{label}</strong><span>{note}</span></span>
      <span className="adm-rowvalue">{fmt(value)}</span>
      <button type="button" className="adm-go" onClick={onGo} aria-label={`${goLabel} (${label})`}><Icon name="right" size={16} /></button>
    </li>
  );
}

function WaitRow({ icon, label, note, value, onGo }) {
  return (
    <li className={`adm-rowitem ${value ? "is-hot" : ""}`}>
      <span className="adm-rowicon" aria-hidden="true"><Icon name={icon} /></span>
      <span className="adm-rowtext"><strong>{label}</strong><span>{note}</span></span>
      <span className="adm-rowvalue">{fmt(value)}</span>
      <button type="button" className="adm-go" onClick={onGo} aria-label={`Review ${label.toLowerCase()}`}><Icon name="right" size={16} /></button>
    </li>
  );
}

function DayDetail({ stats, day }) {
  const d = summarize(stats.days[day] || {});
  const rows = [
    ["visitors", "Visitors", `${fmt(d.visitors)} visitor${d.visitors === 1 ? "" : "s"}, ${fmt(d.pv)} page view${d.pv === 1 ? "" : "s"}`],
    ["games", "Games", `${fmt(d.stars)} star${d.stars === 1 ? "" : "s"}, ${fmt(d.gamesFinished)} game${d.gamesFinished === 1 ? "" : "s"} finished`],
    ["survey", "Survey", `${fmt(d.svStart)} started, ${fmt(d.svDone)} finished`],
    ["posts", "Experiences", `${fmt(d.posts)} post${d.posts === 1 ? "" : "s"}, ${fmt(d.replies + d.reacts)} replies and reactions`],
  ];
  return (
    <div className="adm-daydetail" aria-live="polite">
      <p className="adm-dayname">
        <span className="adm-daynum">{Number(day.slice(8))}</span>
        {fmtDay(day, { weekday: "long", month: "long", day: "numeric" })}
      </p>
      <ul>
        {rows.map(([icon, label, text]) => (
          <li key={label}>
            <span className="adm-rowicon is-small" aria-hidden="true"><Icon name={icon} size={17} /></span>
            <span><strong>{label}</strong><span>{text}</span></span>
          </li>
        ))}
      </ul>
    </div>
  );
}
