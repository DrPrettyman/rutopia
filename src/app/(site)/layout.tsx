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

const menuItem =
  "flex h-full items-center px-2.5 hover:bg-mac-accent hover:text-white focus-visible:bg-mac-accent focus-visible:text-white focus-visible:outline-none";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={chicago.variable}>
      <body className="min-h-dvh antialiased">
        {/* Mac OS 9 menu bar. ComicReader subtracts its height (h-menubar). */}
        <header className="flex h-menubar items-stretch border-y border-t-white border-b-black bg-mac-face px-1.5 font-chicago text-[15px] whitespace-nowrap shadow-[inset_0_-1px_#999] sm:px-2.5">
          <nav aria-label="Main" className="flex items-stretch">
            {/* The Apple menu's spot holds the first frame of the title's "R" computer. */}
            <Link href="/" aria-label="Rutopia home" title="Rutopia" className={`${menuItem} px-2`}>
              <span
                aria-hidden
                className="size-5 bg-[url(/title/R.webp)] bg-no-repeat"
                style={{ backgroundSize: "3700% 100%" }}
              />
            </Link>
            <Link href="/" className={menuItem}>
              Libraries
            </Link>
            <Link href="/bulletin" className={menuItem}>
              Bulletin
            </Link>
          </nav>
          <span className="flex-1" />
          <MenuBarClock />
          {/* The application menu, as the Finder's would be */}
          <span className="hidden items-center gap-1.5 border-l border-[#aaa] pr-1 pl-2.5 sm:flex">
            <Image src="/macos9/harddisk-16.png" alt="" width={16} height={16} className="[image-rendering:pixelated]" />
            Rutopia
          </span>
        </header>
        {children}
      </body>
    </html>
  );
}
