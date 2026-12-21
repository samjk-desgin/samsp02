import { useCallback, useEffect, useState } from 'react';
import { Inbox, RefreshCw, ShieldCheck } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { initializeSupabase } from '../lib/supabase';

type MessageStatus = 'new' | 'read' | 'closed';
interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: MessageStatus;
  created_at: string;
}

export function AdminPage() {
  const { language } = useLanguage();
  const isAr = language === 'ar';
  const [loading, setLoading] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [error, setError] = useState('');

  const loadMessages = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const client = await initializeSupabase();
      if (!client) throw new Error('CONFIG');
      const { data: { user }, error: authError } = await client.auth.getUser();
      if (authError || !user) { setAuthorized(false); setMessages([]); return; }
      const { data: role, error: roleError } = await client.from('user_roles').select('role').eq('user_id', user.id).eq('role', 'admin').maybeSingle();
      if (roleError || !role) { setAuthorized(false); setMessages([]); return; }
      setAuthorized(true);
      const { data, error: messagesError } = await client.from('contact_messages').select('id,name,email,subject,message,status,created_at').order('created_at', { ascending: false }).limit(100);
      if (messagesError) throw messagesError;
      setMessages((data ?? []) as ContactMessage[]);
    } catch {
      setError(isAr ? 'تعذّر تحميل الرسائل. تحقق من الاتصال وإعدادات قاعدة البيانات.' : 'Messages could not be loaded. Check the connection and database setup.');
    } finally { setLoading(false); }
  }, [isAr]);

  useEffect(() => { void loadMessages(); }, [loadMessages]);

  const updateStatus = async (id: string, status: MessageStatus) => {
    const client = await initializeSupabase();
    if (!client) return;
    const { error: updateError } = await client.from('contact_messages').update({ status }).eq('id', id);
    if (updateError) { setError(isAr ? 'تعذّر تحديث حالة الرسالة.' : 'Could not update message status.'); return; }
    setMessages(current => current.map(item => item.id === id ? { ...item, status } : item));
  };

  const label = (status: MessageStatus) => isAr ? ({ new: 'جديدة', read: 'مقروءة', closed: 'مغلقة' }[status]) : ({ new: 'New', read: 'Read', closed: 'Closed' }[status]);
  return (
    <section className="mx-auto max-w-5xl">
      <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3"><span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E8F4FB] text-[#168BC5]"><ShieldCheck className="h-6 w-6" /></span><div><p className="text-xs font-bold uppercase tracking-[0.16em] text-[#168BC5]">SOCIVA · KAVIQ</p><h1 className="text-2xl font-bold text-[#10243A]">{isAr ? 'لوحة الإدارة' : 'Admin dashboard'}</h1></div></div>
        <button type="button" onClick={() => void loadMessages()} disabled={loading} className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-[#CBD6E2] bg-white px-4 py-2 text-sm font-semibold text-[#243B50] hover:bg-[#F4F7FA] disabled:opacity-60"><RefreshCw className="h-4 w-4" />{isAr ? 'تحديث' : 'Refresh'}</button>
      </div>
      {!loading && !authorized && <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm leading-7 text-amber-900">{isAr ? 'هذه الصفحة مخصصة لحسابات الإدارة فقط. سجّل الدخول بالحساب الذي مُنح صلاحية الأدمن.' : 'This page is restricted to administrator accounts. Sign in with the account that was granted admin access.'}</div>}
      {error && <p role="alert" className="mb-4 rounded-xl bg-rose-50 p-4 text-sm text-rose-700">{error}</p>}
      {authorized && <div className="mb-5 flex items-center gap-3 rounded-2xl border border-[#DCE4EC] bg-white p-4"><Inbox className="h-5 w-5 text-[#168BC5]" /><div><p className="font-semibold text-[#10243A]">{isAr ? 'صندوق رسائل التواصل' : 'Contact inbox'}</p><p className="text-xs text-[#607286]">{isAr ? `${messages.length} رسالة (بحد أقصى 100)` : `${messages.length} messages (up to 100)`}</p></div></div>}
      {loading && <p className="py-10 text-center text-sm text-[#607286]">{isAr ? 'جارٍ التحقق وتحميل الرسائل...' : 'Checking access and loading messages...'}</p>}
      {authorized && !loading && messages.length === 0 && !error && <div className="rounded-2xl border border-dashed border-[#CBD6E2] bg-white p-10 text-center text-sm text-[#607286]">{isAr ? 'لا توجد رسائل حتى الآن.' : 'There are no messages yet.'}</div>}
      {authorized && <div className="space-y-4">{messages.map(item => <article key={item.id} className="rounded-2xl border border-[#DCE4EC] bg-white p-5 shadow-sm"><div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="font-bold text-[#10243A]">{item.subject}</h2><p className="mt-1 text-xs text-[#607286]">{item.name} · <a className="text-[#168BC5] underline" href={`mailto:${item.email}`}>{item.email}</a> · {new Date(item.created_at).toLocaleString(isAr ? 'ar-JO' : 'en-GB')}</p></div><span className="rounded-full bg-[#EEF4F8] px-3 py-1 text-xs font-semibold text-[#38536B]">{label(item.status)}</span></div><p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-[#43596D]">{item.message}</p><div className="mt-4 flex flex-wrap gap-2">{(['new','read','closed'] as MessageStatus[]).map(status => <button key={status} type="button" onClick={() => void updateStatus(item.id, status)} disabled={item.status === status} className="rounded-lg border border-[#DCE4EC] px-3 py-2 text-xs font-semibold text-[#38536B] hover:bg-[#F4F7FA] disabled:cursor-default disabled:opacity-40">{label(status)}</button>)}</div></article>)}</div>}
    </section>
  );
}
