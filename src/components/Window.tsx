import Link from "next/link";

/**
 * A Windows 95 window: raised grey frame and navy title bar. The title is the
 * page heading; the ✕ button, when given a closeHref, goes back up a level.
 */
export function Window({
  title,
  closeHref,
  closeLabel = "Close",
  headingLevel = 1,
  className = "",
  bodyClassName = "p-1.5 sm:p-2",
  children,
}: {
  title: React.ReactNode;
  closeHref?: string;
  closeLabel?: string;
  headingLevel?: 1 | 2;
  className?: string;
  bodyClassName?: string;
  children: React.ReactNode;
}) {
  const Heading = headingLevel === 1 ? "h1" : "h2";
  return (
    <section className={`win95-raised bg-win-face p-[3px] ${className}`}>
      <div className="flex h-8 shrink-0 items-center gap-2 bg-win-navy pr-1 pl-2 text-white">
        <Heading className="min-w-0 flex-1 truncate font-bold sm:text-lg">{title}</Heading>
        {closeHref && (
          <Link
            href={closeHref}
            aria-label={closeLabel}
            title={closeLabel}
            className="win95-button grid h-6 w-7 shrink-0 place-items-center"
          >
            <svg viewBox="0 0 8 8" aria-hidden className="size-2.5" shapeRendering="crispEdges">
              <path d="M1 1l6 6M7 1l-6 6" stroke="currentColor" strokeWidth={1.75} />
            </svg>
          </Link>
        )}
      </div>
      <div className={bodyClassName}>{children}</div>
    </section>
  );
}

/** Row of sunken status-bar fields along the bottom of a window; the first one stretches. */
export function StatusBar({ fields }: { fields: React.ReactNode[] }) {
  return (
    <div className="mt-1.5 flex gap-1 text-sm">
      {fields.map((field, i) => (
        <span key={i} className={`win95-field-thin truncate px-2 py-0.5 ${i === 0 ? "flex-1" : ""}`}>
          {field}
        </span>
      ))}
    </div>
  );
}
