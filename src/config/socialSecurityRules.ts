import {
  ContributionRuleSet,
  LegalSourceReference,
  LegalVerificationStatus,
} from '../types/socialSecurity';

export const OFFICIAL_LEGAL_SOURCES: Record<string, LegalSourceReference> = {
  sscPortal: {
    id: 'ssc-official-portal',
    title: {
      ar: 'المؤسسة العامة للضمان الاجتماعي الأردنية (البوابة الرسمية)',
      en: 'Social Security Corporation (SSC) — Official Portal',
    },
    articleOrSection: {
      ar: 'المرجع المؤسسي للتشريعات والأنظمة النافذة (تتطلب المطابقة الفردية التحقق الرسمي المباشر)',
      en: 'Official institutional legislation portal (individual statutory status requires direct official verification)',
    },
    effectiveDate: 'Pending official verification',
    url: 'https://www.ssc.gov.jo',
    verificationStatus: 'pending_legal_verification',
  },
  lawNo1Of2014Branches: {
    id: 'law-1-2014-old-age-disability-death',
    title: {
      ar: 'قانون الضمان الاجتماعي الأردني رقم (1) لسنة 2014 وتعديلاته',
      en: 'Jordanian Social Security Law No. (1) of 2014 & Amendments',
    },
    articleOrSection: {
      ar: 'فرع تأمين الشيخوخة والعجز والوفاة فقط (نسب توضيحية معزولة: 6.5% / 11% / 17.5% — لا تمثل مجموع الفروع)',
      en: 'Old-Age, Disability & Death Insurance Branch ONLY (Isolated Illustrative Rates: 6.5% / 11% / 17.5% — Not Full Multi-Branch Total)',
    },
    effectiveDate: '2014-03-01 (Law enactment; active schedule subject to official verification)',
    url: 'https://www.ssc.gov.jo',
    verificationStatus: 'illustrative_isolated_branch',
  },
  lawNo1Of2014RetirementEligibility: {
    id: 'law-1-2014-retirement-eligibility',
    title: {
      ar: 'قانون الضمان الاجتماعي رقم (1) لسنة 2014 وتعديلاته — أحكام التقاعد',
      en: 'Jordanian Social Security Law No. (1) of 2014 & Amendments — Retirement Provisions',
    },
    articleOrSection: {
      ar: 'شروط استحقاق تقاعد الشيخوخة والتقاعد المبكر والمادة الانتقالية (قيد التحقق القانوني)',
      en: 'Old-Age, Early Retirement & Transitional Entitlement Provisions (Pending legal verification)',
    },
    effectiveDate: 'Pending legal verification',
    url: 'https://www.ssc.gov.jo',
    verificationStatus: 'pending_legal_verification',
  },
  wageLimitsSchedule: {
    id: 'ssc-wage-ceiling-minimum-schedule',
    title: {
      ar: 'جداول الحد الأدنى والحد الأعلى للأجر الخاضع للضمان الاجتماعي',
      en: 'Statutory Minimum Wage & Insurable Wage Ceiling Schedules',
    },
    articleOrSection: {
      ar: 'قرارات الحد الأدنى والحد الأعلى المرتبط بالتضخم (قيد التحقق القانوني)',
      en: 'Statutory Minimum Wage & Inflation-Indexed Ceiling Determinations (Pending legal verification)',
    },
    effectiveDate: 'Pending legal verification',
    url: 'https://www.ssc.gov.jo',
    verificationStatus: 'pending_legal_verification',
  },
};

/**
 * Centralized, configurable contribution rules module.
 * - Rates (6.5%, 11.0%, 17.5%) apply strictly to the isolated Old-Age, Disability & Death branch.
 * - They do NOT represent full multi-branch Social Security deductions.
 * - largeWageNoticeThresholdJOD (3,000 JOD) is a UI advisory trigger ONLY, NOT a statutory ceiling.
 */
export const ACTIVE_CONTRIBUTION_RULES: ContributionRuleSet = {
  ruleId: 'JO-SSC-OADD-ILLUSTRATIVE-2014',
  versionLabel: 'OADD-Branch-Isolated-v1',
  effectiveDate: '2014-03-01 (Illustrative reference; subject to active gazette verification)',
  currency: 'JOD',
  branchScope: {
    ar: 'تأمين الشيخوخة والعجز والوفاة فقط (حساب توضيحي معزول — لا يمثل مجموع كافة فروع الضمان)',
    en: 'Old-Age, Disability & Death Insurance ONLY (Isolated Illustrative Calculation — Not Full Multi-Branch Total)',
  },
  mandatoryEmployeeOldAgeDisabilityDeathRate: 0.065, // 6.5% (OADD branch only)
  mandatoryEmployerOldAgeDisabilityDeathRate: 0.11, // 11.0% (OADD branch only)
  voluntarySubscriberOldAgeDisabilityDeathRate: 0.175, // 17.5% (OADD branch only)
  statutoryMinimumWageJOD: null, // Explicitly unverified — never fabricate
  statutoryWageCeilingJOD: null, // Explicitly unverified — never fabricate
  largeWageNoticeThresholdJOD: 3000, // Non-statutory UI advisory trigger only (NOT a legal limit)
  largeWageNoticeIsStatutoryLimit: false,
  otherBranchesIncluded: false,
  excludedBranchesNote: {
    ar: 'ملاحظة قانونية: لا تشمل هذه النسب فروع التأمين الأخرى (مثل إصابات العمل، الأمومة، أو التعطل عن العمل) التي تخضع لنسب إضافية وأحكام منفصلة حسب التشريعات النافذة.',
    en: 'Legal Scope Note: These rates exclude other social security branches (such as Work Injuries, Maternity, and Unemployment Insurance), which carry separate statutory rates and rules.',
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
      ar: 'يعتمد تقييم استحقاق التقاعد على العمر الفعلي عند التقديم مع فوارق تشريعية في السن القانوني بين الذكور والإناث، وتخضع العتبات الدقيقة وتاريخ بدء الاشتراك للتحقق القانوني من النصوص السارية.',
      en: 'Retirement eligibility evaluates actual age with gender-specific statutory tracks; exact applicable age thresholds and minimum insurable age limits are pending legal verification against active legislation.',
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
      ar: 'يتطلب استحقاق الراتب التقاعدي استيفاء الحد الأدنى من الاشتراكات الشهرية، وتختلف المدة المطلوبة بين تقاعد الشيخوخة والتقاعد المبكر والمهن الخطرة أو العجز، وهي قيد التحقق القانوني.',
      en: 'Pension entitlement requires accumulating a statutory minimum number of monthly contributions, varying across old-age, early retirement, hazardous work, and disability (pending legal verification).',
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

export const FUTURE_INTEGRATION_METADATA = {
  backendTarget: 'Python 3.12 / FastAPI',
  databaseTarget: 'MySQL 8.x (Relational Rules & Audit Schema)',
  authStandard: 'OAuth 2.0 / JWT with Role-Based Access',
  dataIntegrationTarget: 'Authorized Official SSC APIs / Verified Gazette Sync',
  liveConnectionActive: false,
} as const;
