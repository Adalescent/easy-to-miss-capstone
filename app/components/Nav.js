"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/", label: "Home" },
  { href: "/information", label: "Information" },
  { href: "/medical-and-insurance", label: "Medical & Insurance" },
  { href: "/personal-experiences", label: "Personal Experiences" },
  { href: "/survey", label: "Survey" },
  { href: "/sources", label: "Sources" },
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
              <Link key={l.href} href={l.href} className={active ? "active" : ""}>
                {l.label}
              </Link>
            );
          })}
        </div>
      </nav>
    </header>
  );
}
