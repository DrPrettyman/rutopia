"use client";

import { useSyncExternalStore } from "react";

const subscribe = (tick: () => void) => {
  const id = setInterval(tick, 10_000);
  return () => clearInterval(id);
};
const now = () => new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });

/** The clock in the taskbar's tray. Blank in the server HTML, so it never mismatches on hydration. */
export function TaskbarClock() {
  const time = useSyncExternalStore(subscribe, now, () => "");
  return (
    <span className="win95-field-thin flex h-7 min-w-20 items-center justify-center px-3 text-sm tabular-nums">
      {time}
    </span>
  );
}
