"use client";

import { useEffect, useMemo, useState } from "react";

import { demoParent } from "@/lib/demoData/parentPortal";
import {
  formatDateLong,
  readLeaveRequests,
  type DemoLeaveRequest,
} from "@/lib/demoData/parentLeaveDemo";

function statusPill(s: DemoLeaveRequest["status"]) {
  const map: Record<DemoLeaveRequest["status"], string> = {
    SUBMITTED: "bg-amber-500/12 text-amber-950 ring-amber-500/25",
    APPROVED: "bg-emerald-500/12 text-emerald-950 ring-emerald-500/25",
    DECLINED: "bg-rose-500/12 text-rose-950 ring-rose-500/25",
  };
  return (
    <span
      className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ring-1 ${map[s]}`}
    >
      {s}
    </span>
  );
}

function studentNames(ids: string[]): string {
  const map = new Map(demoParent.children.map((c) => [c.id, c.fullName]));
  return ids.map((id) => map.get(id) ?? id).join(" · ");
}

export function LeaveRequestsList() {
  const [ready, setReady] = useState(false);
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const bump = () => setTick((t) => t + 1);
    window.addEventListener("gurukull-leave-demo-update", bump);
    setReady(true);
    return () => window.removeEventListener("gurukull-leave-demo-update", bump);
  }, []);

  const rows = useMemo(() => (ready ? readLeaveRequests() : []), [tick, ready]);

  if (!ready) {
    return (
      <div className="rounded-xl border border-slate-900/10 bg-white/50 px-4 py-3 text-sm text-slate-500">
        Loading leave requests…
      </div>
    );
  }

  if (rows.length === 0) {
    return (
      <div className="rounded-xl border border-slate-900/10 bg-white/50 px-4 py-3 text-sm text-slate-600">
        No leave requests submitted yet.
      </div>
    );
  }

  return (
    <ul className="divide-y divide-slate-900/10 overflow-hidden rounded-2xl border border-slate-900/10 bg-white/60">
      {rows.map((r) => (
        <li key={r.id} className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-slate-900">
              {formatDateLong(r.fromDate)} – {formatDateLong(r.toDate)}
            </p>
            <p className="mt-0.5 text-xs text-slate-600">{studentNames(r.studentIds)}</p>
            <p className="mt-2 text-xs text-slate-700">{r.reason}</p>
            {r.teacherNote ? (
              <p className="mt-2 text-[11px] text-slate-600">
                Teacher note:{" "}
                <span className="font-medium text-slate-700">{r.teacherNote}</span>
              </p>
            ) : null}
            {r.attachment ? (
              <p className="mt-2 text-[11px] text-slate-500">
                Attachment (demo): {r.attachment.fileName} ·{" "}
                {Math.max(1, Math.round(r.attachment.sizeBytes / 1024))} KB
              </p>
            ) : null}
          </div>
          <div className="flex shrink-0 items-center justify-between gap-3 sm:flex-col sm:items-end">
            {statusPill(r.status)}
            <p className="font-mono text-[10px] text-slate-400">
              {new Date(r.submittedAtISO).toLocaleString("en-IN")}
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
}

