import Link from "next/link";

/**
 * A Mac OS 9 Platinum window: grey frame and a pinstriped title bar with the
 * title centred. The title is the page heading; the close box, when given a
 * closeHref, goes back up a level. The zoom and collapse boxes are decoration.
 */
export function Window({
  title,
  closeHref,
  closeLabel = "Close",
  headingLevel = 1,
  className = "",
  bodyClassName = "",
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
    <section className={`mac-window p-1 sm:p-1.5 ${className}`}>
      <div className="mb-1 flex h-6 shrink-0 items-center gap-1.5 px-0.5 sm:mb-1.5">
        {closeHref && (
          <Link href={closeHref} aria-label={closeLabel} title={closeLabel} className="mac-titlebox size-4" />
        )}
        <span aria-hidden className="mac-stripes h-3.5 min-w-3 flex-1" />
        <Heading className="min-w-0 truncate px-1 font-chicago text-[15px] leading-6 sm:text-base">{title}</Heading>
        <span aria-hidden className="mac-stripes h-3.5 min-w-3 flex-1" />
        <span aria-hidden className="mac-titlebox size-4">
          {/* zoom */}
          <span className="absolute inset-[3px] border border-t-2 border-mac-dark" />
        </span>
        <span aria-hidden className="mac-titlebox size-4">
          {/* collapse (window shade) */}
          <span className="absolute inset-x-px top-[5px] h-1 border-y border-mac-dark" />
        </span>
      </div>
      <div className={bodyClassName}>{children}</div>
    </section>
  );
}

/** Info bar along the bottom of a window: fields separated by thin rules, the first one stretching. */
export function StatusBar({ fields }: { fields: React.ReactNode[] }) {
  return (
    <div className="mt-1 flex border border-mac-shadow bg-mac-face text-sm sm:mt-1.5">
      {fields.map((field, i) => (
        <span
          key={i}
          className={`truncate px-2 py-0.5 ${i === 0 ? "flex-1" : "border-l border-mac-shadow"}`}
        >
          {field}
        </span>
      ))}
    </div>
  );
}
