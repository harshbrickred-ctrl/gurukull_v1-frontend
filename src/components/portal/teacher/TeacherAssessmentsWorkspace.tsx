"use client";

import { useEffect, useMemo, useState } from "react";

import { formatInvoiceDate } from "@/lib/demoData/parentPortal";
import {
  assessmentTypeLabel,
  demoAssessmentItems,
  demoTerms,
  gradeLabel,
  itemsForTermClass,
  type DemoAssessmentItem,
} from "@/lib/demoData/teacherAssessmentsDemo";
import { getRosterForClass, getTeacherClasses } from "@/lib/demoData/teacherPortalDemo";
import {
  publishTermReport,
  readGradebook,
  readTermReports,
  setAcknowledged,
  upsertMarks,
  upsertRemark,
  type TermReport,
} from "@/lib/demoData/teacherGradebookStore";

type TabKey = "gradebook" | "reports" | "acks";

function downloadTextFile(filename: string, body: string) {
  const blob = new Blob([body], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.rel = "noopener";
  a.click();
  URL.revokeObjectURL(url);
}

export function TeacherAssessmentsWorkspace() {
  const classes = getTeacherClasses();
  const [classId, setClassId] = useState(classes[0]?.id ?? "");
  const [termId, setTermId] = useState(demoTerms[0]?.id ?? "");
  const [tab, setTab] = useState<TabKey>("gradebook");

  const items = useMemo(() => itemsForTermClass(termId, classId), [termId, classId]);
  const [assessmentId, setAssessmentId] = useState(items[0]?.id ?? "");

  useEffect(() => {
    // keep assessment selection valid when class/term changes
    const next = itemsForTermClass(termId, classId);
    setAssessmentId((cur) => (next.some((i) => i.id === cur) ? cur : next[0]?.id ?? ""));
  }, [classId, termId]);

  const roster = useMemo(() => getRosterForClass(classId), [classId]);

  const [ready, setReady] = useState(false);
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const bump = () => setTick((t) => t + 1);
    window.addEventListener("gurukull-teacher-assessments-update", bump);
    setReady(true);
    return () => window.removeEventListener("gurukull-teacher-assessments-update", bump);
  }, []);

  const assessment: DemoAssessmentItem | undefined = useMemo(() => {
    return demoAssessmentItems.find((a) => a.id === assessmentId);
  }, [assessmentId]);

  const store = useMemo(() => (ready ? readGradebook() : {}), [ready, tick]);
  const reports = useMemo(() => (ready ? readTermReports() : []), [ready, tick]);

  const marksByStudent = useMemo(() => {
    if (!assessment) return {};
    return store[classId]?.[assessment.id] ?? {};
  }, [store, classId, assessment]);

  const subjectForTerm = useMemo(() => {
    // If teacher has multiple subjects, we'd filter; for demo use selected assessment subject.
    return assessment?.subject ?? "English";
  }, [assessment?.subject]);

  const relevantReports = useMemo(() => {
    return reports.filter((r) => r.classId === classId && r.termId === termId);
  }, [reports, classId, termId]);

  const ackSummary = useMemo(() => {
    const latest = relevantReports[0];
    if (!latest) return null;
    const total = latest.rows.length;
    const acked = latest.rows.filter((row) => latest.acknowledgements[row.studentId]?.acknowledged).length;
    return { report: latest, total, acked };
  }, [relevantReports]);

  function publishFromCurrentTerm() {
    const termItems = itemsForTermClass(termId, classId);
    const gb = readGradebook();
    const rows = roster.map((s) => {
      let totalMarks = 0;
      let totalMax = 0;
      let remark: string | undefined;
      for (const item of termItems) {
        const cell = gb[classId]?.[item.id]?.[s.id];
        if (cell?.marks != null) totalMarks += cell.marks;
        totalMax += item.maxMarks;
        if (!remark && cell?.remark) remark = cell.remark;
      }
      const percent = totalMax > 0 ? Math.round((totalMarks / totalMax) * 1000) / 10 : 0;
      return {
        studentId: s.id,
        totalMarks,
        totalMax,
        percent,
        grade: gradeLabel(percent),
        remark,
      };
    });

    const acknowledgements: TermReport["acknowledgements"] = {};
    for (const r of rows) acknowledgements[r.studentId] = { acknowledged: false };

    const rep = publishTermReport({
      classId,
      termId,
      subject: subjectForTerm,
      rows,
      acknowledgements,
    });
    setTab("reports");
    return rep;
  }

  if (!ready) {
    return (
      <div className="rounded-xl border border-slate-900/10 bg-white/50 px-4 py-3 text-sm text-slate-500">
        Loading assessments…
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="glass-medium surface-lift rounded-2xl border border-slate-900/10 p-4 sm:p-5">
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="block">
            <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
              Class
            </span>
            <select
              value={classId}
              onChange={(e) => setClassId(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-900/15 bg-white/80 px-3 py-2.5 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-cyan-500/35"
            >
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.classLabel} · Sec {c.sectionLabel}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
              Term
            </span>
            <select
              value={termId}
              onChange={(e) => setTermId(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-900/15 bg-white/80 px-3 py-2.5 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-cyan-500/35"
            >
              {demoTerms.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.label} · {t.academicYear}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
              Assessment item
            </span>
            <select
              value={assessmentId}
              onChange={(e) => setAssessmentId(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-900/15 bg-white/80 px-3 py-2.5 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-cyan-500/35"
            >
              {items.length === 0 ? (
                <option value="">No items</option>
              ) : (
                items.map((i) => (
                  <option key={i.id} value={i.id}>
                    {i.subject} · {i.title} ({i.maxMarks})
                  </option>
                ))
              )}
            </select>
          </label>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <TabButton active={tab === "gradebook"} onClick={() => setTab("gradebook")}>
            Gradebook
          </TabButton>
          <TabButton active={tab === "reports"} onClick={() => setTab("reports")}>
            Term reports
          </TabButton>
          <TabButton active={tab === "acks"} onClick={() => setTab("acks")}>
            Parent acknowledgements
          </TabButton>
        </div>
      </div>

      {tab === "gradebook" ? (
        <GradebookPanel
          classId={classId}
          roster={roster}
          assessment={assessment}
          marksByStudent={marksByStudent}
        />
      ) : null}

      {tab === "reports" ? (
        <ReportsPanel
          classId={classId}
          termId={termId}
          rosterCount={roster.length}
          items={items}
          relevantReports={relevantReports}
          onPublish={publishFromCurrentTerm}
        />
      ) : null}

      {tab === "acks" ? (
        <AcksPanel roster={roster} summary={ackSummary} onSetAck={setAcknowledged} />
      ) : null}
    </div>
  );
}

function TabButton({
  active,
  children,
  onClick,
}: {
  active: boolean;
  children: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
        active
          ? "border-cyan-500/40 bg-cyan-500/10 text-cyan-950 ring-1 ring-cyan-500/30"
          : "border-slate-900/10 bg-white/60 text-slate-700 hover:border-slate-900/20"
      }`}
    >
      {children}
    </button>
  );
}

function GradebookPanel({
  classId,
  roster,
  assessment,
  marksByStudent,
}: {
  classId: string;
  roster: Array<{ id: string; fullName: string; rollNo: string }>;
  assessment?: DemoAssessmentItem;
  marksByStudent: Record<string, { marks: number | null; remark?: string }>;
}) {
  if (!assessment) {
    return (
      <div className="rounded-xl border border-slate-900/10 bg-white/50 px-4 py-3 text-sm text-slate-600">
        Select an assessment item to enter marks.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="rounded-2xl border border-slate-900/10 bg-white/50 px-4 py-3 text-xs text-slate-700">
        <strong className="text-slate-900">{assessment.subject}</strong> ·{" "}
        {assessmentTypeLabel(assessment.type)} · Held{" "}
        <strong>{formatInvoiceDate(assessment.heldOn)}</strong> · Max{" "}
        <strong>{assessment.maxMarks}</strong>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-900/10 bg-white/60">
        <table className="w-full min-w-[44rem] text-left text-sm">
          <thead>
            <tr className="border-b border-slate-900/10 bg-slate-50/90 text-[10px] font-semibold uppercase tracking-wide text-slate-500">
              <th className="px-3 py-2">Roll</th>
              <th className="px-3 py-2">Student</th>
              <th className="px-3 py-2">Marks</th>
              <th className="px-3 py-2">Remark (optional)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-900/10 bg-white/70">
            {roster.map((s) => {
              const cell = marksByStudent[s.id];
              const marks = cell?.marks ?? "";
              return (
                <tr key={s.id} className="hover:bg-slate-50/70">
                  <td className="px-3 py-2.5 font-mono text-xs text-slate-600">
                    {s.rollNo}
                  </td>
                  <td className="px-3 py-2.5 font-medium text-slate-900">
                    {s.fullName}
                  </td>
                  <td className="px-3 py-2.5">
                    <input
                      inputMode="numeric"
                      value={marks}
                      onChange={(e) => {
                        const v = e.target.value.trim();
                        if (v === "") return upsertMarks(classId, assessment.id, s.id, null);
                        const n = Number(v);
                        if (Number.isNaN(n)) return;
                        const clamped = Math.max(0, Math.min(assessment.maxMarks, n));
                        upsertMarks(classId, assessment.id, s.id, clamped);
                      }}
                      className="w-20 rounded-lg border border-slate-900/15 bg-white/80 px-2 py-1.5 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-cyan-500/35"
                      placeholder="—"
                    />
                  </td>
                  <td className="px-3 py-2.5">
                    <input
                      defaultValue={cell?.remark ?? ""}
                      onBlur={(e) =>
                        upsertRemark(classId, assessment.id, s.id, e.target.value)
                      }
                      className="w-full min-w-[14rem] rounded-lg border border-slate-900/15 bg-white/80 px-2 py-1.5 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-cyan-500/35"
                      placeholder="Optional"
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="text-[11px] text-slate-500">
        Demo: marks save automatically to this device.
      </p>
    </div>
  );
}

function ReportsPanel({
  classId,
  termId,
  rosterCount,
  items,
  relevantReports,
  onPublish,
}: {
  classId: string;
  termId: string;
  rosterCount: number;
  items: DemoAssessmentItem[];
  relevantReports: TermReport[];
  onPublish: () => TermReport;
}) {
  const termLabel = demoTerms.find((t) => t.id === termId)?.label ?? "Term";

  function exportReport(rep: TermReport) {
    const lines: string[] = [];
    lines.push(`Gurukull · Term report (demo)`);
    lines.push(`Report: ${rep.id}`);
    lines.push(`Class: ${rep.classId}`);
    lines.push(`Term: ${termLabel}`);
    lines.push(`Subject: ${rep.subject}`);
    lines.push(`Published by: ${rep.publishedBy}`);
    lines.push(`Published at: ${rep.publishedAtISO}`);
    lines.push(``);
    lines.push(`StudentId,Total,Max,Percent,Grade,Remark`);
    for (const r of rep.rows) {
      lines.push(
        `${r.studentId},${r.totalMarks},${r.totalMax},${r.percent},${r.grade},${(r.remark ?? "").replaceAll(",", " ")}`,
      );
    }
    downloadTextFile(`gurukull-${rep.classId}-${rep.termId}-report.txt`, lines.join("\n"));
  }

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-900/10 bg-white/50 px-4 py-3 text-xs text-slate-700">
        Term items: <strong className="text-slate-900">{items.length}</strong> ·
        Students: <strong className="text-slate-900">{rosterCount}</strong>
      </div>

      <div className="glass-medium surface-lift rounded-2xl border border-slate-900/10 p-4">
        <p className="text-sm font-semibold text-slate-900">Publish term report</p>
        <p className="mt-1 text-xs text-slate-600">
          Generates a term total and a grade per student (demo rule). In a real system
          this would export PDFs and request parent acknowledgement.
        </p>
        <button
          type="button"
          onClick={onPublish}
          className="mt-3 rounded-xl bg-cyan-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-cyan-700"
        >
          Publish report (demo)
        </button>
      </div>

      <h3 className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
        Published reports
      </h3>
      {relevantReports.length === 0 ? (
        <div className="rounded-xl border border-slate-900/10 bg-white/50 px-4 py-3 text-sm text-slate-600">
          No reports published for this class/term yet.
        </div>
      ) : (
        <ul className="divide-y divide-slate-900/10 overflow-hidden rounded-2xl border border-slate-900/10 bg-white/60">
          {relevantReports.map((r) => {
            const acked = r.rows.filter((row) => r.acknowledgements[row.studentId]?.acknowledged).length;
            return (
              <li key={r.id} className="px-4 py-3">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-slate-900">
                      {termLabel} · {r.subject}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-600">
                      Published {new Date(r.publishedAtISO).toLocaleString("en-IN")} ·{" "}
                      {acked}/{r.rows.length} acknowledged
                    </p>
                    <p className="mt-1 font-mono text-[10px] text-slate-400">{r.id}</p>
                  </div>
                  <div className="flex shrink-0 flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => exportReport(r)}
                      className="rounded-xl border border-slate-900/10 bg-white/70 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      Export PDF (demo)
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function AcksPanel({
  roster,
  summary,
  onSetAck,
}: {
  roster: Array<{ id: string; fullName: string; rollNo: string }>;
  summary: { report: TermReport; total: number; acked: number } | null;
  onSetAck: (reportId: string, studentId: string, acknowledged: boolean) => void;
}) {
  if (!summary) {
    return (
      <div className="rounded-xl border border-slate-900/10 bg-white/50 px-4 py-3 text-sm text-slate-600">
        Publish a term report to track parent acknowledgements.
      </div>
    );
  }

  const { report, total, acked } = summary;

  return (
    <div className="space-y-3">
      <div className="rounded-2xl border border-slate-900/10 bg-white/50 px-4 py-3 text-xs text-slate-700">
        Latest report · Acknowledged{" "}
        <strong className="text-slate-900">{acked}</strong> / {total}
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-900/10 bg-white/60">
        <table className="w-full min-w-[44rem] text-left text-sm">
          <thead>
            <tr className="border-b border-slate-900/10 bg-slate-50/90 text-[10px] font-semibold uppercase tracking-wide text-slate-500">
              <th className="px-3 py-2">Roll</th>
              <th className="px-3 py-2">Student</th>
              <th className="px-3 py-2">Acknowledged</th>
              <th className="px-3 py-2">Action (demo)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-900/10 bg-white/70">
            {roster.map((s) => {
              const ack = report.acknowledgements[s.id];
              const ok = ack?.acknowledged ?? false;
              return (
                <tr key={s.id} className="hover:bg-slate-50/70">
                  <td className="px-3 py-2.5 font-mono text-xs text-slate-600">
                    {s.rollNo}
                  </td>
                  <td className="px-3 py-2.5 font-medium text-slate-900">
                    {s.fullName}
                  </td>
                  <td className="px-3 py-2.5 text-xs">
                    {ok ? (
                      <span className="rounded-full bg-emerald-500/12 px-2 py-0.5 text-emerald-950 ring-1 ring-emerald-500/25">
                        Yes
                      </span>
                    ) : (
                      <span className="rounded-full bg-amber-500/12 px-2 py-0.5 text-amber-950 ring-1 ring-amber-500/25">
                        Pending
                      </span>
                    )}
                    {ack?.atISO ? (
                      <span className="ml-2 font-mono text-[10px] text-slate-400">
                        {new Date(ack.atISO).toLocaleString("en-IN")}
                      </span>
                    ) : null}
                  </td>
                  <td className="px-3 py-2.5">
                    <button
                      type="button"
                      onClick={() => onSetAck(report.id, s.id, !ok)}
                      className="rounded-lg border border-slate-900/10 bg-white/70 px-3 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      {ok ? "Unack" : "Mark ack"}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <p className="text-[11px] text-slate-500">
        Demo: acknowledgements can be toggled here. In production, parents would acknowledge from the parent portal.
      </p>
    </div>
  );
}

