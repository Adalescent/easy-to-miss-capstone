import { REACTIONS } from "../data/reactions";
import { StickerArt } from "../stickers/art";

export const REACTION_BY_ID = Object.fromEntries(REACTIONS.map((r) => [r.id, r]));

// One reply emoji. Custom ones from public/emoji/ show as pictures; the stand-ins are sticker drawings.
export function Emoji({ id }) {
  const r = REACTION_BY_ID[id];
  if (!r) return <span className="exp-emoji exp-emoji--missing" aria-hidden="true">•</span>;
  return (
    <span className="exp-emoji" aria-hidden="true">
      {r.image ? <img src={r.image} alt="" width="40" height="40" /> : <StickerArt name={r.sticker} />}
    </span>
  );
}
