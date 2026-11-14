import Link from "next/link";

export type Crumb = { label: string; href?: string };

/** Explorer's address bar: the trail shown as a path, e.g. C:\Rutopia\Superheroes\Jellyman. */
export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-1.5 flex items-center gap-2 text-sm">
      <span aria-hidden className="hidden sm:inline">
        Address
      </span>
      <ol className="win95-sunken flex min-w-0 flex-1 flex-wrap items-center bg-white px-2 py-1">
        <li aria-hidden>C:\</li>
        {items.map((c, i) => (
          <li key={i} className="flex items-center">
            {i > 0 && <span aria-hidden>\</span>}
            {c.href ? (
              <Link href={c.href} className="hover:underline">
                {c.label}
              </Link>
            ) : (
              <span aria-current="page">{c.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
