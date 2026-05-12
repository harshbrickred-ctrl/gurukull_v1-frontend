"use client";

import { useEffect, useMemo, useState } from "react";

import {
  approveTeacherLeaveRequest,
  declineTeacherLeaveRequest,
  formatDateLong,
  readTeacherLeaveRequests,
  type DemoTeacherLeaveRequest,
} from "@/lib/demoData/teacherLeaveDemo";

function statusPill(s: DemoTeacherLeaveRequest["status"]) {
  const map: Record<DemoTeacherLeaveRequest["status"], string> = {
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

function AdminActionPanel({ req }: { req: DemoTeacherLeaveRequest }) {
  const [note, setNote] = useState("");
  return (
    <div className="mt-3 rounded-xl border border-slate-900/10 bg-white/60 p-3">
      <label className="block">
        <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
          Admin note (optional)
        </span>
        <input
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="E.g. approved, arrange substitute / please update dates…"
          className="mt-1.5 w-full rounded-xl border border-slate-900/15 bg-white/80 px-3 py-2 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-cyan-500/35"
        />
      </label>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => approveTeacherLeaveRequest(req.id, note)}
          className="rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
        >
          Approve
        </button>
        <button
          type="button"
          onClick={() => declineTeacherLeaveRequest(req.id, note)}
          className="rounded-lg bg-rose-600 px-3 py-2 text-xs font-semibold text-white hover:bg-rose-700"
        >
          Decline
        </button>
        <p className="text-[11px] text-slate-500">Demo actions write to this device.</p>
      </div>
    </div>
  );
}

export function AdminTeacherLeaveApprovals() {
  const [ready, setReady] = useState(false);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const bump = () => setTick((t) => t + 1);
    window.addEventListener("gurukull-teacher-leave-update", bump);
    setReady(true);
    return () =>
      window.removeEventListener("gurukull-teacher-leave-update", bump);
  }, []);

  const rows = useMemo(() => (ready ? readTeacherLeaveRequests() : []), [ready, tick]);
  const pending = rows.filter((r) => r.status === "SUBMITTED").length;

  if (!ready) {
    return (
      <div className="rounded-xl border border-slate-900/10 bg-white/50 px-4 py-3 text-sm text-slate-500">
        Loading leave requests…
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-900/10 bg-white/50 px-4 py-3 text-sm text-slate-700">
        Pending teacher leave requests:{" "}
        <strong className="text-slate-900">{pending}</strong>
      </div>

      <ul className="divide-y divide-slate-900/10 overflow-hidden rounded-2xl border border-slate-900/10 bg-white/60">
        {rows.length === 0 ? (
          <li className="px-4 py-6 text-sm text-slate-600">
            No teacher leave requests yet.
          </li>
        ) : (
          rows.map((r) => (
            <li key={r.id} className="px-4 py-3">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-slate-900">
                    {r.teacherName}
                  </p>
                  <p className="mt-1 text-xs text-slate-700">
                    {formatDateLong(r.fromDate)} – {formatDateLong(r.toDate)}
                  </p>
                  <p className="mt-2 text-xs text-slate-700">{r.reason}</p>
                  {r.attachment ? (
                    <p className="mt-2 text-[11px] text-slate-500">
                      Attachment (demo): {r.attachment.fileName} ·{" "}
                      {Math.max(1, Math.round(r.attachment.sizeBytes / 1024))} KB
                    </p>
                  ) : null}
                  {r.adminNote ? (
                    <p className="mt-2 text-[11px] text-slate-600">
                      Note:{" "}
                      <span className="font-medium text-slate-700">{r.adminNote}</span>
                    </p>
                  ) : null}

                  {r.status === "SUBMITTED" ? <AdminActionPanel req={r} /> : null}
                </div>

                <div className="flex shrink-0 items-center justify-between gap-3 sm:flex-col sm:items-end">
                  {statusPill(r.status)}
                  <p className="font-mono text-[10px] text-slate-400">
                    {new Date(r.submittedAtISO).toLocaleString("en-IN")}
                  </p>
                </div>
              </div>
            </li>
          ))
        )}
      </ul>
    </div>
  );
}

