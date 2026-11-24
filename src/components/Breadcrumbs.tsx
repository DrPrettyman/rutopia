import Image from "next/image";
import Link from "next/link";

export type Crumb = { label: string; href?: string };

/** The window's path, the Mac way, e.g. [disk] Rutopia : Superheroes : Jellyman. */
export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav
      aria-label="Breadcrumb"
      className="mb-1 flex items-center gap-2 border border-black bg-mac-face px-2 py-1 text-sm sm:mb-1.5"
    >
      <Image src="/macos9/harddisk-16.png" alt="" width={16} height={16} className="[image-rendering:pixelated]" />
      <ol className="flex min-w-0 flex-1 flex-wrap items-center">
        {items.map((c, i) => (
          <li key={i} className="flex items-center">
            {i > 0 && (
              <span aria-hidden className="px-1.5">
                :
              </span>
            )}
            {c.href ? (
              <Link href={c.href} className="text-mac-link hover:underline">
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
