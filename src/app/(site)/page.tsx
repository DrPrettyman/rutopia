import Link from "next/link";
import { LibrariesWindow } from "@/components/LibrariesWindow";
import { MessageBox } from "@/components/MessageBox";
import { TitleLetters } from "@/components/TitleLetters";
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

      <LibrariesWindow libraries={libraries} />
    </main>
  );
}
