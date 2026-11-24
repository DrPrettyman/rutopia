"use client";

import { useSyncExternalStore } from "react";

const subscribe = (tick: () => void) => {
  const id = setInterval(tick, 10_000);
  return () => clearInterval(id);
};
const now = () => new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });

/** The clock at the right of the menu bar. Blank in the server HTML, so it never mismatches on hydration. */
export function MenuBarClock() {
  const time = useSyncExternalStore(subscribe, now, () => "");
  return <span className="flex min-w-20 items-center justify-end px-2.5 tabular-nums">{time}</span>;
}
