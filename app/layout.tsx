import type { Metadata } from "next";
import { Geist_Mono, Jost } from "next/font/google";
import "./globals.css";
import { NAV_SCRIPT } from "@/components/admin/navState";

// Design refresh 2026-12-14: Jost, the open stand-in for GRA's brand face Futura PT (GRA
// guideline: Futura PT Demi/Medium headings, Book subheadings, Light body), and Geist Mono for
// small data labels. Jost keeps the old variable name so every font-family rule follows it.
const jost = Jost({ variable: "--font-open-sans", subsets: ["latin"], display: "swap" });
const mono = Geist_Mono({ variable: "--font-mono", subsets: ["latin"], display: "swap" });

const showSampleBanner = process.env.SHOW_SAMPLE_DATA_BANNER !== "false";

export const metadata: Metadata = {
  title: { default: "Country Index", template: "%s · Country Index" },
  description: "Country scores across five pillars, with the rationale and sources behind each score.",
  // noindex while the data is placeholder (CONTEXT §7)
  robots: showSampleBanner ? { index: false, follow: false } : undefined,
};

// Runs before first paint so the saved theme never flashes. Falls back to the
// visitor's system setting. Storage can throw (private mode) — default to light.
const themeScript = `(function(){try{var t=localStorage.getItem('theme');if(t!=='light'&&t!=='dark'){t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}document.documentElement.dataset.theme=t}catch(e){document.documentElement.dataset.theme='light'}})()`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${jost.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        {/* admin sidebar collapsed state (harmless on public pages: only sets an attribute) */}
        <script dangerouslySetInnerHTML={{ __html: NAV_SCRIPT }} />
      </head>
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
