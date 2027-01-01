"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function LoginPage() {
  const router = useRouter();
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);

    try {
      if (isSignUp) {
        const { error: signUpError } = await supabase.auth.signUp({
          email,
          password,
        });
        if (signUpError) throw signUpError;
        setMessage(
          "Account created! Check your email to confirm your account, then log in."
        );
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (signInError) throw signInError;
        router.push("/dashboard");
      }
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Authentication failed.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-[#0466E8] via-[#1E88F5] to-[#74C0FC] px-4 py-10 font-sans text-white">
      <style jsx global>{`
        @keyframes floatMascot {
          0%, 100% { transform: translateY(0px) rotate(-2deg); }
          50% { transform: translateY(-8px) rotate(1.5deg); }
        }
        .animate-float-mascot {
          animation: floatMascot 3.4s ease-in-out infinite;
        }
      `}</style>

      {/* Back to Home */}
      <Link
        href="/"
        className="mb-6 flex items-center gap-2.5 transition hover:opacity-90"
      >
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

      {/* Card */}
      <div className="w-full max-w-md rounded-3xl bg-white p-8 text-[#0B2D64] shadow-[0_20px_50px_rgba(4,44,110,0.28)]">
        {/* Mini Floating Mascot */}
        <div className="mx-auto mb-3 w-24 animate-float-mascot">
          <svg viewBox="0 0 180 140" className="w-full drop-shadow-md" fill="none">
            <path d="M40 78L6 56L16 90L55 96Z" fill="#0B5ED7" />
            <ellipse cx="42" cy="94" rx="14" ry="12" fill="#0A3A75" />
            <ellipse cx="42" cy="94" rx="9" ry="7.5" fill="#1E293B" />
            <ellipse cx="96" cy="78" rx="48" ry="42" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="3" />
            <path
              d="M52 54C56 26 130 22 140 50L136 58C105 46 72 48 52 54Z"
              fill="#0F2A56"
            />
            <ellipse cx="96" cy="54" rx="44" ry="10" fill="#1E293B" />
            <path d="M84 35L96 39L108 35L104 41L96 44L88 41Z" fill="#FFD43B" />
            <ellipse cx="80" cy="48" rx="15" ry="10" fill="#0B5ED7" stroke="#B45309" strokeWidth="4" />
            <ellipse cx="114" cy="47" rx="14" ry="9" fill="#0B5ED7" stroke="#B45309" strokeWidth="4" />
            <circle cx="82" cy="76" r="8" fill="#0F2A56" />
            <circle cx="84" cy="73" r="3" fill="white" />
            <path d="M106 76C110 70 118 70 122 76" stroke="#0F2A56" strokeWidth="4" strokeLinecap="round" />
            <path d="M88 92C94 103 108 102 112 90C104 94 94 94 88 92Z" fill="#DC2626" />
            <path d="M132 82L168 96L154 114L122 98Z" fill="#0B5ED7" />
          </svg>
        </div>

        <h1 className="text-center text-2xl font-extrabold tracking-tight">
          {isSignUp ? "Join FlightCircle" : "Welcome back"}
        </h1>
        <p className="mt-1.5 text-center text-sm text-slate-600">
          {isSignUp
            ? "Create an account to track group trips and arrival timelines."
            : "Log in to view your group trips and arrival timelines."}
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-bold text-[#0B2D64]">
              Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl border-2 border-slate-200 px-4 py-2.5 text-sm text-slate-900 outline-none transition focus:border-[#0466E8]"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-bold text-[#0B2D64]">
              Password
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
              className="w-full rounded-xl border-2 border-slate-200 px-4 py-2.5 text-sm text-slate-900 outline-none transition focus:border-[#0466E8]"
            />
          </div>

          {error && (
            <div className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-sm font-medium text-amber-800">
              {error}
            </div>
          )}

          {message && (
            <div className="rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-2.5 text-sm font-medium text-emerald-800">
              {message}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-2xl bg-[#FFD43B] py-3 text-sm font-extrabold text-[#0B2D64] shadow-[0_8px_18px_rgba(4,44,110,0.16)] transition hover:scale-[1.01] hover:bg-[#ffe066] disabled:opacity-60"
          >
            {loading
              ? "Please wait..."
              : isSignUp
              ? "Create Account ✈️"
              : "Log In ✈️"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          {isSignUp ? "Already have an account?" : "New to FlightCircle?"}{" "}
          <button
            type="button"
            onClick={() => {
              setIsSignUp(!isSignUp);
              setError(null);
              setMessage(null);
            }}
            className="font-extrabold text-[#0466E8] hover:underline"
          >
            {isSignUp ? "Log in" : "Sign up"}
          </button>
        </p>
      </div>
    </div>
  );
}