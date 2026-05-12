"use client";

import { useEffect, useMemo, useState } from "react";

import { demoParent } from "@/lib/demoData/parentPortal";
import {
  approveMeetingRequest,
  declineMeetingRequest,
  formatDateLong,
  minTeacherScheduleDateISO,
  readMeetingRequests,
  type DemoMeetingRequest,
} from "@/lib/demoData/parentMeetingsDemo";

function studentName(id: string): string {
  return demoParent.children.find((c) => c.id === id)?.fullName ?? id;
}

function statusPill(s: DemoMeetingRequest["status"]) {
  const map: Record<DemoMeetingRequest["status"], string> = {
    REQUESTED: "bg-amber-500/12 text-amber-950 ring-amber-500/25",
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

function TeacherApprovalPanel({ request }: { request: DemoMeetingRequest }) {
  const [date, setDate] = useState(minTeacherScheduleDateISO());
  const [time, setTime] = useState("10:30");
  const [mode, setMode] =
    useState<NonNullable<DemoMeetingRequest["mode"]>>("In-person");
  const [note, setNote] = useState("");

  return (
    <div className="mt-3 grid gap-3 rounded-xl border border-slate-900/10 bg-white/60 p-3 sm:grid-cols-2">
      <label className="block">
        <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
          Date
        </span>
        <input
          type="date"
          min={minTeacherScheduleDateISO()}
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="mt-1.5 w-full rounded-xl border border-slate-900/15 bg-white/80 px-3 py-2 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-cyan-500/35"
        />
      </label>
      <label className="block">
        <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
          Time
        </span>
        <input
          type="time"
          value={time}
          onChange={(e) => setTime(e.target.value)}
          className="mt-1.5 w-full rounded-xl border border-slate-900/15 bg-white/80 px-3 py-2 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-cyan-500/35"
        />
      </label>
      <label className="block sm:col-span-2">
        <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
          Mode
        </span>
        <select
          value={mode}
          onChange={(e) =>
            setMode(e.target.value as NonNullable<DemoMeetingRequest["mode"]>)
          }
          className="mt-1.5 w-full rounded-xl border border-slate-900/15 bg-white/80 px-3 py-2 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-cyan-500/35"
        >
          <option value="In-person">In-person</option>
          <option value="Phone">Phone</option>
          <option value="Video">Video</option>
        </select>
      </label>
      <label className="block sm:col-span-2">
        <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
          Note (optional)
        </span>
        <input
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="E.g. meet in staff room 3 / bring medical note…"
          className="mt-1.5 w-full rounded-xl border border-slate-900/15 bg-white/80 px-3 py-2 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-cyan-500/35"
        />
      </label>
      <div className="flex flex-wrap items-center gap-2 sm:col-span-2">
        <button
          type="button"
          onClick={() =>
            approveMeetingRequest(request.id, {
              scheduledDate: date,
              scheduledTimeHHMM: time,
              mode,
              teacherNote: note,
            })
          }
          className="rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
        >
          Approve
        </button>
        <button
          type="button"
          onClick={() => declineMeetingRequest(request.id, note)}
          className="rounded-lg bg-rose-600 px-3 py-2 text-xs font-semibold text-white hover:bg-rose-700"
        >
          Decline
        </button>
        <p className="text-[11px] text-slate-500">Demo actions write to this device.</p>
      </div>
    </div>
  );
}

export function TeacherMeetingApprovals() {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const bump = () => setTick((t) => t + 1);
    window.addEventListener("gurukull-meetings-demo-update", bump);
    return () => window.removeEventListener("gurukull-meetings-demo-update", bump);
  }, []);

  const all = useMemo(() => readMeetingRequests(), [tick]);
  const requested = all.filter((r) => r.status === "REQUESTED");

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-900/10 bg-white/50 px-4 py-3 text-sm text-slate-700">
        Pending requests:{" "}
        <strong className="text-slate-900">{requested.length}</strong>
      </div>

      <ul className="divide-y divide-slate-900/10 overflow-hidden rounded-2xl border border-slate-900/10 bg-white/60">
        {all.length === 0 ? (
          <li className="px-4 py-6 text-sm text-slate-600">
            No meeting requests yet.
          </li>
        ) : (
          all.map((r) => (
            <li key={r.id} className="px-4 py-3">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-slate-900">
                    {studentName(r.studentId)} · Class teacher {r.teacherNameShort}
                  </p>
                  <p className="mt-1 text-xs text-slate-700">{r.reason}</p>
                  {r.status === "APPROVED" && r.scheduledDate && r.scheduledTimeHHMM ? (
                    <p className="mt-2 text-xs text-emerald-900">
                      Scheduled: <strong>{formatDateLong(r.scheduledDate)}</strong> ·{" "}
                      <strong>{r.scheduledTimeHHMM}</strong>
                      {r.mode ? ` · ${r.mode}` : ""}
                    </p>
                  ) : null}
                  {r.teacherNote ? (
                    <p className="mt-2 text-[11px] text-slate-600">
                      Note:{" "}
                      <span className="font-medium text-slate-700">{r.teacherNote}</span>
                    </p>
                  ) : null}

                  {r.status === "REQUESTED" ? <TeacherApprovalPanel request={r} /> : null}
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

