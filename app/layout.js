import "./globals.css";
import ModeSwitch from "./components/ModeSwitch";
import Nav from "./components/Nav";
import Footer from "./components/Footer";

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
    <html lang="en">
      <body>
        <ModeSwitch />
        <Nav />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
