"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { Lock, Loader2 } from "lucide-react";
import { swalError, swalSuccess } from "@/lib/swal";

export function AdminLogin() {
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/auth/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        const msg = data.error || "Invalid passcode.";
        setError(msg);
        setLoading(false);
        void swalError("Sign In Failed", msg);
        return;
      }
      await swalSuccess("Welcome to Crown CMS", "Signed in successfully.");
      window.location.reload();
    } catch {
      const msg = "Network error while signing in.";
      setError(msg);
      setLoading(false);
      void swalError("Connection Error", msg);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0f1f14] px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border border-white/15 bg-[#16291c] p-7 text-white shadow-2xl sm:p-9">
        <div className="flex flex-col items-center text-center">
          <img
            src="/wp-content/uploads/2025/09/whislod.png"
            alt="Crown Indian Cuisine Windang"
            className="h-16 w-auto object-contain"
          />
          <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-[#ff9c00]/40 bg-[#ff9c00]/10 px-3.5 py-1 text-xs font-semibold text-[#ff9c00]">
            <Lock className="h-3.5 w-3.5" />
            Admin CMS
          </div>
          <h1 className="font-serif-heading mt-3 text-2xl text-white sm:text-3xl">
            Crown Management Portal
          </h1>
          <p className="mt-2 text-xs text-white/70">
            Sign in to edit pages, menu items, blog posts, offers, gallery, sidebar, and bookings.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="admin-password" className="block text-xs font-medium text-white/80">
              Admin Passcode
            </label>
            <input
              id="admin-password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="mt-1.5 w-full rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-sm text-white placeholder:text-white/45 focus:border-[#ff9c00] focus:outline-none"
            />
          </div>

          {error && (
            <p className="rounded-xl border border-red-400/40 bg-red-500/15 px-3.5 py-2 text-xs text-red-200">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-[#ff9c00] px-6 py-3 text-sm font-semibold text-[#0f1f14] transition hover:bg-[#e08900] disabled:opacity-60"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            Sign In to Admin
          </button>
        </form>

        <div className="mt-6 text-center">
          <Link href="/" className="text-xs text-white/70 underline hover:text-[#ff9c00]">
            ← Back to Website
          </Link>
        </div>
      </div>
    </div>
  );
}
