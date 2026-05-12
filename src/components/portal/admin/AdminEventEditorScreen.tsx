"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import { DEMO_TODAY_ISO } from "@/lib/demoData/parentPortal";
import { readSchoolEvents, upsertSchoolEvent, type SchoolEvent } from "@/lib/demoData/schoolEventsStore";

type Draft = Omit<SchoolEvent, "id" | "createdAtISO" | "updatedAtISO"> & { id?: string };

const EMPTY_DRAFT: Draft = {
  title: "",
  summary: "",
  description: "",
  venue: "",
  startDate: DEMO_TODAY_ISO,
  endDate: "",
  startTimeHHMM: "09:00",
  endTimeHHMM: "12:00",
  category: "General",
  imageUrls: [],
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

async function filesToDataUrls(files: FileList | null): Promise<string[]> {
  if (!files || files.length === 0) return [];
  const toDataUrl = (f: File) =>
    new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(typeof reader.result === "string" ? reader.result : "");
      reader.onerror = () => reject(new Error("Failed to read file"));
      reader.readAsDataURL(f);
    });
  const list = Array.from(files);
  const urls = await Promise.all(list.map((f) => toDataUrl(f).catch(() => "")));
  return urls.filter(Boolean);
}

export function AdminEventEditorScreen({
  mode,
  eventId,
}: {
  mode: "create" | "edit";
  eventId?: string;
}) {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const bump = () => setTick((t) => t + 1);
    window.addEventListener("gurukull-school-events-update", bump);
    setReady(true);
    return () => window.removeEventListener("gurukull-school-events-update", bump);
  }, []);

  const events = useMemo(() => (ready ? readSchoolEvents() : []), [ready, tick]);
  const existing = useMemo(
    () => (eventId ? events.find((e) => e.id === eventId) : undefined),
    [events, eventId],
  );

  const [draft, setDraft] = useState<Draft>(EMPTY_DRAFT);
  const [imageUrlInput, setImageUrlInput] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (mode !== "edit") return;
    if (!existing) return;
    setDraft({ ...existing, endDate: existing.endDate ?? "" });
  }, [mode, existing]);

  const pageTitle = mode === "create" ? "Create event" : "Edit event";

  function validate(): string | null {
    if (!draft.title.trim()) return "Title is required.";
    if (!draft.summary.trim()) return "Summary is required.";
    if (!draft.description.trim()) return "Description is required.";
    if (!draft.venue.trim()) return "Venue is required.";
    if (!draft.startDate) return "Start date is required.";
    if (!draft.category.trim()) return "Category is required.";
    return null;
  }

  async function save() {
    const err = validate();
    if (err) {
      alert(err);
      return;
    }
    setSaving(true);
    try {
      upsertSchoolEvent({
        id: mode === "edit" ? (eventId ?? "") : (draft.id?.trim() ?? ""),
        title: draft.title.trim(),
        summary: draft.summary.trim(),
        description: draft.description.trim(),
        venue: draft.venue.trim(),
        category: draft.category.trim(),
        startDate: draft.startDate,
        endDate: draft.endDate?.trim() ? draft.endDate.trim() : undefined,
        startTimeHHMM: draft.startTimeHHMM?.trim() || undefined,
        endTimeHHMM: draft.endTimeHHMM?.trim() || undefined,
        imageUrls: (draft.imageUrls ?? []).filter(Boolean),
      } as any);
      router.push("/admin/events");
    } finally {
      setSaving(false);
    }
  }

  function removeImageAt(idx: number) {
    setDraft((d) => ({ ...d, imageUrls: (d.imageUrls ?? []).filter((_, i) => i !== idx) }));
  }

  function addImageUrl() {
    const u = imageUrlInput.trim();
    if (!u) return;
    setDraft((d) => ({ ...d, imageUrls: [...(d.imageUrls ?? []), u] }));
    setImageUrlInput("");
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
          Event not found.
        </div>
        <Link href="/admin/events" className="text-sm font-semibold text-cyan-700 hover:text-cyan-800">
          ← Back to events
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-500">Events</p>
          <p className="mt-1 text-lg font-semibold text-slate-900">{pageTitle}</p>
          <p className="mt-1 text-sm text-slate-600">
            Add event info and upload multiple images. Changes reflect in Parent/Student portals (demo).
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/admin/events"
            className="rounded-xl border border-slate-900/10 bg-white/70 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-white"
          >
            Cancel
          </Link>
          <button
            type="button"
            onClick={() => void save()}
            disabled={saving}
            className="rounded-xl bg-cyan-600 px-4 py-2 text-xs font-semibold text-white hover:bg-cyan-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? "Saving…" : "Save changes"}
          </button>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.15fr_0.85fr]">
        <section className="glass-medium surface-lift rounded-2xl border border-slate-900/10 p-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-500">Details</p>
          <div className="mt-4 space-y-3">
            {mode === "create" ? (
              <Field label="Event ID (optional)" hint="Leave empty to auto-generate." >
                <input
                  value={draft.id ?? ""}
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
            <Field label="Summary" required hint="Shown on event cards. Keep it short.">
              <input
                value={draft.summary}
                onChange={(e) => setDraft((d) => ({ ...d, summary: e.target.value }))}
                className="w-full rounded-xl border border-slate-900/15 bg-white/80 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-cyan-500/35"
              />
            </Field>
            <Field label="Description" required hint="Shown on the event detail page.">
              <textarea
                rows={7}
                value={draft.description}
                onChange={(e) => setDraft((d) => ({ ...d, description: e.target.value }))}
                className="w-full resize-y rounded-xl border border-slate-900/15 bg-white/80 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-cyan-500/35"
              />
            </Field>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Category" required>
                <input
                  value={draft.category}
                  onChange={(e) => setDraft((d) => ({ ...d, category: e.target.value }))}
                  className="w-full rounded-xl border border-slate-900/15 bg-white/80 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-cyan-500/35"
                />
              </Field>
              <Field label="Venue" required>
                <input
                  value={draft.venue}
                  onChange={(e) => setDraft((d) => ({ ...d, venue: e.target.value }))}
                  className="w-full rounded-xl border border-slate-900/15 bg-white/80 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-cyan-500/35"
                />
              </Field>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Start date" required>
                <input
                  type="date"
                  value={draft.startDate}
                  onChange={(e) => setDraft((d) => ({ ...d, startDate: e.target.value }))}
                  className="w-full rounded-xl border border-slate-900/15 bg-white/80 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-cyan-500/35"
                />
              </Field>
              <Field label="End date (optional)">
                <input
                  type="date"
                  value={draft.endDate ?? ""}
                  onChange={(e) => setDraft((d) => ({ ...d, endDate: e.target.value }))}
                  className="w-full rounded-xl border border-slate-900/15 bg-white/80 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-cyan-500/35"
                />
              </Field>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Start time (optional)">
                <input
                  value={draft.startTimeHHMM ?? ""}
                  onChange={(e) => setDraft((d) => ({ ...d, startTimeHHMM: e.target.value }))}
                  className="w-full rounded-xl border border-slate-900/15 bg-white/80 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-cyan-500/35"
                />
              </Field>
              <Field label="End time (optional)">
                <input
                  value={draft.endTimeHHMM ?? ""}
                  onChange={(e) => setDraft((d) => ({ ...d, endTimeHHMM: e.target.value }))}
                  className="w-full rounded-xl border border-slate-900/15 bg-white/80 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-cyan-500/35"
                />
              </Field>
            </div>
          </div>
        </section>

        <section className="glass-medium surface-lift rounded-2xl border border-slate-900/10 p-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-500">
            Images ({draft.imageUrls.length})
          </p>
          <label className="mt-4 block">
            <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
              Upload multiple
            </span>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={async (e) => {
                const urls = await filesToDataUrls(e.target.files);
                if (urls.length === 0) return;
                setDraft((d) => ({ ...d, imageUrls: [...(d.imageUrls ?? []), ...urls] }));
              }}
              className="mt-1.5 block w-full rounded-xl border border-slate-900/15 bg-white/80 px-3 py-2 text-sm text-slate-700 file:mr-3 file:rounded-lg file:border-0 file:bg-slate-900/5 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-slate-700 hover:file:bg-slate-900/10"
            />
          </label>

          <div className="mt-3 flex gap-2">
            <input
              value={imageUrlInput}
              onChange={(e) => setImageUrlInput(e.target.value)}
              placeholder="Or paste image URL…"
              className="w-full rounded-xl border border-slate-900/15 bg-white/80 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-cyan-500/35"
            />
            <button
              type="button"
              onClick={addImageUrl}
              className="shrink-0 rounded-xl border border-slate-900/10 bg-white/70 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-white"
            >
              Add
            </button>
          </div>

          {draft.imageUrls.length === 0 ? (
            <p className="mt-3 text-xs text-slate-500">No images yet.</p>
          ) : (
            <ul className="mt-3 space-y-2">
              {draft.imageUrls.slice(0, 16).map((u, i) => (
                <li
                  key={`${u}-${i}`}
                  className="flex items-center justify-between gap-2 rounded-xl border border-slate-900/10 bg-white/70 px-3 py-2"
                >
                  <span className="min-w-0 truncate text-xs text-slate-700">{u}</span>
                  <button
                    type="button"
                    onClick={() => removeImageAt(i)}
                    className="rounded-lg border border-rose-500/20 bg-rose-500/8 px-2 py-1 text-[11px] font-semibold text-rose-900 hover:bg-rose-500/12"
                  >
                    Remove
                  </button>
                </li>
              ))}
              {draft.imageUrls.length > 16 ? (
                <li className="text-[11px] text-slate-500">+{draft.imageUrls.length - 16} more…</li>
              ) : null}
            </ul>
          )}

          <p className="mt-3 text-[11px] text-slate-500">
            Uploaded images are stored locally as data URLs (demo).
          </p>
        </section>
      </div>
    </div>
  );
}

