import type { Metadata } from "next";
import localFont from "next/font/local";
import Image from "next/image";
import Link from "next/link";
import { MenuBarClock } from "@/components/MenuBarClock";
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
            </Link>
            <Link href="/" className="mac-menu-item">
              Libraries
            </Link>
            <Link href="/bulletin" className="mac-menu-item">
              Bulletin
            </Link>
          </nav>
          <div id="menubar-title" className="flex min-w-0 items-center justify-center px-2" />
          <div className="flex items-stretch justify-end">
            <MenuBarClock />
            {/* The application menu, as the Finder's would be */}
            <span className="hidden items-center gap-1.5 border-l border-[#aaa] pr-1 pl-2.5 sm:flex">
              <Image src="/macos9/harddisk-16.png" alt="" width={16} height={16} className="[image-rendering:pixelated]" />
              Rutopia
            </span>
          </div>
        </header>
        {children}
      </body>
    </html>
  );
}
