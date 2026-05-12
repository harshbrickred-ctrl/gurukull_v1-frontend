"use client";

import { useState } from "react";

import { LeaveRangeCalendar, type LeaveRange } from "@/components/portal/leave/LeaveRangeCalendar";
import { DEMO_TODAY_ISO } from "@/lib/demoData/parentPortal";
import { addTeacherLeaveRequest, todayISO } from "@/lib/demoData/teacherLeaveDemo";

function isValidRange(r: LeaveRange): r is { from: string; to: string } {
  return Boolean(r.from && r.to);
}

export function TeacherLeaveRequestForm() {
  const [range, setRange] = useState<LeaveRange>({ from: todayISO(), to: null });
  const [reason, setReason] = useState("");
  const [attachment, setAttachment] = useState<{ fileName: string; sizeBytes: number } | null>(null);
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  const canSubmit = isValidRange(range) && reason.trim().length >= 6;

  function submit() {
    if (!canSubmit || !isValidRange(range)) return;
    const req = addTeacherLeaveRequest({
      fromDate: range.from,
      toDate: range.to,
      reason: reason.trim(),
      attachment: attachment ?? undefined,
    });
    setSubmittedId(req.id);
    setReason("");
    setAttachment(null);
    setRange({ from: todayISO(), to: null });
  }

  return (
    <div className="space-y-6">
      <section className="space-y-3">
        <h3 className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
          1) Choose dates in calendar
        </h3>
        <LeaveRangeCalendar value={range} onChange={setRange} minIso={DEMO_TODAY_ISO} />
        <div className="rounded-xl border border-slate-900/10 bg-white/50 px-4 py-3 text-xs text-slate-700">
          {range.from && !range.to ? (
            <p>
              Start selected: <strong>{range.from}</strong>. Now tap an end date.
            </p>
          ) : range.from && range.to ? (
            <p>
              Leave range: <strong>{range.from}</strong> → <strong>{range.to}</strong>
            </p>
          ) : (
            <p>Pick a start date.</p>
          )}
        </div>
      </section>

      <section className="space-y-3">
        <h3 className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
          2) Reason + optional attachment
        </h3>
        <div className="glass-medium surface-lift space-y-4 rounded-2xl border border-slate-900/10 p-4 sm:p-5">
          <label className="block">
            <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
              Reason for leave
            </span>
            <textarea
              required
              rows={4}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="E.g. medical appointment / personal emergency / travel…"
              className="mt-1.5 w-full resize-y rounded-xl border border-slate-900/15 bg-white/80 px-3 py-2.5 text-sm text-slate-900 outline-none ring-cyan-500/0 transition focus:ring-2 focus:ring-cyan-500/35"
            />
            <p className="mt-1 text-[11px] text-slate-500">
              Minimum 6 characters (demo validation).
            </p>
          </label>

          <label className="block">
            <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
              Attachment (optional)
            </span>
            <input
              type="file"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (!f) return setAttachment(null);
                setAttachment({ fileName: f.name, sizeBytes: f.size });
              }}
              className="mt-1.5 block w-full rounded-xl border border-slate-900/15 bg-white/80 px-3 py-2 text-sm text-slate-700 file:mr-3 file:rounded-lg file:border-0 file:bg-slate-900/5 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-slate-700 hover:file:bg-slate-900/10"
            />
            <p className="mt-1 text-[11px] text-slate-500">
              Demo stores only file name + size, not file contents.
            </p>
          </label>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={!canSubmit}
              onClick={submit}
              className="rounded-xl bg-cyan-600 px-5 py-2.5 text-sm font-semibold text-white shadow transition enabled:hover:bg-cyan-700 disabled:opacity-45"
            >
              Submit leave request
            </button>
            {submittedId ? (
              <p className="text-sm font-medium text-emerald-800">
                Submitted (demo). Reference:{" "}
                <span className="font-mono text-[12px]">{submittedId.slice(0, 8)}</span>
              </p>
            ) : null}
          </div>
        </div>
      </section>
    </div>
  );
}

