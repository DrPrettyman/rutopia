import Link from "next/link";
import { EmptyState } from "@/components/EmptyState";
import { FinderIcon, FinderPane, FolderIcon, IconGrid, itemCount } from "@/components/Finder";
import { MessageBox } from "@/components/MessageBox";
import { SanityFillImage } from "@/components/SanityImg";
import { TitleLetters } from "@/components/TitleLetters";
import { VisitorCounter } from "@/components/VisitorCounter";
import { StatusBar, Window } from "@/components/Window";
import { isSanityConfigured } from "@/sanity/env";
import { sanityFetch } from "@/sanity/lib/client";
import { homeMessagesQuery, librariesQuery } from "@/sanity/lib/queries";
import type { HomeMessages, LibrarySummary } from "@/sanity/lib/types";

const MAX_HOME_MESSAGES = 3;

export default async function HomePage() {
  const [librariesResult, home] = await Promise.all([
    sanityFetch<LibrarySummary[]>(librariesQuery),
    sanityFetch<HomeMessages>(homeMessagesQuery),
  ]);
  const libraries = librariesResult ?? [];
  // Pinned message in the top slot, then the newest; three at most.
  const messages = [...(home?.pinned ? [home.pinned] : []), ...(home?.recent ?? [])].slice(0, MAX_HOME_MESSAGES);

  return (
    <main className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
      <section className="pt-8 pb-8 sm:pt-12 sm:pb-10">
        {/* A title-less Mac OS 9 dialog frame around an inset picture area. */}
        <div className="mac-dialog p-2.5 sm:p-3">
          <div className="mac-inset bg-[url(/retro-background-black-and-white.jpeg)] bg-cover bg-bottom px-3 py-8 sm:px-6 sm:py-12">
            <h1>
              <span className="sr-only">Rutopia</span>
              <TitleLetters />
            </h1>
            {messages.length > 0 && (
              <div className="mx-auto mt-6 max-w-2xl space-y-3 sm:mt-10">
                {messages.map((m) => (
                  <MessageBox key={m._id} message={m} />
                ))}
                {(home?.total ?? 0) > messages.length && (
                  <div className="text-right">
                    <Link href="/bulletin" className="mac-button inline-block px-4 py-1">
                      More ›
                    </Link>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      <Window title="Libraries" headingLevel={2}>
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

      <VisitorCounter />
    </main>
  );
}
