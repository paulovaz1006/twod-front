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
    return permissions[module]?.includes(action) && profileUser.profile.profile.name === profile;
  };

  return useMemo(() => ({ permissions, hasPermission }), [permissions]);
}
