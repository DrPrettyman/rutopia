import type { Metadata } from "next";
import Link from "next/link";
import { TaskbarClock } from "@/components/TaskbarClock";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Rutopia", template: "%s · Rutopia" },
  description: "Hand-drawn comics from Rutopia.",
};

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-dvh antialiased">
        {/* Win95-style taskbar. Its height (h-10) is subtracted in ComicReader. */}
        <header className="win95-raised flex h-10 items-center justify-between bg-win-face px-1.5">
          <Link href="/" className="win95-button flex h-7 items-center gap-1.5 px-2 font-bold">
            {/* First frame of the title's "R" computer */}
            <span
              aria-hidden
              className="size-5 bg-[url(/title/R.webp)] bg-no-repeat"
              style={{ backgroundSize: "3700% 100%" }}
            />
            Rutopia
          </Link>
          <TaskbarClock />
        </header>
        {children}
      </body>
    </html>
  );
}
