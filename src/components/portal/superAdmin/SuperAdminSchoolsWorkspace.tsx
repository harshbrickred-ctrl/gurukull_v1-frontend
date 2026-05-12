"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Building2,
  CircleAlert,
  Plus,
  Search,
  ShieldCheck,
  ShieldOff,
  Trash2,
} from "lucide-react";

import { StatCard } from "@/components/portal/StatCard";
import {
  SUPER_ADMIN_SCHOOLS_EVENT,
  createSchoolTenant,
  deleteSchoolTenant,
  readSuperAdminSchools,
  schoolsSummary,
  setSchoolTenantStatus,
  type SchoolTenantStatus,
  type SuperAdminSchoolTenant,
  upsertSchoolTenant,
} from "@/lib/demoData/superAdminSchoolsStore";

type StatusFilter = "ALL" | SchoolTenantStatus;
type PlanFilter = "ALL" | SuperAdminSchoolTenant["planCode"];

function Pill({ tone, children }: { tone: "ok" | "warn" | "bad" | "muted"; children: string }) {
  const cls =
    tone === "ok"
      ? "bg-emerald-500/12 text-emerald-800"
      : tone === "warn"
        ? "bg-amber-500/12 text-amber-900"
        : tone === "bad"
          ? "bg-rose-500/12 text-rose-900"
          : "bg-slate-500/10 text-slate-700";
  return <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${cls}`}>{children}</span>;
}

function statusTone(s: SchoolTenantStatus): "ok" | "warn" | "bad" {
  if (s === "ACTIVE") return "ok";
  if (s === "SUSPENDED") return "bad";
  return "warn";
}

function formatGB(gb: number): string {
  return `${gb.toFixed(gb >= 10 ? 0 : 1)} GB`;
}

function ModalShell({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button
        type="button"
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
        aria-label="Close"
        onClick={onClose}
      />
      <div className="relative w-full max-w-3xl overflow-hidden rounded-2xl border border-slate-900/10 bg-white shadow-xl">
        <div className="flex items-center justify-between gap-3 border-b border-slate-900/10 bg-slate-50 px-4 py-3">
          <p className="text-sm font-semibold text-slate-900">{title}</p>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-900/10 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Close
          </button>
        </div>
        <div className="max-h-[calc(100vh-12rem)] overflow-y-auto p-4">{children}</div>
      </div>
    </div>
  );
}

function SchoolEditor({
  initial,
  onSave,
  onClose,
}: {
  initial: SuperAdminSchoolTenant;
  onSave: (next: SuperAdminSchoolTenant) => void;
  onClose: () => void;
}) {
  const [d, setD] = useState<SuperAdminSchoolTenant>(initial);

  return (
    <ModalShell title="School tenant" onClose={onClose}>
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="space-y-3 lg:col-span-2">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="text-[11px] font-semibold text-slate-700">School name</label>
              <input
                value={d.schoolName}
                onChange={(e) => setD((x) => ({ ...x, schoolName: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-slate-900/10 bg-white px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slate-700">Plan</label>
              <select
                value={d.planCode}
                onChange={(e) =>
                  setD((x) => ({
                    ...x,
                    planCode: e.target.value as SuperAdminSchoolTenant["planCode"],
                  }))
                }
                className="mt-1 w-full rounded-xl border border-slate-900/10 bg-white px-3 py-2 text-sm"
              >
                <option value="TRIAL">Trial</option>
                <option value="BASIC">Basic</option>
                <option value="PRO">Pro</option>
                <option value="ENTERPRISE">Enterprise</option>
              </select>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="text-[11px] font-semibold text-slate-700">Status</label>
              <select
                value={d.status}
                onChange={(e) =>
                  setD((x) => ({ ...x, status: e.target.value as SchoolTenantStatus }))
                }
                className="mt-1 w-full rounded-xl border border-slate-900/10 bg-white px-3 py-2 text-sm"
              >
                <option value="ACTIVE">Active</option>
                <option value="SUSPENDED">Suspended</option>
                <option value="INACTIVE">Inactive</option>
              </select>
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slate-700">Expiry date</label>
              <input
                type="date"
                value={d.expiryISO}
                onChange={(e) => setD((x) => ({ ...x, expiryISO: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-slate-900/10 bg-white px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="text-[11px] font-semibold text-slate-700">Address</label>
            <input
              value={d.address}
              onChange={(e) => setD((x) => ({ ...x, address: e.target.value }))}
              className="mt-1 w-full rounded-xl border border-slate-900/10 bg-white px-3 py-2 text-sm"
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="text-[11px] font-semibold text-slate-700">City</label>
              <input
                value={d.city}
                onChange={(e) => setD((x) => ({ ...x, city: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-slate-900/10 bg-white px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slate-700">State</label>
              <input
                value={d.state}
                onChange={(e) => setD((x) => ({ ...x, state: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-slate-900/10 bg-white px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slate-700">Country</label>
              <input
                value={d.country}
                onChange={(e) => setD((x) => ({ ...x, country: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-slate-900/10 bg-white px-3 py-2 text-sm"
              />
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <div className="rounded-2xl border border-slate-900/10 bg-slate-50 p-3">
            <p className="text-xs font-semibold text-slate-800">Logo</p>
            <div className="mt-2 flex h-24 w-full items-center justify-center overflow-hidden rounded-xl border border-slate-900/10 bg-white">
              {d.logoDataUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={d.logoDataUrl} alt="Logo" className="h-full w-full object-contain" />
              ) : (
                <span className="text-xs text-slate-500">No logo</span>
              )}
            </div>
            <input
              type="file"
              accept="image/*"
              className="mt-2 block w-full text-xs text-slate-600 file:mr-3 file:rounded-lg file:border file:border-slate-900/10 file:bg-white file:px-3 file:py-2 file:text-xs file:font-semibold"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (!f) return;
                const reader = new FileReader();
                reader.onload = () => {
                  const url = typeof reader.result === "string" ? reader.result : null;
                  setD((x) => ({ ...x, logoDataUrl: url }));
                };
                reader.readAsDataURL(f);
              }}
            />
            <button
              type="button"
              className="mt-2 text-xs font-semibold text-rose-700 hover:underline"
              onClick={() => setD((x) => ({ ...x, logoDataUrl: null }))}
            >
              Remove logo
            </button>
          </div>

          <div className="rounded-2xl border border-slate-900/10 bg-white p-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-slate-500">
              Usage
            </p>
            <div className="mt-2 grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-xl border border-slate-900/10 bg-slate-50 p-2">
                <p className="font-semibold text-slate-800">Active users</p>
                <p className="mt-1 text-sm font-semibold text-slate-900">{d.activeUsers}</p>
              </div>
              <div className="rounded-xl border border-slate-900/10 bg-slate-50 p-2">
                <p className="font-semibold text-slate-800">Storage</p>
                <p className="mt-1 text-sm font-semibold text-slate-900">
                  {formatGB(d.storageUsedGB)}
                </p>
              </div>
            </div>
            <p className="mt-2 text-[11px] text-slate-600">
              In production, these would come from usage metering.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              if (!d.schoolName.trim()) return alert("School name is required.");
              if (!d.expiryISO) return alert("Expiry date is required.");
              onSave(d);
            }}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-3 py-2.5 text-xs font-semibold text-white hover:bg-slate-800"
          >
            <ShieldCheck className="h-4 w-4" /> Save tenant
          </button>
        </div>
      </div>
    </ModalShell>
  );
}

export function SuperAdminSchoolsWorkspace() {
  const [bump, setBump] = useState(0);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<StatusFilter>("ALL");
  const [plan, setPlan] = useState<PlanFilter>("ALL");
  const [edit, setEdit] = useState<SuperAdminSchoolTenant | null>(null);

  useEffect(() => {
    const fn = () => setBump((x) => x + 1);
    window.addEventListener(SUPER_ADMIN_SCHOOLS_EVENT, fn);
    return () => window.removeEventListener(SUPER_ADMIN_SCHOOLS_EVENT, fn);
  }, []);

  const all = useMemo(() => readSuperAdminSchools(), [bump]);
  const summary = useMemo(() => schoolsSummary(), [bump]);

  const rows = useMemo(() => {
    const qq = q.trim().toLowerCase();
    return all.filter((s) => {
      if (status !== "ALL" && s.status !== status) return false;
      if (plan !== "ALL" && s.planCode !== plan) return false;
      if (!qq) return true;
      return (
        s.schoolName.toLowerCase().includes(qq) ||
        s.city.toLowerCase().includes(qq) ||
        s.state.toLowerCase().includes(qq)
      );
    });
  }, [all, plan, q, status]);

  return (
    <div className="space-y-6">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total schools" value={String(summary.total)} hint="All tenants" icon={<Building2 className="h-5 w-5" />} />
        <StatCard label="Active" value={String(summary.active)} hint="Currently enabled" icon={<ShieldCheck className="h-5 w-5" />} />
        <StatCard label="Suspended" value={String(summary.suspended)} hint="Blocked access" icon={<ShieldOff className="h-5 w-5" />} />
        <StatCard label="Expiring (30d)" value={String(summary.expiring30d)} hint="Renewal pipeline" icon={<CircleAlert className="h-5 w-5" />} />
      </div>

      <div className="rounded-2xl border border-slate-900/10 bg-white/70 p-4 shadow-sm">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-1 items-center gap-2 rounded-xl border border-slate-900/10 bg-white px-3 py-2">
            <Search className="h-4 w-4 text-slate-400" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search schools, city, state…"
              className="w-full bg-transparent text-sm outline-none"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as StatusFilter)}
              className="rounded-xl border border-slate-900/10 bg-white px-3 py-2 text-sm"
            >
              <option value="ALL">All statuses</option>
              <option value="ACTIVE">Active</option>
              <option value="SUSPENDED">Suspended</option>
              <option value="INACTIVE">Inactive</option>
            </select>
            <select
              value={plan}
              onChange={(e) => setPlan(e.target.value as PlanFilter)}
              className="rounded-xl border border-slate-900/10 bg-white px-3 py-2 text-sm"
            >
              <option value="ALL">All plans</option>
              <option value="TRIAL">Trial</option>
              <option value="BASIC">Basic</option>
              <option value="PRO">Pro</option>
              <option value="ENTERPRISE">Enterprise</option>
            </select>
            <button
              type="button"
              onClick={() =>
                setEdit(
                  createSchoolTenant({
                    schoolName: "",
                    logoDataUrl: null,
                    address: "",
                    city: "",
                    state: "",
                    country: "India",
                    planCode: "TRIAL",
                    status: "ACTIVE",
                    expiryISO: new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10),
                  }),
                )
              }
              className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-3 py-2 text-sm font-semibold text-white hover:bg-slate-800"
            >
              <Plus className="h-4 w-4" /> Create school
            </button>
          </div>
        </div>

        <div className="mt-4 overflow-hidden rounded-2xl border border-slate-900/10 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs text-slate-600">
              <tr>
                <th className="px-4 py-3 font-semibold">School</th>
                <th className="px-4 py-3 font-semibold">Plan</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Users</th>
                <th className="px-4 py-3 font-semibold">Storage</th>
                <th className="px-4 py-3 font-semibold">Expiry</th>
                <th className="px-4 py-3 font-semibold" />
              </tr>
            </thead>
            <tbody>
              {rows.map((s) => (
                <tr key={s.id} className="border-t border-slate-900/5">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl border border-slate-900/10 bg-slate-50">
                        {s.logoDataUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={s.logoDataUrl} alt="" className="h-full w-full object-contain" />
                        ) : (
                          <Building2 className="h-5 w-5 text-slate-500" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-slate-900">{s.schoolName}</p>
                        <p className="truncate text-xs text-slate-600">
                          {s.city}, {s.state}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 font-semibold text-slate-800">{s.planCode}</td>
                  <td className="px-4 py-3">
                    <Pill tone={statusTone(s.status)}>{s.status}</Pill>
                  </td>
                  <td className="px-4 py-3 text-slate-700">{s.activeUsers}</td>
                  <td className="px-4 py-3 text-slate-700">{formatGB(s.storageUsedGB)}</td>
                  <td className="px-4 py-3 text-slate-700">{s.expiryISO}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setEdit(s)}
                        className="rounded-lg border border-slate-900/10 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        Edit
                      </button>
                      {s.status !== "ACTIVE" ? (
                        <button
                          type="button"
                          onClick={() => setSchoolTenantStatus(s.id, "ACTIVE")}
                          className="rounded-lg border border-emerald-500/20 bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-900 hover:bg-emerald-100"
                        >
                          Activate
                        </button>
                      ) : null}
                      {s.status === "ACTIVE" ? (
                        <button
                          type="button"
                          onClick={() => setSchoolTenantStatus(s.id, "SUSPENDED")}
                          className="rounded-lg border border-rose-500/20 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-900 hover:bg-rose-100"
                        >
                          Suspend
                        </button>
                      ) : null}
                      <button
                        type="button"
                        onClick={() => {
                          if (!window.confirm(`Delete ${s.schoolName}? This cannot be undone.`)) return;
                          deleteSchoolTenant(s.id);
                        }}
                        className="rounded-lg border border-slate-900/10 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                        title="Delete"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {rows.length === 0 ? (
                <tr className="border-t border-slate-900/5">
                  <td colSpan={7} className="px-4 py-10 text-center text-sm text-slate-600">
                    No schools match your filters.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>

        <div className="mt-3 flex items-start gap-2 rounded-xl border border-amber-500/25 bg-amber-50 px-3 py-2 text-xs text-amber-950">
          <CircleAlert className="mt-0.5 h-4 w-4" />
          <p>
            Demo note: tenant isolation is simulated. In production, this is where you’d manage DB
            isolation, regions, and resource limits per school.
          </p>
        </div>
      </div>

      {edit ? (
        <SchoolEditor
          initial={edit}
          onClose={() => setEdit(null)}
          onSave={(next) => {
            upsertSchoolTenant(next);
            setEdit(null);
          }}
        />
      ) : null}
    </div>
  );
}

