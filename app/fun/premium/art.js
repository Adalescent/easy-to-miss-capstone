/*
  Original drawings for the Sprinkle Profile theme: the bakeshop banner and the
  two mascots, Pudding (a hamster baker) and Meringue (a fluffy lamb).
*/

export function Pudding({ x = 0, y = 0, s = 1, whisk = true }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="0" cy="62" rx="44" ry="8" fill="#000" opacity="0.08" />
      <ellipse cx="-30" cy="-30" rx="11" ry="10" fill="#F2C48D" />
      <ellipse cx="30" cy="-30" rx="11" ry="10" fill="#F2C48D" />
      <ellipse cx="-30" cy="-30" rx="6" ry="5.5" fill="#F7A9BE" />
      <ellipse cx="30" cy="-30" rx="6" ry="5.5" fill="#F7A9BE" />
      <path d="M-46 20 C-50 -18 -26 -40 0 -40 C26 -40 50 -18 46 20 C44 50 22 62 0 62 C-22 62 -44 50 -46 20 Z" fill="#FFF6EA" stroke="#E7C9A8" strokeWidth="2" />
      <path d="M-40 -6 C-34 -30 -12 -38 4 -36 C-14 -28 -24 -14 -26 2 Z" fill="#F2C48D" />
      <path d="M40 -6 C36 -26 22 -36 10 -36 C24 -26 30 -14 30 0 Z" fill="#F2C48D" />
      <rect x="-22" y="-64" width="44" height="18" rx="5" fill="#FFFFFF" stroke="#E7C9A8" strokeWidth="2" />
      <circle cx="-14" cy="-66" r="11" fill="#FFFFFF" stroke="#E7C9A8" strokeWidth="2" />
      <circle cx="2" cy="-72" r="13" fill="#FFFFFF" stroke="#E7C9A8" strokeWidth="2" />
      <circle cx="16" cy="-65" r="10" fill="#FFFFFF" stroke="#E7C9A8" strokeWidth="2" />
      <rect x="-21" y="-58" width="42" height="12" fill="#FFFFFF" />
      <circle cx="-14" cy="-8" r="4.6" fill="#4A2E25" />
      <circle cx="14" cy="-8" r="4.6" fill="#4A2E25" />
      <circle cx="-12.4" cy="-9.6" r="1.4" fill="#FFFFFF" />
      <circle cx="15.6" cy="-9.6" r="1.4" fill="#FFFFFF" />
      <ellipse cx="-24" cy="4" rx="7" ry="4.5" fill="#F7A9BE" opacity="0.8" />
      <ellipse cx="24" cy="4" rx="7" ry="4.5" fill="#F7A9BE" opacity="0.8" />
      <path d="M-3 0 h6 l-3 3 z" fill="#E58AA4" />
      <path d="M0 3 q-4 4 -7 1 M0 3 q4 4 7 1" stroke="#4A2E25" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      <ellipse cx="-20" cy="34" rx="8" ry="6" fill="#FFE7D2" />
      <ellipse cx="20" cy="34" rx="8" ry="6" fill="#FFE7D2" />
      {whisk ? (
        <g transform="translate(26 26) rotate(-30)">
          <rect x="-2" y="0" width="4" height="22" rx="2" fill="#C98A5A" />
          <path d="M0 0 C-10 -8 -10 -26 0 -32 C10 -26 10 -8 0 0 Z M0 0 C-4 -10 -4 -24 0 -32 C4 -24 4 -10 0 0" fill="none" stroke="#9FB4C8" strokeWidth="2" />
        </g>
      ) : null}
    </g>
  );
}

export function Meringue({ x = 0, y = 0, s = 1 }) {
  const wool = [[-34, -20], [-18, -36], [2, -40], [22, -36], [36, -20], [42, 2], [38, 24], [22, 40], [0, 44], [-22, 40], [-38, 24], [-42, 2]];
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="0" cy="62" rx="42" ry="8" fill="#000" opacity="0.08" />
      <rect x="-22" y="40" width="9" height="20" rx="4" fill="#8A6A5C" />
      <rect x="13" y="40" width="9" height="20" rx="4" fill="#8A6A5C" />
      {wool.map(([wx, wy]) => <circle key={`${wx}${wy}`} cx={wx} cy={wy} r="17" fill="#FFFFFF" stroke="#E8DCEF" strokeWidth="2" />)}
      <circle cx="0" cy="2" r="38" fill="#FFFFFF" />
      <ellipse cx="-30" cy="-6" rx="13" ry="7" fill="#F3D9CB" transform="rotate(-25 -30 -6)" />
      <ellipse cx="30" cy="-6" rx="13" ry="7" fill="#F3D9CB" transform="rotate(25 30 -6)" />
      <ellipse cx="0" cy="4" rx="22" ry="25" fill="#F7E6DA" />
      <circle cx="-8" cy="-2" r="3.8" fill="#4A2E25" />
      <circle cx="8" cy="-2" r="3.8" fill="#4A2E25" />
      <circle cx="-6.8" cy="-3.2" r="1.1" fill="#FFFFFF" />
      <circle cx="9.2" cy="-3.2" r="1.1" fill="#FFFFFF" />
      <ellipse cx="-14" cy="10" rx="5" ry="3.2" fill="#F7A9BE" opacity="0.8" />
      <ellipse cx="14" cy="10" rx="5" ry="3.2" fill="#F7A9BE" opacity="0.8" />
      <path d="M-3 12 q3 3 6 0" stroke="#4A2E25" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      {[[-12, -30], [0, -34], [12, -30]].map(([cx, cy]) => <circle key={cx} cx={cx} cy={cy} r="9" fill="#FFFFFF" stroke="#E8DCEF" strokeWidth="2" />)}
      <g transform="translate(20 -30)">
        <path d="M0 0 L-12 -8 L-12 8 Z M0 0 L12 -8 L12 8 Z" fill="#F48FB1" stroke="#D96C94" strokeWidth="1.4" />
        <circle cx="0" cy="0" r="3.4" fill="#D96C94" />
      </g>
    </g>
  );
}

function Cupcake({ x, y, s = 1, frost = "#F9C9DA", top = "#E8476A" }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-18 0 L18 0 L14 26 H-14 Z" fill="#FFF8EE" stroke="#E8A7BE" strokeWidth="2" />
      <path d="M-11 2 L-9 24 M-3 2 L-2 24 M4 2 L3 24 M11 2 L9 24" stroke="#F3C5D4" strokeWidth="2" />
      <path d="M-22 2 C-24 -10 -12 -12 -10 -18 C-8 -28 8 -28 10 -18 C12 -12 24 -10 22 2 Z" fill={frost} />
      <circle cx="0" cy="-26" r="6" fill={top} />
      {[[-10, -6, "#9FD3F0"], [6, -10, "#FFE38A"], [12, -2, "#B6E3B5"], [-4, -14, "#FFFFFF"]].map(([sx, sy, c]) => <rect key={`${sx}${sy}`} x={sx} y={sy} width="5" height="2" rx="1" fill={c} transform={`rotate(${sx * 3} ${sx} ${sy})`} />)}
    </g>
  );
}

function Strawberry({ x, y, s = 1, r = 0 }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
      <path d="M0 14 C-12 6 -12 -8 0 -8 C12 -8 12 6 0 14 Z" fill="#E8476A" />
      <path d="M-6 -8 L0 -13 L6 -8 L0 -6 Z" fill="#7BB36B" />
      {[[-4, -2], [3, -1], [-1, 4], [4, 6], [-5, 6]].map(([a, b]) => <ellipse key={`${a}${b}`} cx={a} cy={b} rx="0.9" ry="1.4" fill="#FFE38A" />)}
    </g>
  );
}

/* The banner along the top of every page (cropped from the sides on phones). */
export function ProfileBannerArt() {
  return (
    <svg viewBox="0 0 1100 230" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false" className="pf-banner-art">
      <defs>
        <pattern id="pf-dots" width="34" height="34" patternUnits="userSpaceOnUse">
          <rect width="34" height="34" fill="#F9D3E0" />
          <circle cx="8" cy="8" r="4" fill="#FFFFFF" opacity="0.75" />
          <circle cx="25" cy="25" r="4" fill="#FFFFFF" opacity="0.75" />
        </pattern>
        <linearGradient id="pf-cloth" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="1" stopColor="#FCEFF4" />
        </linearGradient>
      </defs>
      <rect width="1100" height="230" fill="url(#pf-dots)" />
      {[[90, 40], [300, 26], [790, 34], [1010, 50], [470, 60], [640, 22]].map(([hx, hy], i) => (
        <path key={hx} d="M0 4 C0 -2 -8 -3 -8 3 C-8 8 0 12 0 14 C0 12 8 8 8 3 C8 -3 0 -2 0 4 Z" fill={i % 2 ? "#F48FB1" : "#FFFFFF"} opacity="0.85" transform={`translate(${hx} ${hy}) scale(${1.3 + (i % 3) * 0.3})`} />
      ))}
      {[[200, 70], [880, 80], [560, 40]].map(([sx, sy]) => (
        <path key={sx} d="M0 -9 L2.4 -2.4 L9 0 L2.4 2.4 L0 9 L-2.4 2.4 L-9 0 L-2.4 -2.4 Z" fill="#FFFFFF" transform={`translate(${sx} ${sy})`} />
      ))}
      {/* the table with a lace edge */}
      <rect x="0" y="176" width="1100" height="54" fill="url(#pf-cloth)" />
      <path d={`M0 176 ${Array.from({ length: 56 }, (_, i) => `Q${i * 20 + 10} 190 ${i * 20 + 20} 176`).join(" ")}`} fill="none" stroke="#F3C5D4" strokeWidth="2" />
      {Array.from({ length: 55 }, (_, i) => <circle key={i} cx={i * 20 + 20} cy="186" r="2" fill="#F3C5D4" />)}
      {/* cake in the middle */}
      <g transform="translate(550 176)">
        <ellipse cx="0" cy="0" rx="92" ry="10" fill="#FFFFFF" stroke="#E8A7BE" strokeWidth="2" />
        <rect x="-70" y="-62" width="140" height="60" rx="10" fill="#FFF8EE" stroke="#E8A7BE" strokeWidth="2" />
        <rect x="-70" y="-38" width="140" height="10" fill="#F9C9DA" />
        <path d="M-70 -56 C-60 -46 -50 -46 -40 -56 C-30 -46 -20 -46 -10 -56 C0 -46 10 -46 20 -56 C30 -46 40 -46 50 -56 C60 -46 70 -46 70 -56 V-62 H-70 Z" fill="#FFFFFF" />
        {[-52, -26, 0, 26, 52].map((sx, i) => <Strawberry key={sx} x={sx} y={-70} s={1.2} r={i % 2 ? 10 : -10} />)}
        <rect x="-3" y="-104" width="6" height="22" rx="2" fill="#9FD3F0" />
        <path d="M0 -114 C4 -108 4 -104 0 -102 C-4 -104 -4 -108 0 -114 Z" fill="#FFC53D" className="pf-flame" />
      </g>
      <Cupcake x={400} y={150} s={1.1} />
      <Cupcake x={700} y={150} s={1.1} frost="#CFE8F7" top="#F48FB1" />
      <Cupcake x={330} y={156} s={0.8} frost="#FFF1C4" />
      <Cupcake x={770} y={156} s={0.8} frost="#E5DAF7" />
      <Strawberry x={460} y={178} s={1.1} r={20} />
      <Strawberry x={640} y={180} s={1} r={-30} />
      <Pudding x={190} y={118} s={1.05} />
      <Meringue x={910} y={118} s={1.05} />
    </svg>
  );
}

/* Pudding's face for the profile picture. */
export function ProfilePortrait() {
  return (
    <svg viewBox="-60 -78 120 130" aria-hidden="true" focusable="false" className="pf-portrait-art">
      <rect x="-60" y="-78" width="120" height="130" fill="#FCE4EC" />
      {[[-44, -60], [40, -50], [-40, 30], [44, 36]].map(([a, b]) => <circle key={`${a}${b}`} cx={a} cy={b} r="5" fill="#FFFFFF" opacity="0.8" />)}
      <Pudding x={0} y={6} s={0.95} whisk={false} />
    </svg>
  );
}
