'use client';

import { useAuth } from '@/lib/auth-context';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Loader2 } from 'lucide-react';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredPermissions?: string[];
}

export default function ProtectedRoute({
  children,
  requiredPermissions = [],
}: ProtectedRouteProps) {
  const { user, isLoading, isAuthenticated } = useAuth();
  const router = useRouter();

  const hasRequiredPermission = (permission: string) => {
    const permissions = user?.permissions as unknown;

    if (!permissions) {
      return false;
    }

    if (Array.isArray(permissions)) {
      return permissions.includes(permission);
    }

    if (typeof permissions !== 'object') {
      return false;
    }

    const permissionsObject = permissions as Record<string, unknown>;
    let modules: Record<string, boolean | unknown> = {};
    if (
      typeof permissionsObject === 'object' &&
      permissionsObject !== null &&
      'modules' in permissionsObject &&
      typeof (permissionsObject as any).modules === 'object'
    ) {
      modules = (permissionsObject as any).modules as Record<string, boolean | unknown>;
    } else if (
      typeof permissionsObject === 'object' &&
      permissionsObject !== null &&
      'permissions' in permissionsObject &&
      typeof (permissionsObject as any).permissions === 'object' &&
      'modules' in (permissionsObject as any).permissions &&
      typeof (permissionsObject as any).permissions.modules === 'object'
    ) {
      modules = (permissionsObject as any).permissions.modules as Record<string, boolean | unknown>;
    } else if (typeof permissionsObject === 'object') {
      modules = permissionsObject as Record<string, boolean | unknown>;
    }

    if (typeof modules[permission] === 'boolean') {
      return modules[permission] as boolean;
    }

    return Object.prototype.hasOwnProperty.call(modules, permission);
  };

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/');
    }
  }, [isLoading, isAuthenticated, router]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return null;
  }

  // ✅ Verificação de permissão com tipagem segura
  if (requiredPermissions.length > 0) {
    const hasPermission = requiredPermissions.some((permission) =>
      hasRequiredPermission(permission)
    );

    if (!hasPermission) {
      return (
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-red-600 mb-2">
              Acesso Negado
            </h1>
            <p className="text-muted-foreground">
              Você não tem permissão para acessar esta página.
            </p>
          </div>
        </div>
      );
    }
  }

  return <>{children}</>;
}
