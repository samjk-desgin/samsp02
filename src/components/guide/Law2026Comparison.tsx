import { useState } from 'react';

type Language = 'ar' | 'en';
type Topic = 'oldAge' | 'early' | 'hazardous' | 'solidarity' | 'coverage' | 'governance';

const TOPICS: Topic[] = ['oldAge', 'early', 'hazardous', 'solidarity', 'coverage', 'governance'];

const COPY: Record<Language, {
  title: string;
  intro: string;
  status: string;
  current: string;
  proposed: string;
  note: string;
  topics: Record<Topic, { label: string; current: string; proposed: string; caution?: string }>;
  sources: string;
}> = {
  ar: {
    title: 'قارن بين القانون الحالي وتعديلات 2026',
    intro: 'اختر موضوعاً لعرض الفرق بصورة مبسطة. المقارنة تصف ما أقرّه مجلس النواب في 23 كانون الأول 2026، ولا تعني أن التعديلات أصبحت نافذة.',
    status: 'مشروع أُقرّ نيابياً — ليس قانوناً نافذاً حتى استكمال الإجراءات الدستورية والنشر في الجريدة الرسمية.',
    current: 'القانون النافذ حالياً',
    proposed: 'ما أقرّه مجلس النواب في مشروع 2026',
    note: 'تنبيه: هذه مقارنة توعوية وليست رأياً قانونياً أو قرار استحقاق. بعض التفاصيل الانتقالية والجداول تحتاج مطابقة النص النهائي والأنظمة التنفيذية. لا تستخدم هذه الأرقام لتغيير حاسبة SOCIVA حالياً.',
    sources: 'المصادر الرسمية المنشورة',
    topics: {
      oldAge: {
        label: 'تقاعد الشيخوخة / التقاعد الوجوبي',
        current: 'سن تقاعد الشيخوخة الحالي 60 سنة للذكر و55 للأنثى، مع 180 اشتراكاً مدفوعاً منها 84 اشتراكاً فعلياً. ويُحسب الراتب لكل سنة اشتراك بنسبة 2.5% من متوسط الأجر لآخر 36 اشتراكاً عن أول 1,500 دينار، و2% عن الجزء الزائد. وتوجد زيادة انتقالية بنسبة 10% وبحد أدنى 30 ديناراً وحد أعلى 50 ديناراً لفئة محددة استوفت شروط المادة 62/هـ؛ وليست زيادة عامة قدرها 40 ديناراً لجميع المتقاعدين.',
        proposed: 'أقرّ المجلس تعديلات على سن التقاعد الوجوبي وآلية احتساب الراتب، مع أحكام انتقالية وتدرج مرتبط بتاريخ الميلاد والاشتراكات. واعتمد النص الذي أقرّه المجلس متوسط آخر 60 اشتراكاً، مع استثناءات لفئات محددة. ويتضمن النص حكماً انتقالياً بزيادة نسبتها 10% من الراتب المحسوب لفئة محددة، بحد أدنى 30 ديناراً وحد أعلى 50 ديناراً؛ ولا يصح وصفها بأنها زيادة عامة قدرها 40 ديناراً أو بأنها تطبق تلقائياً على كل راتب يقل عن 1,000 دينار.',
        caution: 'توجد تفاصيل انتقالية واستثناءات مرتبطة بسنة الميلاد وعدد الاشتراكات. لا تختزل القاعدة في رقم واحد لجميع المشتركين.'
      },
      early: {
        label: 'التقاعد المبكر',
        current: 'تتعدد مسارات التقاعد المبكر بحسب تاريخ الشمول والفئة. من المسارات العامة في القانون الحالي: سن 50 مع 252 اشتراكاً فعلياً للذكر أو 228 للأنثى بعد انتهاء الخدمة، أو 300 اشتراك فعلي مع سن 45، إلى جانب المسارات الانتقالية والمهن الخطرة والأحكام الخاصة.',
        proposed: 'أقرّ المجلس مساراً عاماً يبدأ بسن 50 و252 اشتراكاً فعلياً للذكر أو 228 للأنثى؛ وتزداد الاشتراكات المطلوبة ستة اشتراكات سنوياً ابتداءً من 2030 حتى 360 للذكر و300 للأنثى. ويتضمن النص خصماً بنسبة 2% عن كل ستة أشهر قبل سن 60 للذكر أو 55 للأنثى، و1.5% عن كل ستة أشهر عند بلوغ هذين السنّين أو بعدهما، مع أحكام انتقالية وزيادات للمعالين.',
        caution: 'أقرّ المجلس تعديلات أثناء المناقشة على معاملات الخصم ومواعيد التطبيق. لذلك لا تُطبّق SOCIVA معامل خصم أو تاريخاً انتقالياً على حساب المستخدم قبل مراجعة النص النهائي والجدول رقم 5.'
      },
      hazardous: {
        label: 'المهن الخطرة',
        current: 'المسار الحالي يتطلب بلوغ 45 سنة، و216 اشتراكاً فعلياً للذكر أو 180 للأنثى، منها 60 اشتراكاً في مهنة خطرة خلال آخر 10 سنوات، على أن تكون المهنة مدرجة رسمياً ويتطابق المسمى والوصف الوظيفي مع الجدول.',
        proposed: 'يحافظ النص الذي أقرّه المجلس على 216 اشتراكاً فعلياً للذكر أو 180 للأنثى، منها 60 اشتراكاً في المهن الخطرة ضمن آخر 120 اشتراكاً. ويبدأ سن 45 بالارتفاع ستة أشهر سنوياً من 1/1/2028 حتى 50 سنة، كما تزداد الاشتراكات المطلوبة ستة سنوياً من التاريخ نفسه حتى 300 للذكر و240 للأنثى. وتضاف من 1/1/2028 نسبة 1% على المنشأة و1% تُقتطع من أجر المؤمن عليه.',
        caution: 'تعتمد الأهلية على قائمة المهن الخطرة الرسمية والأنظمة والجداول التنفيذية؛ لا يكفي وصف الوظيفة بأنها شاقة.'
      },
      solidarity: {
        label: 'حساب التكافل والاستدامة',
        current: 'لا يعرض هذا الملخص اقتطاعاً عاماً مماثلاً ضمن القواعد الحالية التي نقارنها هنا.',
        proposed: 'أقرّ المجلس إنشاء حساب تكافلي: 10% من الجزء بين 3,000 و4,000 دينار من الراتب التقاعدي، و15% من الجزء بين 4,000 و5,000، و25% من الجزء بين 5,000 و10,000، و35% من الجزء الذي يتجاوز 10,000 دينار. كما تشمل اشتراكات الأجور 1% من الجزء بين 2,000 و3,000، و1.5% من الجزء بين 3,000 و4,000، و2% من الجزء الذي يبلغ 4,000 دينار فأكثر. وتُطبق اقتطاعات الرواتب التقاعدية على جميع الرواتب، بما فيها الممنوحة قبل نفاذ القانون، ابتداءً من الشهر التالي لبدء التطبيق؛ أما اشتراكات الأجور فتبدأ وفق تاريخ نفاذ الأحكام.',
        caution: 'الاقتطاع المقترح يتعلق بالجزء الواقع ضمن الشريحة وليس بالضرورة كامل الراتب أو الأجر. لا تحتسب SOCIVA هذه الاقتطاعات قبل صدور القانون والأنظمة وتحديد آلية التطبيق.'
      },
      coverage: {
        label: 'توسيع الشمول والعمل عبر المنصات',
        current: 'يشمل نظام الشمول المعدّل رقم 90 لسنة 2026 مقدمي خدمات النقل عبر التطبيقات الذكية الذين لا ينطبق عليهم تعريف العامل، وفق أحكامه. وتبقى بقية حالات الشمول خاضعة لتعريفات العامل وشروط العلاقة وسجل الاشتراك لدى المؤسسة.',
        proposed: 'يعرّف المشروع العامل عبر المنصات الرقمية، ويشمل العمل الدائم أو المتقطع أو بالساعة أو بالمهمة أو بالرحلة أو عند الطلب إذا كانت المنصة تسند العمل أو تحدد الأجر أو الشروط أو تجمع المدفوعات. ويستثني المتعاقد المستقل الذي يحدد أجره وشروطه بنفسه، كما يتيح شمول فئات إضافية اختيارياً وفق شروط محددة.',
        caution: 'مجرد استخدام تطبيق أو منصة لا يحسم وحده صفة العامل؛ التفاصيل النهائية وشروط الشمول تحددها أحكام القانون والأنظمة.'
      },
      governance: {
        label: 'حوكمة المؤسسة وإدارتها',
        current: 'تعمل المؤسسة وفق هيكلها وصلاحيات مجالسها المنصوص عليها في القانون النافذ.',
        proposed: 'تتضمن التعديلات إعادة تنظيم مجلس إدارة المؤسسة ومجلس التأمينات ومجلس الاستثمار، واستحداث منصب المحافظ ونواب له وتوزيع صلاحيات التأمين والاستثمار.',
        caution: 'هذا محور مؤسسي وإداري، ولا يغيّر بحد ذاته نتيجة حاسبة الفرد أو استحقاقه.'
      }
    }
  },
  en: {
    title: 'Compare the current law with the 2026 amendments',
    intro: 'Choose a topic to see a plain-language comparison. This describes the bill passed by the Lower House on 23 December 2026; it does not mean the amendments are in force.',
    status: 'Passed by the Lower House as a bill — not in force until constitutional steps are completed and it is published in the Official Gazette.',
    current: 'Current law',
    proposed: 'What the House passed in the 2026 bill',
    note: 'Educational comparison only, not legal advice or an entitlement decision. Transitional details and schedules require confirmation against the final enacted text and implementing regulations. SOCIVA does not use these proposed figures in its calculator.',
    sources: 'Published official sources',
    topics: {
      oldAge: {
        label: 'Old-age / mandatory retirement',
        current: 'Current old-age eligibility is age 60 for men and 55 for women, with 180 paid contributions including 84 actual contributions. The pension is calculated per contribution year at 2.5% of the average wage over the last 36 contributions up to JOD 1,500, and 2% of the excess. A transitional 10% increase, subject to a JOD 30 minimum and JOD 50 maximum, applies only to the specific insured group meeting Article 62(e) conditions; it is not a general JOD 40 increase for all pensioners.',
        proposed: 'The House approved amendments to mandatory-retirement ages and pension calculation, with transitional provisions and phase-ins linked to birth date and contribution history. The House-passed text uses the last 60 contributions in the pension formula, subject to specific exceptions. It also contains a transitional 10% increase for a defined insured group, subject to a JOD 30 minimum and JOD 50 maximum; this should not be described as a general JOD 40 increase or as automatically applying to every pension below JOD 1,000.',
        caution: 'Transitional provisions and exceptions depend on birth year and contribution history. Do not reduce the rule to one age for every insured person.'
      },
      early: {
        label: 'Early retirement',
        current: 'Current early-retirement routes depend on first coverage date and category. General routes include age 50 with 252 actual contributions for men or 228 for women after service ends, or 300 actual contributions at age 45, alongside transitional, hazardous-work, and other special routes.',
        proposed: 'The House-passed bill keeps the minimum age at 50, with 252 actual contributions for men or 228 for women; requirements rise by six annually from 2030 until 360 and 300 respectively. The proposed deduction is 2% per six months before age 60/55 and 1.5% per six months at or after those ages, subject to commencement and transitional rules.',
        caution: 'The House amended reduction factors and commencement dates during debate. SOCIVA therefore does not apply a reduction factor or transition date before checking the final text and Schedule No. 5.'
      },
      hazardous: {
        label: 'Hazardous occupations',
        current: 'The current route requires age 45, 216 actual contributions for men or 180 for women, including 60 hazardous-occupation contributions in the last ten years, in a job officially listed and matched to the worker’s actual title and duties.',
        proposed: 'The House-passed text requires 216 actual contributions for men or 180 for women, including 60 hazardous contributions within the last 120. The minimum age starts at 45 and rises by six months annually from 1 January 2028 until age 50; contribution requirements also rise by six annually from that date until 300/240. From 1 January 2028, the employer pays an additional 1% and a further 1% is deducted from the insured person’s wage.',
        caution: 'Eligibility depends on the official hazardous-occupations schedule and implementing rules; describing a job as strenuous is not sufficient.'
      },
      solidarity: {
        label: 'Solidarity and sustainability account',
        current: 'This comparison does not identify a corresponding general deduction in the current rules summarized here.',
        proposed: 'The House approved a solidarity account. Reported pension tiers are 10% on the JOD3,000–4,000 portion, 15% on JOD4,000–5,000, 25% on JOD5,000–10,000, and 35% above JOD10,000. Wage contributions are 1% on the JOD2,000–3,000 portion, 1.5% on JOD3,000–4,000, and 2% on the portion at or above JOD4,000. Pension deductions would apply to all pensions, including those granted before the law takes effect, beginning in the month after implementation; wage contributions would begin according to the law’s commencement provisions.',
        caution: 'The proposed deduction applies to the portion falling within a tier, not necessarily the entire pension or wage. SOCIVA does not calculate these deductions before enactment and implementation rules.'
      },
      coverage: {
        label: 'Expanded coverage and platform work',
        current: 'Coverage Bylaw No. 90 of 2026 already addresses transport-service providers through smart applications who do not meet the legal definition of a worker. Other coverage cases remain subject to current worker definitions, the nature of the relationship, and the insured record.',
        proposed: 'The bill defines digital-platform workers, including permanent, intermittent, hourly, per-task, per-ride or on-demand work where the platform assigns work, sets pay or conditions, or collects payment. It excludes independent contractors who set their own rates and terms, and aims to allow additional groups to join voluntarily under specified conditions.',
        caution: 'Using an app or platform alone does not determine worker status; final legislation and regulations control.'
      },
      governance: {
        label: 'Institutional governance',
        current: 'SSC operates under the structure and powers of its boards as provided in the law currently in force.',
        proposed: 'The amendments restructure the Corporation’s board, Insurance Council, and Investment Council, create a governor role and deputies, and redistribute insurance and investment responsibilities.',
        caution: 'This is an institutional change and does not by itself determine an individual calculator result or entitlement.'
      }
    }
  }
};

export function Law2026Comparison({ language }: { language: Language }) {
  const [selected, setSelected] = useState<Topic>('oldAge');
  const copy = COPY[language];
  const topic = copy.topics[selected];
  return (
    <section className="space-y-4 rounded-2xl border border-[#DCE4EC] bg-white p-5 shadow-[0_5px_22px_rgba(16,36,58,0.045)]" aria-labelledby="law-2026-comparison-title">
      <div className="space-y-2">
        <p className="text-xs font-bold tracking-wide text-[#176B87]">{language === 'ar' ? 'مقارنة تفاعلية' : 'INTERACTIVE COMPARISON'}</p>
        <h2 id="law-2026-comparison-title" className="text-xl font-extrabold text-[#10243A]">{copy.title}</h2>
        <p className="text-sm leading-relaxed text-[#52677B]">{copy.intro}</p>
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm font-semibold leading-relaxed text-amber-950">{copy.status}</div>
      </div>
      <div className="flex flex-wrap gap-2" role="tablist" aria-label={copy.title}>
        {TOPICS.map((id) => (
          <button key={id} type="button" role="tab" aria-selected={selected === id} onClick={() => setSelected(id)}
            className={`min-h-10 rounded-lg px-3 py-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#176B87] ${selected === id ? 'bg-[#10243A] text-white' : 'border border-[#DCE4EC] bg-[#F5F8FB] text-[#40566B] hover:bg-[#EAF2F7]'}`}>
            {copy.topics[id].label}
          </button>
        ))}
      </div>
      <div className="grid gap-3 md:grid-cols-2" role="tabpanel">
        <article className="rounded-xl border border-[#DCE4EC] bg-[#F8FAFC] p-4">
          <h3 className="text-sm font-bold text-[#10243A]">{copy.current}</h3>
          <p className="mt-2 text-sm leading-7 text-[#40566B]">{topic.current}</p>
        </article>
        <article className="rounded-xl border border-[#B9D7E5] bg-[#F2F9FC] p-4">
          <h3 className="text-sm font-bold text-[#125D78]">{copy.proposed}</h3>
          <p className="mt-2 text-sm leading-7 text-[#334F63]">{topic.proposed}</p>
        </article>
      </div>
      {topic.caution && <p className="rounded-lg bg-[#F5F6F8] p-3 text-xs leading-6 text-[#52677B]">{topic.caution}</p>}
      <p className="text-xs leading-6 text-[#687B8D]">{copy.note}</p>
      <div className="flex flex-wrap gap-x-4 gap-y-2 border-t border-[#E3E9EF] pt-3 text-xs font-semibold">
        <a className="text-[#176B87] underline underline-offset-4" href="https://petra.gov.jo/index.php/en/news/lower-house-passes-2026-social-security-amendment-bill" target="_blank" rel="noreferrer">{language === 'ar' ? 'إقرار المشروع وتعديلات التقاعد الوجوبي' : 'Bill passage and mandatory-retirement amendments'}</a>
        <a className="text-[#176B87] underline underline-offset-4" href="https://petra.gov.jo/fileserver/index.php/en/news/lower-house-passes-2026-social-security-amendment-bill-2nd-add" target="_blank" rel="noreferrer">{language === 'ar' ? 'تفاصيل التقاعد المبكر العام' : 'General early-retirement details'}</a>
        <a className="text-[#176B87] underline underline-offset-4" href="https://petra.gov.jo/quixplorer/src/index.php/en/news/lower-house-passes-2026-social-security-amendment-bill-4th-final-add" target="_blank" rel="noreferrer">{language === 'ar' ? 'الصيغة النهائية لمسار المهن الخطرة' : 'Final hazardous-occupation provisions'}</a>
        <a className="text-[#176B87] underline underline-offset-4" href="https://petra.gov.jo/field/index.php/en/news/lower-house-passes-32-articles-of-overhauled-social-security-law" target="_blank" rel="noreferrer">{language === 'ar' ? 'صندوق التكافل وتوسيع الشمول' : 'Solidarity account and expanded coverage'}</a>
        <a className="text-[#176B87] underline underline-offset-4" href="https://petra.gov.jo/cb/index.php/en/news/social-security-law-sets-retirement-age-at-62-for-men-57-for-women-ssc" target="_blank" rel="noreferrer">{language === 'ar' ? 'توضيح المؤسسة بشأن سن التقاعد' : 'SSC clarification on retirement ages'}</a>
        <a className="text-[#176B87] underline underline-offset-4" href="https://www.petra.gov.jo/en/news/social-security-corporation-retains-jd40-increase-for-pensions-below-jd1000" target="_blank" rel="noreferrer">{language === 'ar' ? 'الإبقاء على زيادة 40 ديناراً للرواتب دون 1,000 دينار' : 'JOD 40 increase retained for pensions below JOD 1,000'}</a>
      </div>
    </section>
  );
}
