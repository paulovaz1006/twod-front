import { useMemo } from 'react';

export function usePermissions() {
  const permissions =
    typeof window !== 'undefined'
      ? JSON.parse(localStorage.getItem('permissions') || '{}')
      : {};

  const profileUser =
    typeof window !== 'undefined'
      ? JSON.parse(localStorage.getItem('user') || '{}')
      : {};

  const canDoAction = (entry: unknown, action: string): boolean => {
    if (!entry) return false;

    if (Array.isArray(entry)) {
      return entry.includes(action);
    }

    if (typeof entry === 'boolean') {
      return entry;
    }

    if (typeof entry === 'object') {
      const permissionObject = entry as Record<string, unknown>;

      if (typeof permissionObject[action] === 'boolean') {
        return permissionObject[action] as boolean;
      }

      if (Array.isArray(permissionObject.actions)) {
        return permissionObject.actions.includes(action);
      }

      if (Array.isArray(permissionObject.permissions)) {
        return permissionObject.permissions.includes(action);
      }

      return Object.keys(permissionObject).length > 0;
    }

    return false;
  };

  const hasPermission = (module: string, action: string, profile: string): boolean => {
    if (typeof window === 'undefined') return false;

    const storedPermissions = JSON.parse(localStorage.getItem('permissions') || '{}');
    const storedUser = JSON.parse(localStorage.getItem('user') || '{}');
    const modules = storedPermissions.modules || storedPermissions?.permissions?.modules || {};

    const modulePermission = modules[module];
    const hasAction = canDoAction(modulePermission, action);
    const userProfileName = storedUser?.profile?.profile?.name;

    return Boolean(hasAction) && userProfileName === profile;
  };

  return useMemo(() => ({ permissions, hasPermission }), [permissions]);
}
