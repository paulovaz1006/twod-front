'use client';

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useMemo,
} from 'react';
import { apiService, LoginResponse, UserProfile } from './api';
import { toast } from 'sonner';

export type UserRole = 'admin' | 'manager' | 'user';

// Ajuste: definindo o tipo exato de `permissions`
type PermissionEntry = string[] | boolean | Record<string, unknown>;

export interface Permissions {
  [module: string]: PermissionEntry;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  profile: UserProfile | null;
  permissions: Permissions;
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<boolean>;
  loginGoogle: () => Promise<boolean>;
  loginWithTokenOnly: (token: string) => Promise<boolean>;
  loginWithGoogleCallback: (params: {
    token?: string | null;
    id: number;
    type?: string | null;
    profile?: string | null;
    email?: string | null;
  }) => Promise<boolean>;
  logout: () => void;
  isLoading: boolean;
  isAuthenticated: boolean;
  hasPermission: (module: string, action: string) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;

  const decodeJwtPayload = (token: string): Record<string, any> | null => {
    try {
      const payload = token.split('.')[1];
      if (!payload) return null;

      const normalized = payload.replace(/-/g, '+').replace(/_/g, '/');
      const padded = normalized.padEnd(normalized.length + ((4 - (normalized.length % 4)) % 4), '=');
      const decoded = atob(padded);
      return JSON.parse(decoded);
    } catch {
      return null;
    }
  };

  const doLogout = (showToast = false) => {
    setUser(null);
    localStorage.removeItem('user');
    localStorage.removeItem('access_token');
    localStorage.removeItem('permissions');
    apiService.clearToken();

    if (showToast) {
      toast.success('Logout realizado com sucesso');
    }
  };

  useEffect(() => {
    apiService.setUnauthorizedHandler(() => {
      doLogout(true);
    });

    return () => {
      apiService.setUnauthorizedHandler(null);
    };
  }, []);

  useEffect(() => {
    const initializeAuth = async () => {
      if (typeof window === 'undefined') return; // ✅ protege contra SSR

      try {
        const savedUser = localStorage.getItem('user');
        const token = localStorage.getItem('access_token');

        if (savedUser) {
          const userData = JSON.parse(savedUser);
          if (token) {
            apiService.setToken(token);
          }
          setUser(userData);
        }
      } catch (error) {
        console.error('Error initializing auth:', error);
        localStorage.removeItem('user');
        localStorage.removeItem('access_token');
        localStorage.removeItem('token');
        apiService.clearToken();
      } finally {
        setIsLoading(false);
      }
    };

    initializeAuth();
  }, []);

  const loginGoogle = async (): Promise<boolean> => {
    setIsLoading(true);

    try {
      if (!apiBaseUrl) {
        setIsLoading(false);
        return false;
      }

      window.location.assign(`${apiBaseUrl}/auth/google`);
      return true;
    } catch (error) {
      console.error('Login Google error:', error);
      setIsLoading(false);
      return false;
    }
  };

  const login = async (email: string, password: string): Promise<boolean> => {
    setIsLoading(true);

    try {
      // Faz login
      const loginResponse: LoginResponse = await apiService.login({
        login: email,
        password
      });

      // Busca perfil
      let getUserProfile: any;
      if (loginResponse?.type === 'investor') {
        getUserProfile = await apiService.getProfileInvestor();        
      } else {
        getUserProfile = await apiService.getUserProfile(loginResponse.id);   
      }

      const userProfile = getUserProfile[0]
      const permissions = userProfile?.permissions || {};

      const userData: User = {
        id: String(loginResponse.id),
        name: userProfile?.name || '',
        email,
        role: (loginResponse.profile as UserRole) || 'user',
        profile: userProfile,
        permissions,
      };

      setUser(userData);
      localStorage.setItem('user', JSON.stringify(userData));
      localStorage.setItem('permissions', JSON.stringify(permissions));
      setIsLoading(false);
      return true;
    } catch (error) {
      console.error('Login error:', error);
      setIsLoading(false);
      return false;
    }
  };

  const loginWithTokenOnly = async (token: string): Promise<boolean> => {
    setIsLoading(true);

    try {
      apiService.setToken(token);
      localStorage.setItem('access_token', token);

      const jwtPayload = decodeJwtPayload(token);
      const idFromToken = Number(
        jwtPayload?.id ?? jwtPayload?.userId ?? jwtPayload?.sub
      );
      const typeFromToken =
        jwtPayload?.type ?? jwtPayload?.user_type ?? jwtPayload?.role;
      const profileFromToken = jwtPayload?.profile ?? jwtPayload?.role;
      const emailFromToken = jwtPayload?.email ?? '';

      if (Number.isFinite(idFromToken)) {
        let profileResponse: any;
        if (typeFromToken === 'investor') {
          profileResponse = await apiService.getProfileInvestor();
        } else {
          profileResponse = await apiService.getUserProfile(idFromToken);
        }

        const userProfile = Array.isArray(profileResponse)
          ? profileResponse[0]
          : profileResponse;
        const permissions = userProfile?.permissions || { modules: { dashboard: true } };

        const userData: User = {
          id: String(idFromToken),
          name: userProfile?.name || 'Usuario',
          email: emailFromToken || userProfile?.email || '',
          role:
            (profileFromToken as UserRole) ||
            (userProfile?.profile?.name as UserRole) ||
            (userProfile?.profile as UserRole) ||
            'user',
          profile: userProfile,
          permissions,
        };

        setUser(userData);
        localStorage.setItem('user', JSON.stringify(userData));
        localStorage.setItem('permissions', JSON.stringify(permissions));
      } else {
        const savedUser = localStorage.getItem('user');
        if (savedUser) {
          const parsedUser = JSON.parse(savedUser) as User;
          setUser(parsedUser);
        } else {
          const fallbackPermissions = { modules: { dashboard: true } };
          const fallbackUser: User = {
            id: 'oauth-user',
            name: 'Usuario',
            email: emailFromToken,
            role: 'user',
            profile: null,
            permissions: fallbackPermissions,
          };

          setUser(fallbackUser);
          localStorage.setItem('user', JSON.stringify(fallbackUser));
          localStorage.setItem(
            'permissions',
            JSON.stringify(fallbackPermissions)
          );
        }
      }

      setIsLoading(false);
      return true;
    } catch (error) {
      console.error('Token-only login error:', error);
      apiService.clearToken();
      setIsLoading(false);
      return false;
    }
  };

  const loginWithGoogleCallback = async ({
    token,
    id,
    type,
    profile,
    email,
  }: {
    token?: string | null;
    id: number;
    type?: string | null;
    profile?: string | null;
    email?: string | null;
  }): Promise<boolean> => {
    setIsLoading(true);

    try {
      if (token) {
        apiService.setToken(token);
        localStorage.setItem('access_token', token);
      }

      let profileResponse: any;
      try {
        if (type === 'investor') {
          profileResponse = await apiService.getProfileInvestor();
        } else {
          profileResponse = await apiService.getUserProfile(id);
        }
      } catch {
        profileResponse = null;
      }

      const userProfile = Array.isArray(profileResponse)
        ? profileResponse[0]
        : profileResponse;

      const fallbackRole = (profile as UserRole) || (type as UserRole) || 'user';
      const fallbackPermissions = { modules: { dashboard: true } };
      const normalizedProfile =
        userProfile ||
        ({
          id,
          name: email ? email.split('@')[0] : 'Usuario',
          email: email || '',
          profile: { name: fallbackRole },
          permissions: fallbackPermissions,
        } as any);

      const permissions = normalizedProfile?.permissions || fallbackPermissions;
      const userData: User = {
        id: String(id),
        name: normalizedProfile?.name || (email ? email.split('@')[0] : 'Usuario'),
        email: email || normalizedProfile?.email || '',
        role:
          (profile as UserRole) ||
          (normalizedProfile?.profile?.name as UserRole) ||
          (normalizedProfile?.profile as UserRole) ||
          'user',
        profile: normalizedProfile,
        permissions,
      };

      setUser(userData);
      localStorage.setItem('user', JSON.stringify(userData));
      localStorage.setItem('permissions', JSON.stringify(permissions));
      setIsLoading(false);
      return true;
    } catch (error) {
      console.error('Google callback login error:', error);
      apiService.clearToken();
      setIsLoading(false);
      return false;
    }
  };

  const logout = () => {
    doLogout(false);
  };

  const isAuthenticated = useMemo(() => {
    return !!user;
  }, [user]);

  const canDoAction = (entry: PermissionEntry | undefined, action: string) => {
    if (!entry) return false;

    if (Array.isArray(entry)) {
      return entry.includes(action);
    }

    if (typeof entry === 'boolean') {
      return entry;
    }

    if (typeof entry === 'object') {
      if (typeof entry[action] === 'boolean') {
        return entry[action] as boolean;
      }

      const actions = entry.actions;
      if (Array.isArray(actions)) {
        return actions.includes(action);
      }

      const permissions = entry.permissions;
      if (Array.isArray(permissions)) {
        return permissions.includes(action);
      }

      return Object.keys(entry).length > 0;
    }

    return false;
  };

  const hasPermission = (module: string, action: string): boolean => {
    if (!user?.permissions) return false;
    const modulePermissions = user.permissions[module];
    return canDoAction(modulePermissions, action);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        loginWithTokenOnly,
        loginGoogle,
        loginWithGoogleCallback,
        logout,
        isLoading,
        isAuthenticated,
        hasPermission,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
