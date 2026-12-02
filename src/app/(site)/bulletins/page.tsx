import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { MessageBox, pinnedFirst } from "@/components/MessageBox";
import { StatusBar, Window } from "@/components/Window";
import { sanityFetch } from "@/sanity/lib/client";
import { allMessagesQuery } from "@/sanity/lib/queries";
import type { Message } from "@/sanity/lib/types";

export const metadata: Metadata = { title: "Bulletins", description: "News and messages from Rutopia." };

export default async function BulletinsPage() {
  const messages = pinnedFirst((await sanityFetch<Message[]>(allMessagesQuery)) ?? []);

  return (
    <main className="mx-auto max-w-3xl px-4 py-6 pb-20 sm:px-6 sm:py-10">
      <Window title="Bulletins" closeHref="/" closeLabel="Close (back to Rutopia)">
        <Breadcrumbs items={[{ label: "Rutopia", href: "/" }, { label: "Bulletins" }]} />
        {messages.length === 0 ? (
          <p className="mac-inset bg-white px-3 py-10 text-center">No messages yet.</p>
        ) : (
          <div className="space-y-3">
            {messages.map((m) => (
              <MessageBox key={m._id} message={m} />
            ))}
          </div>
        )}
        <StatusBar fields={[messages.length === 1 ? "1 message" : `${messages.length} messages`]} />
      </Window>
    </main>
  );
}
