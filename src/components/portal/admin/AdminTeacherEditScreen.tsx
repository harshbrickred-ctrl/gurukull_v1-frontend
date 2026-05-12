"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import {
  readAdminTeachers,
  upsertAdminTeacher,
  type AdminTeacher,
  type AdminTeacherStatus,
} from "@/lib/demoData/adminTeachersStore";

type Draft = Omit<AdminTeacher, "createdAtISO" | "updatedAtISO">;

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

export function AdminTeacherEditScreen({ teacherId }: { teacherId: string }) {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [tick, setTick] = useState(0);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const bump = () => setTick((t) => t + 1);
    window.addEventListener("gurukull-admin-teachers-update", bump);
    setReady(true);
    return () => window.removeEventListener("gurukull-admin-teachers-update", bump);
  }, []);

  const teachers = useMemo(() => (ready ? readAdminTeachers() : []), [ready, tick]);
  const teacher = useMemo(() => teachers.find((t) => t.id === teacherId), [teachers, teacherId]);

  const [draft, setDraft] = useState<Draft | null>(null);
  useEffect(() => {
    if (!teacher) return;
    const { createdAtISO, updatedAtISO, ...rest } = teacher;
    setDraft(rest);
  }, [teacher]);

  function validate(next: Draft): string | null {
    const employeeId = next.employeeId.trim();
    const fullName = next.fullName.trim();
    const shortName = next.shortName.trim();
    const email = next.email.trim();
    const phone = next.phone.trim();
    const subject = next.subject.trim();
    const designation = next.designation.trim();
    if (!employeeId || !fullName || !shortName || !email || !phone || !subject || !designation) {
      return "Please fill all required fields.";
    }
    const duplicate = teachers.find(
      (t) => t.employeeId.toLowerCase() === employeeId.toLowerCase() && t.id !== next.id,
    );
    if (duplicate) {
      return `Duplicate employee ID detected: ${employeeId} (already used by ${duplicate.fullName}).`;
    }
    return null;
  }

  async function save() {
    if (!draft) return;
    const next: Draft = {
      ...draft,
      employeeId: draft.employeeId.trim(),
      fullName: draft.fullName.trim(),
      shortName: draft.shortName.trim(),
      email: draft.email.trim(),
      phone: draft.phone.trim(),
      subject: draft.subject.trim(),
      designation: draft.designation.trim(),
      address: draft.address?.trim() ?? "",
    };
    const err = validate(next);
    if (err) {
      alert(err);
      return;
    }
    setSaving(true);
    try {
      upsertAdminTeacher(next);
      router.push("/admin/teachers");
    } finally {
      setSaving(false);
    }
  }

  if (!ready) {
    return (
      <div className="rounded-2xl border border-slate-900/10 bg-white/60 p-4 text-sm text-slate-600">
        Loading…
      </div>
    );
  }

  if (!teacher || !draft) {
    return (
      <div className="space-y-3">
        <div className="rounded-2xl border border-slate-900/10 bg-white/60 p-4 text-sm text-slate-700">
          Teacher not found.
        </div>
        <Link href="/admin/teachers" className="text-sm font-semibold text-cyan-700 hover:text-cyan-800">
          ← Back to teachers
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
            {draft.employeeId} · {draft.subject} · {draft.designation}
          </p>
          <p className="mt-2 text-[11px] text-slate-400 font-mono">
            Created {new Date(teacher.createdAtISO).toLocaleString("en-IN")} · Updated{" "}
            {new Date(teacher.updatedAtISO).toLocaleString("en-IN")}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/admin/teachers"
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
            Stored in browser as a data URL (demo).
          </p>
        </section>

        <div className="space-y-4">
          <section className="glass-medium surface-lift rounded-2xl border border-slate-900/10 p-4">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-500">
              Teacher details
            </p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <Field label="Employee ID" required>
                <input
                  value={draft.employeeId}
                  onChange={(e) => setDraft((d) => (d ? { ...d, employeeId: e.target.value } : d))}
                  className="w-full rounded-xl border border-slate-900/15 bg-white/80 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-cyan-500/35"
                />
              </Field>
              <Field label="Short name" required hint="Used in timetable cells (e.g. Ms R).">
                <input
                  value={draft.shortName}
                  onChange={(e) => setDraft((d) => (d ? { ...d, shortName: e.target.value } : d))}
                  className="w-full rounded-xl border border-slate-900/15 bg-white/80 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-cyan-500/35"
                />
              </Field>
              <div className="sm:col-span-2">
                <Field label="Full name" required>
                  <input
                    value={draft.fullName}
                    onChange={(e) => setDraft((d) => (d ? { ...d, fullName: e.target.value } : d))}
                    className="w-full rounded-xl border border-slate-900/15 bg-white/80 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-cyan-500/35"
                  />
                </Field>
              </div>
              <Field label="Subject" required>
                <input
                  value={draft.subject}
                  onChange={(e) => setDraft((d) => (d ? { ...d, subject: e.target.value } : d))}
                  className="w-full rounded-xl border border-slate-900/15 bg-white/80 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-cyan-500/35"
                />
              </Field>
              <Field label="Designation" required>
                <input
                  value={draft.designation}
                  onChange={(e) => setDraft((d) => (d ? { ...d, designation: e.target.value } : d))}
                  className="w-full rounded-xl border border-slate-900/15 bg-white/80 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-cyan-500/35"
                />
              </Field>
            </div>
          </section>

          <section className="glass-medium surface-lift rounded-2xl border border-slate-900/10 p-4">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-500">
              Contact & status
            </p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <Field label="Email" required>
                <input
                  value={draft.email}
                  onChange={(e) => setDraft((d) => (d ? { ...d, email: e.target.value } : d))}
                  className="w-full rounded-xl border border-slate-900/15 bg-white/80 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-cyan-500/35"
                />
              </Field>
              <Field label="Phone" required>
                <input
                  value={draft.phone}
                  onChange={(e) => setDraft((d) => (d ? { ...d, phone: e.target.value } : d))}
                  className="w-full rounded-xl border border-slate-900/15 bg-white/80 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-cyan-500/35"
                />
              </Field>
              <div className="sm:col-span-2">
                <Field label="Address">
                  <textarea
                    rows={3}
                    value={draft.address ?? ""}
                    onChange={(e) => setDraft((d) => (d ? { ...d, address: e.target.value } : d))}
                    className="w-full resize-y rounded-xl border border-slate-900/15 bg-white/80 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-cyan-500/35"
                  />
                </Field>
              </div>
              <div className="sm:col-span-2">
                <Field label="Status" required>
                  <select
                    value={draft.status}
                    onChange={(e) =>
                      setDraft((d) =>
                        d ? { ...d, status: e.target.value as AdminTeacherStatus } : d,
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

