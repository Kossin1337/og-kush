import type { Metadata, Viewport } from "next";
import { Fraunces, Instrument_Sans } from "next/font/google";
import type { ReactNode } from "react";
import Morph from "@/components/layout/Morph";
import AgeGate from "@/components/AgeGate";
import SiteFooter from "@/components/layout/SiteFooter";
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

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>
        <a className={styles.skip} href="#main">
          Skip to content
        </a>
        <SiteHeader />
        <main id="main">{children}</main>
        <SiteFooter />
        <Morph />
        <AgeGate />
      </body>
    </html>
  );
}
