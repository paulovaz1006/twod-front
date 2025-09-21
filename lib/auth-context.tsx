'use client';

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useMemo,
} from 'react';
import { apiService, LoginResponse, UserProfile } from './api';

export type UserRole = 'admin' | 'gestor' | 'user';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  profile: UserProfile | null;
  permissions: string[];
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  isLoading: boolean;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Helper function to get permissions based on role
const getPermissionsByRole = (role: string): string[] => {
  switch (role) {
    case 'admin':
      return [
        'view_all',
        'edit_all',
        'manage_users',
        'export_reports',
        'view_costs',
      ];
    case 'gestor':
      return ['view_all', 'export_reports', 'view_costs'];
    case 'user':
      return ['view_assigned'];
    default:
      return ['view_assigned'];
  }
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check if user is logged in from localStorage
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
        // Clear invalid data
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
      // Call login API with default profile
      const loginResponse: LoginResponse = await apiService.login({
        login: email,
        password,
        profile: 'user', // Default profile for API call
      });

      // Get user profile
      const userProfiles = await apiService.getUserProfile(loginResponse.id);
      const userProfile = userProfiles[0] || null;

      // Use profile from API response or default to 'user'
      const userRole = (loginResponse.profile as UserRole) || 'user';

      // Create user object
      const userData: User = {
        id: String(loginResponse.id),
        name: userProfile?.name || '',
        email: email,
        role: userRole,
        profile: userProfile,
        permissions: getPermissionsByRole(userRole),
      };

      setUser(userData);
      localStorage.setItem('user', JSON.stringify(userData));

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
    apiService.clearToken();
  };

  const isAuthenticated = useMemo(() => {
    return !!user && apiService.isAuthenticated();
  }, [user]);

  return (
    <AuthContext.Provider
      value={{ user, login, logout, isLoading, isAuthenticated }}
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
