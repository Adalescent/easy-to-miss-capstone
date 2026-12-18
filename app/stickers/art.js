/*
  The sticker drawings: original pictures of cozy fall things, drawn in code.
  Each one is drawn in a 100 x 100 box. They are used as the clickable
  stickers in fun mode and as the stand-in reply emoji on the Experiences page.

  react:   how the sticker moves when clicked (see stickers.css)
  caption: the little word that pops up when clicked
*/

const INK = "#3A2214";

export const STICKERS = {
  fox: {
    label: "Sleepy fox", react: "zzz", caption: "zzz",
    body: (
      <>
        <path d="M84 62 C94 72 86 90 64 90 C48 90 38 84 36 78 C52 82 70 82 80 70 Z" fill="#C9561A" />
        <path d="M40 80 C38 88 52 92 64 90 C54 88 46 85 40 80 Z" fill="#FFF4E6" />
        <path d="M22 70 C18 52 32 36 54 36 C76 36 88 50 86 64 C84 78 70 86 52 86 C36 86 25 81 22 70 Z" fill="#E8712A" />
        <path d="M52 44 C62 44 72 50 74 58" stroke="#C9561A" strokeWidth="3" fill="none" strokeLinecap="round" />
        <path d="M16 50 L14 34 L27 45 Z" fill="#E8712A" />
        <path d="M30 45 L37 31 L42 47 Z" fill="#E8712A" />
        <path d="M16 46 L15 37 L22 44 Z" fill={INK} opacity="0.75" />
        <path d="M33 44 L37 35 L39 45 Z" fill={INK} opacity="0.75" />
        <path d="M12 66 C8 54 18 44 30 44 C41 44 47 52 45 61 C43 70 33 74 24 74 C17 74 13 71 12 66 Z" fill="#F08A3C" />
        <path d="M8 66 C13 61 25 63 30 70 C23 75 13 73 8 66 Z" fill="#FFF4E6" />
        <circle cx="8.5" cy="66" r="2.6" fill={INK} />
        <path d="M24 57 q4.5 3.5 9 0" stroke={INK} strokeWidth="2.2" fill="none" strokeLinecap="round" />
      </>
    ),
  },
  acorn: {
    label: "Acorn", react: "hop", caption: "pop!",
    body: (
      <>
        <path d="M28 46 C26 70 38 90 50 92 C62 90 74 70 72 46 Z" fill="#C98A4B" />
        <path d="M36 52 C34 66 38 78 44 84" stroke="#E2AE73" strokeWidth="5" fill="none" strokeLinecap="round" />
        <path d="M20 46 C20 28 80 28 80 46 C80 54 20 54 20 46 Z" fill="#7A4A22" />
        <path d="M28 36 L36 50 M40 32 L48 50 M54 32 L60 50 M66 34 L72 48 M24 44 L74 40" stroke="#5C3416" strokeWidth="2" opacity="0.7" />
        <path d="M50 32 C50 22 55 16 61 14" stroke="#5C3416" strokeWidth="5" fill="none" strokeLinecap="round" />
      </>
    ),
  },
  pumpkin: {
    label: "Pumpkin", react: "roll", caption: "boop",
    body: (
      <>
        <ellipse cx="30" cy="62" rx="22" ry="26" fill="#C4520A" />
        <ellipse cx="70" cy="62" rx="22" ry="26" fill="#C4520A" />
        <ellipse cx="40" cy="61" rx="20" ry="28" fill="#EA700F" />
        <ellipse cx="60" cy="61" rx="20" ry="28" fill="#EA700F" />
        <ellipse cx="50" cy="61" rx="12" ry="28" fill="#F7A23E" />
        <ellipse cx="42" cy="50" rx="4" ry="10" fill="#FFFFFF" opacity="0.22" />
        <path d="M46 35 C45 25 50 18 57 16 L60 21 C55 23 54 29 54 35 Z" fill="#5C3A16" />
        <path d="M56 26 C66 16 80 22 78 32 C72 27 64 27 56 26 Z" fill="#7A8A2E" />
      </>
    ),
  },
  mushrooms: {
    label: "Spotty mushrooms", react: "squish", caption: "boing",
    body: (
      <>
        <path d="M58 90 C57 78 58 66 62 58 H74 C76 66 78 78 76 90 Z" fill="#F6E9D6" />
        <path d="M44 56 C46 34 90 34 92 56 C80 60 56 60 44 56 Z" fill="#C8281E" />
        <circle cx="58" cy="46" r="4" fill="#FFF6EA" /><circle cx="72" cy="42" r="3.5" fill="#FFF6EA" /><circle cx="84" cy="50" r="3" fill="#FFF6EA" />
        <path d="M22 90 C21 82 22 74 25 68 H35 C37 74 38 82 37 90 Z" fill="#F6E9D6" />
        <path d="M12 68 C14 50 46 50 48 68 C38 71 22 71 12 68 Z" fill="#E0452C" />
        <circle cx="24" cy="60" r="3" fill="#FFF6EA" /><circle cx="36" cy="58" r="2.6" fill="#FFF6EA" />
        <path d="M8 92 H94" stroke="#8A9A3A" strokeWidth="5" strokeLinecap="round" />
      </>
    ),
  },
  maple: {
    label: "Maple leaf", react: "spin", caption: "whee",
    body: (
      <>
        <path d="M50 6 L58 26 L74 18 L70 38 L92 42 L74 54 L80 72 L58 64 L53 92 H47 L42 64 L20 72 L26 54 L8 42 L30 38 L26 18 L42 26 Z" fill="#E0452C" />
        <path d="M50 18 V90 M50 56 L70 40 M50 56 L30 40 M50 70 L66 62 M50 70 L34 62" stroke="#A8260F" strokeWidth="2.2" fill="none" strokeLinecap="round" />
        <path d="M50 6 L58 26 L74 18 L70 38 L92 42 L74 54 L58 50 Z" fill="#F08A3C" opacity="0.55" />
      </>
    ),
  },
  oak: {
    label: "Oak leaf", react: "spin", caption: "swish",
    body: (
      <>
        <path d="M50 8 C58 12 56 20 62 22 C70 20 72 30 66 34 C74 36 76 46 68 48 C76 52 74 62 66 62 C70 70 62 76 56 72 C56 80 52 84 50 86 C48 84 44 80 44 72 C38 76 30 70 34 62 C26 62 24 52 32 48 C24 46 26 36 34 34 C28 30 30 20 38 22 C44 20 42 12 50 8 Z" fill="#B8641E" />
        <path d="M50 14 V96 M50 34 L62 28 M50 34 L38 28 M50 48 L64 44 M50 48 L36 44 M50 62 L60 60 M50 62 L40 60" stroke="#7A3E0E" strokeWidth="2" fill="none" strokeLinecap="round" />
      </>
    ),
  },
  pinecone: {
    label: "Pinecone", react: "hop", caption: "tok",
    body: (
      <>
        <path d="M50 8 C40 8 30 20 28 40 C26 64 38 88 50 92 C62 88 74 64 72 40 C70 20 60 8 50 8 Z" fill="#6E4321" />
        {[[50, 16, 9], [41, 28, 10], [59, 28, 10], [35, 42, 11], [50, 40, 11], [65, 42, 11], [38, 58, 11], [62, 58, 11], [50, 56, 11], [44, 72, 10], [56, 72, 10], [50, 84, 8]].map(([x, y, r]) => (
          <path key={`${x}-${y}`} d={`M${x - r} ${y} Q${x} ${y + r * 1.2} ${x + r} ${y} Q${x} ${y + r * 0.4} ${x - r} ${y} Z`} fill="#A86B3A" stroke="#4E2C14" strokeWidth="1.4" />
        ))}
      </>
    ),
  },
  cinnamon: {
    label: "Cinnamon roll", react: "spin", caption: "yum",
    body: (
      <>
        <circle cx="50" cy="52" r="40" fill="#D9974E" />
        <path d="M50 52 m-4 0 a4 4 0 1 1 8 0 a10 10 0 1 1 -20 0 a16 16 0 1 1 32 0 a22 22 0 1 1 -44 0 a28 28 0 1 1 56 0 a34 34 0 1 1 -68 0" stroke="#8E4E1E" strokeWidth="4" fill="none" strokeLinecap="round" />
        <path d="M22 34 C30 26 40 40 48 30 C56 22 64 36 72 28 C78 24 84 32 80 40 C74 44 70 38 64 46 C58 52 52 42 46 48 C40 54 34 44 28 48 C22 50 18 40 22 34 Z" fill="#FFF8EE" opacity="0.95" />
      </>
    ),
  },
  cookie: {
    label: "Chocolate chip cookie", react: "squish", caption: "crunch",
    body: (
      <>
        <path d="M50 10 C72 10 90 28 90 50 C90 72 72 90 50 90 C28 90 10 72 10 50 C10 28 28 10 50 10 Z" fill="#D9A35E" />
        <circle cx="50" cy="50" r="36" fill="#E3B474" />
        {[[34, 34, 6], [58, 30, 5], [70, 50, 6], [44, 56, 6], [60, 70, 5], [30, 66, 5], [48, 78, 4], [52, 42, 3]].map(([x, y, r]) => (
          <path key={`${x}-${y}`} d={`M${x - r} ${y} Q${x - r} ${y - r} ${x} ${y - r} Q${x + r} ${y - r} ${x + r} ${y} Q${x + r} ${y + r * 0.8} ${x} ${y + r * 0.8} Q${x - r} ${y + r * 0.8} ${x - r} ${y} Z`} fill="#5A3418" />
        ))}
      </>
    ),
  },
  pie: {
    label: "Slice of pie", react: "hop", caption: "mmm",
    body: (
      <>
        <path d="M10 66 L84 40 L90 62 L16 86 Z" fill="#E7A24C" />
        <path d="M10 66 L84 40 L84 48 L12 74 Z" fill="#C9692A" />
        <path d="M84 40 C90 42 94 52 90 62 L84 48 Z" fill="#B85A22" />
        <path d="M16 86 L90 62 L90 68 L18 92 Z" fill="#D18A3A" />
        <path d="M50 40 C44 30 54 22 60 28 C64 20 76 24 72 34 C80 34 80 44 72 46 C66 50 54 48 50 40 Z" fill="#FFF8EE" />
      </>
    ),
  },
  apple: {
    label: "Red apple", react: "roll", caption: "crisp",
    body: (
      <>
        <path d="M50 26 C40 18 16 20 14 46 C12 70 30 92 42 90 C46 89 48 87 50 87 C52 87 54 89 58 90 C70 92 88 70 86 46 C84 20 60 18 50 26 Z" fill="#C8281E" />
        <path d="M26 40 C22 50 24 62 30 70" stroke="#F17A6A" strokeWidth="6" fill="none" strokeLinecap="round" opacity="0.7" />
        <path d="M50 28 C50 18 52 12 56 8" stroke="#5C3A16" strokeWidth="4" fill="none" strokeLinecap="round" />
        <path d="M54 18 C62 8 76 10 78 16 C70 22 60 22 54 18 Z" fill="#7A8A2E" />
      </>
    ),
  },
  candle: {
    label: "Candle in a jar", react: "flicker", caption: "glow",
    body: (
      <>
        <circle cx="50" cy="22" r="18" fill="#FFD98A" opacity="0.45" className="st-glow" />
        <path d="M24 38 H76 V84 C76 90 70 94 64 94 H36 C30 94 24 90 24 84 Z" fill="#B4501A" />
        <rect x="22" y="32" width="56" height="9" rx="3" fill="#8A3A10" />
        <rect x="32" y="56" width="36" height="22" rx="3" fill="#F6E6C8" />
        <path d="M38 64 H62 M40 70 H58" stroke="#8A3A10" strokeWidth="2" strokeLinecap="round" />
        <line x1="50" y1="32" x2="50" y2="26" stroke={INK} strokeWidth="2" />
        <path className="st-flame" d="M50 8 C57 16 56 24 50 27 C44 24 43 16 50 8 Z" fill="#FFB52E" />
        <path d="M50 16 C53 20 53 24 50 25 C47 24 47 20 50 16 Z" fill="#FFF6C8" />
      </>
    ),
  },
  coffee: {
    label: "Warm drink", react: "wiggle", caption: "sip",
    body: (
      <>
        <path d="M24 26 H76 L70 92 H30 Z" fill="#FBF6EE" />
        <path d="M27 50 H73 L71 72 H29 Z" fill="#C98A4B" />
        <rect x="20" y="18" width="60" height="10" rx="4" fill="#F0E8DC" />
        <path d="M28 12 H72 L76 18 H24 Z" fill="#E6DCCB" />
        <path d="M40 30 C36 24 44 22 40 16" stroke="#D9C7A8" strokeWidth="2" fill="none" opacity="0" />
      </>
    ),
  },
  sunflower: {
    label: "Sunflower", react: "spin", caption: "hi sun",
    body: (
      <>
        {Array.from({ length: 14 }, (_, i) => (
          <ellipse key={i} cx="50" cy="20" rx="8" ry="17" fill={i % 2 ? "#F2B92A" : "#E8A11A"} transform={`rotate(${(360 / 14) * i} 50 50)`} />
        ))}
        <circle cx="50" cy="50" r="17" fill="#6B3F1E" />
        {[[44, 44], [52, 42], [58, 48], [46, 52], [54, 56], [42, 58]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="2" fill="#4A2A12" />)}
      </>
    ),
  },
  bee: {
    label: "Bumble bee", react: "buzz", caption: "bzz",
    body: (
      <>
        <ellipse cx="40" cy="30" rx="14" ry="20" fill="#EAF4FF" opacity="0.9" transform="rotate(-25 40 30)" />
        <ellipse cx="60" cy="28" rx="12" ry="18" fill="#EAF4FF" opacity="0.9" transform="rotate(20 60 28)" />
        <ellipse cx="50" cy="60" rx="32" ry="24" fill="#F7C531" />
        <path d="M36 38 C32 50 32 70 36 82 M52 36 C48 50 48 70 52 84 M68 40 C64 52 64 68 68 80" stroke="#2A1A10" strokeWidth="7" fill="none" />
        <circle cx="24" cy="54" r="5" fill="#2A1A10" />
        <path d="M18 66 q5 4 10 0" stroke="#2A1A10" strokeWidth="2.2" fill="none" strokeLinecap="round" />
        <path d="M82 60 L92 62 L82 66 Z" fill="#2A1A10" />
      </>
    ),
  },
  snail: {
    label: "Snail", react: "wiggle", caption: "slow down",
    body: (
      <>
        <path d="M8 84 C20 80 40 80 70 82 C82 82 90 76 90 70 L84 66 C80 74 66 76 50 74 C30 72 14 76 8 84 Z" fill="#D9B48A" />
        <path d="M84 66 C86 56 82 46 80 38 M88 68 C94 60 96 50 94 42" stroke="#C49A6C" strokeWidth="3" fill="none" strokeLinecap="round" />
        <circle cx="80" cy="37" r="3" fill={INK} /><circle cx="94" cy="41" r="3" fill={INK} />
        <circle cx="46" cy="50" r="28" fill="#B86A2E" />
        <path d="M46 50 m-3 0 a3 3 0 1 1 6 0 a8 8 0 1 1 -16 0 a13 13 0 1 1 26 0 a18 18 0 1 1 -36 0 a23 23 0 1 1 46 0" stroke="#7A3E14" strokeWidth="3.5" fill="none" strokeLinecap="round" />
      </>
    ),
  },
  bow: {
    label: "Gingham bow", react: "wiggle", caption: "cute",
    body: (
      <>
        <defs>
          <pattern id="st-ging" width="10" height="10" patternUnits="userSpaceOnUse">
            <rect width="10" height="10" fill="#FFF4E6" />
            <rect width="5" height="10" fill="#F59E0B" opacity="0.55" />
            <rect width="10" height="5" fill="#F59E0B" opacity="0.55" />
          </pattern>
        </defs>
        <path d="M44 48 L30 88 L40 84 L46 92 L52 54 Z" fill="url(#st-ging)" stroke="#D9820A" strokeWidth="2" />
        <path d="M56 48 L70 88 L60 84 L54 92 L48 54 Z" fill="url(#st-ging)" stroke="#D9820A" strokeWidth="2" />
        <path d="M46 44 C30 24 8 26 10 44 C12 62 34 60 46 52 Z" fill="url(#st-ging)" stroke="#D9820A" strokeWidth="2" />
        <path d="M54 44 C70 24 92 26 90 44 C88 62 66 60 54 52 Z" fill="url(#st-ging)" stroke="#D9820A" strokeWidth="2" />
        <rect x="42" y="40" width="16" height="16" rx="5" fill="#F59E0B" stroke="#D9820A" strokeWidth="2" />
      </>
    ),
  },
  cat: {
    label: "Sleepy orange cat", react: "zzz", caption: "purr",
    body: (
      <>
        <path d="M10 80 C8 56 26 42 50 42 C74 42 92 56 90 80 C90 88 82 90 50 90 C18 90 10 88 10 80 Z" fill="#F0A33E" />
        <path d="M18 46 L20 28 L34 42 Z" fill="#F0A33E" /><path d="M82 46 L80 28 L66 42 Z" fill="#F0A33E" />
        <path d="M21 42 L22 33 L29 40 Z" fill="#F7B6A0" /><path d="M79 42 L78 33 L71 40 Z" fill="#F7B6A0" />
        <path d="M42 44 L44 54 M50 42 V54 M58 44 L56 54 M14 66 L24 64 M86 66 L76 64 M18 78 L28 74 M82 78 L72 74" stroke="#C9721E" strokeWidth="3" strokeLinecap="round" />
        <path d="M32 62 q5 4 10 0 M58 62 q5 4 10 0" stroke={INK} strokeWidth="2.4" fill="none" strokeLinecap="round" />
        <path d="M47 68 L53 68 L50 71 Z" fill="#D9705A" />
        <ellipse cx="30" cy="70" rx="5" ry="3" fill="#F7A08A" opacity="0.6" /><ellipse cx="70" cy="70" rx="5" ry="3" fill="#F7A08A" opacity="0.6" />
      </>
    ),
  },
  goldfish: {
    label: "Goldfish", react: "wiggle", caption: "blub",
    body: (
      <>
        <path d="M70 50 C80 30 96 30 94 40 C90 46 84 48 82 50 C84 52 90 54 94 60 C96 70 80 70 70 50 Z" fill="#F08A3C" opacity="0.9" />
        <path d="M10 50 C16 32 40 24 60 32 C70 36 74 44 74 50 C74 56 70 64 60 68 C40 76 16 68 10 50 Z" fill="#F26B1D" />
        <path d="M40 30 C46 22 56 22 60 30 Z" fill="#F08A3C" />
        <path d="M36 66 C40 74 50 76 52 70 Z" fill="#F08A3C" />
        <path d="M30 40 C34 46 34 54 30 60" stroke="#FFD2A8" strokeWidth="3" fill="none" strokeLinecap="round" />
        <circle cx="22" cy="46" r="5" fill="#FFFFFF" /><circle cx="21" cy="46" r="2.6" fill={INK} />
      </>
    ),
  },
  orange: {
    label: "Orange slice", react: "spin", caption: "zesty",
    body: (
      <>
        <circle cx="50" cy="50" r="40" fill="#F08A24" />
        <circle cx="50" cy="50" r="34" fill="#FFF1DC" />
        <circle cx="50" cy="50" r="31" fill="#F7A23E" />
        {Array.from({ length: 10 }, (_, i) => (
          <line key={i} x1="50" y1="50" x2={50 + 31 * Math.cos((i * Math.PI) / 5)} y2={50 + 31 * Math.sin((i * Math.PI) / 5)} stroke="#FFF1DC" strokeWidth="2.6" />
        ))}
        <circle cx="50" cy="50" r="4" fill="#FFF1DC" />
      </>
    ),
  },
  sun: {
    label: "Smiling sun", react: "spin", caption: "hello!",
    body: (
      <>
        {Array.from({ length: 12 }, (_, i) => (
          <path key={i} d="M50 4 L55 22 H45 Z" fill="#F7B92A" transform={`rotate(${i * 30} 50 50)`} />
        ))}
        <circle cx="50" cy="50" r="27" fill="#FBCB3A" />
        <path d="M38 46 q4 4 8 0 M54 46 q4 4 8 0" stroke="#B8640E" strokeWidth="2.4" fill="none" strokeLinecap="round" />
        <path d="M42 58 q8 7 16 0" stroke="#B8640E" strokeWidth="2.4" fill="none" strokeLinecap="round" />
        <ellipse cx="36" cy="56" rx="4" ry="2.6" fill="#F28A5A" opacity="0.6" /><ellipse cx="64" cy="56" rx="4" ry="2.6" fill="#F28A5A" opacity="0.6" />
      </>
    ),
  },
};

export const STICKER_NAMES = Object.keys(STICKERS);

export function StickerArt({ name, className = "" }) {
  const s = STICKERS[name];
  if (!s) return null;
  return (
    <svg viewBox="0 0 100 100" className={`sticker-art ${className}`} aria-hidden="true" focusable="false">
      {s.body}
    </svg>
  );
}
