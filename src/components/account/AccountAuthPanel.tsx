import { FormEvent, useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { initializeSupabase } from '../../lib/supabase';
import { useLanguage } from '../../context/LanguageContext';

type AuthMode = 'signin' | 'signup';

// Client-side syntax check only; Supabase email confirmation is still required
// to prove that the person controls the mailbox.
const EMAIL_LOCAL_PART = /^[A-Z0-9!#$%&'*+/=?^`_{|}~-]+(?:\.[A-Z0-9!#$%&'*+/=?^`_{|}~-]+)*$/i;
const EMAIL_DOMAIN_LABEL = /^[A-Z0-9](?:[A-Z0-9-]{0,61}[A-Z0-9])?$/i;

function isValidEmailFormat(value: string): boolean {
  const normalized = value.trim();
  if (normalized.length > 254) return false;

  const parts = normalized.split('@');
  if (parts.length !== 2) return false;

  const [localPart, domain] = parts;
  if (!localPart || localPart.length > 64 || !domain || domain.length > 253) return false;
  if (!EMAIL_LOCAL_PART.test(localPart)) return false;

  const labels = domain.split('.');
  if (labels.length < 2 || labels.some((label) => !EMAIL_DOMAIN_LABEL.test(label))) return false;

  const topLevelDomain = labels[labels.length - 1].toLowerCase();
  // Reject common misspellings of .com and other invalid endings before
  // sending any sign-up, sign-in, or recovery request to Supabase.
  const commonlyMistypedEndings = new Set(['con', 'jon', 'cmo', 'comm', 'ocm']);
  return /^[A-Z]{2,}$/i.test(topLevelDomain) && !commonlyMistypedEndings.has(topLevelDomain);
}

export function AccountAuthPanel() {
  const { language } = useLanguage();
  const isAr = language === 'ar';
  const [mode, setMode] = useState<AuthMode>('signin');
  const [session, setSession] = useState<Session | null>(null);
  const [client, setClient] = useState<Awaited<ReturnType<typeof initializeSupabase>>>(null);
  const [configLoaded, setConfigLoaded] = useState(false);
  const [displayName, setDisplayName] = useState('');
  const [role, setRole] = useState<'employee' | 'retiree' | 'voluntary_subscriber'>('employee');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [forgotPassword, setForgotPassword] = useState(false);
  const [recoveryMode, setRecoveryMode] = useState(false);
  const [recoveryOtpMode, setRecoveryOtpMode] = useState(false);
  const [recoveryToken, setRecoveryToken] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    let unsubscribe: (() => void) | undefined;

    // Supabase recovery links return to the app with type=recovery in the URL hash.
    // Capture it before Supabase consumes/clears the hash during session detection.
    const recoveryHashParams = new URLSearchParams(window.location.hash.slice(1));
    const recoverySearchParams = new URLSearchParams(window.location.search);
    const oauthError = recoverySearchParams.get('error_description') || recoverySearchParams.get('error')
      || new URLSearchParams(window.location.hash.replace(/^#/, '')).get('error_description');
    if (oauthError) setError(oauthError);
    const isRecoveryRedirect = (() => {
      try { return window.localStorage.getItem('sociva_password_recovery_pending') === '1'; }
      catch { return false; }
    })()
      || recoverySearchParams.get('sociva_recovery') === '1'
      || recoveryHashParams.get('type') === 'recovery'
      || recoverySearchParams.get('type') === 'recovery';

    initializeSupabase().then((configuredClient) => {
      if (!active) return;
      setClient(configuredClient);
      setConfigLoaded(true);
      if (!configuredClient) return;

      // The panel shares the OAuth callback with AuthenticationGate. Guard its
      // session snapshot too, so a late getSession() cannot replace SIGNED_IN.
      let authEventVersion = 0;
      const syncUserProfile = (user: NonNullable<Session>['user']) => {
        const metadataRole = user.user_metadata?.user_role;
        const validMetadataRole = metadataRole === 'employee' || metadataRole === 'retiree' || metadataRole === 'voluntary_subscriber';
        const metadataName = user.user_metadata?.display_name || user.user_metadata?.full_name || user.user_metadata?.name;
        void configuredClient.from('profiles').upsert({
          id: user.id,
          ...(metadataName ? { display_name: metadataName } : {}),
          ...(validMetadataRole ? { user_role: metadataRole } : {}),
          updated_at: new Date().toISOString(),
        }, { onConflict: 'id' }).then(({ error: profileError }) => {
          if (active && profileError) {
            setError(isAr ? 'تم تسجيل الدخول، لكن تعذّر تحديث ملف الحساب.' : 'Signed in, but the account profile could not be updated.');
          }
        });
      };
      const { data: listener } = configuredClient.auth.onAuthStateChange((event, nextSession) => {
        if (!active) return;
        authEventVersion += 1;
        setSession(nextSession);
        if (nextSession?.user) {
          try { window.localStorage.removeItem('sociva_google_auth_pending'); } catch { /* Storage may be unavailable. */ }
          if (event === 'SIGNED_IN' || event === 'INITIAL_SESSION' || event === 'TOKEN_REFRESHED') {
            syncUserProfile(nextSession.user);
          }
        }
        if (event === 'PASSWORD_RECOVERY') {
          setRecoveryMode(true);
          try { window.localStorage.removeItem('sociva_password_recovery_pending'); } catch { /* Storage may be unavailable. */ }
        }
      });
      unsubscribe = () => listener.subscription.unsubscribe();

      configuredClient.auth.getSession().then(({ data, error: sessionError }) => {
        if (!active || authEventVersion > 0 || sessionError) return;
        setSession(data.session);
        if (data.session?.user) {
          try { window.localStorage.removeItem('sociva_google_auth_pending'); } catch { /* Storage may be unavailable. */ }
          syncUserProfile(data.session.user);
        }
        if (isRecoveryRedirect && data.session) {
          setRecoveryMode(true);
          try { window.localStorage.removeItem('sociva_password_recovery_pending'); } catch { /* Storage may be unavailable. */ }
        }
      }).catch(() => {
        if (active) setError(isAr ? 'تعذّر استعادة جلسة الحساب. يرجى تحديث الصفحة مرة واحدة.' : 'Could not restore the account session. Please refresh once.');
      });
    });

    return () => {
      active = false;
      unsubscribe?.();
    };
  }, []);

  const saveProfile = async (
    userId: string,
    name?: string | null,
    userRole?: string | null,
    fallbackRole?: 'employee' | 'retiree' | 'voluntary_subscriber'
  ) => {
    if (!client) return;
    const validRole = userRole === 'employee' || userRole === 'retiree' || userRole === 'voluntary_subscriber'
      ? userRole : fallbackRole;
    const profileName = name?.trim() || displayName.trim();
    const { error: profileError } = await client.from('profiles').upsert({
      id: userId,
      ...(profileName ? { display_name: profileName } : {}),
      ...(validRole ? { user_role: validRole } : {}),
      updated_at: new Date().toISOString(),
    }, { onConflict: 'id' });
    if (profileError) throw profileError;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setMessage('');
    if (!client) return;
    const normalizedEmail = email.trim();
    if (!isValidEmailFormat(normalizedEmail)) {
      setError(isAr
        ? 'يرجى إدخال بريد إلكتروني صحيح، مثل name@example.com. تحققي من كتابة نطاق البريد بشكل صحيح.'
        : 'Enter a valid email address, such as name@example.com. Check that the email domain is spelled correctly.');
      return;
    }
    if (forgotPassword) {
      setBusy(true);
      try {
        const recoveryRedirect = new URL(window.location.origin);
        // Mark only password-reset callbacks explicitly. A generic PKCE ?code=
        // is also used by Google OAuth and must never trigger recovery mode.
        recoveryRedirect.searchParams.set('sociva_recovery', '1');
        const { error: resetError } = await client.auth.resetPasswordForEmail(normalizedEmail, {
          redirectTo: recoveryRedirect.toString(),
        });
        if (resetError) throw resetError;
        setRecoveryToken('');
        setNewPassword('');
        setRecoveryMode(false);
        setRecoveryOtpMode(false);
        setForgotPassword(false);
        setMessage(isAr
          ? 'أرسلنا رابط استعادة إلى بريدك الإلكتروني. يرجى فتح أحدث رسالة والنقر على الرابط مرة واحدة، ثم تعيين كلمة المرور الجديدة هنا.'
          : 'A password reset link has been sent. Open the newest email and click its link once, then set your new password here.');
      } catch (err) {
        setError(err instanceof Error ? err.message : (isAr ? 'تعذّر إرسال رابط الاستعادة.' : 'Could not send the reset link.'));
      } finally {
        setBusy(false);
      }
      return;
    }
    if (recoveryOtpMode) {
      if (!recoveryToken.trim()) {
        setError(isAr ? 'أدخلي رمز الاستعادة المرسل إلى بريدك.' : 'Enter the recovery code sent to your email.');
        return;
      }
      if (newPassword.length < 8) {
        setError(isAr ? 'كلمة المرور الجديدة يجب أن تتكون من 8 أحرف على الأقل.' : 'New password must be at least 8 characters.');
        return;
      }
      setBusy(true);
      try {
        const { error: verifyError } = await client.auth.verifyOtp({
          email: normalizedEmail,
          token: recoveryToken.trim(),
          type: 'recovery',
        });
        if (verifyError) throw verifyError;
        const { error: updateError } = await client.auth.updateUser({ password: newPassword });
        if (updateError) throw updateError;
        setRecoveryOtpMode(false);
        setRecoveryToken('');
        setNewPassword('');
        setPassword('');
        setMessage(isAr ? 'تم تغيير كلمة المرور بنجاح.' : 'Your password has been updated successfully.');
      } catch (err) {
        setError(err instanceof Error ? err.message : (isAr ? 'تعذّر التحقق من الرمز أو تحديث كلمة المرور.' : 'Could not verify the code or update the password.'));
      } finally {
        setBusy(false);
      }
      return;
    }
    if (recoveryMode) {
      if (newPassword.length < 8) {
        setError(isAr ? 'كلمة المرور الجديدة يجب أن تتكون من 8 أحرف على الأقل.' : 'New password must be at least 8 characters.');
        return;
      }
      setBusy(true);
      try {
        const { error: updateError } = await client.auth.updateUser({ password: newPassword });
        if (updateError) throw updateError;
        setRecoveryMode(false);
        setNewPassword('');
        setPassword('');
        setMessage(isAr ? 'تم تغيير كلمة المرور بنجاح.' : 'Your password has been updated successfully.');
      } catch (err) {
        setError(err instanceof Error ? err.message : (isAr ? 'تعذّر تحديث كلمة المرور.' : 'Could not update the password.'));
      } finally {
        setBusy(false);
      }
      return;
    }
    if (password.length < 8) {
      setError(isAr ? 'كلمة المرور يجب أن تتكون من 8 أحرف على الأقل.' : 'Password must be at least 8 characters.');
      return;
    }
    setBusy(true);
    try {
      if (mode === 'signup') {
        const { data, error: authError } = await client.auth.signUp({
          email: normalizedEmail,
          password,
          options: {
            data: { display_name: displayName.trim(), user_role: role },
            emailRedirectTo: window.location.origin,
          },
        });
        if (authError) throw authError;
        if (!data.user?.id) {
          throw new Error(isAr ? 'لم نتلقَّ تأكيداً من خدمة التسجيل. يرجى المحاولة مرة أخرى.' : 'The sign-up service did not confirm the request. Please try again.');
        }
        // Supabase can return an empty identities array for an address that is
        // already registered. Keep the response neutral to avoid account enumeration.
        if (data.user.identities?.length === 0) {
          setMessage(isAr
            ? 'إذا كان هذا البريد مرتبطاً بحساب، فحاولي تسجيل الدخول أو استعادة كلمة المرور. لم نؤكد إنشاء حساب جديد.'
            : 'If this email is already associated with an account, try signing in or resetting the password. We could not confirm a new account was created.');
        } else {
          if (data.session) await saveProfile(data.user.id, displayName.trim(), role, role);
          setMessage(data.session
            ? (isAr ? 'تم إنشاء الحساب وتسجيل الدخول بنجاح.' : 'Your account was created and you are signed in.')
            : (isAr
              ? 'تم استلام طلب التسجيل. يجب تأكيد البريد الإلكتروني قبل تسجيل الدخول. إذا لم تصلك رسالة التأكيد، فتحققي من البريد غير المرغوب فيه أو أعيدي المحاولة لاحقاً.'
              : 'Your sign-up request was received. You must confirm the email address before signing in. If the confirmation email does not arrive, check spam or try again later.'));
        }
      } else {
        const { data, error: authError } = await client.auth.signInWithPassword({
          email: normalizedEmail, password,
        });
        if (authError) throw authError;
        if (data.user) await saveProfile(data.user.id, data.user.user_metadata?.display_name, data.user.user_metadata?.user_role);
        setMessage(isAr ? 'تم تسجيل الدخول بنجاح.' : 'You are signed in.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : (isAr ? 'تعذّر إكمال العملية.' : 'Could not complete the request.'));
    } finally {
      setBusy(false);
    }
  };

  const handleGoogle = async () => {
    if (!client) return;
    setBusy(true);
    setError('');
    setMessage('');
    try {
      try { window.localStorage.setItem('sociva_google_auth_pending', '1'); } catch { /* Storage may be unavailable. */ }
      const redirectTo = new URL('/', window.location.origin).toString();
      const { error: authError } = await client.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo,
          queryParams: { prompt: 'select_account' },
        },
      });
      if (authError) throw authError;
    } catch (err) {
      try { window.localStorage.removeItem('sociva_google_auth_pending'); } catch { /* Storage may be unavailable. */ }
      setError(err instanceof Error ? err.message : (isAr ? 'تعذّر بدء تسجيل الدخول باستخدام Google.' : 'Could not start Google sign-in.'));
      setBusy(false);
    }
  };

  const handleSignOut = async () => {
    if (!client) return;
    setBusy(true);
    const { error: authError } = await client.auth.signOut();
    setBusy(false);
    if (authError) setError(authError.message);
    else setMessage(isAr ? 'تم تسجيل الخروج.' : 'You have signed out.');
  };

  const fieldClass = 'mt-1 w-full rounded-xl border border-[#CBD6E2] bg-white px-3 py-2.5 text-sm text-[#172B3A] outline-none focus:border-[#168BC5] focus:ring-2 focus:ring-[#168BC5]/15';

  return (
    <section className="mb-8 rounded-2xl border border-[#DCE4EC] bg-white p-5 shadow-sm sm:p-7" aria-labelledby="account-auth-title">
      <div className="max-w-2xl">
        <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#168BC5]">SOCIVA · Secure account</p>
        <h2 id="account-auth-title" className="mt-2 text-xl font-bold text-[#10243A]">
          {isAr ? 'حسابك في SOCIVA' : 'Your SOCIVA account'}
        </h2>
        {!configLoaded ? (
          <p className="mt-3 text-sm text-[#718296]">{isAr ? 'جارٍ تجهيز الاتصال...' : 'Loading secure connection...'}</p>
        ) : !client ? (
          <p className="mt-3 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
            {isAr
              ? 'إعداد الاتصال لم يكتمل بعد. أضيفي VITE_SUPABASE_URL وVITE_SUPABASE_ANON_KEY إلى متغيرات البيئة في بيئة تشغيل الموقع.'
              : 'Connection is not configured yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to the app environment.'}
          </p>
        ) : recoveryOtpMode ? (
          <form onSubmit={handleSubmit} className="mt-4 grid gap-3">
            <label className="text-sm font-medium text-[#40566A]">
              {isAr ? 'رمز الاستعادة من البريد الإلكتروني' : 'Email recovery code'}
              <input className={fieldClass} inputMode="numeric" autoComplete="one-time-code" value={recoveryToken} onChange={(e) => setRecoveryToken(e.target.value)} required />
            </label>
            <label className="text-sm font-medium text-[#40566A]">
              {isAr ? 'كلمة المرور الجديدة (8 أحرف على الأقل)' : 'New password (at least 8 characters)'}
              <div className="relative mt-1"><input className={`${fieldClass} pe-16`} type={showNewPassword ? "text" : "password"} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} autoComplete="new-password" minLength={8} required /><button type="button" onClick={() => setShowNewPassword((v) => !v)} className="absolute inset-y-0 end-3 text-xs font-semibold text-[#168BC5]" aria-label={showNewPassword ? (isAr ? "إخفاء كلمة المرور" : "Hide password") : (isAr ? "إظهار كلمة المرور" : "Show password")}>{showNewPassword ? (isAr ? "إخفاء" : "Hide") : (isAr ? "إظهار" : "Show")}</button></div>
            </label>
            <button type="submit" disabled={busy} className="rounded-xl bg-[#168BC5] px-4 py-3 text-sm font-bold text-white disabled:opacity-50">
              {busy ? (isAr ? 'جارٍ التنفيذ...' : 'Working...') : (isAr ? 'التحقق وحفظ كلمة المرور' : 'Verify code and save password')}
            </button>
          </form>
        ) : recoveryMode ? (
          <form onSubmit={handleSubmit} className="mt-4 grid gap-3">
            <label className="text-sm font-medium text-[#40566A]">
              {isAr ? 'كلمة المرور الجديدة (8 أحرف على الأقل)' : 'New password (at least 8 characters)'}
              <div className="relative mt-1"><input className={`${fieldClass} pe-16`} type={showNewPassword ? "text" : "password"} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} autoComplete="new-password" minLength={8} required /><button type="button" onClick={() => setShowNewPassword((v) => !v)} className="absolute inset-y-0 end-3 text-xs font-semibold text-[#168BC5]" aria-label={showNewPassword ? (isAr ? "إخفاء كلمة المرور" : "Hide password") : (isAr ? "إظهار كلمة المرور" : "Show password")}>{showNewPassword ? (isAr ? "إخفاء" : "Hide") : (isAr ? "إظهار" : "Show")}</button></div>
            </label>
            <button type="submit" disabled={busy} className="rounded-xl bg-[#168BC5] px-4 py-3 text-sm font-bold text-white disabled:opacity-50">
              {busy ? (isAr ? 'جارٍ التنفيذ...' : 'Working...') : (isAr ? 'حفظ كلمة المرور الجديدة' : 'Save new password')}
            </button>
          </form>
        ) : session ? (
          <div className="mt-4">
            <p className="text-sm text-[#40566A]">{isAr ? 'تم تسجيل الدخول باستخدام:' : 'Signed in as:'} <strong>{session.user.email}</strong></p>
            <button type="button" onClick={handleSignOut} disabled={busy} className="mt-4 rounded-xl border border-[#CBD6E2] px-4 py-2 text-sm font-semibold text-[#10243A] hover:bg-[#F4F7FA] disabled:opacity-50">
              {busy ? (isAr ? 'جارٍ التنفيذ...' : 'Working...') : (isAr ? 'تسجيل الخروج' : 'Sign out')}
            </button>
          </div>
        ) : (
          <>
            {!forgotPassword && <div className="mt-4 flex flex-wrap gap-2" role="tablist" aria-label={isAr ? 'نوع العملية' : 'Account action'}>
              <button type="button" onClick={() => { setMode('signin'); setError(''); setMessage(''); }} className={`rounded-xl px-4 py-2 text-sm font-semibold ${mode === 'signin' ? 'bg-[#10243A] text-white' : 'bg-[#F1F5F8] text-[#40566A]'}`}>
                {isAr ? 'تسجيل الدخول' : 'Sign in'}
              </button>
              <button type="button" onClick={() => { setMode('signup'); setError(''); setMessage(''); }} className={`rounded-xl px-4 py-2 text-sm font-semibold ${mode === 'signup' ? 'bg-[#10243A] text-white' : 'bg-[#F1F5F8] text-[#40566A]'}`}>
                {isAr ? 'إنشاء حساب' : 'Create account'}
              </button>
            </div>}
            <form onSubmit={handleSubmit} className="mt-4 grid gap-3 sm:grid-cols-2">
              {mode === 'signup' && !forgotPassword && (
                <>
                  <label className="text-sm font-medium text-[#40566A] sm:col-span-2">
                    {isAr ? 'الاسم' : 'Name'}
                    <input className={fieldClass} value={displayName} onChange={(e) => setDisplayName(e.target.value)} autoComplete="name" required />
                  </label>
                  <label className="text-sm font-medium text-[#40566A] sm:col-span-2">
                    {isAr ? 'صفة الاشتراك' : 'Membership type'}
                    <select className={fieldClass} value={role} onChange={(e) => setRole(e.target.value as typeof role)}>
                      <option value="employee">{isAr ? 'موظف' : 'Employee'}</option>
                      <option value="voluntary_subscriber">{isAr ? 'مشترك اختيارياً' : 'Voluntary subscriber'}</option>
                      <option value="retiree">{isAr ? 'متقاعد' : 'Retiree'}</option>
                    </select>
                  </label>
                </>
              )}
              <label className="text-sm font-medium text-[#40566A] sm:col-span-2">
                {isAr ? 'البريد الإلكتروني' : 'Email'}
                <input className={fieldClass} type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" inputMode="email" required />
              </label>
              {!forgotPassword && <label className="text-sm font-medium text-[#40566A] sm:col-span-2">
                {isAr ? 'كلمة المرور (8 أحرف على الأقل)' : 'Password (at least 8 characters)'}
                <div className="relative mt-1"><input className={`${fieldClass} pe-16`} type={showPassword ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} minLength={8} required /><button type="button" onClick={() => setShowPassword((v) => !v)} className="absolute inset-y-0 end-3 text-xs font-semibold text-[#168BC5]" aria-label={showPassword ? (isAr ? "إخفاء كلمة المرور" : "Hide password") : (isAr ? "إظهار كلمة المرور" : "Show password")}>{showPassword ? (isAr ? "إخفاء" : "Hide") : (isAr ? "إظهار" : "Show")}</button></div>
              </label>}
              <button type="submit" disabled={busy} className="rounded-xl bg-[#168BC5] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#1176A8] disabled:opacity-50 sm:col-span-2">
                {busy ? (isAr ? 'جارٍ التنفيذ...' : 'Working...') : forgotPassword ? (isAr ? 'إرسال رمز الاستعادة' : 'Send recovery code') : mode === 'signup' ? (isAr ? 'إنشاء الحساب بالبريد' : 'Create account with email') : (isAr ? 'دخول بالبريد' : 'Sign in with email')}
              </button>
            </form>
            {mode === 'signin' && !forgotPassword && <button type="button" onClick={() => { setForgotPassword(true); setError(''); setMessage(''); }} className="mt-3 text-sm font-semibold text-[#168BC5] hover:underline">{isAr ? 'نسيت كلمة المرور؟' : 'Forgot password?'}</button>}
            {forgotPassword && <button type="button" onClick={() => { setForgotPassword(false); setError(''); setMessage(''); }} className="mt-3 text-sm font-semibold text-[#168BC5] hover:underline">{isAr ? 'العودة لتسجيل الدخول' : 'Back to sign in'}</button>}
            {!forgotPassword && <><div className="my-4 flex items-center gap-3 text-xs text-[#718296]"><span className="h-px flex-1 bg-[#E2E8F0]" />{isAr ? 'أو' : 'OR'}<span className="h-px flex-1 bg-[#E2E8F0]" /></div>
            <button type="button" onClick={handleGoogle} disabled={busy} className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#CBD6E2] bg-white px-4 py-3 text-sm font-semibold text-[#172B3A] hover:bg-[#F7FAFC] disabled:opacity-50">
              <span aria-hidden="true" className="font-bold text-base">G</span>
              {isAr ? 'المتابعة باستخدام Google' : 'Continue with Google'}
            </button></>}
          </>
        )}
        {message && <p role="status" className="mt-4 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">{message}</p>}
        {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        <p className="mt-4 text-xs leading-6 text-[#718296]">
          {isAr
            ? 'لا تدخلي الرقم الوطني أو كلمة مرور الضمان الاجتماعي. SOCIVA مشروع مستقل ولا يتصل بسجلات المؤسسة الرسمية.'
            : 'Do not enter your national ID or Social Security portal password. SOCIVA is independent and does not connect to official SSC records.'}
        </p>
      </div>
    </section>
  );
}
