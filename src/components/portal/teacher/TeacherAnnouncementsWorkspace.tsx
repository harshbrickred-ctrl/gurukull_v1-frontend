"use client";

import { useEffect, useMemo, useState } from "react";

import { formatInvoiceDate } from "@/lib/demoData/parentPortal";
import { useAdminAnnouncements } from "@/lib/demoData/useAdminAnnouncements";
import {
  addTeacherAnnouncement,
  markAnnouncementRead,
  readTeacherAnnouncements,
  type AnnouncementTarget,
  type DemoTeacherAnnouncement,
} from "@/lib/demoData/teacherAnnouncementsDemo";
import {
  classTitle,
  getRosterForClass,
  getTeacherClasses,
} from "@/lib/demoData/teacherPortalDemo";

function bytesLabel(sizeBytes: number): string {
  const kb = Math.max(1, Math.round(sizeBytes / 1024));
  return `${kb} KB`;
}

function targetLabel(t: AnnouncementTarget): string {
  if (t.kind === "ALL") return "All classes (schoolwide)";
  return `Class ${t.classId}`;
}

function recipientIdsForTarget(t: AnnouncementTarget): string[] {
  if (t.kind === "CLASS") return getRosterForClass(t.classId).map((s) => s.id);
  // Demo “ALL” = all rosters that exist in this demo teacher portal data.
  const all = getTeacherClasses().flatMap((c) => getRosterForClass(c.id));
  return Array.from(new Set(all.map((s) => s.id)));
}

export function TeacherAnnouncementsWorkspace() {
  const classes = getTeacherClasses();
  const [targetKind, setTargetKind] = useState<AnnouncementTarget["kind"]>("CLASS");
  const [classId, setClassId] = useState(classes[0]?.id ?? "");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [files, setFiles] = useState<Array<{ fileName: string; sizeBytes: number }>>([]);
  const [lastId, setLastId] = useState<string | null>(null);

  const [ready, setReady] = useState(false);
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const bump = () => setTick((t) => t + 1);
    window.addEventListener("gurukull-teacher-announcements-update", bump);
    window.addEventListener("gurukull-admin-announcements-update", bump);
    setReady(true);
    return () => {
      window.removeEventListener("gurukull-teacher-announcements-update", bump);
      window.removeEventListener("gurukull-admin-announcements-update", bump);
    };
  }, []);

  const target: AnnouncementTarget =
    targetKind === "ALL" ? { kind: "ALL" } : { kind: "CLASS", classId };

  const announcements = useMemo(
    () => (ready ? readTeacherAnnouncements() : []),
    [ready, tick],
  );

  const adminAnnouncements = useAdminAnnouncements()
    .filter((a) => a.audience.teacher)
    .sort((a, b) => b.postedAtISO.localeCompare(a.postedAtISO));

  const canPost = title.trim().length >= 3 && body.trim().length >= 6;

  function post() {
    if (!canPost) return;
    const ann = addTeacherAnnouncement({
      title: title.trim(),
      body: body.trim(),
      target,
      attachments: files,
    });
    setLastId(ann.id);
    setTitle("");
    setBody("");
    setFiles([]);
  }

  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <h3 className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
          Admin notices
        </h3>
        {!ready ? (
          <div className="rounded-xl border border-slate-900/10 bg-white/50 px-4 py-3 text-sm text-slate-500">
            Loading admin notices…
          </div>
        ) : adminAnnouncements.length === 0 ? (
          <div className="rounded-xl border border-slate-900/10 bg-white/50 px-4 py-3 text-sm text-slate-600">
            No admin notices yet.
          </div>
        ) : (
          <ul className="space-y-3 stagger">
            {adminAnnouncements.map((a) => (
              <li
                key={a.id}
                className="glass-medium surface-lift rounded-2xl border border-slate-900/10 px-4 py-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
                      Admin · {a.postedBy}
                    </p>
                    <p className="mt-1 text-sm font-semibold text-slate-900">{a.title}</p>
                  </div>
                  <time className="text-[11px] text-slate-500" dateTime={a.postedAtISO}>
                    {formatInvoiceDate(a.postedAtISO.slice(0, 10))}
                  </time>
                </div>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-slate-600">
                  {a.body}
                </p>
                {a.attachments.length > 0 ? (
                  <p className="mt-2 text-[11px] text-slate-500">
                    Attachments:{" "}
                    <span className="font-medium text-slate-700">
                      {a.attachments.map((x) => x.fileName).join(", ")}
                    </span>
                  </p>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="glass-medium surface-lift rounded-2xl border border-slate-900/10 p-4 sm:p-5">
        <p className="text-xs text-slate-600">
          Draft an announcement and publish to a targeted audience (demo). Read
          receipts are scaffolded as counts; later we’ll wire true per-user reads.
        </p>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
              Target
            </span>
            <select
              value={targetKind}
              onChange={(e) => setTargetKind(e.target.value as AnnouncementTarget["kind"])}
              className="mt-1.5 w-full rounded-xl border border-slate-900/15 bg-white/80 px-3 py-2.5 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-cyan-500/35"
            >
              <option value="CLASS">Class / section</option>
              <option value="ALL">All classes (schoolwide)</option>
            </select>
          </label>

          {targetKind === "CLASS" ? (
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
                    {classTitle(c)}
                  </option>
                ))}
              </select>
            </label>
          ) : (
            <div className="rounded-xl border border-slate-900/10 bg-white/50 px-4 py-3 text-xs text-slate-600">
              This will publish to all classes (demo audience based on roster data).
            </div>
          )}

          <label className="block sm:col-span-2">
            <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
              Title
            </span>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="E.g. Tomorrow’s class test schedule"
              className="mt-1.5 w-full rounded-xl border border-slate-900/15 bg-white/80 px-3 py-2.5 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-cyan-500/35"
            />
          </label>

          <label className="block sm:col-span-2">
            <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
              Announcement body
            </span>
            <textarea
              rows={5}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Write the full announcement…"
              className="mt-1.5 w-full resize-y rounded-xl border border-slate-900/15 bg-white/80 px-3 py-2.5 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-cyan-500/35"
            />
          </label>

          <label className="block sm:col-span-2">
            <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
              Attachments (optional)
            </span>
            <input
              type="file"
              multiple
              onChange={(e) => {
                const list = Array.from(e.target.files ?? []).map((f) => ({
                  fileName: f.name,
                  sizeBytes: f.size,
                }));
                setFiles(list);
              }}
              className="mt-1.5 block w-full rounded-xl border border-slate-900/15 bg-white/80 px-3 py-2 text-sm text-slate-700 file:mr-3 file:rounded-lg file:border-0 file:bg-slate-900/5 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-slate-700 hover:file:bg-slate-900/10"
            />
            <p className="mt-1 text-[11px] text-slate-500">
              Demo stores only file name + size, not file contents.
            </p>
          </label>
        </div>

        {files.length > 0 ? (
          <ul className="mt-3 flex flex-wrap gap-2 text-[11px] text-slate-600">
            {files.map((f) => (
              <li
                key={`${f.fileName}-${f.sizeBytes}`}
                className="rounded-full border border-slate-900/10 bg-white/60 px-3 py-1"
              >
                {f.fileName} · {bytesLabel(f.sizeBytes)}
              </li>
            ))}
          </ul>
        ) : null}

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={!canPost}
            onClick={post}
            className="rounded-xl bg-cyan-600 px-5 py-2.5 text-sm font-semibold text-white shadow transition enabled:hover:bg-cyan-700 disabled:opacity-45"
          >
            Publish announcement
          </button>
          {lastId ? (
            <p className="text-sm font-medium text-emerald-800">
              Published (demo). Ref:{" "}
              <span className="font-mono text-[12px]">{lastId.slice(0, 8)}</span>
            </p>
          ) : null}
        </div>
      </section>

      <section className="space-y-3">
        <h3 className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
          Recent announcements
        </h3>
        {announcements.length === 0 ? (
          <div className="rounded-xl border border-slate-900/10 bg-white/50 px-4 py-3 text-sm text-slate-600">
            No announcements posted yet.
          </div>
        ) : (
          <AnnouncementsList announcements={announcements} />
        )}
      </section>
    </div>
  );
}

function AnnouncementsList({ announcements }: { announcements: DemoTeacherAnnouncement[] }) {
  return (
    <ul className="space-y-3 stagger">
      {announcements.map((a) => (
        <li
          key={a.id}
          className="glass-medium surface-lift rounded-2xl border border-slate-900/10 px-4 py-3"
        >
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
                {targetLabel(a.target)}
              </p>
              <p className="mt-1 text-sm font-semibold text-slate-900">{a.title}</p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <time className="text-[11px] text-slate-500" dateTime={a.postedAtISO}>
                {formatInvoiceDate(a.postedAtISO.slice(0, 10))}
              </time>
            </div>
          </div>
          <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-slate-600">
            {a.body}
          </p>

          {a.attachments.length > 0 ? (
            <p className="mt-2 text-[11px] text-slate-500">
              Attachments:{" "}
              <span className="font-medium text-slate-700">
                {a.attachments.map((x) => x.fileName).join(", ")}
              </span>
            </p>
          ) : null}

          <ReadReceiptsBlock ann={a} />
        </li>
      ))}
    </ul>
  );
}

function ReadReceiptsBlock({ ann }: { ann: DemoTeacherAnnouncement }) {
  const recipients = recipientIdsForTarget(ann.target);
  const readCount = Object.keys(ann.readReceipts).length;
  const total = recipients.length;

  return (
    <details className="mt-3 rounded-xl border border-slate-900/10 bg-white/50 px-3 py-2.5">
      <summary className="cursor-pointer text-xs font-semibold text-slate-700">
        Read receipts (demo): {readCount}/{total} read
      </summary>
      <p className="mt-2 text-[11px] text-slate-600">
        Placeholder for real read receipts. You can simulate reads here to preview the UI.
      </p>
      <div className="mt-2 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => {
            const toMark = recipients.filter((id) => !(id in ann.readReceipts)).slice(0, 5);
            for (const id of toMark) markAnnouncementRead(ann.id, id);
          }}
          className="rounded-lg border border-slate-900/10 bg-white/70 px-3 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
        >
          Simulate +5 reads
        </button>
        <button
          type="button"
          onClick={() => {
            const toMark = recipients.filter((id) => !(id in ann.readReceipts));
            for (const id of toMark) markAnnouncementRead(ann.id, id);
          }}
          className="rounded-lg border border-slate-900/10 bg-white/70 px-3 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
        >
          Mark all read (demo)
        </button>
      </div>
    </details>
  );
}

