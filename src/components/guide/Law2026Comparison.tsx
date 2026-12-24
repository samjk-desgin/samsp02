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
        current: 'سن الاستحقاق الاعتيادي: 60 سنة للذكر و55 للأنثى، مع 180 اشتراكاً مدفوعاً منها 84 اشتراكاً فعلياً. طريقة الاحتساب الحالية تخضع لأحكام القانون النافذ وسجل المؤمن عليه.',
        proposed: 'تظهر التغطية النهائية لإقرار المجلس سنّاً مستهدفاً للتقاعد الوجوبي يبلغ 62 للذكر و57 للأنثى، مع تطبيق تدريجي حسب سنة الميلاد. كما أشارت المؤسسة إلى مسار عند 58 للذكر و55 للأنثى لمن يستكمل 420 و360 اشتراكاً على التوالي. وجرى اعتماد متوسط آخر 60 اشتراكاً في الصيغة المقرّة، مع استثناءات لفئات محددة.',
        caution: 'توجد تفاصيل انتقالية واستثناءات مرتبطة بسنة الميلاد وعدد الاشتراكات. لا تختزل القاعدة في رقم واحد لجميع المشتركين.'
      },
      early: {
        label: 'التقاعد المبكر',
        current: 'تتعدد المسارات بحسب تاريخ الشمول والفئة. من المسارات العامة الواردة في القانون الحالي: سن 50 مع 252 اشتراكاً فعلياً للذكر أو 228 للأنثى بعد انتهاء الخدمة، مع مسارات انتقالية ومهن خطرة وأحكام خاصة أخرى.',
        proposed: 'المشروع يستحدث شروطاً ومسارات انتقالية مفصلة. من المسار العام الذي نشرته بترا: بلوغ 50 سنة، و252 اشتراكاً فعلياً للذكر أو 228 للأنثى، مع زيادات مستقبلية تدريجية في عدد الاشتراكات. ويتضمن النص معاملات خصم تختلف بحسب العمر عند الطلب، وزيادات للمعالين ضمن حدود.',
        caution: 'أقرّ المجلس تعديلات أثناء المناقشة على معاملات الخصم ومواعيد التطبيق. لذلك لا تُطبّق SOCIVA معامل خصم أو تاريخاً انتقالياً على حساب المستخدم قبل مراجعة النص النهائي والجدول رقم 5.'
      },
      hazardous: {
        label: 'المهن الخطرة',
        current: 'المسار الحالي يتطلب بلوغ 45 سنة، و216 اشتراكاً فعلياً للذكر أو 180 للأنثى، منها 60 اشتراكاً في مهنة خطرة خلال السنوات العشر السابقة، وأن تكون المهنة معتمدة رسمياً.',
        proposed: 'المشروع يحافظ على مسار خاص للمهن الخطرة، مع شروط عمر واشتراكات فعلية ومدة عمل في مهنة مصنفة. كما يتضمن زيادة تدريجية في الاشتراكات المطلوبة ومساهمة إضافية مرتبطة بأجور العاملين في هذه المهن.',
        caution: 'تعتمد الأهلية على قائمة المهن الخطرة الرسمية والأنظمة والجداول التنفيذية؛ لا يكفي وصف الوظيفة بأنها شاقة.'
      },
      solidarity: {
        label: 'حساب التكافل والاستدامة',
        current: 'لا يعرض هذا الملخص اقتطاعاً عاماً مماثلاً ضمن القواعد الحالية التي نقارنها هنا.',
        proposed: 'أقرّ المجلس إنشاء حساب تكافلي. وتشمل الشرائح المنشورة اقتطاعات من أجزاء الرواتب التقاعدية التي تتجاوز 3,000 دينار، واشتراكات إضافية على الأجور التي تتجاوز 2,000 دينار، بنسب تصاعدية بحسب الشريحة.',
        caution: 'الاقتطاع المقترح يتعلق بالجزء الواقع ضمن الشريحة وليس بالضرورة كامل الراتب أو الأجر. لا تحتسب SOCIVA هذه الاقتطاعات قبل صدور القانون والأنظمة وتحديد آلية التطبيق.'
      },
      coverage: {
        label: 'توسيع الشمول والعمل عبر المنصات',
        current: 'تخضع صفة العامل والشمول الإلزامي أو الاختياري للتعاريف والشروط النافذة حالياً، ويجب التحقق من طبيعة العلاقة وسجل الاشتراك لدى المؤسسة.',
        proposed: 'يتضمن المشروع تعريفاً للعامل عبر المنصات الرقمية، ويشمل العمل المتقطع أو بالقطعة أو بالنقل أو بالساعة أو حسب الطلب عندما تتولى المنصة إسناد العمل أو تحديد المقابل أو شروط التنفيذ. كما يهدف إلى إتاحة شمول فئات إضافية اختيارياً وفق الشروط.',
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
        current: 'Standard eligibility age: 60 for men and 55 for women, with 180 paid contributions including 84 actual contributions. Current pension calculations remain subject to the law in force and the insured person’s record.',
        proposed: 'Petra’s report on the House-passed version describes target mandatory-retirement ages of 62 for men and 57 for women, phased by birth year. SSC also described a route at 58 for men and 55 for women with 420 and 360 contributions respectively. The approved formula uses the last 60 contributions, with exemptions for specified groups.',
        caution: 'Transitional provisions and exceptions depend on birth year and contribution history. Do not reduce the rule to one age for every insured person.'
      },
      early: {
        label: 'Early retirement',
        current: 'Several routes depend on first coverage date and category. A general route in current law is age 50 with 252 actual contributions for men or 228 for women after service ends, alongside transitional, hazardous-work, and other special routes.',
        proposed: 'The bill introduces detailed conditions and transitional routes. Petra reported a general route of age 50 and 252 actual contributions for men or 228 for women, with phased future contribution increases. The text also includes age-based reductions and dependent increases within limits.',
        caution: 'The House amended reduction factors and commencement dates during debate. SOCIVA therefore does not apply a reduction factor or transition date before checking the final text and Schedule No. 5.'
      },
      hazardous: {
        label: 'Hazardous occupations',
        current: 'The current route requires age 45, 216 actual contributions for men or 180 for women, including 60 contributions in an officially classified hazardous occupation during the preceding ten years.',
        proposed: 'The bill retains a special hazardous-work route with age, actual-contribution, and qualifying-occupation requirements. It also provides for phased increases in required contributions and an additional contribution linked to wages in these occupations.',
        caution: 'Eligibility depends on the official hazardous-occupations schedule and implementing rules; describing a job as strenuous is not sufficient.'
      },
      solidarity: {
        label: 'Solidarity and sustainability account',
        current: 'This comparison does not identify a corresponding general deduction in the current rules summarized here.',
        proposed: 'The House approved a solidarity account. Published tiers include deductions from portions of pensions above JOD 3,000 and additional contributions on wages above JOD 2,000, at progressive rates by tier.',
        caution: 'The proposed deduction applies to the portion falling within a tier, not necessarily the entire pension or wage. SOCIVA does not calculate these deductions before enactment and implementation rules.'
      },
      coverage: {
        label: 'Expanded coverage and platform work',
        current: 'Mandatory or voluntary coverage depends on the current definitions and conditions; the nature of the work relationship and the insured record must be verified with SSC.',
        proposed: 'The bill defines digital-platform workers, including intermittent, task-based, transport, hourly, or on-demand work where the platform assigns work or sets compensation or execution terms. It also aims to allow additional groups to join voluntarily under specified conditions.',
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
        <a className="text-[#176B87] underline underline-offset-4" href="https://www.petra.gov.jo/w/index.php/en/news/lower-house-passes-2026-social-security-amendment-bill" target="_blank" rel="noreferrer">{language === 'ar' ? 'إقرار المشروع وتعديلات التقاعد الوجوبي' : 'Bill passage and mandatory-retirement amendments'}</a>
        <a className="text-[#176B87] underline underline-offset-4" href="https://petra.gov.jo/fileserver/index.php/en/news/lower-house-passes-2026-social-security-amendment-bill-2nd-add" target="_blank" rel="noreferrer">{language === 'ar' ? 'تفاصيل التقاعد المبكر' : 'Early-retirement details'}</a>
        <a className="text-[#176B87] underline underline-offset-4" href="https://www.petra.gov.jo/b2epms/index.php/ar/news/مجلس-النواب-يقر-32-مادة-بمعدل-الضمان" target="_blank" rel="noreferrer">{language === 'ar' ? 'صندوق التكافل وتوسيع الشمول' : 'Solidarity account and expanded coverage'}</a>
        <a className="text-[#176B87] underline underline-offset-4" href="https://petra.gov.jo/phpbt/index.php/ar/news/-الضمان-يوضح-أحكام-التقاعد-الوجوبي-في-مشروع-القانون-المعدل" target="_blank" rel="noreferrer">{language === 'ar' ? 'توضيح المؤسسة بشأن سن التقاعد' : 'SSC clarification on retirement ages'}</a>
      </div>
    </section>
  );
}
