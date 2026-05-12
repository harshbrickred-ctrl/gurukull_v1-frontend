"use client";

import { useEffect, useMemo, useState } from "react";

import {
  createTeacherAdminMeetingRequest,
  readTeacherAdminMeetingRequests,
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

export function TeacherAdminMeetingRequestPanel() {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const bump = () => setTick((t) => t + 1);
    window.addEventListener("gurukull-admin-meetings-update", bump);
    return () => window.removeEventListener("gurukull-admin-meetings-update", bump);
  }, []);

  const all = useMemo(() => readTeacherAdminMeetingRequests(), [tick]);

  const [purpose, setPurpose] = useState("");
  const [preferredDateISO, setPreferredDateISO] = useState("");

  function submit() {
    if (!purpose.trim()) {
      alert("Please enter purpose/reason for meeting.");
      return;
    }
    createTeacherAdminMeetingRequest({
      purpose,
      preferredDateISO: preferredDateISO || undefined,
    });
    setPurpose("");
    setPreferredDateISO("");
  }

  return (
    <div className="space-y-4">
      <div className="glass-medium surface-lift rounded-2xl border border-slate-900/10 p-4 sm:p-5">
        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
          Request meeting with admin (demo)
        </p>
        <p className="mt-1 text-sm text-slate-600">
          Raise a request. Admin will approve/decline and decide the final date & time.
        </p>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <label className="block sm:col-span-2">
            <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
              Purpose / agenda
            </span>
            <textarea
              rows={3}
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
              placeholder="E.g. discuss term plan, resources, student discipline case…"
              className="mt-1.5 w-full resize-y rounded-xl border border-slate-900/15 bg-white/80 px-3 py-2.5 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-cyan-500/35"
            />
          </label>
          <label className="block">
            <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
              Preferred date (optional)
            </span>
            <input
              type="date"
              value={preferredDateISO}
              onChange={(e) => setPreferredDateISO(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-900/15 bg-white/80 px-3 py-2 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-cyan-500/35"
            />
          </label>
          <div className="flex items-end">
            <button
              type="button"
              onClick={submit}
              className="w-full rounded-xl bg-cyan-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-cyan-700"
            >
              Submit request
            </button>
          </div>
        </div>
      </div>

      <section className="space-y-3">
        <h3 className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
          My requests
        </h3>
        <ul className="divide-y divide-slate-900/10 overflow-hidden rounded-2xl border border-slate-900/10 bg-white/60">
          {all.length === 0 ? (
            <li className="px-4 py-6 text-sm text-slate-600">No requests yet.</li>
          ) : (
            all.map((r) => (
              <li key={r.id} className="px-4 py-3">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-slate-900">Meeting with admin</p>
                    <p className="mt-1 text-xs text-slate-700">{r.purpose}</p>
                    {r.preferredDateISO ? (
                      <p className="mt-2 text-[11px] text-slate-600">
                        Preferred: <span className="font-medium text-slate-700">{formatDateLong(r.preferredDateISO)}</span>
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
                        Admin note: <span className="font-medium text-slate-700">{r.adminNote}</span>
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
            ))
          )}
        </ul>
      </section>
    </div>
  );
}

