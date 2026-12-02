"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

const DIGITS = 6;

/**
 * An old-school odometer hit counter, sitting in the menu bar where the Finder's
 * application menu would be. Counts this visit (once a day per browser, see
 * /api/visits) and shows the total. Renders nothing if the counter isn't
 * configured or fails, so it never leaves a broken box behind.
 */
export function VisitorCounter() {
  const [count, setCount] = useState<number | null | undefined>(undefined); // undefined = loading, null = hidden

  useEffect(() => {
    let cancelled = false;
    fetch("/api/visits", { method: "POST" })
      .then((res) => (res.status === 200 ? res.json() : null))
      .then((data: { count?: number } | null) => !cancelled && setCount(data?.count ?? null))
      .catch(() => !cancelled && setCount(null));
    return () => {
      cancelled = true;
    };
  }, []);

  if (count === null) return null;

  const digits = count === undefined ? "-".repeat(DIGITS) : String(count).padStart(DIGITS, "0");
  const label = count === undefined ? "Visitors" : `${count.toLocaleString()} visitors`;

  return (
    <span
      title={label}
      aria-label={label}
      role="img"
      className="hidden items-center gap-1.5 border-l border-[#aaa] pr-1 pl-2.5 sm:flex"
    >
      <Image src="/macos9/harddisk-16.png" alt="" width={16} height={16} className="[image-rendering:pixelated]" />
      <span aria-hidden className="mac-inset flex gap-px bg-black p-px">
        {[...digits].map((d, i) => (
          <span
            key={i}
            className="flex h-[18px] w-3 items-center justify-center bg-gradient-to-b from-[#222] via-[#3a3a3a] to-[#111] text-[13px] leading-none text-white tabular-nums"
          >
            {d}
          </span>
        ))}
      </span>
    </span>
  );
}
