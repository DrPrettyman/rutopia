import type { Message } from "@/sanity/lib/types";

/** "2026-11-14" → "14 Nov 2026". Read as UTC so the day never shifts with the server's time zone. */
function formatDate(date: string) {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

/** One bulletin message in an inset Platinum text box. */
export function MessageBox({ message }: { message: Message }) {
  return (
    <article className="mac-inset bg-white px-3 py-2">
      {/* Floated so long messages wrap underneath the date. */}
      <span className="float-right ml-3 text-sm text-mac-link">
        {message.pinned ? "Pinned" : <time dateTime={message.date}>{formatDate(message.date)}</time>}
      </span>
      <p className="whitespace-pre-line">
        {message.urgent && <strong className="font-chicago font-normal text-mac-red">URGENT </strong>}
        {message.body}
      </p>
    </article>
  );
}

/** Pinned message first, then the rest newest first (they arrive newest first). */
export function pinnedFirst(messages: Message[]) {
  const pinned = messages.find((m) => m.pinned);
  return pinned ? [pinned, ...messages.filter((m) => m !== pinned)] : messages;
}
