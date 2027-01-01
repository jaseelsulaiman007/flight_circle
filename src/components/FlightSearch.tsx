"use client";

import { useState } from "react";
import type { LiveFlight } from "@/lib/flightProvider";

interface FlightSearchProps {
  onTrackFlight?: (flight: LiveFlight) => void;
  onSearchSuccess?: () => void;
  trackedFlightNumbers?: string[];
}

function formatLocalTime(iso: string | null, timeZone: string | null) {
  if (!iso) return "—";
  try {
    return new Intl.DateTimeFormat("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
      timeZone: timeZone || "UTC",
    }).format(new Date(iso));
  } catch {
    return iso.slice(11, 16);
  }
}

function statusBadgeStyle(status: LiveFlight["status"]) {
  switch (status) {
    case "Active":
      return "bg-sky-100 text-sky-800 border-sky-300";
    case "Landed":
      return "bg-emerald-100 text-emerald-800 border-emerald-300";
    case "Delayed":
      return "bg-amber-100 text-amber-800 border-amber-300";
    case "Cancelled":
    case "Diverted":
      return "bg-rose-100 text-rose-800 border-rose-300";
    default:
      return "bg-slate-100 text-slate-700 border-slate-300";
  }
}

export default function FlightSearch({
  onTrackFlight,
  onSearchSuccess,
  trackedFlightNumbers = [],
}: FlightSearchProps) {
  const [flight, setFlight] = useState("");
  const [dep, setDep] = useState("");
  const [arr, setArr] = useState("");
  const [date, setDate] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<LiveFlight[]>([]);
  const [cached, setCached] = useState<boolean | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const cleanFlight = flight.trim().toUpperCase().replace(/[\s-]/g, "");
    const cleanDep = dep.trim().toUpperCase();
    const cleanArr = arr.trim().toUpperCase();

    if (!cleanFlight && !cleanDep && !cleanArr) {
      setError("Enter a flight number, departure airport, or arrival airport.");
      return;
    }
    if (cleanFlight && !/^[A-Z0-9]{2}\d{1,4}[A-Z]?$/.test(cleanFlight)) {
      setError("Invalid flight number format. Example: AI101 or 6E512.");
      return;
    }
    if (cleanDep && !/^[A-Z]{3}$/.test(cleanDep)) {
      setError("Departure code must be 3 letters (e.g. DEL, BOM, COK).");
      return;
    }
    if (cleanArr && !/^[A-Z]{3}$/.test(cleanArr)) {
      setError("Arrival code must be 3 letters (e.g. GOI, JFK, DXB).");
      return;
    }

    const query = new URLSearchParams();
    if (cleanFlight) query.set("flight", cleanFlight);
    if (cleanDep) query.set("dep", cleanDep);
    if (cleanArr) query.set("arr", cleanArr);
    if (date) query.set("date", date);

    setLoading(true);
    setHasSearched(true);
    try {
      const res = await fetch(`/api/flight-status?${query.toString()}`);
      const json = await res.json();

      if (!res.ok) {
        setResults([]);
        setCached(null);
        setError(json.error || "No matching flights found.");
        return;
      }

      setResults(Array.isArray(json.flights) ? json.flights : []);
      setCached(Boolean(json.cached));
      onSearchSuccess?.();
    } catch {
      setResults([]);
      setCached(null);
      setError("Could not reach the flight server. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function handleClear() {
    setFlight("");
    setDep("");
    setArr("");
    setDate("");
    setResults([]);
    setError(null);
    setCached(null);
    setHasSearched(false);
  }

  return (
    <section className="rounded-3xl bg-white p-6 text-[#0B2D64] shadow-[0_14px_34px_rgba(4,44,110,0.18)]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-xl font-extrabold tracking-tight">
            🔎 Live Flight Search
          </h2>
          <p className="text-sm text-slate-600">
            Powered by real Aviationstack data with smart 10-minute caching.
          </p>
        </div>
        {cached !== null && (
          <span
            className={`rounded-full px-3 py-1 text-xs font-bold ${
              cached
                ? "bg-amber-100 text-amber-800"
                : "bg-emerald-100 text-emerald-800"
            }`}
          >
            {cached ? "⚡ Cached Result" : "🟢 Fresh Live Lookup"}
          </span>
        )}
      </div>

      {/* Search Form */}
      <form
        onSubmit={handleSearch}
        className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
      >
        <input
          type="text"
          value={flight}
          onChange={(e) => setFlight(e.target.value)}
          placeholder="Flight no. (e.g. AI101)"
          className="rounded-2xl border-2 border-slate-200 px-4 py-2.5 text-sm font-semibold uppercase text-slate-900 outline-none transition focus:border-[#0466E8]"
        />
        <input
          type="text"
          value={dep}
          onChange={(e) => setDep(e.target.value)}
          placeholder="From IATA (e.g. DEL)"
          maxLength={3}
          className="rounded-2xl border-2 border-slate-200 px-4 py-2.5 text-sm font-semibold uppercase text-slate-900 outline-none transition focus:border-[#0466E8]"
        />
        <input
          type="text"
          value={arr}
          onChange={(e) => setArr(e.target.value)}
          placeholder="To IATA (e.g. JFK)"
          maxLength={3}
          className="rounded-2xl border-2 border-slate-200 px-4 py-2.5 text-sm font-semibold uppercase text-slate-900 outline-none transition focus:border-[#0466E8]"
        />
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="rounded-2xl border-2 border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-900 outline-none transition focus:border-[#0466E8]"
        />

        <div className="flex gap-2 sm:col-span-2 lg:col-span-4">
          <button
            type="submit"
            disabled={loading}
            className="rounded-2xl bg-[#FFD43B] px-6 py-2.5 text-sm font-extrabold text-[#0B2D64] shadow-[0_6px_14px_rgba(4,44,110,0.14)] transition hover:scale-[1.02] hover:bg-[#ffe066] disabled:opacity-60"
          >
            {loading ? "Searching skies..." : "Search Flights ✈️"}
          </button>
          <button
            type="button"
            onClick={handleClear}
            className="rounded-2xl border-2 border-slate-200 px-5 py-2.5 text-sm font-bold text-slate-600 transition hover:bg-slate-50"
          >
            Clear
          </button>
        </div>
      </form>

      {error && (
        <div className="mt-4 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-800">
          {error}
        </div>
      )}

      {loading && (
        <div className="mt-5 grid gap-4">
          <div className="h-28 animate-pulse rounded-2xl bg-slate-100" />
        </div>
      )}

      {!loading && hasSearched && !error && results.length === 0 && (
        <div className="mt-5 rounded-2xl border-2 border-dashed border-slate-200 p-6 text-center text-sm text-slate-500">
          No flights matched your search. Try another flight number or airport code.
        </div>
      )}

      {!loading && results.length > 0 && (
        <div className="mt-6 space-y-4">
          {results.map((f, idx) => {
            const isTracked = trackedFlightNumbers.includes(
              `${f.flightNumber}-${f.flightDate || ""}`
            );

            return (
              <div
                key={`${f.flightNumber}-${f.flightDate || idx}`}
                className="rounded-2xl border-2 border-sky-100 bg-sky-50/60 p-5 transition hover:border-sky-300"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="text-lg font-extrabold text-[#0B2D64]">
                      {f.flightNumber}
                    </span>
                    <span className="ml-2 text-sm font-semibold text-slate-600">
                      {f.airlineName}
                      {f.aircraftIata ? ` · ${f.aircraftIata}` : ""}
                      {f.aircraftRegistration ? ` (${f.aircraftRegistration})` : ""}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-full border px-3 py-1 text-xs font-extrabold ${statusBadgeStyle(
                        f.status
                      )}`}
                    >
                      {f.status}
                      {f.arrival.delayMinutes && f.arrival.delayMinutes > 0
                        ? ` (+${f.arrival.delayMinutes}m)`
                        : ""}
                    </span>
                    {onTrackFlight && (
                      <button
                        type="button"
                        onClick={() => onTrackFlight(f)}
                        disabled={isTracked}
                        className={`rounded-full px-3.5 py-1 text-xs font-extrabold transition ${
                          isTracked
                            ? "bg-emerald-600 text-white"
                            : "bg-[#0466E8] text-white hover:bg-[#0353bd]"
                        }`}
                      >
                        {isTracked ? "✓ Tracked" : "+ Track Flight"}
                      </button>
                    )}
                  </div>
                </div>

                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div className="rounded-xl bg-white p-3.5 shadow-sm">
                    <p className="text-xs font-bold uppercase tracking-wider text-sky-600">
                      Departure · {f.departure.iata}
                    </p>
                    <p className="mt-0.5 text-sm font-bold text-[#0B2D64]">
                      {f.departure.airport || f.departure.iata}
                    </p>
                    <p className="mt-2 text-xs text-slate-600">
                      Scheduled:{" "}
                      <span className="font-bold text-slate-900">
                        {formatLocalTime(f.departure.scheduled, f.departure.timezone)}
                      </span>{" "}
                      · Actual:{" "}
                      <span className="font-bold text-slate-900">
                        {formatLocalTime(f.departure.actual, f.departure.timezone)}
                      </span>
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Terminal: {f.departure.terminal || "—"} · Gate:{" "}
                      {f.departure.gate || "—"}
                    </p>
                  </div>

                  <div className="rounded-xl bg-white p-3.5 shadow-sm">
                    <p className="text-xs font-bold uppercase tracking-wider text-emerald-600">
                      Arrival · {f.arrival.iata}
                    </p>
                    <p className="mt-0.5 text-sm font-bold text-[#0B2D64]">
                      {f.arrival.airport || f.arrival.iata}
                    </p>
                    <p className="mt-2 text-xs text-slate-600">
                      Scheduled:{" "}
                      <span className="font-bold text-slate-900">
                        {formatLocalTime(f.arrival.scheduled, f.arrival.timezone)}
                      </span>{" "}
                      · Est:{" "}
                      <span className="font-bold text-slate-900">
                        {formatLocalTime(f.arrival.estimated, f.arrival.timezone)}
                      </span>
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Terminal: {f.arrival.terminal || "—"} · Gate:{" "}
                      {f.arrival.gate || "—"}
                    </p>
                  </div>
                </div>

                {f.live && (
                  <div className="mt-3 flex flex-wrap items-center gap-4 rounded-xl bg-[#0466E8]/10 px-4 py-2 text-xs font-bold text-[#0B2D64]">
                    <span>
                      📡 Live Position: {f.live.latitude.toFixed(2)}°,{" "}
                      {f.live.longitude.toFixed(2)}°
                    </span>
                    {f.live.altitude !== null && (
                      <span>Altitude: {Math.round(f.live.altitude)} m</span>
                    )}
                    {f.live.speedHorizontal !== null && (
                      <span>Speed: {Math.round(f.live.speedHorizontal)} km/h</span>
                    )}
                  </div>
                )}

                <p className="mt-3 text-right text-[11px] font-medium text-slate-400">
                  Flight Date: {f.flightDate || "—"} · Updated:{" "}
                  {new Date(f.lastUpdated).toLocaleTimeString()} · Source: Aviationstack
                </p>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}