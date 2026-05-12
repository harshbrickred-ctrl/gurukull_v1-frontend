/* eslint-disable @next/next/no-form-state */
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");

  const isEmailValid = useMemo(() => {
    const value = email.trim();
    return value.length > 3 && value.includes("@") && value.includes(".");
  }, [email]);

  return (
    <div className="relative min-h-[100svh] p-4">
      <div className="relative mx-auto flex min-h-[calc(100svh-2rem)] w-full max-w-5xl items-center justify-center">
        <div className="grid w-full items-start justify-items-center gap-4 md:grid-cols-2 md:items-center md:gap-6">
          {/* Form card */}
          <div className="relative w-full max-w-sm animate-in">
            <div className="absolute inset-x-0 -top-px h-px bg-gradient-to-r from-transparent via-cyan-500/60 to-transparent" />

            <div className="glass-heavy surface-lift p-7">
              <div className="mb-6 text-center">
                <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
                  Reset password
                </h1>
                <p className="mt-1 text-sm text-slate-600">
                  We’ll send an OTP to your email.
                </p>
              </div>

              <form
                className="stagger space-y-3.5"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!isEmailValid) return;
                  const next = `/forgot-password/verify-otp?email=${encodeURIComponent(
                    email.trim()
                  )}`;
                  router.push(next);
                }}
              >
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-600">
                    Email address
                  </label>
                  <input
                    type="email"
                    placeholder="admin@school.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-xl border border-slate-900/10 bg-white/60 px-4 py-2.5 text-[13px] text-slate-900 placeholder:text-slate-500 outline-none transition-all duration-200 focus:border-cyan-500/40 focus:bg-white/80 focus:shadow-[0_0_0_3px_rgba(6,182,212,0.16)]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={!isEmailValid}
                  className="mt-2 w-full rounded-xl bg-gradient-to-r from-cyan-500 to-cyan-600 py-2.25 text-sm font-medium text-[#030712] shadow-[0_10px_30px_rgba(2,6,23,0.12),_0_0_20px_rgba(6,182,212,0.22)] transition-all duration-200 hover:-translate-y-[1px] hover:from-cyan-400 hover:to-cyan-500 hover:shadow-[0_14px_42px_rgba(2,6,23,0.14),_0_0_26px_rgba(6,182,212,0.28)] active:translate-y-0 active:scale-[0.99] disabled:pointer-events-none disabled:opacity-60"
                >
                  Send OTP
                </button>

                <div className="pt-1 text-center text-xs text-slate-600">
                  <Link
                    href="/"
                    className="font-medium text-cyan-700 transition-colors hover:text-cyan-800"
                  >
                    Back to sign in
                  </Link>
                </div>
              </form>
            </div>
          </div>

          {/* Info card */}
          <div className="w-full max-w-sm md:max-w-md">
            <div className="glass-medium surface-lift p-5">
              <p className="text-[10px] font-semibold tracking-[0.22em] uppercase text-slate-500">
                About this screen
              </p>
              <h2 className="mt-2 text-base font-semibold tracking-tight text-slate-900">
                How OTP reset works
              </h2>
              <ul className="mt-3 space-y-2 text-[13px] leading-5 text-slate-700">
                <li className="flex gap-2">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-500" />
                  Enter your email and we’ll send a one-time code (OTP).
                </li>
                <li className="flex gap-2">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-violet-500" />
                  Verify the OTP to confirm it’s really you.
                </li>
                <li className="flex gap-2">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
                  Then set a new password for your account.
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

