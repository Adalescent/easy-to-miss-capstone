// A template is re-created every time you change pages, which lets fun mode
// play a short "page arrives" animation (see .page-enter in app/fun/fun.css).
// In the normal (typical-basic) mode this wrapper has no styling at all.
export default function Template({ children }) {
  return <div className="page-enter">{children}</div>;
}
