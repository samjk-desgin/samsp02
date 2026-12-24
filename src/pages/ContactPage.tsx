import { FormEvent, useState } from 'react';
import { Mail, Send } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { initializeSupabase } from '../lib/supabase';

export function ContactPage() {
  const { language } = useLanguage();
  const isAr = language === 'ar';
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFeedback(null);
    setBusy(true);
    try {
      const client = await initializeSupabase();
      if (!client) throw new Error('CONFIG');
      const { data: { user } } = await client.auth.getUser();
      const { error } = await client.from('contact_messages').insert({
        name: name.trim(),
        email: email.trim(),
        subject: subject.trim(),
        message: message.trim(),
        user_id: user?.id ?? null,
      });
      if (error) throw error;
      setName(''); setEmail(''); setSubject(''); setMessage('');
      setFeedback({ ok: true, text: isAr ? 'وصلت رسالتك بنجاح. شكراً لتواصلك معنا.' : 'Your message was submitted successfully. Thank you for contacting us.' });
    } catch {
      setFeedback({ ok: false, text: isAr ? 'تعذّر إرسال الرسالة الآن. حاول مرة أخرى لاحقاً.' : 'We could not submit your message. Please try again later.' });
    } finally {
      setBusy(false);
    }
  };

  const fieldClass = 'mt-2 w-full rounded-xl border border-[#CBD6E2] bg-white px-4 py-3 text-sm text-[#172B3A] outline-none transition focus:border-[#168BC5] focus:ring-2 focus:ring-[#168BC5]/15';
  return (
    <section className="mx-auto max-w-2xl">
      <div className="mb-7 flex items-center gap-3">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E8F4FB] text-[#168BC5]"><Mail className="h-6 w-6" /></span>
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#168BC5]">SOCIVA</p>
          <h1 className="text-2xl font-bold text-[#10243A]">{isAr ? 'تواصل معنا' : 'Contact us'}</h1>
        </div>
      </div>
      <p className="mb-4 text-sm leading-7 text-[#607286]">{isAr ? 'أرسل استفسارك أو ملاحظتك حول خدمات SOCIVA. هذه القناة لمراسلة فريق المشروع وليست قناة رسمية للمؤسسة العامة للضمان الاجتماعي.' : 'Send a question or feedback about SOCIVA. This channel reaches the project team and is not an official Social Security Corporation service channel.'}</p>
      <div className="mb-6 rounded-xl border border-[#E8D8B8] bg-[#FFFBF2] px-4 py-3 text-xs leading-6 text-[#6B542B]">
        {isAr ? 'تنبيه لحماية خصوصيتك: لا ترسل رقمك الوطني أو كلمة مرورك أو رموز التحقق أو صور الوثائق الشخصية عبر هذا النموذج. للاستفسارات والمعاملات الرسمية، استخدم قنوات المؤسسة العامة للضمان الاجتماعي.' : 'Privacy notice: Do not send your National ID, passwords, verification codes, or personal document images through this form. Use official Social Security Corporation channels for official enquiries and transactions.'}
      </div>
      <form onSubmit={submit} className="space-y-5 rounded-2xl border border-[#DCE4EC] bg-white p-5 shadow-sm sm:p-7">
        <label className="block text-sm font-semibold text-[#243B50]">{isAr ? 'الاسم' : 'Name'}<input required maxLength={100} autoComplete="name" value={name} onChange={e => setName(e.target.value)} className={fieldClass} /></label>
        <label className="block text-sm font-semibold text-[#243B50]">{isAr ? 'البريد الإلكتروني' : 'Email'}<input required type="email" maxLength={254} autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} className={fieldClass} /></label>
        <label className="block text-sm font-semibold text-[#243B50]">{isAr ? 'الموضوع' : 'Subject'}<input required maxLength={160} value={subject} onChange={e => setSubject(e.target.value)} className={fieldClass} /></label>
        <label className="block text-sm font-semibold text-[#243B50]">{isAr ? 'الرسالة' : 'Message'}<textarea required minLength={10} maxLength={5000} rows={6} value={message} onChange={e => setMessage(e.target.value)} className={fieldClass + ' resize-y'} /></label>
        {feedback && <p role="status" className={`rounded-xl px-4 py-3 text-sm ${feedback.ok ? 'bg-emerald-50 text-emerald-800' : 'bg-rose-50 text-rose-700'}`}>{feedback.text}</p>}
        <button disabled={busy} type="submit" className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#10243A] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#176B87] disabled:cursor-wait disabled:opacity-60"><Send className="h-4 w-4" />{busy ? (isAr ? 'جارٍ الإرسال...' : 'Sending...') : (isAr ? 'إرسال الرسالة' : 'Send message')}</button>
      </form>
    </section>
  );
}
