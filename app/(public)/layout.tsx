import { ClosingSection } from "@/components/public/ClosingSection";
import { I2Motion } from "@/components/i2/I2Motion";
import { ThemeToggle } from "@/components/public/ThemeToggle";
import { AdminShortcut } from "@/components/public/AdminShortcut";
import { PreviewBar } from "@/components/public/PreviewBar";

/* No site header or footer: the public site is embedded in a host page (iframe), which
 * provides its own chrome. Each page carries the sample-data notice in its own header;
 * the closing card (methodology introduction) ends every page. The per-page disclaimer
 * was removed at the client's request, and the methodology page's Disclaimer section on 2026-12-18. */
export default function PublicLayout({ children }: LayoutProps<"/">) {
  return (
    // Ideation 2: the .i2 scope (globals.css "Ideation 2") and its GSAP motion layer; the
    // light/dark switch floats bottom right (back 2026-12-18, with the dark design)
    <div className="i2 flex min-h-dvh flex-col">
      <I2Motion />
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-ink focus:px-4 focus:py-2 focus:text-bg">Skip to content</a>

      <PreviewBar />
      <main id="main" className="flex-1">{children}</main>

      <ClosingSection />
      <ThemeToggle />
      <AdminShortcut />
    </div>
  );
}
