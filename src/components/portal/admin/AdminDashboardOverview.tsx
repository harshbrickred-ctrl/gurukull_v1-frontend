"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  Bell,
  CalendarDays,
  ClipboardCheck,
  GraduationCap,
  HandCoins,
  School,
  Users,
} from "lucide-react";

import { StatCard } from "@/components/portal/StatCard";
import { demoFeeInvoices, demoParent } from "@/lib/demoData/parentPortal";
import { splitEventsByToday } from "@/lib/demoData/parentEventsDemo";
import { readTeacherLeaveRequests } from "@/lib/demoData/teacherLeaveDemo";

function useBumpOn(events: string[]): number {
  const [v, setV] = useState(0);
  useEffect(() => {
    const bump = () => setV((x) => x + 1);
    for (const e of events) window.addEventListener(e, bump);
    return () => {
      for (const e of events) window.removeEventListener(e, bump);
    };
  }, [events]);
  return v;
}

export function AdminDashboardOverview() {
  const bump = useBumpOn([
    "gurukull-teacher-leave-update",
    "gurukull-teacher-announcements-update",
    "gurukull-teacher-homework-update",
    "gurukull-teacher-attendance-update",
  ]);

  const { upcoming, past } = splitEventsByToday();

  const feeUnpaid = useMemo(
    () => demoFeeInvoices.filter((i) => i.status !== "PAID").length,
    [],
  );

  const teacherLeavePending = useMemo(
    () => readTeacherLeaveRequests().filter((r) => r.status === "SUBMITTED").length,
    [bump],
  );


  const linkedStudents = demoParent.children.length;
  const classCount = 3; // demo scaffold
  const staffCount = 12; // demo scaffold

  return (
    <div className="space-y-8">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Students"
          value={String(linkedStudents)}
          hint="Demo seed (linked family)"
          icon={<GraduationCap className="h-5 w-5" />}
        />
        <StatCard
          label="Classes"
          value={String(classCount)}
          hint="Sections in demo teacher profile"
          icon={<School className="h-5 w-5" />}
        />
        <StatCard
          label="Staff"
          value={String(staffCount)}
          hint="Placeholder count"
          icon={<Users className="h-5 w-5" />}
        />
        <StatCard
          label="Fees"
          value={String(feeUnpaid)}
          hint="Unpaid invoices (demo)"
          icon={<HandCoins className="h-5 w-5" />}
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Teacher leaves"
          value={String(teacherLeavePending)}
          hint="Pending admin approvals"
          icon={<ClipboardCheck className="h-5 w-5" />}
        />
        <StatCard
          label="Events"
          value={String(upcoming.length)}
          hint={`${past.length} past events in demo`}
          icon={<CalendarDays className="h-5 w-5" />}
        />
      </div>

      <div className="glass-medium surface-lift rounded-2xl border border-slate-900/10 p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-500">
              Quick actions
            </p>
            <p className="mt-1 text-sm font-semibold text-slate-900">
              Jump into a module
            </p>
            <p className="mt-1 text-xs text-slate-600">
              These are placeholders until we wire real admin workflows.
            </p>
          </div>
          <div className="inline-flex items-center gap-2 rounded-xl bg-cyan-500/10 px-3 py-2 text-xs font-semibold text-cyan-950 ring-1 ring-cyan-500/25">
            <Bell className="h-4 w-4" aria-hidden />
            Demo overview
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <Link
            href="/admin/leave"
            className="rounded-xl border border-slate-900/10 bg-white/70 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-white"
          >
            Review teacher leave →
          </Link>
          <Link
            href="/teacher/leave"
            className="rounded-xl border border-slate-900/10 bg-white/70 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-white"
          >
            Teacher portal leave approvals →
          </Link>
        </div>
      </div>
    </div>
  );
}

