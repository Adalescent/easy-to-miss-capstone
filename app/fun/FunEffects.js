"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { useFun } from "./FunProvider";
import { play } from "./sounds";

/*
  The moving parts of fun mode (nothing here runs while the mode is off):

  - click sparkles and optional click sounds
  - an optional "whoosh" when you change pages
  - a reading-progress bar along the top
  - cards and sections that pop in as you scroll down to them

  Sparkles and pop-ins only happen in "Lively" motion. They switch off by
  themselves when the visitor's device asks for reduced motion.
*/

const CLICKABLE = "a[href], button, [role='switch'], summary, label.opt, .mode-label";
const REVEAL = "main .card, main .entry, main .stat, main .steps li, main .callout, main .survey-card, main .ref-list li";

function burst(x, y, host, count) {
  if (!host || host.childElementCount > 70) return;
  const colors = ["var(--f-bright)", "var(--f-bright-2)", "var(--amber)"];
  for (let i = 0; i < count; i++) {
    const spark = document.createElement("span");
    spark.className = "fun-spark";
    const angle = (Math.PI * 2 * i) / count + Math.random() * 0.7;
    const distance = 30 + Math.random() * 44;
    spark.style.left = `${x}px`;
    spark.style.top = `${y}px`;
    spark.style.setProperty("--dx", `${Math.cos(angle) * distance}px`);
    spark.style.setProperty("--dy", `${Math.sin(angle) * distance}px`);
    spark.style.setProperty("--rot", `${Math.floor(Math.random() * 360)}deg`);
    spark.style.background = colors[i % colors.length];
    host.appendChild(spark);
    window.setTimeout(() => spark.remove(), 850);
  }
}

export default function FunEffects() {
  const { prefs, motion } = useFun();
  const pathname = usePathname();
  const on = prefs.on;
  const sound = on && prefs.sound;
  const lively = on && motion === "lively";
  const fxRef = useRef(null);

  // Keep track of how tall the sticky menu is (it can wrap onto two lines), so links to a spot
  // on a page land just below it in fun mode (fun.css uses --etm-header-h).
  useEffect(() => {
    if (!on) return undefined;
    const header = document.querySelector(".site-header");
    if (!header || typeof ResizeObserver === "undefined") return undefined;
    const root = document.documentElement;
    const set = () => root.style.setProperty("--etm-header-h", `${Math.round(header.getBoundingClientRect().height)}px`);
    set();
    const ro = new ResizeObserver(set);
    ro.observe(header);
    return () => { ro.disconnect(); root.style.removeProperty("--etm-header-h"); };
  }, [on]);
  const barRef = useRef(null);
  const firstPath = useRef(true);

  // Clicks: sparkles and sounds.
  useEffect(() => {
    if (!on) return undefined;
    let last = 0;
    const onClick = (e) => {
      const el = e.target instanceof Element ? e.target.closest(CLICKABLE) : null;
      if (!el || el.disabled) return;
      // Silent zones (like the mini-games) are checked along the path the click took,
      // because the control may already have been removed from the page by now.
      if (e.composedPath().some((n) => n instanceof Element && n.hasAttribute("data-fun-silent"))) return;
      const now = performance.now();
      if (now - last < 90) return;
      last = now;
      if (sound) play(el.closest(".nav-links, .brand") ? "tab" : "pop");
      if (lively) {
        let x = e.clientX;
        let y = e.clientY;
        if (!x && !y) {
          // keyboard activation has no pointer position: use the middle of the control
          if (!el.isConnected) return; // ...unless the control was just removed
          const r = el.getBoundingClientRect();
          x = r.left + r.width / 2;
          y = r.top + r.height / 2;
        }
        burst(x, y, fxRef.current, 9);
      }
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [on, sound, lively]);

  // Turning the mode on: a bigger burst from the switch, and a little jingle if sound is enabled.
  useEffect(() => {
    const onTurnedOn = () => {
      window.setTimeout(() => {
        if (prefs.sound) play("on");
        if (motion === "lively") {
          const track = document.querySelector(".mode-track");
          if (!track) return;
          const r = track.getBoundingClientRect();
          burst(r.left + r.width / 2, r.top + r.height / 2, fxRef.current, 18);
        }
      }, 60);
    };
    window.addEventListener("fun:on", onTurnedOn);
    return () => window.removeEventListener("fun:on", onTurnedOn);
  }, [prefs.sound, motion]);

  // Sparkles asked for by the games (see useFx.js).
  useEffect(() => {
    const onBurst = (e) => {
      if (!lively || !e.detail) return;
      burst(e.detail.x, e.detail.y, fxRef.current, e.detail.count || 12);
    };
    window.addEventListener("fun:burst", onBurst);
    return () => window.removeEventListener("fun:burst", onBurst);
  }, [lively]);

  // Changing pages.
  useEffect(() => {
    if (firstPath.current) {
      firstPath.current = false;
      return;
    }
    if (sound) play("whoosh");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  // Reading progress bar.
  useEffect(() => {
    if (!on) return undefined;
    let frame = 0;
    const update = () => {
      frame = 0;
      const bar = barRef.current;
      if (!bar) return;
      const page = document.documentElement;
      const max = page.scrollHeight - page.clientHeight;
      bar.style.transform = `scaleX(${max > 0 ? Math.min(1, window.scrollY / max) : 0})`;
    };
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [on, pathname]);

  // Cards and sections pop in as they scroll into view (only ones that start below the screen).
  useEffect(() => {
    if (!lively || typeof IntersectionObserver === "undefined") return undefined;
    const targets = Array.from(document.querySelectorAll(REVEAL)).filter(
      (el) => el.getBoundingClientRect().top > window.innerHeight * 0.92
    );
    if (!targets.length) return undefined;

    let fired = false;
    const observer = new IntersectionObserver(
      (entries) => {
        fired = true;
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          observer.unobserve(el);
          el.classList.add("fun-in");
          const finish = () => {
            el.classList.remove("fun-reveal", "fun-in");
            el.removeEventListener("animationend", onEnd);
          };
          const onEnd = (e) => {
            if (e.target === el) finish();
          };
          el.addEventListener("animationend", onEnd);
          // never leave a card hidden, even if the animation event never arrives
          window.setTimeout(finish, 1000);
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );
    targets.forEach((el) => {
      el.classList.add("fun-reveal");
      observer.observe(el);
    });
    // Safety net: if the observer never reports back, never leave anything hidden.
    const failsafe = window.setTimeout(() => {
      if (!fired) targets.forEach((el) => el.classList.remove("fun-reveal"));
    }, 1500);

    return () => {
      window.clearTimeout(failsafe);
      observer.disconnect();
      targets.forEach((el) => el.classList.remove("fun-reveal", "fun-in"));
    };
  }, [lively, pathname]);

  return (
    <>
      <div ref={fxRef} className="fun-fx" aria-hidden="true" />
      {on ? (
        <div className="fun-progress" aria-hidden="true">
          <div ref={barRef} className="fun-progress-bar" />
        </div>
      ) : null}
    </>
  );
}
