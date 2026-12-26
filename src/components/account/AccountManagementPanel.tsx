import { useEffect, useState, type FormEvent } from 'react';
import { BadgeCheck, KeyRound, Mail, ShieldCheck, UserRound, Save, Camera, ShieldCheck as MfaIcon, LogOut, Trash2 } from 'lucide-react';
import type { User } from '@supabase/supabase-js';
import { initializeSupabase } from '../../lib/supabase';
import { useLanguage } from '../../context/LanguageContext';
import type { PageId, UserRole } from '../../types/socialSecurity';

type Tab = 'profile' | 'settings';
const validRole = (value: unknown): value is UserRole =>
  value === 'employee' || value === 'retiree' || value === 'voluntary_subscriber';

export function AccountManagementPanel({ initialTab = 'profile', standalone = false, onNavigate }: { initialTab?: Tab; standalone?: boolean; onNavigate?: (page: PageId) => void }) {
  const { language } = useLanguage();
  const isAr = language === 'ar';
  const [tab, setTab] = useState<Tab>(initialTab);
  useEffect(() => { setTab(initialTab); }, [initialTab]);
  const [user, setUser] = useState<User | null>(null);
  const [name, setName] = useState('');
  const [role, setRole] = useState<UserRole>('employee');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [avatarPreview, setAvatarPreview] = useState('');
  const [mfaFactors, setMfaFactors] = useState<Array<{ id: string; status: string; factor_type: string }>>([]);
  const [mfaQrCode, setMfaQrCode] = useState('');
  const [mfaFactorId, setMfaFactorId] = useState('');
  const [mfaCode, setMfaCode] = useState('');
  const [mfaBusy, setMfaBusy] = useState(false);
  const [deleteConfirmation, setDeleteConfirmation] = useState('');

  useEffect(() => {
    let active = true;
    let unsubscribe: (() => void) | undefined;
    const load = async () => {
      const client = await initializeSupabase();
      if (!active || !client) { if (active) setLoading(false); return; }
      const { data: authData } = await client.auth.getUser();
      const currentUser = authData.user;
      if (!active) return;
      setUser(currentUser);
      if (currentUser) {
        const metadata = currentUser.user_metadata ?? {};
        setName(String(metadata.display_name || metadata.full_name || metadata.name || ''));
        setEmail(currentUser.email ?? '');
        setPhone(String(metadata.phone_number || ''));
        const avatarPath = typeof metadata.avatar_path === 'string' ? metadata.avatar_path : '';
        if (avatarPath) {
          const { data: signedAvatar } = await client.storage.from('sociva-avatars').createSignedUrl(avatarPath, 3600);
          if (active && signedAvatar?.signedUrl) setAvatarPreview(signedAvatar.signedUrl);
        } else {
          setAvatarPreview(String(metadata.avatar_url || metadata.picture || ''));
        }
        const { data: factors } = await client.auth.mfa.listFactors();
        if (active && factors) setMfaFactors(factors.all ?? []);
        const { data: profile } = await client.from('profiles')
          .select('display_name, user_role, phone')
          .eq('id', currentUser.id)
          .maybeSingle();
        if (!active) return;
        if (profile?.display_name) setName(profile.display_name);
        setPhone(String(profile?.phone || metadata.phone_number || ''));
        if (validRole(profile?.user_role)) setRole(profile.user_role);
        else if (validRole(metadata.user_role)) setRole(metadata.user_role);
      }
      setLoading(false);
    };
    void load();
    initializeSupabase().then((client) => {
      if (!active || !client) return;
      const { data } = client.auth.onAuthStateChange(() => { void load(); });
      unsubscribe = () => data.subscription.unsubscribe();
    });
    return () => { active = false; unsubscribe?.(); };
  }, []);

  const saveProfile = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true); setMessage(''); setError('');
    try {
      const client = await initializeSupabase();
      if (!client || !user) throw new Error(isAr ? 'تعذّر الاتصال بالحساب.' : 'Could not connect to your account.');
      const cleanName = name.trim();
      if (cleanName.length < 2) throw new Error(isAr ? 'يرجى إدخال اسم صحيح.' : 'Please enter a valid name.');
      const { error: authError } = await client.auth.updateUser({ data: { display_name: cleanName, user_role: role, phone_number: phone.trim() } });
      if (authError) throw authError;
      const cleanPhone = phone.trim();
      const { error: profileError } = await client.from('profiles').upsert({
        id: user.id, display_name: cleanName, user_role: role, phone: cleanPhone || null, updated_at: new Date().toISOString(),
      }, { onConflict: 'id' });
      if (profileError) throw profileError;
      setMessage(isAr ? 'تم حفظ بيانات الملف الشخصي.' : 'Your profile has been saved.');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : (isAr ? 'تعذّر حفظ التغييرات.' : 'Could not save changes.'));
    } finally { setBusy(false); }
  };

  const updateEmail = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true); setMessage(''); setError('');
    try {
      const client = await initializeSupabase();
      if (!client || !user) throw new Error(isAr ? 'تعذّر الاتصال بالحساب.' : 'Could not connect to your account.');
      const nextEmail = email.trim();
      if (!nextEmail || nextEmail === user.email) throw new Error(isAr ? 'يرجى إدخال بريد إلكتروني جديد.' : 'Enter a new email address.');
      const { error: updateError } = await client.auth.updateUser({ email: nextEmail });
      if (updateError) throw updateError;
      setMessage(isAr ? 'أرسلنا رسالة تأكيد إلى البريد الجديد. سيبقى البريد الحالي فعالاً حتى تأكيد التغيير.' : 'A confirmation email was sent to the new address. Your current email remains active until the change is confirmed.');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : (isAr ? 'تعذّر تحديث البريد.' : 'Could not update email.'));
    } finally { setBusy(false); }
  };

  const updatePassword = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true); setMessage(''); setError('');
    try {
      if (newPassword.length < 8) throw new Error(isAr ? 'كلمة المرور يجب أن تكون 8 أحرف على الأقل.' : 'Password must be at least 8 characters.');
      if (newPassword !== confirmPassword) throw new Error(isAr ? 'كلمتا المرور غير متطابقتين.' : 'Passwords do not match.');
      const client = await initializeSupabase();
      if (!client || !user) throw new Error(isAr ? 'تعذّر الاتصال بالحساب.' : 'Could not connect to your account.');
      const { error: updateError } = await client.auth.updateUser({ password: newPassword });
      if (updateError) throw updateError;
      setNewPassword(''); setConfirmPassword('');
      setMessage(isAr ? 'تم تحديث كلمة المرور بنجاح.' : 'Your password has been updated.');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : (isAr ? 'تعذّر تحديث كلمة المرور.' : 'Could not update password.'));
    } finally { setBusy(false); }
  };

  const uploadAvatar = async (file?: File) => {
    if (!file || !user) return;
    setMessage(''); setError('');
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) { setError(isAr ? 'يرجى اختيار ملف صورة فقط.' : 'Choose an image file.'); return; }
    if (file.size > 3 * 1024 * 1024) { setError(isAr ? 'حجم الصورة يجب ألا يتجاوز 3 ميغابايت.' : 'Image must be 3 MB or smaller.'); return; }
    setBusy(true);
    try {
      const client = await initializeSupabase();
      if (!client) throw new Error(isAr ? 'تعذّر الاتصال بالخدمة.' : 'Could not connect to storage.');
      const extension = file.name.split('.').pop()?.replace(/[^a-zA-Z0-9]/g, '') || 'jpg';
      const path = `${user.id}/avatar-${Date.now()}.${extension}`;
      const { error: uploadError } = await client.storage.from('sociva-avatars').upload(path, file, { upsert: true, contentType: file.type });
      if (uploadError) throw uploadError;
      const { error: metadataError } = await client.auth.updateUser({ data: { avatar_path: path } });
      if (metadataError) throw metadataError;
      const { data: signed } = await client.storage.from('sociva-avatars').createSignedUrl(path, 3600);
      if (signed?.signedUrl) setAvatarPreview(signed.signedUrl);
      setMessage(isAr ? 'تم تحديث الصورة الشخصية.' : 'Profile photo updated.');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : (isAr ? 'تعذّر رفع الصورة. يرجى التحقق من إعداد مساحة تخزين الصور.' : 'Could not upload photo. Check the avatar storage setup.'));
    } finally { setBusy(false); }
  };

  const startMfaEnrollment = async () => {
    setMfaBusy(true); setMessage(''); setError('');
    try {
      const client = await initializeSupabase();
      if (!client) throw new Error(isAr ? 'تعذّر الاتصال بالحساب.' : 'Could not connect to your account.');
      const { data, error: enrollError } = await client.auth.mfa.enroll({ factorType: 'totp', friendlyName: 'SOCIVA authenticator' });
      if (enrollError) throw enrollError;
      setMfaFactorId(data.id);
      setMfaQrCode(data.totp.qr_code);
      setMessage(isAr ? 'يرجى مسح رمز QR باستخدام تطبيق المصادقة، ثم إدخال الرمز المكوّن من 6 أرقام.' : 'Scan the QR code with an authenticator app, then enter its 6-digit code.');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : (isAr ? 'تعذّر إعداد التحقق بخطوتين.' : 'Could not start two-factor setup.'));
    } finally { setMfaBusy(false); }
  };

  const verifyMfaEnrollment = async () => {
    if (!mfaFactorId || !/^\d{6}$/.test(mfaCode)) { setError(isAr ? 'يرجى إدخال رمز صحيح مكوّن من 6 أرقام.' : 'Enter a valid 6-digit code.'); return; }
    setMfaBusy(true); setMessage(''); setError('');
    try {
      const client = await initializeSupabase();
      if (!client) throw new Error(isAr ? 'تعذّر الاتصال بالحساب.' : 'Could not connect to your account.');
      const { data: challenge, error: challengeError } = await client.auth.mfa.challenge({ factorId: mfaFactorId });
      if (challengeError) throw challengeError;
      const { error: verifyError } = await client.auth.mfa.verify({ factorId: mfaFactorId, challengeId: challenge.id, code: mfaCode });
      if (verifyError) throw verifyError;
      const { data: factors } = await client.auth.mfa.listFactors();
      setMfaFactors(factors?.all ?? []);
      setMfaQrCode(''); setMfaFactorId(''); setMfaCode('');
      setMessage(isAr ? 'تم تفعيل التحقق بخطوتين.' : 'Two-factor authentication is enabled.');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : (isAr ? 'الرمز غير صحيح أو انتهت صلاحيته.' : 'The code is invalid or expired.'));
    } finally { setMfaBusy(false); }
  };

  const disableMfa = async () => {
    if (!verifiedTotp || !window.confirm(isAr ? 'هل ترغب في إيقاف التحقق بخطوتين؟' : 'Turn off two-factor authentication?')) return;
    setMfaBusy(true); setMessage(''); setError('');
    try {
      const client = await initializeSupabase();
      if (!client) throw new Error(isAr ? 'تعذّر الاتصال بالحساب.' : 'Could not connect to your account.');
      const { error: unenrollError } = await client.auth.mfa.unenroll({ factorId: verifiedTotp.id });
      if (unenrollError) throw unenrollError;
      const { data: factors } = await client.auth.mfa.listFactors();
      setMfaFactors(factors?.all ?? []);
      setMessage(isAr ? 'تم إيقاف التحقق بخطوتين.' : 'Two-factor authentication is disabled.');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : (isAr ? 'تعذّر إيقاف التحقق بخطوتين.' : 'Could not disable two-factor authentication.'));
    } finally { setMfaBusy(false); }
  };

  const signOutOtherSessions = async () => {
    if (!window.confirm(isAr ? 'سيتم تسجيل خروج حسابك من الأجهزة الأخرى فقط. متابعة؟' : 'Sign out this account from all other devices?')) return;
    setBusy(true); setMessage(''); setError('');
    try {
      const client = await initializeSupabase();
      if (!client) throw new Error(isAr ? 'تعذّر الاتصال بالحساب.' : 'Could not connect to your account.');
      const { error: signOutError } = await client.auth.signOut({ scope: 'others' });
      if (signOutError) throw signOutError;
      setMessage(isAr ? 'تم تسجيل الخروج من الجلسات الأخرى.' : 'Other sessions have been signed out.');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : (isAr ? 'تعذّر إنهاء الجلسات الأخرى.' : 'Could not sign out other sessions.'));
    } finally { setBusy(false); }
  };

  const deleteAccount = async () => {
    if (deleteConfirmation !== 'DELETE') return;
    if (!window.confirm(isAr
      ? 'هذا الإجراء نهائي وسيحذف حسابك وبيانات ملفك الشخصي ورسائل التواصل المرتبطة به. هل تريد المتابعة؟'
      : 'This is permanent and will delete your account, profile data, and linked contact messages. Continue?')) return;
    setBusy(true); setMessage(''); setError('');
    try {
      const client = await initializeSupabase();
      if (!client) throw new Error(isAr ? 'تعذّر الاتصال بالحساب.' : 'Could not connect to your account.');
      const { data, error: deleteError } = await client.functions.invoke('delete-account', {
        body: { confirmation: 'DELETE' },
      });
      if (deleteError) throw deleteError;
      if (!data?.success) throw new Error(data?.error || (isAr ? 'تعذّر حذف الحساب.' : 'Account deletion could not be completed.'));
      await client.auth.signOut();
      setUser(null);
      setMessage(isAr ? 'تم حذف الحساب بنجاح.' : 'Your account has been deleted.');
      onNavigate?.('home');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : (isAr ? 'تعذّر حذف الحساب. يرجى تسجيل الدخول مجدداً والمحاولة.' : 'Could not delete the account. Sign in again and retry.'));
    } finally { setBusy(false); }
  };

  const roleLabel = role === 'employee' ? (isAr ? 'موظف' : 'Employee')
    : role === 'retiree' ? (isAr ? 'متقاعد' : 'Retiree')
    : (isAr ? 'مشترك اختيارياً' : 'Voluntary subscriber');
  const avatar = avatarPreview || user?.user_metadata?.avatar_url || user?.user_metadata?.picture;
  const verifiedTotp = mfaFactors.find((factor) => factor.factor_type === 'totp' && factor.status === 'verified');
  const provider = String(user?.app_metadata?.provider || 'email');
  const supportsPasswordChange = provider === 'email' || (user?.identities ?? []).some((identity) => identity.provider === 'email');
  const fieldClass = 'mt-1 w-full rounded-xl border border-[#CBD6E2] bg-white px-3 py-2.5 text-sm text-[#172B3A] outline-none focus:border-[#168BC5] focus:ring-2 focus:ring-[#168BC5]/15';

  return (
    <section className="mb-6 overflow-hidden rounded-2xl border border-[#DCE4EC] bg-white shadow-sm" aria-labelledby="account-management-title">
      <div className="sociva-account-heading border-b border-[#E8EEF3] bg-gradient-to-l from-[#F2F9FC] to-white px-5 py-5 sm:px-7">
        <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#168BC5]">SOCIVA · MY ACCOUNT</p>
        <h1 id="account-management-title" className="mt-1 text-xl font-bold text-[#10243A]">{isAr ? (name ? `أهلاً، ${name}` : 'مساحتك الشخصية في SOCIVA') : (name ? `Welcome, ${name}` : 'Your SOCIVA account')}</h1>
        <p className="mt-1 text-sm text-[#607286]">{isAr ? 'يمكنك مراجعة بيانات الحساب ونوع الاشتراك وإعدادات الأمان من هذه الصفحة.' : 'Review your profile, membership type, and account security here.'}</p>
      </div>
      {loading ? <div className="p-6 text-sm text-[#718296]">{isAr ? 'جارٍ تحميل بيانات الحساب...' : 'Loading account details...'}</div>
        : !user ? <div className="p-6 text-sm text-[#718296]">{isAr ? 'سجّل الدخول لعرض إعدادات حسابك.' : 'Sign in to view your account settings.'}</div>
        : <>
          <div className="flex flex-wrap items-center gap-4 border-b border-[#E8EEF3] px-5 py-5 sm:px-7">
            {avatar ? <img src={avatar} alt="" referrerPolicy="no-referrer" className="h-16 w-16 rounded-full border border-[#DCE4EC] object-cover" />
              : <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#DDF1FA] text-2xl font-bold text-[#145477]">{(name || user.email || 'U').trim().charAt(0).toUpperCase()}</span>}
            <label className="cursor-pointer rounded-lg border border-[#C9DCE8] px-3 py-2 text-xs font-semibold text-[#176B87] hover:bg-[#F4FAFD]">
              <Camera className="me-1 inline h-4 w-4" />{isAr ? 'تغيير الصورة' : 'Change photo'}
              <input className="sr-only" type="file" accept="image/png,image/jpeg,image/webp" disabled={busy} onChange={(event) => { void uploadAvatar(event.target.files?.[0]); event.currentTarget.value = ''; }} />
            </label>
            <div className="min-w-0 flex-1">
              <p className="truncate text-lg font-bold text-[#10243A]">{name || (isAr ? 'مستخدم SOCIVA' : 'SOCIVA user')}</p>
              <p className="truncate text-sm text-[#718296]">{user.email}</p>
              <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-[#EAF4F8] px-2.5 py-1 text-[11px] font-semibold text-[#176B87]"><BadgeCheck className="h-3.5 w-3.5" />{roleLabel}</span>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F1F8F5] px-3 py-1.5 text-[11px] font-semibold text-[#287451]"><ShieldCheck className="h-4 w-4" />{isAr ? 'حساب آمن' : 'Account protected'}</span>
          </div>
          {!standalone && (
            <div className="flex gap-2 border-b border-[#E8EEF3] px-5 pt-3 sm:px-7" role="tablist">
              <button type="button" role="tab" aria-selected={tab === 'profile'} onClick={() => { setTab('profile'); setMessage(''); setError(''); }} className={`rounded-t-xl px-4 py-3 text-sm font-semibold ${tab === 'profile' ? 'border-b-2 border-[#168BC5] text-[#10243A]' : 'text-[#718296] hover:text-[#10243A]'}`}><UserRound className="me-2 inline h-4 w-4" />{isAr ? 'الملف الشخصي' : 'Profile'}</button>
              <button type="button" role="tab" aria-selected={tab === 'settings'} onClick={() => { setTab('settings'); setMessage(''); setError(''); }} className={`rounded-t-xl px-4 py-3 text-sm font-semibold ${tab === 'settings' ? 'border-b-2 border-[#168BC5] text-[#10243A]' : 'text-[#718296] hover:text-[#10243A]'}`}><KeyRound className="me-2 inline h-4 w-4" />{isAr ? 'إعدادات الحساب' : 'Account settings'}</button>
            </div>
            )}
          {tab === 'profile' ? <form onSubmit={saveProfile} className="grid gap-4 px-5 py-5 sm:grid-cols-2 sm:px-7">
            <label className="text-sm font-semibold text-[#40566A] sm:col-span-2">{isAr ? 'الاسم الظاهر' : 'Display name'}<input className={fieldClass} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" required minLength={2} maxLength={80} /></label>
            <label className="text-sm font-semibold text-[#40566A]">{isAr ? 'رقم الهاتف' : 'Phone number'}<input className={fieldClass} type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" inputMode="tel" maxLength={25} placeholder={isAr ? 'اختياري' : 'Optional'} /></label>
            <label className="text-sm font-semibold text-[#40566A]">{isAr ? 'صفة الاشتراك' : 'Membership type'}<select className={fieldClass} value={role} onChange={(e) => setRole(e.target.value as UserRole)}><option value="employee">{isAr ? 'موظف' : 'Employee'}</option><option value="voluntary_subscriber">{isAr ? 'مشترك اختيارياً' : 'Voluntary subscriber'}</option><option value="retiree">{isAr ? 'متقاعد' : 'Retiree'}</option></select></label>
            <div className="rounded-xl border border-[#E0EAF0] bg-[#F7FAFC] p-4 text-xs leading-6 text-[#607286] sm:col-span-2"><p className="font-bold text-[#10243A]">{isAr ? 'معلومات الحساب' : 'Account information'}</p><p className="mt-2">{isAr ? 'البريد الإلكتروني:' : 'Email address:'} {user.email || '—'}</p><p className="mt-1">{isAr ? 'تاريخ إنشاء الحساب:' : 'Account created:'} {user.created_at ? new Date(user.created_at).toLocaleDateString(isAr ? 'ar-JO' : 'en-GB') : '—'}</p><p className="mt-1">{isAr ? 'طريقة الدخول:' : 'Sign-in method:'} {provider === 'google' ? 'Google' : (isAr ? 'البريد الإلكتروني وكلمة المرور' : 'Email and password')}</p><p className="mt-1">{isAr ? 'رقم الهاتف يُحفظ ضمن بيانات ملفك الشخصي في SOCIVA.' : 'Your phone number is saved in your SOCIVA profile details.'}</p></div>
            <div className="sm:col-span-2"><button disabled={busy} type="submit" className="inline-flex items-center gap-2 rounded-xl bg-[#10243A] px-5 py-3 text-sm font-bold text-white hover:bg-[#183B59] disabled:opacity-50"><Save className="h-4 w-4" />{busy ? (isAr ? 'جارٍ الحفظ...' : 'Saving...') : (isAr ? 'حفظ التغييرات' : 'Save changes')}</button></div>
          </form> : <div className="grid gap-6 px-5 py-5 sm:px-7 lg:grid-cols-2">
            <details className="group rounded-2xl border border-[#E0EAF0] p-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-bold text-[#10243A] [&::-webkit-details-marker]:hidden">
                <span className="flex items-center gap-2"><Mail className="h-4 w-4 text-[#168BC5]" />{isAr ? 'تغيير البريد الإلكتروني' : 'Change email address'}</span>
                <span className="text-xs font-semibold text-[#176B87] group-open:hidden">{isAr ? 'تغيير' : 'Change'}</span>
                <span className="hidden text-xs font-semibold text-[#718296] group-open:inline">{isAr ? 'إغلاق' : 'Close'}</span>
              </summary>
              <form onSubmit={updateEmail} className="mt-4 space-y-3">
                <p className="text-xs leading-5 text-[#718296]">{isAr ? 'سيُطلب تأكيد البريد الجديد قبل اعتماد التغيير.' : 'You will need to confirm the new address before the change takes effect.'}</p>
                <label className="block text-xs font-semibold text-[#40566A]">{isAr ? 'البريد الجديد' : 'New email'}<input className={fieldClass} type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" /></label>
                <button disabled={busy || email.trim().toLowerCase() === (user.email || '').toLowerCase()} className="rounded-xl border border-[#C9DCE8] px-4 py-2.5 text-xs font-bold text-[#176B87] hover:bg-[#F4FAFD] disabled:opacity-40">{isAr ? 'إرسال طلب التغيير' : 'Request email change'}</button>
              </form>
            </details>
            {supportsPasswordChange ? <details className="group rounded-2xl border border-[#E0EAF0] p-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-bold text-[#10243A] [&::-webkit-details-marker]:hidden">
                <span className="flex items-center gap-2"><KeyRound className="h-4 w-4 text-[#168BC5]" />{isAr ? 'تغيير كلمة المرور' : 'Change password'}</span>
                <span className="text-xs font-semibold text-[#176B87] group-open:hidden">{isAr ? 'تغيير' : 'Change'}</span>
                <span className="hidden text-xs font-semibold text-[#718296] group-open:inline">{isAr ? 'إغلاق' : 'Close'}</span>
              </summary>
              <form onSubmit={updatePassword} className="mt-4 space-y-3">
                <p className="text-xs leading-5 text-[#718296]">{isAr ? 'استخدمي كلمة مرور من 8 أحرف على الأقل.' : 'Use a password with at least 8 characters.'}</p>
                <label className="block text-xs font-semibold text-[#40566A]">{isAr ? 'كلمة المرور الجديدة' : 'New password'}<span className="mt-1 flex gap-2"><input className={fieldClass} type={showNewPassword ? 'text' : 'password'} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} minLength={8} autoComplete="new-password" required /><button type="button" onClick={() => setShowNewPassword((value) => !value)} className="shrink-0 rounded-lg border border-[#C9DCE8] px-3 text-xs font-semibold text-[#176B87]">{showNewPassword ? (isAr ? 'إخفاء' : 'Hide') : (isAr ? 'إظهار' : 'Show')}</button></span></label>
                <label className="block text-xs font-semibold text-[#40566A]">{isAr ? 'تأكيد كلمة المرور' : 'Confirm password'}<span className="mt-1 flex gap-2"><input className={fieldClass} type={showConfirmPassword ? 'text' : 'password'} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} minLength={8} autoComplete="new-password" required /><button type="button" onClick={() => setShowConfirmPassword((value) => !value)} className="shrink-0 rounded-lg border border-[#C9DCE8] px-3 text-xs font-semibold text-[#176B87]">{showConfirmPassword ? (isAr ? 'إخفاء' : 'Hide') : (isAr ? 'إظهار' : 'Show')}</button></span></label>
                <button disabled={busy} className="rounded-xl bg-[#10243A] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#183B59] disabled:opacity-50">{isAr ? 'تحديث كلمة المرور' : 'Update password'}</button>
              </form>
            </details> : <div className="rounded-2xl border border-[#E0EAF0] bg-[#F7FAFC] p-4 text-xs leading-6 text-[#607286]"><p className="font-bold text-[#10243A]">{isAr ? 'تسجيل الدخول عبر Google' : 'Signed in with Google'}</p><p className="mt-1">{isAr ? 'كلمة المرور تُدار من حساب Google، لذلك لا يظهر خيار تغييرها داخل SOCIVA.' : 'Your password is managed by Google, so password changes are not available inside SOCIVA.'}</p></div>}
            <div className="rounded-xl border border-[#E0EAF0] bg-[#F7FAFC] p-4 text-xs leading-6 text-[#607286] lg:col-span-2"><div className="mb-1 flex items-center gap-2 font-bold text-[#10243A]"><ShieldCheck className="h-4 w-4 text-[#168BC5]" />{isAr ? 'حالة التحقق' : 'Verification status'}</div><p>{isAr ? 'البريد الإلكتروني:' : 'Email:'} {user.email_confirmed_at ? (isAr ? 'موثّق' : 'Verified') : (isAr ? 'بانتظار التأكيد' : 'Pending confirmation')}</p><p>{isAr ? 'آخر تسجيل دخول:' : 'Last sign-in:'} {user.last_sign_in_at ? new Date(user.last_sign_in_at).toLocaleString(isAr ? 'ar-JO' : 'en-GB') : '—'}</p><p>{isAr ? 'يرجى عدم مشاركة كلمة المرور أو رمز المصادقة مع أي شخص.' : 'Never share your password or authenticator code.'}</p></div>
            <section className="rounded-xl border border-[#E0EAF0] p-4 lg:col-span-2">
              <h3 className="flex items-center gap-2 text-sm font-bold text-[#10243A]"><MfaIcon className="h-4 w-4 text-[#168BC5]" />{isAr ? 'التحقق بخطوتين' : 'Two-factor authentication'}</h3>
              <p className="mt-1 text-xs leading-5 text-[#718296]">{isAr ? 'يمكن إضافة طبقة حماية إضافية باستخدام تطبيق مصادقة مثل Google Authenticator أو Microsoft Authenticator.' : 'Add another layer of protection with an authenticator app such as Google Authenticator or Microsoft Authenticator.'}</p>
              {verifiedTotp ? <div className="mt-3 flex flex-wrap items-center justify-between gap-3"><span className="text-xs font-semibold text-[#287451]">{isAr ? 'مفعّل' : 'Enabled'}</span><button type="button" disabled={mfaBusy} onClick={() => void disableMfa()} className="rounded-lg border border-[#E7C8C4] px-3 py-2 text-xs font-semibold text-[#A04444] disabled:opacity-50">{isAr ? 'إيقاف التحقق بخطوتين' : 'Disable two-factor'}</button></div>
              : !mfaQrCode ? <button type="button" disabled={mfaBusy} onClick={() => void startMfaEnrollment()} className="mt-3 rounded-lg bg-[#10243A] px-4 py-2.5 text-xs font-bold text-white disabled:opacity-50">{mfaBusy ? (isAr ? 'جارٍ التجهيز...' : 'Preparing...') : (isAr ? 'إعداد التحقق بخطوتين' : 'Set up two-factor')}</button>
              : <div className="mt-3 space-y-3"><p className="text-xs text-[#607286]">{isAr ? 'يرجى مسح الرمز التالي باستخدام تطبيق المصادقة:' : 'Scan this QR code in your authenticator app:'}</p><img src={mfaQrCode.startsWith('data:') ? mfaQrCode : `data:image/svg+xml;utf-8,${encodeURIComponent(mfaQrCode)}`} alt={isAr ? 'رمز إعداد المصادقة' : 'Authenticator setup QR code'} className="h-44 w-44 rounded-lg border bg-white p-2" /><label className="block text-xs font-semibold text-[#40566A]">{isAr ? 'رمز التحقق المكوّن من 6 أرقام' : '6-digit verification code'}<input className={fieldClass} inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={mfaCode} onChange={(event) => setMfaCode(event.target.value.replace(/\D/g, '').slice(0, 6))} /></label><div className="flex gap-2"><button type="button" disabled={mfaBusy} onClick={() => void verifyMfaEnrollment()} className="rounded-lg bg-[#10243A] px-4 py-2.5 text-xs font-bold text-white disabled:opacity-50">{isAr ? 'تأكيد وتفعيل' : 'Verify and enable'}</button><button type="button" onClick={() => { setMfaQrCode(''); setMfaFactorId(''); setMfaCode(''); }} className="rounded-lg border px-4 py-2.5 text-xs font-semibold text-[#607286]">{isAr ? 'إلغاء' : 'Cancel'}</button></div></div>}
            </section>
            <section className="rounded-xl border border-[#E0EAF0] p-4 lg:col-span-2">
              <h3 className="flex items-center gap-2 text-sm font-bold text-[#10243A]"><LogOut className="h-4 w-4 text-[#168BC5]" />{isAr ? 'الجلسات النشطة' : 'Active sessions'}</h3>
              <p className="mt-1 text-xs leading-5 text-[#718296]">{isAr ? 'يمكنك إنهاء جلسات SOCIVA على الأجهزة الأخرى مع إبقاء هذا الجهاز متصلاً.' : 'Sign out of SOCIVA on other devices while keeping this device signed in.'}</p>
              <button type="button" disabled={busy} onClick={() => void signOutOtherSessions()} className="mt-3 rounded-lg border border-[#C9DCE8] px-4 py-2.5 text-xs font-semibold text-[#176B87] disabled:opacity-50">{isAr ? 'تسجيل الخروج من الأجهزة الأخرى' : 'Sign out other devices'}</button>
            </section>
            <section className="rounded-xl border border-[#E8C9C5] bg-[#FFF9F8] p-4 lg:col-span-2">
              <h3 className="flex items-center gap-2 text-sm font-bold text-[#9B3F3F]"><Trash2 className="h-4 w-4" />{isAr ? 'حذف الحساب نهائياً' : 'Permanently delete account'}</h3>
              <p className="mt-1 text-xs leading-6 text-[#7C5552]">{isAr ? 'سيؤدي هذا الإجراء إلى حذف حساب الدخول وبيانات الملف الشخصي والصورة ورسائل التواصل المرتبطة بالحساب. لا يمكن التراجع عنه. لأسباب أمنية، يجب أن يكون تسجيل دخولك حديثاً (خلال آخر 10 دقائق).' : 'This permanently deletes your sign-in account, profile data, profile photos, and contact messages linked to this account. This cannot be undone. For security, you must have signed in within the last 10 minutes.'}</p>
              <label className="mt-3 block text-xs font-semibold text-[#7C5552]">{isAr ? 'اكتب DELETE باللغة الإنجليزية للتأكيد' : 'Type DELETE to confirm'}
                <input className={fieldClass} value={deleteConfirmation} onChange={(event) => setDeleteConfirmation(event.target.value)} autoComplete="off" spellCheck={false} />
              </label>
              <button type="button" disabled={busy || deleteConfirmation !== 'DELETE'} onClick={() => void deleteAccount()} className="mt-3 inline-flex items-center gap-2 rounded-lg bg-[#A04444] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#843535] disabled:cursor-not-allowed disabled:opacity-40">
                <Trash2 className="h-4 w-4" />{isAr ? 'حذف حسابي نهائياً' : 'Delete my account permanently'}
              </button>
            </section>
          </div>}
          {onNavigate && <section className="mx-5 mb-5 rounded-xl border border-[#DCE6EE] bg-[#F7FAFC] p-4 sm:mx-7">
            <h3 className="text-sm font-bold text-[#10243A]">{isAr ? 'تحتاجين مساعدة؟' : 'Need help?'}</h3>
            <p className="mt-1 text-xs leading-5 text-[#718296]">{isAr ? 'راجعي دليل الخدمات أو تواصلي معنا للإبلاغ عن مشكلة في SOCIVA.' : 'Review the service guide or contact us to report an issue with SOCIVA.'}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" onClick={() => onNavigate('guide')} className="rounded-lg border border-[#C9DCE8] bg-white px-3 py-2 text-xs font-semibold text-[#176B87]">{isAr ? 'دليل الخدمات' : 'Service guide'}</button>
              <button type="button" onClick={() => onNavigate('contact')} className="rounded-lg bg-[#10243A] px-3 py-2 text-xs font-semibold text-white">{isAr ? 'تواصل معنا / الإبلاغ عن مشكلة' : 'Contact / Report an issue'}</button>
            </div>
          </section>}
          {(message || error) && <div role={error ? 'alert' : 'status'} className={`mx-5 mb-5 rounded-xl p-3 text-sm sm:mx-7 ${error ? 'bg-[#FFF4F2] text-[#A04444]' : 'bg-[#F1F8F5] text-[#287451]'}`}>{error || message}</div>}
        </>}
    </section>
  );
}
