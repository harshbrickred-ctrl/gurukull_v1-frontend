"use client";

import { useEffect, useMemo, useState } from "react";

import {
  approveTeacherAdminMeetingRequest,
  declineTeacherAdminMeetingRequest,
  minAdminScheduleDateISO,
  readTeacherAdminMeetingRequests,
  type TeacherAdminMeetingMode,
  type TeacherAdminMeetingRequest,
} from "@/lib/demoData/teacherAdminMeetingsStore";

function statusPill(s: TeacherAdminMeetingRequest["status"]) {
  const map: Record<TeacherAdminMeetingRequest["status"], string> = {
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

function formatDateLong(iso: string): string {
  return new Date(`${iso}T12:00:00`).toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function AdminDecisionPanel({ request }: { request: TeacherAdminMeetingRequest }) {
  const [date, setDate] = useState(minAdminScheduleDateISO());
  const [time, setTime] = useState("11:00");
  const [mode, setMode] = useState<TeacherAdminMeetingMode>("In-person");
  const [note, setNote] = useState("");

  return (
    <div className="mt-3 grid gap-3 rounded-xl border border-slate-900/10 bg-white/60 p-3 sm:grid-cols-2">
      <label className="block">
        <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
          Date
        </span>
        <input
          type="date"
          min={minAdminScheduleDateISO()}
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
          onChange={(e) => setMode(e.target.value as TeacherAdminMeetingMode)}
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
          placeholder="E.g. come with report / meet in principal office…"
          className="mt-1.5 w-full rounded-xl border border-slate-900/15 bg-white/80 px-3 py-2 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-cyan-500/35"
        />
      </label>
      <div className="flex flex-wrap items-center gap-2 sm:col-span-2">
        <button
          type="button"
          onClick={() =>
            approveTeacherAdminMeetingRequest(request.id, {
              scheduledDateISO: date,
              scheduledTimeHHMM: time,
              mode,
              adminNote: note,
            })
          }
          className="rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
        >
          Approve & schedule
        </button>
        <button
          type="button"
          onClick={() => declineTeacherAdminMeetingRequest(request.id, note)}
          className="rounded-lg bg-rose-600 px-3 py-2 text-xs font-semibold text-white hover:bg-rose-700"
        >
          Decline
        </button>
        <p className="text-[11px] text-slate-500">Demo actions write to this device.</p>
      </div>
    </div>
  );
}

export function AdminTeacherMeetingApprovals() {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const bump = () => setTick((t) => t + 1);
    window.addEventListener("gurukull-admin-meetings-update", bump);
    return () => window.removeEventListener("gurukull-admin-meetings-update", bump);
  }, []);

  const all = useMemo(() => readTeacherAdminMeetingRequests(), [tick]);
  const requested = all.filter((r) => r.status === "REQUESTED");

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-900/10 bg-white/50 px-4 py-3 text-sm text-slate-700">
        Pending teacher requests:{" "}
        <strong className="text-slate-900">{requested.length}</strong>
      </div>

      <ul className="divide-y divide-slate-900/10 overflow-hidden rounded-2xl border border-slate-900/10 bg-white/60">
        {all.length === 0 ? (
          <li className="px-4 py-6 text-sm text-slate-600">No requests yet.</li>
        ) : (
          all.map((r) => (
            <li key={r.id} className="px-4 py-3">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-slate-900">
                    {r.teacherName} ({r.teacherShort})
                  </p>
                  <p className="mt-1 text-xs text-slate-700">{r.purpose}</p>
                  {r.preferredDateISO ? (
                    <p className="mt-2 text-[11px] text-slate-600">
                      Preferred:{" "}
                      <span className="font-medium text-slate-700">
                        {formatDateLong(r.preferredDateISO)}
                      </span>
                    </p>
                  ) : null}

                  {r.status === "APPROVED" && r.scheduledDateISO && r.scheduledTimeHHMM ? (
                    <p className="mt-2 text-xs text-emerald-900">
                      Scheduled: <strong>{formatDateLong(r.scheduledDateISO)}</strong> ·{" "}
                      <strong>{r.scheduledTimeHHMM}</strong>
                      {r.mode ? ` · ${r.mode}` : ""}
                    </p>
                  ) : null}

                  {r.adminNote ? (
                    <p className="mt-2 text-[11px] text-slate-600">
                      Admin note:{" "}
                      <span className="font-medium text-slate-700">{r.adminNote}</span>
                    </p>
                  ) : null}

                  {r.status === "REQUESTED" ? <AdminDecisionPanel request={r} /> : null}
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

