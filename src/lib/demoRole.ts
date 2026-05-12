/**
 * Optional demo helpers for local portal testing (invite-only prod still uses real auth).
 */
export const DEMO_ROLE_KEY = "erp_demo_role";

export type DemoRole = "parent" | "student" | "teacher" | "admin" | null;

export function setDemoRole(role: DemoRole) {
  if (typeof window === "undefined") return;
  if (!role) {
    window.localStorage.removeItem(DEMO_ROLE_KEY);
    return;
  }
  window.localStorage.setItem(DEMO_ROLE_KEY, role);
}

export function getDemoRole(): DemoRole {
  if (typeof window === "undefined") return null;
  const v = window.localStorage.getItem(DEMO_ROLE_KEY);
  if (v === "parent" || v === "student" || v === "teacher" || v === "admin")
    return v;
  return null;
}
