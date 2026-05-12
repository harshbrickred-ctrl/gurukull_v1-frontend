import { demoParent, type DemoParentProfile } from "./parentPortal";

export const PARENT_PROFILE_STORAGE_KEY = "gurukull_parent_profile_v1";

/** Fields the parent may edit (school records). */
export type ParentProfileOverrides = Partial<
  Pick<DemoParentProfile, "fullName" | "email" | "phone" | "bloodGroup" | "address">
>;

export function readParentProfileOverrides(): ParentProfileOverrides {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(PARENT_PROFILE_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      return parsed as ParentProfileOverrides;
    }
    return {};
  } catch {
    return {};
  }
}

export function writeParentProfileOverrides(next: ParentProfileOverrides): void {
  if (typeof window === "undefined") return;
  const merged = { ...readParentProfileOverrides(), ...next };
  localStorage.setItem(PARENT_PROFILE_STORAGE_KEY, JSON.stringify(merged));
  window.dispatchEvent(new CustomEvent("gurukull-parent-profile"));
}

/** Merged profile for display; `children` always from seed data. */
export function getMergedParentProfile(): DemoParentProfile {
  return {
    ...demoParent,
    ...readParentProfileOverrides(),
    children: demoParent.children,
  };
}
