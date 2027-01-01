"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { supabase } from "@/lib/supabase";

interface Trip {
  id: string;
  title?: string;
  name?: string;
  destination: string;
  trip_date?: string;
  invite_code: string;
}

interface Flight {
  id: string;
  trip_id?: string;
  traveler_name: string;
  flight_number: string;
  origin: string;
  arrival_time: string;
  status: string;
}

const AIRPORTS = [
  // India
  { code: "COK", city: "Kochi", name: "Cochin International Airport" },
  { code: "TRV", city: "Thiruvananthapuram", name: "Trivandrum International Airport" },
  { code: "CCJ", city: "Kozhikode", name: "Calicut International Airport" },
  { code: "CNN", city: "Kannur", name: "Kannur International Airport" },
  { code: "BLR", city: "Bengaluru", name: "Kempegowda International Airport" },
  { code: "MAA", city: "Chennai", name: "Chennai International Airport" },
  { code: "HYD", city: "Hyderabad", name: "Rajiv Gandhi International Airport" },
  { code: "BOM", city: "Mumbai", name: "Chhatrapati Shivaji Maharaj International Airport" },
  { code: "DEL", city: "New Delhi", name: "Indira Gandhi International Airport" },
  { code: "GOI", city: "Goa (Dabolim)", name: "Dabolim Airport" },
  { code: "GOX", city: "Goa (Mopa)", name: "Manohar International Airport" },
  { code: "CCU", city: "Kolkata", name: "Netaji Subhas Chandra Bose International Airport" },
  { code: "PNQ", city: "Pune", name: "Pune Airport" },
  { code: "AMD", city: "Ahmedabad", name: "Sardar Vallabhbhai Patel International Airport" },
  { code: "JAI", city: "Jaipur", name: "Jaipur International Airport" },
  { code: "CJB", city: "Coimbatore", name: "Coimbatore International Airport" },
  // International Hubs
  { code: "DXB", city: "Dubai", name: "Dubai International Airport" },
  { code: "AUH", city: "Abu Dhabi", name: "Zayed International Airport" },
  { code: "SHJ", city: "Sharjah", name: "Sharjah International Airport" },
  { code: "DOH", city: "Doha", name: "Hamad International Airport" },
  { code: "SIN", city: "Singapore", name: "Singapore Changi Airport" },
  { code: "KUL", city: "Kuala Lumpur", name: "Kuala Lumpur International Airport" },
  { code: "BKK", city: "Bangkok", name: "Suvarnabhumi Airport" },
  { code: "CMB", city: "Colombo", name: "Bandaranaike International Airport" },
  { code: "LHR", city: "London", name: "Heathrow Airport" },
  { code: "JFK", city: "New York", name: "John F. Kennedy International Airport" },
];

const STATUS_OPTIONS = [
  "On Time",
  "Active",
  "Scheduled",
  "Delayed",
  "Gate Changed",
  "Cancelled",
  "Diverted",
  "Landed",
] as const;

function getStatusBadgeClasses(status: string) {
  switch (status) {
    case "Delayed":
      return "bg-amber-100 text-amber-800 border-amber-300";
    case "Cancelled":
    case "Diverted":
      return "bg-rose-100 text-rose-800 border-rose-300";
    case "Gate Changed":
      return "bg-purple-100 text-purple-800 border-purple-300";
    case "Active":
    case "Landed":
      return "bg-sky-100 text-sky-800 border-sky-300";
    default:
      return "bg-emerald-100 text-emerald-800 border-emerald-300";
  }
}

function toMinutes(timeStr: string): number {
  if (!timeStr) return 0;
  const [h, m] = timeStr.split(":").map(Number);
  return (h || 0) * 60 + (m || 0);
}

function extractHHMM(iso: string | null | undefined): string | null {
  if (!iso) return null;
  if (/^\d{2}:\d{2}/.test(iso)) return iso.slice(0, 5);
  try {
    const parts = iso.split("T")[1];
    if (parts && parts.length >= 5) return parts.slice(0, 5);
  } catch {
    return null;
  }
  return null;
}

function JoinTripContent() {
  const params = useParams();
  const code = String(params?.code || "").toUpperCase();

  const [trip, setTrip] = useState<Trip | null>(null);
  const [flights, setFlights] = useState<Flight[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Add flight form state
  const [travelerName, setTravelerName] = useState("");
  const [flightNumber, setFlightNumber] = useState("");
  const [origin, setOrigin] = useState("");
  const [arrivalTime, setArrivalTime] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Live refresh states
  const [refreshingId, setRefreshingId] = useState<string | null>(null);
  const [refreshingAll, setRefreshingAll] = useState(false);
  const [copied, setCopied] = useState(false);

  // Fetch trip + initial flights
  useEffect(() => {
    if (!code) return;

    async function loadTrip() {
      setLoading(true);
      setError(null);

      const { data: tripData, error: tripError } = await supabase
        .from("trips")
        .select("*")
        .eq("invite_code", code)
        .single();

      if (tripError || !tripData) {
        setError("Trip not found. Please check your invite code.");
        setLoading(false);
        return;
      }

      setTrip(tripData);

      const { data: flightData, error: flightError } = await supabase
        .from("flights")
        .select("*")
        .eq("trip_id", tripData.id);

      if (flightError) {
        setError(flightError.message);
      } else {
        const sorted = (flightData || []).sort(
          (a, b) => toMinutes(a.arrival_time) - toMinutes(b.arrival_time)
        );
        setFlights(sorted);
      }

      setLoading(false);
    }

    loadTrip();
  }, [code]);

  // Real-time subscription for flights table
  useEffect(() => {
    if (!trip?.id) return;

    const channel = supabase
      .channel(`flights-trip-${trip.id}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "flights",
          filter: `trip_id=eq.${trip.id}`,
        },
        (payload) => {
          if (payload.eventType === "INSERT") {
            const newFlight = payload.new as Flight;
            setFlights((prev) => {
              if (prev.some((f) => f.id === newFlight.id)) return prev;
              return [...prev, newFlight].sort(
                (a, b) => toMinutes(a.arrival_time) - toMinutes(b.arrival_time)
              );
            });
          } else if (payload.eventType === "UPDATE") {
            const updated = payload.new as Flight;
            setFlights((prev) =>
              prev
                .map((f) => (f.id === updated.id ? updated : f))
                .sort(
                  (a, b) =>
                    toMinutes(a.arrival_time) - toMinutes(b.arrival_time)
                )
            );
          } else if (payload.eventType === "DELETE") {
            const deletedId = payload.old?.id;
            setFlights((prev) => prev.filter((f) => f.id !== deletedId));
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [trip?.id]);

  // Add a new flight
  async function handleAddFlight(e: React.FormEvent) {
    e.preventDefault();
    if (!trip) return;

    setSubmitting(true);
    setError(null);

    const { data, error: insertError } = await supabase
      .from("flights")
      .insert([
        {
          trip_id: trip.id,
          traveler_name: travelerName.trim(),
          flight_number: flightNumber.trim().toUpperCase(),
          origin: origin.trim().toUpperCase(),
          arrival_time: arrivalTime,
          status: "On Time",
        },
      ])
      .select()
      .single();

    if (insertError) {
      setError(insertError.message);
    } else if (data) {
      setFlights((prev) => {
        if (prev.some((f) => f.id === data.id)) return prev;
        return [...prev, data].sort(
          (a, b) => toMinutes(a.arrival_time) - toMinutes(b.arrival_time)
        );
      });
      setTravelerName("");
      setFlightNumber("");
      setOrigin("");
      setArrivalTime("");
    }

    setSubmitting(false);
  }

  // Delete a flight
  async function handleDeleteFlight(flightId: string) {
    setError(null);
    const { error: deleteError } = await supabase
      .from("flights")
      .delete()
      .eq("id", flightId);

    if (deleteError) {
      setError(deleteError.message);
    } else {
      setFlights((prev) => prev.filter((f) => f.id !== flightId));
    }
  }

  // Manually update flight status
  async function handleStatusChange(flightId: string, newStatus: string) {
    setError(null);
    const { error: updateError } = await supabase
      .from("flights")
      .update({ status: newStatus })
      .eq("id", flightId);

    if (updateError) {
      setError(updateError.message);
    } else {
      setFlights((prev) =>
        prev.map((f) => (f.id === flightId ? { ...f, status: newStatus } : f))
      );
    }
  }

  // Fetch live status & ETA for a single flight (compatible with upgraded /api/flight-status)
  async function handleRefreshLive(flight: Flight) {
    setError(null);
    setRefreshingId(flight.id);

    try {
      const res = await fetch(
        `/api/flight-status?flight=${encodeURIComponent(flight.flight_number)}`
      );
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Could not fetch live flight status");
        return;
      }

      const live = Array.isArray(data.flights) ? data.flights[0] : data;
      const newStatus = live?.status || flight.status;
      const nextArrival =
        extractHHMM(live?.arrival?.estimated) ||
        extractHHMM(live?.arrival?.scheduled) ||
        live?.arrival_time ||
        null;

      const updates: Partial<Flight> = { status: newStatus };
      if (nextArrival) {
        updates.arrival_time = nextArrival;
      }

      const { error: updateError } = await supabase
        .from("flights")
        .update(updates)
        .eq("id", flight.id);

      if (updateError) {
        setError(updateError.message);
      } else {
        setFlights((prev) =>
          prev
            .map((f) => (f.id === flight.id ? { ...f, ...updates } : f))
            .sort((a, b) => toMinutes(a.arrival_time) - toMinutes(b.arrival_time))
        );
      }
    } catch {
      setError("Network error while checking live flight status.");
    } finally {
      setRefreshingId(null);
    }
  }

  // Refresh all active flights (skips Landed & Cancelled to save API quota)
  async function handleRefreshAll() {
    setRefreshingAll(true);
    setError(null);

    try {
      for (const f of flights) {
        if (f.status !== "Landed" && f.status !== "Cancelled") {
          await handleRefreshLive(f);
        }
      }
    } finally {
      setRefreshingAll(false);
    }
  }

  async function handleCopyLink() {
    await navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  // Group flights arriving within 60 minutes into Cab-Share Windows
  const cabGroups = useMemo(() => {
    if (flights.length === 0) return [];
    const sorted = [...flights].sort(
      (a, b) => toMinutes(a.arrival_time) - toMinutes(b.arrival_time)
    );

    const groups: Flight[][] = [[sorted[0]]];
    for (let i = 1; i < sorted.length; i++) {
      const current = sorted[i];
      const lastGroup = groups[groups.length - 1];
      const firstInGroup = lastGroup[0];
      if (
        toMinutes(current.arrival_time) -
          toMinutes(firstInGroup.arrival_time) <=
        60
      ) {
        lastGroup.push(current);
      } else {
        groups.push([current]);
      }
    }
    return groups;
  }, [flights]);

  // Active flight problems for the alert banner
  const problemFlights = useMemo(
    () =>
      flights.filter((f) =>
        ["Delayed", "Cancelled", "Gate Changed", "Diverted"].includes(f.status)
      ),
    [flights]
  );

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-[#0466E8] via-[#1E88F5] to-[#74C0FC] p-6 text-sm font-bold text-white">
        ✈️ Loading trip details...
      </div>
    );
  }

  if (!trip) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-[#0466E8] via-[#1E88F5] to-[#74C0FC] p-6">
        <div className="max-w-md rounded-3xl bg-white p-8 text-center text-[#0B2D64] shadow-[0_14px_34px_rgba(4,44,110,0.18)]">
          <h1 className="text-xl font-extrabold">Trip Not Found</h1>
          <p className="mt-2 text-sm text-slate-600">
            {error || "Double-check your invite link and try again."}
          </p>
          <Link
            href="/trips"
            className="mt-5 inline-block rounded-2xl bg-[#FFD43B] px-5 py-2.5 text-sm font-extrabold text-[#0B2D64] transition hover:bg-[#ffe066]"
          >
            Back to My Trips
          </Link>
        </div>
      </div>
    );
  }

  const tripTitle = trip.title || trip.name || `${trip.destination} Trip`;

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0466E8] via-[#1E88F5] to-[#74C0FC] font-sans text-white">
      <div className="mx-auto max-w-5xl px-5 pb-20 pt-6">
        {/* Top Nav */}
        <nav className="flex flex-wrap items-center justify-between gap-4">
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

          <div className="flex items-center gap-3">
            <Link
              href="/dashboard"
              className="rounded-full bg-white/15 px-4 py-2 text-sm font-bold text-white backdrop-blur-sm transition hover:bg-white/25"
            >
              Dashboard
            </Link>
            <Link
              href="/trips"
              className="rounded-full bg-white/15 px-4 py-2 text-sm font-bold text-white backdrop-blur-sm transition hover:bg-white/25"
            >
              My Trips
            </Link>
          </div>
        </nav>

        <main className="mt-8 space-y-6">
          {/* Trip Header Card */}
          <header className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-white p-6 text-[#0B2D64] shadow-[0_14px_34px_rgba(4,44,110,0.18)]">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-0.5 text-xs font-extrabold text-emerald-700">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
                  Live
                </span>
                <span className="rounded-lg bg-slate-100 px-2.5 py-0.5 font-mono text-xs font-bold text-[#0B2D64]">
                  {trip.invite_code}
                </span>
                {trip.trip_date && (
                  <span className="rounded-full bg-sky-100 px-2.5 py-0.5 text-xs font-bold text-[#0466E8]">
                    {trip.trip_date}
                  </span>
                )}
              </div>
              <h1 className="mt-2 text-2xl font-extrabold tracking-tight">
                {tripTitle}
              </h1>
              <p className="text-sm text-slate-600">
                Destination:{" "}
                <span className="font-bold text-[#0B2D64]">
                  {trip.destination}
                </span>
              </p>
            </div>

            <button
              type="button"
              onClick={handleCopyLink}
              className="rounded-2xl bg-[#FFD43B] px-5 py-2.5 text-sm font-extrabold text-[#0B2D64] shadow-md transition hover:scale-[1.02] hover:bg-[#ffe066]"
            >
              {copied ? "✓ Link Copied!" : "Copy Invite Link"}
            </button>
          </header>

          {/* Error Alert */}
          {error && (
            <div className="rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-900">
              {error}
            </div>
          )}

          {/* Live Flight Problems Banner */}
          {problemFlights.length > 0 && (
            <div className="rounded-3xl border-2 border-amber-300 bg-amber-50 p-5 text-amber-950 shadow-sm">
              <h2 className="text-sm font-extrabold uppercase tracking-wider text-amber-800">
                ⚠️ Live Flight Alerts ({problemFlights.length})
              </h2>
              <div className="mt-2 space-y-1.5">
                {problemFlights.map((f) => (
                  <p key={f.id} className="text-sm">
                    <span className="font-bold">{f.traveler_name}</span> (
                    {f.flight_number}) is marked{" "}
                    <span className="font-bold">{f.status}</span> — check
                    cab-share timing.
                  </p>
                ))}
              </div>
            </div>
          )}

          <div className="grid gap-6 md:grid-cols-3">
            {/* Add Flight Form */}
            <section className="h-fit rounded-3xl bg-white p-6 text-[#0B2D64] shadow-[0_14px_34px_rgba(4,44,110,0.18)]">
              <h2 className="text-lg font-extrabold">Add Your Flight</h2>
              <form onSubmit={handleAddFlight} className="mt-4 space-y-3.5">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                    Traveler Name
                  </label>
                  <input
                    type="text"
                    required
                    value={travelerName}
                    onChange={(e) => setTravelerName(e.target.value)}
                    placeholder="Alex"
                    className="mt-1 w-full rounded-2xl border-2 border-slate-200 px-3.5 py-2.5 text-sm font-semibold text-slate-900 outline-none transition focus:border-[#0466E8]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                    Flight Number
                  </label>
                  <input
                    type="text"
                    required
                    value={flightNumber}
                    onChange={(e) =>
                      setFlightNumber(e.target.value.toUpperCase())
                    }
                    placeholder="AI101 or 6E204"
                    className="mt-1 w-full rounded-2xl border-2 border-slate-200 px-3.5 py-2.5 text-sm font-semibold uppercase text-slate-900 outline-none transition focus:border-[#0466E8]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                    Flying From (Airport Code)
                  </label>
                  <input
                    type="text"
                    list="airports-list"
                    required
                    maxLength={4}
                    value={origin}
                    onChange={(e) => setOrigin(e.target.value.toUpperCase())}
                    placeholder="COK (or type city)"
                    className="mt-1 w-full rounded-2xl border-2 border-slate-200 px-3.5 py-2.5 text-sm font-semibold uppercase text-slate-900 outline-none transition focus:border-[#0466E8]"
                  />
                  <datalist id="airports-list">
                    {AIRPORTS.map((airport) => (
                      <option key={airport.code} value={airport.code}>
                        {airport.city} — {airport.name}
                      </option>
                    ))}
                  </datalist>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                    Arrival Time
                  </label>
                  <input
                    type="time"
                    required
                    value={arrivalTime}
                    onChange={(e) => setArrivalTime(e.target.value)}
                    className="mt-1 w-full rounded-2xl border-2 border-slate-200 px-3.5 py-2.5 text-sm font-semibold text-slate-900 outline-none transition focus:border-[#0466E8]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full rounded-2xl bg-[#FFD43B] py-3 text-sm font-extrabold text-[#0B2D64] shadow-md transition hover:scale-[1.01] hover:bg-[#ffe066] disabled:opacity-60"
                >
                  {submitting ? "Adding..." : "+ Add Flight ✈️"}
                </button>
              </form>
            </section>

            {/* Group Flights & Cab-Share Windows */}
            <section className="space-y-6 md:col-span-2">
              {/* Cab-Share Windows */}
              <div className="rounded-3xl bg-white p-6 text-[#0B2D64] shadow-[0_14px_34px_rgba(4,44,110,0.18)]">
                <h2 className="text-lg font-extrabold">
                  🚕 Cab-Share Windows (60 min)
                </h2>
                {cabGroups.length === 0 ? (
                  <p className="mt-2 text-sm text-slate-500">
                    Add flights to see automatic cab-share groups.
                  </p>
                ) : (
                  <div className="mt-3 space-y-3">
                    {cabGroups.map((group, idx) => (
                      <div
                        key={idx}
                        className="rounded-2xl border-2 border-sky-100 bg-sky-50/60 p-4"
                      >
                        <p className="text-xs font-extrabold uppercase tracking-wider text-[#0466E8]">
                          Group {idx + 1} · Arriving around{" "}
                          {group[0].arrival_time}
                        </p>
                        <p className="mt-1 text-sm font-bold text-[#0B2D64]">
                          {group.map((f) => f.traveler_name).join(", ")}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Group Flights List */}
              <div className="rounded-3xl bg-white p-6 text-[#0B2D64] shadow-[0_14px_34px_rgba(4,44,110,0.18)]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-lg font-extrabold">
                    Group Flights ({flights.length})
                  </h2>
                  <button
                    type="button"
                    onClick={handleRefreshAll}
                    disabled={
                      refreshingAll ||
                      flights.length === 0 ||
                      flights.every(
                        (f) => f.status === "Landed" || f.status === "Cancelled"
                      )
                    }
                    className="rounded-full bg-[#0466E8] px-4 py-1.5 text-xs font-extrabold text-white transition hover:bg-[#0353bd] disabled:opacity-50"
                  >
                    {refreshingAll ? "Updating all..." : "↻ Refresh All Live"}
                  </button>
                </div>

                {flights.length === 0 ? (
                  <p className="mt-3 text-sm text-slate-500">
                    No flights added yet. Be the first!
                  </p>
                ) : (
                  <div className="mt-4 divide-y divide-slate-100">
                    {flights.map((f) => (
                      <div
                        key={f.id}
                        className="flex flex-wrap items-center justify-between gap-3 py-3.5"
                      >
                        <div>
                          <p className="text-sm font-extrabold text-[#0B2D64]">
                            {f.traveler_name}{" "}
                            <span className="font-semibold text-slate-500">
                              · {f.flight_number} ({f.origin})
                            </span>
                          </p>
                          <p className="text-xs font-medium text-slate-600">
                            Arrives at{" "}
                            <span className="font-bold text-[#0B2D64]">
                              {f.arrival_time}
                            </span>
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2.5">
                          <select
                            value={f.status}
                            onChange={(e) =>
                              handleStatusChange(f.id, e.target.value)
                            }
                            className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-extrabold outline-none ${getStatusBadgeClasses(
                              f.status
                            )}`}
                          >
                            {STATUS_OPTIONS.map((opt) => (
                              <option key={opt} value={opt}>
                                {opt}
                              </option>
                            ))}
                          </select>

                          <button
                            type="button"
                            onClick={() => handleRefreshLive(f)}
                            disabled={refreshingId === f.id || refreshingAll}
                            className="rounded-full bg-sky-100 px-3 py-1 text-xs font-bold text-[#0466E8] transition hover:bg-sky-200 disabled:opacity-50"
                          >
                            {refreshingId === f.id
                              ? "Checking..."
                              : "↻ Refresh"}
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDeleteFlight(f.id)}
                            className="rounded-full bg-rose-50 px-3 py-1 text-xs font-bold text-rose-600 transition hover:bg-rose-100"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>
          </div>
        </main>
      </div>
    </div>
  );
}

export default function JoinTripPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-[#0466E8] via-[#1E88F5] to-[#74C0FC] p-6 text-sm font-bold text-white">
          ✈️ Loading trip...
        </div>
      }
    >
      <JoinTripContent />
    </Suspense>
  );
}