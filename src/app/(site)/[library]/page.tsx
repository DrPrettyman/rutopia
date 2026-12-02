import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { EmptyState } from "@/components/EmptyState";
import { FinderIcon, FinderPane, IconGrid, itemCount } from "@/components/Finder";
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
      <Window title={lib.title} closeHref="/libraries" closeLabel="Close (back to Libraries)">
        <Breadcrumbs items={[{ label: "Rutopia", href: "/" }, { label: "Libraries", href: "/libraries" }, { label: lib.title }]} />
        {lib.description && <p className="mb-2 px-1">{lib.description}</p>}
        <FinderPane>
          {lib.series.length === 0 ? (
            <EmptyState>This library is empty.</EmptyState>
          ) : (
            <IconGrid>
              {lib.series.map((s, i) => (
                <FinderIcon key={s._id} href={`/${lib.slug}/${s.slug}`} label={s.title}>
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
                </FinderIcon>
              ))}
            </IconGrid>
          )}
        </FinderPane>
        <StatusBar fields={[itemCount(lib.series.length)]} />
      </Window>
    </main>
  );
}
