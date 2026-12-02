import type { Metadata } from "next";
import localFont from "next/font/local";
import Link from "next/link";
import { MenuBarClock } from "@/components/MenuBarClock";
import { VisitorCounter } from "@/components/VisitorCounter";
import "./globals.css";

/** Public-domain Chicago lookalike (see fonts/ChicagoFLF-LICENSE.txt), for menus, titles and buttons. */
const chicago = localFont({
  src: "./fonts/ChicagoFLF.ttf",
  variable: "--font-chicagoflf",
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: "Rutopia", template: "%s · Rutopia" },
  description: "Hand-drawn comics from Rutopia.",
};

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={chicago.variable}>
      <body className="min-h-dvh antialiased">
        {/* Mac OS 9 menu bar. ComicReader subtracts its height (h-menubar) and puts the series name in
            #menubar-title, which sits in the true centre on wider screens. */}
        <header className="mac-menubar grid grid-cols-[auto_minmax(0,1fr)_auto] items-stretch px-1.5 sm:grid-cols-[1fr_minmax(0,auto)_1fr] sm:px-2.5">
          <nav aria-label="Main" className="flex items-stretch">
            {/* The Apple menu's spot holds the first frame of the title's "R" computer. */}
            <Link href="/" aria-label="Rutopia home" title="Rutopia" className="mac-menu-item px-2">
              <span
                aria-hidden
                className="size-5 bg-[url(/title/R.webp)] bg-no-repeat"
                style={{ backgroundSize: "3700% 100%" }}
              />
              Home
            </Link>
            <Link href="/libraries" className="mac-menu-item">
              Libraries
            </Link>
            <Link href="/bulletins" className="mac-menu-item">
              Bulletins
            </Link>
          </nav>
          <div id="menubar-title" className="flex min-w-0 items-center justify-center px-2" />
          <div className="flex items-stretch justify-end">
            <MenuBarClock />
            {/* In the application menu's spot, as the Finder's would be */}
            <VisitorCounter />
          </div>
        </header>
        {children}
      </body>
    </html>
  );
}
