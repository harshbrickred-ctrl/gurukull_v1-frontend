/* eslint-disable @next/next/no-form-state */
"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";

function normalizeOtp(value: string) {
  return value.replace(/\D/g, "").slice(0, 6);
}

function maskEmail(email: string) {
  const [user, domain] = email.split("@");
  if (!user || !domain) return email;
  const head = user.slice(0, 2);
  const tail = user.slice(-1);
  return `${head}${"*".repeat(Math.max(1, user.length - 3))}${tail}@${domain}`;
}

function VerifyOtpContent() {
  const router = useRouter();
  const params = useSearchParams();
  const email = (params.get("email") ?? "").trim();

  const [otp, setOtp] = useState("");
  const [cooldown, setCooldown] = useState(20);

  useEffect(() => {
    if (cooldown <= 0) return;
    const id = window.setInterval(() => setCooldown((c) => c - 1), 1000);
    return () => window.clearInterval(id);
  }, [cooldown]);

  const isOtpValid = useMemo(() => otp.length === 6, [otp]);
  const canResend = cooldown <= 0;

  return (
    <div className="relative min-h-[100svh] p-4">
      <div className="relative mx-auto flex min-h-[calc(100svh-2rem)] w-full max-w-5xl items-center justify-center">
        <div className="grid w-full items-start justify-items-center gap-4 md:grid-cols-2 md:items-center md:gap-6">
          {/* Verify card */}
          <div className="relative w-full max-w-sm animate-in">
            <div className="absolute inset-x-0 -top-px h-px bg-gradient-to-r from-transparent via-cyan-500/60 to-transparent" />

            <div className="glass-heavy surface-lift p-7">
              <div className="mb-6 text-center">
                <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
                  Verify OTP
                </h1>
                <p className="mt-1 text-sm text-slate-600">
                  Enter the 6-digit code sent to{" "}
                  <span className="font-medium text-slate-800">
                    {email ? maskEmail(email) : "your email"}
                  </span>
                  .
                </p>
              </div>

              <form
                className="stagger space-y-3.5"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!isOtpValid) return;
                  const next = `/forgot-password/reset-password?email=${encodeURIComponent(
                    email
                  )}`;
                  router.push(next);
                }}
              >
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-600">
                    One-time password (OTP)
                  </label>
                  <input
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    placeholder="••••••"
                    value={otp}
                    onChange={(e) => setOtp(normalizeOtp(e.target.value))}
                    className="w-full rounded-xl border border-slate-900/10 bg-white/60 px-4 py-2.5 text-[13px] text-slate-900 placeholder:text-slate-500 outline-none transition-all duration-200 focus:border-cyan-500/40 focus:bg-white/80 focus:shadow-[0_0_0_3px_rgba(6,182,212,0.16)]"
                  />
                  <div className="mt-2 flex items-center justify-between text-xs">
                    <span className="text-slate-600">
                      Didn’t get a code?
                    </span>
                    <button
                      type="button"
                      disabled={!canResend}
                      onClick={() => {
                        setCooldown(20);
                      }}
                      className="font-medium text-cyan-700 transition-colors hover:text-cyan-800 disabled:pointer-events-none disabled:opacity-60"
                    >
                      {canResend ? "Resend OTP" : `Resend in ${cooldown}s`}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={!isOtpValid}
                  className="mt-2 w-full rounded-xl bg-gradient-to-r from-cyan-500 to-cyan-600 py-2.25 text-sm font-medium text-[#030712] shadow-[0_10px_30px_rgba(2,6,23,0.12),_0_0_20px_rgba(6,182,212,0.22)] transition-all duration-200 hover:-translate-y-[1px] hover:from-cyan-400 hover:to-cyan-500 hover:shadow-[0_14px_42px_rgba(2,6,23,0.14),_0_0_26px_rgba(6,182,212,0.28)] active:translate-y-0 active:scale-[0.99] disabled:pointer-events-none disabled:opacity-60"
                >
                  Verify OTP
                </button>

                <div className="pt-1 text-center text-xs text-slate-600">
                  <Link
                    href="/forgot-password"
                    className="font-medium text-cyan-700 transition-colors hover:text-cyan-800"
                  >
                    Change email
                  </Link>
                </div>
              </form>
            </div>
          </div>

          {/* Info card */}
          <div className="w-full max-w-sm md:max-w-md">
            <div className="glass-medium surface-lift p-5">
              <p className="text-[10px] font-semibold tracking-[0.22em] uppercase text-slate-500">
                About this step
              </p>
              <h2 className="mt-2 text-base font-semibold tracking-tight text-slate-900">
                Verify before reset
              </h2>
              <ul className="mt-3 space-y-2 text-[13px] leading-5 text-slate-700">
                <li className="flex gap-2">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-500" />
                  OTP verification protects accounts from unauthorized resets.
                </li>
                <li className="flex gap-2">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-violet-500" />
                  Codes expire quickly and can be resent if needed.
                </li>
                <li className="flex gap-2">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
                  After verification, you’ll choose a new password.
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function VerifyOtpPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[100svh] items-center justify-center p-4 text-sm text-slate-600">
          Loading…
        </div>
      }
    >
      <VerifyOtpContent />
    </Suspense>
  );
}
