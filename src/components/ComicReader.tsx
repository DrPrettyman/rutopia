"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { srcSetFor, urlFor } from "@/sanity/lib/image";
import type { Comic, ComicPage } from "@/sanity/lib/types";

/** Zoom steps for the bottom bar's zoom buttons (and the +/- keys). */
const ZOOMS = [1, 1.5, 2, 3, 4];

/** Height taken by the menu bar and the reader's bottom bar (2 × --spacing-menubar), for `sizes`. */
const BARS = "3.5rem";

type Point = { x: number; y: number };
const ORIGIN: Point = { x: 0, y: 0 };
const clampNum = (n: number, max: number) => Math.max(-max, Math.min(max, n));

/**
 * Deep links: /…/comic?p=3 opens on page 3. useSearchParams needs a <Suspense> boundary on a
 * static page; the page renders <ReaderView initialIndex={0}> as the fallback, so the server
 * HTML still contains page 1.
 */
export function ComicReader({ comic }: { comic: Comic }) {
  const p = Number(useSearchParams().get("p"));
  const initialIndex = Number.isInteger(p) && p > 1 ? Math.min(p, comic.pages.length) - 1 : 0;
  return <ReaderView comic={comic} initialIndex={initialIndex} />;
}

/**
 * Full-screen reader: the page fills the space between the menu bar and the bottom bar,
 * letterboxed in grey. Zoomed in, the page can be dragged to pan.
 */
export function ReaderView({ comic, initialIndex }: { comic: Comic; initialIndex: number }) {
  const pages = comic.pages;
  const last = pages.length - 1;
  const seriesHref = `/${comic.library.slug}/${comic.series.slug}`;

  const siblings = comic.seriesComics ?? [];
  const at = siblings.findIndex((c) => c.slug === comic.slug);
  const prevComic = at > 0 ? siblings[at - 1] : undefined;
  const nextComic = at >= 0 ? siblings[at + 1] : undefined;

  const [index, setIndex] = useState(initialIndex);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState<Point>(ORIGIN);
  const [dragging, setDragging] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ id: number; start: Point; pan: Point } | null>(null);
  const touchStart = useRef<Point | null>(null);

  const page = pages[index];
  const canZoom = page._type === "comicImage";

  const go = useCallback(
    (i: number) => {
      const next = Math.max(0, Math.min(last, i));
      if (next === index) return;
      setIndex(next);
      setZoom(1);
      setPan(ORIGIN);
    },
    [index, last],
  );

  /** Keeps the zoomed page covering the stage: it can't be dragged past its own edges. */
  const clampPan = useCallback((p: Point, z: number): Point => {
    const stage = stageRef.current;
    const img = stage?.querySelector<HTMLImageElement>("img[data-current]");
    if (!stage || !img?.naturalWidth) return ORIGIN;
    const W = stage.clientWidth;
    const H = stage.clientHeight;
    const aspect = img.naturalWidth / img.naturalHeight;
    const fitW = Math.min(W, H * aspect);
    const fitH = fitW / aspect;
    return {
      x: clampNum(p.x, Math.max(0, (z * fitW - W) / 2)),
      y: clampNum(p.y, Math.max(0, (z * fitH - H) / 2)),
    };
  }, []);

  /** Zooms about the centre of the screen. */
  const zoomBy = useCallback(
    (step: 1 | -1) => {
      const i = ZOOMS.indexOf(zoom) + step;
      if (!canZoom || i < 0 || i >= ZOOMS.length) return;
      const z = ZOOMS[i];
      setZoom(z);
      setPan((p) => clampPan({ x: (p.x * z) / zoom, y: (p.y * z) / zoom }, z));
    },
    [canZoom, clampPan, zoom],
  );

  // Keep ?p= in sync without adding history entries for every page turn.
  useEffect(() => {
    const url = new URL(window.location.href);
    if (index === 0) url.searchParams.delete("p");
    else url.searchParams.set("p", String(index + 1));
    window.history.replaceState(window.history.state, "", url);
  }, [index]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      // Let arrow keys seek inside a focused video or type in inputs.
      if (t && ["VIDEO", "INPUT", "TEXTAREA"].includes(t.tagName)) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return; // leave browser zoom (⌘+/⌘-) alone
      if (e.key === "ArrowRight") go(index + 1);
      else if (e.key === "ArrowLeft") go(index - 1);
      else if (e.key === "+" || e.key === "=") zoomBy(1);
      else if (e.key === "-") zoomBy(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, index, zoomBy]);

  // Re-fit the pan when the window changes size.
  useEffect(() => {
    const onResize = () => setPan((p) => clampPan(p, zoom));
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [clampPan, zoom]);

  // Zoomed in: click (or touch) and drag to pan.
  const zoomed = zoom > 1;
  const onPointerDown = (e: React.PointerEvent) => {
    if (!zoomed || (e.pointerType === "mouse" && e.button !== 0)) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { id: e.pointerId, start: { x: e.clientX, y: e.clientY }, pan };
    setDragging(true);
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    setPan(clampPan({ x: d.pan.x + e.clientX - d.start.x, y: d.pan.y + e.clientY - d.start.y }, zoom));
  };
  const onPointerUp = (e: React.PointerEvent) => {
    if (drag.current?.id !== e.pointerId) return;
    drag.current = null;
    setDragging(false);
  };

  // Not zoomed: swipe left/right to turn the page.
  const onTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0];
    touchStart.current = zoomed ? null : { x: t.clientX, y: t.clientY };
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    const start = touchStart.current;
    touchStart.current = null;
    if (!start) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) go(index + (dx < 0 ? 1 : -1));
  };

  return (
    // Fills the viewport below the menu bar (h-menubar in the site layout).
    <div className="flex h-[calc(100dvh-var(--spacing-menubar))] flex-col bg-mac-dark">
      <MenuBarTitle>
        <span className="flex h-full min-w-0 items-stretch">
          <Link
            href={seriesHref}
            className="mac-menu-item max-w-[60%] min-w-0 pr-0.5"
            title={`Back to ${comic.series.title}`}
          >
            <span className="truncate">{comic.series.title}</span>
          </Link>
          <span className="flex min-w-0 items-center pr-2.5">
            <span className="truncate">: {comic.title}</span>
          </span>
        </span>
      </MenuBarTitle>

      {/* Stage */}
      <div
        ref={stageRef}
        className={`relative min-h-0 flex-1 overflow-hidden ${zoomed ? (dragging ? "cursor-grabbing" : "cursor-grab") : ""}`}
        style={{ touchAction: zoomed ? "none" : undefined }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        <PageView
          key={page._key}
          page={page}
          index={index}
          zoom={zoom}
          style={{
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
            transition: dragging ? "none" : "transform 150ms ease-out",
          }}
        />

        {/* Preload neighbours with identical srcset/sizes so the browser reuses the same files. */}
        <div hidden aria-hidden>
          {[index - 1, index + 1].map((i) =>
            pages[i] ? <PageView key={pages[i]._key} page={pages[i]} index={i} preloadOnly /> : null,
          )}
        </div>
      </div>

      {/* Bottom bar. On wider screens the page controls sit in the true centre. */}
      <nav
        aria-label="Comic"
        className="mac-menubar flex shrink-0 items-stretch px-1.5 sm:grid sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] sm:px-2.5"
      >
        <div className="flex min-w-0 items-stretch">
          <div className="mr-auto flex min-w-0 items-stretch border-r border-[#aaa] pr-1">
            <Link
              href={seriesHref}
              className="mac-menu-item min-w-0 gap-1.5"
              title={`Back to ${comic.series.title}`}
              aria-label={`Back to ${comic.series.title}`}
            >
              <BackArrow />
              <span className="hidden truncate sm:inline">Back to {comic.series.title}</span>
            </Link>
          </div>
          {prevComic && (
            <Link
              href={`${seriesHref}/${prevComic.slug}`}
              className="mac-menu-item min-w-0 gap-2"
              title={`Previous comic: ${prevComic.title}`}
              aria-label={`Previous comic: ${prevComic.title}`}
            >
              <span className="hidden truncate sm:inline">{prevComic.title}</span>
              <Triangles dir="prev" count={2} />
            </Link>
          )}
        </div>

        <div className="flex min-w-0 flex-1 items-stretch">
          <button
            type="button"
            className="mac-menu-item"
            onClick={() => go(index - 1)}
            disabled={index === 0}
            aria-label="Previous page"
            title="Previous page"
          >
            <Triangles dir="prev" count={1} />
          </button>
          <h1 className="flex min-w-0 flex-1 items-center justify-center gap-3 px-2 font-normal">
            <span className="truncate sm:max-w-[36vw]">{comic.title}</span>
            {pages.length > 1 && (
              <span className="shrink-0 text-mac-dark tabular-nums" aria-live="polite">
                <span className="hidden sm:inline">Page </span>
                {index + 1} of {pages.length}
              </span>
            )}
          </h1>
          <button
            type="button"
            className="mac-menu-item"
            onClick={() => go(index + 1)}
            disabled={index === last}
            aria-label="Next page"
            title="Next page"
          >
            <Triangles dir="next" count={1} />
          </button>
        </div>

        <div className="flex min-w-0 items-stretch">
          {nextComic && (
            <Link
              href={`${seriesHref}/${nextComic.slug}`}
              className="mac-menu-item min-w-0 gap-2"
              title={`Next comic: ${nextComic.title}`}
              aria-label={`Next comic: ${nextComic.title}`}
            >
              <Triangles dir="next" count={2} />
              <span className="hidden truncate sm:inline">{nextComic.title}</span>
            </Link>
          )}
          <div className="ml-auto flex shrink-0 items-stretch border-l border-[#aaa] pl-1">
            <button
              type="button"
              className="mac-menu-item px-2"
              onClick={() => zoomBy(-1)}
              disabled={!canZoom || zoom === ZOOMS[0]}
              aria-label="Zoom out"
              title="Zoom out (−)"
            >
              <Magnifier plus={false} />
            </button>
            <button
              type="button"
              className="mac-menu-item px-2"
              onClick={() => zoomBy(1)}
              disabled={!canZoom || zoom === ZOOMS[ZOOMS.length - 1]}
              aria-label="Zoom in"
              title="Zoom in (+)"
            >
              <Magnifier plus />
            </button>
            <a
              href={downloadUrl(page, `${comic.slug}-page-${index + 1}`)}
              download
              className="mac-menu-item px-2"
              aria-label={`Download page ${index + 1}`}
              title="Download this page"
            >
              <DownloadIcon />
            </a>
          </div>
        </div>
      </nav>
    </div>
  );
}

/** Renders its children into the centre of the site's menu bar (#menubar-title in the layout). */
const noSubscribe = () => () => {};
function MenuBarTitle({ children }: { children: React.ReactNode }) {
  const slot = useSyncExternalStore(
    noSubscribe,
    () => document.getElementById("menubar-title"),
    () => null,
  );
  return slot ? createPortal(children, slot) : null;
}

function PageView({
  page,
  index,
  zoom = 1,
  style,
  preloadOnly,
}: {
  page: ComicPage;
  index: number;
  zoom?: number;
  style?: React.CSSProperties;
  preloadOnly?: boolean;
}) {
  if (page._type === "comicVideo") {
    if (preloadOnly) return null; // don't pull video bytes for pages the reader may never reach
    return (
      <figure className="flex h-full w-full flex-col items-center justify-center">
        <video
          className="max-h-full max-w-full bg-black"
          controls
          playsInline
          preload="metadata"
          poster={page.poster ? urlFor(page.poster).width(1600).fit("max").url() : undefined}
        >
          <source src={page.url} type={page.mimeType} />
        </video>
        {page.caption && <figcaption className="mt-2 text-sm text-white">{page.caption}</figcaption>}
      </figure>
    );
  }

  const dims = page.image.asset.metadata?.dimensions;
  // The page is fitted to the stage, so its on-screen width is the smaller of the viewport width and
  // the stage height × the page's aspect ratio; zooming multiplies that.
  const aspect = dims?.aspectRatio ?? 0.75;
  const sizes = `calc(${zoom} * min(100vw, (100vh - ${BARS}) * ${aspect.toFixed(4)}))`;
  return (
    // Plain <img>: we want srcset straight from Sanity's CDN and exact control over
    // preloading, which next/image doesn't give us here.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={urlFor(page.image).width(1280).fit("max").quality(85).url()}
      srcSet={srcSetFor(page.image)}
      sizes={sizes}
      width={dims?.width}
      height={dims?.height}
      alt={page.alt || `Page ${index + 1}`}
      loading="eager"
      fetchPriority={preloadOnly ? "low" : "high"}
      decoding="async"
      draggable={false}
      data-current={preloadOnly ? undefined : ""}
      style={preloadOnly ? undefined : style}
      className={preloadOnly ? undefined : "h-full w-full object-contain select-none"}
    />
  );
}

/** Solid triangles like Platinum's scroll arrows: one for a page, two for a whole comic. */
function Triangles({ dir, count }: { dir: "prev" | "next"; count: 1 | 2 }) {
  const d = dir === "prev" ? "M8 1v10L2 6z" : "M2 1v10l6-5z";
  return (
    <svg
      viewBox={`0 0 ${count === 1 ? 10 : 16} 12`}
      aria-hidden
      className={`h-3 shrink-0 ${count === 1 ? "w-2.5" : "w-4"}`}
      fill="currentColor"
    >
      <path d={d} />
      {count === 2 && <path d={d} transform="translate(6 0)" />}
    </svg>
  );
}

/**
 * The page's original file (full resolution, untouched) from Sanity's CDN. `?dl=` makes the CDN
 * send it as an attachment, since the `download` attribute is ignored for cross-origin links.
 */
function downloadUrl(page: ComicPage, name: string) {
  const url = page._type === "comicImage" ? page.image.asset.url : page.url;
  const ext = url.split("?")[0].split(".").pop();
  return `${url}?dl=${encodeURIComponent(ext ? `${name}.${ext}` : name)}`;
}

/** Left-pointing arrow for the back button. */
function BackArrow() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden className="size-4 shrink-0" fill="currentColor">
      <path d="M1 8l6-6v4h8v4H7v4z" />
    </svg>
  );
}

/** Arrow down into a tray. */
function DownloadIcon() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden className="size-4" fill="currentColor">
      <path d="M7 1h2v7h3l-4 4.5L4 8h3z" />
      <path d="M1 11h2v3h10v-3h2v5H1z" />
    </svg>
  );
}

function Magnifier({ plus }: { plus: boolean }) {
  return (
    <svg viewBox="0 0 16 16" aria-hidden className="size-4" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="6.5" cy="6.5" r="4.75" />
      <path d="M10 10l4.5 4.5" strokeWidth="2.25" />
      <path d={plus ? "M4 6.5h5M6.5 4v5" : "M4 6.5h5"} />
    </svg>
  );
}
