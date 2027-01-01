"use client";

import Link from "next/link";

export default function HomePage() {
  return (
    <div className="relative min-h-screen overflow-x-hidden bg-gradient-to-b from-[#0466E8] via-[#1E88F5] to-[#74C0FC] text-white font-sans">
      <style jsx global>{`
        @keyframes floatMascot {
          0%, 100% { transform: translateY(0px) rotate(-2deg); }
          50% { transform: translateY(-10px) rotate(1.5deg); }
        }
        .animate-float-mascot {
          animation: floatMascot 3.4s ease-in-out infinite;
        }
      `}</style>

      <div className="mx-auto max-w-5xl px-5 pb-20 pt-6">
        {/* Header */}
        <header className="flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-[#7CE0FF] bg-white/15 backdrop-blur-sm">
              <span className="text-lg">✈️</span>
            </div>
            <div className="leading-[0.95]">
              <p className="text-xl font-extrabold italic tracking-tight">Flight</p>
              <p className="text-xl font-extrabold italic tracking-tight text-[#FFD43B]">
                Circle
              </p>
            </div>
          </Link>

          <nav className="flex items-center gap-3 sm:gap-5">
            <a
              href="#how-it-works"
              className="hidden text-sm font-bold text-white/90 transition hover:text-white sm:inline"
            >
              How it works
            </a>
            <Link
              href="/login"
              className="rounded-full px-4 py-2 text-sm font-bold text-white transition hover:bg-white/15"
            >
              Log In
            </Link>
            <Link
              href="/dashboard"
              className="rounded-full bg-[#FFD43B] px-5 py-2.5 text-sm font-extrabold text-[#0B2D64] shadow-[0_6px_18px_rgba(0,0,0,0.18)] transition hover:scale-105 hover:bg-[#ffe066]"
            >
              Open Demo
            </Link>
          </nav>
        </header>

        {/* Hero Section */}
        <main className="mt-14 grid items-center gap-10 md:mt-20 md:grid-cols-2">
          <div className="text-center md:text-left">
            <span className="inline-block rounded-full border border-white/25 bg-white/15 px-4 py-1.5 text-xs font-extrabold uppercase tracking-wider text-[#FFD43B] backdrop-blur-sm">
              Group flight tracking made simple
            </span>

            <h1 className="mt-5 text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl md:text-6xl">
              Every flight.
              <br />
              <span className="italic text-[#FFD43B]">One shared journey.</span>
            </h1>

            <p className="mx-auto mt-5 max-w-lg text-base font-medium leading-relaxed text-white/90 md:mx-0 sm:text-lg">
              Flying to the same destination from different cities? Create a trip,
              share one link, and see everyone&apos;s arrival time, status, and
              delays in a single timeline.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5 md:justify-start">
              <Link
                href="/dashboard"
                className="rounded-2xl bg-[#FFD43B] px-7 py-3.5 text-base font-extrabold text-[#0B2D64] shadow-[0_10px_24px_rgba(4,44,110,0.28)] transition hover:scale-105 hover:bg-[#ffe066]"
              >
                View Goa Trip Demo ✈️
              </Link>
              <a
                href="#how-it-works"
                className="rounded-2xl border-2 border-white/40 bg-white/15 px-6 py-3.5 text-base font-bold text-white backdrop-blur-sm transition hover:bg-white/25"
              >
                How it works
              </a>
            </div>
          </div>

          {/* Floating Pilot Airplane Mascot */}
          <div className="flex justify-center">
            <div className="animate-float-mascot relative w-64 sm:w-80">
              <div className="absolute inset-0 -z-10 rounded-full bg-[#7CE0FF]/30 blur-3xl" />
              <svg viewBox="0 0 180 140" className="w-full drop-shadow-2xl" fill="none">
                {/* Left Wing */}
                <path d="M40 78L6 56L16 90L55 96Z" fill="#0B5ED7" />
                {/* Engine */}
                <ellipse cx="42" cy="94" rx="14" ry="12" fill="#0A3A75" />
                <ellipse cx="42" cy="94" rx="9" ry="7.5" fill="#1E293B" />
                {/* Plane Body */}
                <ellipse cx="96" cy="78" rx="48" ry="42" fill="white" />
                {/* Pilot Cap */}
                <path
                  d="M52 54C56 26 130 22 140 50L136 58C105 46 72 48 52 54Z"
                  fill="#0F2A56"
                />
                <ellipse cx="96" cy="54" rx="44" ry="10" fill="#1E293B" />
                {/* Gold Wings Emblem */}
                <path d="M84 35L96 39L108 35L104 41L96 44L88 41Z" fill="#FFD43B" />
                {/* Goggles */}
                <ellipse
                  cx="80"
                  cy="48"
                  rx="15"
                  ry="10"
                  fill="#0B5ED7"
                  stroke="#B45309"
                  strokeWidth="4"
                />
                <ellipse
                  cx="114"
                  cy="47"
                  rx="14"
                  ry="9"
                  fill="#0B5ED7"
                  stroke="#B45309"
                  strokeWidth="4"
                />
                {/* Eyes */}
                <circle cx="82" cy="76" r="8" fill="#0F2A56" />
                <circle cx="84" cy="73" r="3" fill="white" />
                <path
                  d="M106 76C110 70 118 70 122 76"
                  stroke="#0F2A56"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
                {/* Happy Smile */}
                <path d="M88 92C94 103 108 102 112 90C104 94 94 94 88 92Z" fill="#DC2626" />
                {/* Right Wing */}
                <path d="M132 82L168 96L154 114L122 98Z" fill="#0B5ED7" />
              </svg>
            </div>
          </div>
        </main>

        {/* 3-Step Cards */}
        <section
          id="how-it-works"
          className="mt-16 grid gap-5 sm:grid-cols-3 md:mt-20"
        >
          <div className="rounded-3xl bg-white p-6 text-[#0B2D64] shadow-[0_12px_30px_rgba(4,44,110,0.18)]">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-sky-100 text-lg">
              🗺️
            </span>
            <p className="mt-4 text-xs font-extrabold uppercase tracking-wider text-[#0466E8]">
              01. Create a Trip
            </p>
            <h2 className="mt-1.5 text-lg font-extrabold">Start one shared board</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Name your trip, set the destination, and generate an invite link in
              seconds.
            </p>
          </div>

          <div className="rounded-3xl bg-white p-6 text-[#0B2D64] shadow-[0_12px_30px_rgba(4,44,110,0.18)]">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-100 text-lg">
              🔗
            </span>
            <p className="mt-4 text-xs font-extrabold uppercase tracking-wider text-[#0466E8]">
              02. Friends Add Flights
            </p>
            <h2 className="mt-1.5 text-lg font-extrabold">No app install needed</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Everyone opens the link on mobile or desktop and adds their flight
              number and date.
            </p>
          </div>

          <div className="rounded-3xl bg-white p-6 text-[#0B2D64] shadow-[0_12px_30px_rgba(4,44,110,0.18)]">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-100 text-lg">
              🕒
            </span>
            <p className="mt-4 text-xs font-extrabold uppercase tracking-wider text-[#0466E8]">
              03. Coordinate Arrivals
            </p>
            <h2 className="mt-1.5 text-lg font-extrabold">One arrival timeline</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              See who lands first, who is delayed, and when to book cabs together.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}