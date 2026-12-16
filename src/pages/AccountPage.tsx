import { useEffect, useState } from 'react';
import {
  ArrowUpLeft, ArrowUpRight, BadgeCheck, BriefcaseBusiness, Calculator,
  CalendarClock, ChartNoAxesCombined, CircleHelp,
  ExternalLink, FileClock, HeartHandshake, RefreshCw, ShieldCheck, UserRound, Wallet,
} from 'lucide-react';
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
      // Keep the selected profile available for this session.
    }
  }, [role]);

  const roles: { id: UserRole; title: string; short: string; description: string; icon: typeof UserRound }[] = [
    {
      id: 'employee',
      title: isAr ? 'موظف' : 'Employee',
      short: isAr ? 'موظف مشمول إلزامياً' : 'Mandatory employee',
      description: isAr ? 'تابع حصتك من الاشتراك وافهم أثر الأجر ومدة الشمول على تخطيطك.' : 'Understand your contribution share and how wages and coverage periods affect your planning.',
      icon: BriefcaseBusiness,
    },
    {
      id: 'retiree',
      title: isAr ? 'متقاعد' : 'Retiree',
      short: isAr ? 'متقاعد' : 'Retiree',
      description: isAr ? 'اعثر على المعلومات والإرشادات المتعلقة بالمنافع والخدمات التقاعدية.' : 'Find guidance and information about retirement benefits and services.',
      icon: HeartHandshake,
    },
    {
      id: 'voluntary_subscriber',
      title: isAr ? 'مشترك اختيارياً' : 'Voluntary subscriber',
      short: isAr ? 'مشترك اختيارياً' : 'Voluntary subscriber',
      description: isAr ? 'استكشف قيمة الاشتراك والسيناريوهات الممكنة للاستمرار.' : 'Explore contribution amounts and possible continuation scenarios.',
      icon: UserRound,
    },
  ];

  const serviceItems = role === 'retiree'
    ? [
        { title: isAr ? 'معلومات الأهلية' : 'Eligibility information', detail: isAr ? 'راجع المعلومات الأولية والشروط المنشورة، دون اعتبارها قراراً رسمياً.' : 'Review preliminary information and published conditions; this is not an official decision.', page: 'eligibility' as PageId, icon: BadgeCheck, tag: isAr ? 'معلومات وإرشاد' : 'Guidance' },
        { title: isAr ? 'التخطيط والسيناريوهات' : 'Planning and scenarios', detail: isAr ? 'قارن افتراضات مختلفة لمدة الاشتراك والأجر.' : 'Compare different assumed contribution periods and wages.', page: 'planner' as PageId, icon: ChartNoAxesCombined, tag: isAr ? 'أداة تفاعلية' : 'Interactive tool' },
        { title: isAr ? 'دليل الخدمات والإجراءات' : 'Services and procedures guide', detail: isAr ? 'تعرّف على الخطوات والروابط الرسمية ذات الصلة.' : 'Explore steps and relevant official links.', page: 'guide' as PageId, icon: FileClock, tag: isAr ? 'دليل' : 'Guide' },
      ]
    : [
        { title: isAr ? 'حاسبة الاشتراكات' : 'Contribution calculator', detail: isAr ? 'احسب الاشتراكات الشهرية والسنوية لفرع الشيخوخة والعجز والوفاة فقط.' : 'Estimate monthly and annual contributions for the Old-Age, Disability and Death branch only.', page: 'calculator' as PageId, icon: Calculator, tag: isAr ? 'حاسبة' : 'Calculator' },
        { title: isAr ? 'فحص الأهلية المبدئي' : 'Preliminary eligibility check', detail: isAr ? 'راجع معلومات العمر ومدة الاشتراك وفق البيانات التي تدخلها.' : 'Review age and contribution-period information based on your inputs.', page: 'eligibility' as PageId, icon: BadgeCheck, tag: isAr ? 'فحص أولي' : 'Initial check' },
        { title: isAr ? 'التخطيط التقاعدي' : 'Retirement planning', detail: isAr ? 'قارن سيناريوهات مستقبلية توضيحية دون إصدار تقدير معاش رسمي.' : 'Compare illustrative future scenarios without issuing an official pension estimate.', page: 'planner' as PageId, icon: ChartNoAxesCombined, tag: isAr ? 'تخطيط' : 'Planning' },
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

  const Arrow = isAr ? ArrowUpLeft : ArrowUpRight;
  const activeRole = roles.find((item) => item.id === role);

  return (
    <div className="mx-auto max-w-6xl space-y-7 sm:space-y-9">
      <section className="relative isolate overflow-hidden rounded-3xl bg-[#10243A] px-6 py-8 text-white shadow-[0_18px_50px_rgba(16,36,58,0.13)] sm:px-9 sm:py-10">
        <div aria-hidden="true" className="pointer-events-none absolute -end-16 -top-28 h-72 w-72 rounded-full border-[42px] border-white/[0.045]" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-32 start-[38%] h-64 w-64 rounded-full bg-[#168BC5]/20 blur-3xl" />
        <div className="relative flex flex-col justify-between gap-7 md:flex-row md:items-end">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.07] px-3 py-1.5 text-[11px] font-semibold tracking-wide text-[#B9E4FA]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#64C6A5]" />
              {isAr ? 'مساحة الأفراد · الضمان الاجتماعي الأردني' : 'INDIVIDUAL SPACE · JORDAN SOCIAL SECURITY'}
            </div>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              {isAr ? 'خدماتك، بصورة أوضح.' : 'Your services, made clearer.'}
            </h1>
            <p className="max-w-xl text-sm leading-7 text-slate-300 sm:text-base">
              {isAr
                ? 'مساحة منظمة تساعدك على الوصول إلى الحاسبات والإرشادات والتخطيط، بحسب صفتك.'
                : 'A focused space for calculators, guidance, and planning tools based on your profile.'}
            </p>
          </div>
          <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.07] p-3 md:min-w-[230px]">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#168BC5]/20 text-[#8CCDF5]">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <span className="min-w-0">
              <span className="block text-xs font-semibold text-white">{isAr ? 'معلومات توعوية' : 'Informational tools'}</span>
              <span className="mt-1 block text-[11px] leading-5 text-slate-300">{isAr ? 'ليست بديلاً عن خدمات المؤسسة الرسمية' : 'Not a replacement for official services'}</span>
            </span>
          </div>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-[0.85fr_1.4fr]">
        <div className="space-y-4">
          <div className="space-y-1">
            <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#168BC5]">{isAr ? 'اختيار الصفة' : 'CHOOSE YOUR PROFILE'}</p>
            <h2 className="text-xl font-bold text-[#10243A]">{isAr ? 'كيف تستفيد من SOCIVA؟' : 'How do you use SOCIVA?'}</h2>
            <p className="text-sm leading-6 text-[#607286]">{isAr ? 'اختر صفتك لعرض الأدوات والإرشادات الأقرب لاحتياجك. يمكنك تغييرها متى شئت.' : 'Choose your profile to see the tools and guidance most relevant to you. You can change it at any time.'}</p>
          </div>
          <div className="space-y-2.5">
            {roles.map(({ id, title, short, description, icon: Icon }) => {
              const selected = role === id;
              return (
                <button key={id} type="button" onClick={() => setRole(id)} aria-pressed={selected}
                  className={`group flex w-full items-start gap-3 rounded-2xl border p-4 text-start transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#168BC5] ${selected ? 'border-[#168BC5] bg-[#EFF8FC] shadow-[0_8px_24px_rgba(22,139,197,0.09)]' : 'border-[#E0E7EF] bg-white hover:border-[#A8C9DB] hover:bg-[#FBFDFF]'}`}>
                  <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${selected ? 'bg-[#D9EFF9] text-[#0875A8]' : 'bg-[#F0F4F8] text-[#607286]'}`}><Icon className="h-5 w-5" /></span>
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-[#10243A]">{title}</span>
                      {selected && <span className="rounded-full bg-[#D8F1E8] px-2 py-0.5 text-[10px] font-bold text-[#167A5A]">{isAr ? 'ملفك الحالي' : 'Current profile'}</span>}
                    </span>
                    <span className="mt-1 block text-xs leading-5 text-[#607286]">{description}</span>
                  </span>
                  <span className={`mt-1 h-4 w-4 shrink-0 rounded-full border-2 ${selected ? 'border-[#168BC5] bg-[#168BC5] shadow-[inset_0_0_0_3px_white]' : 'border-[#C7D2DE]'}`} />
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="space-y-1">
              <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#168BC5]">{isAr ? 'مركز الخدمات' : 'SERVICE CENTER'}</p>
              <h2 className="text-xl font-bold text-[#10243A]">{isAr ? 'أدوات وخدمات متاحة' : 'Tools and services'}</h2>
            </div>
            {role && <span className="rounded-full bg-[#EAF4F8] px-3 py-1.5 text-xs font-semibold text-[#176B87]">{activeRole?.short}</span>}
          </div>

          {!role ? (
            <div className="flex min-h-[310px] flex-col items-center justify-center rounded-2xl border border-dashed border-[#C8D6E2] bg-white px-6 py-10 text-center">
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EFF6FA] text-[#168BC5]"><UserRound className="h-7 w-7" /></span>
              <h3 className="mt-4 text-base font-bold text-[#10243A]">{isAr ? 'ابدأ باختيار صفتك' : 'Start by choosing your profile'}</h3>
              <p className="mt-2 max-w-sm text-sm leading-6 text-[#607286]">{isAr ? 'ستظهر هنا الخدمات المناسبة لك بعد اختيار موظف أو متقاعد أو مشترك اختيارياً.' : 'Relevant services will appear here once you select employee, retiree, or voluntary subscriber.'}</p>
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {serviceItems.map(({ title, detail, page, icon: Icon, tag }) => (
                <button key={page} type="button" onClick={() => openService(page)}
                  className="group flex min-h-[176px] flex-col rounded-2xl border border-[#E0E7EF] bg-white p-5 text-start shadow-[0_2px_8px_rgba(16,36,58,0.025)] transition-all hover:-translate-y-0.5 hover:border-[#A8C9DB] hover:shadow-[0_12px_30px_rgba(16,36,58,0.08)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#168BC5]">
                  <span className="flex w-full items-center justify-between">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EAF4F8] text-[#168BC5]"><Icon className="h-5 w-5" /></span>
                    <Arrow className="h-4 w-4 text-[#91A4B5] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#168BC5]" />
                  </span>
                  <span className="mt-4 block text-sm font-bold text-[#10243A]">{title}</span>
                  <span className="mt-1 block text-xs leading-6 text-[#607286]">{detail}</span>
                  <span className="mt-auto pt-3 text-[10px] font-bold text-[#168BC5]">{tag}</span>
                </button>
              ))}
            </div>
          )}

          {role === 'voluntary_subscriber' && (
            <div className="flex items-start gap-3 rounded-2xl border border-[#D8E8F1] bg-[#F4FAFD] p-4">
              <CalendarClock className="mt-0.5 h-5 w-5 shrink-0 text-[#168BC5]" />
              <p className="text-xs leading-6 text-[#496477]">{isAr ? 'يمكن تطوير مساحة مخصصة لمراجعة فجوات الاشتراك والسيناريوهات الاختيارية بعد توثيق قواعدها القانونية الأردنية.' : 'A dedicated contribution-gap and voluntary-scenario workspace can be added after its Jordanian legal rules are verified.'}</p>
            </div>
          )}
          {role === 'retiree' && (
            <div className="flex items-start gap-3 rounded-2xl border border-[#F0E4C5] bg-[#FFFCF4] p-4">
              <CircleHelp className="mt-0.5 h-5 w-5 shrink-0 text-[#A47A22]" />
              <p className="text-xs leading-6 text-[#715A2C]">{isAr ? 'أي تقدير لقيمة المعاش أو قرار الاستحقاق يبقى غير متاح حتى التحقق من المعادلات والشروط القانونية النافذة.' : 'Pension amounts and entitlement decisions remain unavailable until applicable legal formulas and conditions are verified.'}</p>
            </div>
          )}
        </div>
      </section>

      {role === 'retiree' && (
        <section className="space-y-4 rounded-2xl border border-[#DCE6EE] bg-white p-5 shadow-[0_4px_18px_rgba(16,36,58,0.035)] sm:p-6">
          <div className="space-y-1">
            <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#168BC5]">{isAr ? 'مصادر مخصصة للمتقاعدين' : 'RETIREE RESOURCES'}</p>
            <h2 className="text-lg font-bold text-[#10243A]">{isAr ? 'أدلة وخدمات من مؤسسة الضمان' : 'Guides and services from the SSC'}</h2>
            <p className="text-xs leading-6 text-[#607286]">{isAr ? 'روابط إلى أدلة رسمية تساعدك على فهم الإجراءات. تقديم الطلبات والاطلاع على بياناتك يتم حصراً عبر بوابة المؤسسة.' : 'Official guides to help you understand the process. Applications and personal records remain available only through the SSC portal.'}</p>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            <a href="https://www.ssc.gov.jo/wp-content/uploads/2024/05/%D8%A2%D9%84%D9%8A%D8%A9-%D8%AA%D9%82%D8%AF%D9%8A%D9%85-%D8%B7%D9%84%D8%A8-%D8%AA%D8%AE%D8%B5%D9%8A%D8%B5-%D8%B1%D8%A7%D8%AA%D8%A8-%D8%A7%D9%84%D8%B4%D9%8A%D8%AE%D9%88%D8%AE%D8%A9-%D8%A3%D9%88-%D8%A7%D9%84%D9%85%D8%A8%D9%83%D8%B1-%D9%88%D8%AA%D8%A8%D9%84%D8%BA-%D8%A7%D9%84%D9%82%D8%B1%D8%A7%D8%B1-%D8%A7%D9%84%D9%83%D8%AA%D8%B1%D9%88%D9%86%D9%8A%D8%A7.pdf" target="_blank" rel="noreferrer" className="group flex min-h-[92px] items-center justify-between gap-3 rounded-xl border border-[#E0E7EF] bg-[#FBFDFF] p-4 transition-colors hover:border-[#A8C9DB] hover:bg-[#F4FAFD] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#168BC5]">
              <span><span className="block text-sm font-bold text-[#10243A]">{isAr ? 'دليل طلب راتب الشيخوخة أو المبكر' : 'Old-age or early-retirement pension guide'}</span><span className="mt-1 block text-[11px] leading-5 text-[#718294]">{isAr ? 'خطوات تقديم الطلب ومتابعة القرار' : 'Application steps and decision follow-up'}</span></span>
              <ExternalLink className="h-4 w-4 shrink-0 text-[#168BC5]" aria-hidden="true" />
            </a>
            <a href="https://www.ssc.gov.jo/wp-content/uploads/2024/08/%D8%A7%D9%84%D8%A7%D8%AD%D8%AA%D8%B3%D8%A7%D8%A8-%D8%A7%D9%84%D8%A7%D9%81%D8%AA%D8%B1%D8%A7%D8%B6%D9%8A-%D9%84%D9%84%D8%B1%D8%A7%D8%AA%D8%A8-%D8%A7%D9%84%D8%AA%D9%82%D8%A7%D8%B9%D8%AF%D9%8A.pdf" target="_blank" rel="noreferrer" className="group flex min-h-[92px] items-center justify-between gap-3 rounded-xl border border-[#E0E7EF] bg-[#FBFDFF] p-4 transition-colors hover:border-[#A8C9DB] hover:bg-[#F4FAFD] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#168BC5]">
              <span><span className="block text-sm font-bold text-[#10243A]">{isAr ? 'دليل الاحتساب الافتراضي للراتب التقاعدي' : 'Virtual pension calculation guide'}</span><span className="mt-1 block text-[11px] leading-5 text-[#718294]">{isAr ? 'شرح خدمة الاحتساب الافتراضي لدى المؤسسة' : 'How the SSC virtual pension calculation service works'}</span></span>
              <ExternalLink className="h-4 w-4 shrink-0 text-[#168BC5]" aria-hidden="true" />
            </a>
          </div>
        </section>
      )}

      <section className="grid gap-3 rounded-2xl border border-[#E0E7EF] bg-white p-5 sm:grid-cols-3 sm:p-6">
        <div className="flex items-start gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F0F4F8] text-[#607286]"><Wallet className="h-4 w-4" /></span>
          <div><h3 className="text-xs font-bold text-[#10243A]">{isAr ? 'الحسابات الشخصية قيد الإعداد' : 'Personal accounts are being prepared'}</h3><p className="mt-1 text-[11px] leading-5 text-[#718294]">{isAr ? 'التسجيل وتسجيل الدخول غير مفعّلين بعد؛ اختيار الصفة فقط يُحفظ على هذا الجهاز.' : 'Sign-up and sign-in are not active yet; only your profile selection is saved on this device.'}</p></div>
        </div>
        <div className="flex items-start gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F0F4F8] text-[#607286]"><RefreshCw className="h-4 w-4" /></span>
          <div><h3 className="text-xs font-bold text-[#10243A]">{isAr ? 'يمكنك التغيير' : 'Flexible profile'}</h3><p className="mt-1 text-[11px] leading-5 text-[#718294]">{isAr ? 'غيّر صفتك لعرض مجموعة خدمات مختلفة.' : 'Change your profile to see a different set of services.'}</p></div>
        </div>
        <div className="flex items-start gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F0F4F8] text-[#607286]"><ShieldCheck className="h-4 w-4" /></span>
          <div><h3 className="text-xs font-bold text-[#10243A]">{isAr ? 'خصوصيتك مهمة' : 'Privacy matters'}</h3><p className="mt-1 text-[11px] leading-5 text-[#718294]">{isAr ? 'لا تدخل الرقم الوطني أو بيانات الدخول الحكومية.' : 'Do not enter your national ID or government login credentials.'}</p></div>
        </div>
      </section>
      <section className="space-y-4 rounded-2xl border border-[#DCE6EE] bg-white p-5 shadow-[0_4px_18px_rgba(16,36,58,0.035)] sm:p-6">
        <div className="space-y-1">
          <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#168BC5]">{isAr ? 'القنوات الرسمية' : 'OFFICIAL CHANNELS'}</p>
          <h2 className="text-lg font-bold text-[#10243A]">{isAr ? 'أنجز معاملاتك من مصدرها الرسمي' : 'Use the official source for your transactions'}</h2>
          <p className="text-xs leading-6 text-[#607286]">{isAr ? 'للاطلاع على بياناتك أو تنفيذ معاملة فعلية، انتقل إلى المؤسسة العامة للضمان الاجتماعي. SOCIVA لا تستقبل بيانات الدخول ولا تنفذ المعاملات نيابةً عنك.' : 'For personal records or real transactions, use the Social Security Corporation. SOCIVA does not collect your login details or submit transactions on your behalf.'}</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <a href="https://www.ssc.gov.jo/" target="_blank" rel="noreferrer" className="group flex min-h-[76px] items-center justify-between gap-3 rounded-xl border border-[#E0E7EF] bg-[#FBFDFF] p-4 transition-colors hover:border-[#A8C9DB] hover:bg-[#F4FAFD] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#168BC5]">
            <span><span className="block text-sm font-bold text-[#10243A]">{isAr ? 'موقع مؤسسة الضمان' : 'SSC official website'}</span><span className="mt-1 block text-[11px] text-[#718294]">{isAr ? 'الأخبار والتشريعات والخدمات' : 'News, legislation, and services'}</span></span>
            <ExternalLink className="h-4 w-4 shrink-0 text-[#168BC5]" aria-hidden="true" />
          </a>
          <a href="https://eservices.ssc.gov.jo/external/login" target="_blank" rel="noreferrer" className="group flex min-h-[76px] items-center justify-between gap-3 rounded-xl border border-[#E0E7EF] bg-[#FBFDFF] p-4 transition-colors hover:border-[#A8C9DB] hover:bg-[#F4FAFD] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#168BC5]">
            <span><span className="block text-sm font-bold text-[#10243A]">{isAr ? 'بوابة الخدمات الإلكترونية' : 'E-services portal'}</span><span className="mt-1 block text-[11px] text-[#718294]">{isAr ? 'الدخول إلى الخدمات الرسمية' : 'Access official online services'}</span></span>
            <ExternalLink className="h-4 w-4 shrink-0 text-[#168BC5]" aria-hidden="true" />
          </a>
        </div>
      </section>
      <p className="text-center text-[11px] leading-5 text-[#8493A2]">{isAr ? 'SOCIVA منصة مساعدة مستقلة، وليست موقعاً رسمياً أو نظاماً متصلاً بقاعدة بيانات المؤسسة العامة للضمان الاجتماعي.' : 'SOCIVA is an independent assistance platform, not an official website or a system connected to the Social Security Corporation database.'}</p>
    </div>
  );
}
