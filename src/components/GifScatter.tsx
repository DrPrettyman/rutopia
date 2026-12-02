"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { RANDOM_GIFS } from "@/components/randomGifs.generated";

export type GifTarget = { href: string; label: string };

type Rect = { x: number; y: number; w: number; h: number };
type Pick = { src: string; w: number; h: number; target: GifTarget };
type Placed = Pick & Rect;

/** Gap kept around the avoided element, between GIFs and from the edges. */
const GAP = 12;
/** How many GIFs: one per target, within these bounds (narrow screens get fewer). */
const COUNT = { narrow: [8, 14], wide: [14, 28] } as const;
/** Free space wanted per pixel of GIF; the area grows downwards until there is this much. */
const ROOMINESS = 3;
const TRIES = 300;

function shuffle<T>(items: readonly T[]): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function overlap(a: Rect, b: Rect, gap = 0) {
  const w = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x) + gap;
  const h = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) + gap;
  return w > 0 && h > 0 ? w * h : 0;
}

/** Random GIFs (no repeats), each linked to a target; every target is used before any repeats. */
function pickGifs(targets: GifTarget[], width: number): Pick[] {
  const [min, max] = width < 640 ? COUNT.narrow : COUNT.wide;
  const count = Math.min(Math.max(targets.length, min), max, RANDOM_GIFS.length);
  const order = shuffle(targets);
  return shuffle(RANDOM_GIFS)
    .slice(0, count)
    .map((gif, i) => ({ ...gif, target: order[i % order.length] }));
}

/**
 * Scatter the GIFs at random over a width × minHeight area, clear of `avoid` and of each other.
 * A GIF from `previous` keeps its spot if that spot still fits, so a resize doesn't reshuffle everything.
 * Returns the positions and the height the area needs.
 */
function layout(picks: Pick[], width: number, minHeight: number, avoid: Rect, previous: Placed[]) {
  const sized = picks.map((p) => {
    // Keep big GIFs under ~40% of a narrow screen.
    const scale = Math.min(1, (width * 0.4) / p.w);
    return { ...p, w: Math.round(p.w * scale), h: Math.round(p.h * scale) };
  });

  // Grow the area below the avoided box until there's room for everything.
  const needed = sized.reduce((sum, p) => sum + (p.w + GAP) * (p.h + GAP), 0) * ROOMINESS;
  const free = (h: number) => width * h - overlap({ x: 0, y: 0, w: width, h }, avoid);
  const height = Math.max(minHeight, Math.ceil(minHeight + Math.max(0, needed - free(minHeight)) / width));

  const blocked: Rect[] = [{ x: avoid.x - GAP, y: avoid.y - GAP, w: avoid.w + 2 * GAP, h: avoid.h + 2 * GAP }];
  const fits = (r: Rect) =>
    r.x >= GAP && r.y >= GAP && r.x + r.w <= width - GAP && r.y + r.h <= height - GAP && !overlap(r, blocked[0]);

  const placed: Placed[] = [];
  // Biggest first: they are the hardest to fit.
  for (const p of [...sized].sort((a, b) => b.w * b.h - a.w * a.h)) {
    const others = blocked.slice(1);
    const cost = (r: Rect) => others.reduce((sum, b) => sum + overlap(r, b, GAP), 0);
    // Keep the previous spot if it still fits and is clear.
    const prev = previous.find((q) => q.src === p.src);
    const kept = prev && { x: prev.x, y: prev.y, w: p.w, h: p.h };
    let best: Rect | null = kept && fits(kept) && cost(kept) === 0 ? kept : null;
    // Otherwise random spots: the first clear one, or the one least on top of the GIFs already placed.
    for (let i = 0, bestCost = best ? 0 : Infinity; bestCost > 0 && i < TRIES; i++) {
      const r = {
        x: GAP + Math.random() * Math.max(0, width - p.w - 2 * GAP),
        y: GAP + Math.random() * Math.max(0, height - p.h - 2 * GAP),
        w: p.w,
        h: p.h,
      };
      if (!fits(r)) continue;
      const c = cost(r);
      if (c < bestCost) [best, bestCost] = [r, c];
    }
    if (!best) continue; // Nowhere outside the avoided box (a tiny screen): leave it out.
    blocked.push(best);
    placed.push({ ...p, ...best });
  }
  return { placed, height };
}

/**
 * Old-web GIFs scattered over the page, each a link to a library or series. Which GIFs and
 * where are chosen after hydration, so every load differs and the page itself stays static.
 * The element inside `children` marked `data-gif-avoid` is kept clear.
 */
export function GifScatter({ targets, children }: { targets: GifTarget[]; children: React.ReactNode }) {
  const container = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<{ placed: Placed[]; height: number } | null>(null);

  useEffect(() => {
    const box = container.current;
    const avoidEl = box?.querySelector<HTMLElement>("[data-gif-avoid]");
    if (!box || !avoidEl || targets.length === 0) return;

    let picks: Pick[] | null = null;
    let previous: Placed[] = [];
    let lastKey = "";
    let frame = 0;

    const run = () => {
      const width = box.clientWidth;
      const outer = box.getBoundingClientRect();
      const a = avoidEl.getBoundingClientRect();
      const avoid = { x: a.left - outer.left, y: a.top - outer.top, w: a.width, h: a.height };
      // Our own height change (below) also triggers the observer: only redo it when the inputs change.
      const key = [width, avoid.x, avoid.y, avoid.w, avoid.h].map(Math.round).join();
      if (key === lastKey) return;
      lastKey = key;
      picks ??= pickGifs(targets, width);
      // The visible area under the menu bar, at the least.
      const minHeight = Math.max(window.innerHeight - outer.top - window.scrollY, avoid.y + avoid.h + GAP);
      const next = layout(picks, width, minHeight, avoid, previous);
      previous = next.placed;
      setState(next);
    };

    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(run);
    });
    observer.observe(box);
    observer.observe(avoidEl);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [targets]);

  return (
    <div ref={container} className="relative overflow-x-clip" style={state ? { minHeight: state.height } : undefined}>
      <div className="relative">{children}</div>
      {state && (
        <nav aria-label="Libraries and series" className="pointer-events-none absolute inset-0">
          {state.placed.map((g) => (
            <Link
              key={g.src}
              href={g.target.href}
              title={g.target.label}
              className="pointer-events-auto absolute block motion-safe:transition-transform motion-safe:hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
              style={{ left: g.x, top: g.y, width: g.w, height: g.h }}
            >
              {/* Plain <img>: animated GIFs straight from /public, no optimisation wanted. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={g.src} alt={g.target.label} width={g.w} height={g.h} draggable={false} className="size-full" />
            </Link>
          ))}
        </nav>
      )}
    </div>
  );
}
