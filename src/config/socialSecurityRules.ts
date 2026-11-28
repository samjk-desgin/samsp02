import {
  ContributionRuleSet,
  LegalSourceReference,
  LegalVerificationStatus,
} from '../types/socialSecurity';

export const OFFICIAL_LEGAL_SOURCES: Record<string, LegalSourceReference> = {
  sscPortal: {
    id: 'ssc-official-portal',
    title: {
      ar: 'المؤسسة العامة للضمان الاجتماعي الأردنية (الموقع الرسمي)',
      en: 'Social Security Corporation (SSC) — Official Portal',
    },
    articleOrSection: {
      ar: 'بوابة التشريعات والخدمات التأمينية الرسمية',
      en: 'Official Legislation & Insurance Services Portal',
    },
    effectiveDate: '2014-03-01',
    url: 'https://www.ssc.gov.jo',
    verificationStatus: 'verified_statutory_principle',
  },
  lawNo1Of2014Branches: {
    id: 'law-1-2014-old-age-disability-death',
    title: {
      ar: 'قانون الضمان الاجتماعي رقم (1) لسنة 2014 وتعديلاته',
      en: 'Jordanian Social Security Law No. (1) of 2014 & Amendments',
    },
    articleOrSection: {
      ar: 'فرع تأمين الشيخوخة والعجز والوفاة (نسب توضيحية معزولة)',
      en: 'Old-Age, Disability & Death Insurance Branch (Isolated Illustrative Rates)',
    },
    effectiveDate: '2014-03-01',
    url: 'https://www.ssc.gov.jo',
    verificationStatus: 'verified_illustrative_branch',
  },
  lawNo1Of2014RetirementEligibility: {
    id: 'law-1-2014-retirement-eligibility',
    title: {
      ar: 'قانون الضمان الاجتماعي رقم (1) لسنة 2014 وتعديلاته — أحكام التقاعد',
      en: 'Jordanian Social Security Law No. (1) of 2014 & Amendments — Retirement Provisions',
    },
    articleOrSection: {
      ar: 'شروط استحقاق راتب تقاعد الشيخوخة والتقاعد المبكر (يتطلب مطابقة التعديلات السارية)',
      en: 'Old-Age & Early Retirement Entitlement Conditions (Requires Active Amendment Verification)',
    },
    effectiveDate: '2014-03-01',
    url: 'https://www.ssc.gov.jo',
    verificationStatus: 'pending_legal_verification',
  },
  wageLimitsSchedule: {
    id: 'ssc-wage-ceiling-minimum-schedule',
    title: {
      ar: 'الجداول الدورية للحد الأدنى والحد الأعلى للأجر الخاضع للضمان',
      en: 'Periodic Statutory Minimum Wage & Insurable Wage Ceiling Schedules',
    },
    articleOrSection: {
      ar: 'ربط الحد الأعلى بالتضخم وقرارات الحد الأدنى للأجور',
      en: 'Inflation-Indexed Wage Ceiling & Statutory Minimum Wage Determinations',
    },
    effectiveDate: 'Pending verification',
    url: 'https://www.ssc.gov.jo',
    verificationStatus: 'pending_legal_verification',
  },
};

/**
 * Centralized, configurable contribution rules module.
 * Isolated Old-Age, Disability & Death branch rates are explicitly separated
 * from full multi-branch employer/employee statutory totals.
 */
export const ACTIVE_CONTRIBUTION_RULES: ContributionRuleSet = {
  ruleId: 'JO-SSC-OADD-ILLUSTRATIVE-2014',
  versionLabel: 'OADD-Branch-Isolated-v1',
  effectiveDate: '2014-03-01',
  currency: 'JOD',
  branchScope: {
    ar: 'تأمين الشيخوخة والعجز والوفاة فقط (حساب توضيحي معزول — لا يمثل مجموع كافة فروع الضمان)',
    en: 'Old-Age, Disability & Death Insurance ONLY (Isolated Illustrative Calculation — Not Full Multi-Branch Total)',
  },
  mandatoryEmployeeOldAgeDisabilityDeathRate: 0.065, // 6.5%
  mandatoryEmployerOldAgeDisabilityDeathRate: 0.11, // 11.0%
  voluntarySubscriberOldAgeDisabilityDeathRate: 0.175, // 17.5%
  statutoryMinimumWageJOD: null, // Explicitly unverified — do not invent
  statutoryWageCeilingJOD: null, // Explicitly unverified — do not invent
  largeWageNoticeThresholdJOD: 3000,
  otherBranchesIncluded: false,
  excludedBranchesNote: {
    ar: 'ملاحظة قانونية: لا تشمل هذه النسب فروع التأمين الأخرى (مثل إصابات العمل، الأمومة، أو التعطل عن العمل) التي تخضع لنسب إضافية وأحكام منفصلة حسب التشريعات النافذة.',
    en: 'Legal Scope Note: These rates exclude other social security branches (such as Work Injuries, Maternity, and Unemployment Insurance), which carry separate statutory rates and rules.',
  },
  sourceReference: OFFICIAL_LEGAL_SOURCES.lawNo1Of2014Branches,
};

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
      ar: 'يعتمد تقييم استحقاق تقاعد الشيخوخة أو التقاعد المبكر في القانون الأردني على العمر الفعلي عند التقديم مع وجود فوارق تشريعية في السن القانوني بين الذكور والإناث، وتختلف العتبات الدقيقة حسب تاريخ بدء الاشتراك والتعديلات السارية.',
      en: 'Jordanian Social Security retirement eligibility evaluates actual age with gender-specific statutory age tracks; exact applicable thresholds depend on initial enrollment date and active statutory amendments.',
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
      ar: 'يتطلب استحقاق الراتب التقاعدي استيفاء الحد الأدنى من الاشتراكات الشهرية الفعليّة أو المضمومة، وتختلف المدة المطلوبة بين تقاعد الشيخوخة والتقاعد المبكر والمهن الخطرة أو العجز.',
      en: 'Pension entitlement requires accumulating a statutory minimum number of monthly contributions, which varies between old-age retirement, early retirement, hazardous work, and disability.',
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
      ar: 'قد تنطبق أحكام انتقالية خاصة على المشتركين قبل سريان التعديلات الجوهرية (مثل اشتراكات ما قبل تشرين الأول 2009 أو تعديلات 2014 وما بعدها) أو العاملين في المهن الخطرة.',
      en: 'Transitional clauses may apply based on initial coverage dates (such as pre-October 2009 history or Law No. 1 of 2014 and subsequent amendments) or hazardous occupation classifications.',
    },
    verificationStatus: 'pending_legal_verification',
    sourceReference: OFFICIAL_LEGAL_SOURCES.lawNo1Of2014RetirementEligibility,
  },
  {
    id: 'membership-track-consistency',
    title: {
      ar: 'تسجيل صفة الاشتراك (إلزامي / اختياري)',
      en: 'Recorded Coverage Track (Mandatory / Voluntary)',
    },
    description: {
      ar: 'يتم التحقق من استمرارية الشمول الإلزامي أو الاشتراك الاختياري لدى المؤسسة العامة للضمان الاجتماعي وعدم وجود انقطاعات غير مسواة عند تقديم طلب التخصيص الرسمي.',
      en: 'Official adjudication verifies continuous mandatory or voluntary coverage status and settled contribution records with the Social Security Corporation.',
    },
    verificationStatus: 'verified_statutory_principle',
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
