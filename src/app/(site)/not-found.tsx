import Link from "next/link";

/** A Mac OS 9 stop alert: no title bar, a stop icon, and a default OK button. */
export default function NotFound() {
  return (
    <main className="mx-auto max-w-md px-4 py-24">
      <section role="alert" className="mac-dialog px-6 pt-6 pb-5">
        <div className="flex items-start gap-5">
          {/* Stop sign */}
          <svg viewBox="0 0 32 32" aria-hidden className="size-10 shrink-0">
            <path d="M10 1h12l9 9v12l-9 9H10l-9-9V10z" fill="#d00000" stroke="black" />
            <path d="M10.5 3h11L29 10.5v11L21.5 29h-11L3 21.5v-11z" fill="none" stroke="white" strokeOpacity={0.6} />
            <path d="M14 8h4l-.6 11h-2.8zM14 22h4v4h-4z" fill="white" />
          </svg>
          <div className="pt-0.5">
            <h1 className="mb-1.5 font-chicago">Page not found</h1>
            <p>Rutopia cannot find this page. It doesn&apos;t exist, or hasn&apos;t been published yet.</p>
          </div>
        </div>
        <div className="mt-6 text-right">
          <Link href="/" className="mac-button mac-button-default inline-block min-w-20 px-4 py-1 text-center">
            OK
          </Link>
        </div>
      </section>
    </main>
  );
}
