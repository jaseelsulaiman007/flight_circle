"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import FlightSearch from "@/components/FlightSearch";
import type { LiveFlight } from "@/lib/flightProvider";
import { DEMO_FLIGHTS, DEMO_TRIP } from "@/lib/mockFlights";

const STORAGE_KEY_FLIGHTS = "flightcircle_tracked_flights_v1";
const STORAGE_KEY_XP = "flightcircle_xp_v1";

function getStatusBadge(status: string) {
  switch (status) {
    case "Landed":
      return "bg-emerald-100 text-emerald-800 border-emerald-200";
    case "Delayed":
      return "bg-amber-100 text-amber-800 border-amber-200";
    case "Active":
    case "Boarding":
      return "bg-sky-100 text-sky-800 border-sky-200";
    case "Cancelled":
    case "Diverted":
      return "bg-rose-100 text-rose-800 border-rose-200";
    default:
      return "bg-blue-50 text-blue-700 border-blue-200";
  }
}

export default function DashboardPage() {
  const [trackedFlights, setTrackedFlights] = useState<LiveFlight[]>([]);
  const [xp, setXp] = useState(0);
  const [refreshingKey, setRefreshingKey] = useState<string | null>(null);

  useEffect(() => {
    try {
      const savedFlights = localStorage.getItem(STORAGE_KEY_FLIGHTS);
      const savedXp = localStorage.getItem(STORAGE_KEY_XP);
      if (savedFlights) setTrackedFlights(JSON.parse(savedFlights));
      if (savedXp) setXp(Number(savedXp) || 0);
    } catch {
      // Ignore storage errors in restricted environments
    }
  }, []);

  function saveTracked(next: LiveFlight[]) {
    setTrackedFlights(next);
    try {
      localStorage.setItem(STORAGE_KEY_FLIGHTS, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
  }

  function addXp(points: number) {
    setXp((prev) => {
      const updated = prev + points;
      try {
        localStorage.setItem(STORAGE_KEY_XP, String(updated));
      } catch {
        // Ignore storage errors
      }
      return updated;
    });
  }

  function handleTrackFlight(flight: LiveFlight) {
    const key = `${flight.flightNumber}-${flight.flightDate || ""}`;
    const alreadyExists = trackedFlights.some(
      (f) => `${f.flightNumber}-${f.flightDate || ""}` === key
    );
    if (alreadyExists) return;
    saveTracked([flight, ...trackedFlights]);
    addXp(50);
  }

  function handleRemoveTracked(flight: LiveFlight) {
    const key = `${flight.flightNumber}-${flight.flightDate || ""}`;
    saveTracked(
      trackedFlights.filter(
        (f) => `${f.flightNumber}-${f.flightDate || ""}` !== key
      )
    );
  }

  async function handleRefreshTracked(flight: LiveFlight) {
    const key = `${flight.flightNumber}-${flight.flightDate || ""}`;
    setRefreshingKey(key);
    try {
      const res = await fetch(
        `/api/flight-status?flight=${encodeURIComponent(flight.flightNumber)}`
      );
      if (!res.ok) return;
      const json = await res.json();
      const updated = (json.flights || []).find(
        (f: LiveFlight) =>
          f.flightDate === flight.flightDate ||
          f.flightNumber === flight.flightNumber
      );
      if (updated) {
        saveTracked(
          trackedFlights.map((f) =>
            `${f.flightNumber}-${f.flightDate || ""}` === key ? updated : f
          )
        );
      }
    } finally {
      setRefreshingKey(null);
    }
  }

  const sortedDemoFlights = [...DEMO_FLIGHTS].sort(
    (a, b) => a.etaMinutes - b.etaMinutes
  );

  const landedCount = DEMO_FLIGHTS.filter((f) => f.status === "Landed").length;
  const delayedCount = DEMO_FLIGHTS.filter((f) => f.status === "Delayed").length;
  const onTimeCount = DEMO_FLIGHTS.filter(
    (f) => f.status === "On Time" || f.status === "Boarding"
  ).length;

  const level = Math.floor(xp / 100) + 1;
  const progressPct = xp % 100;

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0466E8] via-[#1E88F5] to-[#74C0FC] font-sans text-white">
      <div className="mx-auto max-w-5xl px-5 pb-20 pt-6">
        {/* Header */}
        <header className="flex flex-wrap items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-[#7CE0FF] bg-white/15 backdrop-blur-sm">
              <span className="text-lg">✈️</span>
            </div>
            <div className="leading-[0.95]">
              <p className="text-xl font-extrabold italic tracking-tight">
                Flight
              </p>
              <p className="text-xl font-extrabold italic tracking-tight text-[#FFD43B]">
                Circle
              </p>
            </div>
          </Link>

          <nav className="flex items-center gap-3">
            <Link
              href="/trips"
              className="rounded-full bg-white/15 px-4 py-2 text-sm font-bold text-white backdrop-blur-sm transition hover:bg-white/25"
            >
              My Trips
            </Link>
            <Link
              href="/login"
              className="rounded-full bg-[#FFD43B] px-4 py-2 text-sm font-extrabold text-[#0B2D64] shadow-md transition hover:scale-105 hover:bg-[#ffe066]"
            >
              Account
            </Link>
          </nav>
        </header>

        {/* Gamification XP & Badges Bar */}
        <section className="mt-6 rounded-3xl bg-white/15 p-4 backdrop-blur-sm border border-white/25">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#FFD43B]">
                Level {level} Aviator · {xp} XP
              </p>
              <p className="text-sm font-semibold text-white/90">
                Earn +25 XP for live searches and +50 XP when you track a flight.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {xp >= 25 && (
                <span className="rounded-full bg-[#FFD43B] px-3 py-1 text-xs font-extrabold text-[#0B2D64]">
                  🧭 Sky Explorer
                </span>
              )}
              {trackedFlights.length >= 1 && (
                <span className="rounded-full bg-emerald-400 px-3 py-1 text-xs font-extrabold text-[#0B2D64]">
                  📡 Live Tracker
                </span>
              )}
            </div>
          </div>
          <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-white/25">
            <div
              className="h-full rounded-full bg-[#FFD43B] transition-all duration-500"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </section>

        {/* Live Flight Search */}
        <div className="mt-6">
          <FlightSearch
            onTrackFlight={handleTrackFlight}
            onSearchSuccess={() => addXp(25)}
            trackedFlightNumbers={trackedFlights.map(
              (f) => `${f.flightNumber}-${f.flightDate || ""}`
            )}
          />
        </div>

        {/* User's Tracked Live Flights */}
        {trackedFlights.length > 0 && (
          <section className="mt-8 rounded-3xl bg-white p-6 text-[#0B2D64] shadow-[0_14px_34px_rgba(4,44,110,0.18)]">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="inline-block rounded-full bg-emerald-100 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-emerald-800">
                  Live Tracked
                </span>
                <h2 className="mt-1.5 text-xl font-extrabold">
                  Your Tracked Flights ({trackedFlights.length})
                </h2>
              </div>
            </div>

            <div className="mt-4 space-y-3">
              {trackedFlights.map((f) => {
                const key = `${f.flightNumber}-${f.flightDate || ""}`;
                return (
                  <div
                    key={key}
                    className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border-2 border-emerald-100 bg-emerald-50/40 p-4"
                  >
                    <div>
                      <p className="font-extrabold text-[#0B2D64]">
                        {f.flightNumber}{" "}
                        <span className="font-semibold text-slate-600">
                          · {f.airlineName}
                        </span>
                      </p>
                      <p className="text-xs font-medium text-slate-600">
                        {f.departure.iata} → {f.arrival.iata} · Date:{" "}
                        {f.flightDate || "—"} · Updated:{" "}
                        {new Date(f.lastUpdated).toLocaleTimeString()}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded-full border px-3 py-1 text-xs font-extrabold ${getStatusBadge(
                          f.status
                        )}`}
                      >
                        {f.status}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRefreshTracked(f)}
                        disabled={refreshingKey === key}
                        className="rounded-full bg-sky-100 px-3 py-1 text-xs font-bold text-[#0466E8] hover:bg-sky-200 disabled:opacity-60"
                      >
                        {refreshingKey === key ? "..." : "↻ Refresh"}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveTracked(f)}
                        className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-500 hover:bg-rose-100 hover:text-rose-700"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Quick Stats Cards (Demo) */}
        <section className="mt-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-3xl bg-white p-5 text-[#0B2D64] shadow-[0_10px_24px_rgba(4,44,110,0.16)]">
            <p className="text-xs font-extrabold uppercase tracking-wider text-sky-600">
              Demo Group Flights
            </p>
            <p className="mt-1 text-3xl font-extrabold">{DEMO_FLIGHTS.length}</p>
            <p className="mt-1 text-xs font-medium text-slate-500">
              Tracking {DEMO_TRIP.title}
            </p>
          </div>

          <div className="rounded-3xl bg-white p-5 text-[#0B2D64] shadow-[0_10px_24px_rgba(4,44,110,0.16)]">
            <p className="text-xs font-extrabold uppercase tracking-wider text-emerald-600">
              On Time / Landed
            </p>
            <p className="mt-1 text-3xl font-extrabold">
              {onTimeCount + landedCount}
            </p>
            <p className="mt-1 text-xs font-medium text-slate-500">
              {landedCount} already landed
            </p>
          </div>

          <div className="rounded-3xl bg-white p-5 text-[#0B2D64] shadow-[0_10px_24px_rgba(4,44,110,0.16)]">
            <p className="text-xs font-extrabold uppercase tracking-wider text-amber-600">
              Delays
            </p>
            <p className="mt-1 text-3xl font-extrabold">{delayedCount}</p>
            <p className="mt-1 text-xs font-medium text-slate-500">
              Watch arrival times closely
            </p>
          </div>
        </section>

        {/* Demo Group Trip Timeline */}
        <section className="mt-8 rounded-3xl bg-white p-6 text-[#0B2D64] shadow-[0_14px_34px_rgba(4,44,110,0.18)]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <span className="inline-block rounded-full bg-amber-100 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-amber-800">
                Demo Trip Preview
              </span>
              <h2 className="mt-2 text-2xl font-extrabold tracking-tight">
                {DEMO_TRIP.title}
              </h2>
              <p className="text-sm text-slate-600">
                {DEMO_TRIP.destination} · {DEMO_TRIP.dateLabel}
              </p>
            </div>
            <div className="rounded-2xl bg-sky-50 px-4 py-2 text-center">
              <p className="text-[10px] font-bold uppercase tracking-wider text-sky-600">
                Invite Code
              </p>
              <p className="text-sm font-extrabold text-[#0B2D64]">
                {DEMO_TRIP.inviteCode}
              </p>
            </div>
          </div>

          <div className="mt-5 space-y-3">
            {sortedDemoFlights.map((f) => (
              <div
                key={f.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border-2 border-slate-100 bg-slate-50/70 p-4 transition hover:border-sky-200 hover:bg-sky-50/40"
              >
                <div className="flex items-center gap-3.5">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#0466E8]/10 text-lg">
                    ✈️
                  </div>
                  <div>
                    <p className="font-extrabold text-[#0B2D64]">
                      {f.travelerName}{" "}
                      <span className="font-semibold text-slate-500">
                        · {f.flightNumber} ({f.airline})
                      </span>
                    </p>
                    <p className="text-xs font-medium text-slate-600">
                      {f.fromCity} ({f.fromCode}) → {f.toCity} ({f.toCode}) ·
                      Terminal {f.terminal}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="text-sm font-extrabold text-[#0B2D64]">
                      ETA {f.estimatedArrival}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Sched {f.scheduledArrival}
                    </p>
                  </div>
                  <span
                    className={`rounded-full border px-3 py-1 text-xs font-extrabold ${getStatusBadge(
                      f.status
                    )}`}
                  >
                    {f.status}
                    {f.delayMinutes > 0 ? ` (+${f.delayMinutes}m)` : ""}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}