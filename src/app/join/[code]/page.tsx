"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import { supabase } from "@/lib/supabase";

interface Trip {
  id: string;
  name: string;
  destination: string;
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
  "Delayed",
  "Gate Changed",
  "Cancelled",
  "Landed",
] as const;

function getStatusBadgeClasses(status: string) {
  switch (status) {
    case "Delayed":
      return "bg-amber-50 text-amber-700 border-amber-200";
    case "Cancelled":
      return "bg-red-50 text-red-700 border-red-200";
    case "Gate Changed":
      return "bg-purple-50 text-purple-700 border-purple-200";
    case "Landed":
      return "bg-sky-50 text-sky-700 border-sky-200";
    default:
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
  }
}

function toMinutes(timeStr: string): number {
  if (!timeStr) return 0;
  const [h, m] = timeStr.split(":").map(Number);
  return (h || 0) * 60 + (m || 0);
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

  // Fetch live status & ETA for a single flight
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

      const updates: Partial<Flight> = { status: data.status };
      if (data.arrival_time) {
        updates.arrival_time = data.arrival_time;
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
        ["Delayed", "Cancelled", "Gate Changed"].includes(f.status)
      ),
    [flights]
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <p className="text-sm text-slate-600">Loading trip details...</p>
      </div>
    );
  }

  if (!trip) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm">
          <h1 className="text-lg font-bold text-slate-900">Trip Not Found</h1>
          <p className="mt-1 text-sm text-slate-600">
            {error || "Double-check your invite link and try again."}
          </p>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 py-10 px-4">
      <div className="mx-auto max-w-4xl space-y-6">
        {/* Header */}
        <header className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700 border border-emerald-200">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Live
              </span>
              <span className="text-xs font-medium text-slate-500">
                Code: {trip.invite_code}
              </span>
            </div>
            <h1 className="mt-2 text-2xl font-bold text-slate-900">
              {trip.name}
            </h1>
            <p className="text-sm text-slate-600">
              Destination: {trip.destination}
            </p>
          </div>
        </header>

        {/* Error Alert */}
        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Live Flight Problems Banner */}
        {problemFlights.length > 0 && (
          <div className="rounded-2xl border border-amber-200 bg-amber-50/80 p-5">
            <h2 className="text-sm font-bold text-amber-900">
              Live Flight Alerts ({problemFlights.length})
            </h2>
            <div className="mt-2 space-y-1.5">
              {problemFlights.map((f) => (
                <p key={f.id} className="text-sm text-amber-900">
                  <span className="font-semibold">{f.traveler_name}</span> (
                  {f.flight_number}) is marked{" "}
                  <span className="font-semibold">{f.status}</span> — check
                  cab-share timing.
                </p>
              ))}
            </div>
          </div>
        )}

        <div className="grid gap-6 md:grid-cols-3">
          {/* Add Flight Form */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm h-fit">
            <h2 className="text-base font-semibold text-slate-900">
              Add Your Flight
            </h2>
            <form onSubmit={handleAddFlight} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Traveler Name
                </label>
                <input
                  type="text"
                  required
                  value={travelerName}
                  onChange={(e) => setTravelerName(e.target.value)}
                  placeholder="Alex"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-100"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Flight Number
                </label>
                <input
                  type="text"
                  required
                  value={flightNumber}
                  onChange={(e) => setFlightNumber(e.target.value.toUpperCase())}
                  placeholder="6E204"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm uppercase outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-100"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700">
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
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm uppercase outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-100"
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
                <label className="block text-xs font-medium text-slate-700">
                  Arrival Time
                </label>
                <input
                  type="time"
                  required
                  value={arrivalTime}
                  onChange={(e) => setArrivalTime(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-100"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-lg bg-sky-600 py-2 text-sm font-semibold text-white hover:bg-sky-700 disabled:opacity-50"
              >
                {submitting ? "Adding..." : "+ Add Flight"}
              </button>
            </form>
          </section>

          {/* Group Flights & Cab-Share Windows */}
          <section className="md:col-span-2 space-y-6">
            {/* Cab-Share Windows */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="text-base font-semibold text-slate-900">
                Cab-Share Windows (60 min)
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
                      className="rounded-xl border border-slate-200 bg-slate-50 p-3"
                    >
                      <p className="text-xs font-semibold text-slate-600">
                        Group {idx + 1} • Arriving around{" "}
                        {group[0].arrival_time}
                      </p>
                      <p className="mt-1 text-sm text-slate-900">
                        {group.map((f) => f.traveler_name).join(", ")}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Group Flights List */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-semibold text-slate-900">
                  Group Flights ({flights.length})
                </h2>
                <button
                  type="button"
                  onClick={handleRefreshAll}
                  disabled={
                    refreshingAll ||
                    flights.every(
                      (f) => f.status === "Landed" || f.status === "Cancelled"
                    )
                  }
                  className="rounded-lg border border-sky-200 bg-sky-50 px-3 py-1.5 text-xs font-semibold text-sky-700 hover:bg-sky-100 disabled:opacity-50"
                >
                  {refreshingAll ? "Updating all..." : "Refresh All Live"}
                </button>
              </div>
              {flights.length === 0 ? (
                <p className="mt-2 text-sm text-slate-500">
                  No flights added yet. Be the first!
                </p>
              ) : (
                <div className="mt-3 divide-y divide-slate-100">
                  {flights.map((f) => (
                    <div
                      key={f.id}
                      className="flex flex-wrap items-center justify-between gap-3 py-3"
                    >
                      <div>
                        <p className="text-sm font-semibold text-slate-900">
                          {f.traveler_name}{" "}
                          <span className="font-normal text-slate-500">
                            • {f.flight_number} ({f.origin})
                          </span>
                        </p>
                        <p className="text-xs text-slate-600">
                          Arrives at{" "}
                          <span className="font-medium">{f.arrival_time}</span>
                        </p>
                      </div>

                      <div className="flex items-center gap-3">
                        <select
                          value={f.status}
                          onChange={(e) =>
                            handleStatusChange(f.id, e.target.value)
                          }
                          className={`rounded-full border px-2.5 py-0.5 text-xs font-medium outline-none cursor-pointer ${getStatusBadgeClasses(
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
                          className="text-xs font-medium text-sky-600 hover:underline disabled:opacity-50"
                        >
                          {refreshingId === f.id
                            ? "Checking..."
                            : "Refresh Live"}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDeleteFlight(f.id)}
                          className="text-xs font-medium text-red-600 hover:underline"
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
      </div>
    </main>
  );
}

export default function JoinTripPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
          <p className="text-sm text-slate-600">Loading trip...</p>
        </div>
      }
    >
      <JoinTripContent />
    </Suspense>
  );
}