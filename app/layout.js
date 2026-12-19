import "./globals.css";
import "./fun/fun.css";
import FunProvider from "./fun/FunProvider";
import FunEffects from "./fun/FunEffects";
import FunPanel from "./fun/FunPanel";
import AutumnScene from "./fun/AutumnScene";
import StickerLayer from "./stickers/StickerLayer";
import { ProfileBanner, ProfileSidebar } from "./fun/premium/ProfileChrome";
import { BOOT_SCRIPT } from "./fun/prefs";
import ModeSwitch from "./components/ModeSwitch";
import Nav from "./components/Nav";
import Footer from "./components/Footer";
import SiteStats from "./stats/SiteStats";
import VercelAnalytics from "./stats/VercelAnalytics";

export const metadata = {
  title: {
    default: "Easy to Miss — Subtle & Hidden Mental Disorders",
    template: "%s — Easy to Miss",
  },
  description:
    "A capstone project on the mental disorders that often go unnoticed: how to recognize overlooked signs, understand them, and find support.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Restores a returning visitor's fun-mode theme before the first paint (no flash). */}
        <script dangerouslySetInnerHTML={{ __html: BOOT_SCRIPT }} />
      </head>
      <body>
        <FunProvider>
          <ModeSwitch />
          {/* site-frame and site-body only shape the page in the Sprinkle Profile theme; otherwise they have no box at all */}
          <div className="site-frame">
            <ProfileBanner />
            <Nav />
            <AutumnScene />
            <div className="site-body">
              <main>{children}</main>
              <ProfileSidebar />
            </div>
            <StickerLayer />
            <Footer />
          </div>
          <FunPanel />
          <FunEffects />
          <SiteStats />
          {/* only on Vercel, where its script lives (VERCEL is set there) */}
          {process.env.VERCEL || process.env.ETM_TEST_VERCEL_ANALYTICS ? <VercelAnalytics /> : null}
        </FunProvider>
      </body>
    </html>
  );
}
