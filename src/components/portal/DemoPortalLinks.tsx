"use client";

import Link from "next/link";
import { setDemoRole } from "@/lib/demoRole";

export function DemoPortalLinks() {
  return (
    <div className="surface-lift rounded-2xl border border-dashed border-slate-900/15 bg-white/40 p-3 text-center">
      <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
        Local preview (invite-only in production)
      </p>
      <div className="mt-2 grid gap-2 sm:grid-cols-2">
        <Link
          href="/parent"
          onClick={() => setDemoRole("parent")}
          className="inline-flex items-center justify-center rounded-xl border border-slate-900/10 bg-white/70 px-3 py-2 text-xs font-medium text-slate-800 transition-all duration-200 hover:-translate-y-0.5 hover:bg-white hover:shadow-sm active:translate-y-0"
        >
          Continue as parent (demo)
        </Link>
        <Link
          href="/student"
          onClick={() => setDemoRole("student")}
          className="inline-flex items-center justify-center rounded-xl border border-slate-900/10 bg-white/70 px-3 py-2 text-xs font-medium text-slate-800 transition-all duration-200 hover:-translate-y-0.5 hover:bg-white hover:shadow-sm active:translate-y-0"
        >
          Continue as student (demo)
        </Link>
        <Link
          href="/teacher"
          onClick={() => setDemoRole("teacher")}
          className="inline-flex items-center justify-center rounded-xl border border-slate-900/10 bg-white/70 px-3 py-2 text-xs font-medium text-slate-800 transition-all duration-200 hover:-translate-y-0.5 hover:bg-white hover:shadow-sm active:translate-y-0"
        >
          Continue as teacher (demo)
        </Link>
        <Link
          href="/admin"
          onClick={() => setDemoRole("admin")}
          className="inline-flex items-center justify-center rounded-xl border border-slate-900/10 bg-white/70 px-3 py-2 text-xs font-medium text-slate-800 transition-all duration-200 hover:-translate-y-0.5 hover:bg-white hover:shadow-sm active:translate-y-0"
        >
          Continue as admin (demo)
        </Link>
        <Link
          href="/super-admin"
          className="inline-flex items-center justify-center rounded-xl border border-slate-900/10 bg-white/70 px-3 py-2 text-xs font-medium text-slate-800 transition-all duration-200 hover:-translate-y-0.5 hover:bg-white hover:shadow-sm active:translate-y-0"
        >
          Continue as super admin (SaaS)
        </Link>
      </div>
    </div>
  );
}
