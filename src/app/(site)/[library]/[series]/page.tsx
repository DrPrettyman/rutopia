import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { EmptyState } from "@/components/EmptyState";
import { FinderIcon, FinderPane, IconGrid, itemCount } from "@/components/Finder";
import { SanityFillImage } from "@/components/SanityImg";
import { StatusBar, Window } from "@/components/Window";
import { sanityFetch } from "@/sanity/lib/client";
import { seriesPathsQuery, seriesQuery } from "@/sanity/lib/queries";
import type { SeriesWithComics } from "@/sanity/lib/types";

type Props = { params: Promise<{ library: string; series: string }> };

export async function generateStaticParams() {
  return (await sanityFetch<{ library: string; series: string }[]>(seriesPathsQuery)) ?? [];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const s = await sanityFetch<SeriesWithComics>(seriesQuery, await params);
  return s ? { title: s.title, description: s.description } : {};
}

export default async function SeriesPage({ params }: Props) {
  const s = await sanityFetch<SeriesWithComics>(seriesQuery, await params);
  if (!s) notFound();

  const libraryHref = `/${s.library.slug}`;
  const base = `${libraryHref}/${s.slug}`;

  return (
    <main className="mx-auto max-w-6xl px-4 py-6 pb-20 sm:px-6 sm:py-10">
      <Window title={s.title} closeHref={libraryHref} closeLabel={`Close (back to ${s.library.title})`}>
        <Breadcrumbs
          items={[
            { label: "Rutopia", href: "/" },
            { label: "Libraries", href: "/libraries" },
            { label: s.library.title, href: libraryHref },
            { label: s.title },
          ]}
        />
        {s.description && <p className="mb-2 px-1">{s.description}</p>}
        <FinderPane>
          {s.comics.length === 0 ? (
            <EmptyState>No comics in this series yet.</EmptyState>
          ) : (
            <IconGrid>
              {s.comics.map((c, i) => (
                <FinderIcon key={c._id} href={`${base}/${c.slug}`} label={c.title}>
                  <span className="relative block aspect-[3/4] overflow-hidden border border-mac-shadow">
                    {c.cover && (
                      <SanityFillImage
                        image={c.cover}
                        alt=""
                        aspect={3 / 4}
                        sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
                        priority={i < 4}
                      />
                    )}
                    {c.issueNumber != null && (
                      // Balloon Help yellow
                      <span className="absolute top-1.5 left-1.5 rounded-sm border border-black bg-mac-balloon px-1.5 font-chicago text-sm">
                        #{c.issueNumber}
                      </span>
                    )}
                  </span>
                </FinderIcon>
              ))}
            </IconGrid>
          )}
        </FinderPane>
        <StatusBar fields={[itemCount(s.comics.length)]} />
      </Window>
    </main>
  );
}
