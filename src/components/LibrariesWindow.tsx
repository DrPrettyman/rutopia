import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { EmptyState } from "@/components/EmptyState";
import { FinderIcon, FinderPane, FolderIcon, IconGrid, itemCount } from "@/components/Finder";
import { SanityFillImage } from "@/components/SanityImg";
import { StatusBar, Window } from "@/components/Window";
import { isSanityConfigured } from "@/sanity/env";
import type { LibrarySummary } from "@/sanity/lib/types";

/**
 * The Finder window of every library, shown on the homepage (under the title) and
 * on its own at /libraries, where it is a top-level window with a close box and path.
 */
export function LibrariesWindow({ libraries, standalone = false }: { libraries: LibrarySummary[]; standalone?: boolean }) {
  return (
    <Window
      title="Libraries"
      headingLevel={standalone ? 1 : 2}
      {...(standalone && { closeHref: "/", closeLabel: "Close (back to Rutopia)" })}
    >
      {standalone && <Breadcrumbs items={[{ label: "Rutopia", href: "/" }, { label: "Libraries" }]} />}
      <FinderPane>
        {libraries.length === 0 ? (
          <EmptyState>
            {isSanityConfigured ? (
              <>No libraries yet. Add one in the <Link href="/studio" className="underline">Studio</Link>.</>
            ) : (
              <>Sanity isn&apos;t connected yet. Set NEXT_PUBLIC_SANITY_PROJECT_ID in .env.local.</>
            )}
          </EmptyState>
        ) : (
          <IconGrid>
            {libraries.map((lib, i) => (
              <FinderIcon key={lib._id} href={`/${lib.slug}`} label={lib.title} sublabel={lib.description}>
                {lib.icon ? (
                  <span className="relative block aspect-square overflow-hidden">
                    <SanityFillImage
                      image={lib.icon}
                      alt=""
                      aspect={1}
                      sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
                      priority={i < 4}
                    />
                  </span>
                ) : (
                  <FolderIcon colour={lib.colour} />
                )}
              </FinderIcon>
            ))}
          </IconGrid>
        )}
      </FinderPane>
      <StatusBar fields={[itemCount(libraries.length)]} />
    </Window>
  );
}
