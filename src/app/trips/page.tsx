"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

interface Trip {
  id: string;
  title: string;
  destination: string;
  trip_date: string;
  invite_code: string;
  created_by: string;
}

function generateInviteCode(destination: string) {
  const prefix = destination
    .replace(/[^a-zA-Z]/g, "")
    .toUpperCase()
    .slice(0, 3)
    .padEnd(3, "X");
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let random = "";
  for (let i = 0; i < 4; i++) {
    random += chars[Math.floor(Math.random() * chars.length)];
  }
  return `${prefix}-${random}-FC`;
}

export default function TripsPage() {
  const router = useRouter();
  const [userId, setUserId] = useState<string | null>(null);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [trips, setTrips] = useState<Trip[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Create Trip Form
  const [title, setTitle] = useState("");
  const [destination, setDestination] = useState("");
  const [tripDate, setTripDate] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    async function loadData() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.push("/login");
        return;
      }

      setUserId(user.id);
      setUserEmail(user.email ?? null);

      const { data: tripData, error: tripError } = await supabase
        .from("trips")
        .select("*")
        .eq("created_by", user.id)
        .order("trip_date", { ascending: true });

      if (tripError) {
        setError(tripError.message);
      } else {
        setTrips(tripData ?? []);
      }

      setLoading(false);
    }

    loadData();
  }, [router]);

  async function handleCreateTrip(e: React.FormEvent) {
    e.preventDefault();
    if (!userId) return;

    setSubmitting(true);
    setError(null);

    const inviteCode = generateInviteCode(destination);

    const { data, error: insertError } = await supabase
      .from("trips")
      .insert([
        {
          title: title.trim(),
          destination: destination.trim(),
          trip_date: tripDate,
          invite_code: inviteCode,
          created_by: userId,
        },
      ])
      .select()
      .single();

    if (insertError) {
      setError(insertError.message);
    } else if (data) {
      setTrips((prev) => [...prev, data]);
      setTitle("");
      setDestination("");
      setTripDate("");
    }

    setSubmitting(false);
  }

  async function copyInviteLink(code: string, id: string) {
    const url = `${window.location.origin}/join/${code}`;
    await navigator.clipboard.writeText(url);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  }

  async function handleDeleteTrip(id: string) {
    const confirmed = window.confirm("Delete this trip and all its flights?");
    if (!confirmed) return;

    const { error: deleteError } = await supabase
      .from("trips")
      .delete()
      .eq("id", id);

    if (deleteError) {
      setError(deleteError.message);
    } else {
      setTrips((prev) => prev.filter((t) => t.id !== id));
    }
  }

  async function handleSignOut() {
    await supabase.auth.signOut();
    router.push("/login");
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 text-sm text-slate-500">
        Loading your trips...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
          <Link
            href="/"
            className="flex items-center gap-2 font-semibold tracking-tight text-slate-900"
          >
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-sky-600 text-sm font-bold text-white">
              FC
            </span>
            <span className="text-lg">FlightCircle</span>
          </Link>

          <div className="flex items-center gap-3">
            {userEmail && (
              <span className="hidden text-xs text-slate-500 sm:inline">
                {userEmail}
              </span>
            )}
            <button
              type="button"
              onClick={handleSignOut}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        <div className="grid gap-8 lg:grid-cols-3">
          {/* Create Trip Form */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-1">
            <h2 className="text-lg font-bold text-slate-900">
              Create a Group Trip
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Start a shared board and invite friends with one link.
            </p>

            <form onSubmit={handleCreateTrip} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Trip Name
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Weekend Getaway"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-100"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Destination
                </label>
                <input
                  type="text"
                  required
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  placeholder="Goa"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-100"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Arrival Date
                </label>
                <input
                  type="date"
                  required
                  value={tripDate}
                  onChange={(e) => setTripDate(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-100"
                />
              </div>

              {error && (
                <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-lg bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-sky-700 disabled:opacity-60"
              >
                {submitting ? "Creating..." : "+ Create Trip"}
              </button>
            </form>
          </section>

          {/* Trips List */}
          <section className="lg:col-span-2">
            <h1 className="mb-4 text-xl font-bold text-slate-900">
              Your Trips ({trips.length})
            </h1>

            {trips.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
                <p className="font-medium text-slate-900">No trips yet</p>
                <p className="mt-1 text-sm text-slate-500">
                  Create your first group trip on the left to generate a
                  shareable invite link.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {trips.map((trip) => (
                  <div
                    key={trip.id}
                    className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center"
                  >
                    <div>
                      <p className="text-xs font-medium text-sky-600">
                        {trip.trip_date}
                      </p>
                      <h3 className="text-lg font-bold text-slate-900">
                        {trip.title}
                      </h3>
                      <p className="text-sm text-slate-600">
                        Destination: {trip.destination} · Code:{" "}
                        <span className="font-mono font-medium text-slate-800">
                          {trip.invite_code}
                        </span>
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <Link
                        href={`/join/${trip.invite_code}`}
                        className="rounded-lg bg-sky-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-sky-700"
                      >
                        Open Trip
                      </Link>
                      <button
                        type="button"
                        onClick={() => copyInviteLink(trip.invite_code, trip.id)}
                        className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                      >
                        {copiedId === trip.id ? "Copied!" : "Copy Invite Link"}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteTrip(trip.id)}
                        className="rounded-lg border border-red-200 bg-white px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}