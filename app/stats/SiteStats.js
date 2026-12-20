"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { track, trackPageView } from "./track";

// Counts page views and a few kinds of taps, anonymously (see track.js).
const HELP = /^(tel|sms):|988lifeline\.org|crisistextline\.org|nami\.org\/help/i;
const FORM = /docs\.google\.com\/forms|forms\.gle/i;

export default function SiteStats() {
  const path = usePathname();

  useEffect(() => {
    if (!path || path.startsWith("/admin")) return;
    trackPageView(path);
  }, [path]);

  useEffect(() => {
    const onClick = (e) => {
      const a = e.target instanceof Element ? e.target.closest("a[href]") : null;
      if (!a || a.closest("[data-no-count]")) return;
      const href = a.getAttribute("href") || "";
      const give = a.getAttribute("data-give");
      if (give) track("give", give);
      else if (a.hasAttribute("data-donate")) track("don", "open");
      else if (FORM.test(href)) track("form");
      else if (HELP.test(href)) track("help");
      else if (/^https?:/i.test(href) && new URL(href, location.href).host !== location.host) track("out");
    };
    const onFun = () => track("fun");
    document.addEventListener("click", onClick);
    window.addEventListener("fun:on", onFun);
    return () => {
      document.removeEventListener("click", onClick);
      window.removeEventListener("fun:on", onFun);
    };
  }, []);

  return null;
}
