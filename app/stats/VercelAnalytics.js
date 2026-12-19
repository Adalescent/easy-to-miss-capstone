"use client";

import { Analytics } from "@vercel/analytics/next";
import { countingAllowed } from "./track";

/*
  Vercel Web Analytics (page views and visitors, in the Vercel dashboard's
  Analytics tab). It skips exactly what the site's own counter skips, so the
  two line up: the /admin pages, browsers that ask not to be tracked, devices
  switched off with "Don't count this device", and the owner while signed in.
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

export default function VercelAnalytics() {
  return <Analytics beforeSend={beforeSend} />;
}
