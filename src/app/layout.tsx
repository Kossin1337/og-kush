import type { Metadata, Viewport } from "next";
import { Fraunces, Instrument_Sans } from "next/font/google";
import Link from "next/link";
import type { ReactNode } from "react";
import Morph from "@/components/layout/Morph";
import AgeGate from "@/components/AgeGate";
import SiteHeader from "@/components/layout/SiteHeader";
import { SITE_URL } from "@/lib/site";
import "./globals.scss";
import styles from "./layout.module.scss";

const display = Fraunces({
  subsets: ["latin", "latin-ext"],
  axes: ["SOFT", "opsz"],
  variable: "--font-display",
});
const body = Instrument_Sans({
  subsets: ["latin", "latin-ext"],
  variable: "--font-body",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "OG Kush: cannabis strains, terpenes and the evidence",
    template: "%s | OG Kush",
  },
  description:
    "Strain chemistry, terpene research and strain history, with a source for every claim.",
  openGraph: { siteName: "OG Kush", type: "website" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#32cd32" };

const FOOTER = [
  {
    title: "Explore",
    links: [
      { href: "/strains", label: "Strains" },
      { href: "/strains/galaxy", label: "Strain galaxy" },
      { href: "/strains/yours", label: "Your jar" },
      { href: "/compare", label: "Compare strains" },
      { href: "/terpenes", label: "Terpenes" },
      { href: "/history", label: "History" },
    ],
  },
  {
    title: "Evidence",
    links: [
      { href: "/research", label: "Research library" },
      { href: "/learn", label: "Guides" },
      { href: "/methodology", label: "How we check facts" },
      { href: "/methodology#corrections", label: "What we corrected" },
    ],
  },
];

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>
        <a className={styles.skip} href="#main">
          Skip to content
        </a>
        <SiteHeader />
        <main id="main">{children}</main>
        <footer className={styles.footer}>
          <div className={styles.columns}>
            <div className={styles.about}>
              <p className={styles.tagline}>
                What is in cannabis, and what research really shows
              </p>
              <p className={styles.notice}>
                This site summarises published research. It is not medical
                advice, and it does not sell cannabis. Talk to a doctor before
                using cannabis for a health condition, and check the law where
                you live.
              </p>
            </div>
            {FOOTER.map(({ title, links }) => (
              <nav key={title} aria-label={title}>
                <h2>{title}</h2>
                <ul>
                  {links.map(({ href, label }) => (
                    <li key={href}>
                      <Link href={href}>{label}</Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
          <span className={styles.wordmark} aria-hidden="true">
            {[..."OG Kush"].map((letter, i) => (
              <span key={i}>{letter}</span>
            ))}
          </span>
        </footer>
        <Morph />
        <AgeGate />
      </body>
    </html>
  );
}
