import { ExternalLink, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { DisclaimerBanner } from '../components/common/DisclaimerBanner';
import { Law2026Comparison } from '../components/guide/Law2026Comparison';
import { useLanguage } from '../context/LanguageContext';
import { GuideArticle } from '../i18n/types';
import { MembershipType, PageId } from '../types/socialSecurity';

type CategoryFilter = 'all' | GuideArticle['category'];

const CATEGORY_TABS: CategoryFilter[] = [
  'all',
  'coverage',
  'contributions',
  'retirement',
  'protection',
  'procedures',
];

export function GuidePage({
  onNavigate,
  onOpenCalculatorWith,
}: {
  onNavigate: (page: PageId) => void;
  onOpenCalculatorWith: (membership: MembershipType, wageInput: string) => void;
}) {
  const { t, language } = useLanguage();
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const filteredArticles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return t.guide.articles.filter((article) => {
      const matchesCategory =
        selectedCategory === 'all' || article.category === selectedCategory;
      if (!matchesCategory) return false;
      if (!q) return true;
      const haystack = `${article.title} ${article.summary} ${article.keyPoints.join(
        ' '
      )} ${article.legalNote}`.toLowerCase();
      return haystack.includes(q);
    }).sort((a, b) => {
      if (a.category !== 'retirement' || b.category !== 'retirement') return 0;
      const priority = (id: string) => id === 'old-age-retirement' ? 0 : id === 'early-retirement' ? 1 : 2;
      return priority(a.id) - priority(b.id);
    });
  }, [t.guide.articles, selectedCategory, searchQuery]);

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <p className="text-xs font-bold tracking-[0.08em] text-[#176B87]">{t.guide.kicker}</p>
        <h1 className="headline-balance text-3xl font-extrabold tracking-tight text-[#10243A] sm:text-4xl">
          {t.guide.title}
        </h1>
        <p className="max-w-3xl text-sm leading-relaxed text-[#4B6073]">
          {t.guide.subtitle}
        </p>
      </div>


      {/* Role-based service pathways */}
      <section className="space-y-4" aria-labelledby="guide-pathways-title">
        <div className="space-y-1">
          <h2 id="guide-pathways-title" className="text-xl font-extrabold text-[#10243A]">
            {language === 'ar' ? 'ابدأ من حالتك' : 'Start with your situation'}
          </h2>
          <p className="text-sm leading-relaxed text-[#4B6073]">
            {language === 'ar'
              ? 'مسارات إرشادية للموظف والمشترك اختيارياً والمتقاعد. اختر المسار الأقرب لوضعك للوصول إلى الخدمة المناسبة.'
              : 'Guided pathways for employees, voluntary subscribers, and retirees. Choose the path closest to your situation.'}
          </p>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {([
            {
              id: 'employee',
              title: language === 'ar' ? 'أنا موظف' : 'I am an employee',
              description: language === 'ar'
                ? 'راجع أجرك المسجل، وافهم تفصيل الفروع الاعتيادية وحصة الموظف وصاحب العمل، ثم قارن سيناريوهاتك المستقبلية.'
                : 'Review your recorded wage, understand the standard contribution branches and the separate employee and employer shares, and compare future scenarios.',
              actions: [
                { label: language === 'ar' ? 'حاسبة الاشتراكات' : 'Contribution calculator', membership: MembershipType.MANDATORY_EMPLOYEE },
                { label: language === 'ar' ? 'التخطيط التقاعدي' : 'Retirement planner', page: 'planner' as PageId },
                { label: language === 'ar' ? 'خدمات الضمان عبر التطبيق الرسمي' : 'SSC services in the official app', href: 'https://play.google.com/store/apps/details?id=jo.gov.ssc' },
              ],
            },
            {
              id: 'voluntary',
              title: language === 'ar' ? 'أنا مشترك اختيارياً' : 'I am a voluntary subscriber',
              description: language === 'ar'
                ? 'افهم الاشتراك التوضيحي الذي تتحمله، وراجع الأجر والمدة التي أدخلتها بنفسك، وتحقق من إجراءات الاستمرار عبر المؤسسة.'
                : 'Understand the illustrative contribution you fund, review the wage and period you entered, and verify continuation procedures with the Corporation.',
              actions: [
                { label: language === 'ar' ? 'حاسبة الاشتراكات' : 'Contribution calculator', membership: MembershipType.VOLUNTARY_SUBSCRIBER },
                { label: language === 'ar' ? 'التخطيط التقاعدي' : 'Retirement planner', page: 'planner' as PageId },
                { label: language === 'ar' ? 'الخدمات الإلكترونية الرسمية' : 'Official e-services', href: 'https://eservices.ssc.gov.jo/specialPages' },
              ],
            },
            {
              id: 'retiree',
              title: language === 'ar' ? 'أنا متقاعد أو أستعد للتقاعد' : 'I am retired or preparing to retire',
              description: language === 'ar'
                ? 'استخدم الدليل الرسمي لمعرفة آلية تقديم الطلب، وجهّز أسئلتك ومستنداتك قبل مراجعة قنوات المؤسسة. لا تعرض SOCIVA قراراً أو راتباً تقاعدياً رسمياً.'
                : 'Use the official guide to understand the application process and prepare questions and documents before contacting the Corporation. SOCIVA does not issue official pension decisions or amounts.',
              actions: [
                { label: language === 'ar' ? 'فحص مبدئي' : 'Preliminary check', page: 'eligibility' as PageId },
                { label: language === 'ar' ? 'طلب راتب التقاعد والخدمات الإلكترونية' : 'Retirement applications and e-services', href: 'https://eservices.ssc.gov.jo/specialPages' },
                { label: language === 'ar' ? 'الحاسبة الافتراضية للراتب التقاعدي' : 'Virtual pension calculator', href: 'https://play.google.com/store/apps/details?id=jo.gov.ssc' },
              ],
            },
          ]).map((pathway) => (
            <article key={pathway.id} className="flex flex-col gap-4 rounded-2xl border border-[#DCE4EC] bg-white p-5 shadow-[0_5px_22px_rgba(16,36,58,0.045)]">
              <div className="space-y-2">
                <h3 className="text-base font-bold text-[#10243A]">{pathway.title}</h3>
                <p className="text-sm leading-relaxed text-[#4B6073]">{pathway.description}</p>
              </div>
              <div className="mt-auto flex flex-wrap gap-2">
                {pathway.actions.map((action) => (
                  <button key={action.label} type="button" onClick={() => {
                      if ('membership' in action && action.membership) {
                        onOpenCalculatorWith(action.membership, '1000');
                      } else if ('page' in action && action.page) {
                        onNavigate(action.page);
                      } else if ('href' in action && action.href) {
                        window.open(action.href, '_blank', 'noopener,noreferrer');
                      }
                    }}
                    className="min-h-[38px] rounded-md border border-[#CBD6E2] bg-[#F4F7FA] px-3 py-2 text-xs font-semibold text-[#176B87] transition-colors hover:border-[#176B87] hover:bg-white">
                    {action.label}
                  </button>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>

      <div className="rounded-2xl border border-[#B9D9E8] bg-[#EFF8FC] p-4 text-sm leading-relaxed text-[#24485B]">
        <p className="font-bold">{language === 'ar' ? 'قبل أن تبدأ' : 'Before you continue'}</p>
        <p className="mt-1">
          {language === 'ar'
            ? 'SOCIVA منصة إرشادية مستقلة وليست بوابة المؤسسة. لا تدخل رقمك الوطني أو كلمة مرورك الحكومية هنا. تنفيذ المعاملات وتأكيد بيانات الاشتراك يكون حصراً عبر قنوات المؤسسة العامة للضمان الاجتماعي الرسمية.'
            : 'SOCIVA is an independent guidance platform, not the Corporation portal. Do not enter your National ID or government password here. Transactions and confirmation of contribution records must be completed through official SSC channels.'}
        </p>
      </div>

      <section
        className="space-y-4 rounded-2xl border border-[#CFE1E8] bg-[#F5FAFC] p-5"
        aria-labelledby="coverage-bylaw-2026-title"
      >
        <div className="space-y-1">
          <h2 id="coverage-bylaw-2026-title" className="text-lg font-bold text-[#10243A]">
            {language === 'ar' ? 'نظام الشمول المعدّل رقم 90 لسنة 2026 — نافذ' : 'Amended Coverage Bylaw No. 90 of 2026 — In force'}
          </h2>
          <p className="text-sm leading-relaxed text-[#4B6073]">
            {language === 'ar'
              ? 'هذا نظام نافذ ومختلف عن مشروع تعديل قانون الضمان الذي أقره مجلس النواب في ديسمبر 2026. نُشر نظام الشمول في الجريدة الرسمية وأعلنت المؤسسة نفاذه في 12 تشرين الثاني 2026.'
              : 'This is an enacted bylaw, separate from the Social Security Law amendment bill passed by the Lower House in December 2026. The Coverage Bylaw was published in the Official Gazette, and the SSC announced its commencement on 12 November 2026.'}
          </p>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          <details className="rounded-xl border border-[#DCE4EC] bg-white p-4">
            <summary className="cursor-pointer text-sm font-bold text-[#10243A]">
              {language === 'ar' ? 'العاملون لحسابهم الخاص في مهن وحرف محددة' : 'Self-employed people in specified professions and crafts'}
            </summary>
            <p className="mt-2 text-sm leading-relaxed text-[#4B6073]">
              {language === 'ar'
                ? 'تقرر المادة 46 شمول فئات محددة إلزامياً، ومنها الزراعة والإنشاءات والنقل والسياحة والخدمات العامة والصيانة والفنون والإنتاج الإعلامي، وفق شروط النظام والتعليمات التنفيذية. شرائح 10% و25% و50% و75% و100% هي نسب من اشتراك تأمين الشيخوخة وحده، وليست من مجموع تأمين الشيخوخة والعجز والوفاة. وتضاف اشتراكات العجز والوفاة بنسبة 1%، وتطبق بقية التأمينات بحسب الفئة.'
                : 'Article 46 provides mandatory coverage for specified categories, including agriculture, construction, transport, tourism, general services and maintenance, arts and media production, subject to the bylaw and implementing instructions. The 10%, 25%, 50%, 75% and 100% tiers are percentages of the old-age insurance contribution only—not combined OADD. A separate 1% disability-and-death contribution is payable, and other insurance branches apply according to the category.'}
            </p>
          </details>
          <details className="rounded-xl border border-[#DCE4EC] bg-white p-4">
            <summary className="cursor-pointer text-sm font-bold text-[#10243A]">
              {language === 'ar' ? 'أثر الشرائح على مدة الاشتراك والمنافع' : 'How tiers affect contribution periods and benefits'}
            </summary>
            <p className="mt-2 text-sm leading-relaxed text-[#4B6073]">
              {language === 'ar'
                ? 'وفق المادة 47/ج، تُحتسب مدة الشمول كاملة ضمن مدد الاشتراك اللازمة لاستحقاق المنافع، لكن تُحتسب نسبة من المدة بما يتناسب مع الشريحة عند حساب راتب الشيخوخة والتقاعد المبكر وبعض التعويضات ومنافع العجز والوفاة. لذلك لا يجوز اعتبار أشهر الشريحة الجزئية مماثلة تماماً لأشهر الاشتراك الكامل عند تقدير قيمة المنفعة.'
                : 'Under Article 47(c), the full coverage period counts toward the contribution periods required for benefits, but a tier-weighted portion is used to calculate old-age and early-retirement pensions and specified lump-sum, disability and death benefits. Months under a partial tier must therefore not be treated as fully equivalent to full-rate months when estimating benefit amounts.'}
            </p>
          </details>
          <details className="rounded-xl border border-[#DCE4EC] bg-white p-4">
            <summary className="cursor-pointer text-sm font-bold text-[#10243A]">
              {language === 'ar' ? 'الانتقال من الاشتراك الاختياري إلى الإلزامي بأجر أقل' : 'Moving from voluntary to lower-paid mandatory coverage'}
            </summary>
            <p className="mt-2 text-sm leading-relaxed text-[#4B6073]">
              {language === 'ar'
                ? 'تسمح المادة 35/هـ للمشترك اختيارياً الذي يلتحق بعمل إلزامي بأجر خاضع للاقتطاع أقل من أجره الاختياري بالمحافظة على الأجر السابق، من خلال دفع فروقات اشتراك الشيخوخة والعجز والوفاة عن الفرق بين الأجرين. وتبقى المنشأة ملتزمة باشتراكاتها الإلزامية. لا تحسب SOCIVA هذه الفروقات حالياً.'
                : 'Article 35(e) allows a voluntary subscriber who takes covered mandatory employment at a lower insurable wage to preserve the previous insured wage by paying the OADD contribution difference between the two wages. The employer remains responsible for its mandatory contributions. SOCIVA does not calculate this top-up yet.'}
            </p>
          </details>
          <details className="rounded-xl border border-[#DCE4EC] bg-white p-4">
            <summary className="cursor-pointer text-sm font-bold text-[#10243A]">
              {language === 'ar' ? 'زيادات الأجر الاختياري والعودة بعد الانقطاع' : 'Voluntary wage increases and returning after a coverage gap'}
            </summary>
            <p className="mt-2 text-sm leading-relaxed text-[#4B6073]">
              {language === 'ar'
                ? 'عدّل النظام أسس تحديد الأجر عند العودة بعد الانقطاع وزيادة الأجر للمشترك اختيارياً، وربط النسب بتعليمات يصدرها المدير العام. تبقى الزيادة السنوية ضمن سقف 10%، ولا تتجاوز زيادات العودة بعد الانقطاع عشر زيادات وفق المادة 33. لذلك لا تفترض الحاسبة أن كل مشترك يستطيع تطبيق زيادة تلقائية ثابتة.'
                : 'The bylaw revised how wages are set when coverage resumes after a gap and when a voluntary subscriber requests a wage increase, linking the applicable percentage to instructions issued by the Director General. The annual increase remains capped at 10%, and increases reflecting years of interruption under Article 33 are limited to ten increments. The calculator therefore does not assume every subscriber can apply a fixed automatic increase.'}
            </p>
          </details>
          <details className="rounded-xl border border-[#DCE4EC] bg-white p-4">
            <summary className="cursor-pointer text-sm font-bold text-[#10243A]">
              {language === 'ar' ? 'مقدمو خدمات النقل عبر التطبيقات الذكية' : 'Transport-service providers using smart applications'}
            </summary>
            <p className="mt-2 text-sm leading-relaxed text-[#4B6073]">
              {language === 'ar'
                ? 'أضاف النظام أحكاماً لشمول مقدمي خدمات النقل عبر التطبيقات الذكية الذين لا ينطبق عليهم تعريف العامل، وربط تقديم الخدمة بالشمول، كما أجاز للمؤسسة تحديد مدد الاشتراك استناداً إلى قيمة الاشتراكات الفعلية ووفق تعليمات المجلس. لا يصدر SOCIVA حكماً على صفة العامل أو مدة الاشتراك في هذه الحالات.'
                : 'The bylaw adds coverage rules for transport-service providers through smart applications who do not meet the legal definition of a worker, links service permits to coverage, and allows SSC to determine contribution periods from actual contributions under Council instructions. SOCIVA does not determine worker status or contribution periods for these cases.'}
            </p>
          </details>
        </div>
        <div className="rounded-lg border border-[#E7D7B4] bg-[#FFFBF2] p-3 text-xs leading-relaxed text-[#594A2D]">
          {language === 'ar'
            ? 'تنبيه: حاسبة SOCIVA ومستشار التقاعد لا يحسبان شرائح تأمين الشيخوخة الجزئية أو نسبة العجز والوفاة الإضافية أو فروقات الأجر أو مدد شمول العاملين عبر التطبيقات. لا تستخدم النتائج الحالية لهذه الفئات قبل مراجعة المؤسسة.'
            : 'Notice: SOCIVA’s calculator and retirement advisor do not calculate partial old-age tiers, the additional disability-and-death contribution, wage-difference top-ups, or coverage periods for app-based transport providers. Do not use current results for these categories without SSC verification.'}
        </div>
        <a
          href="https://ammanchamber.org.jo/wsimages/4068.pdf"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#176B87] underline underline-offset-4"
        >
          {language === 'ar' ? 'قراءة نص نظام الشمول المعدّل في الجريدة الرسمية (رقم 90 لسنة 2026)' : 'Read the amended Coverage Bylaw text (Bylaw No. 90 of 2026)'}
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </section>

      <section
        className="rounded-2xl border border-[#E7D7B4] bg-[#FFFBF2] p-4 text-sm leading-relaxed text-[#594A2D]"
        aria-labelledby="legislative-status-title"
      >
        <h2 id="legislative-status-title" className="font-bold">
          {language === 'ar' ? 'تحديث تشريعي — 27 كانون الأول 2026' : 'Legislative update — 27 December 2026'}
        </h2>
        <p className="mt-1">
          {language === 'ar'
            ? 'في 27/12/2026 أقرت لجنة العمل والتنمية الاجتماعية في مجلس الأعيان مشروع القانون المعدل لقانون الضمان الاجتماعي لسنة 2026 كما ورد من مجلس النواب، دون أن يعني ذلك نفاذه. ما زال المشروع بحاجة إلى استكمال إقراره في مجلس الأعيان والإجراءات الدستورية، ثم صدوره ونشره في الجريدة الرسمية وفق الأصول. تعتمد SOCIVA أحكام القانون النافذ حالياً، ولا تطبق أي تعديل على الأهلية أو الحسابات قبل ثبوت تاريخ نفاذه رسمياً.'
            : 'On 27 December 2026, the Senate Labour and Social Development Committee approved the 2026 Social Security Amendment Bill as received from the Lower House. This committee approval does not bring the bill into force. The bill must still complete Senate consideration and the remaining constitutional steps before promulgation and publication in the Official Gazette. SOCIVA continues to apply the law currently in force and will not apply amendments to eligibility or calculations before their official commencement is confirmed.'}
        </p>
        <a
          href="https://www.petra.gov.jo/GetSimple/index.php/ar/news/لجنة-العمل-في-الأعيان-تقر-معدل-الضمان-الاجتماعي"
          target="_blank"
          rel="noopener noreferrer"
          className="mt-2 inline-flex items-center gap-1.5 font-semibold text-[#76551A] underline underline-offset-4 hover:text-[#4E3912]"
        >
          {language === 'ar' ? 'بترا: لجنة العمل في الأعيان تقر مشروع التعديل كما ورد من النواب — 27/12/2026' : 'Petra: Senate Labour Committee approves the bill as received from the Lower House — 27 Dec 2026'}
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
        <details className="mt-4 rounded-xl border border-[#E7D7B4] bg-white/70 p-3">
          <summary className="cursor-pointer text-sm font-bold text-[#594A2D]">{language === 'ar' ? 'زيادة الـ40 ديناراً: تفسيران منشوران لم يُحسم أيّهما' : 'JOD 40 increase: two published interpretations remain unresolved'}</summary>
          <div className="mt-3 space-y-3 text-sm leading-relaxed text-[#594A2D]">
            <p>{language === 'ar'
              ? 'تفسير المؤسسة العامة للضمان الاجتماعي المنشور في 23/12/2026: الإبقاء على الزيادة العامة البالغة 40 ديناراً للرواتب التقاعدية التي تقل عن 1,000 دينار.'
              : 'SSC interpretation published on 23 December 2026: retain the JOD 40 general increase for pensions below JOD 1,000.'}</p>
            <a className="inline-flex font-semibold text-[#76551A] underline underline-offset-4" href="https://www.petra.gov.jo/GetSimple/index.php/ar/news/الضمان-الإبقاء-على-الزيادة-البالغة-40-دينارا-لرواتب-تقل-عن-1000-دينار" target="_blank" rel="noopener noreferrer">
              {language === 'ar' ? 'بيان المؤسسة: 40 ديناراً للرواتب التي تقل عن 1,000 دينار' : 'SSC statement: JOD 40 for pensions below JOD 1,000'}
            </a>
            <p>{language === 'ar'
              ? 'تفسير خبير التأمينات موسى الصبيحي المنشور: 40 ديناراً للرواتب التي تقل عن 500 دينار، و20 ديناراً للرواتب من 500 إلى أقل من 1,000 دينار. ويختلف هذا عن تفسير المؤسسة المنشور.'
              : 'Insurance expert Musa Al-Sobaihi’s published interpretation: JOD 40 for pensions below JOD 500, and JOD 20 for pensions from JOD 500 to below JOD 1,000. This differs from the SSC’s published interpretation.'}</p>
            <a className="inline-flex font-semibold text-[#76551A] underline underline-offset-4" href="https://www.assawsana.com/article/742147" target="_blank" rel="noopener noreferrer">
              {language === 'ar' ? 'تفسير موسى الصبيحي: 40 ديناراً دون 500 و20 ديناراً من 500 إلى أقل من 1,000' : 'Musa Al-Sobaihi’s interpretation: JOD 40 below 500 and JOD 20 from 500 to below 1,000'}
            </a>
            <p className="font-semibold">{language === 'ar'
              ? 'لا تعتمد SOCIVA أياً من التفسيرين قبل صدور النص النهائي والتحقق من الصياغة القانونية النافذة.'
              : 'SOCIVA does not adopt either interpretation before the final text is issued and the effective legal wording is verified.'}</p>
          </div>
        </details>
      </section>

      <Law2026Comparison language={language} />

      <section className="space-y-4 rounded-2xl border border-[#DCE4EC] bg-white p-5 shadow-[0_5px_22px_rgba(16,36,58,0.045)]" aria-labelledby="bill-2026-details-title">
        <div className="space-y-1">
          <h2 id="bill-2026-details-title" className="text-lg font-bold text-[#10243A]">
            {language === 'ar' ? 'ماذا يتضمن مشروع تعديل الضمان لعام 2026؟' : 'What does the 2026 Social Security amendment bill cover?'}
          </h2>
          <p className="text-sm leading-relaxed text-[#607286]">
            {language === 'ar'
              ? 'ملخص موضوعي لما أقرّه مجلس النواب وفق التغطية المنشورة لوكالة الأنباء الأردنية بتاريخ 21–23 كانون الأول 2026. هذه معلومات عن مشروع أُقرّ نيابياً وليست بديلاً عن النص النهائي المنشور.'
              : 'A factual summary of the bill passed by the Lower House, based on Jordan News Agency reporting dated 21–23 December 2026. This describes a parliamentary bill, not a substitute for the final enacted text.'}
          </p>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          {[
            {
              title: language === 'ar' ? 'سن التقاعد وطريقة الاحتساب' : 'Retirement age and pension formula',
              body: language === 'ar'
                ? 'تتضمن المادة 34 تعديلات تدريجية على سن التقاعد وعدد الاشتراكات، واحتساب الراتب على أساس آخر 60 اشتراكاً مع نسب مختلفة لأول 1,500 دينار وما زاد عليها. وتوجد أحكام انتقالية واستثناءات؛ كما ظهرت فروقات بين الملخصات الصحفية والنص التفصيلي المنشور، لذلك لا تعتمد SOCIVA رقماً موحداً قبل مطابقة النسخة النهائية.'
                : 'Article 34 includes phased changes to retirement age and contribution requirements, and a pension formula based on the last 60 contributions with different rates for the first JOD 1,500 and the excess. Transitional provisions and exemptions apply; published summaries and detailed text show discrepancies, so SOCIVA will not adopt a single figure before checking the final enacted text.',
            },
            {
              title: language === 'ar' ? 'التقاعد المبكر' : 'Early retirement',
              body: language === 'ar'
                ? 'تتناول المادة 36 سن التقاعد المبكر والاشتراكات الفعلية المطلوبة، والتدرج المستقبلي، ومعاملات الخصم، إلى جانب مسارات انتقالية للمشتركين ذوي مدد الشمول السابقة.'
                : 'Article 36 addresses the minimum early-retirement age, required actual contributions, phased future increases, pension reductions, and transitional routes for people with earlier coverage histories.',
            },
            {
              title: language === 'ar' ? 'المهن الخطرة' : 'Hazardous occupations',
              body: language === 'ar'
                ? 'يتضمن المشروع شروطاً خاصة بالعمر والاشتراكات الفعلية، واشتراط مدة عمل في مهنة مصنفة خطرة، مع تغييرات مستقبلية في الاشتراكات المطلوبة.'
                : 'The bill sets specific age and actual-contribution conditions, requires a qualifying period in a formally classified hazardous occupation, and phases in future contribution changes.',
            },
            {
              title: language === 'ar' ? 'توسيع الشمول وتعريف العامل' : 'Expanded coverage and worker definitions',
              body: language === 'ar'
                ? 'تتضمن المواد تعديلات على تعريفات صاحب العمل والبدلات والمكافآت الدورية، وتعريف العامل عبر المنصات الرقمية، وتوسيع فئات يمكن شمولها اختيارياً وفق الشروط.'
                : 'The bill revises definitions of employers and recurring allowances or bonuses, defines platform workers, and expands categories that may join voluntarily subject to conditions.',
            },
            {
              title: language === 'ar' ? 'صندوق التكافل' : 'Solidarity fund',
              body: language === 'ar'
                ? 'أقرّ المجلس إنشاء صندوق تكافل ضمن المؤسسة، مع شرائح اقتطاع مرتبطة بمبالغ الرواتب التقاعدية والأجور وفق ما نشرته بترا عن المادة 16. لا تحتسب SOCIVA أي اقتطاع من هذا النوع قبل صدور النص النهائي وتحديد آلية التطبيق.'
                : 'The House approved a solidarity fund within the Corporation, with tiered deductions linked to pension amounts and wages as Petra reported for Article 16. SOCIVA does not calculate these deductions before the final text and implementation rules are confirmed.',
            },
            {
              title: language === 'ar' ? 'الحوكمة وإدارة المؤسسة' : 'Governance and institutional structure',
              body: language === 'ar'
                ? 'يتضمن المشروع إعادة تنظيم مجلس إدارة المؤسسة ومجالس التأمين والاستثمار وتوزيع الصلاحيات والمسؤوليات.'
                : 'The bill restructures the Corporation’s board and insurance and investment councils, including their responsibilities and powers.',
            },
          ].map((item) => (
            <details key={item.title} className="rounded-xl border border-[#E0E7EF] bg-[#FBFDFF] p-4">
              <summary className="cursor-pointer text-sm font-bold text-[#10243A]">{item.title}</summary>
              <p className="mt-2 text-sm leading-relaxed text-[#4B6073]">{item.body}</p>
            </details>
          ))}
        </div>
        <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs font-semibold">
          <a href="https://www.petra.gov.jo/GetSimple/index.php/en/news/lower-house-passes-2026-social-security-amendment-bill" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[#176B87] underline underline-offset-4">
            {language === 'ar' ? 'إقرار المشروع' : 'Bill passage'} <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
          <a href="https://petra.gov.jo/service/index.php/en/news/lower-house-passes-32-articles-of-overhauled-social-security-law" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[#176B87] underline underline-offset-4">
            {language === 'ar' ? 'التغطية التفصيلية للمواد 2–33' : 'Detailed coverage of Articles 2–33'} <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
          <a href="https://petra.gov.jo/fileserver/index.php/en/news/lower-house-passes-2026-social-security-amendment-bill-2nd-add" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[#176B87] underline underline-offset-4">
            {language === 'ar' ? 'تفاصيل التقاعد المبكر' : 'Early-retirement details'} <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </section>

      <section className="space-y-3 rounded-2xl border border-[#DCE4EC] bg-white p-5 shadow-[0_5px_22px_rgba(16,36,58,0.045)]" aria-labelledby="official-resources-title">
        <div>
          <h2 id="official-resources-title" className="text-lg font-bold text-[#10243A]">{language === 'ar' ? 'مصادر المؤسسة الرسمية' : 'Official Corporation resources'}</h2>
          <p className="mt-1 text-sm leading-relaxed text-[#607286]">{language === 'ar' ? 'استخدم هذه الروابط للتحقق من الإجراءات والبيانات وإتمام المعاملات من مصدرها الرسمي. لا تتصل SOCIVA بسجلات المؤسسة.' : 'Use these links to verify procedures and records and complete transactions at their official source. SOCIVA does not connect to Corporation records.'}</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          {[
            { title: language === 'ar' ? 'الخدمات الإلكترونية' : 'E-services', description: language === 'ar' ? 'قائمة الخدمات والبوابة الرسمية' : 'Official services and portal', href: 'https://eservices.ssc.gov.jo/specialPages' },
            { title: language === 'ar' ? 'تسجيل الأفراد' : 'Individual registration', description: language === 'ar' ? 'بدء إجراءات التسجيل لدى المؤسسة' : 'Start individual registration with SSC', href: `https://eservices.ssc.gov.jo/registerIndividual?lang=${language}` },
            { title: language === 'ar' ? 'الموقع الرسمي' : 'Official website', description: language === 'ar' ? 'الأخبار والتشريعات والإعلانات' : 'News, legislation, and announcements', href: 'https://www.ssc.gov.jo/' },
          ].map((resource) => (
            <a key={resource.title} href={resource.href} target="_blank" rel="noopener noreferrer" className="flex min-h-[92px] items-start justify-between gap-3 rounded-xl border border-[#E0E7EF] bg-[#FBFDFF] p-4 transition-colors hover:border-[#A8C9DB] hover:bg-[#F4FAFD] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#168BC5]">
              <span><span className="block text-sm font-bold text-[#10243A]">{resource.title}</span><span className="mt-1 block text-xs leading-5 text-[#718294]">{resource.description}</span></span>
              <ExternalLink className="mt-0.5 h-4 w-4 shrink-0 text-[#168BC5]" aria-hidden="true" />
            </a>
          ))}
        </div>
      </section>

      {/* Filter & Search Toolbar */}
      <div className="flex flex-col gap-4 rounded-2xl border border-[#DCE4EC] bg-white shadow-[0_5px_22px_rgba(16,36,58,0.045)] p-4 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="tablist"
          aria-label={t.guide.title}
          className="flex flex-wrap items-center gap-1.5"
        >
          {CATEGORY_TABS.map((cat) => {
            const isSelected = selectedCategory === cat;
            const label =
              cat === 'all'
                ? t.guide.allCategoriesLabel
                : t.guide.categories[cat];
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setSelectedCategory(cat)}
                className={`min-h-[38px] cursor-pointer rounded-md px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  isSelected
                    ? 'bg-[#10243A] text-white'
                    : 'bg-[#F4F7FA] text-[#4B6073] hover:text-[#10243A]'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-72">
          <Search
            className="pointer-events-none absolute top-1/2 start-3 h-4 w-4 -translate-y-1/2 text-[#5A6F82]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.guide.searchPlaceholder}
            aria-label={t.guide.searchPlaceholder}
            className="w-full min-h-[40px] rounded-md border border-[#CBD6E2] bg-[#F4F7FA] ps-9 pe-3 py-2 text-sm text-[#10243A] placeholder:text-[#6B7F93] focus:border-[#176B87] focus:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#176B87]"
          />
        </div>
      </div>

      {/* Articles List */}
      {filteredArticles.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {filteredArticles.map((article, idx) => (
            <details
              key={article.id}
              className="rounded-2xl border border-[#DCE4EC] bg-white shadow-[0_5px_22px_rgba(16,36,58,0.045)] p-5"
            >
              <summary className="cursor-pointer list-none [&::-webkit-details-marker]:hidden">
                <div className="flex items-center gap-2 text-xs font-medium text-[#5A6F82]">
                  <span className="font-numeric text-[#176B87]">{String(idx + 1).padStart(2, '0')}</span>
                  <span aria-hidden="true">·</span>
                  <span>{t.guide.categories[article.category]}</span>
                </div>
                <h2 className="mt-2 text-lg font-bold text-[#10243A]">{article.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-[#3B4F62]">{article.summary}</p>
              </summary>
              <div className="mt-4 space-y-4 border-t border-[#EEF2F6] pt-4">
                {article.id === 'early-retirement' && (
                  <div className="overflow-x-auto">
                    <h3 className="mb-2 text-sm font-bold text-[#10243A]">{language === 'ar' ? 'مسارات المادة 64 في القانون النافذ' : 'Article 64 routes under the current law'}</h3>
                    <table className="w-full min-w-[620px] border-collapse text-xs leading-relaxed">
                      <thead><tr className="bg-[#F1F6F9] text-start text-[#30485E]">
                        <th className="border border-[#DCE4EC] p-2">{language === 'ar' ? 'المسار' : 'Route'}</th>
                        <th className="border border-[#DCE4EC] p-2">{language === 'ar' ? 'شرط العمر' : 'Age condition'}</th>
                        <th className="border border-[#DCE4EC] p-2">{language === 'ar' ? 'الاشتراكات الفعلية' : 'Actual contributions'}</th>
                        <th className="border border-[#DCE4EC] p-2">{language === 'ar' ? 'شروط إضافية' : 'Additional conditions'}</th>
                      </tr></thead>
                      <tbody>
                        <tr>
                          <td className="border border-[#DCE4EC] p-2 font-semibold">{language === 'ar' ? '64/أ — المسار العام' : '64(a) — General route'}</td>
                          <td className="border border-[#DCE4EC] p-2">{language === 'ar' ? '50 سنة فأكثر، أو 45 سنة فأكثر للبديل الثاني' : '50+, or 45+ for the second alternative'}</td>
                          <td className="border border-[#DCE4EC] p-2">{language === 'ar' ? '252 للذكر أو 228 للأنثى عند سن 50؛ أو 300 اشتراك عند سن 45' : '252 men / 228 women at age 50; or 300 at age 45'}</td>
                          <td className="border border-[#DCE4EC] p-2">{language === 'ar' ? 'انتهاء الخدمة، واستيفاء أحد بديلَي العمر والاشتراكات' : 'Service ended; meet either age/contribution alternative'}</td>
                        </tr>
                        <tr>
                          <td className="border border-[#DCE4EC] p-2 font-semibold">{language === 'ar' ? '64/ج — المهن الخطرة' : '64(c) — Hazardous occupations'}</td>
                          <td className="border border-[#DCE4EC] p-2">45 {language === 'ar' ? 'سنة فأكثر' : 'or older'}</td>
                          <td className="border border-[#DCE4EC] p-2">{language === 'ar' ? '216 للذكر أو 180 للأنثى، منها 60 في مهنة خطرة خلال آخر 10 سنوات' : '216 men / 180 women, including 60 hazardous-work months in the last 10 years'}</td>
                          <td className="border border-[#DCE4EC] p-2">{language === 'ar' ? 'انتهاء الخدمة، وتصنيف المهنة رسمياً ومطابقة العمل الفعلي' : 'Service ended; occupation officially classified and duties matched'}</td>
                        </tr>
                        <tr>
                          <td className="border border-[#DCE4EC] p-2 font-semibold">{language === 'ar' ? '64/ح — الشمول بعد تعديل 2019' : '64(h) — First covered after 2019 amendment'}</td>
                          <td className="border border-[#DCE4EC] p-2">{language === 'ar' ? '55 للذكر أو 52 للأنثى' : '55 men / 52 women'}</td>
                          <td className="border border-[#DCE4EC] p-2">{language === 'ar' ? '252 للذكر أو 228 للأنثى' : '252 men / 228 women'}</td>
                          <td className="border border-[#DCE4EC] p-2">{language === 'ar' ? 'أول شمول بعد 1/10/2019، وانتهاء الخدمة' : 'First coverage after 1 Oct 2019; service ended'}</td>
                        </tr>
                      </tbody>
                    </table>
                    <p className="mt-2 text-xs leading-relaxed text-[#607286]">{language === 'ar' ? 'هذه خلاصة إرشادية للمسارات المذكورة؛ يجب مطابقة تاريخ الشمول وسجل الاشتراكات وتصنيف المهنة مع المؤسسة.' : 'This is a guidance summary of the listed routes; first coverage date, contribution record and occupation classification must be verified with SSC.'}</p>
                  </div>
                )}
                <ul className="space-y-2 text-sm text-[#172B3A]">
                  {article.keyPoints.map((pt, pIdx) => (
                    <li key={pIdx} className="flex items-start gap-2.5">
                      <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 bg-[#20A58A]" />
                      <span className="leading-relaxed">{pt}</span>
                    </li>
                  ))}
                </ul>
                <p className="text-xs leading-relaxed text-[#4B6073]">
                  <span className="font-semibold text-[#10243A]">{t.guide.legalNotePrefix}{' '}</span>
                  {article.id === 'early-retirement'
                    ? (language === 'ar' ? 'تنطبق الشروط بحسب تاريخ الشمول والفئة، ولا يغطي هذا الملخص جميع الاستثناءات؛ يلزم التحقق من السجل الرسمي.' : 'Conditions depend on first coverage date and category; this summary does not cover every exception and must be checked against the official record.')
                    : article.legalNote}
                </p>
                <p className="text-xs font-semibold text-[#10243A]">{article.sourceTitle}</p>
              </div>
            </details>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-[#DCE4EC] bg-white shadow-[0_5px_22px_rgba(16,36,58,0.045)] p-10 text-center space-y-4">
          <p className="text-sm text-[#4B6073]">{t.guide.emptySearch}</p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('all');
              setSearchQuery('');
            }}
            className="inline-flex min-h-[38px] cursor-pointer items-center justify-center rounded-md border border-[#CBD6E2] bg-[#F4F7FA] px-4 py-2 text-xs font-semibold text-[#10243A] transition-colors hover:border-[#176B87] hover:bg-white"
          >
            {t.guide.clearFilters}
          </button>
        </div>
      )}

      <DisclaimerBanner
        title={t.common.disclaimerTitle}
        body={t.common.disclaimerBody}
        tone="info"
      />
    </div>
  );
}
