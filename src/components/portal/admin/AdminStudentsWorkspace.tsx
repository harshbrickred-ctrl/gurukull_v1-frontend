"use client";

import Link from "next/link";
import { Search, Pencil, Trash2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import {
  deleteAdminStudent,
  readAdminStudents,
  upsertAdminStudent,
  type AdminStudent,
  type AdminStudentStatus,
} from "@/lib/demoData/adminStudentsStore";
import { appendAdminAudit, readAdminAudit } from "@/lib/demoData/adminAuditLog";

const CLASS_OPTIONS = ["Class 5", "Class 6", "Class 8"] as const;
const SECTION_OPTIONS = ["A", "B", "C"] as const;

function statusPill(s: AdminStudentStatus) {
  const map: Record<AdminStudentStatus, string> = {
    ACTIVE: "bg-emerald-500/12 text-emerald-950 ring-emerald-500/25",
    INACTIVE: "bg-slate-500/12 text-slate-900 ring-slate-500/25",
  };
  return (
    <span
      className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ring-1 ${map[s]}`}
    >
      {s}
    </span>
  );
}

export function AdminStudentsWorkspace() {
  const [ready, setReady] = useState(false);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const bump = () => setTick((t) => t + 1);
    window.addEventListener("gurukull-admin-students-update", bump);
    window.addEventListener("gurukull-admin-audit-update", bump);
    setReady(true);
    return () => {
      window.removeEventListener("gurukull-admin-students-update", bump);
      window.removeEventListener("gurukull-admin-audit-update", bump);
    };
  }, []);

  const [q, setQ] = useState("");
  const [classFilter, setClassFilter] = useState<string>("ALL");
  const [sectionFilter, setSectionFilter] = useState<string>("ALL");
  const [statusFilter, setStatusFilter] = useState<"ALL" | AdminStudentStatus>("ALL");

  const students = useMemo(() => (ready ? readAdminStudents() : []), [ready, tick]);
  const audit = useMemo(() => (ready ? readAdminAudit() : []), [ready, tick]);

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    return students
      .filter((s) => (classFilter === "ALL" ? true : s.classLabel === classFilter))
      .filter((s) => (sectionFilter === "ALL" ? true : s.sectionLabel === sectionFilter))
      .filter((s) => (statusFilter === "ALL" ? true : s.status === statusFilter))
      .filter((s) => {
        if (!query) return true;
        const hay = `${s.fullName} ${s.admissionNo} ${s.rollNo} ${s.guardianName} ${s.guardianPhone}`.toLowerCase();
        return hay.includes(query);
      })
      .sort((a, b) => a.fullName.localeCompare(b.fullName));
  }, [students, q, classFilter, sectionFilter, statusFilter]);

  const counts = useMemo(() => {
    const total = students.length;
    const active = students.filter((s) => s.status === "ACTIVE").length;
    const inactive = total - active;
    return { total, active, inactive };
  }, [students]);

  function remove(studentId: string) {
    const ok = confirm("Delete this student record? This cannot be undone (demo).");
    if (!ok) return;
    deleteAdminStudent(studentId);
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="glass-medium surface-lift rounded-2xl border border-slate-900/10 p-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-500">Total</p>
          <p className="mt-2 text-xl font-semibold tracking-tight text-slate-900">{counts.total}</p>
          <p className="mt-1 text-xs text-slate-600">Students in this demo store</p>
        </div>
        <div className="glass-medium surface-lift rounded-2xl border border-slate-900/10 p-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-500">Active</p>
          <p className="mt-2 text-xl font-semibold tracking-tight text-slate-900">{counts.active}</p>
          <p className="mt-1 text-xs text-slate-600">Currently enrolled</p>
        </div>
        <div className="glass-medium surface-lift rounded-2xl border border-slate-900/10 p-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-500">Inactive</p>
          <p className="mt-2 text-xl font-semibold tracking-tight text-slate-900">{counts.inactive}</p>
          <p className="mt-1 text-xs text-slate-600">Alumni / transferred</p>
        </div>
      </div>

      <div className="glass-medium surface-lift rounded-2xl border border-slate-900/10 p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search name, admission no, roll, guardian, phone…"
              className="w-full rounded-xl border border-slate-900/10 bg-white/70 py-2.5 pl-10 pr-3 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-cyan-500/35"
            />
          </div>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <label className="block">
            <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">Class</span>
            <select
              value={classFilter}
              onChange={(e) => setClassFilter(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-900/15 bg-white/80 px-3 py-2.5 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-cyan-500/35"
            >
              <option value="ALL">All</option>
              {CLASS_OPTIONS.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">Section</span>
            <select
              value={sectionFilter}
              onChange={(e) => setSectionFilter(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-900/15 bg-white/80 px-3 py-2.5 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-cyan-500/35"
            >
              <option value="ALL">All</option>
              {SECTION_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">Status</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="mt-1.5 w-full rounded-xl border border-slate-900/15 bg-white/80 px-3 py-2.5 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-cyan-500/35"
            >
              <option value="ALL">All</option>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
            </select>
          </label>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => exportStudentsCSV(students)}
            className="rounded-xl border border-slate-900/10 bg-white/70 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-white"
          >
            Export CSV
          </button>
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-900/10 bg-white/70 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-white">
            Bulk import CSV
            <input
              type="file"
              accept=".csv,text/csv"
              className="hidden"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                if (!f) return;
                const text = await f.text();
                const res = importStudentsCSV(text, students);
                if (res.errors.length) {
                  alert(`Import blocked:\\n- ${res.errors.slice(0, 6).join("\\n- ")}${res.errors.length > 6 ? "\\n…" : ""}`);
                  return;
                }
                if (res.skippedDuplicates > 0) {
                  alert(`Skipped ${res.skippedDuplicates} duplicate admission numbers.`);
                }
                if (res.created.length === 0) {
                  alert("No new students to import.");
                  return;
                }
                // Commit
                for (const s of res.created) upsertAdminStudent(s);
                appendAdminAudit({
                  actor: "Principal (demo)",
                  action: "IMPORT",
                  entity: "STUDENT",
                  summary: `Imported ${res.created.length} students from CSV`,
                });
              }}
            />
          </label>
          <p className="text-[11px] text-slate-500">
            Headers supported: admissionNo, fullName, classLabel, sectionLabel, rollNo, guardianName, guardianPhone, address, status
          </p>
        </div>
      </div>

      {!ready ? (
        <div className="rounded-xl border border-slate-900/10 bg-white/50 px-4 py-3 text-sm text-slate-500">
          Loading students…
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-900/10 bg-white/60">
          <table className="w-full min-w-[58rem] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-900/10 bg-slate-50/90 text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                <th className="px-3 py-2">Admission</th>
                <th className="px-3 py-2">Student</th>
                <th className="px-3 py-2">Address</th>
                <th className="px-3 py-2">Class</th>
                <th className="px-3 py-2">Roll</th>
                <th className="px-3 py-2">Guardian</th>
                <th className="px-3 py-2">Status</th>
                <th className="px-3 py-2 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-900/10 bg-white/70">
              {filtered.length === 0 ? (
                <tr>
                  <td className="px-3 py-6 text-center text-sm text-slate-600" colSpan={8}>
                    No students match your filters.
                  </td>
                </tr>
              ) : (
                filtered.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50/70">
                    <td className="px-3 py-2.5 font-mono text-xs text-slate-600">
                      {s.admissionNo}
                    </td>
                    <td className="px-3 py-2.5">
                      <p className="font-semibold text-slate-900">{s.fullName}</p>
                    </td>
                    <td className="px-3 py-2.5 text-xs text-slate-700">
                      {s.address ? (
                        <span className="line-clamp-2">{s.address}</span>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                    <td className="px-3 py-2.5 text-xs text-slate-700">
                      {s.classLabel} · {s.sectionLabel}
                    </td>
                    <td className="px-3 py-2.5 font-mono text-xs text-slate-600">
                      {s.rollNo}
                    </td>
                    <td className="px-3 py-2.5 text-xs text-slate-700">
                      <p className="font-medium text-slate-900">{s.guardianName}</p>
                      <p className="text-[11px] text-slate-500">{s.guardianPhone}</p>
                    </td>
                    <td className="px-3 py-2.5">{statusPill(s.status)}</td>
                    <td className="px-3 py-2.5 text-right">
                      <div className="inline-flex gap-2">
                        <Link
                          href={`/admin/students/${s.id}/edit`}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-900/10 bg-white/70 px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
                          title="Edit student"
                        >
                          <Pencil className="h-3.5 w-3.5" /> Edit
                        </Link>
                        <button
                          type="button"
                          onClick={() => remove(s.id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-rose-500/20 bg-rose-500/8 px-2.5 py-1.5 text-[11px] font-semibold text-rose-900 hover:bg-rose-500/12"
                        >
                          <Trash2 className="h-3.5 w-3.5" /> Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      <section className="mt-6 space-y-3">
        <h3 className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
          Audit log (demo)
        </h3>
        {!ready ? (
          <div className="rounded-xl border border-slate-900/10 bg-white/50 px-4 py-3 text-sm text-slate-500">
            Loading audit…
          </div>
        ) : audit.length === 0 ? (
          <div className="rounded-xl border border-slate-900/10 bg-white/50 px-4 py-3 text-sm text-slate-600">
            No audit entries yet.
          </div>
        ) : (
          <ul className="divide-y divide-slate-900/10 overflow-hidden rounded-2xl border border-slate-900/10 bg-white/60">
            {audit.slice(0, 25).map((a) => (
              <li key={a.id} className="px-4 py-3">
                <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900">{a.summary}</p>
                    <p className="mt-0.5 text-[11px] text-slate-500">
                      {a.actor} · {a.action} · {a.entity}
                    </p>
                    {a.diff ? (
                      <p className="mt-1 text-[11px] text-slate-600">
                        Changed:{" "}
                        <span className="font-medium text-slate-700">
                          {Object.keys(a.diff).join(", ")}
                        </span>
                      </p>
                    ) : null}
                  </div>
                  <p className="shrink-0 font-mono text-[10px] text-slate-400">
                    {new Date(a.atISO).toLocaleString("en-IN")}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function exportStudentsCSV(students: AdminStudent[]) {
  const headers = [
    "admissionNo",
    "fullName",
    "classLabel",
    "sectionLabel",
    "rollNo",
    "guardianName",
    "guardianPhone",
    "address",
    "status",
  ];
  const esc = (v: string) => `"${v.replaceAll('"', '""')}"`;
  const rows = students.map((s) =>
    [
      s.admissionNo,
      s.fullName,
      s.classLabel,
      s.sectionLabel,
      s.rollNo,
      s.guardianName,
      s.guardianPhone,
      s.address ?? "",
      s.status,
    ].map((x) => esc(String(x ?? ""))).join(","),
  );
  const csv = [headers.join(","), ...rows].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "gurukull-students.csv";
  a.rel = "noopener";
  a.click();
  URL.revokeObjectURL(url);
}

function parseCSV(text: string): Array<Record<string, string>> {
  // Minimal CSV parser: supports commas + quotes + CRLF.
  const lines = text.replaceAll("\r\n", "\n").replaceAll("\r", "\n").split("\n").filter((l) => l.trim() !== "");
  if (lines.length === 0) return [];
  const parseLine = (line: string): string[] => {
    const out: string[] = [];
    let cur = "";
    let inQ = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i]!;
      if (ch === '"') {
        const next = line[i + 1];
        if (inQ && next === '"') {
          cur += '"';
          i++;
        } else {
          inQ = !inQ;
        }
      } else if (ch === "," && !inQ) {
        out.push(cur);
        cur = "";
      } else {
        cur += ch;
      }
    }
    out.push(cur);
    return out.map((s) => s.trim());
  };
  const headers = parseLine(lines[0]!).map((h) => h.replaceAll(/^\uFEFF/, ""));
  const rows: Array<Record<string, string>> = [];
  for (const line of lines.slice(1)) {
    const cols = parseLine(line);
    const row: Record<string, string> = {};
    headers.forEach((h, idx) => {
      row[h] = cols[idx] ?? "";
    });
    rows.push(row);
  }
  return rows;
}

function importStudentsCSV(
  csvText: string,
  existing: AdminStudent[],
): {
  created: Array<Omit<AdminStudent, "id" | "createdAtISO" | "updatedAtISO">>;
  skippedDuplicates: number;
  errors: string[];
} {
  const errors: string[] = [];
  const rows = parseCSV(csvText);
  if (rows.length === 0) return { created: [], skippedDuplicates: 0, errors: ["CSV is empty."] };

  const existingAdm = new Set(existing.map((s) => s.admissionNo.toLowerCase()));
  const seenAdm = new Set<string>();
  let skippedDuplicates = 0;
  const created: Array<Omit<AdminStudent, "id" | "createdAtISO" | "updatedAtISO">> = [];

  for (let i = 0; i < rows.length; i++) {
    const r = rows[i]!;
    const admissionNo = (r.admissionNo ?? "").trim();
    const fullName = (r.fullName ?? "").trim();
    const classLabel = (r.classLabel ?? "").trim();
    const sectionLabel = (r.sectionLabel ?? "").trim();
    const rollNo = (r.rollNo ?? "").trim();
    const guardianName = (r.guardianName ?? "").trim();
    const guardianPhone = (r.guardianPhone ?? "").trim();
    const address = (r.address ?? "").trim();
    const status = ((r.status ?? "ACTIVE").trim().toUpperCase() as AdminStudentStatus) || "ACTIVE";

    const rowNo = i + 2;
    if (!admissionNo || !fullName || !classLabel || !sectionLabel || !rollNo || !guardianName || !guardianPhone) {
      errors.push(`Row ${rowNo}: missing required fields.`);
      continue;
    }
    const key = admissionNo.toLowerCase();
    if (existingAdm.has(key) || seenAdm.has(key)) {
      skippedDuplicates++;
      continue;
    }
    seenAdm.add(key);
    created.push({
      admissionNo,
      fullName,
      photoDataUrl: undefined,
      classLabel,
      sectionLabel,
      rollNo,
      guardianName,
      guardianPhone,
      address,
      status: status === "INACTIVE" ? "INACTIVE" : "ACTIVE",
    });
  }

  return { created, skippedDuplicates, errors };
}

