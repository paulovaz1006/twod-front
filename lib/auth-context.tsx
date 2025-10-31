'use client';

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useMemo,
} from 'react';
import { apiService, LoginResponse, UserProfile } from './api';

export type UserRole = 'admin' | 'manager' | 'user';

// Ajuste: definindo o tipo exato de `permissions`
export interface Permissions {
  [module: string]: string[];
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
  logout: () => void;
  isLoading: boolean;
  isAuthenticated: boolean;
  hasPermission: (module: string, action: string) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const initializeAuth = async () => {
      try {
        const savedUser = localStorage.getItem('user');
        const token = localStorage.getItem('access_token');

        if (savedUser && token) {
          const userData = JSON.parse(savedUser);
          apiService.setToken(token);
          setUser(userData);
        }
      } catch (error) {
        console.error('Error initializing auth:', error);
        localStorage.removeItem('user');
        localStorage.removeItem('access_token');
        apiService.clearToken();
      } finally {
        setIsLoading(false);
      }
    };

    initializeAuth();
  }, []);

  const login = async (email: string, password: string): Promise<boolean> => {
    setIsLoading(true);

    try {
      // Faz login
      const loginResponse: LoginResponse = await apiService.login({
        login: email,
        password,
        profile: 'user',
      });

      // Busca perfil
      const userProfile = await apiService.getUserProfile(loginResponse.id);

      // Extrai permissões do backend — garantindo tipo seguro
      let permissions: Permissions = {};

      if (userProfile && typeof userProfile.permissions === 'object') {
        // Caso o backend envie algo como { modules: { users: ["read", "write"] } }
        if ('modules' in userProfile.permissions) {
          permissions = (userProfile.permissions as any).modules ?? {};
        } else {
          // Caso já venha direto { users: ["read", "write"] }
          permissions = userProfile.permissions as Permissions;
        }
      }

      // Cria usuário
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

  const logout = () => {
    setUser(null);
    localStorage.removeItem('user');
    localStorage.removeItem('access_token');
    localStorage.removeItem('permissions');
    apiService.clearToken();
  };

  const isAuthenticated = useMemo(() => {
    return !!user && apiService.isAuthenticated();
  }, [user]);

  const hasPermission = (module: string, action: string): boolean => {
    if (!user?.permissions) return false;
    const modulePermissions = user.permissions[module];
    return modulePermissions ? modulePermissions.includes(action) : false;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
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
