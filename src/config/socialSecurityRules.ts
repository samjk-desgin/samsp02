import {
  ContributionRuleSet,
  LegalSourceReference,
  LegalVerificationStatus,
} from '../types/socialSecurity';

export const OFFICIAL_LEGAL_SOURCES: Record<string, LegalSourceReference> = {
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
  lawNo1Of2014Branches: {
    id: 'law-1-2014-old-age-disability-death',
    title: {
      ar: 'قانون الضمان الاجتماعي الأردني رقم (1) لسنة 2014 وتعديلاته',
      en: 'Jordanian Social Security Law No. (1) of 2014 & Amendments',
    },
    articleOrSection: {
      ar: 'المواد 24 و33 و42 و48 و59 — إصابات العمل (2% على المنشأة، وقد ترتفع حسب المخاطر)، والأمومة (0.75% على المنشأة)، والتعطل (1% على المؤمن عليه و0.5% على المنشأة)، والشيخوخة والعجز والوفاة (6.5% على المؤمن عليه و11% على المنشأة و17.5% للمشترك الاختياري). النسب القياسية لا تلغي الاستثناءات القانونية حسب الفئة والمنشأة.',
      en: 'Articles 24, 33, 42, 48 and 59 — Work Injury (2% employer rate, potentially higher by risk), Maternity (0.75% employer), Unemployment (1% insured and 0.5% employer), and Old-Age, Disability & Death (6.5% insured, 11% employer, 17.5% voluntary). Standard rates remain subject to statutory category and establishment exceptions.',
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
      ar: 'المادة 62: تقاعد الشيخوخة الاعتيادي عند سن 60 للذكر و55 للأنثى، مع 180 اشتراكاً مدفوعاً على الأقل، منها 84 اشتراكاً عن خدمة فعلية. ويحسب الراتب وفق متوسط أجر آخر 36 اشتراكاً: 2.5% عن كل سنة من المتوسط لأول 1,500 دينار و2% عن كل سنة عن الجزء الزائد. المادة 64 تنظم مسارات التقاعد المبكر، بما فيها مسارات تتأثر بتاريخ الشمول والمهن الخطرة. لا يستطيع الفحص الحالي تأكيد شرط 84 اشتراك خدمة فعلية أو الاستثناءات دون بيانات إضافية وسجل المؤسسة.',
      en: 'Article 62: standard old-age pension at age 60 for men and 55 for women, with at least 180 paid contributions, including 84 actual-service contributions. The pension formula uses the average wage of the last 36 contributions: 2.5% per year on the first JOD 1,500 of the average and 2% per year on the excess. Article 64 governs early-retirement routes, including tracks affected by initial coverage date and hazardous occupations. The current checker cannot confirm the 84 actual-service-month condition or exceptions without additional inputs and the official SSC record.',
    },
    effectiveDate: null,
    url: 'https://www.ssc.gov.jo/wp-content/uploads/2025/02/law-26.1.2025-compressed.pdf',
    verificationStatus: 'pending_legal_verification',
  },
  wageLimitsSchedule: {
    id: 'ssc-wage-ceiling-minimum-schedule',
    title: {
      ar: 'الحد الأدنى العام للأجور وسقف الأجر الخاضع لاشتراكات الضمان لعام 2026',
      en: 'General Minimum Wage & 2026 SSC Insurable Wage Ceiling',
    },
    articleOrSection: {
      ar: 'الحد الأدنى العام للأجور 290 ديناراً من 1/1/2025 إلى 31/12/2027 وفق قرار وزارة العمل؛ وسقف الأجر الخاضع لاشتراكات الضمان لعام 2026 هو 3,733 ديناراً وفق إعلان المؤسسة المنشور عبر بترا. توجد استثناءات على الحد الأدنى لبعض الفئات والقطاعات، ومنها قطاع الألبسة وبعض العاملين في المنازل غير الأردنيين؛ كما توجد استثناءات تاريخية لسقف الأجر لبعض حالات الشمول قبل 15/10/2009. لا يُعامل الرقمان كحدين شاملين لكل حالة.',
      en: 'General minimum wage: JOD 290 from 2025-01-01 through 2027-12-31 under the Ministry of Labour decision; 2026 insurable-wage ceiling: JOD 3,733 per the Corporation announcement carried by Petra. Minimum-wage exceptions apply to certain categories and sectors, including the clothing sector and some non-Jordanian domestic workers; historical insurable-ceiling exceptions also apply to certain pre-15 October 2009 coverage cases. Neither figure is universal for every insured person.',
    },
    effectiveDate: null,
    url: 'https://www.petra.gov.jo/en/news/ssc-says-jd3733-maximum-wage-for-social-security-deductions%C2%A0',
    verificationStatus: 'pending_legal_verification',
  },
};

/**
 * Centralized, configurable contribution rules module.
 * - Rates (6.5%, 11.0%, 17.5%) apply strictly to the isolated Old-Age, Disability & Death branch.
 * - They do NOT represent full multi-branch Social Security deductions.
 * - General wage figures are displayed for reference; applicability depends on insured category.
 * - The 3,733 JOD 2026 general ceiling is an advisory trigger, not an input cap.
 * - The consolidated official law PDF is amended through 16 April 2023; the 2026 amendment bill is not treated as enacted law.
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
  voluntarySubscriberOldAgeDisabilityDeathRate: 0.175, // 17.5% (OADD branch only)
  statutoryMinimumWageJOD: 290, // General Labor Law minimum wage through 2027-12-31; applicability depends on coverage category
  statutoryWageCeilingJOD: 3733, // General 2026 SSC ceiling; statutory grandfathered exceptions may apply
  largeWageNoticeThresholdJOD: 3733, // General 2026 ceiling notice; exceptions may apply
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
      ar: 'لتقاعد الشيخوخة الاعتيادي، تحدد المادة 62 السن بـ60 سنة للذكر و55 سنة للأنثى. ويشترط أيضاً 180 اشتراكاً مدفوعاً منها 84 عن خدمة فعلية. لا يجمع النموذج الحالي أشهر الخدمة الفعلية بشكل مستقل، لذلك لا يصدر حكماً نهائياً بالأهلية. تختلف شروط التقاعد المبكر والمهن الخطرة والأحكام الانتقالية.',
      en: 'For standard old-age pension, Article 62 sets age 60 for men and 55 for women, plus 180 paid contributions including 84 actual-service contributions. The current form does not separately collect actual-service months, so it cannot issue a final eligibility determination. Early-retirement, hazardous-work and transitional routes differ.',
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
      ar: 'تشترط المادة 62 لتقاعد الشيخوخة الاعتيادي 180 اشتراكاً مدفوعاً على الأقل، منها 84 اشتراكاً عن خدمة فعلية. النموذج يسجل إجمالي الأشهر فقط ولا يفصل أشهر الخدمة الفعلية، لذا يبقى هذا الشرط غير محسوم آلياً.',
      en: 'Article 62 requires at least 180 paid contributions for standard old-age pension, including 84 actual-service contributions. The form records total months only and does not separate actual-service months, so this condition cannot yet be verified automatically.',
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
      ar: 'قد تنطبق أحكام انتقالية خاصة بناءً على تاريخ بدء الاشتراك أو العمل في مهن خطرة أو حالات العجز، وتتطلب مطابقة السجل التأميني الرسمي.',
      en: 'Transitional clauses may apply based on initial coverage dates, hazardous occupation records, or disability context and remain pending official legal verification.',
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
