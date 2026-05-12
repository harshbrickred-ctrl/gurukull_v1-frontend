/* eslint-disable @next/next/no-form-state */
"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";

function validatePassword(pw: string) {
  const value = pw.trim();
  return {
    ok: value.length >= 8,
    lengthOk: value.length >= 8,
  };
}

function ResetPasswordContent() {
  const router = useRouter();
  const params = useSearchParams();
  const email = (params.get("email") ?? "").trim();

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "success">("idle");
  const [redirectIn, setRedirectIn] = useState<number | null>(null);
  const redirectTimeoutRef = useRef<number | null>(null);
  const redirectIntervalRef = useRef<number | null>(null);

  const pw = useMemo(() => validatePassword(password), [password]);
  const matches = useMemo(() => confirm.length > 0 && confirm === password, [confirm, password]);
  const canSubmit = pw.ok && matches;

  useEffect(() => {
    if (status !== "success") return;

    setRedirectIn(3);
    redirectIntervalRef.current = window.setInterval(() => {
      setRedirectIn((s) => (s === null ? s : Math.max(0, s - 1)));
    }, 1000);

    redirectTimeoutRef.current = window.setTimeout(() => {
      // Prefer client-side navigation, but hard-navigate as a fallback.
      router.replace("/");
      window.setTimeout(() => {
        window.location.assign("/");
      }, 150);
    }, 3000);

    return () => {
      if (redirectIntervalRef.current !== null) {
        window.clearInterval(redirectIntervalRef.current);
        redirectIntervalRef.current = null;
      }
      if (redirectTimeoutRef.current !== null) {
        window.clearTimeout(redirectTimeoutRef.current);
        redirectTimeoutRef.current = null;
      }
    };
  }, [router, status]);

  const isBusy = status !== "idle";

  return (
    <div className="relative min-h-[100svh] p-4">
      <div className="relative mx-auto flex min-h-[calc(100svh-2rem)] w-full max-w-5xl items-center justify-center">
        <div className="grid w-full items-start justify-items-center gap-4 md:grid-cols-2 md:items-center md:gap-6">
          {/* Reset card */}
          <div className="relative w-full max-w-sm animate-in">
            <div className="absolute inset-x-0 -top-px h-px bg-gradient-to-r from-transparent via-cyan-500/60 to-transparent" />

            <div className="glass-heavy surface-lift p-7">
              <div className="mb-6 text-center">
                <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
                  Set a new password
                </h1>
                <p className="mt-1 text-sm text-slate-600">
                  Create a strong password for{" "}
                  <span className="font-medium text-slate-800">
                    {email || "your account"}
                  </span>
                  .
                </p>
              </div>

              {status === "success" && (
                <div className="mb-4 rounded-2xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-900">
                  <p className="font-medium">Password changed successfully.</p>
                  <p className="mt-1 text-xs text-emerald-900/80">
                    Redirecting to login{redirectIn !== null ? ` in ${redirectIn}s` : ""}…
                  </p>
                </div>
              )}

              <form
                className="stagger space-y-3.5"
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!canSubmit || isBusy) return;

                  setStatus("submitting");

                  // UI-only flow: simulate success, show message, then redirect.
                  await new Promise((r) => setTimeout(r, 700));

                  setPassword("");
                  setConfirm("");
                  setStatus("success");
                }}
              >
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-600">
                    New password
                  </label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 8 characters"
                    disabled={isBusy}
                    className="w-full rounded-xl border border-slate-900/10 bg-white/60 px-4 py-2.5 text-[13px] text-slate-900 placeholder:text-slate-500 outline-none transition-all duration-200 focus:border-cyan-500/40 focus:bg-white/80 focus:shadow-[0_0_0_3px_rgba(6,182,212,0.16)]"
                  />
                  <p className={`mt-2 text-xs ${pw.lengthOk ? "text-emerald-700" : "text-slate-600"}`}>
                    {pw.lengthOk ? "Looks good." : "Use at least 8 characters."}
                  </p>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-600">
                    Confirm password
                  </label>
                  <input
                    type="password"
                    value={confirm}
                    onChange={(e) => setConfirm(e.target.value)}
                    placeholder="Re-enter password"
                    disabled={isBusy}
                    className="w-full rounded-xl border border-slate-900/10 bg-white/60 px-4 py-2.5 text-[13px] text-slate-900 placeholder:text-slate-500 outline-none transition-all duration-200 focus:border-cyan-500/40 focus:bg-white/80 focus:shadow-[0_0_0_3px_rgba(6,182,212,0.16)]"
                  />
                  {confirm.length > 0 && (
                    <p className={`mt-2 text-xs ${matches ? "text-emerald-700" : "text-rose-700"}`}>
                      {matches ? "Passwords match." : "Passwords do not match."}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={!canSubmit || isBusy}
                  className="mt-2 w-full rounded-xl bg-gradient-to-r from-cyan-500 to-cyan-600 py-2.25 text-sm font-medium text-[#030712] shadow-[0_10px_30px_rgba(2,6,23,0.12),_0_0_20px_rgba(6,182,212,0.22)] transition-all duration-200 hover:-translate-y-[1px] hover:from-cyan-400 hover:to-cyan-500 hover:shadow-[0_14px_42px_rgba(2,6,23,0.14),_0_0_26px_rgba(6,182,212,0.28)] active:translate-y-0 active:scale-[0.99] disabled:pointer-events-none disabled:opacity-60"
                >
                  {status === "submitting"
                    ? "Updating..."
                    : status === "success"
                      ? "Updated"
                      : "Update password"}
                </button>

                <div className="pt-1 text-center text-xs text-slate-600">
                  <Link
                    href="/forgot-password/verify-otp"
                    className="font-medium text-cyan-700 transition-colors hover:text-cyan-800 aria-disabled:pointer-events-none aria-disabled:opacity-60"
                    aria-disabled={isBusy}
                    tabIndex={isBusy ? -1 : 0}
                  >
                    Back to OTP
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
                Choose a strong password
              </h2>
              <ul className="mt-3 space-y-2 text-[13px] leading-5 text-slate-700">
                <li className="flex gap-2">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-500" />
                  Use at least 8 characters (more is better).
                </li>
                <li className="flex gap-2">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-violet-500" />
                  Avoid common words and reused passwords.
                </li>
                <li className="flex gap-2">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
                  After updating, you’ll be redirected to sign in.
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[100svh] items-center justify-center p-4 text-sm text-slate-600">
          Loading…
        </div>
      }
    >
      <ResetPasswordContent />
    </Suspense>
  );
}
