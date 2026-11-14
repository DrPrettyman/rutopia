import Link from "next/link";
import { EmptyState } from "@/components/EmptyState";
import { ExplorerIcon, ExplorerPane, FolderIcon, IconGrid, objectCount } from "@/components/Explorer";
import { SanityFillImage } from "@/components/SanityImg";
import { TitleLetters } from "@/components/TitleLetters";
import { StatusBar, Window } from "@/components/Window";
import { isSanityConfigured } from "@/sanity/env";
import { sanityFetch } from "@/sanity/lib/client";
import { librariesQuery } from "@/sanity/lib/queries";
import type { LibrarySummary } from "@/sanity/lib/types";

export default async function HomePage() {
  const libraries = (await sanityFetch<LibrarySummary[]>(librariesQuery)) ?? [];

  return (
    <main className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
      <section className="pt-8 pb-8 sm:pt-12 sm:pb-10">
        {/* Win95 window: grey raised frame around a sunken picture area. */}
        <div className="win95-raised bg-win-face p-1.5">
          <div className="win95-sunken bg-[url(/retro-background-black-and-white.jpeg)] bg-cover bg-bottom px-3 py-8 sm:px-6 sm:py-12">
            <h1>
              <span className="sr-only">Rutopia</span>
              <TitleLetters />
            </h1>
            <p className="win95-sunken mx-auto mt-6 max-w-2xl bg-win-field px-3 py-2 sm:mt-10">
              Welcome to Rutopia! This is a test message.
            </p>
          </div>
        </div>
      </section>

      <Window title="Libraries" headingLevel={2}>
        <ExplorerPane>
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
                <ExplorerIcon key={lib._id} href={`/${lib.slug}`} label={lib.title} sublabel={lib.description}>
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
                </ExplorerIcon>
              ))}
            </IconGrid>
          )}
        </ExplorerPane>
        <StatusBar fields={[objectCount(libraries.length)]} />
      </Window>
    </main>
  );
}
