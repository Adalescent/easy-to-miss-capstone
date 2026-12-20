"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/", label: "Home" },
  { href: "/information", label: "Information" },
  { href: "/medical-and-insurance", label: "Medical & Insurance" },
  { href: "/survey", label: "Survey" },
  { href: "/experiences", label: "Experiences" },
  { href: "/sources", label: "Sources" },
  { href: "/donate", label: "Give" },
  { href: "/play", label: "Play", funOnly: true }, // only shows in divergent-interactive mode
];

export default function Nav() {
  const pathname = usePathname();
  return (
    <header className="site-header">
      <nav className="nav" aria-label="Primary">
        <Link href="/" className="brand">
          <span className="brand-mark">Easy to Miss</span>
          <span className="brand-sub">Subtle &amp; Hidden Mental Disorders</span>
        </Link>
        <div className="nav-links">
          {links.map((l) => {
            const active =
              l.href === "/" ? pathname === "/" : pathname.startsWith(l.href);
            return (
              <Link
                key={l.href}
                href={l.href}
                className={[active ? "active" : "", l.funOnly ? "fun-only" : ""].filter(Boolean).join(" ")}
              >
                {l.label}
              </Link>
            );
          })}
        </div>
      </nav>
    </header>
  );
}
