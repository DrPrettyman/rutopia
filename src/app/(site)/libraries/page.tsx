import type { Metadata } from "next";
import { LibrariesWindow } from "@/components/LibrariesWindow";
import { sanityFetch } from "@/sanity/lib/client";
import { librariesQuery } from "@/sanity/lib/queries";
import type { LibrarySummary } from "@/sanity/lib/types";

export const metadata: Metadata = { title: "Libraries", description: "Every comic library on Rutopia." };

export default async function LibrariesPage() {
  const libraries = (await sanityFetch<LibrarySummary[]>(librariesQuery)) ?? [];

  return (
    <main className="mx-auto max-w-6xl px-4 py-6 pb-20 sm:px-6 sm:py-10">
      <LibrariesWindow libraries={libraries} standalone />
    </main>
  );
}
