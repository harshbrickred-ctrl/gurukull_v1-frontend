"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import {
  readAdminStudents,
  upsertAdminStudent,
  type AdminStudent,
  type AdminStudentStatus,
} from "@/lib/demoData/adminStudentsStore";

const CLASS_OPTIONS = ["Class 5", "Class 6", "Class 8"] as const;
const SECTION_OPTIONS = ["A", "B", "C"] as const;

type Draft = Omit<AdminStudent, "createdAtISO" | "updatedAtISO">;

function Field({
  label,
  required,
  hint,
  children,
}: {
  label: string;
  required?: boolean;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
        {label}
        {required ? <span className="text-rose-500"> *</span> : null}
      </span>
      <div className="mt-1.5">{children}</div>
      {hint ? <p className="mt-1 text-[11px] text-slate-500">{hint}</p> : null}
    </label>
  );
}

export function AdminStudentEditScreen({ studentId }: { studentId: string }) {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [tick, setTick] = useState(0);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const bump = () => setTick((t) => t + 1);
    window.addEventListener("gurukull-admin-students-update", bump);
    setReady(true);
    return () => window.removeEventListener("gurukull-admin-students-update", bump);
  }, []);

  const students = useMemo(() => (ready ? readAdminStudents() : []), [ready, tick]);
  const student = useMemo(() => students.find((s) => s.id === studentId), [students, studentId]);

  const [draft, setDraft] = useState<Draft | null>(null);

  useEffect(() => {
    if (!student) return;
    const { createdAtISO, updatedAtISO, ...rest } = student;
    setDraft(rest);
  }, [student]);

  function validate(next: Draft): string | null {
    const admissionNo = next.admissionNo.trim();
    const fullName = next.fullName.trim();
    const rollNo = next.rollNo.trim();
    const guardianName = next.guardianName.trim();
    const guardianPhone = next.guardianPhone.trim();

    if (!admissionNo || !fullName || !rollNo || !guardianName || !guardianPhone) {
      return "Please fill all required fields.";
    }

    const duplicate = students.find(
      (s) => s.admissionNo.toLowerCase() === admissionNo.toLowerCase() && s.id !== next.id,
    );
    if (duplicate) {
      return `Duplicate admission number detected: ${admissionNo} (already used by ${duplicate.fullName}).`;
    }

    return null;
  }

  async function save() {
    if (!draft) return;
    const next: Draft = {
      ...draft,
      admissionNo: draft.admissionNo.trim(),
      fullName: draft.fullName.trim(),
      rollNo: draft.rollNo.trim(),
      guardianName: draft.guardianName.trim(),
      guardianPhone: draft.guardianPhone.trim(),
      address: draft.address?.trim() ?? "",
    };

    const err = validate(next);
    if (err) {
      alert(err);
      return;
    }

    setSaving(true);
    try {
      upsertAdminStudent(next);
      router.push("/admin/students");
    } finally {
      setSaving(false);
    }
  }

  if (!ready) {
    return (
      <div className="rounded-2xl border border-slate-900/10 bg-white/60 p-4 text-sm text-slate-600">
        Loading student…
      </div>
    );
  }

  if (!student || !draft) {
    return (
      <div className="space-y-3">
        <div className="rounded-2xl border border-slate-900/10 bg-white/60 p-4 text-sm text-slate-700">
          Student not found.
        </div>
        <Link href="/admin/students" className="text-sm font-semibold text-cyan-700 hover:text-cyan-800">
          ← Back to students
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-slate-900">{draft.fullName}</p>
          <p className="mt-0.5 text-[11px] text-slate-500 font-mono">
            {draft.admissionNo} · Roll {draft.rollNo} · {draft.classLabel} · Section {draft.sectionLabel}
          </p>
          <p className="mt-2 text-[11px] text-slate-400 font-mono">
            Created {new Date(student.createdAtISO).toLocaleString("en-IN")} · Updated{" "}
            {new Date(student.updatedAtISO).toLocaleString("en-IN")}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/admin/students"
            className="rounded-xl border border-slate-900/10 bg-white/70 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-white"
          >
            Cancel
          </Link>
          <button
            type="button"
            onClick={() => save()}
            disabled={saving}
            className="rounded-xl bg-cyan-600 px-4 py-2 text-xs font-semibold text-white hover:bg-cyan-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? "Saving…" : "Save changes"}
          </button>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[18rem_1fr]">
        <section className="glass-medium surface-lift rounded-2xl border border-slate-900/10 p-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-500">Photo</p>

          <div className="mt-3 overflow-hidden rounded-2xl border border-slate-900/10 bg-slate-100">
            {draft.photoDataUrl ? (
              <img src={draft.photoDataUrl} alt="" className="h-56 w-full object-cover object-top" />
            ) : (
              <div className="flex h-56 items-center justify-center text-xs text-slate-500">
                No photo uploaded
              </div>
            )}
          </div>

          <label className="mt-3 block">
            <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
              Upload (raw image)
            </span>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (!f) return;
                const reader = new FileReader();
                reader.onload = () => {
                  const val = typeof reader.result === "string" ? reader.result : "";
                  setDraft((d) => (d ? { ...d, photoDataUrl: val || undefined } : d));
                };
                reader.readAsDataURL(f);
              }}
              className="mt-1.5 block w-full rounded-xl border border-slate-900/15 bg-white/80 px-3 py-2 text-sm text-slate-700 file:mr-3 file:rounded-lg file:border-0 file:bg-slate-900/5 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-slate-700 hover:file:bg-slate-900/10"
            />
          </label>

          {draft.photoDataUrl ? (
            <button
              type="button"
              onClick={() => setDraft((d) => (d ? { ...d, photoDataUrl: undefined } : d))}
              className="mt-2 w-full rounded-xl border border-slate-900/10 bg-white/70 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-white"
            >
              Remove photo
            </button>
          ) : null}

          <p className="mt-2 text-[11px] text-slate-500">
            Stored in browser as a data URL (demo). No URL field needed.
          </p>
        </section>

        <div className="space-y-4">
          <section className="glass-medium surface-lift rounded-2xl border border-slate-900/10 p-4">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-500">
              Student details
            </p>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <Field label="Admission no." required>
                <input
                  value={draft.admissionNo}
                  onChange={(e) => setDraft((d) => (d ? { ...d, admissionNo: e.target.value } : d))}
                  className="w-full rounded-xl border border-slate-900/15 bg-white/80 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-cyan-500/35"
                />
              </Field>
              <Field label="Roll no." required>
                <input
                  value={draft.rollNo}
                  onChange={(e) => setDraft((d) => (d ? { ...d, rollNo: e.target.value } : d))}
                  className="w-full rounded-xl border border-slate-900/15 bg-white/80 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-cyan-500/35"
                />
              </Field>

              <div className="sm:col-span-2">
                <Field label="Student full name" required>
                  <input
                    value={draft.fullName}
                    onChange={(e) => setDraft((d) => (d ? { ...d, fullName: e.target.value } : d))}
                    className="w-full rounded-xl border border-slate-900/15 bg-white/80 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-cyan-500/35"
                  />
                </Field>
              </div>

              <Field label="Class" required>
                <select
                  value={draft.classLabel}
                  onChange={(e) => setDraft((d) => (d ? { ...d, classLabel: e.target.value } : d))}
                  className="w-full rounded-xl border border-slate-900/15 bg-white/80 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-cyan-500/35"
                >
                  {CLASS_OPTIONS.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Section" required>
                <select
                  value={draft.sectionLabel}
                  onChange={(e) =>
                    setDraft((d) => (d ? { ...d, sectionLabel: e.target.value } : d))
                  }
                  className="w-full rounded-xl border border-slate-900/15 bg-white/80 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-cyan-500/35"
                >
                  {SECTION_OPTIONS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </Field>

              <div className="sm:col-span-2">
                <Field label="Address" hint="Optional. Shown separately in the students list.">
                  <textarea
                    rows={4}
                    value={draft.address ?? ""}
                    onChange={(e) => setDraft((d) => (d ? { ...d, address: e.target.value } : d))}
                    className="w-full resize-y rounded-xl border border-slate-900/15 bg-white/80 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-cyan-500/35"
                  />
                </Field>
              </div>
            </div>
          </section>

          <section className="glass-medium surface-lift rounded-2xl border border-slate-900/10 p-4">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-500">
              Guardian & status
            </p>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <Field label="Guardian name" required>
                <input
                  value={draft.guardianName}
                  onChange={(e) => setDraft((d) => (d ? { ...d, guardianName: e.target.value } : d))}
                  className="w-full rounded-xl border border-slate-900/15 bg-white/80 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-cyan-500/35"
                />
              </Field>
              <Field label="Guardian phone" required>
                <input
                  value={draft.guardianPhone}
                  onChange={(e) => setDraft((d) => (d ? { ...d, guardianPhone: e.target.value } : d))}
                  className="w-full rounded-xl border border-slate-900/15 bg-white/80 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-cyan-500/35"
                />
              </Field>
              <div className="sm:col-span-2">
                <Field label="Status" required>
                  <select
                    value={draft.status}
                    onChange={(e) =>
                      setDraft((d) =>
                        d ? { ...d, status: e.target.value as AdminStudentStatus } : d,
                      )
                    }
                    className="w-full rounded-xl border border-slate-900/15 bg-white/80 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-cyan-500/35"
                  >
                    <option value="ACTIVE">ACTIVE</option>
                    <option value="INACTIVE">INACTIVE</option>
                  </select>
                </Field>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
