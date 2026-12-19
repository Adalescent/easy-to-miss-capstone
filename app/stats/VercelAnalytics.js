"use client";

import { useEffect, useState } from "react";
import { Analytics } from "@vercel/analytics/next";
import { countingAllowed } from "./track";

/*
  Vercel Web Analytics (page views and visitors, in the Vercel dashboard's
  Analytics tab). It skips exactly what the site's own counter skips, so the
  two line up: the /admin pages, browsers that ask not to be tracked, devices
  switched off with "Don't count this device", and the owner while signed in.

  It loads on the real site only. On a local test computer (localhost) Vercel's
  script doesn't exist, so it stays off there; tests can switch it on with
  window.__etmVercelAnalytics = true.
*/
function beforeSend(event) {
  try {
    const path = new URL(event.url, window.location.href).pathname;
    if (path.startsWith("/admin") || !countingAllowed()) return null;
    return event;
  } catch {
    return null;
  }
}

const LOCAL = /^(localhost|127\.\d+\.\d+\.\d+|\[::1\]|0\.0\.0\.0)$/;

export default function VercelAnalytics() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    setOn(!LOCAL.test(window.location.hostname) || window.__etmVercelAnalytics === true);
  }, []);
  return on ? <Analytics beforeSend={beforeSend} /> : null;
}
