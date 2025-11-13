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

  const hasPermission = (module: string, action: string, profile: string): boolean => {
    if (typeof window === 'undefined') return false;

    const storedPermissions = JSON.parse(localStorage.getItem('permissions') || '{}');
    const storedUser = JSON.parse(localStorage.getItem('user') || '{}');
    const modules = storedPermissions.modules || {};

    const hasAction = modules[module]?.includes(action);
    const userProfileName = storedUser?.profile?.profile?.name;

    return hasAction && userProfileName === profile;
  };

  return useMemo(() => ({ permissions, hasPermission }), [permissions]);
}
