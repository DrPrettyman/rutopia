import Link from "next/link";
import { Window } from "@/components/Window";

/** A Win95 error dialog. */
export default function NotFound() {
  return (
    <main className="mx-auto max-w-md px-4 py-24">
      <Window title="Error" closeHref="/" closeLabel="Close (back to Rutopia)" bodyClassName="p-4 sm:p-5">
        <div className="flex items-start gap-4">
          <svg viewBox="0 0 32 32" aria-hidden className="size-10 shrink-0">
            <circle cx="16" cy="16" r="14" fill="#e00000" stroke="black" />
            <path d="M10.5 10.5l11 11M21.5 10.5l-11 11" stroke="white" strokeWidth={3.5} />
          </svg>
          <p className="pt-1">
            Rutopia cannot find this page. It doesn&apos;t exist, or hasn&apos;t been published yet.
          </p>
        </div>
        <div className="mt-5 text-center">
          <Link href="/" className="win95-button inline-block min-w-24 px-4 py-1.5">
            OK
          </Link>
        </div>
      </Window>
    </main>
  );
}
