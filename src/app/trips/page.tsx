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
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-[#0466E8] via-[#1E88F5] to-[#74C0FC] text-sm font-bold text-white">
        ✈️ Loading your trips...
      </div>
    );
  }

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

          <nav className="flex flex-wrap items-center gap-3">
            <Link
              href="/dashboard"
              className="rounded-full bg-white/15 px-4 py-2 text-sm font-bold text-white backdrop-blur-sm transition hover:bg-white/25"
            >
              Dashboard
            </Link>
            {userEmail && (
              <span className="hidden rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-white/90 sm:inline">
                {userEmail}
              </span>
            )}
            <button
              type="button"
              onClick={handleSignOut}
              className="rounded-full bg-[#FFD43B] px-4 py-2 text-sm font-extrabold text-[#0B2D64] shadow-md transition hover:scale-105 hover:bg-[#ffe066]"
            >
              Sign Out
            </button>
          </nav>
        </header>

        <main className="mt-8 grid gap-6 lg:grid-cols-3">
          {/* Create Trip Card */}
          <section className="rounded-3xl bg-white p-6 text-[#0B2D64] shadow-[0_14px_34px_rgba(4,44,110,0.18)] lg:col-span-1">
            <h2 className="text-xl font-extrabold tracking-tight">
              Create a Group Trip
            </h2>
            <p className="mt-1 text-xs text-slate-600">
              Start a shared board and invite friends with one link.
            </p>

            <form onSubmit={handleCreateTrip} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                  Trip Name
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Weekend Getaway"
                  className="mt-1.5 w-full rounded-2xl border-2 border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-900 outline-none transition focus:border-[#0466E8]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                  Destination
                </label>
                <input
                  type="text"
                  required
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  placeholder="Goa"
                  className="mt-1.5 w-full rounded-2xl border-2 border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-900 outline-none transition focus:border-[#0466E8]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                  Arrival Date
                </label>
                <input
                  type="date"
                  required
                  value={tripDate}
                  onChange={(e) => setTripDate(e.target.value)}
                  className="mt-1.5 w-full rounded-2xl border-2 border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-900 outline-none transition focus:border-[#0466E8]"
                />
              </div>

              {error && (
                <p className="rounded-2xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-2xl bg-[#FFD43B] px-4 py-3 text-sm font-extrabold text-[#0B2D64] shadow-[0_6px_14px_rgba(4,44,110,0.14)] transition hover:scale-[1.01] hover:bg-[#ffe066] disabled:opacity-60"
              >
                {submitting ? "Creating..." : "+ Create Trip ✈️"}
              </button>
            </form>
          </section>

          {/* Trips List */}
          <section className="lg:col-span-2">
            <div className="mb-4 flex items-center justify-between">
              <h1 className="text-2xl font-extrabold tracking-tight text-white">
                Your Trips ({trips.length})
              </h1>
            </div>

            {trips.length === 0 ? (
              <div className="rounded-3xl bg-white/95 p-10 text-center text-[#0B2D64] shadow-[0_14px_34px_rgba(4,44,110,0.18)]">
                <p className="text-lg font-extrabold">No trips yet</p>
                <p className="mt-1 text-sm text-slate-600">
                  Create your first group trip on the left to generate a
                  shareable invite link.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {trips.map((trip) => (
                  <div
                    key={trip.id}
                    className="flex flex-col justify-between gap-4 rounded-3xl bg-white p-5 text-[#0B2D64] shadow-[0_12px_28px_rgba(4,44,110,0.16)] transition hover:scale-[1.005] sm:flex-row sm:items-center"
                  >
                    <div>
                      <span className="inline-block rounded-full bg-sky-100 px-3 py-0.5 text-xs font-extrabold text-[#0466E8]">
                        {trip.trip_date}
                      </span>
                      <h3 className="mt-2 text-xl font-extrabold tracking-tight">
                        {trip.title}
                      </h3>
                      <p className="mt-0.5 text-sm text-slate-600">
                        Destination:{" "}
                        <span className="font-bold text-[#0B2D64]">
                          {trip.destination}
                        </span>{" "}
                        · Code:{" "}
                        <span className="rounded-lg bg-slate-100 px-2 py-0.5 font-mono text-xs font-bold text-[#0B2D64]">
                          {trip.invite_code}
                        </span>
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <Link
                        href={`/join/${trip.invite_code}`}
                        className="rounded-2xl bg-[#0466E8] px-4 py-2 text-xs font-extrabold text-white transition hover:bg-[#0353bd]"
                      >
                        Open Trip
                      </Link>
                      <button
                        type="button"
                        onClick={() => copyInviteLink(trip.invite_code, trip.id)}
                        className="rounded-2xl border-2 border-slate-200 bg-white px-4 py-2 text-xs font-bold text-[#0B2D64] transition hover:bg-slate-50"
                      >
                        {copiedId === trip.id ? "✓ Copied!" : "Copy Invite Link"}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteTrip(trip.id)}
                        className="rounded-2xl border-2 border-rose-100 bg-rose-50 px-4 py-2 text-xs font-bold text-rose-600 transition hover:bg-rose-100"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </main>
      </div>
    </div>
  );
}