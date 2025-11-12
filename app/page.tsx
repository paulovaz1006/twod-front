'use client';

import { useAuth } from '@/lib/auth-context';
import LoginForm from '@/components/auth/login-form';
import DashboardLayout from '@/components/layout/dashboard-layout';
import UserProfile from '@/components/dashboard/user-profile';
import { Loader2 } from 'lucide-react';

export default function Home() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    );
  }

  if (!user) {
    return <LoginForm />;
  }

  return <DashboardLayout />;
  // return <UserProfile />
}
