"use client";

import Image from "next/image";
import { useMemo, useState } from "react";

import { demoParent } from "@/lib/demoData/parentPortal";
import {
  addMeetingRequest,
  defaultTeacherShortForStudent,
} from "@/lib/demoData/parentMeetingsDemo";

export function MeetingRequestForm() {
  const [studentId, setStudentId] = useState(demoParent.children[0]?.id ?? "");
  const [reason, setReason] = useState("");
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  const teacher = useMemo(
    () => (studentId ? defaultTeacherShortForStudent(studentId) : "Class teacher"),
    [studentId],
  );

  const canSubmit = useMemo(() => {
    return Boolean(studentId) && reason.trim().length >= 6;
  }, [studentId, reason]);

  function submit() {
    if (!canSubmit) return;
    const req = addMeetingRequest({ studentId, reason });
    setSubmittedId(req.id);
    setReason("");
  }

  return (
    <div className="space-y-4">
      <section className="space-y-3">
        <h3 className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
          1) Choose child
        </h3>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {demoParent.children.map((c) => {
            const active = c.id === studentId;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setStudentId(c.id)}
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
                  <p className="truncate text-sm font-semibold text-slate-900">{c.fullName}</p>
                  <p className="text-[11px] text-slate-500">
                    {c.classLabel} · Sec {c.sectionLabel}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-600">
                    Class teacher: <span className="font-semibold text-slate-800">
                      {defaultTeacherShortForStudent(c.id)}
                    </span>
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <section className="space-y-3">
        <h3 className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
          2) Request a meeting
        </h3>
        <div className="glass-medium surface-lift space-y-4 rounded-2xl border border-slate-900/10 p-4 sm:p-5">
          <p className="text-xs text-slate-600">
            You can only <strong>request</strong>. The teacher approves and sets the{" "}
            <strong>date & time</strong>.
          </p>
          <div className="rounded-xl border border-slate-900/10 bg-white/60 px-4 py-3 text-sm">
            Requesting for <strong>{demoParent.children.find((c) => c.id === studentId)?.fullName ?? "—"}</strong> with{" "}
            <strong>{teacher}</strong>.
          </div>
          <label className="block">
            <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
              Reason / context
            </span>
            <textarea
              rows={4}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="E.g. urgent health concern / behaviour discussion / travel plan / academic doubt…"
              className="mt-1.5 w-full resize-y rounded-xl border border-slate-900/15 bg-white/80 px-3 py-2.5 text-sm text-slate-900 outline-none ring-cyan-500/0 transition focus:ring-2 focus:ring-cyan-500/35"
            />
            <p className="mt-1 text-[11px] text-slate-500">Minimum 6 characters (demo validation).</p>
          </label>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={!canSubmit}
              onClick={submit}
              className="rounded-xl bg-cyan-600 px-5 py-2.5 text-sm font-semibold text-white shadow transition enabled:hover:bg-cyan-700 disabled:opacity-45"
            >
              Request meeting
            </button>
            {submittedId ? (
              <p className="text-sm font-medium text-emerald-800">
                Requested (demo). Ref:{" "}
                <span className="font-mono text-[12px]">{submittedId.slice(0, 8)}</span>
              </p>
            ) : null}
          </div>
        </div>
      </section>
    </div>
  );
}

