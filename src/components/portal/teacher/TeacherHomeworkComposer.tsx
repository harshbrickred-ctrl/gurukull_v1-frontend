"use client";

import { useEffect, useMemo, useState } from "react";

import {
  addTeacherHomeworkPost,
  postsForClass,
  readTeacherHomework,
  todayISO,
  type DemoTeacherHomeworkPost,
} from "@/lib/demoData/teacherHomeworkDemo";
import {
  classTitle,
  getTeacherClasses,
  type DemoTeacherClass,
} from "@/lib/demoData/teacherPortalDemo";
import { formatInvoiceDate } from "@/lib/demoData/parentPortal";

function attachmentLabel(sizeBytes: number): string {
  const kb = Math.max(1, Math.round(sizeBytes / 1024));
  return `${kb} KB`;
}

export function TeacherHomeworkComposer() {
  const classes = getTeacherClasses();
  const [classId, setClassId] = useState(classes[0]?.id ?? "");
  const [subject, setSubject] = useState("English");
  const [title, setTitle] = useState("");
  const [details, setDetails] = useState("");
  const [dueOn, setDueOn] = useState(todayISO());
  const [files, setFiles] = useState<Array<{ fileName: string; sizeBytes: number }>>(
    [],
  );

  const [ready, setReady] = useState(false);
  const [tick, setTick] = useState(0);
  const [lastPostedId, setLastPostedId] = useState<string | null>(null);

  useEffect(() => {
    const bump = () => setTick((t) => t + 1);
    window.addEventListener("gurukull-teacher-homework-update", bump);
    setReady(true);
    return () =>
      window.removeEventListener("gurukull-teacher-homework-update", bump);
  }, []);

  const classPosts = useMemo(() => {
    if (!ready || !classId) return [];
    return postsForClass(classId, readTeacherHomework());
  }, [ready, classId, tick]);

  const selectedClass: DemoTeacherClass | undefined = useMemo(
    () => classes.find((c) => c.id === classId),
    [classes, classId],
  );

  const canPost = useMemo(() => {
    return Boolean(classId) && subject.trim() && title.trim().length >= 3 && dueOn;
  }, [classId, subject, title, dueOn]);

  function submit() {
    if (!canPost) return;
    const post = addTeacherHomeworkPost({
      classId,
      subject: subject.trim(),
      title: title.trim(),
      details: details.trim() || undefined,
      dueOn,
      attachments: files,
    });
    setLastPostedId(post.id);
    setTitle("");
    setDetails("");
    setFiles([]);
  }

  return (
    <div className="space-y-8">
      <section className="glass-medium surface-lift rounded-2xl border border-slate-900/10 p-4 sm:p-5">
        <p className="text-xs text-slate-600">
          Create homework for a class. In this demo, “push” means it becomes visible
          in the <strong>Parent Academic → Homework</strong> view and the{" "}
          <strong>Student Homework</strong> view for matching class/section.
        </p>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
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
                  {c.isClassTeacher ? " (class teacher)" : ""}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
              Due date
            </span>
            <input
              type="date"
              value={dueOn}
              onChange={(e) => setDueOn(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-900/15 bg-white/80 px-3 py-2.5 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-cyan-500/35"
            />
          </label>

          <label className="block">
            <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
              Subject
            </span>
            <input
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="English / Maths / Science…"
              className="mt-1.5 w-full rounded-xl border border-slate-900/15 bg-white/80 px-3 py-2.5 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-cyan-500/35"
            />
          </label>

          <label className="block sm:col-span-2">
            <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
              Title
            </span>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="E.g. Chapter 4 — comprehension questions"
              className="mt-1.5 w-full rounded-xl border border-slate-900/15 bg-white/80 px-3 py-2.5 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-cyan-500/35"
            />
          </label>

          <label className="block sm:col-span-2">
            <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
              Details (optional)
            </span>
            <textarea
              rows={4}
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="Instructions, rubric, reading pages, submission method…"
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
                {f.fileName} · {attachmentLabel(f.sizeBytes)}
              </li>
            ))}
          </ul>
        ) : null}

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={!canPost}
            onClick={submit}
            className="rounded-xl bg-cyan-600 px-5 py-2.5 text-sm font-semibold text-white shadow transition enabled:hover:bg-cyan-700 disabled:opacity-45"
          >
            Post homework (push)
          </button>
          {lastPostedId ? (
            <p className="text-sm font-medium text-emerald-800">
              Posted (demo). Ref:{" "}
              <span className="font-mono text-[12px]">
                {lastPostedId.slice(0, 8)}
              </span>
              {selectedClass ? (
                <>
                  {" "}
                  → <span className="font-semibold">{classTitle(selectedClass)}</span>
                </>
              ) : null}
            </p>
          ) : null}
        </div>
      </section>

      <section className="space-y-3">
        <h3 className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
          Posted homework · {selectedClass ? classTitle(selectedClass) : "—"}
        </h3>
        {classPosts.length === 0 ? (
          <div className="rounded-xl border border-slate-900/10 bg-white/50 px-4 py-3 text-sm text-slate-600">
            No posts yet for this class.
          </div>
        ) : (
          <HomeworkPostsList posts={classPosts} />
        )}
      </section>
    </div>
  );
}

function HomeworkPostsList({ posts }: { posts: DemoTeacherHomeworkPost[] }) {
  return (
    <ul className="divide-y divide-slate-900/10 overflow-hidden rounded-2xl border border-slate-900/10 bg-white/60">
      {posts.map((p) => (
        <li key={p.id} className="px-4 py-3">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-slate-900">{p.title}</p>
              <p className="mt-0.5 text-xs text-slate-600">
                {p.subject} · Due <strong>{formatInvoiceDate(p.dueOn)}</strong>
              </p>
              {p.details ? (
                <p className="mt-2 text-xs text-slate-700">{p.details}</p>
              ) : null}
              {p.attachments.length > 0 ? (
                <p className="mt-2 text-[11px] text-slate-500">
                  Attachments:{" "}
                  <span className="font-medium text-slate-700">
                    {p.attachments.map((a) => a.fileName).join(", ")}
                  </span>
                </p>
              ) : null}
            </div>
            <p className="shrink-0 font-mono text-[10px] text-slate-400">
              {new Date(p.postedAtISO).toLocaleString("en-IN")}
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
}

