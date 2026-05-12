"use client";

import { useEffect, useMemo, useState } from "react";
import { KeyRound, Plus, Search, ShieldCheck, Trash2 } from "lucide-react";

import { StatCard } from "@/components/portal/StatCard";
import {
  SUPER_ADMIN_PERMISSION_GROUPS,
  SUPER_ADMIN_ROLES_EVENT,
  createSuperAdminRoleDraft,
  deleteSuperAdminRole,
  readSuperAdminRoles,
  superAdminRolesSummary,
  upsertSuperAdminRole,
  type SuperAdminPermission,
  type SuperAdminRoleDefinition,
} from "@/lib/demoData/superAdminRolesStore";

type BuiltInFilter = "ALL" | "SYSTEM" | "CUSTOM";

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
      <div className="relative w-full max-w-4xl overflow-hidden rounded-2xl border border-slate-900/10 bg-white shadow-xl">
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

function permLabel(p: SuperAdminPermission): string {
  return p.replace("saas.", "").replaceAll(".", " · ");
}

function RoleEditor({
  initial,
  onSave,
  onClose,
}: {
  initial: SuperAdminRoleDefinition;
  onSave: (next: SuperAdminRoleDefinition) => void;
  onClose: () => void;
}) {
  const [d, setD] = useState<SuperAdminRoleDefinition>(initial);

  const allPerms = useMemo(
    () => SUPER_ADMIN_PERMISSION_GROUPS.flatMap((g) => g.perms),
    [],
  );

  const allSelected = d.permissions.length >= allPerms.length;

  return (
    <ModalShell title="Platform role" onClose={onClose}>
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="space-y-3 lg:col-span-1">
          <div>
            <label className="text-[11px] font-semibold text-slate-700">Role name</label>
            <input
              value={d.name}
              onChange={(e) => setD((x) => ({ ...x, name: e.target.value }))}
              className="mt-1 w-full rounded-xl border border-slate-900/10 bg-white px-3 py-2 text-sm"
              placeholder="e.g. Regional success manager"
              disabled={d.isSystem}
            />
          </div>
          <div>
            <label className="text-[11px] font-semibold text-slate-700">Code</label>
            <input
              value={d.code}
              onChange={(e) => setD((x) => ({ ...x, code: e.target.value }))}
              className="mt-1 w-full rounded-xl border border-slate-900/10 bg-white px-3 py-2 text-sm"
              placeholder="CUSTOM"
              disabled={d.isSystem}
            />
          </div>
          <div>
            <label className="text-[11px] font-semibold text-slate-700">Description</label>
            <textarea
              value={d.description}
              onChange={(e) => setD((x) => ({ ...x, description: e.target.value }))}
              className="mt-1 w-full rounded-xl border border-slate-900/10 bg-white px-3 py-2 text-sm"
              rows={4}
              placeholder="What can this SaaS operator do?"
            />
          </div>

          <div className="rounded-2xl border border-slate-900/10 bg-slate-50 p-3">
            <p className="text-xs font-semibold text-slate-800">Quick actions</p>
            <div className="mt-2 space-y-2">
              <button
                type="button"
                className="w-full rounded-xl border border-slate-900/10 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                onClick={() =>
                  setD((x) => ({
                    ...x,
                    permissions: allSelected ? [] : allPerms,
                  }))
                }
              >
                {allSelected ? "Clear all" : "Select all"}
              </button>
              <button
                type="button"
                className="w-full rounded-xl border border-slate-900/10 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                onClick={() =>
                  setD((x) => ({
                    ...x,
                    permissions: ["saas.dashboard.read", "saas.rbac.read"],
                  }))
                }
              >
                Minimal (dashboard + read RBAC)
              </button>
            </div>
            <p className="mt-2 text-[11px] text-slate-600">
              System roles cannot rename or change code here; permissions are editable.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              if (!d.name.trim() && !d.isSystem) return alert("Role name is required.");
              onSave(d);
            }}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-3 py-2.5 text-xs font-semibold text-white hover:bg-slate-800"
          >
            <ShieldCheck className="h-4 w-4" /> Save role
          </button>
        </div>

        <div className="space-y-4 lg:col-span-2">
          <div className="rounded-2xl border border-slate-900/10 bg-white p-3">
            <p className="text-xs font-semibold text-slate-800">Platform permissions</p>
            <p className="mt-1 text-xs text-slate-600">
              Controls what Gurukull staff can do across all schools (SaaS console).
            </p>
          </div>

          <div className="space-y-3">
            {SUPER_ADMIN_PERMISSION_GROUPS.map((g) => {
              const groupSelected = g.perms.every((p) => d.permissions.includes(p));
              return (
                <div key={g.label} className="rounded-2xl border border-slate-900/10 bg-white p-3">
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900">{g.label}</p>
                      <p className="text-xs text-slate-600">
                        {g.perms.map(permLabel).join(" · ")}
                      </p>
                    </div>
                    <button
                      type="button"
                      className="rounded-xl border border-slate-900/10 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                      onClick={() =>
                        setD((x) => {
                          const hasAll = g.perms.every((p) => x.permissions.includes(p));
                          const next = hasAll
                            ? x.permissions.filter((p) => !g.perms.includes(p))
                            : [...x.permissions, ...g.perms];
                          return { ...x, permissions: Array.from(new Set(next)) };
                        })
                      }
                    >
                      {groupSelected ? "Remove group" : "Add group"}
                    </button>
                  </div>

                  <div className="mt-3 grid gap-2 sm:grid-cols-2">
                    {g.perms.map((p) => {
                      const on = d.permissions.includes(p);
                      return (
                        <button
                          key={p}
                          type="button"
                          className={`flex items-center justify-between gap-3 rounded-xl border px-3 py-2 text-left text-xs font-semibold ${
                            on
                              ? "border-cyan-500/30 bg-cyan-50 text-cyan-900"
                              : "border-slate-900/10 bg-white text-slate-700 hover:bg-slate-50"
                          }`}
                          onClick={() =>
                            setD((x) => {
                              const next = x.permissions.includes(p)
                                ? x.permissions.filter((q) => q !== p)
                                : [...x.permissions, p];
                              return { ...x, permissions: Array.from(new Set(next)) };
                            })
                          }
                        >
                          <span>{permLabel(p)}</span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] ${
                              on ? "bg-cyan-500/15" : "bg-slate-900/5"
                            }`}
                          >
                            {on ? "ON" : "OFF"}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </ModalShell>
  );
}

export function SuperAdminRolesWorkspace() {
  const [bump, setBump] = useState(0);
  const [q, setQ] = useState("");
  const [kind, setKind] = useState<BuiltInFilter>("ALL");
  const [edit, setEdit] = useState<SuperAdminRoleDefinition | null>(null);

  useEffect(() => {
    const fn = () => setBump((x) => x + 1);
    window.addEventListener(SUPER_ADMIN_ROLES_EVENT, fn);
    return () => window.removeEventListener(SUPER_ADMIN_ROLES_EVENT, fn);
  }, []);

  const all = useMemo(() => readSuperAdminRoles(), [bump]);
  const stats = useMemo(() => superAdminRolesSummary(), [bump]);

  const rows = useMemo(() => {
    const qq = q.trim().toLowerCase();
    return all.filter((r) => {
      if (kind === "SYSTEM" && !r.isSystem) return false;
      if (kind === "CUSTOM" && r.isSystem) return false;
      if (!qq) return true;
      return (
        r.name.toLowerCase().includes(qq) ||
        r.code.toLowerCase().includes(qq) ||
        r.description.toLowerCase().includes(qq)
      );
    });
  }, [all, kind, q]);

  return (
    <div className="space-y-6">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Platform roles"
          value={String(stats.total)}
          hint="SaaS operator roles"
          icon={<KeyRound className="h-5 w-5" />}
        />
        <StatCard
          label="System roles"
          value={String(stats.system)}
          hint="Built-in defaults"
          icon={<ShieldCheck className="h-5 w-5" />}
        />
        <StatCard
          label="Custom roles"
          value={String(stats.custom)}
          hint="Tenant-agnostic presets"
          icon={<Plus className="h-5 w-5" />}
        />
        <StatCard
          label="Avg permissions"
          value={String(stats.avgPerms)}
          hint="Per role (demo)"
          icon={<KeyRound className="h-5 w-5" />}
        />
      </div>

      <div className="rounded-2xl border border-slate-900/10 bg-white/70 p-4 shadow-sm">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-1 items-center gap-2 rounded-xl border border-slate-900/10 bg-white px-3 py-2">
            <Search className="h-4 w-4 text-slate-400" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search roles…"
              className="w-full bg-transparent text-sm outline-none"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <select
              value={kind}
              onChange={(e) => setKind(e.target.value as BuiltInFilter)}
              className="rounded-xl border border-slate-900/10 bg-white px-3 py-2 text-sm"
            >
              <option value="ALL">All roles</option>
              <option value="SYSTEM">System roles</option>
              <option value="CUSTOM">Custom roles</option>
            </select>
            <button
              type="button"
              onClick={() => setEdit(createSuperAdminRoleDraft())}
              className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-3 py-2 text-sm font-semibold text-white hover:bg-slate-800"
            >
              <Plus className="h-4 w-4" /> Create role
            </button>
          </div>
        </div>

        <div className="mt-4 overflow-hidden rounded-2xl border border-slate-900/10 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs text-slate-600">
              <tr>
                <th className="px-4 py-3 font-semibold">Role</th>
                <th className="px-4 py-3 font-semibold">Code</th>
                <th className="px-4 py-3 font-semibold">Type</th>
                <th className="px-4 py-3 font-semibold">Permissions</th>
                <th className="px-4 py-3 font-semibold" />
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="border-t border-slate-900/5">
                  <td className="px-4 py-3">
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-slate-900">{r.name}</p>
                      <p className="truncate text-xs text-slate-600">{r.description}</p>
                    </div>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-700">{r.code}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                        r.isSystem ? "bg-slate-900/5 text-slate-700" : "bg-cyan-500/12 text-cyan-900"
                      }`}
                    >
                      {r.isSystem ? "System" : "Custom"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-700">{r.permissions.length}</td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setEdit(r)}
                        className="rounded-lg border border-slate-900/10 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        Edit
                      </button>
                      {!r.isSystem ? (
                        <button
                          type="button"
                          onClick={() => {
                            if (!window.confirm(`Delete role “${r.name}”? This cannot be undone.`))
                              return;
                            deleteSuperAdminRole(r.id);
                          }}
                          className="rounded-lg border border-slate-900/10 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                          title="Delete role"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      ) : null}
                    </div>
                  </td>
                </tr>
              ))}
              {rows.length === 0 ? (
                <tr className="border-t border-slate-900/5">
                  <td colSpan={5} className="px-4 py-10 text-center text-sm text-slate-600">
                    No roles match your filters.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </div>

      {edit ? (
        <RoleEditor
          initial={edit}
          onClose={() => setEdit(null)}
          onSave={(next) => {
            upsertSuperAdminRole(next);
            setEdit(null);
          }}
        />
      ) : null}
    </div>
  );
}
