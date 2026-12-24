import { useState } from 'react';
import { initializeSupabase } from '../lib/supabase';

interface AccountPrivacySectionProps {
  isAr: boolean;
}

export function AccountPrivacySection({ isAr }: AccountPrivacySectionProps) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [confirmation, setConfirmation] = useState('');

  const exportAccountData = async () => {
    setBusy(true);
    setMessage('');
    try {
      const client = await initializeSupabase();
      if (!client) throw new Error(isAr ? 'تعذر الاتصال بالخدمة.' : 'Could not connect to the service.');
      const { data: { user }, error: userError } = await client.auth.getUser();
      if (userError || !user) throw new Error(isAr ? 'يرجى تسجيل الدخول أولاً.' : 'Please sign in first.');
      const [{ data: profile, error: profileError }, { data: savedItems, error: savedItemsError }] = await Promise.all([
        client.from('profiles').select('display_name,user_role,phone,updated_at').eq('id', user.id).maybeSingle(),
        client.from('saved_items').select('id,item_type,title,payload,created_at').eq('user_id', user.id).order('created_at', { ascending: false }),
      ]);
      if (profileError || savedItemsError) throw new Error(isAr ? 'تعذر تجهيز نسخة بيانات الحساب.' : 'Could not prepare your account data export.');
      const backup = {
        product: 'SOCIVA',
        schemaVersion: 3,
        exportedAt: new Date().toISOString(),
        account: { email: user.email ?? null, createdAt: user.created_at, profile: profile ?? null },
        cloudSavedItems: savedItems ?? [],
        note: isAr
          ? 'تشمل هذه النسخة البريد الإلكتروني وبيانات الملف الشخصي (بما فيها رقم الهاتف) والعناصر المحفوظة سحابياً فقط. لا تشمل صور الحساب أو رسائل الدعم أو البيانات المحلية في المتصفح، وليست سجلاً رسمياً لدى المؤسسة.'
          : 'This export includes email, profile data (including phone number), and cloud-saved items only. It excludes profile photos, support messages, and browser-local data, and is not an official SSC record.',
      };
      const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'SOCIVA-account-data.json';
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      setMessage(isAr ? 'تم تجهيز نسخة البيانات المحددة وتنزيلها.' : 'Your selected account data export has been downloaded.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : (isAr ? 'حدث خطأ غير متوقع.' : 'An unexpected error occurred.'));
    } finally {
      setBusy(false);
    }
  };

  const deleteAccount = async () => {
    if (confirmation !== 'DELETE') return;
    const accepted = window.confirm(isAr
      ? 'تأكيد أخير: سيُحذف حساب SOCIVA وبياناته السحابية المرتبطة به نهائياً، بما فيها صورة الحساب ورسائل الدعم المرتبطة بالحساب. لا يمكن التراجع. هل تريد المتابعة؟'
      : 'Final confirmation: your SOCIVA account and linked cloud data, including your profile photo and account-linked support messages, will be permanently deleted. This cannot be undone. Continue?');
    if (!accepted) return;
    setBusy(true);
    setMessage('');
    try {
      const client = await initializeSupabase();
      if (!client) throw new Error(isAr ? 'تعذر الاتصال بالخدمة.' : 'Could not connect to the service.');
      const { data, error } = await client.functions.invoke('delete-account', { body: { confirmation: 'DELETE' } });
      if (error) {
        const detail = typeof data?.error === 'string' ? data.error : error.message;
        throw new Error(detail || (isAr ? 'تعذر حذف الحساب.' : 'Account deletion failed.'));
      }
      if (!data?.success) throw new Error(isAr ? 'لم يؤكد الخادم إتمام الحذف.' : 'The server did not confirm account deletion.');
      await client.auth.signOut({ scope: 'local' });
      window.location.assign('/');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : (isAr ? 'تعذر حذف الحساب.' : 'Account deletion failed.'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="space-y-4 rounded-2xl border border-[#DCE6EE] bg-white p-5 shadow-[0_4px_18px_rgba(16,36,58,0.035)] sm:p-6">
      <div className="space-y-1">
        <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#168BC5]">{isAr ? 'الخصوصية والتحكم بالبيانات' : 'PRIVACY & DATA CONTROLS'}</p>
        <h2 className="text-lg font-bold text-[#10243A]">{isAr ? 'إدارة بيانات حسابك' : 'Manage your account data'}</h2>
        <p className="text-xs leading-6 text-[#607286]">{isAr ? 'يمكنك تنزيل نسخة تشمل البريد الإلكتروني وبيانات الملف الشخصي والعناصر المحفوظة سحابياً، أو حذف الحساب وصورته ورسائل الدعم المرتبطة به. لا تشمل هذه الأدوات سجلات المؤسسة الرسمية.' : 'Export your email, profile, and cloud-saved items, or delete your account, profile photo, and linked support messages. These controls do not affect official SSC records.'}</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" disabled={busy} onClick={() => void exportAccountData()} className="rounded-xl border border-[#C9DCE8] bg-[#F4FAFD] px-4 py-3 text-xs font-bold text-[#176B87] transition hover:bg-[#EAF4F8] disabled:opacity-50">{isAr ? 'تنزيل نسخة البيانات المحددة' : 'Export selected account data'}</button>
      </div>
      <div className="rounded-xl border border-[#F0DEDE] bg-[#FFFCFC] p-4">
        <h3 className="text-sm font-bold text-[#A04444]">{isAr ? 'حذف حساب SOCIVA نهائياً' : 'Permanently delete SOCIVA account'}</h3>
        <p className="mt-2 text-xs leading-6 text-[#7D6262]">{isAr ? 'سيؤدي ذلك إلى حذف حساب تسجيل الدخول والبيانات المحفوظة سحابياً وصورة الحساب ورسائل الدعم المرتبطة به. يجب إعادة تسجيل الدخول خلال آخر 10 دقائق قبل تنفيذ الحذف. لا يمكن التراجع عن العملية.' : 'This deletes your sign-in account, cloud-saved data, profile photo, and account-linked support messages. You must have signed in again within the last 10 minutes. This action cannot be undone.'}</p>
        <label className="mt-3 block space-y-1 text-xs font-semibold text-[#7D6262]">
          <span>{isAr ? 'اكتب DELETE لتأكيد طلب الحذف' : 'Type DELETE to confirm account deletion'}</span>
          <input value={confirmation} onChange={(event) => setConfirmation(event.target.value)} autoComplete="off" className="w-full max-w-xs rounded-lg border border-[#E8D6D6] bg-white px-3 py-2.5 text-sm text-[#10243A] outline-none focus:border-[#B85A5A]" />
        </label>
        <button type="button" disabled={busy || confirmation !== 'DELETE'} onClick={() => void deleteAccount()} className="mt-3 rounded-lg bg-[#A04444] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#873838] disabled:cursor-not-allowed disabled:opacity-40">{busy ? (isAr ? 'جارٍ المعالجة…' : 'Processing…') : (isAr ? 'حذف الحساب نهائياً' : 'Delete account permanently')}</button>
      </div>
      {message && <p role="status" className="rounded-xl bg-[#F4F8FB] p-3 text-xs leading-5 text-[#496477]">{message}</p>}
    </section>
  );
}
