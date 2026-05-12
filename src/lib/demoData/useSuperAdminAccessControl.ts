"use client";

import { useEffect, useMemo, useState } from "react";
import {
  SUPER_ADMIN_ROLES_EVENT,
  readSuperAdminRoles,
  type SuperAdminPermission,
  type SuperAdminRoleDefinition,
} from "./superAdminRolesStore";
import {
  SUPER_ADMIN_CURRENT_ROLE_EVENT,
  resolveCurrentSuperAdminRole,
  writeCurrentSuperAdminRoleId,
} from "./superAdminAccessControl";

export function useSuperAdminAccessControl(): {
  roles: SuperAdminRoleDefinition[];
  currentRole: SuperAdminRoleDefinition | null;
  permissions: Set<SuperAdminPermission>;
  setCurrentRoleId: (id: string) => void;
} {
  const [bump, setBump] = useState(0);

  useEffect(() => {
    const fn = () => setBump((x) => x + 1);
    window.addEventListener(SUPER_ADMIN_ROLES_EVENT, fn);
    window.addEventListener(SUPER_ADMIN_CURRENT_ROLE_EVENT, fn);
    return () => {
      window.removeEventListener(SUPER_ADMIN_ROLES_EVENT, fn);
      window.removeEventListener(SUPER_ADMIN_CURRENT_ROLE_EVENT, fn);
    };
  }, []);

  const roles = useMemo(() => readSuperAdminRoles(), [bump]);
  const currentRole = useMemo(() => resolveCurrentSuperAdminRole(), [bump, roles.length]);
  const permissions = useMemo(
    () => new Set<SuperAdminPermission>(currentRole?.permissions ?? []),
    [currentRole],
  );

  return {
    roles,
    currentRole,
    permissions,
    setCurrentRoleId: (id: string) => writeCurrentSuperAdminRoleId(id),
  };
}
