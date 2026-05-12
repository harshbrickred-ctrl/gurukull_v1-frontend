"use client";

import Image from "next/image";
import { useMemo, useState } from "react";

import { DEMO_TODAY_ISO, demoParent } from "@/lib/demoData/parentPortal";
import {
  addLeaveRequest,
  clampToTodayOrLater,
} from "@/lib/demoData/parentLeaveDemo";
import { LeaveRangeCalendar, type LeaveRange } from "./LeaveRangeCalendar";

function isValidRange(r: LeaveRange): r is { from: string; to: string } {
  return Boolean(r.from && r.to);
}

export function LeaveRequestForm() {
  const [selectedStudentIds, setSelectedStudentIds] = useState<string[]>(
    demoParent.children.map((c) => c.id).slice(0, 1),
  );
  const [range, setRange] = useState<LeaveRange>({
    from: clampToTodayOrLater(DEMO_TODAY_ISO),
    to: null,
  });
  const [reason, setReason] = useState("");
  const [attachment, setAttachment] = useState<{
    fileName: string;
    sizeBytes: number;
  } | null>(null);
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  const canSubmit = useMemo(() => {
    return (
      selectedStudentIds.length > 0 &&
      isValidRange(range) &&
      reason.trim().length >= 6
    );
  }, [selectedStudentIds.length, range, reason]);

  function toggleStudent(id: string) {
    setSelectedStudentIds((cur) =>
      cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id],
    );
  }

  function submit() {
    if (!canSubmit || !isValidRange(range)) return;
    const req = addLeaveRequest({
      studentIds: selectedStudentIds,
      fromDate: range.from,
      toDate: range.to,
      reason: reason.trim(),
      attachment: attachment ?? undefined,
    });
    setSubmittedId(req.id);
    setReason("");
    setAttachment(null);
    setRange({ from: clampToTodayOrLater(DEMO_TODAY_ISO), to: null });
  }

  return (
    <div className="space-y-6">
      <section className="space-y-3">
        <h3 className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
          1) Select child / children
        </h3>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {demoParent.children.map((c) => {
            const active = selectedStudentIds.includes(c.id);
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => toggleStudent(c.id)}
                className={`glass-medium surface-lift flex items-center gap-3 rounded-2xl border p-3 text-left transition ${
                  active
                    ? "border-cyan-500/35 bg-cyan-500/8 ring-2 ring-cyan-500/25"
                    : "border-slate-900/10 hover:border-cyan-400/30"
                }`}
              >
                <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-slate-900/10 bg-slate-100">
                  <Image
                    src={c.photoUrl}
                    alt=""
                    fill
                    sizes="48px"
                    className="object-cover object-top"
                    aria-hidden
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-slate-900">
                    {c.fullName}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {c.classLabel} · Sec {c.sectionLabel}
                  </p>
                </div>
                <span
                  className={`inline-flex h-5 w-5 items-center justify-center rounded-md border text-[10px] font-bold ${
                    active
                      ? "border-cyan-600 bg-cyan-600 text-white"
                      : "border-slate-300 bg-white text-slate-400"
                  }`}
                  aria-hidden
                >
                  ✓
                </span>
              </button>
            );
          })}
        </div>
        <p className="text-xs text-slate-600">
          Selected:{" "}
          <strong className="text-slate-900">{selectedStudentIds.length}</strong>
        </p>
      </section>

      <section className="space-y-3">
        <h3 className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
          2) Choose dates in calendar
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
          3) Reason + optional attachment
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
              placeholder="E.g. fever and rest advised / family travel / medical appointment…"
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
              Demo stores only file name + size, not the file contents.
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

