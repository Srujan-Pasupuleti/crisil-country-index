import type { Metadata } from "next";
import { Open_Sans } from "next/font/google";
import "./globals.css";
import { NAV_SCRIPT } from "@/components/admin/navState";

const openSans = Open_Sans({ variable: "--font-open-sans", subsets: ["latin"], display: "swap" });

const showSampleBanner = process.env.SHOW_SAMPLE_DATA_BANNER !== "false";

export const metadata: Metadata = {
  title: { default: "Country Index", template: "%s · Country Index" },
  description: "Country scores across five pillars, with the rationale and sources behind each score.",
  // noindex while the data is placeholder (CONTEXT §7)
  robots: showSampleBanner ? { index: false, follow: false } : undefined,
};

// Runs before first paint so the saved theme never flashes. Saved in localStorage; where storage is
// blocked or reset per page, the artifact preview passes the choice as window.__themeHint (from the
// page address); falls back to the visitor's system
// setting, and to light if storage is blocked. (Ideation 2 was light-only from 2026-12-14; the
// light/dark switch came back with its dark design on 2026-12-18.) When motion is allowed,
// html.i2-motion lets the hero's intro start hidden (globals.css "Ideation 2"); if the hero's
// script never runs, the class is dropped again after 4 s so nothing stays hidden.
const themeScript = `(function(){var d=document.documentElement;var t=null;try{t=localStorage.getItem('theme')}catch(e){}if(t!=='light'&&t!=='dark'){t=window.__themeHint==='dark'||window.__themeHint==='light'?window.__themeHint:null}if(!t){try{t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}catch(e){t='light'}}d.dataset.theme=t;try{if(!matchMedia('(prefers-reduced-motion: reduce)').matches){d.classList.add('i2-motion');setTimeout(function(){if(!window.__i2hero)d.classList.remove('i2-motion')},4000)}}catch(e){}})()`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={openSans.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        {/* admin sidebar collapsed state (harmless on public pages: only sets an attribute) */}
        <script dangerouslySetInnerHTML={{ __html: NAV_SCRIPT }} />
      </head>
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
