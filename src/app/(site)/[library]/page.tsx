import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { EmptyState } from "@/components/EmptyState";
import { ExplorerIcon, ExplorerPane, IconGrid, objectCount } from "@/components/Explorer";
import { SanityFillImage } from "@/components/SanityImg";
import { StatusBar, Window } from "@/components/Window";
import { sanityFetch } from "@/sanity/lib/client";
import { libraryPathsQuery, libraryQuery } from "@/sanity/lib/queries";
import type { LibraryWithSeries } from "@/sanity/lib/types";

type Props = { params: Promise<{ library: string }> };

export async function generateStaticParams() {
  return (await sanityFetch<{ library: string }[]>(libraryPathsQuery)) ?? [];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lib = await sanityFetch<LibraryWithSeries>(libraryQuery, await params);
  return lib ? { title: lib.title, description: lib.description } : {};
}

export default async function LibraryPage({ params }: Props) {
  const lib = await sanityFetch<LibraryWithSeries>(libraryQuery, await params);
  if (!lib) notFound();

  return (
    <main className="mx-auto max-w-6xl px-4 py-6 pb-20 sm:px-6 sm:py-10">
      <Window title={lib.title} closeHref="/" closeLabel="Close (back to Rutopia)">
        <Breadcrumbs items={[{ label: "Rutopia", href: "/" }, { label: lib.title }]} />
        {lib.description && <p className="mb-2 px-1">{lib.description}</p>}
        <ExplorerPane>
          {lib.series.length === 0 ? (
            <EmptyState>This library is empty.</EmptyState>
          ) : (
            <IconGrid>
              {lib.series.map((s, i) => (
                <ExplorerIcon key={s._id} href={`/${lib.slug}/${s.slug}`} label={s.title}>
                  <span className="relative block aspect-square overflow-hidden">
                    {s.icon && (
                      <SanityFillImage
                        image={s.icon}
                        alt=""
                        aspect={1}
                        sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
                        priority={i < 4}
                      />
                    )}
                  </span>
                </ExplorerIcon>
              ))}
            </IconGrid>
          )}
        </ExplorerPane>
        <StatusBar fields={[objectCount(lib.series.length)]} />
      </Window>
    </main>
  );
}
