import { useEffect, useState, type ReactNode } from 'react';
import type { Session } from '@supabase/supabase-js';
import { initializeSupabase } from '../../lib/supabase';
import { useLanguage } from '../../context/LanguageContext';
import { AccountAuthPanel } from './AccountAuthPanel';

interface AuthenticationGateProps {
  children: ReactNode;
}

export function AuthenticationGate({ children }: AuthenticationGateProps) {
  const { language } = useLanguage();
  const isAr = language === 'ar';
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    let unsubscribe: (() => void) | undefined;

    initializeSupabase().then(async (client) => {
      if (!active) return;
      if (!client) {
        setReady(true);
        return;
      }

      const { data: listener } = client.auth.onAuthStateChange((_event, nextSession) => {
        if (active) {
          setSession(nextSession);
          setReady(true);
        }
      });
      unsubscribe = () => listener.subscription.unsubscribe();

      const { data, error } = await client.auth.getSession();
      if (!active) return;
      if (!error) setSession(data.session);
      setReady(true);
    });

    return () => {
      active = false;
      unsubscribe?.();
    };
  }, []);

  if (!ready) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F4F7FA] px-4">
        <p className="text-sm font-medium text-[#496477]">
          {isAr ? 'جارٍ التحقق من جلسة الدخول...' : 'Checking your sign-in session...'}
        </p>
      </main>
    );
  }

  if (!session) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F4F7FA] px-4 py-10">
        <div className="w-full max-w-2xl">
          <AccountAuthPanel />
        </div>
      </main>
    );
  }

  return <>{children}</>;
}
