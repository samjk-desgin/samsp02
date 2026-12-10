import { useEffect, useState } from 'react';
import { ArrowUpRight, BriefcaseBusiness, HeartHandshake, UserRound, ShieldCheck } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { MembershipType, PageId, UserRole } from '../types/socialSecurity';

interface AccountPageProps {
  onNavigate: (page: PageId) => void;
  onOpenCalculatorWith: (membership: MembershipType, wageInput: string) => void;
}

const ROLE_STORAGE_KEY = 'sociva_selected_role';

export function AccountPage({ onNavigate, onOpenCalculatorWith }: AccountPageProps) {
  const { language } = useLanguage();
  const isAr = language === 'ar';
  const [role, setRole] = useState<UserRole | null>(() => {
    try {
      const saved = window.localStorage.getItem(ROLE_STORAGE_KEY);
      return saved === 'employee' || saved === 'retiree' || saved === 'voluntary_subscriber' ? saved : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    if (!role) return;
    try {
      window.localStorage.setItem(ROLE_STORAGE_KEY, role);
    } catch {
      // Role selection remains usable for this session if storage is unavailable.
    }
  }, [role]);

  const roles: { id: UserRole; title: string; description: string; icon: typeof UserRound }[] = [
    {
      id: 'employee',
      title: isAr ? 'موظف مشمول إلزامياً' : 'Mandatory employee',
      description: isAr ? 'تابع اشتراكاتك وحصتك وحصة صاحب العمل، واستكشف سيناريوهاتك المستقبلية.' : 'Review your contributions, employee and employer shares, and future scenarios.',
      icon: BriefcaseBusiness,
    },
    {
      id: 'retiree',
      title: isAr ? 'متقاعد' : 'Retiree',
      description: isAr ? 'تعرّف على الخدمات والمعلومات التقاعدية، مع إبقاء أي تقدير معاش قيد التحقق القانوني.' : 'Explore retirement information and services; pension estimates remain subject to legal verification.',
      icon: HeartHandshake,
    },
    {
      id: 'voluntary_subscriber',
      title: isAr ? 'مشترك اختيارياً' : 'Voluntary subscriber',
      description: isAr ? 'تابع اشتراكك الشهري والسنوي وقارن سيناريوهات الاستمرار.' : 'Review monthly and annual contributions and compare continuation scenarios.',
      icon: UserRound,
    },
  ];

  const services = role === 'retiree'
    ? [
        { title: isAr ? 'مراجعة المعلومات والأهلية الأولية' : 'Review information and preliminary eligibility', page: 'eligibility' as PageId, detail: isAr ? 'مراجعة بيانات العمر ومدة الاشتراك؛ النتيجة ليست قراراً رسمياً.' : 'Review age and contribution history; this is not an official decision.' },
        { title: isAr ? 'التخطيط والسيناريوهات' : 'Planning and scenarios', page: 'planner' as PageId, detail: isAr ? 'قارن مدد الاشتراك والأجور الافتراضية دون احتساب معاش رسمي.' : 'Compare contribution periods and assumed wages without calculating an official pension.' },
        { title: isAr ? 'دليل الضمان والإجراءات' : 'Social Security guide and procedures', page: 'guide' as PageId, detail: isAr ? 'اقرأ الإرشادات وتابع الروابط الرسمية للمؤسسة.' : 'Read guidance and follow official Corporation links.' },
        { title: isAr ? 'مراجعة تقدير المعاش' : 'Pension estimate review', page: 'planner' as PageId, detail: isAr ? 'قيد التحقق القانوني — لا يتم عرض مبلغ معاش تقديري قبل توثيق المعادلة والشروط النافذة.' : 'Pending legal verification — no pension amount is shown until the applicable formula and conditions are verified.', disabled: true },
      ]
    : [
        { title: isAr ? 'حاسبة الاشتراكات' : 'Contribution calculator', page: 'calculator' as PageId, detail: isAr ? 'احسب الاشتراكات الشهرية والسنوية لفرع الشيخوخة والعجز والوفاة فقط.' : 'Calculate monthly and annual contributions for the Old-Age, Disability and Death branch only.' },
        { title: isAr ? 'فحص الأهلية المبدئي' : 'Preliminary eligibility check', page: 'eligibility' as PageId, detail: isAr ? 'راجع العمر ومدة الاشتراك والبيانات الأولية.' : 'Review age, contribution months, and preliminary information.' },
        { title: isAr ? 'التخطيط التقاعدي' : 'Retirement planner', page: 'planner' as PageId, detail: isAr ? 'قارن سيناريوهات مستقبلية توضيحية.' : 'Compare illustrative future scenarios.' },
      ];

  const openService = (page: PageId) => {
    if (page === 'calculator') {
      const membership = role === 'voluntary_subscriber'
        ? MembershipType.VOLUNTARY_SUBSCRIBER
        : MembershipType.MANDATORY_EMPLOYEE;
      onOpenCalculatorWith(membership, '1000');
      return;
    }
    onNavigate(page);
  };

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <header className="space-y-2">
        <p className="text-xs font-semibold text-[#176B87]">{isAr ? 'مساحة الأفراد' : 'Individual workspace'}</p>
        <h1 className="text-2xl font-bold text-[#10243A] sm:text-3xl">{isAr ? 'اختر صفتك للاستفادة من خدمات SOCIVA' : 'Choose your profile for SOCIVA services'}</h1>
        <p className="max-w-3xl text-sm leading-7 text-[#4B6073]">{isAr ? 'تُستخدم الصفة لتخصيص الخدمات الظاهرة لك. يمكنك تغييرها لاحقاً.' : 'Your profile helps tailor the services shown to you. You can change it at any time.'}</p>
      </header>

      <section className="grid gap-4 md:grid-cols-3" aria-label={isAr ? 'أنواع المستخدمين' : 'User profiles'}>
        {roles.map(({ id, title, description, icon: Icon }) => {
          const selected = role === id;
          return (
            <button key={id} type="button" onClick={() => setRole(id)} aria-pressed={selected}
              className={`flex h-full flex-col gap-3 rounded-xl border p-5 text-start transition hover:-translate-y-0.5 hover:shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#176B87] ${selected ? 'border-[#176B87] bg-[#F1F8FB] ring-1 ring-[#176B87]' : 'border-[#DCE4EC] bg-white'}`}>
              <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#EAF4F8] text-[#176B87]"><Icon className="h-5 w-5" /></span>
              <span className="font-bold text-[#10243A]">{title}</span>
              <span className="text-xs leading-6 text-[#52677A]">{description}</span>
              <span className="mt-auto text-xs font-semibold text-[#176B87]">{selected ? (isAr ? 'تم الاختيار' : 'Selected') : (isAr ? 'اختيار هذه الصفة' : 'Choose this profile')}</span>
            </button>
          );
        })}
      </section>

      {role && (
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-[#176B87]" />
            <h2 className="text-lg font-bold text-[#10243A]">{isAr ? 'الخدمات المناسبة لملفك' : 'Services for your profile'}</h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {services.map((service) => (
              <button key={service.title} type="button" onClick={() => openService(service.page)} disabled={'disabled' in service && service.disabled}
                className="flex items-start justify-between gap-4 rounded-lg border border-[#DCE4EC] bg-white p-5 text-start transition hover:border-[#176B87] hover:shadow-sm disabled:cursor-not-allowed disabled:bg-[#F8FAFC] disabled:opacity-80">
                <span className="space-y-1">
                  <span className="block text-sm font-bold text-[#10243A]">{service.title}</span>
                  <span className="block text-xs leading-6 text-[#5A6F82]">{service.detail}</span>
                  {'disabled' in service && service.disabled && <span className="mt-2 inline-block rounded bg-[#FFF6DF] px-2 py-1 text-[10px] font-semibold text-[#8A6500]">{isAr ? 'قيد التحقق القانوني' : 'Pending legal verification'}</span>}
                </span>
                {!('disabled' in service && service.disabled) && <ArrowUpRight className="mt-0.5 h-4 w-4 shrink-0 text-[#176B87]" />}
              </button>
            ))}
          </div>
        </section>
      )}

      <aside className="rounded-lg border border-[#E7DDBD] bg-[#FFFCF4] p-4 text-xs leading-6 text-[#69521E]">
        <strong>{isAr ? 'ملاحظة حول الحساب:' : 'Account status:'}</strong>{' '}
        {isAr
          ? 'اختيار الصفة هنا يحفظ تفضيلك على هذا الجهاز فقط، ولا ينشئ حساب دخول أو يخزن بيانات شخصية. التسجيل الآمن وحفظ البيانات بين الأجهزة يحتاجان إلى إعداد خدمة مصادقة وقاعدة بيانات موثوقة قبل تفعيلهما.'
          : 'This profile choice is saved only on this device. It does not create login credentials or store personal data. Secure sign-in and cross-device data storage require a trusted authentication and database service to be configured first.'}
      </aside>
    </div>
  );
}
