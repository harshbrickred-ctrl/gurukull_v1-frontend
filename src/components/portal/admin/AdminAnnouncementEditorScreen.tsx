"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import {
  readAdminAnnouncements,
  upsertAdminAnnouncement,
  type AdminAnnouncement,
} from "@/lib/demoData/adminAnnouncementsStore";

type Draft = Omit<AdminAnnouncement, "postedAtISO" | "postedBy" | "readReceipts">;

const EMPTY: Draft = {
  id: "",
  title: "",
  body: "",
  audience: { studentParent: true, teacher: false },
  attachments: [],
};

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

export function AdminAnnouncementEditorScreen({
  mode,
  announcementId,
}: {
  mode: "create" | "edit";
  announcementId?: string;
}) {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const bump = () => setTick((t) => t + 1);
    window.addEventListener("gurukull-admin-announcements-update", bump);
    setReady(true);
    return () => window.removeEventListener("gurukull-admin-announcements-update", bump);
  }, []);

  const all = useMemo(() => (ready ? readAdminAnnouncements() : []), [ready, tick]);
  const existing = useMemo(
    () => (announcementId ? all.find((a) => a.id === announcementId) : undefined),
    [all, announcementId],
  );

  const [draft, setDraft] = useState<Draft>(EMPTY);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (mode !== "edit") return;
    if (!existing) return;
    const { postedAtISO, postedBy, readReceipts, ...rest } = existing;
    setDraft(rest);
  }, [mode, existing]);

  function validate(): string | null {
    if (!draft.title.trim()) return "Title is required.";
    if (!draft.body.trim()) return "Body is required.";
    if (!draft.audience.studentParent && !draft.audience.teacher) {
      return "Select at least one audience.";
    }
    return null;
  }

  function save() {
    const err = validate();
    if (err) {
      alert(err);
      return;
    }
    setSaving(true);
    try {
      upsertAdminAnnouncement({
        id: mode === "edit" ? (announcementId ?? "") : (draft.id.trim() || ""),
        title: draft.title.trim(),
        body: draft.body.trim(),
        audience: draft.audience,
        attachments: draft.attachments,
      } as any);
      router.push("/admin/announcements");
    } finally {
      setSaving(false);
    }
  }

  if (!ready) {
    return (
      <div className="rounded-xl border border-slate-900/10 bg-white/50 px-4 py-3 text-sm text-slate-500">
        Loading…
      </div>
    );
  }

  if (mode === "edit" && !existing) {
    return (
      <div className="space-y-3">
        <div className="rounded-2xl border border-slate-900/10 bg-white/60 p-4 text-sm text-slate-700">
          Announcement not found.
        </div>
        <Link href="/admin/announcements" className="text-sm font-semibold text-cyan-700 hover:text-cyan-800">
          ← Back to announcements
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-500">
            Announcements
          </p>
          <p className="mt-1 text-lg font-semibold text-slate-900">
            {mode === "create" ? "New announcement" : "Edit announcement"}
          </p>
          <p className="mt-1 text-sm text-slate-600">
            Choose audience (student/parent, teacher, or both). Parent + student share the same view.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/admin/announcements"
            className="rounded-xl border border-slate-900/10 bg-white/70 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-white"
          >
            Cancel
          </Link>
          <button
            type="button"
            onClick={save}
            disabled={saving}
            className="rounded-xl bg-cyan-600 px-4 py-2 text-xs font-semibold text-white hover:bg-cyan-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? "Saving…" : "Save"}
          </button>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_20rem]">
        <section className="glass-medium surface-lift rounded-2xl border border-slate-900/10 p-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-500">Content</p>
          <div className="mt-4 space-y-3">
            {mode === "create" ? (
              <Field label="ID (optional)" hint="Leave empty to auto-generate.">
                <input
                  value={draft.id}
                  onChange={(e) => setDraft((d) => ({ ...d, id: e.target.value }))}
                  className="w-full rounded-xl border border-slate-900/15 bg-white/80 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-cyan-500/35"
                />
              </Field>
            ) : null}
            <Field label="Title" required>
              <input
                value={draft.title}
                onChange={(e) => setDraft((d) => ({ ...d, title: e.target.value }))}
                className="w-full rounded-xl border border-slate-900/15 bg-white/80 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-cyan-500/35"
              />
            </Field>
            <Field label="Body" required hint="Supports multiline.">
              <textarea
                rows={8}
                value={draft.body}
                onChange={(e) => setDraft((d) => ({ ...d, body: e.target.value }))}
                className="w-full resize-y rounded-xl border border-slate-900/15 bg-white/80 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-cyan-500/35"
              />
            </Field>
            <Field label="Attachments (optional)" hint="Demo stores file name + size only.">
              <input
                type="file"
                multiple
                onChange={(e) => {
                  const list = Array.from(e.target.files ?? []).map((f) => ({
                    fileName: f.name,
                    sizeBytes: f.size,
                  }));
                  setDraft((d) => ({ ...d, attachments: list }));
                }}
                className="mt-1.5 block w-full rounded-xl border border-slate-900/15 bg-white/80 px-3 py-2 text-sm text-slate-700 file:mr-3 file:rounded-lg file:border-0 file:bg-slate-900/5 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-slate-700 hover:file:bg-slate-900/10"
              />
            </Field>
          </div>
        </section>

        <aside className="glass-medium surface-lift rounded-2xl border border-slate-900/10 p-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-500">Audience</p>
          <div className="mt-4 space-y-3">
            <label className="flex items-start gap-3 rounded-xl border border-slate-900/10 bg-white/60 p-3">
              <input
                type="checkbox"
                checked={draft.audience.studentParent}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, audience: { ...d.audience, studentParent: e.target.checked } }))
                }
                className="mt-0.5"
              />
              <div>
                <p className="text-sm font-semibold text-slate-900">Student / Parent</p>
                <p className="text-xs text-slate-600">Shows in both student + parent portals.</p>
              </div>
            </label>
            <label className="flex items-start gap-3 rounded-xl border border-slate-900/10 bg-white/60 p-3">
              <input
                type="checkbox"
                checked={draft.audience.teacher}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, audience: { ...d.audience, teacher: e.target.checked } }))
                }
                className="mt-0.5"
              />
              <div>
                <p className="text-sm font-semibold text-slate-900">Teacher</p>
                <p className="text-xs text-slate-600">Shows in teacher portal announcements.</p>
              </div>
            </label>
          </div>
        </aside>
      </div>
    </div>
  );
}

