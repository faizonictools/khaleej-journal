import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto grid max-w-2xl place-items-center px-6 py-24 text-center">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-teal-700">404</p>
        <h1 className="mt-3 font-serif text-4xl font-bold text-ink-900">Page not found</h1>
        <p className="mt-4 text-ink-700">
          The article or page you are looking for may have been moved or removed.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            href="/"
            className="rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-800"
          >
            Go to homepage
          </Link>
          <Link
            href="/blog"
            className="rounded-xl border border-ink-900/15 bg-white px-5 py-2.5 text-sm font-semibold text-ink-900 hover:bg-sand-100"
          >
            Browse articles
          </Link>
        </div>
      </div>
    </main>
  );
}
