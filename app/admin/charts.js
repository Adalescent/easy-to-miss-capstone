"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Icon from "./icons";
import { fmt, fmtDay, shiftDay } from "./data";

/*
  The dashboard's charts, drawn by hand in SVG and HTML (no chart library).
  Colors are the checked dashboard palette in admin.css (--c1 plum, --c2 gold,
  --c3 teal-blue, --c4 coral); text always uses the text colors.
*/

/* ---------- a percentage ring, like the reference's Attendance tile ---------- */
export function Ring({ label, value, tone = "coral", note }) {
  const r = 38;
  const c = 2 * Math.PI * r;
  const v = value == null ? 0 : Math.max(0, Math.min(100, value));
  return (
    <div className={`adm-ring is-${tone}`}>
      <p className="adm-ring-label">{label}</p>
      <svg viewBox="0 0 100 100" role="img" aria-label={`${label}: ${value == null ? "no data yet" : `${value}%`}${note ? `, ${note}` : ""}`}>
        <circle cx="50" cy="50" r={r} className="adm-ring-track" />
        {value != null && v > 0 ? (
          <circle cx="50" cy="50" r={r} className="adm-ring-arc" strokeDasharray={`${(v / 100) * c} ${c}`} transform="rotate(-90 50 50)" />
        ) : null}
        <text x="50" y="50" className="adm-ring-value" dominantBaseline="central" textAnchor="middle">
          {value == null ? "—" : `${value}%`}
        </text>
      </svg>
      {note ? <p className="adm-ring-note">{note}</p> : null}
    </div>
  );
}

/* ---------- columns over time ---------- */
function niceStep(max) {
  if (max <= 4) return 1;
  const raw = max / 4;
  const p = 10 ** Math.floor(Math.log10(raw));
  const m = raw / p;
  return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * p;
}

function useWidth() {
  const ref = useRef(null);
  const [w, setW] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const ro = new ResizeObserver(([e]) => setW(Math.floor(e.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, w];
}

/**
  points: [{ day, value, counted }] oldest first. "counted" is false for days
  before counting began (drawn as a faint tick, never as a zero bar).
*/
export function ColumnChart({ points, label, unit }) {
  const [boxRef, width] = useWidth();
  const [hover, setHover] = useState(null);
  const [table, setTable] = useState(false);
  const H = 210;
  const left = 34;
  const right = 8;
  const top = 12;
  const bottom = 28;
  const plotW = Math.max(0, width - left - right);
  const plotH = H - top - bottom;
  const max = Math.max(1, ...points.map((p) => p.value));
  const step = niceStep(max);
  const yMax = Math.ceil(max / step) * step;
  const ticks = [];
  for (let v = 0; v <= yMax + 1e-9; v += step) ticks.push(v);
  const slot = points.length ? plotW / points.length : 0;
  const bw = Math.max(2, Math.min(24, slot * 0.62));
  const y = (v) => top + plotH - (v / yMax) * plotH;
  const labelEvery = Math.max(1, Math.ceil(46 / Math.max(slot, 1)));
  const total = points.reduce((a, p) => a + p.value, 0);

  function bar(x, v) {
    const h = Math.max(0, (v / yMax) * plotH);
    if (h < 0.5) return null;
    const r = Math.min(4, h, bw / 2);
    const yb = top + plotH;
    return `M${x},${yb} V${yb - h + r} Q${x},${yb - h} ${x + r},${yb - h} H${x + bw - r} Q${x + bw},${yb - h} ${x + bw},${yb - h + r} V${yb} Z`;
  }

  function pick(clientX) {
    const box = boxRef.current?.getBoundingClientRect();
    if (!box || !slot) return;
    const i = Math.floor((clientX - box.left - left) / slot);
    setHover(i >= 0 && i < points.length ? i : null);
  }

  const hp = hover != null ? points[hover] : null;
  const tipX = hover != null ? left + slot * hover + slot / 2 : 0;

  return (
    <div className="adm-chart">
      <div
        className="adm-chart-box"
        ref={boxRef}
        onPointerMove={(e) => pick(e.clientX)}
        onPointerLeave={() => setHover(null)}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") { e.preventDefault(); setHover((h) => Math.min(points.length - 1, h == null ? points.length - 1 : h + 1)); }
          if (e.key === "ArrowLeft") { e.preventDefault(); setHover((h) => Math.max(0, h == null ? points.length - 1 : h - 1)); }
          if (e.key === "Escape") setHover(null);
        }}
        onBlur={() => setHover(null)}
        tabIndex={0}
        role="img"
        aria-label={`${label}: ${fmt(total)} in all over ${points.length} day${points.length === 1 ? "" : "s"}. Use the left and right arrow keys to read each day, or show the numbers as a table.`}
      >
        {width > 0 ? (
          <svg width={width} height={H} aria-hidden="true">
            {ticks.map((v) => (
              <g key={v}>
                <line x1={left} x2={width - right} y1={y(v)} y2={y(v)} className="adm-grid" />
                <text x={left - 8} y={y(v)} className="adm-axis" textAnchor="end" dominantBaseline="central">{fmt(v)}</text>
              </g>
            ))}
            {points.map((p, i) => {
              const x = left + slot * i + (slot - bw) / 2;
              const d = p.counted ? bar(x, p.value) : null;
              return (
                <g key={p.day} className={hover != null && hover !== i ? "is-dim" : ""}>
                  {d ? <path d={d} className="adm-col" /> : null}
                  {!p.counted ? <line x1={x} x2={x + bw} y1={top + plotH - 1} y2={top + plotH - 1} className="adm-col-off" /> : null}
                  {i % labelEvery === 0 || i === points.length - 1 ? (
                    <text x={left + slot * i + slot / 2} y={H - 8} className="adm-axis" textAnchor="middle">
                      {fmtDay(p.day, points.length > 14 ? { month: "numeric", day: "numeric" } : { month: "short", day: "numeric" })}
                    </text>
                  ) : null}
                </g>
              );
            })}
            {hp ? <line x1={tipX} x2={tipX} y1={top} y2={top + plotH} className="adm-cross" /> : null}
          </svg>
        ) : null}
        {hp ? (
          <div className="adm-tip" style={{ left: Math.min(Math.max(tipX, 70), Math.max(70, width - 70)) }}>
            <strong>{fmtDay(hp.day, { weekday: "short", month: "short", day: "numeric" })}</strong>
            <span>{hp.counted ? `${fmt(hp.value)} ${unit}` : "Not counted yet"}</span>
          </div>
        ) : null}
      </div>
      <button type="button" className="adm-textbtn" onClick={() => setTable((t) => !t)} aria-expanded={table}>
        {table ? "Hide the numbers" : "Show the numbers"}
      </button>
      {table ? (
        <div className="adm-tablewrap">
          <table className="adm-table">
            <thead><tr><th scope="col">Day</th><th scope="col">{label}</th></tr></thead>
            <tbody>
              {[...points].reverse().map((p) => (
                <tr key={p.day}><th scope="row">{fmtDay(p.day, { weekday: "short", month: "short", day: "numeric" })}</th><td>{p.counted ? fmt(p.value) : "—"}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </div>
  );
}

/* ---------- ranked horizontal bars ---------- */
export function BarList({ rows, empty = "Nothing yet.", limit, suffix }) {
  const list = limit ? rows.slice(0, limit) : rows;
  const max = Math.max(1, ...list.map((r) => r[1]));
  if (!list.length || list.every((r) => !r[1])) return <p className="adm-empty">{empty}</p>;
  return (
    <ul className="adm-bars">
      {list.map(([name, v, extra]) => (
        <li key={name}>
          <span className="adm-bars-name">{name}{extra ? <small> {extra}</small> : null}</span>
          <span className="adm-bars-track">
            <span className="adm-bars-fill" style={{ width: v ? `max(4px, ${(v / max) * 100}%)` : 0 }} />
            <span className="adm-bars-val">{fmt(v)}{suffix ? ` ${suffix}` : ""}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

/* ---------- parts of a whole (one stacked bar with a legend) ---------- */
export function SplitBar({ parts, label, empty = "Nothing yet." }) {
  const total = parts.reduce((a, p) => a + p[1], 0);
  if (!total) return <p className="adm-empty">{empty}</p>;
  return (
    <div className="adm-split">
      <div className="adm-split-bar" role="img" aria-label={`${label}: ${parts.map(([n, v]) => `${n} ${v}`).join(", ")}`}>
        {parts.filter((p) => p[1] > 0).map(([name, v], i) => (
          <span key={name} className={`adm-split-seg is-c${parts.findIndex((p) => p[0] === name) + 1}`} style={{ flexGrow: v }} title={`${name}: ${fmt(v)}`} data-i={i} />
        ))}
      </div>
      <ul className="adm-legend">
        {parts.map(([name, v], i) => (
          <li key={name}>
            <span className={`adm-swatch is-c${i + 1}`} aria-hidden="true" />
            {name} <strong>{fmt(v)}</strong> <span className="adm-muted">({Math.round((v / total) * 100)}%)</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ---------- the visits calendar (a month, shaded by visits) ---------- */
const WEEK = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function VisitCalendar({ stats, selected, onSelect }) {
  const [month, setMonth] = useState(selected.slice(0, 7));
  useEffect(() => setMonth(selected.slice(0, 7)), [selected]);
  const first = `${month}-01`;
  const startDow = new Date(`${first}T12:00:00Z`).getUTCDay();
  const cells = useMemo(() => {
    const out = [];
    for (let i = 0; i < 42; i++) out.push(shiftDay(first, i - startDow));
    // drop a last row that is entirely next month
    while (out.length > 35 && out.slice(-7).every((d) => d.slice(0, 7) !== month)) out.splice(-7);
    return out;
  }, [first, startDow, month]);
  const values = cells.map((d) => stats.days[d]?.visits || 0);
  const max = Math.max(1, ...values);
  const level = (v) => (v <= 0 ? 0 : Math.min(4, Math.ceil((v / max) * 4)));
  const firstMonth = stats.start.day.slice(0, 7);
  const lastMonth = stats.today.slice(0, 7);
  const move = (dir) => {
    const d = new Date(`${first}T12:00:00Z`);
    d.setUTCMonth(d.getUTCMonth() + dir);
    setMonth(d.toISOString().slice(0, 7));
  };
  const days = useRef([]);

  function onKey(e, i) {
    const jump = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 7, ArrowUp: -7 }[e.key];
    if (!jump) return;
    e.preventDefault();
    const target = shiftDay(cells[i], jump);
    if (target < stats.start.day || target > stats.today) return;
    onSelect(target);
    requestAnimationFrame(() => document.getElementById(`adm-day-${target}`)?.focus());
  }

  return (
    <div className="adm-cal">
      <div className="adm-cal-head">
        <button type="button" className="adm-iconbtn" onClick={() => move(-1)} disabled={month <= firstMonth} aria-label="Previous month"><Icon name="left" size={18} /></button>
        <p className="adm-cal-month" aria-live="polite">{fmtDay(first, { month: "long", year: "numeric" })}</p>
        <button type="button" className="adm-iconbtn" onClick={() => move(1)} disabled={month >= lastMonth} aria-label="Next month"><Icon name="right" size={18} /></button>
      </div>
      <div className="adm-cal-grid" role="group" aria-label="Visits per day">
        {WEEK.map((w) => <span key={w} className="adm-cal-dow" aria-hidden="true">{w}</span>)}
        {cells.map((d, i) => {
          const inMonth = d.slice(0, 7) === month;
          const counted = d >= stats.start.day && d <= stats.today;
          const v = values[i];
          return (
            <button
              key={d}
              id={`adm-day-${d}`}
              ref={(el) => { days.current[i] = el; }}
              type="button"
              className={`adm-cal-day lv-${counted ? level(v) : "x"} ${inMonth ? "" : "is-out"} ${d === selected ? "is-on" : ""} ${d === stats.today ? "is-today" : ""}`}
              disabled={!counted}
              tabIndex={d === selected ? 0 : -1}
              aria-pressed={d === selected}
              aria-label={`${fmtDay(d, { weekday: "long", month: "long", day: "numeric" })}: ${counted ? `${fmt(v)} visit${v === 1 ? "" : "s"}` : "not counted"}`}
              onClick={() => onSelect(d)}
              onKeyDown={(e) => onKey(e, i)}
            >
              {Number(d.slice(8))}
            </button>
          );
        })}
      </div>
      <p className="adm-cal-key" aria-hidden="true">
        Fewer
        {[0, 1, 2, 3, 4].map((l) => <span key={l} className={`adm-cal-swatch lv-${l}`} />)}
        More visits
      </p>
    </div>
  );
}
