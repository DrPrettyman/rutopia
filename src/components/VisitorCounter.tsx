"use client";

import { useEffect, useState } from "react";

const DIGITS = 6;

/**
 * An old-school odometer hit counter. Counts this visit (once a day per browser,
 * see /api/visits) and shows the total. Renders nothing if the counter isn't
 * configured or fails, so it never leaves a broken box on the page.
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

  return (
    <p className="mt-8 flex items-center justify-center gap-2.5 font-chicago text-sm">
      <span>Visitors</span>
      <span className="mac-inset flex gap-px bg-black p-px" aria-label={count === undefined ? "Loading" : String(count)}>
        {[...digits].map((d, i) => (
          <span
            key={i}
            aria-hidden
            className="flex h-6 w-4 items-center justify-center bg-gradient-to-b from-[#222] via-[#3a3a3a] to-[#111] text-[15px] leading-none text-white tabular-nums"
          >
            {d}
          </span>
        ))}
      </span>
    </p>
  );
}
