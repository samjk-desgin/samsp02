import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Eraser,
  ExternalLink,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import { DisclaimerBanner } from '../components/common/DisclaimerBanner';
import { useLanguage } from '../context/LanguageContext';
import { assessPreliminaryEligibility } from '../engine/calculations';
import { createUserSavedItem, deleteUserSavedItem, loadUserSavedItems } from '../lib/savedItems';
import { useAuthenticationGate } from '../components/account/AuthenticationGate';
import {
  EligibilityAssessmentInput,
  GenderOption,
  InsuranceHistoryContext,
  MembershipType,
  PageId,
} from '../types/socialSecurity';

interface EligibilityPageProps {
  onNavigate?: (page: PageId) => void;
}

interface SavedEligibilityPayload {
  savedAt: string;
  input: EligibilityAssessmentInput;
  preliminaryStatus: string;
  computedAgeYears: number | null;
  subscribedMonths: number | null;
  actualServiceMonths: number | null;
}

interface SavedEligibilityCheck extends SavedEligibilityPayload {
  id: string;
}

function isSavedEligibilityPayload(value: unknown): value is SavedEligibilityPayload {
  if (!value || typeof value !== 'object') return false;
  const item = value as Partial<SavedEligibilityPayload>;
  return typeof item.savedAt === 'string' &&
    Boolean(item.input && typeof item.input === 'object') &&
    typeof item.preliminaryStatus === 'string' &&
    (typeof item.computedAgeYears === 'number' || item.computedAgeYears === null) &&
    (typeof item.subscribedMonths === 'number' || item.subscribedMonths === null) &&
    (typeof item.actualServiceMonths === 'number' || item.actualServiceMonths === null);
}

function formatArabicMonthCount(value: number): string {
  if (value === 1) return 'شهر';
  if (value === 2) return 'شهران';
  return `${value} أشهر`;
}

function getAgeRequirementDetail(dateOfBirth: string, requiredAge: number, isMet: boolean, language: 'ar' | 'en') {
  const [year, month, day] = dateOfBirth.split('-').map(Number);
  if (!year || !month || !day) return language === 'ar' ? 'تاريخ الميلاد غير متاح' : 'Date of birth unavailable';
  const target = new Date(year + requiredAge, month - 1, day);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const formatDate = (value: Date) => new Intl.DateTimeFormat(language === 'ar' ? 'ar-JO' : 'en-GB', {
    day: '2-digit', month: '2-digit', year: 'numeric'
  }).format(value);
  if (isMet) return language === 'ar'
    ? `تم بلوغ السن المطلوب في ${formatDate(target)}.`
    : `Required age reached on ${formatDate(target)}.`;
  let months = (target.getFullYear() - today.getFullYear()) * 12 + target.getMonth() - today.getMonth();
  const anchor = new Date(today.getFullYear(), today.getMonth() + months, today.getDate());
  if (anchor > target) months--;
  const monthAnchor = new Date(today.getFullYear(), today.getMonth() + months, today.getDate());
  const days = Math.max(0, Math.round((target.getTime() - monthAnchor.getTime()) / 86400000));
  return language === 'ar'
    ? `تبلغ السن في ${formatDate(target)}؛ المتبقي ${months} شهراً و${days} يوماً.`
    : `You reach the required age on ${formatDate(target)}; ${months} months and ${days} days remaining.`;
}

const SAMPLE_ELIGIBILITY_INPUT: EligibilityAssessmentInput = {
  dateOfBirth: '1960-04-12',
  gender: GenderOption.MALE,
  membershipType: MembershipType.MANDATORY_EMPLOYEE,
  subscribedMonthsInput: '192',
  actualServiceMonthsInput: '192',
  serviceEnded: true,
  officiallyClassifiedHazardousOccupation: false,
  hazardousOccupationMonthsLast10YearsInput: '0',
  actualServiceMonthsBefore20140301Input: '',
  firstCoverageDateInput: '',
  insuranceHistory: InsuranceHistoryContext.STANDARD_GENERAL,
};

const EMPTY_ELIGIBILITY_INPUT: EligibilityAssessmentInput = {
  dateOfBirth: '',
  gender: GenderOption.UNSPECIFIED,
  membershipType: MembershipType.MANDATORY_EMPLOYEE,
  subscribedMonthsInput: '',
  actualServiceMonthsInput: '',
  serviceEnded: false,
  officiallyClassifiedHazardousOccupation: false,
  hazardousOccupationMonthsLast10YearsInput: '',
  actualServiceMonthsBefore20140301Input: '',
  insuranceHistory: InsuranceHistoryContext.STANDARD_GENERAL,
};

export function EligibilityPage({ onNavigate }: EligibilityPageProps) {
  const { t, dir, pickText } = useLanguage();
  const { session, requestAuthentication } = useAuthenticationGate();
  const DirectionalArrow = dir === 'rtl' ? ArrowLeft : ArrowRight;
  const resultsRef = useRef<HTMLElement | null>(null);

  // Start with a blank form so sample values can never be mistaken for a visitor's records.
  const [dateOfBirth, setDateOfBirth] = useState<string>(EMPTY_ELIGIBILITY_INPUT.dateOfBirth);
  const [gender, setGender] = useState<GenderOption>(EMPTY_ELIGIBILITY_INPUT.gender);
  const [membershipType, setMembershipType] = useState<MembershipType>(EMPTY_ELIGIBILITY_INPUT.membershipType);
  const [subscribedMonthsInput, setSubscribedMonthsInput] = useState<string>(EMPTY_ELIGIBILITY_INPUT.subscribedMonthsInput);
  const [actualServiceMonthsInput, setActualServiceMonthsInput] = useState<string>(EMPTY_ELIGIBILITY_INPUT.actualServiceMonthsInput);
  const [serviceEnded, setServiceEnded] = useState<boolean>(false);
  const [officiallyClassifiedHazardousOccupation, setOfficiallyClassifiedHazardousOccupation] = useState<boolean>(false);
  const [hazardousOccupationMonthsLast10YearsInput, setHazardousOccupationMonthsLast10YearsInput] = useState<string>('');
  const [actualServiceMonthsBefore20140301Input, setActualServiceMonthsBefore20140301Input] = useState<string>('');
  const [firstCoverageDateInput, setFirstCoverageDateInput] = useState<string>('');
  const [insuranceHistory, setInsuranceHistory] = useState<InsuranceHistoryContext>(EMPTY_ELIGIBILITY_INPUT.insuranceHistory);
  const [submittedInput, setSubmittedInput] = useState<EligibilityAssessmentInput>(EMPTY_ELIGIBILITY_INPUT);
  const [hasSubmittedAssessment, setHasSubmittedAssessment] = useState(false);
  const [savedChecks, setSavedChecks] = useState<SavedEligibilityCheck[]>([]);
  const [savedNotice, setSavedNotice] = useState('');
  const [savingCheck, setSavingCheck] = useState(false);

  useEffect(() => {
    let active = true;
    loadUserSavedItems<SavedEligibilityPayload>('eligibility_check')
      .then((items) => {
        if (!active || items === null) return;
        const validItems = items
          .filter((item) => isSavedEligibilityPayload(item.payload))
          .map((item) => ({ ...item.payload, id: item.id }))
          .slice(0, 10);
        setSavedChecks(validItems);
      })
      .catch(() => {
        if (active) setSavedNotice(dir === 'rtl'
          ? 'تعذّر تحميل الفحوصات المحفوظة من الحساب.'
          : 'Saved eligibility checks could not be loaded.');
      });
    return () => { active = false; };
  }, [dir]);

  const draftInput: EligibilityAssessmentInput = useMemo(
    () => ({
      dateOfBirth,
      gender,
      membershipType,
      subscribedMonthsInput,
      actualServiceMonthsInput,
      serviceEnded,
      officiallyClassifiedHazardousOccupation,
      hazardousOccupationMonthsLast10YearsInput,
      actualServiceMonthsBefore20140301Input,
      firstCoverageDateInput,
      insuranceHistory,
    }),
    [dateOfBirth, gender, membershipType, subscribedMonthsInput, actualServiceMonthsInput, serviceEnded, officiallyClassifiedHazardousOccupation, hazardousOccupationMonthsLast10YearsInput, actualServiceMonthsBefore20140301Input, firstCoverageDateInput, insuranceHistory]
  );

  const draftValidation = useMemo(
    () => assessPreliminaryEligibility(draftInput),
    [draftInput]
  );

  const assessment = useMemo(
    () => assessPreliminaryEligibility(submittedInput),
    [submittedInput]
  );

  const hasPendingChanges =
    draftInput.dateOfBirth !== submittedInput.dateOfBirth ||
    draftInput.gender !== submittedInput.gender ||
    draftInput.membershipType !== submittedInput.membershipType ||
    draftInput.subscribedMonthsInput !== submittedInput.subscribedMonthsInput ||
    draftInput.actualServiceMonthsInput !== submittedInput.actualServiceMonthsInput ||
    draftInput.serviceEnded !== submittedInput.serviceEnded ||
    draftInput.officiallyClassifiedHazardousOccupation !== submittedInput.officiallyClassifiedHazardousOccupation ||
    draftInput.hazardousOccupationMonthsLast10YearsInput !== submittedInput.hazardousOccupationMonthsLast10YearsInput ||
    draftInput.actualServiceMonthsBefore20140301Input !== submittedInput.actualServiceMonthsBefore20140301Input ||
    draftInput.firstCoverageDateInput !== submittedInput.firstCoverageDateInput ||
    draftInput.insuranceHistory !== submittedInput.insuranceHistory;

  const handleLoadSample = () => {
    setDateOfBirth(SAMPLE_ELIGIBILITY_INPUT.dateOfBirth);
    setGender(SAMPLE_ELIGIBILITY_INPUT.gender);
    setMembershipType(SAMPLE_ELIGIBILITY_INPUT.membershipType);
    setSubscribedMonthsInput(SAMPLE_ELIGIBILITY_INPUT.subscribedMonthsInput);
    setActualServiceMonthsInput(SAMPLE_ELIGIBILITY_INPUT.actualServiceMonthsInput);
    setServiceEnded(true);
    setOfficiallyClassifiedHazardousOccupation(false);
    setHazardousOccupationMonthsLast10YearsInput('0');
    setActualServiceMonthsBefore20140301Input('');
    setFirstCoverageDateInput('');
    setInsuranceHistory(SAMPLE_ELIGIBILITY_INPUT.insuranceHistory);
    setSubmittedInput(SAMPLE_ELIGIBILITY_INPUT);
    setHasSubmittedAssessment(true);
  };

  const handleClear = () => {
    setDateOfBirth(EMPTY_ELIGIBILITY_INPUT.dateOfBirth);
    setGender(EMPTY_ELIGIBILITY_INPUT.gender);
    setMembershipType(EMPTY_ELIGIBILITY_INPUT.membershipType);
    setSubscribedMonthsInput(EMPTY_ELIGIBILITY_INPUT.subscribedMonthsInput);
    setActualServiceMonthsInput(EMPTY_ELIGIBILITY_INPUT.actualServiceMonthsInput);
    setServiceEnded(false);
    setOfficiallyClassifiedHazardousOccupation(false);
    setHazardousOccupationMonthsLast10YearsInput('');
    setActualServiceMonthsBefore20140301Input('');
    setFirstCoverageDateInput('');
    setInsuranceHistory(EMPTY_ELIGIBILITY_INPUT.insuranceHistory);
    setSubmittedInput(EMPTY_ELIGIBILITY_INPUT);
    setHasSubmittedAssessment(false);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!draftValidation.isInputValid) {
      setHasSubmittedAssessment(false);
      setSavedNotice('');
      return;
    }
    setSubmittedInput(draftInput);
    setHasSubmittedAssessment(true);
    resultsRef.current?.focus({ preventScroll: true });
  };

  const saveAssessment = async () => {
    if (!hasSubmittedAssessment || savingCheck) return;
    if (!session) {
      setSavedNotice(dir === 'rtl'
        ? 'سجّلي الدخول لحفظ نتيجة الفحص في حسابك. ستبقى النتيجة ظاهرة؛ وبعد الدخول اضغطي حفظ مرة أخرى.'
        : 'Sign in to save this check to your account. Your result will stay on screen; after signing in, press Save again.');
      requestAuthentication();
      return;
    }
    setSavingCheck(true);
    setSavedNotice('');
    const payload: SavedEligibilityPayload = {
      savedAt: new Date().toISOString(),
      input: { ...submittedInput },
      preliminaryStatus: assessment.preliminaryStatus,
      computedAgeYears: assessment.computedAgeYears,
      subscribedMonths: assessment.subscribedMonths,
      actualServiceMonths: assessment.actualServiceMonths,
    };
    try {
      const duplicate = savedChecks.find((item) =>
        JSON.stringify(item.input) === JSON.stringify(payload.input)
      );
      if (duplicate) {
        setSavedNotice(dir === 'rtl'
          ? 'هذا الفحص محفوظ مسبقاً في حسابك.'
          : 'This eligibility check is already saved to your account.');
        return;
      }
      const title = (dir === 'rtl' ? 'فحص أهلية · ' : 'Eligibility check · ')
        + new Date(payload.savedAt).toLocaleDateString(dir === 'rtl' ? 'ar-JO' : 'en-GB');
      const id = await createUserSavedItem('eligibility_check', title, payload);
      if (!id) throw new Error('AUTH_REQUIRED');
      setSavedChecks((current) => [{ ...payload, id }, ...current].slice(0, 10));
      setSavedNotice(dir === 'rtl'
        ? 'تم حفظ الفحص في حسابك ويمكنك استعادته لاحقاً.'
        : 'Eligibility check saved to your account. You can restore it later.');
    } catch {
      setSavedNotice(dir === 'rtl'
        ? 'تعذّر حفظ الفحص في الحساب. يرجى المحاولة مرة أخرى.'
        : 'Could not save this check to your account. Please try again.');
    } finally {
      setSavingCheck(false);
    }
  };

  const restoreSavedCheck = (saved: SavedEligibilityCheck) => {
    const input = saved.input;
    setDateOfBirth(input.dateOfBirth || '');
    setGender(input.gender);
    setMembershipType(input.membershipType);
    setSubscribedMonthsInput(input.subscribedMonthsInput || '');
    setActualServiceMonthsInput(input.actualServiceMonthsInput || '');
    setServiceEnded(Boolean(input.serviceEnded));
    setOfficiallyClassifiedHazardousOccupation(Boolean(input.officiallyClassifiedHazardousOccupation));
    setHazardousOccupationMonthsLast10YearsInput(input.hazardousOccupationMonthsLast10YearsInput || '');
    setActualServiceMonthsBefore20140301Input(input.actualServiceMonthsBefore20140301Input || '');
    setFirstCoverageDateInput(input.firstCoverageDateInput || '');
    setInsuranceHistory(input.insuranceHistory || InsuranceHistoryContext.STANDARD_GENERAL);
    setSubmittedInput({ ...input });
    setHasSubmittedAssessment(true);
    setSavedNotice(dir === 'rtl' ? 'تمت استعادة بيانات الفحص.' : 'Eligibility check restored.');
    resultsRef.current?.focus({ preventScroll: true });
  };

  const removeSavedCheck = async (id: string) => {
    try {
      await deleteUserSavedItem(id);
      setSavedChecks((current) => current.filter((item) => item.id !== id));
      setSavedNotice(dir === 'rtl' ? 'تم حذف الفحص المحفوظ.' : 'Saved check deleted.');
    } catch {
      setSavedNotice(dir === 'rtl' ? 'تعذّر حذف الفحص من الحساب.' : 'Could not delete the saved check.');
    }
  };

  const hasDobError = draftValidation.validationErrors.some((err) =>
    err === 'MISSING_DOB' ||
    err === 'INVALID_DOB' ||
    err === 'FUTURE_DOB' ||
    err === 'UNREALISTIC_DOB'
  );
  const hasMonthsError = draftValidation.validationErrors.some((err) =>
    err === 'MISSING_MONTHS' ||
    err === 'INVALID_MONTHS' ||
    err === 'NEGATIVE_MONTHS' ||
    err === 'EXCESSIVE_MONTHS'
  );

  const standardOldAgeRoute = submittedInput.insuranceHistory === InsuranceHistoryContext.STANDARD_GENERAL ||
    submittedInput.insuranceHistory === InsuranceHistoryContext.PRE_2009_TRANSITION;
  const requiredOldAgeAge = submittedInput.gender === GenderOption.MALE ? 60 : submittedInput.gender === GenderOption.FEMALE ? 55 : null;
  const oldAgeAgeMet = requiredOldAgeAge !== null && assessment.computedAgeYears !== null && assessment.computedAgeYears >= requiredOldAgeAge;
  const oldAgeTotalMet = assessment.subscribedMonths !== null && assessment.subscribedMonths >= 180;
  const oldAgeActualMet = assessment.actualServiceMonths !== null && assessment.actualServiceMonths >= 84;
  const oldAgeSummary = !standardOldAgeRoute || requiredOldAgeAge === null
    ? (dir === 'rtl' ? 'يحتاج تحققاً' : 'Needs verification')
    : oldAgeAgeMet && oldAgeTotalMet && oldAgeActualMet
      ? (dir === 'rtl' ? 'مستوفٍ مبدئياً' : 'Preliminarily met')
      : (dir === 'rtl' ? 'غير مستوفٍ' : 'Not met');
  const oldAgeConditionRows = [
    {
      label: dir === 'rtl' ? 'العمر' : 'Age',
      met: oldAgeAgeMet,
      detail: requiredOldAgeAge === null
        ? (dir === 'rtl' ? 'حدّد الجنس لتحديد السن القانوني' : 'Select gender to determine the statutory age')
        : assessment.computedAgeYears === null
          ? (dir === 'rtl' ? 'العمر غير متاح' : 'Age unavailable')
          : oldAgeAgeMet
          ? (dir === 'rtl' ? `المطلوب ${requiredOldAgeAge} سنة — متحقق` : `Required: ${requiredOldAgeAge} years — met`)
          : getAgeRequirementDetail(submittedInput.dateOfBirth, requiredOldAgeAge, oldAgeAgeMet, dir === 'rtl' ? 'ar' : 'en'),
    },
    {
      label: dir === 'rtl' ? 'إجمالي الاشتراكات' : 'Total contributions',
      met: oldAgeTotalMet,
      detail: assessment.subscribedMonths === null
        ? (dir === 'rtl' ? 'الإجمالي غير متاح' : 'Total unavailable')
        : oldAgeTotalMet
          ? (dir === 'rtl' ? `${assessment.subscribedMonths} من 180 شهراً — متحقق` : `${assessment.subscribedMonths} of 180 months — met`)
          : (dir === 'rtl' ? `ينقصك ${formatArabicMonthCount(180 - assessment.subscribedMonths)}` : `${180 - assessment.subscribedMonths} months short`),
    },
    {
      label: dir === 'rtl' ? 'الاشتراكات الفعلية' : 'Actual contributions',
      met: oldAgeActualMet,
      detail: assessment.actualServiceMonths === null
        ? (dir === 'rtl' ? 'الاشتراكات الفعلية غير متاحة' : 'Actual contributions unavailable')
        : oldAgeActualMet
          ? (dir === 'rtl' ? `${assessment.actualServiceMonths} من 84 شهراً — متحقق` : `${assessment.actualServiceMonths} of 84 months — met`)
          : (dir === 'rtl' ? `ينقصك ${formatArabicMonthCount(84 - assessment.actualServiceMonths)} فعلية` : `${84 - assessment.actualServiceMonths} actual months short`),
    },
  ];
  const oldAgeMissingSummary = [
    ...(requiredOldAgeAge === null
      ? [dir === 'rtl' ? 'تحديد الجنس لتحديد السن القانوني' : 'Select gender to determine the statutory age']
      : assessment.computedAgeYears === null
      ? [dir === 'rtl' ? 'إدخال تاريخ ميلاد صالح' : 'Enter a valid date of birth']
      : !oldAgeAgeMet
      ? [dir === 'rtl' ? `بلوغ سن ${requiredOldAgeAge}` : `Reach age ${requiredOldAgeAge}`]
      : []),
    ...(assessment.subscribedMonths === null
      ? [dir === 'rtl' ? 'إدخال إجمالي أشهر الاشتراك' : 'Enter total contribution months']
      : assessment.subscribedMonths < 180
      ? [dir === 'rtl' ? 'استكمال 180 اشتراكاً' : 'Complete 180 contribution months']
      : []),
    ...(assessment.actualServiceMonths === null
      ? [dir === 'rtl' ? 'إدخال أشهر الخدمة الفعلية' : 'Enter actual-service months']
      : assessment.actualServiceMonths < 84
      ? [dir === 'rtl' ? 'استكمال 84 اشتراكاً فعلياً' : 'Complete 84 actual-service months']
      : []),
  ];
  const fieldErrors = draftValidation.validationErrors;
  const errorText = (code: string) => {
    const ar: Record<string, string> = {
      MISSING_DOB: 'أدخل تاريخ الميلاد.',
      INVALID_DOB: 'تاريخ الميلاد غير صالح.',
      FUTURE_DOB: 'تاريخ الميلاد لا يمكن أن يكون في المستقبل.',
      UNREALISTIC_DOB: 'العمر الناتج غير منطقي.',
      MISSING_MONTHS: 'أدخل إجمالي أشهر الاشتراك.',
      INVALID_MONTHS: 'أدخل عدداً صحيحاً من الأشهر.',
      NEGATIVE_MONTHS: 'لا تقبل الأشهر السالبة.',
      EXCESSIVE_MONTHS: 'عدد الأشهر يتجاوز الحد الفني المسموح.',
      MISSING_ACTUAL_MONTHS: 'أدخل عدد الاشتراكات الفعلية.',
      INVALID_ACTUAL_MONTHS: 'عدد الاشتراكات الفعلية غير صالح.',
      ACTUAL_EXCEEDS_TOTAL: 'الاشتراكات الفعلية لا تتجاوز الإجمالي.',
      INVALID_HISTORICAL_ACTUAL_MONTHS: 'أدخل عدداً صحيحاً أو صفراً.',
      HISTORICAL_ACTUAL_EXCEEDS_TOTAL: 'اشتراكات ما قبل 2014 لا تتجاوز إجمالي الاشتراكات الفعلية.',
      INVALID_FIRST_COVERAGE_DATE: 'تاريخ أول شمول غير صالح أو يقع في المستقبل.',
      TOTAL_EXCEEDS_POSSIBLE_MONTHS: 'إجمالي الأشهر يتجاوز المدة الممكنة منذ أول شمول.',
      ACTUAL_EXCEEDS_POSSIBLE_MONTHS: 'الأشهر الفعلية تتجاوز المدة الممكنة منذ أول شمول.',
      PRE2014_AFTER_FIRST_COVERAGE: 'يجب أن تكون اشتراكات ما قبل 2014 صفراً لأن أول شمول بعد 28/2/2014.',
    };
    const en: Record<string, string> = {
      MISSING_DOB: 'Enter your date of birth.',
      INVALID_DOB: 'Date of birth is invalid.',
      FUTURE_DOB: 'Date of birth cannot be in the future.',
      UNREALISTIC_DOB: 'The resulting age is implausible.',
      MISSING_MONTHS: 'Enter total subscribed months.',
      INVALID_MONTHS: 'Enter a whole number of months.',
      NEGATIVE_MONTHS: 'Negative months are not accepted.',
      EXCESSIVE_MONTHS: 'Month count exceeds the technical limit.',
      MISSING_ACTUAL_MONTHS: 'Enter actual contribution months.',
      INVALID_ACTUAL_MONTHS: 'Actual contribution months are invalid.',
      ACTUAL_EXCEEDS_TOTAL: 'Actual contributions cannot exceed the total.',
      INVALID_HISTORICAL_ACTUAL_MONTHS: 'Enter a whole number or zero.',
      HISTORICAL_ACTUAL_EXCEEDS_TOTAL: 'Pre-2014 contributions cannot exceed total actual contributions.',
      INVALID_FIRST_COVERAGE_DATE: 'First coverage date is invalid or in the future.',
      TOTAL_EXCEEDS_POSSIBLE_MONTHS: 'Total months exceed the possible period since first coverage.',
      ACTUAL_EXCEEDS_POSSIBLE_MONTHS: 'Actual months exceed the possible period since first coverage.',
      PRE2014_AFTER_FIRST_COVERAGE: 'Pre-2014 contributions must be zero when first coverage began after 28 February 2014.',
    };
    return (dir === 'rtl' ? ar : en)[code] || code;
  };

  const statusTone =
    assessment.preliminaryStatus === 'preliminary_records_complete_pending_legal'
      ? 'border-[#BFE3DA] bg-[#F2FBF8] text-[#10382F]'
      : assessment.preliminaryStatus === 'missing_basic_prerequisites'
      ? 'border-[#E6C98B] bg-[#FFFBEB] text-[#4A3610]'
      : 'border-[#F1C5C5] bg-[#FFF5F5] text-[#9E2424]';

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <p className="text-xs font-bold tracking-[0.08em] text-[#176B87]">
          {t.eligibility.kicker}
        </p>
        <h1 className="headline-balance text-3xl font-extrabold tracking-tight text-[#10243A] sm:text-4xl">
          {t.eligibility.title}
        </h1>
        <p className="max-w-3xl text-sm leading-relaxed text-[#4B6073]">
          {t.eligibility.subtitle}
        </p>
      </div>

      <DisclaimerBanner
        title={dir === 'rtl' ? 'أداة إرشادية' : 'Guidance tool'}
        body={t.eligibility.privacyBanner}
        tone="privacy"
      />

      <DisclaimerBanner
        title={dir === 'rtl' ? 'مشروع تعديل قانون الضمان لسنة 2026 — غير نافذ بعد' : '2026 Social Security amendment bill — not yet in force'}
        body={dir === 'rtl'
          ? 'أقرت لجنة العمل والتنمية الاجتماعية في مجلس الأعيان مشروع القانون المعدل لقانون الضمان الاجتماعي لسنة 2026 كما ورد من مجلس النواب بتاريخ 27/12/2026. هذا إقرار من اللجنة وليس نفاذاً للقانون؛ ولا تزال الإجراءات الدستورية والنشر في الجريدة الرسمية مطلوبة. وحتى دخوله حيز النفاذ، يعتمد هذا الفحص أحكام قانون الضمان الاجتماعي النافذ.'
          : 'On 27 Dec 2026, the Senate Labour and Social Development Committee approved the 2026 Social Security amendment bill as received from the House of Representatives. Committee approval does not bring the bill into force; the remaining constitutional steps and publication in the Official Gazette are still required. Until it takes effect, this check uses the currently effective Social Security Law.'}
        tone="warning"
      />

      <p className="text-xs leading-relaxed text-[#52677B]">
        {dir === 'rtl'
          ? 'المرجع القانوني للفحص: قانون الضمان الاجتماعي رقم (1) لسنة 2014 وتعديلاته النافذة، ومنه المادة 62/أ والمادة 64. آخر مراجعة مرجعية: 27/12/2026.'
          : 'Legal basis: Social Security Law No. 1 of 2014 and amendments in force, including Articles 62(a) and 64. Last reference review: 27 Dec 2026.'}
      </p>
      <div className="rounded-xl border border-[#DCE4EC] bg-[#F7FAFC] px-4 py-3 text-xs leading-relaxed text-[#40566B]">
        {dir === 'rtl'
          ? 'تعتمد أداة فحص الأهلية على أحكام القانون النافذ، وتفحص شروط الشيخوخة الاعتيادية ومسارات التقاعد المبكر العام والمهن الخطرة والأحكام الانتقالية ذات الصلة بالمادة 64. النتائج إرشادية وأولية، ويستلزم القرار النهائي مطابقة كشف الضمان والجهة المختصة.'
          : 'This guidance tool applies the currently effective law and checks standard old-age eligibility, general early-retirement and hazardous-occupation routes, and relevant transitional provisions under Article 64. Results are preliminary; final entitlement requires verification against the official SSC record and competent authority.'}
      </div>
      <p className="text-xs">
        <a href="https://petra.gov.jo/ar/index.php/en/news/lower-house-passes-2026-social-security-amendment-bill" target="_blank" rel="noopener noreferrer" className="font-semibold text-[#176B87] underline underline-offset-2">
          {t.eligibility.proposedLawNoticeLink}
        </a>
      </p>

      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
        {/* Form Panel */}
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-[#DCE4EC] bg-white shadow-[0_5px_22px_rgba(16,36,58,0.045)] p-6 space-y-5 lg:col-span-5"
        >
          <div className="space-y-2 border-b border-[#EEF2F6] pb-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-bold text-[#10243A]">
                {t.eligibility.formTitle}
              </h2>
              <button
                type="button"
                onClick={handleLoadSample}
                className="inline-flex items-center gap-1 cursor-pointer text-xs font-bold tracking-[0.08em] text-[#176B87] hover:text-[#10243A] whitespace-nowrap shrink-0"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.eligibility.loadSampleButton}</span>
              </button>
            </div>
            <p className="text-xs leading-relaxed text-[#4B6073]">
              {t.eligibility.sampleDataNotice}
            </p>
          </div>

          {/* Date of Birth */}
          <div className="space-y-1.5">
            <label
              htmlFor="eligibility-dob"
              className="block text-sm font-semibold text-[#10243A]"
            >
              {t.eligibility.dobLabel}
            </label>
            <input
              id="eligibility-dob"
              type="date"
              value={dateOfBirth}
              onChange={(e) => setDateOfBirth(e.target.value)}
              aria-invalid={hasDobError}
              className={`font-numeric w-full min-h-[44px] rounded-md border px-3.5 py-2 text-sm text-[#10243A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#176B87] ${
                hasDobError
                  ? 'border-[#C93B3B] bg-[#FFF8F8]'
                  : 'border-[#CBD6E2] bg-white focus:border-[#176B87]'
              }`}
            />
            <p className="text-xs leading-relaxed text-[#5A6F82]">{t.eligibility.dobHelp}</p>
            {fieldErrors.filter((code) => ['MISSING_DOB','INVALID_DOB','FUTURE_DOB','UNREALISTIC_DOB'].includes(code)).map((code) => <p key={code} className="text-xs font-semibold text-[#B42318]" role="alert">{errorText(code)}</p>)}
          </div>

          {/* Gender */}
          <div className="space-y-1.5">
            <label
              htmlFor="eligibility-gender"
              className="block text-sm font-semibold text-[#10243A]"
            >
              {t.eligibility.genderLabel}
            </label>
            <select
              id="eligibility-gender"
              value={gender}
              onChange={(e) => setGender(e.target.value as GenderOption)}
              className="w-full min-h-[44px] rounded-md border border-[#CBD6E2] bg-white px-3.5 py-2 text-sm text-[#10243A] focus:border-[#176B87] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#176B87]"
            >
              <option value={GenderOption.UNSPECIFIED}>
                {t.eligibility.genderOptions.unspecified}
              </option>
              <option value={GenderOption.MALE}>
                {t.eligibility.genderOptions.male}
              </option>
              <option value={GenderOption.FEMALE}>
                {t.eligibility.genderOptions.female}
              </option>
            </select>
            <p className="text-xs leading-relaxed text-[#5A6F82]">{t.eligibility.genderHelp}</p>
            {gender === GenderOption.UNSPECIFIED && <p className="text-xs text-[#9A6700]">{dir === 'rtl' ? 'حدّد الجنس لتحديد سن تقاعد الشيخوخة؛ وإلا ستظهر النتيجة «يحتاج تحققاً».' : 'Select gender to determine the old-age threshold; otherwise the result will require verification.'}</p>}
          </div>

          {/* Membership Type */}
          <div className="space-y-1.5">
            <label
              htmlFor="eligibility-membership"
              className="block text-sm font-semibold text-[#10243A]"
            >
              {t.eligibility.membershipLabel}
            </label>
            <select
              id="eligibility-membership"
              value={membershipType}
              onChange={(e) =>
                setMembershipType(e.target.value as MembershipType)
              }
              className="w-full min-h-[44px] rounded-md border border-[#CBD6E2] bg-white px-3.5 py-2 text-sm text-[#10243A] focus:border-[#176B87] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#176B87]"
            >
              <option value={MembershipType.MANDATORY_EMPLOYEE}>
                {t.calculator.membershipOptions[MembershipType.MANDATORY_EMPLOYEE].label}
              </option>
              <option value={MembershipType.VOLUNTARY_SUBSCRIBER}>
                {t.calculator.membershipOptions[MembershipType.VOLUNTARY_SUBSCRIBER].label}
              </option>
            </select>
          </div>

          {/* Total Subscribed Months */}
          <div className="space-y-1.5">
            <label
              htmlFor="eligibility-months"
              className="block text-sm font-semibold text-[#10243A]"
            >
              {t.eligibility.subscribedMonthsLabel}
            </label>
            <input
              id="eligibility-months"
              type="text"
              inputMode="numeric"
              value={subscribedMonthsInput}
              onChange={(e) => setSubscribedMonthsInput(e.target.value)}
              placeholder={t.eligibility.subscribedMonthsPlaceholder}
              aria-invalid={hasMonthsError}
              className={`font-numeric w-full min-h-[44px] rounded-md border px-3.5 py-2 text-sm text-[#10243A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#176B87] ${
                hasMonthsError
                  ? 'border-[#C93B3B] bg-[#FFF8F8]'
                  : 'border-[#CBD6E2] bg-white focus:border-[#176B87]'
              }`}
            />
            <p className="text-xs leading-relaxed text-[#5A6F82]">{t.eligibility.subscribedMonthsHelp}</p>
            {fieldErrors.filter((code) => ['MISSING_MONTHS','INVALID_MONTHS','NEGATIVE_MONTHS','EXCESSIVE_MONTHS','TOTAL_EXCEEDS_POSSIBLE_MONTHS'].includes(code)).map((code) => <p key={code} className="text-xs font-semibold text-[#B42318]" role="alert">{errorText(code)}</p>)}
          </div>

          {/* Actual Service Months */}
          <div className="space-y-1.5">
            <label
              htmlFor="eligibility-actual-months"
              className="block text-sm font-semibold text-[#10243A]"
            >
              {dir === 'rtl' ? 'عدد أشهر الاشتراكات الفعلية' : 'Actual Contribution Months'}
            </label>
            <input
              id="eligibility-actual-months"
              type="text"
              inputMode="numeric"
              value={actualServiceMonthsInput}
              onChange={(e) => setActualServiceMonthsInput(e.target.value)}
              placeholder={dir === 'rtl' ? 'مثال: 84' : 'e.g., 84'}
              aria-invalid={draftValidation.validationErrors.some((err) =>
                err === 'MISSING_ACTUAL_MONTHS' ||
                err === 'INVALID_ACTUAL_MONTHS' ||
                err === 'ACTUAL_EXCEEDS_TOTAL'
              )}
              className="font-numeric w-full min-h-[44px] rounded-md border border-[#CBD6E2] bg-white px-3.5 py-2 text-sm text-[#10243A] focus:border-[#176B87] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#176B87]"
            />
            <p className="text-xs leading-relaxed text-[#5A6F82]">
              {dir === 'rtl'
                ? 'أدخل أشهر الاشتراك الفعلية كما تظهر في كشف الضمان؛ وتشمل الاشتراكات الاختيارية المدفوعة والفترات التي يعاملها القانون كخدمة فعلية. لا تخلط بينها وبين مدة شراء استكمال تقاعد الشيخوخة. يجب ألا تتجاوز إجمالي أشهر الاشتراك.'
                : 'Enter actual contribution months as recorded by SSC, including paid voluntary contributions and periods the law treats as actual service. Do not confuse these with purchased periods used to complete old-age pension eligibility. This value cannot exceed total subscribed months.'}
            </p>
            {fieldErrors.filter((code) => ['MISSING_ACTUAL_MONTHS','INVALID_ACTUAL_MONTHS','ACTUAL_EXCEEDS_TOTAL','ACTUAL_EXCEEDS_POSSIBLE_MONTHS'].includes(code)).map((code) => <p key={code} className="text-xs font-semibold text-[#B42318]" role="alert">{errorText(code)}</p>)}
          </div>

          <div className="space-y-1.5">
            <label htmlFor="historical-actual-months" className="block text-sm font-semibold text-[#10243A]">
              {dir === 'rtl' ? 'الاشتراكات الفعلية حتى 28 شباط 2014 (إن وجدت)' : 'Actual contributions up to 28 February 2014 (if any)'}
            </label>
            <input id="historical-actual-months" type="text" inputMode="numeric" value={actualServiceMonthsBefore20140301Input} onChange={(e) => setActualServiceMonthsBefore20140301Input(e.target.value)} placeholder={dir === 'rtl' ? 'مثال: 180' : 'e.g., 180'} aria-invalid={draftValidation.validationErrors.includes('INVALID_HISTORICAL_ACTUAL_MONTHS') || draftValidation.validationErrors.includes('HISTORICAL_ACTUAL_EXCEEDS_TOTAL') || draftValidation.validationErrors.includes('PRE2014_AFTER_FIRST_COVERAGE')} className="font-numeric w-full min-h-[44px] rounded-md border border-[#CBD6E2] bg-white px-3.5 py-2 text-sm text-[#10243A]" />
            <p className="text-xs leading-relaxed text-[#5A6F82]">
              {dir === 'rtl' ? 'هذا الرقم مطلوب لفحص بعض المسارات الانتقالية في المادة 64/ب/4 والمادة 64/ز. أدخل الاشتراكات الفعلية حتى 28 شباط 2014 كما تظهر في كشف الضمان؛ إذا لم تكن لديك اشتراكات قبل ذلك التاريخ فاتركه فارغاً.' : 'This value is needed for certain transitional routes under Article 64(b)(4) and Article 64(g). Enter actual contributions through 28 February 2014 as shown on your SSC statement; leave blank if you had no contributions before that date.'}
            </p>
            {draftValidation.validationErrors.includes('INVALID_HISTORICAL_ACTUAL_MONTHS') && <p className="text-xs text-[#B42318]">{dir === 'rtl' ? 'أدخل عدداً صحيحاً بين 0 و900، أو اترك الحقل فارغاً.' : 'Enter a whole number from 0 to 900, or leave this field blank.'}</p>}
            {fieldErrors.filter((code) => ['INVALID_HISTORICAL_ACTUAL_MONTHS','HISTORICAL_ACTUAL_EXCEEDS_TOTAL','PRE2014_AFTER_FIRST_COVERAGE'].includes(code)).map((code) => <p key={code} className="text-xs font-semibold text-[#B42318]" role="alert">{errorText(code)}</p>)}
          </div>

          <div className="space-y-1.5">
            <label htmlFor="first-coverage-date" className="block text-sm font-semibold text-[#10243A]">
              {dir === 'rtl' ? 'تاريخ أول شمول بالضمان' : 'First Social Security coverage date'}
            </label>
            <input id="first-coverage-date" type="date" value={firstCoverageDateInput} onChange={(e) => setFirstCoverageDateInput(e.target.value)} aria-invalid={fieldErrors.includes('INVALID_FIRST_COVERAGE_DATE')} className="font-numeric w-full min-h-[44px] rounded-md border border-[#CBD6E2] bg-white px-3.5 py-2 text-sm text-[#10243A]" />
            <p className="text-xs leading-relaxed text-[#5A6F82]">
              {dir === 'rtl' ? 'أدخله لأي سنة، ويُستخدم للتحقق من صحة البيانات.' : 'Enter a date from any year; it is used to validate the entered data.'}
            </p>
            {fieldErrors.filter((code) => ['INVALID_FIRST_COVERAGE_DATE'].includes(code)).map((code) => <p key={code} className="text-xs font-semibold text-[#B42318]" role="alert">{errorText(code)}</p>)}
          </div>

          <div className="rounded-lg border border-[#DCE4EC] bg-[#F7FAFC] p-3 space-y-3">
            <label className="flex items-start gap-2 text-sm text-[#10243A]">
              <input type="checkbox" checked={serviceEnded} onChange={(e) => setServiceEnded(e.target.checked)} className="mt-1" />
              <span>{dir === 'rtl' ? 'انتهت خدمتي / توقفت عن العمل المشمول' : 'My covered service has ended'}</span>
            </label>
            {insuranceHistory === InsuranceHistoryContext.HAZARDOUS_OCCUPATION && (
              <>
                <label className="flex items-start gap-2 text-sm text-[#10243A]">
                  <input type="checkbox" checked={officiallyClassifiedHazardousOccupation} onChange={(e) => setOfficiallyClassifiedHazardousOccupation(e.target.checked)} className="mt-1" />
                  <span>{dir === 'rtl' ? 'المهنة مصنفة رسمياً كمهنة خطرة لدى الضمان' : 'The occupation is officially classified as hazardous by SSC'}</span>
                </label>
                <div className="space-y-1">
                  <label htmlFor="hazardous-months" className="block text-sm font-semibold text-[#10243A]">
                    {dir === 'rtl' ? 'اشتراكات المهنة الخطرة خلال آخر 10 سنوات (بالأشهر)' : 'Hazardous-occupation contributions in the last 10 years (months)'}
                  </label>
                  <input id="hazardous-months" type="number" min="0" max="120" value={hazardousOccupationMonthsLast10YearsInput} onChange={(e) => setHazardousOccupationMonthsLast10YearsInput(e.target.value)} className="w-full min-h-[44px] rounded-md border border-[#CBD6E2] bg-white px-3.5 py-2 text-sm" />
                  <p className="text-xs text-[#5A6F82]">{dir === 'rtl' ? 'المطلوب مبدئياً 60 اشتراكاً ضمن آخر 10 سنوات، ويجب أن يظهر ذلك في كشف الضمان.' : 'The preliminary threshold is 60 contributions within the last 10 years, as recorded by SSC.'}</p>
                  <p className="text-xs leading-relaxed text-[#5A6F82]">
                    {dir === 'rtl'
                      ? 'لا يكفي أن تبدو طبيعة العمل خطرة؛ يجب أن يكون المسمى والوصف الوظيفي مطابقين للجدول الرسمي. ومن معايير تحديد المهن الخطرة التعرض للمخاطر خلال 50% على الأقل من وقت العمل، كما أن المهن الإدارية والإشرافية لا تُعد خطرة لأغراض هذا النظام. ويلتزم صاحب العمل في المسار الحالي بأداء اشتراك إضافي بنسبة 1% عن أجر العامل في المهنة الخطرة. تحقق من تصنيفك وسجل اشتراكاتك لدى الضمان قبل الاستقالة أو تقديم الطلب.'
                      : 'A job seeming dangerous is not enough: the job title and description must match the official schedule. One of the bylaw’s criteria for identifying hazardous professions is exposure to occupational risks for at least 50% of working time. Administrative and supervisory jobs are not treated as hazardous under the bylaw. Under the current route, the employer must also pay an additional 1% contribution on the worker’s wage. Confirm your classification and contribution record with SSC before resigning or applying.'}
                  </p>
                </div>
              </>
            )}
          </div>

          {/* Relevant Insurance History */}
          <div className="space-y-1.5">
            <label
              htmlFor="eligibility-history"
              className="block text-sm font-semibold text-[#10243A]"
            >
              {t.eligibility.insuranceHistoryLabel}
            </label>
            <select
              id="eligibility-history"
              value={insuranceHistory}
              onChange={(e) =>
                setInsuranceHistory(e.target.value as InsuranceHistoryContext)
              }
              className="w-full min-h-[44px] rounded-md border border-[#CBD6E2] bg-white px-3.5 py-2 text-sm text-[#10243A] focus:border-[#176B87] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#176B87]"
            >
              {Object.values(InsuranceHistoryContext).map((ctx) => (
                <option key={ctx} value={ctx}>
                  {t.eligibility.insuranceHistoryOptions[ctx]}
                </option>
              ))}
            </select>
            <p className="text-xs leading-relaxed text-[#5A6F82]">
              {t.eligibility.insuranceHistoryHelp}
            </p>
          </div>

          {draftValidation.validationErrors.length > 0 && (
            <p className="text-xs font-semibold text-[#B42318]" role="status">
              {dir === 'rtl' ? 'صحّح الحقول المحددة.' : 'Correct the highlighted fields.'}
            </p>
          )}

          {hasPendingChanges && (
            <p
              role="status"
              className="rounded-md border border-[#CBE0EC] bg-[#F2F7FA] px-3 py-2 text-xs font-medium text-[#176B87]"
            >
              {t.eligibility.pendingSubmitNotice}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#EEF2F6] pt-4">
            <button
              type="button"
              onClick={handleClear}
              className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-md border border-[#CBD6E2] bg-white px-3.5 py-2 text-xs font-semibold text-[#4B6073] whitespace-nowrap shrink-0 transition-colors hover:bg-[#F4F7FA] hover:text-[#10243A]"
            >
              <Eraser className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.common.clear}</span>
            </button>

            <button
              type="submit"
              className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-md bg-[#10243A] px-4 py-2 text-xs font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#176B87] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#176B87]"
            >
              <span>{t.eligibility.submitButton}</span>
            </button>
          </div>
        </form>

        {/* Assessment Output Panel */}
        <section
          ref={resultsRef}
          tabIndex={-1}
          aria-live="polite"
          className="space-y-6 lg:col-span-7 focus:outline-none"
        >
          {!hasSubmittedAssessment ? (
            <div className="rounded-2xl border border-[#DCE4EC] bg-white p-6 shadow-[0_5px_22px_rgba(16,36,58,0.045)]">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#EAF4F8] text-[#176B87]">
                  <Clock className="h-5 w-5" aria-hidden="true" />
                </div>
                <div className="space-y-2">
                  <h2 className="text-base font-bold text-[#10243A]">
                    {dir === 'rtl' ? 'نتيجة فحص الأهلية ستظهر هنا' : 'Your eligibility assessment will appear here'}
                  </h2>
                  <p className="text-sm leading-relaxed text-[#4B6073]">
                    {dir === 'rtl'
                      ? 'يرجى إدخال البيانات في النموذج ثم اختيار «فحص الأهلية» لعرض العمر ومدة الاشتراك والتقييم الأولي. لم تظهر نتيجة بعد لعدم إرسال البيانات.'
                      : 'Enter your details in the form, then select “Check eligibility” to see your age, contribution periods, and preliminary assessment. No assessment has been run yet.'}
                  </p>
                </div>
              </div>
              <div className="mt-5 grid grid-cols-1 gap-3 border-t border-[#EEF2F6] pt-4 sm:grid-cols-3">
                <div className="rounded-lg bg-[#F7FAFC] p-3">
                  <p className="text-xs text-[#5A6F82]">{t.eligibility.computedAgeLabel}</p>
                  <p className="mt-1 text-sm font-semibold text-[#176B87]">{dir === 'rtl' ? 'بانتظار تاريخ الميلاد' : 'Awaiting date of birth'}</p>
                </div>
                <div className="rounded-lg bg-[#F7FAFC] p-3">
                  <p className="text-xs text-[#5A6F82]">{t.eligibility.recordedMonthsLabel}</p>
                  <p className="mt-1 text-sm font-semibold text-[#176B87]">{dir === 'rtl' ? 'بانتظار مدة الاشتراك' : 'Awaiting contribution months'}</p>
                </div>
                <div className="rounded-lg bg-[#F7FAFC] p-3">
                  <p className="text-xs text-[#5A6F82]">{dir === 'rtl' ? 'أشهر الاشتراكات الفعلية' : 'Actual contribution months'}</p>
                  <p className="mt-1 text-sm font-semibold text-[#176B87]">{dir === 'rtl' ? 'بانتظار الإدخال' : 'Awaiting input'}</p>
                </div>
              </div>
            </div>
          ) : (
            <>
              {/* Status & Explanation Card */}
                      <div className={`eligibility-result-status rounded-lg border p-5 space-y-4 ${statusTone}`}>
                        <div>
                          <p className="text-xs font-medium opacity-80">
                            {t.eligibility.resultsTitle}
                          </p>
                          <p className="mt-1.5 text-base font-bold">
                            {oldAgeSummary}
                          </p>
                        </div>
            
                        <div className="grid grid-cols-1 gap-2 border-t border-black/10 pt-3 sm:grid-cols-3">
                          {oldAgeConditionRows.map((item) => (
                            <div key={item.label} className="eligibility-result-metric rounded-lg border border-black/10 bg-white/60 p-3">
                              <p className="text-xs font-bold">{item.met ? '✅' : '❌'} {item.label}</p>
                              <p className="mt-1 text-xs leading-relaxed">{item.detail}</p>
                            </div>
                          ))}
                        </div>
                        <div className="grid grid-cols-1 gap-4 border-t border-black/10 pt-4 sm:grid-cols-3">
                          <div>
                            <span className="block text-xs opacity-80">
                              {t.eligibility.computedAgeLabel}
                            </span>
                            <span className="font-numeric mt-0.5 block text-lg font-bold">
                              {assessment.computedAgeYears !== null
                                ? `${assessment.computedAgeYears} ${t.common.yearsUnit} · ${assessment.computedAgeMonthsRemainder} ${t.common.monthsUnit}`
                                : '—'}
                            </span>
                          </div>
                          <div>
                            <span className="block text-xs opacity-80">
                              {t.eligibility.recordedMonthsLabel}
                            </span>
                            <span className="font-numeric mt-0.5 block text-lg font-bold">
                              {assessment.subscribedMonths !== null
                                ? `${assessment.subscribedMonths} ${t.common.monthsUnit} (${assessment.subscribedYearsFormatted} ${t.common.yearsUnit})`
                                : '—'}
                            </span>
                          </div>
                          <div>
                            <span className="block text-xs opacity-80">
                              {dir === 'rtl' ? 'أشهر الخدمة الفعلية' : 'Actual-Service Months'}
                            </span>
                            <span className="font-numeric mt-0.5 block text-lg font-bold">
                              {assessment.actualServiceMonths !== null
                                ? `${assessment.actualServiceMonths} ${t.common.monthsUnit}`
                                : '—'}
                            </span>
                          </div>
                        </div>
            
                        {assessment.preliminaryRouteMatches.length > 0 && (
                          <div className="rounded-md border border-[#BFE3DA] bg-[#F2FBF8] p-3 space-y-2">
                            <p className="text-xs font-bold">{dir === 'rtl' ? 'مسارات تقاعد مبكر قد تنطبق مبدئياً' : 'Potential preliminary early-retirement route matches'}</p>
                            {assessment.preliminaryRouteMatches.map((route, index) => (
                              <p key={index} className="text-xs leading-relaxed">{pickText(route)}</p>
                            ))}
                          </div>
                        )}
                        {assessment.specialCalculationNotes.length > 0 && (
                          <div className="rounded-md border border-[#E8D7A8] bg-[#FFFAEB] p-3 space-y-2">
                            <p className="text-xs font-bold">{dir === 'rtl' ? 'ملاحظة حول طريقة احتساب الراتب' : 'Pension calculation note'}</p>
                            {assessment.specialCalculationNotes.map((note, index) => (
                              <p key={index} className="text-xs leading-relaxed">{pickText(note)}</p>
                            ))}
                          </div>
                        )}
            
                        <div className="border-t border-black/10 pt-3">
                          <p className="text-xs font-semibold opacity-85">
                            {t.eligibility.resultExplanationTitle}
                          </p>
                          <p className="mt-1 text-sm leading-relaxed opacity-95">
                            {assessment.preliminaryStatus === 'missing_basic_prerequisites' && oldAgeMissingSummary.length > 0
                              ? (dir === 'rtl'
                                ? `الناقص: ${oldAgeMissingSummary.join('، ')}.`
                                : `Missing: ${oldAgeMissingSummary.join(', ')}.`)
                              : pickText(assessment.resultExplanation)}
                          </p>
                          <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-black/10 pt-3">
                            <button
                              type="button"
                              onClick={() => void saveAssessment()}
                              disabled={savingCheck}
                              className="inline-flex min-h-[38px] items-center rounded-lg bg-[#10243A] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#176B87] disabled:cursor-wait disabled:opacity-50"
                            >
                              {savingCheck
                                ? (dir === 'rtl' ? 'جارٍ الحفظ...' : 'Saving...')
                                : (dir === 'rtl' ? 'حفظ نتيجة الفحص في حسابي' : 'Save eligibility check')}
                            </button>
                            <p className="w-full text-xs leading-relaxed opacity-80">
                              {dir === 'rtl' ? 'عند تسجيل الدخول، تُرسل نتيجة الفحص إلى خادم SOCIVA (Supabase) وتُحفظ في حسابك؛ لا تُحفظ هذه النتيجة على الجهاز فقط.' : 'When signed in, this check is sent to SOCIVA’s server (Supabase) and saved to your account; it is not device-only storage.'}
                            </p>
                            {savedNotice && <p role="status" className="text-xs font-medium">{savedNotice}</p>}
                          </div>
                        </div>
                      </div>
            
                      {/* Satisfied vs Unsatisfied Summary */}
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div className="rounded-2xl border border-[#DCE4EC] bg-white shadow-[0_5px_22px_rgba(16,36,58,0.045)] p-5 space-y-3">
                          <div className="space-y-1">
                            <h2 className="text-sm font-bold text-[#10243A]">
                              {t.eligibility.satisfiedConditionsTitle}
                            </h2>
                            <p className="text-xs leading-relaxed text-[#4B6073]">
                              {t.eligibility.satisfiedConditionsNote}
                            </p>
                          </div>
                          {assessment.satisfiedConditions.length > 0 ? (
                            <ul className="space-y-2 text-xs leading-relaxed text-[#172B3A]">
                              {assessment.satisfiedConditions.map((cond, idx) => (
                                <li key={idx} className="flex items-start gap-2">
                                  <CheckCircle2
                                    className="mt-0.5 h-4 w-4 shrink-0 text-[#167A66]"
                                    aria-hidden="true"
                                  />
                                  <span>{pickText(cond).includes('رصيد اشتراكات فعلي') || pickText(cond).includes('Active contribution history recorded')
                                    ? (dir === 'rtl'
                                      ? (assessment.actualServiceMonths === null
                                      ? 'رصيد الاشتراكات الفعلية غير متاح.'
                                      : `تسجيل رصيد اشتراكات فعلي (${assessment.actualServiceMonths} ${formatArabicMonthCount(assessment.actualServiceMonths)}).`)
                                      : (assessment.actualServiceMonths === null
                                        ? 'Actual contribution balance unavailable.'
                                        : `Actual contribution balance recorded (${assessment.actualServiceMonths} months).`))
                                    : pickText(cond)}</span>
                                </li>
                              ))}
                            </ul>
                          ) : (
                            <p className="text-xs leading-relaxed text-[#5A6F82]">
                              {t.eligibility.noSatisfiedConditions}
                            </p>
                          )}
                        </div>
            
                        <div className="rounded-2xl border border-[#DCE4EC] bg-white shadow-[0_5px_22px_rgba(16,36,58,0.045)] p-5 space-y-3">
                          <h2 className="text-sm font-bold text-[#10243A]">
                            {t.eligibility.unsatisfiedConditionsTitle}
                          </h2>
                          {assessment.unsatisfiedConditions.length > 0 ? (
                            <ul className="space-y-2 text-xs leading-relaxed text-[#9E2424]">
                              {assessment.unsatisfiedConditions.map((cond, idx) => (
                                <li key={idx} className="flex items-start gap-2">
                                  <XCircle
                                    className="mt-0.5 h-4 w-4 shrink-0 text-[#9E2424]"
                                    aria-hidden="true"
                                  />
                                  <span>{pickText(cond)}</span>
                                </li>
                              ))}
                            </ul>
                          ) : (
                            <p className="text-xs leading-relaxed text-[#5A6F82]">
                              {t.eligibility.noUnsatisfiedConditions}
                            </p>
                          )}
                        </div>
                      </div>
            
                      {/* Missing Information */}
                      <div className="eligibility-missing-requirements rounded-2xl border border-[#DCE4EC] bg-white shadow-[0_5px_22px_rgba(16,36,58,0.045)] p-6">
                        <h2 className="text-base font-bold text-[#10243A]">
                          {t.eligibility.missingRequirementsTitle}
                        </h2>
                        {assessment.missingRequirements.length > 0 ? (
                          <ul className="eligibility-missing-list mt-3 space-y-2 text-sm text-[#4A3610]">
                            {assessment.missingRequirements.map((req, idx) => (
                              <li
                                key={idx}
                                className="flex items-start gap-2.5 rounded-md border border-[#F0DFB4] bg-[#FFFBEB] p-3"
                              >
                                <AlertCircle
                                  className="mt-0.5 h-4 w-4 shrink-0 text-[#9A6700]"
                                  aria-hidden="true"
                                />
                                <span>{pickText(req)}</span>
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <p className="mt-2 text-sm leading-relaxed text-[#4B6073]">
                            {t.eligibility.noMissingPrerequisites}
                          </p>
                        )}
                      </div>
            
                      {/* Legal references are collapsed by default to keep the result readable. */}
                      <details className="overflow-hidden rounded-2xl border border-[#DCE4EC] bg-white shadow-[0_5px_22px_rgba(16,36,58,0.045)]">
                        <summary className="cursor-pointer px-5 py-4 text-sm font-bold text-[#10243A]">
                          {dir === 'rtl' ? 'المواد القانونية والمصادر (عرض عند الحاجة)' : 'Legal articles and sources (expand when needed)'}
                        </summary>
                        <div className="border-t border-[#DCE4EC]">
                      {/* Legal Conditions Checklist */}
                      <div className="overflow-hidden">
                        <div className="border-b border-[#DCE4EC] px-6 py-4">
                          <h2 className="text-base font-bold text-[#10243A]">
                            {t.eligibility.conditionsTableTitle}
                          </h2>
                        </div>
            
                        <div className="divide-y divide-[#EEF2F6]">
                          {assessment.conditions.map((cond) => {
                            const OutcomeIcon =
                              cond.outcome === 'met_preliminary'
                                ? CheckCircle2
                                : cond.outcome === 'missing_requirement'
                                ? AlertCircle
                                : Clock;
                            const outcomeColor =
                              cond.outcome === 'met_preliminary'
                                ? 'text-[#167A66]'
                                : cond.outcome === 'missing_requirement'
                                ? 'text-[#9E2424]'
                                : 'text-[#9A6700]';
            
                            return (
                              <div key={cond.conditionId} className="p-5 space-y-2">
                                <div className="flex flex-wrap items-start justify-between gap-2">
                                  <h3 className="text-sm font-bold text-[#10243A]">
                                    {pickText(cond.title)}
                                  </h3>
                                  <span
                                    className={`inline-flex items-center gap-1.5 text-xs font-semibold ${outcomeColor}`}
                                  >
                                    <OutcomeIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
                                    <span>
                                      {t.eligibility.conditionOutcomeLabels[cond.outcome]}
                                    </span>
                                  </span>
                                </div>
                                <p className="text-xs leading-relaxed text-[#4B6073]">
                                  {pickText(cond.description)}
                                </p>
                                <p className="text-xs font-medium text-[#172B3A]">
                                  {pickText(cond.observedValue)}
                                </p>
                              </div>
                            );
                          })}
                        </div>
                      </div>
            
                      {/* Sources & Cross-Navigation */}
                      <div className="p-5 space-y-4">
                        <h2 className="text-sm font-bold text-[#10243A]">
                          {t.eligibility.sourcesTitle}
                        </h2>
                        <ul className="space-y-3 text-xs sm:text-sm">
                          {assessment.sources.map((src) => (
                            <li
                              key={src.id}
                              className="flex flex-col gap-1 border-b border-[#EEF2F6] pb-3 last:border-b-0 last:pb-0"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                {src.url ? (
                                  <a
                                    href={src.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1.5 font-medium text-[#176B87] underline-offset-4 hover:underline"
                                  >
                                    <span>{pickText(src.title)}</span>
                                    <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                  </a>
                                ) : (
                                  <span className="font-medium text-[#10243A]">
                                    {pickText(src.title)}
                                  </span>
                                )}
                                <span className="font-numeric text-xs text-[#9A6700]">
                                  {t.common.effectiveDateLabel}:{' '}
                                  {src.effectiveDate ?? t.common.pendingVerificationLabel}
                                </span>
                              </div>
                              <p className="text-xs leading-relaxed text-[#4B6073]">
                                {pickText(src.articleOrSection)}
                              </p>
                            </li>
                          ))}
                        </ul>
            
                        {onNavigate && (
                          <div className="flex flex-wrap items-center gap-4 border-t border-[#EEF2F6] pt-3">
                            <button
                              type="button"
                              onClick={() => onNavigate('guide')}
                              className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 text-xs font-bold tracking-[0.08em] text-[#176B87] hover:text-[#10243A]"
                            >
                              <span>{t.eligibility.nextStepGuideCta}</span>
                              <DirectionalArrow className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onNavigate('planner')}
                              className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 text-xs font-bold tracking-[0.08em] text-[#176B87] hover:text-[#10243A]"
                            >
                              <span>{t.eligibility.nextStepPlannerCta}</span>
                              <DirectionalArrow className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        )}
                      </div>
                        </div>
                      </details>
            </>
          )}

        </section>
      </div>

      {savedChecks.length > 0 && (
        <section className="space-y-3 rounded-2xl border border-[#DCE4EC] bg-white p-5 shadow-[0_5px_22px_rgba(16,36,58,0.045)]" aria-labelledby="saved-eligibility-title">
          <div>
            <h2 id="saved-eligibility-title" className="text-base font-bold text-[#10243A]">
              {dir === 'rtl' ? 'فحوصات الأهلية المحفوظة' : 'Saved eligibility checks'}
            </h2>
            <p className="mt-1 text-xs text-[#607286]">
              {dir === 'rtl' ? 'تُحفظ هذه النتائج في حسابك ويمكنك استعادتها أو حذفها.' : 'These checks are saved to your account and can be restored or deleted.'}
            </p>
          </div>
          <div className="space-y-2">
            {savedChecks.map((saved) => (
              <div key={saved.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#F4F8FB] px-3 py-3">
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#10243A]">
                    {t.eligibility.statusLabels[saved.preliminaryStatus as keyof typeof t.eligibility.statusLabels] || saved.preliminaryStatus}
                  </p>
                  <p className="mt-1 text-[11px] text-[#607286]">
                    {(saved.computedAgeYears === null ? '—' : String(saved.computedAgeYears) + ' ' + t.common.yearsUnit)}
                    {' · '}
                    {(saved.subscribedMonths === null ? '—' : String(saved.subscribedMonths) + ' ' + t.common.monthsUnit)}
                    {' · '}
                    {new Date(saved.savedAt).toLocaleString(dir === 'rtl' ? 'ar-JO' : 'en-GB')}
                  </p>
                </div>
                <div className="flex shrink-0 gap-2">
                  <button type="button" onClick={() => restoreSavedCheck(saved)} className="min-h-[34px] rounded-lg px-3 text-xs font-semibold text-[#176B87] hover:bg-[#EAF3F8]">
                    {dir === 'rtl' ? 'استعادة' : 'Restore'}
                  </button>
                  <button type="button" onClick={() => void removeSavedCheck(saved.id)} className="min-h-[34px] rounded-lg px-3 text-xs font-semibold text-[#9B3F3F] hover:bg-[#FCEEEE]">
                    {dir === 'rtl' ? 'حذف' : 'Delete'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <DisclaimerBanner
        title={t.common.disclaimerTitle}
        body={t.common.disclaimerBody}
        tone="info"
      />
    </div>
  );
}
