"use client";

import { useEffect, useMemo, useState } from "react";

import { demoParent } from "@/lib/demoData/parentPortal";
import {
  formatDateLong,
  readMeetingRequests,
  type DemoMeetingRequest,
} from "@/lib/demoData/parentMeetingsDemo";

function statusPill(s: DemoMeetingRequest["status"]) {
  const map: Record<DemoMeetingRequest["status"], string> = {
    REQUESTED: "bg-amber-500/12 text-amber-950 ring-amber-500/25",
    APPROVED: "bg-emerald-500/12 text-emerald-950 ring-emerald-500/25",
    DECLINED: "bg-rose-500/12 text-rose-950 ring-rose-500/25",
  };
  const label: Record<DemoMeetingRequest["status"], string> = {
    REQUESTED: "Requested",
    APPROVED: "Approved",
    DECLINED: "Declined",
  };
  return (
    <span
      className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ring-1 ${map[s]}`}
    >
      {label[s]}
    </span>
  );
}

function studentName(id: string): string {
  return demoParent.children.find((c) => c.id === id)?.fullName ?? id;
}

export function MeetingRequestsList() {
  const [ready, setReady] = useState(false);
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const bump = () => setTick((t) => t + 1);
    window.addEventListener("gurukull-meetings-demo-update", bump);
    setReady(true);
    return () =>
      window.removeEventListener("gurukull-meetings-demo-update", bump);
  }, []);

  const rows = useMemo(() => (ready ? readMeetingRequests() : []), [tick, ready]);

  if (!ready) {
    return (
      <div className="rounded-xl border border-slate-900/10 bg-white/50 px-4 py-3 text-sm text-slate-500">
        Loading meeting requests…
      </div>
    );
  }

  if (rows.length === 0) {
    return (
      <div className="rounded-xl border border-slate-900/10 bg-white/50 px-4 py-3 text-sm text-slate-600">
        No meeting requests yet.
      </div>
    );
  }

  return (
    <ul className="divide-y divide-slate-900/10 overflow-hidden rounded-2xl border border-slate-900/10 bg-white/60">
      {rows.map((r) => (
        <li key={r.id} className="px-4 py-3">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-slate-900">
                {studentName(r.studentId)} · Class teacher {r.teacherNameShort}
              </p>
              <p className="mt-1 text-xs text-slate-700">{r.reason}</p>
              {r.status === "APPROVED" && r.scheduledDate && r.scheduledTimeHHMM ? (
                <p className="mt-2 text-xs text-emerald-900">
                  Scheduled:{" "}
                  <strong>{formatDateLong(r.scheduledDate)}</strong> ·{" "}
                  <strong>{r.scheduledTimeHHMM}</strong>
                  {r.mode ? ` · ${r.mode}` : ""}
                </p>
              ) : null}
              {r.teacherNote ? (
                <p className="mt-2 text-[11px] text-slate-600">
                  Note: <span className="font-medium text-slate-700">{r.teacherNote}</span>
                </p>
              ) : null}
            </div>

            <div className="flex shrink-0 items-center justify-between gap-3 sm:flex-col sm:items-end">
              {statusPill(r.status)}
              <p className="font-mono text-[10px] text-slate-400">
                {new Date(r.submittedAtISO).toLocaleString("en-IN")}
              </p>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}

