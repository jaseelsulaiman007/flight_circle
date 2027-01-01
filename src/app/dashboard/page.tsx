"use client";

import { useState } from "react";
import Link from "next/link";
import { DEMO_FLIGHTS, DEMO_TRIP, FlightStatus } from "@/lib/mockFlights";

function getStatusBadge(status: FlightStatus) {
  switch (status) {
    case "Landed":
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    case "On Time":
      return "bg-sky-50 text-sky-700 border-sky-200";
    case "Boarding":
      return "bg-indigo-50 text-indigo-700 border-indigo-200";
    case "Delayed":
      return "bg-amber-50 text-amber-700 border-amber-200";
  }
}

const BADGES = [
  { id: "first", title: "First Flight", icon: "✈️", bg: "from-sky-400 to-blue-600", unlocked: true },
  { id: "explorer", title: "Group Host", icon: "🌍", bg: "from-emerald-400 to-lime-600", unlocked: true },
  { id: "collector", title: "Airport Collector", icon: "🗼", bg: "from-purple-400 to-indigo-600", unlocked: false },
  { id: "early", title: "Early Bird", icon: "⭐", bg: "from-amber-300 to-yellow-500", unlocked: false },
];

export default function DashboardPage() {
  const sortedFlights = [...DEMO_FLIGHTS].sort((a, b) => a.etaMinutes - b.etaMinutes);
  const featuredFlight = sortedFlights[0];

  // Real travel-first stats computed from your flights array
  const tripsTracked = 1; // Current active trip (DEMO_TRIP)
  const uniqueAirports = new Set(
    DEMO_FLIGHTS.flatMap((f) => [f.fromCode, f.toCode])
  ).size;
  const upcomingFlights = DEMO_FLIGHTS.filter((f) => f.status !== "Landed").length;

  const [showTimeline, setShowTimeline] = useState(false);

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-gradient-to-b from-[#0466E8] via-[#1E88F5] to-[#74C0FC] pb-28 text-[#0F2A56] font-sans">
      <style jsx global>{`
        @keyframes floatMascot {
          0%, 100% { transform: translateY(0px) rotate(-2deg); }
          50% { transform: translateY(-8px) rotate(1deg); }
        }
        .animate-float-mascot {
          animation: floatMascot 3.4s ease-in-out infinite;
        }
      `}</style>

      {/* Main Content Wrapper */}
      <div className="mx-auto max-w-md px-4 pt-5 sm:max-w-xl">
        {/* A. Header */}
        <header className="flex items-center justify-between text-white">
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

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              aria-label="Notifications"
              className="relative flex h-10 w-10 items-center justify-center rounded-full bg-white/20 text-lg backdrop-blur-sm transition hover:bg-white/30"
            >
              🔔
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-[#0466E8]" />
            </button>
            <Link
              href="/login"
              aria-label="Profile"
              className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-white bg-[#0B5ED7] text-sm font-extrabold text-white shadow-sm"
            >
              J
            </Link>
          </div>
        </header>

        {/* B. Welcome Section + Mascot */}
        <section className="relative mt-4 flex items-center justify-between">
          {/* Cartoon Pilot Airplane Mascot */}
          <div className="animate-float-mascot relative w-40 shrink-0">
            <svg viewBox="0 0 180 140" className="w-full drop-shadow-xl" fill="none">
              {/* Left Wing */}
              <path d="M40 78L6 56L16 90L55 96Z" fill="#0B5ED7" />
              {/* Engine */}
              <ellipse cx="42" cy="94" rx="14" ry="12" fill="#0A3A75" />
              <ellipse cx="42" cy="94" rx="9" ry="7.5" fill="#1E293B" />
              {/* Plane Body */}
              <ellipse cx="96" cy="78" rx="48" ry="42" fill="white" />
              {/* Pilot Cap */}
              <path d="M52 54C56 26 130 22 140 50L136 58C105 46 72 48 52 54Z" fill="#0F2A56" />
              <ellipse cx="96" cy="54" rx="44" ry="10" fill="#1E293B" />
              {/* Gold Wings Emblem */}
              <path d="M84 35L96 39L108 35L104 41L96 44L88 41Z" fill="#FFD43B" />
              {/* Goggles */}
              <ellipse cx="80" cy="48" rx="15" ry="10" fill="#0B5ED7" stroke="#B45309" strokeWidth="4" />
              <ellipse cx="114" cy="47" rx="14" ry="9" fill="#0B5ED7" stroke="#B45309" strokeWidth="4" />
              {/* Eyes */}
              <circle cx="82" cy="76" r="8" fill="#0F2A56" />
              <circle cx="84" cy="73" r="3" fill="white" />
              <path d="M106 76C110 70 118 70 122 76" stroke="#0F2A56" strokeWidth="4" strokeLinecap="round" />
              {/* Happy Smile */}
              <path d="M88 92C94 103 108 102 112 90C104 94 94 94 88 92Z" fill="#DC2626" />
              {/* Right Wing */}
              <path d="M132 82L168 96L154 114L122 98Z" fill="#0B5ED7" />
            </svg>
          </div>

          {/* Greeting Text */}
          <div className="flex-1 pl-2 text-right text-white">
            <p className="text-lg font-bold italic opacity-95">Good Morning,</p>
            <h1 className="text-3xl font-extrabold italic tracking-tight drop-shadow-sm">
              Jaseel! ✈️
            </h1>
            <p className="mt-1.5 text-sm font-semibold italic leading-snug text-white/95">
              Ready for your
              <br />
              next adventure?
            </p>
            <div className="ml-auto mt-1 h-1.5 w-28 rounded-full bg-[#FFD43B]" />
          </div>
        </section>

        {/* C. Flight Tracking Card */}
        <section className="mt-2 rounded-3xl bg-white p-5 shadow-[0_12px_30px_rgba(4,44,110,0.2)]">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-lg font-extrabold text-[#0B2D64]">
              <span>✈️</span> {DEMO_TRIP.title}
            </h2>
            <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-700">
              Demo Data
            </span>
          </div>

          {featuredFlight && (
            <>
              <div className="mt-4 flex items-center justify-between gap-2">
                <div className="text-left">
                  <p className="text-2xl font-extrabold text-[#0B2D64]">
                    {featuredFlight.fromCode}
                  </p>
                  <p className="text-xs font-medium text-slate-500">
                    {featuredFlight.fromCity}
                  </p>
                </div>

                {/* Route Arc */}
                <div className="relative flex flex-1 flex-col items-center px-2">
                  <svg viewBox="0 0 120 30" className="h-8 w-full" fill="none">
                    <path
                      d="M6 24C34 2 86 2 114 24"
                      stroke="#3B82F6"
                      strokeWidth="2.5"
                      strokeDasharray="4 4"
                    />
                    <circle cx="6" cy="24" r="3.5" fill="#0466E8" />
                    <circle cx="114" cy="24" r="3.5" fill="#0466E8" />
                  </svg>
                  <span className="absolute top-0 text-sm text-[#0466E8]">✈️</span>
                </div>

                <div className="text-right">
                  <p className="text-2xl font-extrabold text-[#0B2D64]">
                    {featuredFlight.toCode}
                  </p>
                  <p className="text-xs font-medium text-slate-500">
                    {featuredFlight.toCity}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowTimeline((v) => !v)}
                className="mt-4 flex w-full items-center justify-between rounded-2xl bg-[#EBF5FF] px-4 py-3 text-sm font-bold text-[#0B2D64] transition hover:bg-[#DCEEFF]"
              >
                <span className="flex items-center gap-2 text-emerald-600">
                  🕒 {featuredFlight.status}
                </span>
                <span className="text-slate-400">|</span>
                <span>ETA {featuredFlight.estimatedArrival}</span>
                <span className="text-base">{showTimeline ? "▲" : "›"}</span>
              </button>
            </>
          )}

          {/* Expandable Full Group Arrival Timeline */}
          {showTimeline && (
            <div className="mt-4 space-y-2.5 border-t border-slate-100 pt-4">
              <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
                {DEMO_TRIP.dateLabel} · {sortedFlights.length} Flights
              </p>
              {sortedFlights.map((flight) => (
                <div
                  key={flight.id}
                  className="flex items-center justify-between rounded-2xl bg-slate-50 px-3.5 py-2.5 text-xs"
                >
                  <div>
                    <p className="font-bold text-[#0B2D64]">
                      {flight.travelerName} ({flight.fromCode} → {flight.toCode})
                    </p>
                    <p className="text-slate-500">
                      {flight.airline} · {flight.flightNumber}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-extrabold text-[#0B2D64]">{flight.estimatedArrival}</p>
                    <span
                      className={`inline-block rounded-full border px-2 py-0.5 text-[10px] font-bold ${getStatusBadge(
                        flight.status
                      )}`}
                    >
                      {flight.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* D. Travel-First Stats */}
        <section className="mt-4 grid grid-cols-3 gap-3">
          {/* Trips Tracked */}
          <div className="rounded-2xl bg-gradient-to-b from-amber-50 to-amber-100/80 p-3 text-center shadow-md">
            <p className="text-2xl">🧳</p>
            <p className="mt-0.5 text-xl font-extrabold text-[#0B2D64]">{tripsTracked}</p>
            <p className="text-[11px] font-semibold text-slate-600">Trips Tracked</p>
          </div>

          {/* Airports Visited */}
          <div className="rounded-2xl bg-gradient-to-b from-sky-50 to-blue-100/80 p-3 text-center shadow-md">
            <p className="text-2xl">🌍</p>
            <p className="mt-0.5 text-xl font-extrabold text-[#0B2D64]">{uniqueAirports}</p>
            <p className="text-[11px] font-semibold text-slate-600">Airports</p>
          </div>

          {/* Upcoming Flights */}
          <div className="rounded-2xl bg-gradient-to-b from-indigo-50 to-purple-100/80 p-3 text-center shadow-md">
            <p className="text-2xl">🛫</p>
            <p className="mt-0.5 text-xl font-extrabold text-[#0B2D64]">{upcomingFlights}</p>
            <p className="text-[11px] font-semibold text-slate-600">Upcoming</p>
          </div>
        </section>

        {/* E. Quick Group Summary Card */}
        <section className="mt-4 rounded-3xl bg-white p-5 shadow-md">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-lg font-extrabold text-[#0B2D64]">
              <span>🗺️</span> Trip Invite Code
            </h2>
            <span className="rounded-lg bg-slate-100 px-2.5 py-1 font-mono text-xs font-bold text-[#0466E8]">
              {DEMO_TRIP.inviteCode}
            </span>
          </div>
          <p className="mt-2 text-xs text-slate-500">
            Destination: <span className="font-bold text-[#0B2D64]">{DEMO_TRIP.destination}</span> ·{" "}
            {DEMO_FLIGHTS.length} travelers on this board.
          </p>
        </section>

        {/* F. Collectible Badges */}
        <section className="mt-4 rounded-3xl bg-white p-5 shadow-md">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-lg font-extrabold text-[#0B2D64]">
              <span>🏆</span> Your Badges
            </h2>
            <span className="text-xs font-bold text-[#0466E8]">
              {BADGES.filter((b) => b.unlocked).length}/{BADGES.length} Unlocked
            </span>
          </div>

          <div className="mt-3 grid grid-cols-4 gap-2 text-center">
            {BADGES.map((badge) => (
              <div
                key={badge.id}
                className={`flex flex-col items-center rounded-2xl p-2 transition hover:scale-105 ${
                  badge.unlocked ? "opacity-100" : "opacity-45 grayscale"
                }`}
              >
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${badge.bg} text-2xl shadow-md`}
                >
                  {badge.icon}
                </div>
                <p className="mt-1.5 text-[10px] font-bold leading-tight text-[#0B2D64]">
                  {badge.title}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* G. Floating Bottom Navigation */}
      <nav className="fixed inset-x-4 bottom-4 z-30 mx-auto flex max-w-md items-center justify-around rounded-full bg-white py-2.5 shadow-[0_10px_30px_rgba(4,44,110,0.22)]">
        <Link href="/dashboard" className="flex flex-col items-center text-[#0466E8]">
          <span className="text-xl">🏠</span>
          <span className="text-[11px] font-extrabold">Home</span>
        </Link>
        <Link href="/" className="flex flex-col items-center text-slate-400 hover:text-[#0466E8]">
          <span className="text-xl">🔍</span>
          <span className="text-[11px] font-bold">Explore</span>
        </Link>
        <Link href="/dashboard" className="flex flex-col items-center text-slate-400 hover:text-[#0466E8]">
          <span className="text-xl">🏆</span>
          <span className="text-[11px] font-bold">Badges</span>
        </Link>
        <Link href="/login" className="flex flex-col items-center text-slate-400 hover:text-[#0466E8]">
          <span className="text-xl">👤</span>
          <span className="text-[11px] font-bold">Profile</span>
        </Link>
      </nav>
    </div>
  );
}