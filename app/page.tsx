'use client';

import { useAuth } from '@/lib/auth-context';
import LoginForm from '@/components/auth/login-form';
import DashboardLayout from '@/components/layout/dashboard-layout';
import UserProfile from '@/components/dashboard/user-profile';
import { Loader2 } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { toast } from 'sonner';

export default function Home() {
  const { user, isLoading, loginWithGoogleCallback, loginWithTokenOnly } =
    useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const hasHandledOAuthRef = useRef(false);

  useEffect(() => {
    if (isLoading || user || hasHandledOAuthRef.current) return;

    const token =
      searchParams.get('access_token') || searchParams.get('token') || null;
    const idValue = searchParams.get('id') || searchParams.get('user_id');
    const id = idValue ? Number(idValue) : NaN;

    const finalizeLogin = async () => {
      hasHandledOAuthRef.current = true;

      const success = await loginWithGoogleCallback({
        token,
        id,
        type: searchParams.get('type'),
        profile: searchParams.get('profile'),
        email: searchParams.get('email'),
      });

      if (!success) {
        toast.error('Falha no login com Google');
      }

      router.replace('/');
    };

    if (Number.isFinite(id)) {
      void finalizeLogin();
      return;
    }

    if (token) {
      hasHandledOAuthRef.current = true;
      void (async () => {
        const success = await loginWithTokenOnly(token);
        if (!success) {
          toast.error('Falha ao processar token de login');
        }
        router.replace('/');
      })();
      return;
    }

    if (!window.location.hash) return;

    const hashParams = new URLSearchParams(window.location.hash.slice(1));
    const hashToken =
      hashParams.get('access_token') || hashParams.get('token') || null;
    const hashIdValue = hashParams.get('id') || hashParams.get('user_id');
    const hashId = hashIdValue ? Number(hashIdValue) : NaN;

    if (Number.isFinite(hashId)) {
      void (async () => {
        hasHandledOAuthRef.current = true;
        const success = await loginWithGoogleCallback({
          token: hashToken,
          id: hashId,
          type: hashParams.get('type'),
          profile: hashParams.get('profile'),
          email: hashParams.get('email'),
        });

        if (!success) {
          toast.error('Falha no login com Google');
        }

        window.history.replaceState(null, '', '/');
        router.replace('/');
      })();
      return;
    }

    if (hashToken) {
      hasHandledOAuthRef.current = true;
      void (async () => {
        const success = await loginWithTokenOnly(hashToken);
        if (!success) {
          toast.error('Falha ao processar token de login');
        }
        window.history.replaceState(null, '', '/');
        router.replace('/');
      })();
    }
  }, [
    isLoading,
    user,
    searchParams,
    loginWithGoogleCallback,
    loginWithTokenOnly,
    router,
  ]);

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
