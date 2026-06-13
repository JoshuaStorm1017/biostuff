import type { Metadata } from "next";
import {
  Inter,
  Space_Grotesk,
  Fraunces,
  JetBrains_Mono,
  Quicksand,
  Bricolage_Grotesque,
} from "next/font/google";
import "./globals.css";

// Fonts the bio-page themes reference. Loaded once, self-hosted by Next at
// build time → no runtime requests to Google (keeps the page private + fast).
const inter = Inter({ subsets: ["latin"], variable: "--bio-inter", display: "swap" });
const grotesk = Space_Grotesk({ subsets: ["latin"], variable: "--bio-grotesk", display: "swap" });
const fraunces = Fraunces({ subsets: ["latin"], variable: "--bio-fraunces", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--bio-mono", display: "swap" });
const quicksand = Quicksand({ subsets: ["latin"], variable: "--bio-quicksand", display: "swap" });
const bricolage = Bricolage_Grotesque({ subsets: ["latin"], variable: "--bio-bricolage", display: "swap" });

export const metadata: Metadata = {
  title: { default: "BioStuff — your link-in-bio, self-hosted", template: "%s" },
  description:
    "A free, open-source Linktree alternative. Full theming, per-link analytics, email capture, scheduling and QR — every feature free, no branding, no commission, un-suspendable.",
};

const fontVars = [
  inter.variable,
  grotesk.variable,
  fraunces.variable,
  mono.variable,
  quicksand.variable,
  bricolage.variable,
].join(" ");

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={fontVars}>{children}</body>
    </html>
  );
}
