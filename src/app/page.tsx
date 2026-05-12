import { DemoPortalLinks } from "@/components/portal/DemoPortalLinks";
import Link from "next/link";

export default function LoginPage() {
  return (
    <div className="relative min-h-[100svh] p-4">
      <div className="relative mx-auto grid min-h-[calc(100svh-2rem)] w-full max-w-5xl items-center gap-6 md:grid-cols-2 md:gap-8">
        {/* Left: login */}
        <div className="relative mx-auto w-full max-w-sm animate-in">
          {/* Top accent line */}
          <div className="absolute inset-x-0 -top-px h-px bg-gradient-to-r from-transparent via-cyan-500/60 to-transparent" />

          <div className="glass-heavy surface-lift p-7">
            <div className="mb-6 text-center">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-500 to-violet-600 shadow-[0_12px_36px_rgba(2,6,23,0.12)]">
                <img
                  src="/gurukull-mark.svg"
                  alt="Gurukull"
                  className="h-10 w-10"
                />
              </div>
              <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
                Welcome back
              </h1>
              <p className="mt-1 text-sm text-slate-600">
                Sign in to Gurukull
              </p>
            </div>

            <form className="stagger space-y-3.5">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-600">
                  Email address
                </label>
                <input
                  type="email"
                  placeholder="admin@school.com"
                  className="w-full rounded-xl border border-slate-900/10 bg-white/60 px-4 py-2.5 text-[13px] text-slate-900 placeholder:text-slate-500 outline-none transition-all duration-200 focus:border-cyan-500/40 focus:bg-white/80 focus:shadow-[0_0_0_3px_rgba(6,182,212,0.16)]"
                />
              </div>
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label className="block text-xs font-medium text-slate-600">
                  Password
                  </label>
                  <Link
                    href="/forgot-password"
                    className="text-xs font-medium text-cyan-700 transition-colors hover:text-cyan-800"
                  >
                    Forgot password?
                  </Link>
                </div>
                <input
                  type="password"
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-slate-900/10 bg-white/60 px-4 py-2.5 text-[13px] text-slate-900 placeholder:text-slate-500 outline-none transition-all duration-200 focus:border-cyan-500/40 focus:bg-white/80 focus:shadow-[0_0_0_3px_rgba(6,182,212,0.16)]"
                />
              </div>

              <button
                type="submit"
                className="mt-2 w-full rounded-xl bg-gradient-to-r from-cyan-500 to-cyan-600 py-2.25 text-sm font-medium text-[#030712] shadow-[0_10px_30px_rgba(2,6,23,0.12),_0_0_20px_rgba(6,182,212,0.22)] transition-all duration-200 hover:-translate-y-[1px] hover:from-cyan-400 hover:to-cyan-500 hover:shadow-[0_14px_42px_rgba(2,6,23,0.14),_0_0_26px_rgba(6,182,212,0.28)] active:translate-y-0 active:scale-[0.99]"
              >
                Sign in
              </button>

              <div className="pt-2 text-center text-xs text-slate-600">
                <span>Need an invite? </span>
                <Link
                  href="/request-access"
                  className="font-medium text-cyan-700 transition-colors hover:text-cyan-800"
                >
                  Request access
                </Link>
                <span className="text-slate-500"> (invite-only)</span>
              </div>
            </form>

            <div className="pt-3">
              <DemoPortalLinks />
            </div>
          </div>
        </div>

        {/* Right: visual filler (desktop) */}
        <div className="relative hidden md:block">
          <div className="relative mx-auto max-w-md">
            <div className="glass-medium surface-lift float-slow p-5">
              <p className="text-[10px] font-semibold tracking-[0.22em] uppercase text-slate-500">
                Product preview
              </p>
              <h2 className="mt-2 text-lg font-semibold tracking-tight text-slate-900">
                Gurukull, in one workspace
              </h2>

              <p className="mt-2 text-[13px] leading-5 text-slate-600">
                A modern, multi-module platform for admins, teachers, and
                parents. Sign in to see your school’s real data.
              </p>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="surface-lift rounded-2xl border border-slate-900/10 bg-white/55 p-3.5">
                  <p className="text-[10px] font-semibold tracking-[0.22em] uppercase text-slate-500">
                    Students
                  </p>
                  <p className="mt-2 text-sm font-semibold text-slate-900">
                    Profiles, admissions, IDs
                  </p>
                  <p className="mt-1 text-xs text-slate-600">
                    One record across modules
                  </p>
                </div>
                <div className="surface-lift rounded-2xl border border-slate-900/10 bg-white/55 p-3.5">
                  <p className="text-[10px] font-semibold tracking-[0.22em] uppercase text-slate-500">
                    Attendance
                  </p>
                  <p className="mt-2 text-sm font-semibold text-slate-900">
                    Mark, review, export
                  </p>
                  <p className="mt-1 text-xs text-slate-600">
                    Class & section views
                  </p>
                </div>
                <div className="surface-lift rounded-2xl border border-slate-900/10 bg-white/55 p-3.5">
                  <p className="text-[10px] font-semibold tracking-[0.22em] uppercase text-slate-500">
                    Fees
                  </p>
                  <p className="mt-2 text-sm font-semibold text-slate-900">
                    Plans, receipts, dues
                  </p>
                  <p className="mt-1 text-xs text-slate-600">
                    Automated reminders
                  </p>
                </div>
                <div className="surface-lift rounded-2xl border border-slate-900/10 bg-white/55 p-3.5">
                  <p className="text-[10px] font-semibold tracking-[0.22em] uppercase text-slate-500">
                    Exams & Reports
                  </p>
                  <p className="mt-2 text-sm font-semibold text-slate-900">
                    Marksheets & analytics
                  </p>
                  <p className="mt-1 text-xs text-slate-600">
                    Print-ready PDFs
                  </p>
                </div>
              </div>

              <div className="surface-lift mt-3.5 rounded-2xl border border-slate-900/10 bg-white/55 p-3.5">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-[10px] font-semibold tracking-[0.22em] uppercase text-slate-500">
                    Built-in
                  </p>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-cyan-500/12 px-2 py-0.5 text-xs font-medium text-cyan-800">
                      Multi-tenant
                    </span>
                    <span className="rounded-full bg-violet-500/12 px-2 py-0.5 text-xs font-medium text-violet-800">
                      Role-based
                    </span>
                  </div>
                </div>
                <ul className="mt-2.5 space-y-2 text-[13px] text-slate-700">
                  <li className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-cyan-500" />
                    Fast global search across modules
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-violet-500" />
                    Audit-friendly exports (CSV/PDF)
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                    Clean, consistent UI system
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
