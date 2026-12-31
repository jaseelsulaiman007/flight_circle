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

export default function DashboardPage() {
  // Sort flights chronologically by estimated arrival time
  const sortedFlights = [...DEMO_FLIGHTS].sort(
    (a, b) => a.etaMinutes - b.etaMinutes
  );

  const landedCount = DEMO_FLIGHTS.filter((f) => f.status === "Landed").length;
  const delayedCount = DEMO_FLIGHTS.filter((f) => f.status === "Delayed").length;
  const firstArrival = sortedFlights[0];
  const lastArrival = sortedFlights[sortedFlights.length - 1];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Top Bar */}
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link
            href="/"
            className="flex items-center gap-2 font-semibold tracking-tight text-slate-900"
          >
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-sky-600 text-sm font-bold text-white">
              FC
            </span>
            <span className="text-lg">FlightCircle</span>
          </Link>

          <div className="flex items-center gap-3 text-sm">
            <span className="hidden rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-medium text-amber-700 sm:inline-flex">
              Demo Data (Simulated)
            </span>
            <Link
              href="/"
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-medium text-slate-700 transition hover:bg-slate-50"
            >
              Back Home
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        {/* Trip Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-medium text-sky-600">{DEMO_TRIP.dateLabel}</p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
              {DEMO_TRIP.title}
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Destination: <span className="font-medium text-slate-900">{DEMO_TRIP.destination}</span>{" "}
              · Invite code:{" "}
              <span className="rounded bg-slate-200/70 px-1.5 py-0.5 font-mono text-xs text-slate-800">
                {DEMO_TRIP.inviteCode}
              </span>
            </p>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              className="rounded-lg bg-sky-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-sky-700"
            >
              + Add Flight
            </button>
          </div>
        </div>

        {/* KPI Summary Strip */}
        <section className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-xs font-medium text-slate-500">Total Travelers</p>
            <p className="mt-1 text-2xl font-bold text-slate-900">{DEMO_FLIGHTS.length}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-xs font-medium text-slate-500">First Landing</p>
            <p className="mt-1 text-2xl font-bold text-slate-900">{firstArrival.estimatedArrival}</p>
            <p className="text-xs text-slate-500">{firstArrival.travelerName} ({firstArrival.fromCode})</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-xs font-medium text-slate-500">Last Landing</p>
            <p className="mt-1 text-2xl font-bold text-slate-900">{lastArrival.estimatedArrival}</p>
            <p className="text-xs text-slate-500">{lastArrival.travelerName} ({lastArrival.fromCode})</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-xs font-medium text-slate-500">Status</p>
            <p className="mt-1 text-2xl font-bold text-slate-900">
              {landedCount} <span className="text-sm font-medium text-slate-500">landed</span>
            </p>
            <p className="text-xs text-amber-600">{delayedCount} delayed</p>
          </div>
        </section>

        {/* Shared Arrival Timeline */}
        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">
                Shared Arrival Timeline
              </h2>
              <p className="text-sm text-slate-500">
                Sorted by estimated arrival time so everyone can coordinate pickups.
              </p>
            </div>
          </div>

          <div className="mt-6 space-y-4">
            {sortedFlights.map((flight) => (
              <div
                key={flight.id}
                className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50/40 p-4 transition hover:border-sky-200 hover:bg-white sm:flex-row sm:items-center"
              >
                {/* Left: Time & Traveler */}
                <div className="flex items-center gap-4">
                  <div className="w-16 text-center">
                    <p className="text-lg font-bold text-slate-900">
                      {flight.estimatedArrival}
                    </p>
                    {flight.delayMinutes > 0 ? (
                      <p className="text-[11px] font-medium text-amber-600">
                        +{flight.delayMinutes}m
                      </p>
                    ) : (
                      <p className="text-[11px] text-slate-400">ETA</p>
                    )}
                  </div>

                  <div className="h-10 w-px bg-slate-200" />

                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-slate-900">
                        {flight.travelerName}
                      </p>
                      <span
                        className={`rounded-full border px-2 py-0.5 text-xs font-medium ${getStatusBadge(
                          flight.status
                        )}`}
                      >
                        {flight.status}
                      </span>
                    </div>
                    <p className="mt-0.5 text-sm text-slate-600">
                      {flight.fromCity} ({flight.fromCode}) → {flight.toCity} ({flight.toCode})
                    </p>
                  </div>
                </div>

                {/* Right: Flight details */}
                <div className="flex items-center justify-between gap-6 text-sm text-slate-600 sm:justify-end">
                  <div>
                    <p className="font-medium text-slate-900">
                      {flight.airline} · {flight.flightNumber}
                    </p>
                    <p className="text-xs text-slate-500">
                      Dep {flight.departureTime} · Terminal {flight.terminal}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}