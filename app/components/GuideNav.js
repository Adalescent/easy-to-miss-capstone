import Link from "next/link";

// The Information tab's own small menu: the field guide plus its topic pages.
// (They all live under /information, so the main menu stays the same size.)
export const GUIDE_PAGES = [
  ["/information", "Field guide"],
  ["/information/brain", "Your brain"],
  ["/information/history", "History"],
  ["/information/kinds-of-help", "Kinds of help"],
  ["/information/around-the-world", "Around the world"],
];

export default function GuideNav({ current }) {
  return (
    <nav aria-label="Information topics">
      <ul className="guide-nav">
        {GUIDE_PAGES.map(([href, label]) => (
          <li key={href}>
            <Link href={href} aria-current={href === current ? "page" : undefined}>
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
