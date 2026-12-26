import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Session } from '@supabase/supabase-js';
import { initializeSupabase } from '../../lib/supabase';
import { useLanguage } from '../../context/LanguageContext';
import { AccountAuthPanel } from './AccountAuthPanel';

interface AuthenticationGateProps { children: ReactNode; }
interface AuthenticationGateContextValue {
  session: Session | null;
  ready: boolean;
  authDialogOpen: boolean;
  requestAuthentication: () => void;
  closeAuthentication: () => void;
}
const AuthenticationGateContext = createContext<AuthenticationGateContextValue | null>(null);

export function useAuthenticationGate() {
  const value = useContext(AuthenticationGateContext);
  if (!value) throw new Error('useAuthenticationGate must be used inside AuthenticationGate.');
  return value;
}

export function AuthenticationGate({ children }: AuthenticationGateProps) {
  const { language } = useLanguage();
  const isAr = language === 'ar';
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  const [authDialogOpen, setAuthDialogOpen] = useState(false);
  const [mfaRequired, setMfaRequired] = useState(false);
  const [factorId, setFactorId] = useState('');
  const [challengeId, setChallengeId] = useState('');
  const [code, setCode] = useState('');
  const [mfaBusy, setMfaBusy] = useState(false);
  const [mfaError, setMfaError] = useState('');

  const requestAuthentication = useCallback(() => setAuthDialogOpen(true), []);
  const closeAuthentication = useCallback(() => {
    setAuthDialogOpen(false);
    try { window.localStorage.removeItem('sociva_auth_return_to'); } catch { /* Storage may be unavailable. */ }
  }, []);

  useEffect(() => {
    let active = true;
    let unsubscribe: (() => void) | undefined;
    initializeSupabase().then(async (client) => {
      if (!active) return;
      if (!client) { setReady(true); return; }
      // The OAuth callback may emit SIGNED_IN while getSession() is resolving.
      // Never let an older session snapshot overwrite a newer auth event.
      let authEventVersion = 0;
      const { data: listener } = client.auth.onAuthStateChange((_event, nextSession) => {
        if (!active) return;
        authEventVersion += 1;
        setSession(nextSession);
        if (nextSession) setAuthDialogOpen(false);
        setMfaRequired(false);
        setFactorId('');
        setChallengeId('');
        setReady(true);
      });
      unsubscribe = () => listener.subscription.unsubscribe();
      try {
        const { data, error } = await client.auth.getSession();
        if (!active) return;
        if (!error && authEventVersion === 0) setSession(data.session);
      } finally {
        if (active) setReady(true);
      }
    }).catch(() => {
      if (active) setReady(true);
    });
    return () => { active = false; unsubscribe?.(); };
  }, []);

  useEffect(() => {
    if (!ready || !session) return;
    let active = true;
    const prepareMfaChallenge = async () => {
      const client = await initializeSupabase();
      if (!client) return;
      const { data: assurance, error: assuranceError } = await client.auth.mfa.getAuthenticatorAssuranceLevel();
      if (!active) return;
      if (assuranceError) { setMfaError(assuranceError.message); return; }
      if (assurance.nextLevel !== 'aal2' || assurance.currentLevel === 'aal2') { setMfaRequired(false); return; }
      const { data: factors, error: factorsError } = await client.auth.mfa.listFactors();
      if (!active) return;
      if (factorsError) { setMfaError(factorsError.message); return; }
      const verifiedFactor = (factors?.totp ?? []).find((factor) => factor.status === 'verified');
      if (!verifiedFactor) return;
      const { data: challenge, error: challengeError } = await client.auth.mfa.challenge({ factorId: verifiedFactor.id });
      if (!active) return;
      if (challengeError) { setMfaError(challengeError.message); setMfaRequired(true); return; }
      setFactorId(verifiedFactor.id);
      setChallengeId(challenge.id);
      setMfaRequired(true);
    };
    void prepareMfaChallenge();
    return () => { active = false; };
  }, [ready, session?.user.id]);

  const verifyMfa = async () => {
    if (!/^\d{6}$/.test(code)) {
      setMfaError(isAr ? 'أدخلي رمزاً صحيحاً من 6 أرقام.' : 'Enter a valid 6-digit code.');
      return;
    }
    setMfaBusy(true);
    setMfaError('');
    try {
      const client = await initializeSupabase();
      if (!client) throw new Error(isAr ? 'تعذّر الاتصال بالحساب.' : 'Could not connect to your account.');
      const { error } = await client.auth.mfa.verify({ factorId, challengeId, code });
      if (error) throw error;
      const { data: assurance } = await client.auth.mfa.getAuthenticatorAssuranceLevel();
      if (assurance?.currentLevel !== 'aal2') throw new Error(isAr ? 'لم يكتمل التحقق. يرجى إعادة المحاولة.' : 'Verification was not completed. Try again.');
      setMfaRequired(false);
      setCode('');
    } catch (cause) {
      setMfaError(cause instanceof Error ? cause.message : (isAr ? 'تعذّر التحقق من الرمز.' : 'Could not verify the code.'));
    } finally { setMfaBusy(false); }
  };

  const contextValue = useMemo(() => ({
    session, ready, authDialogOpen, requestAuthentication, closeAuthentication,
  }), [session, ready, authDialogOpen, requestAuthentication, closeAuthentication]);

  if (!ready) {
    return <main className="flex min-h-screen items-center justify-center bg-[#F4F7FA] px-4"><p className="text-sm font-medium text-[#496477]">{isAr ? 'جارٍ تجهيز SOCIVA...' : 'Preparing SOCIVA...'}</p></main>;
  }

  return (
    <AuthenticationGateContext.Provider value={contextValue}>
      {mfaRequired ? (
        <main className="flex min-h-screen items-center justify-center bg-[#F4F7FA] px-4 py-10">
          <section className="w-full max-w-md rounded-2xl border border-[#DCE4EC] bg-white p-6 shadow-sm">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#EAF4F8] text-[#168BC5]">2FA</div>
            <h1 className="text-xl font-bold text-[#10243A]">{isAr ? 'تحقّقي من هويتك' : 'Verify it’s you'}</h1>
            <p className="mt-2 text-sm leading-6 text-[#607286]">{isAr ? 'أدخلي الرمز المكوّن من 6 أرقام من تطبيق المصادقة للمتابعة إلى SOCIVA.' : 'Enter the 6-digit code from your authenticator app to continue to SOCIVA.'}</p>
            <label className="mt-5 block text-sm font-semibold text-[#40566A]">{isAr ? 'رمز المصادقة' : 'Authenticator code'}
              <input className="mt-1 w-full rounded-xl border border-[#CBD6E2] bg-white px-3 py-3 text-center text-lg tracking-[0.35em] text-[#172B3A] outline-none focus:border-[#168BC5] focus:ring-2 focus:ring-[#168BC5]/15" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code} onChange={(event) => setCode(event.target.value.replace(/\D/g, '').slice(0, 6))} />
            </label>
            {mfaError && <p role="alert" className="mt-3 rounded-lg bg-[#FFF4F2] p-3 text-xs text-[#A04444]">{mfaError}</p>}
            <button type="button" disabled={mfaBusy || code.length !== 6} onClick={() => void verifyMfa()} className="mt-4 w-full rounded-xl bg-[#10243A] px-4 py-3 text-sm font-bold text-white disabled:opacity-50">{mfaBusy ? (isAr ? 'جارٍ التحقق...' : 'Verifying...') : (isAr ? 'تأكيد الرمز' : 'Verify code')}</button>
          </section>
        </main>
      ) : (
        <>
          {children}
          {authDialogOpen && !session && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-[#071525]/65 px-4 py-8 backdrop-blur-sm" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) closeAuthentication(); }}>
              <section role="dialog" aria-modal="true" aria-labelledby="sociva-auth-dialog-title" className="relative my-auto w-full max-w-2xl">
                <button type="button" onClick={closeAuthentication} aria-label={isAr ? 'إغلاق نافذة تسجيل الدخول' : 'Close sign-in dialog'} className="absolute end-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-[#DCE4EC] bg-white text-xl text-[#52677A] shadow-sm hover:bg-[#F4F7FA]">×</button>
                <div id="sociva-auth-dialog-title" className="sr-only">{isAr ? 'تسجيل الدخول إلى SOCIVA' : 'Sign in to SOCIVA'}</div>
                <AccountAuthPanel />
              </section>
            </div>
          )}
        </>
      )}
    </AuthenticationGateContext.Provider>
  );
}
