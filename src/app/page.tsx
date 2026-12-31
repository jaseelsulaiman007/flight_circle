import Link from "next/link";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-white text-slate-900">
      {/* Navigation */}
      <header className="sticky top-0 z-20 border-b border-slate-100 bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight text-slate-900">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-sky-600 text-sm font-bold text-white">
              FC
            </span>
            <span className="text-lg">FlightCircle</span>
          </Link>

          <nav className="flex items-center gap-4 text-sm font-medium text-slate-600 sm:gap-6">
            <Link href="#how-it-works" className="hidden hover:text-slate-900 sm:inline">
              How it works
            </Link>
            <Link href="/login" className="hover:text-slate-900">
              Log In
            </Link>
            <Link
              href="/dashboard"
              className="rounded-lg bg-sky-600 px-4 py-2 text-white transition hover:bg-sky-700"
            >
              Open Demo
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <main className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
        <div className="mx-auto max-w-3xl text-center">
          <p className="mb-4 inline-flex items-center rounded-full border border-sky-100 bg-sky-50 px-3 py-1 text-xs font-medium text-sky-700">
            Group flight tracking made simple
          </p>
          <h1 className="text-4xl font-bold tracking-tight text-slate-900 sm:text-6xl">
            Every flight. <span className="text-sky-600">One shared journey.</span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
            Flying to the same destination from different cities? Create a trip,
            share one link, and see everyone&apos;s arrival time, status, and delays
            in a single timeline.
          </p>

          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/dashboard"
              className="w-full rounded-lg bg-sky-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-sky-700 sm:w-auto"
            >
              View Goa Trip Demo
            </Link>
            <a
              href="#how-it-works"
              className="w-full rounded-lg border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 sm:w-auto"
            >
              How it works
            </a>
          </div>
        </div>

        {/* Simple Preview Strip */}
        <section id="how-it-works" className="mt-20 grid gap-6 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-6">
            <p className="text-xs font-semibold uppercase tracking-wide text-sky-600">
              01. Create a Trip
            </p>
            <h2 className="mt-2 text-lg font-semibold text-slate-900">
              Start one shared board
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Name your trip, set the destination, and generate an invite link in seconds.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-6">
            <p className="text-xs font-semibold uppercase tracking-wide text-sky-600">
              02. Friends Add Flights
            </p>
            <h2 className="mt-2 text-lg font-semibold text-slate-900">
              No app install needed
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Everyone opens the link on mobile or desktop and adds their flight number and date.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-6">
            <p className="text-xs font-semibold uppercase tracking-wide text-sky-600">
              03. Coordinate Arrivals
            </p>
            <h2 className="mt-2 text-lg font-semibold text-slate-900">
              One arrival timeline
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              See who lands first, who is delayed, and when to book cabs together.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}