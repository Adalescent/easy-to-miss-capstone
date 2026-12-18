"use client";

import { useFun } from "./FunProvider";

/*
  The picture band under the menu for the three autumn themes.

  It only shows while fun mode is on with an autumn theme. Its space is
  reserved by fun.css before the page is painted, so the page never jumps.
  The art is drawn wide (1600 x 200) and cropped from the sides on narrow
  screens, so the most important things sit in the middle (about x 480 to 1120).

  Moving parts (falling leaves, candle flames, steam, twinkling lights) only
  move in "Lively". In "Calm", and for anyone whose device asks for less
  motion, the picture stays still.
*/

// Small, repeatable random numbers so the picture is the same on every visit.
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const LEAF_COLORS = ["#E8620F", "#F59E0B", "#C2410C", "#FBBF24", "#B91C1C"];

function LeafDefs({ p }) {
  return (
    <>
      <g id={`${p}-maple`}>
        <path d="M0 -12 L2.6 -6.2 L7.6 -8.4 L6.2 -2.6 L11.6 -0.8 L6.4 2.6 L7.8 7.4 L2.2 5.2 L0.8 12 L-0.8 12 L-2.2 5.2 L-7.8 7.4 L-6.4 2.6 L-11.6 -0.8 L-6.2 -2.6 L-7.6 -8.4 L-2.6 -6.2 Z" />
        <path d="M0 -8 V10 M0 2 L5 -2 M0 2 L-5 -2" fill="none" stroke="#5A1E04" strokeOpacity="0.35" strokeWidth="1" />
      </g>
      <g id={`${p}-oval`}>
        <path d="M0 -12 C6.5 -7 7.5 3 0 12 C-7.5 3 -6.5 -7 0 -12 Z" />
        <path d="M0 -9 V11" fill="none" stroke="#5A1E04" strokeOpacity="0.35" strokeWidth="1" />
      </g>
    </>
  );
}

// One falling leaf. In Calm it simply hangs in the air where it is placed.
function Leaf({ p, x, y, s = 1, kind = "maple", color, dur = 10, delay = 0 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g className="scene-leaf" style={{ "--dur": `${dur}s`, "--delay": `${delay}s` }}>
        <use href={`#${p}-${kind}`} fill={color} />
      </g>
    </g>
  );
}

function leaves(p, list) {
  return list.map(([x, y, s, i, dur, delay]) => (
    <Leaf key={`${x}-${y}`} p={p} x={x} y={y} s={s} kind={i % 2 ? "oval" : "maple"} color={LEAF_COLORS[i % LEAF_COLORS.length]} dur={dur} delay={delay} />
  ));
}

function Mushroom({ x, y, s = 1, cap = "#D9480F" }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-3 0 C-4 -6 -3 -10 -2 -12 H2 C3 -10 4 -6 3 0 Z" fill="#FFF3DD" />
      <path d="M-11 -11 C-10 -20 10 -20 11 -11 Z" fill={cap} />
      <circle cx="-4" cy="-15" r="1.6" fill="#FFF3DD" />
      <circle cx="3" cy="-16" r="1.3" fill="#FFF3DD" />
      <circle cx="6.5" cy="-12.8" r="1" fill="#FFF3DD" />
    </g>
  );
}

function Pumpkin({ x, y, s = 1, body = "#EA700F", shade = "#C4520A", hi = "#F7A23E", stem = "#5C3A16", leaf = true }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="-14" cy="-17" rx="14" ry="17" fill={shade} />
      <ellipse cx="14" cy="-17" rx="14" ry="17" fill={shade} />
      <ellipse cx="-7" cy="-18" rx="13" ry="18" fill={body} />
      <ellipse cx="7" cy="-18" rx="13" ry="18" fill={body} />
      <ellipse cx="0" cy="-18.5" rx="8" ry="18" fill={hi} />
      <ellipse cx="-4" cy="-26" rx="3" ry="6" fill="#FFFFFF" opacity="0.18" />
      <path d="M-2 -35 C-3 -41 0 -45 4 -46 L5.5 -43 C2.5 -42 2.4 -39 2.4 -35 Z" fill={stem} />
      {leaf ? <path d="M3 -40 C10 -47 19 -43 17 -36 C13 -39 8 -38 3 -40 Z" fill="#7A8A2E" /> : null}
    </g>
  );
}

/* ------------------------------------------------------------------ */
/* 1. Leafy woods: a sunlit forest full of orange and yellow leaves     */
/* ------------------------------------------------------------------ */
function Woods() {
  const p = "aw";
  const r = rng(7);
  const canopy = [];
  for (let x = -20; x <= 1620; x += 34) {
    const clearing = x > 700 && x < 900; // let the sun through in the middle
    const count = clearing ? 1 : 3;
    for (let k = 0; k < count; k++) {
      canopy.push({
        cx: x + r() * 30,
        cy: (clearing ? -18 : -4) + r() * 30 + k * 6,
        rr: (clearing ? 16 : 22) + r() * 18,
        fill: ["#F59E0B", "#EA6A12", "#FBBF24", "#D9480F", "#F7B23B", "#C2410C"][Math.floor(r() * 6)],
        o: 0.78 + r() * 0.22,
      });
    }
  }
  const trunks = [
    [150, 26], [350, 30], [575, 20], [1025, 22], [1240, 30], [1450, 26],
  ];
  return (
    <svg viewBox="0 0 1600 200" preserveAspectRatio="xMidYMid slice" focusable="false">
      <defs>
        <linearGradient id="aw-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFF0BE" />
          <stop offset="0.6" stopColor="#FFD278" />
          <stop offset="1" stopColor="#F6A23A" />
        </linearGradient>
        <radialGradient id="aw-sun" cx="800" cy="6" r="430" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#FFFDF0" stopOpacity="0.95" />
          <stop offset="0.4" stopColor="#FFF1B8" stopOpacity="0.45" />
          <stop offset="1" stopColor="#FFE08A" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="aw-ray" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.75" />
          <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="aw-trunk" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#4E270C" />
          <stop offset="0.45" stopColor="#7A4419" />
          <stop offset="1" stopColor="#3F1F09" />
        </linearGradient>
        <linearGradient id="aw-ground" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#EE8A2A" />
          <stop offset="1" stopColor="#B4430B" />
        </linearGradient>
        <LeafDefs p={p} />
      </defs>

      <rect width="1600" height="200" fill="url(#aw-sky)" />
      <rect width="1600" height="200" fill="url(#aw-sun)" />

      {/* far, hazy trees */}
      <g fill="#D8913F" opacity="0.42">
        {[70, 230, 410, 505, 650, 740, 870, 965, 1090, 1190, 1360, 1520].map((x, i) => (
          <rect key={x} x={x} y="0" width={6 + (i % 3) * 3} height="168" rx="3" />
        ))}
      </g>

      {/* sunbeams through the clearing */}
      <g className="scene-ray">
        <path d="M762 0 H796 L690 200 H612 Z" fill="url(#aw-ray)" opacity="0.5" />
        <path d="M812 0 H838 L858 200 H786 Z" fill="url(#aw-ray)" opacity="0.6" />
        <path d="M852 0 H872 L996 200 H936 Z" fill="url(#aw-ray)" opacity="0.4" />
      </g>

      {/* trunks */}
      {trunks.map(([x, w]) => (
        <g key={x}>
          <path d={`M${x - w * 0.4} 0 H${x + w * 0.4} L${x + w * 0.58} 162 H${x - w * 0.58} Z`} fill="url(#aw-trunk)" />
          <path d={`M${x + w * 0.3} 64 C${x + w * 1.4} 52 ${x + w * 2} 40 ${x + w * 2.6} 30`} stroke="#5A2E10" strokeWidth="4" strokeLinecap="round" fill="none" />
          <path d={`M${x - w * 0.3} 90 C${x - w * 1.2} 82 ${x - w * 1.8} 72 ${x - w * 2.2} 60`} stroke="#5A2E10" strokeWidth="3" strokeLinecap="round" fill="none" />
        </g>
      ))}
      <path d="M0 0 H54 L66 200 H0 Z" fill="#3F1F09" />
      <path d="M1546 0 H1600 V200 H1534 Z" fill="#3F1F09" />

      {/* leafy canopy along the top */}
      <g>
        {canopy.map((c, i) => (
          <circle key={i} cx={c.cx} cy={c.cy} r={c.rr} fill={c.fill} opacity={c.o} />
        ))}
      </g>

      {/* the forest floor and a sunny path */}
      <path d="M0 160 C200 142 400 170 600 156 C800 142 1000 168 1200 152 C1400 140 1500 160 1600 150 V200 H0 Z" fill="url(#aw-ground)" />
      <path d="M744 200 C770 182 790 166 797 150 H805 C814 166 836 182 866 200 Z" fill="#FCD38E" opacity="0.8" />
      <g>
        {[[140, 166], [362, 170], [570, 166], [1030, 166], [1250, 160], [1460, 162], [800, 184]].map(([x, y], i) =>
          [-18, -9, 0, 9, 18].map((dx, k) => (
            <use
              key={`${x}-${k}`}
              href={`#${p}-${(i + k) % 2 ? "oval" : "maple"}`}
              fill={LEAF_COLORS[(i + k) % 5]}
              transform={`translate(${x + dx} ${y + 2 + (k % 2) * 3}) rotate(${(k * 67 + i * 29) % 360}) scale(0.62)`}
            />
          ))
        )}
      </g>
      <Mushroom x={700} y={168} s={1.15} />
      <Mushroom x={716} y={170} s={0.75} cap="#E8710F" />
      <Mushroom x={912} y={174} s={1} />
      <Mushroom x={1072} y={170} s={0.85} cap="#B91C1C" />
      <Mushroom x={470} y={172} s={0.9} />

      {/* falling leaves */}
      {leaves(p, [
        [520, 96, 1.1, 0, 11, -2], [600, 120, 0.9, 1, 13, -7], [660, 82, 1.2, 2, 10, -4],
        [735, 132, 0.8, 3, 12, -9], [785, 100, 1.0, 4, 9.5, -1], [850, 118, 1.15, 0, 12.5, -6],
        [925, 88, 0.85, 1, 11.5, -3], [990, 126, 1.05, 2, 10.5, -8], [1085, 104, 0.9, 3, 13.5, -5],
        [300, 110, 1.0, 4, 12, -2.5], [1310, 96, 1.1, 0, 11, -7.5], [420, 80, 0.8, 1, 14, -10],
        [1180, 124, 0.95, 2, 12, -11],
      ])}
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* 2. Sunset study: a lamp-lit room, sunset out the window, leaves      */
/* ------------------------------------------------------------------ */
function Shelf({ x0, x1, y, seed }) {
  const r = rng(seed);
  const colors = ["#8E2A1E", "#C98A2B", "#5C6B2E", "#A8541C", "#6E3B1F", "#D9A441", "#7A2E3A", "#E0B98A"];
  const books = [];
  let x = x0 + 6;
  while (x < x1 - 16) {
    const w = 9 + Math.floor(r() * 9);
    const h = 30 + Math.floor(r() * 16);
    const c = colors[Math.floor(r() * colors.length)];
    books.push(
      <g key={x}>
        <rect x={x} y={y - h} width={w} height={h} rx="1.5" fill={c} />
        <rect x={x} y={y - h + 6} width={w} height="2" fill="#FFE6B8" opacity="0.3" />
      </g>
    );
    x += w + 1 + (r() < 0.12 ? 12 : 0);
  }
  return (
    <g>
      {books}
      <rect x={x0} y={y} width={x1 - x0} height="7" rx="1" fill="#6A3C1F" />
    </g>
  );
}

function Study() {
  const p = "as";
  const planks = [];
  for (let x = 23; x < 1600; x += 46) planks.push(x);
  return (
    <svg viewBox="0 0 1600 200" preserveAspectRatio="xMidYMid slice" focusable="false">
      <defs>
        <linearGradient id="as-wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4A2A1A" />
          <stop offset="1" stopColor="#341C11" />
        </linearGradient>
        <linearGradient id="as-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5B2A5E" />
          <stop offset="0.35" stopColor="#C2413A" />
          <stop offset="0.62" stopColor="#F2802E" />
          <stop offset="0.85" stopColor="#FFC967" />
          <stop offset="1" stopColor="#FFE7A6" />
        </linearGradient>
        <radialGradient id="as-lamp" cx="572" cy="96" r="330" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#FFD58A" stopOpacity="0.55" />
          <stop offset="0.45" stopColor="#F4A340" stopOpacity="0.16" />
          <stop offset="1" stopColor="#F4A340" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="as-shade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F6B54E" />
          <stop offset="1" stopColor="#FFE4A6" />
        </linearGradient>
        <linearGradient id="as-beam" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFE3A0" stopOpacity="0.5" />
          <stop offset="1" stopColor="#FFE3A0" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="as-desk" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7A4526" />
          <stop offset="1" stopColor="#4A2613" />
        </linearGradient>
        <clipPath id="as-glass">
          <rect x="662" y="34" width="276" height="124" />
        </clipPath>
        <LeafDefs p={p} />
      </defs>

      <rect width="1600" height="200" fill="url(#as-wall)" />
      <g stroke="#24120A" strokeOpacity="0.4" strokeWidth="2">
        {planks.map((x) => <line key={x} x1={x} y1="0" x2={x} y2="172" />)}
      </g>
      <rect width="1600" height="200" fill="url(#as-lamp)" />

      {/* bookshelves */}
      <Shelf x0={40} x1={470} y={70} seed={3} />
      <Shelf x0={40} x1={470} y={140} seed={11} />
      <Shelf x0={1130} x1={1560} y={70} seed={5} />
      <Shelf x0={1130} x1={1400} y={140} seed={19} />
      <Pumpkin x={1450} y={140} s={0.8} />
      <Pumpkin x={1505} y={140} s={0.55} body="#F2E6D0" shade="#D8C7A8" hi="#FBF3E4" leaf={false} />

      {/* the window and the sunset outside */}
      <rect x="650" y="22" width="300" height="148" rx="6" fill="#7A4524" />
      <rect x="662" y="34" width="276" height="124" fill="url(#as-sky)" />
      <g clipPath="url(#as-glass)">
        <circle cx="760" cy="142" r="62" fill="#FFD27A" opacity="0.35" />
        <circle cx="760" cy="142" r="26" fill="#FFF0B5" />
        <path d="M662 132 C700 120 740 128 780 124 C820 120 880 130 938 122 V160 H662 Z" fill="#8E3A22" />
        <path d="M662 146 C720 136 790 146 840 140 C880 136 910 142 938 140 V160 H662 Z" fill="#5E2414" />
        <path d="M906 160 C902 130 896 100 884 64 M892 92 C872 84 850 78 828 72 M886 70 C894 58 904 50 916 44" stroke="#3A170C" strokeWidth="5" strokeLinecap="round" fill="none" />
        {[[830, 70, 14, "#C2410C"], [850, 60, 16, "#E8710F"], [876, 52, 18, "#F59E0B"], [905, 44, 16, "#C2410C"], [922, 60, 14, "#E8710F"], [866, 78, 11, "#B91C1C"]].map(([cx, cy, rr, f]) => (
          <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={rr} fill={f} opacity="0.95" />
        ))}
        {leaves(p, [
          [700, 92, 0.8, 0, 9, -1], [742, 70, 0.7, 1, 10.5, -5], [790, 104, 0.85, 2, 8.5, -3],
          [828, 84, 0.75, 4, 11, -7], [870, 110, 0.8, 3, 9.5, -2], [915, 94, 0.7, 0, 10, -6],
        ])}
      </g>
      <rect x="797" y="34" width="6" height="124" fill="#7A4524" />
      <rect x="662" y="93" width="276" height="6" fill="#7A4524" />
      <rect x="636" y="164" width="328" height="10" rx="2" fill="#8A512C" />

      {/* curtains */}
      <rect x="596" y="10" width="408" height="5" rx="2.5" fill="#2A140A" />
      <circle cx="596" cy="12.5" r="6" fill="#C98A2B" />
      <circle cx="1004" cy="12.5" r="6" fill="#C98A2B" />
      <path d="M612 14 H676 C668 60 672 110 690 172 H600 C606 120 600 60 612 14 Z" fill="#9C3418" />
      <path d="M630 18 C626 70 630 120 624 170 M652 18 C650 70 656 126 660 170" stroke="#7A2410" strokeWidth="3" fill="none" opacity="0.7" />
      <path d="M988 14 H924 C932 60 928 110 910 172 H1000 C994 120 1000 60 988 14 Z" fill="#9C3418" />
      <path d="M970 18 C974 70 970 120 976 170 M948 18 C950 70 944 126 940 170" stroke="#7A2410" strokeWidth="3" fill="none" opacity="0.7" />

      {/* desk */}
      <rect x="0" y="172" width="1600" height="28" fill="url(#as-desk)" />
      <rect x="0" y="172" width="1600" height="3" fill="#A0643A" />

      {/* lamp */}
      <path d="M548 92 L600 92 L640 174 L508 174 Z" fill="url(#as-beam)" />
      <ellipse cx="574" cy="174" rx="24" ry="5" fill="#2E1A0E" />
      <rect x="571" y="104" width="6" height="68" fill="#B88A35" />
      <path d="M552 74 H596 L606 104 H542 Z" fill="url(#as-shade)" />
      <path d="M552 74 H596 L598 80 H550 Z" fill="#E09A2E" />

      {/* notebook, books, mug */}
      <rect x="716" y="164" width="96" height="8" rx="2" fill="#F3E6CC" />
      <rect x="716" y="164" width="96" height="3" rx="1.5" fill="#8E2A1E" />
      <rect x="828" y="167" width="54" height="4" rx="2" fill="#F2C230" />
      <path d="M882 167 L890 169 L882 171 Z" fill="#E8C9A0" />
      <rect x="960" y="160" width="84" height="13" rx="2" fill="#8E2A1E" />
      <rect x="966" y="148" width="74" height="12" rx="2" fill="#C98A2B" />
      <rect x="962" y="137" width="80" height="11" rx="2" fill="#5C6B2E" />
      <Pumpkin x={1002} y={137} s={0.55} />
      <path d="M1064 146 H1090 V170 C1090 174 1086 176 1077 176 C1068 176 1064 174 1064 170 Z" fill="#E8D5B5" />
      <path d="M1090 152 C1100 152 1100 166 1090 166" stroke="#E8D5B5" strokeWidth="4" fill="none" />
      <g className="scene-steam">
        <path d="M1072 140 C1068 132 1078 128 1072 118 M1082 140 C1078 132 1088 126 1082 116" stroke="#FFF1DC" strokeOpacity="0.55" strokeWidth="2.4" strokeLinecap="round" fill="none" />
      </g>
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* 3. Harvest table: a set table with food and pumpkins                 */
/* ------------------------------------------------------------------ */
function Candle({ x, y, h = 44 }) {
  const top = -h - 8;
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle cx="0" cy={top - 8} r="30" fill="url(#ah-glow)" />
      <ellipse cx="0" cy="0" rx="15" ry="4" fill="#C9A14A" />
      <rect x="-4" y="-8" width="8" height="8" fill="#B88A35" />
      <rect x="-7" y={top} width="14" height={h} rx="2" fill="#F7E7C6" />
      <path d={`M-7 ${top + 3} q3 5 6 0 q2 6 8 1`} fill="#E8D2A6" />
      <line x1="0" y1={top} x2="0" y2={top - 4} stroke="#3A2410" strokeWidth="1.2" />
      <g className="scene-flame">
        <path d={`M0 ${top - 20} C6 ${top - 12} 5 ${top - 5} 0 ${top - 3} C-5 ${top - 5} -6 ${top - 12} 0 ${top - 20} Z`} fill="#FFB52E" />
        <path d={`M0 ${top - 13} C3 ${top - 9} 3 ${top - 5} 0 ${top - 4} C-3 ${top - 5} -3 ${top - 9} 0 ${top - 13} Z`} fill="#FFF6C8" />
      </g>
    </g>
  );
}

function Harvest() {
  const p = "ah";
  // the garland droops in four swoops; y along each swoop for a point a (0..1) of the way
  const swoopY = (t) => (1 - t) * (1 - t) * 26 + 2 * (1 - t) * t * 70 + t * t * 26;
  const garlandLeaves = [];
  const bulbs = [];
  for (let x = 10; x < 1600; x += 46) {
    const t = (x % 400) / 400;
    garlandLeaves.push({ x, y: swoopY(t), rot: (x * 37) % 360, i: Math.floor(x / 46) });
  }
  for (let x = 30; x < 1600; x += 72) {
    const t = (x % 400) / 400;
    bulbs.push({ x, y: swoopY(t) + 7, d: -((x * 13) % 30) / 10 });
  }
  return (
    <svg viewBox="0 0 1600 200" preserveAspectRatio="xMidYMid slice" focusable="false">
      <defs>
        <linearGradient id="ah-wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8E2219" />
          <stop offset="1" stopColor="#661212" />
        </linearGradient>
        <pattern id="ah-cloth" width="20" height="20" patternUnits="userSpaceOnUse">
          <rect width="20" height="20" fill="#B5281F" />
          <rect width="10" height="20" fill="#F6CDAE" opacity="0.26" />
          <rect width="20" height="10" fill="#F6CDAE" opacity="0.26" />
        </pattern>
        <radialGradient id="ah-glow">
          <stop offset="0" stopColor="#FFD98A" stopOpacity="0.6" />
          <stop offset="1" stopColor="#FFD98A" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="ah-crust" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F0B45E" />
          <stop offset="1" stopColor="#CF8636" />
        </linearGradient>
        <clipPath id="ah-pie">
          <path d="M-58 -2 C-56 -32 56 -32 58 -2 Z" />
        </clipPath>
        <LeafDefs p={p} />
      </defs>

      <rect width="1600" height="200" fill="url(#ah-wall)" />
      <g fill="#FFFFFF" opacity="0.04">
        {Array.from({ length: 27 }, (_, i) => <rect key={i} x={i * 60} y="0" width="24" height="130" />)}
      </g>

      {/* leaf garland with little lights */}
      <path d="M0 26 Q200 70 400 26 Q600 70 800 26 Q1000 70 1200 26 Q1400 70 1600 26" stroke="#3B1A0C" strokeWidth="2" fill="none" />
      {garlandLeaves.map((l) => (
        <use key={l.x} href={`#${p}-${l.i % 3 ? "maple" : "oval"}`} fill={LEAF_COLORS[l.i % 5]} transform={`translate(${l.x} ${l.y}) rotate(${l.rot}) scale(0.8)`} />
      ))}
      {bulbs.map((b) => (
        <g key={b.x} className="scene-twinkle" style={{ "--delay": `${b.d}s` }}>
          <circle cx={b.x} cy={b.y} r="9" fill="#FFE7A0" opacity="0.3" />
          <circle cx={b.x} cy={b.y} r="3.4" fill="#FFF1C4" />
        </g>
      ))}
      {leaves(p, [[560, 96, 0.9, 0, 12, -3], [1040, 110, 0.85, 3, 13, -8], [310, 100, 0.9, 1, 11, -6], [1290, 92, 0.85, 2, 12.5, -1]])}

      {/* the table */}
      <rect x="0" y="128" width="1600" height="72" fill="url(#ah-cloth)" />
      <rect x="0" y="128" width="1600" height="6" fill="#000000" opacity="0.18" />
      <rect x="0" y="138" width="1600" height="16" fill="#E39A2D" />
      <rect x="0" y="138" width="1600" height="2" fill="#8A3A0A" opacity="0.6" />
      <rect x="0" y="152" width="1600" height="2" fill="#8A3A0A" opacity="0.6" />

      <g transform="translate(800 152) scale(1.3) translate(-800 -152)">
      {/* lantern and stacked pumpkins out at the edges */}
      <g transform="translate(300 150)">
        <circle cx="0" cy="-34" r="44" fill="url(#ah-glow)" />
        <rect x="-18" y="-60" width="36" height="58" rx="3" fill="#2D2420" />
        <rect x="-13" y="-55" width="26" height="48" fill="#FFD98A" opacity="0.85" />
        <rect x="-1.5" y="-55" width="3" height="48" fill="#2D2420" />
        <path d="M-22 -60 H22 L14 -72 H-14 Z" fill="#2D2420" />
        <circle cx="0" cy="-78" r="6" fill="none" stroke="#2D2420" strokeWidth="2.5" />
        <rect x="-22" y="-4" width="44" height="5" rx="1" fill="#2D2420" />
      </g>
      <Pumpkin x={160} y={152} s={0.9} />
      <Pumpkin x={1320} y={152} s={1.25} />
      <Pumpkin x={1320} y={100} s={0.75} body="#F2E6D0" shade="#D8C7A8" hi="#FBF3E4" />
      <Pumpkin x={1460} y={152} s={0.8} body="#D9480F" shade="#A8360B" hi="#EE7A2E" />

      {/* bread */}
      <g transform="translate(520 150)">
        <ellipse cx="0" cy="0" rx="40" ry="6" fill="#E8D2A6" />
        <path d="M-32 -2 C-32 -28 32 -28 32 -2 Z" fill="#C98B4B" />
        <path d="M-18 -18 L-10 -8 M-4 -21 L4 -10 M10 -19 L18 -8" stroke="#8E5A26" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M-22 -16 C-12 -24 4 -25 16 -20" stroke="#E8B47A" strokeWidth="2" fill="none" opacity="0.7" />
      </g>

      <Pumpkin x={604} y={152} s={1.1} />
      <Candle x={690} y={150} h={46} />
      <Candle x={910} y={150} h={40} />

      {/* the pie */}
      <g transform="translate(800 152)">
        <ellipse cx="0" cy="0" rx="74" ry="9" fill="#F3E3C6" />
        <path d="M-58 -2 C-56 -32 56 -32 58 -2 Z" fill="url(#ah-crust)" />
        <g clipPath="url(#ah-pie)" stroke="#B9702A" strokeWidth="4" opacity="0.8">
          {[-60, -36, -12, 12, 36].map((x) => <line key={`a${x}`} x1={x} y1="-36" x2={x + 30} y2="0" />)}
          {[-30, -6, 18, 42, 66].map((x) => <line key={`b${x}`} x1={x} y1="-36" x2={x - 30} y2="0" />)}
        </g>
        {Array.from({ length: 12 }, (_, i) => -55 + i * 10).map((x) => <circle key={x} cx={x} cy="-2" r="4.6" fill="#F0BC6A" />)}
        <g className="scene-steam">
          <path d="M-14 -34 C-18 -42 -8 -46 -14 -56 M4 -36 C0 -44 10 -48 4 -60 M20 -34 C16 -42 26 -46 20 -54" stroke="#FFF1DC" strokeOpacity="0.5" strokeWidth="2.4" strokeLinecap="round" fill="none" />
        </g>
      </g>

      {/* apples */}
      <g transform="translate(1000 152)">
        {[[-16, -22, "#B91C1C"], [2, -26, "#D9381E"], [18, -21, "#A31515"], [-6, -32, "#C2410C"], [10, -35, "#B91C1C"]].map(([x, y, f]) => (
          <g key={`${x}-${y}`}>
            <circle cx={x} cy={y} r="10" fill={f} />
            <circle cx={x - 3} cy={y - 3} r="2.6" fill="#FFFFFF" opacity="0.25" />
            <path d={`M${x} ${y - 9} l1 -5`} stroke="#4A2A10" strokeWidth="1.6" />
          </g>
        ))}
        <path d="M-36 -18 H36 C34 -2 -34 -2 -36 -18 Z" fill="#F1E1C1" />
        <ellipse cx="0" cy="-18" rx="36" ry="3.5" fill="#FBF1DC" />
        <ellipse cx="0" cy="0" rx="22" ry="3" fill="#000000" opacity="0.15" />
      </g>

      {/* corn */}
      <g transform="translate(1092 150)">
        <g transform="rotate(-62)">
          <path d="M0 -6 C14 -14 30 -12 40 0 C30 12 14 14 0 6 Z" fill="#9AA14A" />
          <ellipse cx="22" cy="0" rx="22" ry="6.5" fill="#F2C230" />
          <path d="M6 -3 H38 M4 0 H40 M6 3 H38" stroke="#D9A021" strokeWidth="1.2" />
        </g>
        <g transform="rotate(-116)">
          <path d="M0 -6 C14 -14 30 -12 40 0 C30 12 14 14 0 6 Z" fill="#C8B26A" />
          <ellipse cx="22" cy="0" rx="22" ry="6.5" fill="#F7CF45" />
          <path d="M6 -3 H38 M4 0 H40 M6 3 H38" stroke="#D9A021" strokeWidth="1.2" />
        </g>
      </g>
      <Pumpkin x={436} y={152} s={0.62} body="#F59E0B" shade="#D9820A" hi="#FBBF24" leaf={false} />
      <Pumpkin x={1170} y={152} s={0.66} body="#F2E6D0" shade="#D8C7A8" hi="#FBF3E4" />
      </g>
    </svg>
  );
}

export default function AutumnScene() {
  const { prefs } = useFun();
  const theme = prefs.on ? prefs.theme : null;
  let art = null;
  if (theme === "autumn-woods") art = <Woods />;
  else if (theme === "autumn-study") art = <Study />;
  else if (theme === "autumn-harvest") art = <Harvest />;
  return (
    <div className="fun-scene" aria-hidden="true">
      {art}
    </div>
  );
}
