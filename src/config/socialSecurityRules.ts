import {
  ContributionRuleSet,
  LegalSourceReference,
  LegalVerificationStatus,
} from '../types/socialSecurity';

export const OFFICIAL_LEGAL_SOURCES: Record<string, LegalSourceReference> = {
  amendmentBill2026: {
    id: 'ssc-amendment-bill-2026',
    title: {
      ar: 'مشروع القانون المعدّل لقانون الضمان الاجتماعي لسنة 2026',
      en: '2026 Draft Amendments to the Social Security Law',
    },
    articleOrSection: {
      ar: 'أقرّ مجلس النواب مشروع القانون بجميع مواده في 23/12/2026. وتنص المادة الأولى بصيغتها التي أقرّها المجلس على بدء نفاذ القانون بعد 90 يوماً من نشره في الجريدة الرسمية. وحتى تاريخ آخر مراجعة، ما يزال المشروع بحاجة إلى استكمال المسار الدستوري وصدور القانون ونشره؛ لذلك لا يُعامل كقانون نافذ ولا تُطبّق SOCIVA أحكامه على الحسابات أو فحوص الاستحقاق قبل التحقق من النص النهائي وتاريخ نفاذه.',
      en: 'The Lower House passed the bill in full on 23 December 2026. Article 1, as approved by the Lower House, provides for commencement 90 days after publication in the Official Gazette. As of the latest review, the bill still requires completion of the constitutional process, enactment, and publication; it is not treated as law in force. SOCIVA does not apply its provisions to calculations or eligibility checks before the final text and effective date are verified.',
    },
    effectiveDate: null,
    url: 'https://www.petra.gov.jo/GetSimple/index.php/en/news/lower-house-passes-2026-social-security-amendment-bill',
    verificationStatus: 'pending_legal_verification',
  },
  sscPortal: {
    id: 'ssc-official-portal',
    title: {
      ar: 'المؤسسة العامة للضمان الاجتماعي الأردنية',
      en: 'Social Security Corporation (SSC) — Jordan',
    },
    articleOrSection: {
      ar: 'يتطلب التحقق من الحالة الفردية والنصوص السارية الرجوع المباشر إلى المراجع الرسمية المعتمدة (الرابط الدقيق قيد التحقق)',
      en: 'Individual statutory status and active schedules require direct official verification (exact legislative link pending verification)',
    },
    effectiveDate: null,
    url: null,
    verificationStatus: 'pending_legal_verification',
  },
  coverageBylaw2026: {
    id: 'ssc-coverage-bylaw-2026-amendment',
    title: {
      ar: 'النظام المعدّل لنظام الشمول بتأمينات المؤسسة العامة للضمان الاجتماعي لسنة 2026',
      en: '2026 Amendment to the SSC Insurance Coverage Bylaw',
    },
    articleOrSection: {
      ar: 'صدر نظام رقم (90) لسنة 2026 المعدّل لنظام الشمول رقم (14) لسنة 2015، ونشر في الجريدة الرسمية وأصبح نافذاً من تاريخ النشر، وأعلنت المؤسسة ذلك بتاريخ 12/11/2026. وفق المواد 46 و47: يشمل العاملون لحسابهم الخاص في المهن والحرف المحددة بالنظام إلزامياً؛ وتكون شرائح الشمول الجزئي في تأمين الشيخوخة وحده بنسبة 10% أو 25% أو 50% أو 75% أو 100% من نسبة اشتراك تأمين الشيخوخة، وليست من مجموع تأمين الشيخوخة والعجز والوفاة. وتضاف اشتراكات تأمين العجز والوفاة بنسبة 1% وفق المادة 46/د/1، وتطبق بقية التأمينات وفق أحكام الفئة. تُحتسب مدة الشمول كاملة لاستيفاء مدد الاشتراك، بينما تُوزن المدة بنسبة الشريحة عند احتساب المنافع المحددة في المادة 47/ج. كما أوجب النظام شمول مقدمي خدمات النقل عبر التطبيقات الذكية الذين لا ينطبق عليهم تعريف العامل، مع تحديد مدد اشتراكهم بحسب الاشتراكات الفعلية والتعليمات. وأتاح للمشترك اختيارياً الذي ينتقل إلى عمل إلزامي بأجر أقل دفع فروقات أجر تأمين الشيخوخة والعجز والوفاة للمحافظة على الأجر السابق. كما ربط النظام زيادات الأجر الخاضع للاقتطاع للمشترك اختيارياً ولمن يعود بعد انقطاع بأسس وتعليمات يصدرها المدير العام، مع بقاء سقف الزيادة السنوية 10% وحد أقصى عشر زيادات في حالة احتساب سنوات الانقطاع وفق المادة 33. لا يحسب SOCIVA هذه الحالات أو الزيادات الخاصة تلقائياً حالياً.',
      en: 'Bylaw No. 90 of 2026 amended the 2015 SSC Insurance Coverage Bylaw and took effect upon Official Gazette publication; the SSC announced publication and commencement on 12 November 2026. Under Articles 46–47, self-employed persons in the listed professions and crafts are mandatorily covered. The partial tiers (10%, 25%, 50%, 75% or 100%) apply to the old-age insurance contribution rate only—not the combined old-age, disability and death rate. A 1% disability-and-death contribution is also payable under Article 46(d)(1), with other applicable insurance branches governed by the category rules. Coverage periods count in full toward qualifying contribution periods, while a tier-weighted portion is used to calculate the benefits listed in Article 47(c). The bylaw also requires coverage of transport-service providers through smart applications who do not meet the legal definition of a worker; their contribution periods are determined from actual contributions under SSC instructions. It allows a formerly voluntary insured person who moves into mandatory employment at a lower wage to pay the OADD wage difference to preserve the former insured wage. It also links wage increases for voluntary subscribers and returning insured persons after a coverage gap to principles and instructions issued by the Director General, retaining a 10% annual ceiling and, for increases reflecting years of interruption under Article 33, a maximum of ten increments. SOCIVA does not automatically calculate these special cases or increases yet.',
    },
    effectiveDate: '2026-11-12',
    url: 'https://ammanchamber.org.jo/wsimages/4068.pdf',
    verificationStatus: 'pending_legal_verification',
  },
  lawNo1Of2014Branches: {
    id: 'law-1-2014-old-age-disability-death',
    title: {
      ar: 'قانون الضمان الاجتماعي الأردني رقم (1) لسنة 2014 وتعديلاته',
      en: 'Jordanian Social Security Law No. (1) of 2014 & Amendments',
    },
    articleOrSection: {
      ar: 'المواد 24 و33 و42 و48 و59 — إصابات العمل (2% على المنشأة وقد ترتفع إلى 4% وفق أحكام السلامة والمخاطر)، والأمومة (0.75% على المنشأة)، والتعطل (1% على المؤمن عليه و0.5% على المنشأة)، والشيخوخة والعجز والوفاة (6.5% على المؤمن عليه و11% على المنشأة و17.5% للاشتراك الاختياري المعتاد الكامل). لا تمثل هذه النسب حالة كل الفئات؛ فالعاملون لحسابهم الخاص في المهن الحرة قد تنطبق عليهم شرائح جزئية خاصة بموجب نظام الشمول المعدّل لعام 2026، ولا يحسبها SOCIVA حالياً. وتجيز المادة 59/ج تخفيض حصة المنشأة من اشتراك الشيخوخة والعجز والوفاة لبعض الأردنيين دون سن 30 ممن لم يسبق شمولهم، وفق شروط النظام، وبحد أقصى 50% من حصة المنشأة؛ ولا يطبق SOCIVA هذا التخفيض.',
      en: 'Articles 24, 33, 42, 48 and 59 — Work Injury (2% employer rate, potentially increasing to 4% under occupational-safety and risk provisions), Maternity (0.75% employer), Unemployment (1% insured and 0.5% employer), and Old-Age, Disability & Death (6.5% insured, 11% employer, 17.5% for standard full voluntary coverage). These standard rates do not describe every category: self-employed workers in freelance professions may qualify for special partial old-age-only tiers under Coverage Bylaw No. 90 of 2026, which SOCIVA does not yet calculate. Under Article 59(c), eligible private-sector firms may reduce the employer OADD contribution for Jordanian insured persons under age 30 who have never previously been covered, subject to implementing-bylaw conditions and a maximum reduction of 50% of that employer contribution. SOCIVA does not apply this reduction. Other statutory category and establishment exceptions also apply.',
    },
    effectiveDate: null, // Article 59 is identified; effective date of the currently amended text is not asserted.
    url: 'https://www.ssc.gov.jo/wp-content/uploads/2025/02/law-26.1.2025-compressed.pdf',
    verificationStatus: 'illustrative_isolated_branch',
  },
  lawNo1Of2014RetirementEligibility: {
    id: 'law-1-2014-retirement-eligibility',
    title: {
      ar: 'قانون الضمان الاجتماعي رقم (1) لسنة 2014 وتعديلاته — أحكام التقاعد',
      en: 'Jordanian Social Security Law No. (1) of 2014 & Amendments — Retirement Provisions',
    },
    articleOrSection: {
      ar: 'المادة 62: تقاعد الشيخوخة الاعتيادي عند سن 60 للذكر و55 للأنثى، مع 180 اشتراكاً مدفوعاً منها 84 خدمة فعلية. المادة 64(أ): تقاعد مبكر بعد انتهاء الخدمة عند سن 50 مع 252 اشتراكاً فعلياً للذكر أو 228 للأنثى، أو عند سن 45 مع 300 اشتراك فعلي. المادة 64(ب): مسارات انتقالية مرتبطة بالعمر الذي بلغه المؤمن عليه قبل نفاذ قانون 2014 وبمدد اشتراك محددة. المادة 64(ج): للمهن الخطرة سن 45 و216 اشتراكاً فعلياً للذكر أو 180 للأنثى، منها 60 اشتراكاً في مهنة خطرة خلال السنوات العشر السابقة، مع ضرورة أن تكون المهنة معتمدة رسمياً. المادة 64(ز): حكم خاص لمن أكمل قبل نفاذ القانون 216 اشتراكاً فعلياً للذكر أو 180 للأنثى، مع بلوغ 45 سنة عند الطلب. المادة 64(ح): للمشمول لأول مرة بعد نفاذ القانون المعدّل، التقاعد المبكر عند سن 55 للذكر مع 252 اشتراكاً فعلياً، أو سن 52 للأنثى مع 228 اشتراكاً فعلياً؛ وتطبق تخفيضات الراتب الواردة في المادة. المادة 7(ج): مدد الاشتراك الاختياري تُعد مدد اشتراك فعلية لأغراض استحقاق التقاعد. يقدم فحص SOCIVA مطابقة أولية لبعض مسارات التقاعد المبكر والأحكام الانتقالية، ومنها المادة 64/ح عند إدخال تاريخ أول شمول؛ ولا يحسب تخفيض راتب 64/ح ولا يصدر قرار استحقاق رسمي. المادة 65: بعد بلوغ سن 60 للذكر أو 55 للأنثى وانتهاء الخدمة، يجوز طلب إضافة المدة اللازمة لاستكمال اشتراكات تقاعد الشيخوخة مقابل مبلغ وفق الجدول (3) وعلى أساس آخر أجر خاضع للاقتطاع؛ وتشترط التعليمات التنفيذية 84 اشتراكاً فعلياً على الأقل لهذا المسار. يمكن استخدام رصيد حساب الادخار وفق المادة 57. لا يحسب SOCIVA تكلفة شراء المدة حالياً.',
      en: 'Article 62: standard old-age pension at age 60 for men and 55 for women, with 180 paid contributions including 84 actual-service contributions. Article 64(a): after service termination, early retirement is available at age 50 with 252 actual contributions for men or 228 for women, or at age 45 with 300 actual contributions. Article 64(b): transitional routes depend on the age reached before the 2014 Law entered into force and specified contribution totals. Article 64(c): hazardous-occupation retirement requires age 45, 216 actual contributions for men or 180 for women, including 60 contributions in an officially classified hazardous occupation during the preceding 10 years. Article 64(g): a special rule applies to insured persons who had completed 216 actual contributions for men or 180 for women before the Law entered into force, and who reach age 45 by application. Article 64(h): insured persons covered for the first time after the amended Law took effect may qualify at age 55 with 252 actual contributions for men, or age 52 with 228 actual contributions for women; the statutory pension reductions also apply. Article 7(c): voluntary contribution periods count as actual contribution periods for retirement eligibility. SOCIVA provides preliminary matching for selected early-retirement and transitional routes, including Article 64(h) when the first coverage date is entered; it does not calculate the Article 64(h) pension reduction or issue official entitlement decisions. Article 65: after reaching age 60 for men or 55 for women and ending covered service, an insured person short of the old-age contribution minimum may request to add the needed period for a payment under Table 3 based on the last deductible wage; the implementing Insurance Benefits Bylaw requires at least 84 actual contributions for this route. The accumulated savings balance may be used under Article 57. SOCIVA does not currently calculate the purchase cost.',
    },
    effectiveDate: null,
    url: 'https://www.ssc.gov.jo/wp-content/uploads/2025/02/law-26.1.2025-compressed.pdf',
    verificationStatus: 'pending_legal_verification',
  },
  insuranceBenefitsBylaw: {
    id: 'ssc-insurance-benefits-bylaw',
    title: {
      ar: 'نظام المنافع التأمينية الصادر بمقتضى قانون الضمان الاجتماعي',
      en: 'SSC Insurance Benefits Bylaw',
    },
    articleOrSection: {
      ar: 'المادة 35: شروط التقاعد المبكر والمسارات الانتقالية والمهن الخطرة. المادة 44: معايير تحديد المهن الخطرة، ومنها طبيعة التعرض للمخاطر، ومطابقة المسمى والوصف الوظيفي للجدول، واستبعاد المهن الإدارية والإشرافية. المادة 46: متطلبات تقاعد الشيخوخة (180 اشتراكاً منها 84 فعلياً). المادة 48/ب: الاستمرار الاختياري أو إضافة مدة الاشتراك لاستكمال تقاعد الشيخوخة، مع اشتراط 84 اشتراكاً فعلياً لمسار شراء المدة. يجب مطابقة الجداول وأي تعليمات لاحقة مع المؤسسة.',
      en: 'Article 35: early-retirement requirements, transitional routes and hazardous occupations. Article 44: criteria for identifying hazardous occupations, including exposure conditions, matching the job title and description to the schedule, and excluding administrative and supervisory occupations. Article 46: old-age pension requirements (180 contributions including 84 actual). Article 48(B): voluntary continuation or purchase of missing service for old-age pension, with at least 84 actual contributions required for the purchase route. Schedules and subsequent instructions must be confirmed with SSC.',
    },
    effectiveDate: null,
    url: 'https://www.ssc.gov.jo/wp-content/uploads/2022/05/Insurance-Benefits-Bylaw.pdf',
    verificationStatus: 'pending_legal_verification',
  },
  wageLimitsSchedule: {
    id: 'ssc-wage-ceiling-minimum-schedule',
    title: {
      ar: 'الحد الأدنى العام للأجور وسقف الأجر الخاضع لاشتراكات الضمان لعام 2026',
      en: 'General Minimum Wage & 2026 SSC Insurable Wage Ceiling',
    },
    articleOrSection: {
      ar: 'الحد الأدنى العام للأجور 290 ديناراً من 1/1/2025 إلى 31/12/2027 للعاملين المشمولين بأحكام قانون العمل وفق قرار وزارة العمل. وسقف الأجر العام الذي تُحتسب على أساسه اشتراكات الضمان لعام 2026 هو 3,733 ديناراً وفق إعلان المؤسسة بتاريخ 14/5/2026، ويُعدّل سنوياً وفق التضخم. يستثني قانون الضمان من السقف العام فئات تاريخية محددة، ومنها من كان مشمولاً قبل نفاذ تعديل قانون 2009 بتاريخ 15/10/2009، ويجب التحقق من السقف الفعلي في السجل لدى المؤسسة. لا يفرض SOCIVA هذين الرقمين كحدين آليين على كل إدخال.',
      en: 'General minimum wage: JOD 290 from 2025-01-01 through 2027-12-31 for workers covered by the Labour Law, under the Ministry of Labour decision. The general 2026 wage base used to calculate SSC contributions is capped at JOD 3,733 according to the Corporation announcement dated 2026-05-14 and is adjusted annually for inflation. The Social Security Law exempts certain historical coverage categories from the general ceiling, including insured persons covered before the 2009 amendment took effect on 2009-10-15; the actual applicable ceiling must be confirmed from the SSC record. SOCIVA does not automatically enforce either figure as an input cap.',
    },
    effectiveDate: null,
    url: 'https://petra.gov.jo/index.php/ar/news/الضمان-3733-ديناراً-الحد-الأعلى-للأجر-المشمول-بأحكام-القانون',
    verificationStatus: 'pending_legal_verification',
  },
};

/**
 * Centralized, configurable contribution rules module.
 * - Rates (6.5%, 11.0%, 17.5%) apply strictly to the isolated Old-Age, Disability & Death branch.
 * - They do NOT represent full multi-branch Social Security deductions.
 * - General wage figures are displayed for reference; applicability depends on insured category.
 * - The 3,733 JOD 2026 general ceiling is an advisory trigger, not an input cap.
 * - The consolidated official law PDF is amended through 16 April 2023. The Lower House passed the 2026 amendment bill on 23 December 2026, but it is not treated as enacted law until the constitutional process and Official Gazette publication are verified.
 */
export const ACTIVE_CONTRIBUTION_RULES: ContributionRuleSet = {
  ruleId: 'JO-SSC-OADD-ILLUSTRATIVE-2014',
  versionLabel: 'OADD-Branch-Isolated-v1',
  effectiveDate: null, // Article reference is known; commencement date for the currently amended text is not asserted here
  currency: 'JOD',
  branchScope: {
    ar: 'تأمين الشيخوخة والعجز والوفاة فقط (حساب توضيحي معزول — لا يمثل مجموع كافة فروع الضمان)',
    en: 'Old-Age, Disability & Death Insurance ONLY (Isolated Illustrative Calculation — Not Full Multi-Branch Total)',
  },
  mandatoryEmployeeOldAgeDisabilityDeathRate: 0.065, // 6.5% (OADD branch only)
  mandatoryEmployerOldAgeDisabilityDeathRate: 0.11, // 11.0% (OADD branch only)
  voluntarySubscriberOldAgeDisabilityDeathRate: 0.175, // Standard full voluntary OADD rate only; self-employed partial tiers under the 2026 Coverage Bylaw are not modeled here.
  statutoryMinimumWageJOD: 290, // General Labor Law minimum wage through 2027-12-31; applicability depends on coverage category
  statutoryWageCeilingJOD: 3733, // Verified general 2026 SSC ceiling; category / historical exceptions may apply.
  largeWageNoticeThresholdJOD: 3733, // Advisory notice only; not an input cap and category / historical exceptions may apply.
  largeWageNoticeIsStatutoryLimit: false,
  otherBranchesIncluded: false,
  excludedBranchesNote: {
    ar: 'الحساب هنا يقتصر على فرع الشيخوخة والعجز والوفاة. في الاشتراك الإلزامي بالقطاع الخاص تضاف عادةً: إصابات العمل 2% على المنشأة (وقد ترتفع وفق درجة مخاطر المنشأة)، والأمومة 0.75% على المنشأة، والتعطل 0.5% على المنشأة و1% على المؤمن عليه. توجد استثناءات لبعض الفئات والقطاعات.',
    en: 'This calculation covers only Old-Age, Disability & Death. For typical mandatory private-sector coverage, additional rates generally include Work Injury 2% paid by the firm (may increase based on risk), Maternity 0.75% paid by the firm, and Unemployment 0.5% paid by the firm plus 1% by the insured. Category and sector exceptions apply.',
  },
  sourceReference: OFFICIAL_LEGAL_SOURCES.lawNo1Of2014Branches,
};

/**
 * Technical input-plausibility parameters ONLY (NOT statutory legal limits).
 */
export const ELIGIBILITY_PLAUSIBILITY_BOUNDS = {
  maxPlausibleAgeYears: 120,
  youngAgeAdvisoryThresholdYears: 16, // Advisory only; statutory minimum insurable age is pending legal verification
  maxCareerMonths: 900,
} as const;

export interface EligibilityRuleDefinition {
  id: string;
  title: { ar: string; en: string };
  description: { ar: string; en: string };
  verificationStatus: LegalVerificationStatus;
  sourceReference: LegalSourceReference;
}

export const ELIGIBILITY_RULE_DEFINITIONS: EligibilityRuleDefinition[] = [
  {
    id: 'age-and-gender-track',
    title: {
      ar: 'الشرط العمري ومعيار الجنس وفق مسار التقاعد',
      en: 'Statutory Age Threshold & Gender-Specific Track',
    },
    description: {
      ar: 'لتقاعد الشيخوخة الاعتيادي، تحدد المادة 62 السن بـ60 سنة للذكر و55 سنة للأنثى، مع 180 اشتراكاً مدفوعاً منها 84 عن خدمة فعلية. يفحص النموذج هذه الشروط الأساسية عند اختيار السجل الاعتيادي، لكن لا يحسم الأحكام الانتقالية أو المهن الخطرة أو الاستثناءات الفردية.',
      en: 'For standard old-age pension, Article 62 sets age 60 for men and 55 for women, with 180 paid contributions including 84 actual-service contributions. The form checks these baseline conditions for standard records but does not adjudicate transitional provisions, hazardous-work routes, or individual exceptions.',
    },
    verificationStatus: 'pending_legal_verification',
    sourceReference: OFFICIAL_LEGAL_SOURCES.lawNo1Of2014RetirementEligibility,
  },
  {
    id: 'minimum-contribution-months',
    title: {
      ar: 'الحد الأدنى لعدد الاشتراكات الشهرية المطلوبة',
      en: 'Minimum Required Monthly Contributions',
    },
    description: {
      ar: 'تشترط المادة 62 لتقاعد الشيخوخة الاعتيادي 180 اشتراكاً مدفوعاً على الأقل، منها 84 اشتراكاً عن خدمة فعلية؛ ويفحص النموذج الشرطين عند إدخال إجمالي الاشتراكات وأشهر الخدمة الفعلية.',
      en: 'Article 62 requires at least 180 paid contributions for standard old-age pension, including 84 actual-service contributions; the form checks both when total and actual-service months are entered.',
    },
    verificationStatus: 'pending_legal_verification',
    sourceReference: OFFICIAL_LEGAL_SOURCES.lawNo1Of2014RetirementEligibility,
  },
  {
    id: 'enrollment-history-and-amendments',
    title: {
      ar: 'تاريخ بدء الشمول والأحكام الانتقالية والتعديلات',
      en: 'Initial Insurance History, Transitional Clauses & Amendments',
    },
    description: {
      ar: 'تحدد المادة 64(ب) و64(ز) الأحكام الانتقالية وفق العمر وعدد الاشتراكات الفعلية قبل نفاذ قانون 2014، بينما يتطلب مسار المهن الخطرة في المادة 64(ج) مهنة معتمدة و60 اشتراكاً خطراً خلال آخر 10 سنوات. يعرض الفحص مطابقة أولية لهذه المسارات عند إدخال البيانات اللازمة، مع ضرورة مطابقة السجل الرسمي لدى الضمان.',
      en: 'Article 64(b) and 64(g) transitional routes depend on age and actual contributions before the 2014 Law entered into force. Article 64(c) hazardous-work eligibility requires an officially classified occupation and 60 hazardous-work contributions in the preceding 10 years. The checker provides preliminary matching for these routes when the required data is entered; the official SSC record must still be verified.',
    },
    verificationStatus: 'pending_legal_verification',
    sourceReference: OFFICIAL_LEGAL_SOURCES.lawNo1Of2014RetirementEligibility,
  },
  {
    id: 'old-age-period-purchase',
    title: {
      ar: 'استكمال مدة اشتراكات تقاعد الشيخوخة بعد السن القانوني',
      en: 'Adding Service Periods to Complete Old-Age Pension Eligibility',
    },
    description: {
      ar: 'تسمح المادة 65، بعد بلوغ سن 60 للذكر أو 55 للأنثى وانتهاء الخدمة، بطلب إضافة المدة اللازمة لاستكمال الحد الأدنى لاشتراكات تقاعد الشيخوخة مقابل مبلغ وفق الجدول (3) وعلى أساس آخر أجر خاضع للاقتطاع. وتشترط التعليمات التنفيذية 84 اشتراكاً فعلياً على الأقل لهذا المسار. ويمكن استخدام رصيد حساب الادخار وفق المادة 57. لا يحسب SOCIVA تكلفة الإضافة ولا يؤكد الاستحقاق؛ يجب طلب المبلغ والإجراء النهائي من الضمان.',
      en: 'Article 65 allows an insured person who has reached age 60 (men) or 55 (women), whose covered service has ended, and who is short of the old-age contribution minimum to request the needed additional period for a payment under Table 3, based on the last deductible wage. The implementing Insurance Benefits Bylaw requires at least 84 actual contributions for this route. The accumulated savings balance may be used under Article 57. SOCIVA does not calculate the purchase cost or confirm entitlement; the SSC must provide the final amount and process.',
    },
    verificationStatus: 'pending_legal_verification',
    sourceReference: OFFICIAL_LEGAL_SOURCES.lawNo1Of2014RetirementEligibility,
  },
  {
    id: 'membership-track-consistency',
    title: {
      ar: 'تحقق صفة الاشتراك واستمرارية السجل التأميني',
      en: 'Coverage Track Continuity & Official Record Verification',
    },
    description: {
      ar: 'يتحقق التقييم الرسمي من سلامة صفة الاشتراك (إلزامي أو اختياري) وانتظام السداد لدى المؤسسة العامة للضمان الاجتماعي، وهو معروض هنا كمعطى اختباري أولي قيد التحقق القانوني.',
      en: 'Official adjudication verifies mandatory or voluntary coverage status and settled contribution records with the Social Security Corporation (pending official verification).',
    },
    verificationStatus: 'pending_legal_verification',
    sourceReference: OFFICIAL_LEGAL_SOURCES.sscPortal,
  },
];
