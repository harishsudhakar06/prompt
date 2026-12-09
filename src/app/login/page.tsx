"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { MotionConfig, motion } from "framer-motion";
import {
  ArrowRight,
  CheckCircle2,
  LogIn,
  LogOut,
  Mail,
  Sparkles,
  User,
} from "lucide-react";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import {
  UserSession,
  getSafeRedirectPath,
  loadUserSession,
  signInWithEmail,
  signOutUser,
  validateLoginInput,
} from "@/lib/auth";

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = getSafeRedirectPath(searchParams.get("next"));

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [session, setSession] = useState<UserSession | null>(null);

  useEffect(() => {
    const current = loadUserSession();
    setSession(current && !current.isGuest ? current : null);
  }, []);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    const check = validateLoginInput(name, email);
    if (!check.valid) {
      setError(check.error ?? "Please enter valid login details.");
      return;
    }
    const created = signInWithEmail(name, email);
    setSession(created);
    router.replace(nextPath);
  };

  const handleLogout = () => {
    signOutUser();
    setSession(null);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />

      <main className="mx-auto flex w-full max-w-6xl flex-1 items-center justify-center px-4 py-12 sm:px-6">
        <motion.section
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.18 }}
          aria-labelledby="login-heading"
          className="glass-card w-full max-w-md rounded-3xl p-7 sm:p-8"
        >
          <div className="mb-6 text-center">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 via-blue-600 to-cyan-500 text-white shadow-lg shadow-indigo-500/25">
              <Sparkles className="h-6 w-6" aria-hidden="true" />
            </div>
            <h1
              id="login-heading"
              className="text-2xl font-extrabold text-slate-900"
            >
              Login to Event Manager AI
            </h1>
            <p className="mt-1.5 text-sm text-slate-600">
              Please login with your name and email to access the home page and
              multi-agent event planner.
            </p>
          </div>

          {session ? (
            <div className="space-y-5">
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-center">
                <CheckCircle2
                  className="mx-auto h-8 w-8 text-emerald-600"
                  aria-hidden="true"
                />
                <p className="mt-2 text-sm font-bold text-emerald-950">
                  Logged in as {session.name}
                </p>
                {session.email && (
                  <p className="text-xs text-emerald-800">{session.email}</p>
                )}
              </div>

              <div className="flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={() => router.replace(nextPath)}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 via-blue-600 to-cyan-500 px-5 py-3 text-sm font-bold text-white shadow-md shadow-indigo-500/25 transition duration-150 hover:brightness-105 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                >
                  Open Home Page
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-bold text-rose-700 transition duration-150 hover:bg-rose-100 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  Logout
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-rose-300 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-900"
                >
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                <div>
                  <label
                    htmlFor="login-name"
                    className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-slate-800"
                  >
                    <User
                      className="h-4 w-4 text-indigo-600"
                      aria-hidden="true"
                    />
                    Full Name
                  </label>
                  <input
                    id="login-name"
                    name="name"
                    type="text"
                    required
                    placeholder="e.g. Priya Sharma"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:border-indigo-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                  />
                </div>

                <div>
                  <label
                    htmlFor="login-email"
                    className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-slate-800"
                  >
                    <Mail
                      className="h-4 w-4 text-sky-600"
                      aria-hidden="true"
                    />
                    Email Address
                  </label>
                  <input
                    id="login-email"
                    name="email"
                    type="email"
                    required
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:border-indigo-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                  />
                </div>

                <button
                  type="submit"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 via-blue-600 to-cyan-500 px-5 py-3 text-sm font-bold text-white shadow-md shadow-indigo-500/25 transition duration-150 hover:brightness-105 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2"
                >
                  <LogIn className="h-4 w-4" aria-hidden="true" />
                  Login
                </button>
              </form>
            </div>
          )}
        </motion.section>
      </main>

      <SiteFooter />
    </div>
  );
}

export default function LoginPage() {
  return (
    <MotionConfig reducedMotion="user">
      <Suspense
        fallback={
          <div className="min-h-screen p-8 text-center text-slate-600">
            Loading login...
          </div>
        }
      >
        <LoginContent />
      </Suspense>
    </MotionConfig>
  );
}
