import {
  AlertCircle,
  Copy,
  ArrowLeft,
  ArrowRight,
  BookOpenCheck,
  Calculator,
  Eraser,
  ExternalLink,
  Info,
  RotateCcw,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { DisclaimerBanner } from '../components/common/DisclaimerBanner';
import { ACTIVE_CONTRIBUTION_RULES } from '../config/socialSecurityRules';
import { useLanguage } from '../context/LanguageContext';
import {
  calculateContributions,
  calculateStandardMandatoryBranchBreakdown,
  formatJodAmount,
  getContributionDisplayDecimals,
  roundToCurrency,
  validateMonthlyWageInput,
} from '../engine/calculations';
import { MembershipType, PageId } from '../types/socialSecurity';
import { createUserSavedItem, deleteUserSavedItem, loadUserSavedItems } from '../lib/savedItems';
import { useAuthenticationGate } from '../components/account/AuthenticationGate';

interface SavedContributionCalculation {
  id: string;
  membershipType: MembershipType;
  wageJOD: number;
  monthlyEmployeeJOD: number;
  monthlyEmployerJOD: number;
  monthlyTotalJOD: number;
  annualTotalJOD: number;
  fullBranchEmployeeMonthlyJOD?: number;
  fullBranchEmployerMonthlyJOD?: number;
  fullBranchTotalMonthlyJOD?: number;
  fullBranchTotalAnnualJOD?: number;
  insuredWageJOD?: number;
  wageCeilingApplied?: boolean;
  wageCeilingTreatment?: 'standard' | 'verified_historical_exception';
  savedAt: string;
}

const SAVED_CALCULATIONS_KEY = 'sociva_saved_contribution_calculations';
const MAX_SAVED_CALCULATIONS = 5;

function dedupeSavedCalculations(items: SavedContributionCalculation[]): SavedContributionCalculation[] {
  const seen = new Set<string>();
  return items.filter((item) => {
    const key = `${item.membershipType}:${item.wageJOD}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  }).slice(0, MAX_SAVED_CALCULATIONS);
}

interface CalculatorPageProps {
  onNavigate?: (page: PageId) => void;
  initialMembership?: MembershipType;
  initialWage?: string;
}

export function CalculatorPage({
  onNavigate,
  initialMembership = MembershipType.MANDATORY_EMPLOYEE,
  initialWage = '1000',
}: CalculatorPageProps) {
  const { t, dir, language, pickText, formatPercent } = useLanguage();
  const { session, requestAuthentication } = useAuthenticationGate();
  const DirectionalArrow = dir === 'rtl' ? ArrowLeft : ArrowRight;

  const [membershipType, setMembershipType] = useState<MembershipType>(
    initialMembership
  );
  const [wageInput, setWageInput] = useState<string>(initialWage);
  const [useVerifiedHistoricalException, setUseVerifiedHistoricalException] = useState(false);
  const [isDefaultWageUntouched, setIsDefaultWageUntouched] = useState<boolean>(
    () => initialWage === '1000'
  );
  const [copyStatus, setCopyStatus] = useState<string>('');
  const [savedNotice, setSavedNotice] = useState<string>('');

  const [savedCalculations, setSavedCalculations] = useState<SavedContributionCalculation[]>(() => {
    try {
      const raw = window.localStorage.getItem(SAVED_CALCULATIONS_KEY);
      if (!raw) return [];
      const parsed: unknown = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.filter((item): item is SavedContributionCalculation =>
        item && typeof item === 'object' &&
        typeof item.id === 'string' &&
        (item.membershipType === MembershipType.MANDATORY_EMPLOYEE || item.membershipType === MembershipType.VOLUNTARY_SUBSCRIBER) &&
        typeof item.wageJOD === 'number' &&
        typeof item.monthlyEmployeeJOD === 'number' &&
        typeof item.monthlyEmployerJOD === 'number' &&
        typeof item.monthlyTotalJOD === 'number' &&
        typeof item.annualTotalJOD === 'number' &&
        typeof item.savedAt === 'string'
      ).slice(0, MAX_SAVED_CALCULATIONS);
    } catch {
      return [];
    }
  });

  useEffect(() => {
    let active = true;
    loadUserSavedItems<Omit<SavedContributionCalculation, 'id'>>('contribution_calculation')
      .then((items) => {
        if (!active || items === null) return;
        const cloudItems = dedupeSavedCalculations(items.map((item) => ({ ...item.payload, id: item.id, savedAt: item.payload.savedAt || item.created_at })));
        if (cloudItems.length > 0) {
          setSavedCalculations((current) => dedupeSavedCalculations([...cloudItems, ...current.filter((local) => !cloudItems.some((cloud) => cloud.membershipType === local.membershipType && cloud.wageJOD === local.wageJOD))]));
          setSavedNotice(language === 'ar' ? 'تُحفظ النتائج الجديدة في حسابك؛ والنتائج المحلية القديمة تبقى على هذا الجهاز.' : 'New results save to your account; older local results remain on this device.');
        } else {
          setSavedNotice(language === 'ar' ? 'لا توجد نتائج محفوظة في الحساب بعد؛ لم نحذف أي نتائج محلية.' : 'No account results yet; existing local results were kept.');
        }
      })
      .catch(() => {
        if (active) setSavedNotice(language === 'ar' ? 'تعذّر تحميل النتائج السحابية؛ نعرض النسخة المحلية.' : 'Cloud results could not be loaded; showing the local copy.');
      });
    return () => { active = false; };
  }, [language]);

  const saveCurrentCalculation = async () => {
    if (!calculationResult) return;
    if (!session) {
      setSavedNotice(language === 'ar' ? 'يرجى تسجيل الدخول لحفظ النتيجة في الحساب. ستبقى هذه الصفحة مفتوحة، وبعد تسجيل الدخول يمكن اختيار «حفظ» مرة أخرى.' : 'Sign in to save this result to your account. This page will stay open; after signing in, press Save again.');
      requestAuthentication();
      return;
    }
    const saved: SavedContributionCalculation = {
      id: `${Date.now()}-${calculationResult.membershipType}-${calculationResult.enteredMonthlyWageJOD}`,
      membershipType: calculationResult.membershipType,
      wageJOD: calculationResult.enteredMonthlyWageJOD,
      insuredWageJOD: calculationResult.monthlyInsuredWageJOD,
      wageCeilingApplied: calculationResult.wageCeilingApplied,
      wageCeilingTreatment: calculationResult.wageCeilingTreatment,
      monthlyEmployeeJOD: calculationResult.monthlyEmployeeContributionJOD,
      monthlyEmployerJOD: calculationResult.monthlyEmployerContributionJOD,
      monthlyTotalJOD: calculationResult.monthlyTotalContributionJOD,
      annualTotalJOD: calculationResult.annualTotalContributionJOD,
      ...(calculationResult.membershipType === MembershipType.MANDATORY_EMPLOYEE ? {
        fullBranchEmployeeMonthlyJOD: fullEmployeeMonthly,
        fullBranchEmployerMonthlyJOD: fullEmployerMonthly,
        fullBranchTotalMonthlyJOD: fullTotalMonthly,
        fullBranchTotalAnnualJOD: roundToCurrency(fullTotalMonthly * 12),
      } : {}),
      savedAt: new Date().toISOString(),
    };
    const existing = savedCalculations.find((item) => /^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(item.id) && item.membershipType === saved.membershipType && item.wageJOD === saved.wageJOD);
    if (existing) {
      setSavedNotice(language === 'ar' ? 'هذه النتيجة محفوظة مسبقاً؛ لم نضف نسخة مكررة.' : 'This result is already saved; no duplicate was added.');
      return;
    }
    try {
      const cloudId = await createUserSavedItem(
        'contribution_calculation',
        `${saved.membershipType} · ${saved.wageJOD} JOD`,
        { ...saved, id: undefined }
      );
      if (cloudId) {
        setSavedCalculations((current) => [
          { ...saved, id: cloudId },
          ...current.filter((item) => !(item.membershipType === saved.membershipType && item.wageJOD === saved.wageJOD)),
        ].slice(0, MAX_SAVED_CALCULATIONS));
        setSavedNotice(language === 'ar' ? 'تم حفظ النتيجة في حسابك.' : 'Result saved to your account.');
        return;
      }
      const next = [saved, ...savedCalculations.filter((item) =>
        !(item.membershipType === saved.membershipType && item.wageJOD === saved.wageJOD)
      )].slice(0, MAX_SAVED_CALCULATIONS);
      setSavedCalculations(next);
      try { window.localStorage.setItem(SAVED_CALCULATIONS_KEY, JSON.stringify(next)); } catch { /* Keep the current session usable. */ }
      setSavedNotice(language === 'ar' ? 'حُفظت النتيجة على هذا الجهاز فقط. يتطلب الحفظ في الحساب تسجيل الدخول.' : 'Saved on this device only. Sign in to save to your account.');
    } catch {
      const next = [saved, ...savedCalculations.filter((item) =>
        !(item.membershipType === saved.membershipType && item.wageJOD === saved.wageJOD)
      )].slice(0, MAX_SAVED_CALCULATIONS);
      setSavedCalculations(next);
      try { window.localStorage.setItem(SAVED_CALCULATIONS_KEY, JSON.stringify(next)); } catch { /* Keep the current session usable. */ }
      setSavedNotice(language === 'ar' ? 'تعذّر الحفظ في الحساب؛ حُفظت النتيجة على هذا الجهاز.' : 'Account save failed; the result was saved on this device.');
    }
  };

  const removeSavedCalculation = async (id: string) => {
    if (/^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(id)) {
      try { await deleteUserSavedItem(id); }
      catch { setSavedNotice(language === 'ar' ? 'تعذّر حذف النتيجة من الحساب.' : 'Could not delete the account result.'); return; }
      setSavedCalculations((current) => current.filter((item) => item.id !== id));
      return;
    }
    const next = savedCalculations.filter((item) => item.id !== id);
    setSavedCalculations(next);
    try {
      window.localStorage.setItem(SAVED_CALCULATIONS_KEY, JSON.stringify(next));
    } catch {
      // Keep the current session usable if browser storage is unavailable.
    }
  };

  const validation = useMemo(
    () => validateMonthlyWageInput(wageInput, ACTIVE_CONTRIBUTION_RULES),
    [wageInput]
  );

  const calculationResult = useMemo(() => {
    if (!validation.isValid || validation.parsedWageJOD === null) {
      return null;
    }
    return calculateContributions(
      membershipType,
      validation.parsedWageJOD,
      ACTIVE_CONTRIBUTION_RULES,
      membershipType === MembershipType.MANDATORY_EMPLOYEE && useVerifiedHistoricalException ? 'verified_historical_exception' : 'standard'
    );
  }, [membershipType, validation, useVerifiedHistoricalException]);

  const displayDecimals = useMemo<2 | 3>(
    () =>
      calculationResult
        ? getContributionDisplayDecimals(calculationResult)
        : 2,
    [calculationResult]
  );

  const formatAmount = (value: number) =>
    formatJodAmount(value, language, displayDecimals);
  const formatBranchPercent = (rate: number) =>
    `${(rate * 100).toFixed(2).replace(/\.?0+$/, '')}%`;

  const annualInsuredWageJOD = calculationResult
    ? roundToCurrency(calculationResult.monthlyInsuredWageJOD * 12)
    : 0;

  const handleClear = () => {
    setWageInput('');
    setIsDefaultWageUntouched(false);
  };

  const handleReset = () => {
    setMembershipType(MembershipType.MANDATORY_EMPLOYEE);
    setUseVerifiedHistoricalException(false);
    setWageInput('1000');
    setIsDefaultWageUntouched(true);
  };

  const copyCalculationSummary = async () => {
    if (!calculationResult) return;
    const isArabic = language === 'ar';
    const membershipLabel = t.calculator.membershipOptions[calculationResult.membershipType].label;
    const summary = [
      `SOCIVA — ${isArabic ? 'ملخص احتساب توضيحي' : 'Illustrative calculation summary'}`,
      `${isArabic ? 'نوع الاشتراك' : 'Membership type'}: ${membershipLabel}`,
      `${isArabic ? 'الأجر الشهري المدخل' : 'Entered monthly wage'}: ${formatAmount(calculationResult.enteredMonthlyWageJOD)} `,
      `${isArabic ? 'الأجر المعتمد للاقتطاع' : 'Insurable wage basis'}: ${formatAmount(calculationResult.monthlyInsuredWageJOD)} `,
      ...(calculationResult.wageCeilingApplied ? [isArabic ? 'تم تطبيق سقف الأجر العام لعام 2026 (3,733 د.أ).' : 'The 2026 general wage ceiling (JOD 3,733) was applied.'] : []),
      `${isArabic ? 'نسبة حصة المشترك' : 'Insured person rate'}: ${formatPercent(calculationResult.employeeRate)}`,
      `${isArabic ? 'قيمة حصة المشترك شهرياً' : 'Insured person monthly share'}: ${formatAmount(calculationResult.monthlyEmployeeContributionJOD)} `,
      `${isArabic ? 'حصة صاحب العمل شهرياً' : 'Employer monthly share'}: ${formatAmount(calculationResult.monthlyEmployerContributionJOD)} `,
      `${isArabic ? 'إجمالي فرع الشيخوخة والعجز والوفاة شهرياً' : 'Monthly OADD branch total'}: ${formatAmount(calculationResult.monthlyTotalContributionJOD)} `,
      `${isArabic ? 'إجمالي فرع الشيخوخة والعجز والوفاة سنوياً' : 'Annual OADD branch total'}: ${formatAmount(calculationResult.annualTotalContributionJOD)} `,
      ...(isMandatory ? [
        `${isArabic ? 'إجمالي حصة الموظف لجميع الفروع شهرياً' : 'All-branch employee monthly share'}: ${formatAmount(fullEmployeeMonthly)} ${t.meta.currencyCode} (${formatBranchPercent(fullEmployeeRate)})`,
        `${isArabic ? 'إجمالي حصة صاحب العمل لجميع الفروع شهرياً' : 'All-branch employer monthly share'}: ${formatAmount(fullEmployerMonthly)} ${t.meta.currencyCode} (${formatBranchPercent(fullEmployerRate)})`,
        `${isArabic ? 'إجمالي الاشتراك لجميع الفروع شهرياً' : 'All-branch monthly contribution total'}: ${formatAmount(fullTotalMonthly)} ${t.meta.currencyCode} (${formatBranchPercent(fullEmployeeRate + fullEmployerRate)})`,
        `${isArabic ? 'إجمالي الاشتراك لجميع الفروع سنوياً (12 شهراً)' : 'All-branch annual contribution total (12 months)'}: ${formatAmount(roundToCurrency(fullTotalMonthly * 12))} `,
        isArabic ? 'تنبيه: إجمالي الفروع تقدير اعتيادي للقطاع الخاص ولا يطبق الاستثناءات القانونية، ومنها تخفيض حصة المنشأة من فرع الشيخوخة لبعض الأردنيين دون 30 عاماً ممن لم يسبق شمولهم؛ وتختلف النسب أيضاً بحسب الفئة ودرجة مخاطر المنشأة.' : 'Notice: This is the standard private-sector branch total; category and establishment-risk exceptions apply.',
      ] : [
        isArabic ? 'تنبيه: هذه نتيجة للاشتراك الاختياري المعتاد الكامل في فرع الشيخوخة والعجز والوفاة بنسبة 17.5% فقط. لا تمثل شرائح نظام الشمول المعدّل رقم 90 لسنة 2026؛ فشرائح 10% و25% و50% و75% و100% تخص تأمين الشيخوخة وحده لفئات محددة من العاملين لحسابهم الخاص، مع اشتراكات منفصلة للعجز والوفاة وبقية التأمينات. كما لا تحتسب الحاسبة فروقات الأجر للمشترك اختيارياً الذي ينتقل إلى عمل إلزامي بأجر أقل.' : 'Notice: This result is for standard full voluntary OADD coverage at 17.5% only. It does not represent the tiers under amended Coverage Bylaw No. 90 of 2026: the 10%, 25%, 50%, 75% and 100% tiers apply to old-age insurance only for specified self-employed categories, with separate disability-and-death and other applicable contributions. The calculator also does not calculate wage-difference top-ups for voluntary subscribers moving to lower-paid mandatory employment.',
      ]),
      'SOCIVA — Independent guidance platform',
    ].join('\n');
    try {
      await navigator.clipboard.writeText(summary);
      setCopyStatus(isArabic ? 'تم نسخ ملخص الاحتساب.' : 'Calculation summary copied.');
    } catch {
      setCopyStatus(isArabic ? 'تعذر النسخ من هذا المتصفح.' : 'Copy is unavailable in this browser.');
    }
  };

  const mandatoryRateSummary = `${formatPercent(
    ACTIVE_CONTRIBUTION_RULES.mandatoryEmployeeOldAgeDisabilityDeathRate
  )} / ${formatPercent(
    ACTIVE_CONTRIBUTION_RULES.mandatoryEmployerOldAgeDisabilityDeathRate
  )}`;
  const voluntaryRateSummary = formatPercent(
    ACTIVE_CONTRIBUTION_RULES.voluntarySubscriberOldAgeDisabilityDeathRate
  );

  const isMandatory =
    calculationResult?.membershipType === MembershipType.MANDATORY_EMPLOYEE;

  // Standard private-sector rates; labels are localized and legal exceptions are disclosed below.
  const branchLabels = {
    oadd: { ar: 'الشيخوخة والعجز والوفاة', en: 'Old-age, disability & death' },
    'work-injury': { ar: 'إصابات العمل', en: 'Work injury' },
    maternity: { ar: 'الأمومة', en: 'Maternity' },
    unemployment: { ar: 'التعطل عن العمل', en: 'Unemployment' },
  } as const;
  const fullBranchBreakdown = calculationResult && isMandatory
    ? calculateStandardMandatoryBranchBreakdown(calculationResult.monthlyInsuredWageJOD).map((branch) => ({
        ...branch,
        ...branchLabels[branch.key],
      }))
    : [];
  const fullEmployeeRate = fullBranchBreakdown.reduce((sum, branch) => sum + branch.employeeRate, 0);
  const fullEmployerRate = fullBranchBreakdown.reduce((sum, branch) => sum + branch.employerRate, 0);
  const fullEmployeeMonthly = roundToCurrency(fullBranchBreakdown.reduce((sum, branch) => sum + branch.monthlyEmployee, 0));
  const fullEmployerMonthly = roundToCurrency(fullBranchBreakdown.reduce((sum, branch) => sum + branch.monthlyEmployer, 0));
  const fullTotalMonthly = roundToCurrency(fullEmployeeMonthly + fullEmployerMonthly);

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="space-y-2">
        <p className="text-xs font-bold tracking-[0.08em] text-[#176B87]">
          {t.calculator.kicker}
        </p>
        <h1 className="headline-balance text-3xl font-extrabold tracking-tight text-[#10243A] sm:text-4xl">
          {t.calculator.title}
        </h1>
        <p className="max-w-3xl text-sm leading-relaxed text-[#4B6073]">
          {t.calculator.subtitle}
        </p>
      </div>

      <DisclaimerBanner
        title={language === 'ar' ? 'نطاق المعاينة' : 'Preview scope'}
        body={language === 'ar'
          ? 'المعاينة الأساسية أدناه تخص تأمين الشيخوخة والعجز والوفاة فقط: 6.5% على الموظف و11% على صاحب العمل (17.5% إجمالاً لهذا الفرع). للموظف الإلزامي في منشأة قطاع خاص، مجموع الفروع الاعتيادية 21.75% (7.5% على الموظف + 14.25% على صاحب العمل)، ويظهر مفصلاً أدناه. قد تختلف النسب حسب فئة الشمول والمنشأة. المصدر: المؤسسة العامة للضمان الاجتماعي؛ آخر مراجعة 27/12/2026.'
          : 'The base preview below covers Old-Age, Disability & Death only: 6.5% employee and 11% employer (17.5% for this branch). For a standard mandatory private-sector employee, the all-branch total is 21.75% (7.5% employee + 14.25% employer), itemized below. Rates may vary by coverage category and establishment. Source: Jordan SSC; last reviewed 27 Dec 2026.'}
        tone="warning"
      />

      {/* Main Two-Column Calculator Workspace */}
      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
        {/* Left / Start Column: Interactive Inputs */}
        <section
          aria-label={t.calculator.title}
          className="space-y-6 rounded-2xl border border-[#DCE4EC] bg-white shadow-[0_5px_22px_rgba(16,36,58,0.045)] p-5 sm:p-6 lg:col-span-5"
        >
          {/* Membership Type Selector */}
          <div className="space-y-3">
            <label className="block text-sm font-semibold text-[#10243A]">
              {t.calculator.membershipLabel}
            </label>
            <div className="grid grid-cols-1 gap-3">
              {[
                MembershipType.MANDATORY_EMPLOYEE,
                MembershipType.VOLUNTARY_SUBSCRIBER,
              ].map((type) => {
                const isSelected = membershipType === type;
                const opt = t.calculator.membershipOptions[type];
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => { setMembershipType(type); setUseVerifiedHistoricalException(false); }}
                    aria-pressed={isSelected}
                    className={`min-h-[44px] w-full min-w-0 cursor-pointer rounded-md border p-4 text-start transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#176B87] ${
                      isSelected
                        ? 'border-[#176B87] bg-[#F2F7FA]'
                        : 'border-[#DCE4EC] bg-white hover:border-[#9BB0C4]'
                    }`}
                  >
                    <div className="flex min-w-0 flex-wrap items-center justify-between gap-x-3 gap-y-1">
                      <span className="flex min-w-0 items-center gap-2 text-sm font-bold text-[#10243A]">
                        <span
                          aria-hidden="true"
                          className={`inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                            isSelected
                              ? 'border-[#176B87] bg-[#176B87]'
                              : 'border-[#9BB0C4] bg-white'
                          }`}
                        >
                          {isSelected && (
                            <span className="h-1.5 w-1.5 rounded-full bg-white" />
                          )}
                        </span>
                        <span className="min-w-0 break-words">{opt.label}</span>
                      </span>
                      <span className="font-numeric shrink-0 text-xs font-bold tracking-[0.08em] text-[#176B87]">
                        {type === MembershipType.MANDATORY_EMPLOYEE
                          ? mandatoryRateSummary
                          : voluntaryRateSummary}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#4B6073]">
                      {opt.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Monthly Insured Wage Input */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="monthly-insured-wage"
                className="block text-sm font-semibold text-[#10243A]"
              >
                {t.calculator.wageInputLabel}
              </label>
              <span className="font-numeric text-xs text-[#5A6F82]">
                {t.meta.currencyCode}
              </span>
            </div>
            <input
              id="monthly-insured-wage"
              type="text"
              inputMode="decimal"
              value={wageInput}
              onChange={(e) => {
                setWageInput(e.target.value);
                setIsDefaultWageUntouched(false);
              }}
              placeholder={t.calculator.wageInputPlaceholder}
              aria-invalid={!validation.isValid}
              aria-describedby={
                !validation.isValid
                  ? 'wage-validation-error'
                  : 'wage-input-help'
              }
              className={`font-numeric min-h-[44px] w-full rounded-md border px-3.5 py-2.5 text-base text-[#10243A] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#176B87] ${
                !validation.isValid
                  ? 'border-[#C93B3B] bg-[#FFF8F8]'
                  : 'border-[#CBD6E2] bg-white focus:border-[#176B87]'
              }`}
            />
            <p
              id="wage-input-help"
              className="text-xs leading-relaxed text-[#5A6F82]"
            >
              {language === 'ar' ? 'يرجى إدخال الأجر الشهري المعتمد للاقتطاع لدى الضمان، وقد يختلف عن الراتب الإجمالي.' : t.calculator.wageInputHelp}
            </p>
            {membershipType === MembershipType.MANDATORY_EMPLOYEE && (
              <label className="historical-exception-option flex cursor-pointer items-start gap-2 rounded-md border border-[#E8D9B7] bg-[#FFFBF2] p-3 text-xs leading-relaxed text-[#6D5832]">
                <input type="checkbox" checked={useVerifiedHistoricalException} onChange={(event) => setUseVerifiedHistoricalException(event.target.checked)} className="mt-0.5 h-4 w-4 shrink-0 accent-[#176B87]" />
                <span className="historical-exception-option__text">{language === 'ar' ? 'يوجد استثناء تاريخي موثّق من سقف الأجر العام، والأجر المدخل مطابق لما هو مثبت في كشف الضمان. لا يُستخدم هذا الخيار لمجرد أن الراتب الإجمالي أعلى من السقف.' : 'I have a documented historical exception to the general wage ceiling and entered the insurable wage exactly as shown on my SSC statement. Do not select this merely because gross salary exceeds the ceiling.'}</span>
              </label>
            )}
            <div
              role="note"
              className="rounded-md border border-[#D8E5EE] bg-[#F2F7FA] p-3 text-xs leading-relaxed text-[#40596D] dark:border-[#52748B] dark:bg-[#183247] dark:text-[#F1F6FA]"
            >
              {membershipType === MembershipType.MANDATORY_EMPLOYEE
                ? (language === 'ar'
                  ? 'يُطبّق سقف 3,733 د.أ تلقائياً على الاشتراك الإلزامي العادي. لا يُفعّل الاستثناء إلا عند وجود توثيق رسمي له في كشف الضمان.'
                  : 'The JOD 3,733 ceiling applies automatically to ordinary mandatory coverage. Enable the exception only when it is documented in the SSC statement.')
                : (language === 'ar'
                  ? 'في الاشتراك الاختياري، يُرجى إدخال الأجر الذي وافقت المؤسسة على اعتماده، وليس الراتب أو الدخل التقديري. الحد الأعلى للمنتسب لأول مرة يرتبط بعمره ومتوسط الأجر لدى المؤسسة، ولمن سبق شموله قواعد مختلفة مرتبطة بأجره السابق والزيادات المسموحة. لا تتحقق هذه الحاسبة من الحد الأعلى الفردي أو شرائح الشمول الجزئي للمهن الحرة.'
                  : 'For voluntary coverage, enter the wage SSC has approved, not an estimated salary or income. The first-time applicant’s maximum depends on age and SSC average wage; previously covered applicants follow different rules tied to their prior insured wage and permitted increases. This calculator does not validate individual voluntary wage limits or partial-coverage tiers for self-employed professions.')}
            </div>

            {!validation.isValid && validation.errorCode && (
              <div
                id="wage-validation-error"
                role="alert"
                className="flex items-start gap-2 rounded-md border border-[#F1C5C5] bg-[#FFF5F5] p-3 text-xs font-medium text-[#9E2424]"
              >
                <AlertCircle
                  className="mt-0.5 h-4 w-4 shrink-0"
                  aria-hidden="true"
                />
                <span>{t.calculator.validationErrors[validation.errorCode]}</span>
              </div>
            )}
          </div>

          {/* Quick Test Presets */}
          <div className="space-y-2">
            <p className="text-xs font-medium text-[#5A6F82]">
              {t.calculator.samplePresetsLabel}
            </p>
            <div className="flex flex-wrap gap-2">
              {t.calculator.samplePresets.map((preset) => (
                <button
                  key={preset.value}
                  type="button"
                  onClick={() => {
                    setWageInput(preset.value);
                    setIsDefaultWageUntouched(false);
                  }}
                  className={`min-h-[40px] shrink-0 cursor-pointer rounded-md border px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                    wageInput.trim() === preset.value
                      ? 'border-[#10243A] bg-[#10243A] text-white'
                      : 'border-[#DCE4EC] bg-[#F4F7FA] text-[#172B3A] hover:border-[#176B87] hover:bg-white'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          {/* Actions Row */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#EEF2F6] pt-4">
            <p className="text-xs text-[#5A6F82]">{t.common.privacyShortNotice}</p>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleClear}
                className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-1.5 rounded-md border border-[#CBD6E2] bg-white px-4 py-2 text-xs font-semibold whitespace-nowrap text-[#4B6073] transition-colors hover:bg-[#F4F7FA] hover:text-[#10243A]"
              >
                <Eraser className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.common.clear}</span>
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-1.5 rounded-md border border-[#CBD6E2] bg-[#F4F7FA] px-4 py-2 text-xs font-semibold whitespace-nowrap text-[#10243A] transition-colors hover:bg-white"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.common.reset}</span>
              </button>
            </div>
          </div>
        </section>

        {/* Right / End Column: Breakdown, Explanations & Sources */}
        <section className="space-y-6 lg:col-span-7">
          {isDefaultWageUntouched && wageInput === '1000' && (
            <p className="rounded-md border border-[#DCE4EC] bg-white px-4 py-3 text-xs leading-relaxed text-[#4B6073]">
              {t.calculator.defaultWageNotice}
            </p>
          )}

          {calculationResult ? (
            <>
              {calculationResult.membershipType === MembershipType.VOLUNTARY_SUBSCRIBER && (
                <div role="note" className="flex items-start gap-3 rounded-md border border-[#D8E5EE] bg-[#F2F7FA] p-4">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#176B87]" aria-hidden="true" />
                  <div className="space-y-1 text-xs leading-relaxed">
                    <p className="font-bold text-[#10243A]">{t.calculator.resultScopeNoticeTitle}</p>
                    <p className="text-[#4B6073]">{t.calculator.resultScopeNoticeBody}</p>
                  </div>
                </div>
              )}

              <div className="space-y-3 rounded-2xl border border-[#DCE4EC] bg-white p-4 shadow-[0_3px_14px_rgba(16,36,58,0.03)]">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-sm font-bold text-[#10243A]">{t.calculator.savedResultsTitle}</h2>
                    <p className="mt-1 text-[11px] leading-5 text-[#718294]">{savedNotice || t.calculator.savedOnDeviceNote}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button type="button" onClick={copyCalculationSummary} className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-xl border border-[#CBD6E2] bg-white px-4 py-2 text-xs font-bold text-[#176B87] transition-colors hover:bg-[#F4F7FA] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#168BC5]">
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      {language === 'ar' ? 'نسخ الملخص' : 'Copy summary'}
                    </button>
                    <button type="button" onClick={saveCurrentCalculation} className="inline-flex min-h-[40px] items-center justify-center rounded-xl bg-[#10243A] px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-[#176B87] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#168BC5]">
                      {t.calculator.saveResultLabel}
                    </button>
                  </div>
                  <p className="text-xs leading-relaxed text-[#718294]">
                    {language === 'ar' ? 'عند تسجيل الدخول، تُرسل النتيجة إلى خادم SOCIVA (Supabase) لحفظها في حسابك. إذا تعذّر الحفظ السحابي، قد تُحفظ نسخة محلية على هذا الجهاز.' : 'When signed in, the result is sent to SOCIVA’s server (Supabase) and stored in your account. If cloud saving fails, a local copy may be kept on this device.'}
                  </p>
                </div>
                {copyStatus && <p role="status" className="text-xs text-[#176B87]">{copyStatus}</p>}
                {savedCalculations.length === 0 ? (
                  <p className="border-t border-[#EEF2F6] pt-3 text-xs text-[#8493A2]">{t.calculator.savedResultsEmpty}</p>
                ) : (
                  <div className="space-y-2 border-t border-[#EEF2F6] pt-3">
                    {savedCalculations.map((item) => {
                      const savedMembershipLabel = t.calculator.membershipOptions[item.membershipType].label;
                      return (
                        <div key={item.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#F6F9FB] px-3 py-2.5">
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-[#10243A]">{savedMembershipLabel} · {formatAmount(item.wageJOD)}</p>
                            {typeof ACTIVE_CONTRIBUTION_RULES.statutoryWageCeilingJOD === 'number' && item.wageJOD > ACTIVE_CONTRIBUTION_RULES.statutoryWageCeilingJOD && item.wageCeilingApplied !== true && (
                              <p className="mt-1 text-[11px] font-semibold text-[#9A6415]">
                                {language === 'ar' ? 'حساب قديم قبل تطبيق السقف' : 'Legacy calculation before the ceiling was applied'}
                              </p>
                            )}
                            <p className="mt-1 text-[11px] text-[#607286]">
                              {item.membershipType === MembershipType.MANDATORY_EMPLOYEE && typeof item.fullBranchTotalMonthlyJOD === 'number'
                                ? (language === 'ar' ? 'الإجمالي الشهري لجميع الفروع' : 'All-branch monthly total')
                                : item.membershipType === MembershipType.MANDATORY_EMPLOYEE
                                  ? (language === 'ar' ? 'فرع الشيخوخة والعجز والوفاة فقط' : 'OADD branch only')
                                  : t.calculator.monthlySummaryTitle}
                              : <span className="font-numeric font-semibold">{formatAmount(item.fullBranchTotalMonthlyJOD ?? item.monthlyTotalJOD)}</span>
                              {' · '}{item.membershipType === MembershipType.MANDATORY_EMPLOYEE && typeof item.fullBranchTotalAnnualJOD === 'number'
                                ? (language === 'ar' ? 'الملخص السنوي لجميع الفروع' : 'All-branch annual total')
                                : item.membershipType === MembershipType.MANDATORY_EMPLOYEE
                                  ? t.calculator.annualSummaryTitle
                                  : t.calculator.annualSummaryTitle}: <span className="font-numeric font-semibold">{formatAmount(item.fullBranchTotalAnnualJOD ?? item.annualTotalJOD)}</span>
                            </p>
                            <p className="mt-1 text-[10px] text-[#8493A2]">{new Date(item.savedAt).toLocaleString(language === 'ar' ? 'ar-JO' : 'en-US')}</p>
                            <p className="mt-1 text-[10px] leading-relaxed text-[#8A5A16]">{language === 'ar' ? 'حالة السقف عند الحفظ: ' + (item.wageCeilingApplied ? 'تم تطبيق السقف' : item.wageCeilingTreatment === 'verified_historical_exception' ? 'استثناء تاريخي مفعّل' : 'لم يُطبّق السقف') : 'Saved ceiling status: ' + (item.wageCeilingApplied ? 'Ceiling applied' : item.wageCeilingTreatment === 'verified_historical_exception' ? 'Historical exception enabled' : 'Ceiling not applied')}</p>
                            <p className="mt-1 text-[10px] leading-relaxed text-[#8493A2]">{language === 'ar' ? 'هذه لقطة وقت الحفظ؛ يمكن اختيار «استخدام» لإعادة الاحتساب وفق القواعد الحالية.' : 'This is a saved snapshot; select “Use” to recalculate under current rules.'}</p>
                          </div>
                          <div className="flex shrink-0 items-center gap-1">
                            <button type="button" onClick={() => { setMembershipType(item.membershipType); setUseVerifiedHistoricalException(item.wageCeilingTreatment === 'verified_historical_exception'); setWageInput(String(item.wageJOD)); setIsDefaultWageUntouched(false); setSavedNotice(language === 'ar' ? 'تمت استعادة المدخلات؛ ستُعاد الآن إعادة احتساب النتيجة وفق القواعد الحالية.' : 'Inputs restored; the result will be recalculated under current rules.'); }} className="min-h-[36px] rounded-lg px-3 text-xs font-semibold text-[#176B87] hover:bg-[#EAF3F8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#168BC5]">{language === 'ar' ? 'استخدام' : 'Use'}</button>
                            <button type="button" onClick={() => removeSavedCalculation(item.id)} className="min-h-[36px] rounded-lg px-3 text-xs font-semibold text-[#9B3F3F] hover:bg-[#FCEEEE] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#168BC5]">{t.calculator.removeSavedResultLabel}</button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Primary contribution totals: all standard branches for mandatory employees. */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-[#BFD5E2] bg-white shadow-[0_5px_22px_rgba(16,36,58,0.045)] p-5">
                  <p className="text-xs font-medium text-[#5A6F82]">
                    {isMandatory
                      ? (language === 'ar' ? 'إجمالي الاشتراك الشهري — جميع الفروع' : 'Total monthly contribution — all branches')
                      : t.calculator.monthlySummaryTitle}
                  </p>
                  <p className="font-numeric mt-2 text-2xl font-bold text-[#10243A]">
                    {formatAmount(isMandatory ? fullTotalMonthly : calculationResult.monthlyTotalContributionJOD)}
                  </p>
                  <p className="mt-1 text-xs text-[#176B87]">
                    {isMandatory
                      ? (language === 'ar' ? 'الموظف وصاحب العمل معاً' : 'Employee and employer combined')
                      : t.common.illustrativeScopeLabel}
                    {' · '}
                    <span className="font-numeric">
                      {isMandatory ? formatBranchPercent(fullEmployeeRate + fullEmployerRate) : formatPercent(calculationResult.totalRate)}
                    </span>
                  </p>
                </div>

                <div className="rounded-2xl border border-[#BFD5E2] bg-white shadow-[0_5px_22px_rgba(16,36,58,0.045)] p-5">
                  <p className="text-xs font-medium text-[#5A6F82]">
                    {isMandatory
                      ? (language === 'ar' ? 'الملخص السنوي (12 شهراً) — جميع الفروع' : 'Annual summary (12 months) — all branches')
                      : t.calculator.annualSummaryTitle}
                  </p>
                  <p className="font-numeric mt-2 text-2xl font-bold text-[#20A58A]">
                    {formatAmount(isMandatory ? roundToCurrency(fullTotalMonthly * 12) : calculationResult.annualTotalContributionJOD)}
                  </p>
                  <p className="mt-1 text-xs text-[#4B6073]">
                    {t.common.perYear} (12 ×{' '}
                    <span className="font-numeric">
                      {formatAmount(isMandatory ? fullTotalMonthly : calculationResult.monthlyTotalContributionJOD)}
                    </span>
                    )
                  </p>
                </div>
              </div>

              {/* Entered Wage & Employee vs Employer Share Separation Strip */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-2xl border border-[#DCE4EC] bg-white shadow-[0_5px_22px_rgba(16,36,58,0.045)] p-4">
                  <p className="text-xs font-medium text-[#5A6F82]">
                    {t.calculator.enteredWageCardTitle}
                  </p>
                  <p className="font-numeric mt-1.5 text-lg font-bold text-[#10243A]">
                    {formatAmount(calculationResult.enteredMonthlyWageJOD)}
                  </p>
                  {isMandatory && (calculationResult.wageCeilingApplied
                    ? <p role="status" className="mt-1 text-[11px] font-bold leading-relaxed text-[#9A6700]">{language === 'ar' ? 'تم تطبيق السقف · أساس الاقتطاع: ' + formatAmount(calculationResult.monthlyInsuredWageJOD) : 'Ceiling applied · Insurable wage: ' + formatAmount(calculationResult.monthlyInsuredWageJOD)}</p>
                    : useVerifiedHistoricalException
                      ? <p role="status" className="mt-1 text-[11px] font-semibold leading-relaxed text-[#176B87]">{language === 'ar' ? 'الاستثناء التاريخي مفعّل؛ لم يُطبّق السقف العام.' : 'Historical exception enabled; the general ceiling was not applied.'}</p>
                      : null)}
                  <p className="font-numeric mt-1 text-xs text-[#5A6F82]">
                    {formatAmount(roundToCurrency(calculationResult.enteredMonthlyWageJOD * 12))} · {t.common.perYear}
                  </p>
                </div>

                <div className="rounded-2xl border border-[#DCE4EC] bg-white shadow-[0_5px_22px_rgba(16,36,58,0.045)] p-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-medium text-[#5A6F82]">
                      {isMandatory
                        ? (language === 'ar' ? 'حصة الموظف — جميع الفروع' : 'Employee share — all branches')
                        : t.calculator.voluntaryShareCardTitle}
                    </p>
                    <span className="font-numeric text-xs font-bold tracking-[0.08em] text-[#176B87]">
                      {isMandatory ? formatBranchPercent(fullEmployeeRate) : formatPercent(calculationResult.employeeRate)}
                    </span>
                  </div>
                  <p className="font-numeric mt-1.5 text-lg font-bold text-[#10243A]">
                    {formatAmount(isMandatory ? fullEmployeeMonthly : calculationResult.monthlyEmployeeContributionJOD)}
                  </p>
                  <p className="font-numeric mt-1 text-xs text-[#5A6F82]">
                    {formatAmount(isMandatory ? roundToCurrency(fullEmployeeMonthly * 12) : calculationResult.annualEmployeeContributionJOD)}{' '}
                    · {t.common.perYear}
                  </p>
                </div>

                <div className="rounded-2xl border border-[#DCE4EC] bg-white shadow-[0_5px_22px_rgba(16,36,58,0.045)] p-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-medium text-[#5A6F82]">
                      {isMandatory ? (language === 'ar' ? 'حصة صاحب العمل — جميع الفروع' : 'Employer share — all branches') : t.calculator.employerShareCardTitle}
                    </p>
                    <span className="font-numeric text-xs font-bold tracking-[0.08em] text-[#176B87]">
                      {isMandatory ? formatBranchPercent(fullEmployerRate) : formatPercent(calculationResult.employerRate)}
                    </span>
                  </div>
                  <p className="font-numeric mt-1.5 text-lg font-bold text-[#10243A]">
                    {formatAmount(isMandatory ? fullEmployerMonthly : calculationResult.monthlyEmployerContributionJOD)}
                  </p>
                  <p className="mt-1 text-xs text-[#5A6F82]">
                    {isMandatory ? (
                      <span className="font-numeric">
                        {formatAmount(isMandatory ? roundToCurrency(fullEmployerMonthly * 12) : calculationResult.annualEmployerContributionJOD)}{' '}
                        · {t.common.perYear}
                      </span>
                    ) : (
                      t.calculator.noEmployerShareLabel
                    )}
                  </p>
                </div>
              </div>

              {/* Detailed Table */}
              <div className="overflow-hidden rounded-2xl border border-[#DCE4EC] bg-white shadow-[0_5px_22px_rgba(16,36,58,0.045)]">
                <div className="border-b border-[#DCE4EC] px-5 py-4 sm:px-6">
                  <h2 className="text-base font-bold text-[#10243A]">
                    {isMandatory && language === 'ar' ? 'تفصيل فرع الشيخوخة والعجز والوفاة فقط' : t.calculator.resultsHeading}
                  </h2>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-start text-sm">
                    <thead>
                      <tr className="border-b border-[#DCE4EC] bg-[#F4F7FA] text-xs font-semibold text-[#4B6073]">
                        <th className="px-4 py-3 text-start sm:px-5">
                          {t.calculator.tableHeaders.component}
                        </th>
                        <th className="px-3 py-3 text-end sm:px-4">
                          {t.calculator.tableHeaders.rate}
                        </th>
                        <th className="px-3 py-3 text-end sm:px-4">
                          {t.calculator.tableHeaders.monthlyAmount}
                        </th>
                        <th className="px-4 py-3 text-end sm:px-5">
                          {t.calculator.tableHeaders.annualAmount}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EEF2F6]">
                      <tr>
                        <td className="px-4 py-3.5 font-medium text-[#172B3A] sm:px-5">
                          {t.calculator.rows.insuredWageBase}
                        </td>
                        <td className="font-numeric px-3 py-3.5 text-end text-[#5A6F82] sm:px-4">
                          —
                        </td>
                        <td className="font-numeric px-3 py-3.5 text-end font-semibold text-[#10243A] sm:px-4">
                          {formatAmount(calculationResult.monthlyInsuredWageJOD)}
                        </td>
                        <td className="font-numeric px-4 py-3.5 text-end text-[#4B6073] sm:px-5">
                          {formatAmount(annualInsuredWageJOD)}
                        </td>
                      </tr>

                      {isMandatory ? (
                        <>
                          <tr>
                            <td className="px-4 py-3.5 text-[#172B3A] sm:px-5">
                              {t.calculator.rows.employeeShare}
                            </td>
                            <td className="font-numeric px-3 py-3.5 text-end text-[#176B87] sm:px-4">
                              {formatPercent(calculationResult.employeeRate)}
                            </td>
                            <td className="font-numeric px-3 py-3.5 text-end font-semibold text-[#10243A] sm:px-4">
                              {formatAmount(
                                calculationResult.monthlyEmployeeContributionJOD
                              )}
                            </td>
                            <td className="font-numeric px-4 py-3.5 text-end text-[#4B6073] sm:px-5">
                              {formatAmount(
                                calculationResult.annualEmployeeContributionJOD
                              )}
                            </td>
                          </tr>
                          <tr>
                            <td className="px-4 py-3.5 text-[#172B3A] sm:px-5">
                              {t.calculator.rows.employerShare}
                            </td>
                            <td className="font-numeric px-3 py-3.5 text-end text-[#176B87] sm:px-4">
                              {formatPercent(calculationResult.employerRate)}
                            </td>
                            <td className="font-numeric px-3 py-3.5 text-end font-semibold text-[#10243A] sm:px-4">
                              {formatAmount(
                                calculationResult.monthlyEmployerContributionJOD
                              )}
                            </td>
                            <td className="font-numeric px-4 py-3.5 text-end text-[#4B6073] sm:px-5">
                              {formatAmount(
                                calculationResult.annualEmployerContributionJOD
                              )}
                            </td>
                          </tr>
                        </>
                      ) : (
                        <tr>
                          <td className="px-4 py-3.5 text-[#172B3A] sm:px-5">
                            {t.calculator.rows.voluntaryShare}
                          </td>
                          <td className="font-numeric px-3 py-3.5 text-end text-[#176B87] sm:px-4">
                            {formatPercent(calculationResult.employeeRate)}
                          </td>
                          <td className="font-numeric px-3 py-3.5 text-end font-semibold text-[#10243A] sm:px-4">
                            {formatAmount(
                              calculationResult.monthlyEmployeeContributionJOD
                            )}
                          </td>
                          <td className="font-numeric px-4 py-3.5 text-end text-[#4B6073] sm:px-5">
                            {formatAmount(
                              calculationResult.annualEmployeeContributionJOD
                            )}
                          </td>
                        </tr>
                      )}

                      <tr className="bg-[#F8FAFC] font-semibold">
                        <td className="px-4 py-4 text-[#10243A] sm:px-5">
                          {t.calculator.rows.totalIsolatedBranch}
                        </td>
                        <td className="font-numeric px-3 py-4 text-end text-[#10243A] sm:px-4">
                          {formatPercent(calculationResult.totalRate)}
                        </td>
                        <td className="font-numeric px-3 py-4 text-end text-[#10243A] sm:px-4">
                          {formatAmount(
                            calculationResult.monthlyTotalContributionJOD
                          )}
                        </td>
                        <td className="font-numeric px-4 py-4 text-end text-[#20A58A] sm:px-5">
                          {formatAmount(
                            calculationResult.annualTotalContributionJOD
                          )}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <div className="border-t border-[#EEF2F6] bg-[#F8FAFC] px-5 py-3 text-xs text-[#5A6F82] sm:px-6">
                  {displayDecimals === 3
                    ? t.calculator.precisionNote3Decimals
                    : t.calculator.precisionNote2Decimals}
                </div>
              </div>

              {/* Comprehensive statutory breakdown for standard mandatory private-sector coverage */}
              {isMandatory && (
                <section className="space-y-4 rounded-2xl border border-[#BFD5E2] bg-white p-5 shadow-[0_3px_14px_rgba(16,36,58,0.03)] sm:p-6">
                  <div className="space-y-1">
                    <h2 className="text-base font-bold text-[#10243A]">
                      {language === 'ar' ? 'الحاسبة الشاملة — جميع فروع الضمان' : 'Comprehensive Calculator — All Social Security Branches'}
                    </h2>
                    <p className="text-xs leading-relaxed text-[#4B6073]">
                      {language === 'ar'
                        ? 'للموظف المشمول إلزامياً في منشأة من القطاع الخاص، وفق النسب الاعتيادية المنشورة. تظهر حصة الموظف وصاحب العمل منفصلتين.'
                        : 'For a mandatory employee in a private-sector establishment, using the standard published rates. Employee and employer shares are shown separately.'}
                    </p>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[560px] text-start text-sm">
                      <thead>
                        <tr className="border-b border-[#DCE4EC] bg-[#F4F7FA] text-xs text-[#4B6073]">
                          <th className="px-3 py-3 text-start">{language === 'ar' ? 'فرع التأمين' : 'Insurance branch'}</th>
                          <th className="px-3 py-3 text-end">{language === 'ar' ? 'الموظف' : 'Employee'}</th>
                          <th className="px-3 py-3 text-end">{language === 'ar' ? 'صاحب العمل' : 'Employer'}</th>
                          <th className="px-3 py-3 text-end">{language === 'ar' ? 'المجموع الشهري' : 'Monthly total'}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#EEF2F6]">
                        {fullBranchBreakdown.map((branch) => (
                          <tr key={branch.key}>
                            <td className="px-3 py-3 font-medium text-[#172B3A]">{language === 'ar' ? branch.ar : branch.en}</td>
                            <td className="font-numeric px-3 py-3 text-end">{formatBranchPercent(branch.employeeRate)} · {formatAmount(branch.monthlyEmployee)}</td>
                            <td className="font-numeric px-3 py-3 text-end">{formatBranchPercent(branch.employerRate)} · {formatAmount(branch.monthlyEmployer)}</td>
                            <td className="font-numeric px-3 py-3 text-end font-semibold">{formatAmount(roundToCurrency(branch.monthlyEmployee + branch.monthlyEmployer))}</td>
                          </tr>
                        ))}
                        <tr className="bg-[#F4F7FA] font-bold text-[#10243A]">
                          <td className="px-3 py-3">{language === 'ar' ? 'الإجمالي' : 'Total'}</td>
                          <td className="font-numeric px-3 py-3 text-end">{formatBranchPercent(fullEmployeeRate)} · {formatAmount(fullEmployeeMonthly)}</td>
                          <td className="font-numeric px-3 py-3 text-end">{formatBranchPercent(fullEmployerRate)} · {formatAmount(fullEmployerMonthly)}</td>
                          <td className="font-numeric px-3 py-3 text-end">{formatBranchPercent(fullEmployeeRate + fullEmployerRate)} · {formatAmount(fullTotalMonthly)}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-3">
                    <div className="rounded-xl bg-[#F4F7FA] p-3">
                      <p className="text-xs text-[#5A6F82]">{language === 'ar' ? 'حصة الموظف شهرياً' : 'Employee monthly share'}</p>
                      <p className="font-numeric mt-1 text-lg font-bold text-[#10243A]">{formatAmount(fullEmployeeMonthly)}</p>
                      <p className="font-numeric text-xs text-[#5A6F82]">{formatAmount(roundToCurrency(fullEmployeeMonthly * 12))} / {language === 'ar' ? 'سنوياً' : 'yearly'}</p>
                    </div>
                    <div className="rounded-xl bg-[#F4F7FA] p-3">
                      <p className="text-xs text-[#5A6F82]">{language === 'ar' ? 'حصة صاحب العمل شهرياً' : 'Employer monthly share'}</p>
                      <p className="font-numeric mt-1 text-lg font-bold text-[#10243A]">{formatAmount(fullEmployerMonthly)}</p>
                      <p className="font-numeric text-xs text-[#5A6F82]">{formatAmount(roundToCurrency(fullEmployerMonthly * 12))} / {language === 'ar' ? 'سنوياً' : 'yearly'}</p>
                    </div>
                    <div className="rounded-xl bg-[#EAF4F8] p-3">
                      <p className="text-xs text-[#176B87]">{language === 'ar' ? 'إجمالي الاشتراك الشهري' : 'Total monthly contribution'}</p>
                      <p className="font-numeric mt-1 text-lg font-bold text-[#10243A]">{formatAmount(fullTotalMonthly)}</p>
                      <p className="font-numeric text-xs text-[#176B87]">{formatAmount(roundToCurrency(fullTotalMonthly * 12))} / {language === 'ar' ? 'سنوياً' : 'yearly'}</p>
                    </div>
                  </div>
                  <div className="space-y-2 rounded-xl border border-[#E8D9B7] bg-[#FFFBF2] p-3 text-xs leading-relaxed text-[#6D5832]">
                    <p className="font-semibold">{language === 'ar' ? 'ملاحظات قانونية واستثناءات مهمة' : 'Important legal notes and exceptions'}</p>
                    <p>{language === 'ar'
                      ? 'هذه النسب هي الحالة الاعتيادية: إصابات العمل 2% على صاحب العمل وقد ترفع وفق درجة مخاطر المنشأة حتى 4%. وقد تختلف النسب أو فروع الشمول لبعض الفئات والقطاعات؛ كما يسمح القانون بتخفيض حصة المنشأة في فرع الشيخوخة والعجز والوفاة لفئات محددة من الأردنيين دون 30 سنة ممن لم يسبق شمولهم، وتوجد أحكام خاصة للعاملين في الحيازات الزراعية. لا تشمل النتيجة هذه الاستثناءات أو أي قرار خاص بمنشأتك.'
                      : 'These are standard rates: work injury is 2% paid by the employer and may be increased according to establishment risk, up to 4%. Coverage and rates can differ for specific categories and sectors. The law also allows a reduction in the employer OADD share for certain Jordanian employees under 30 with no prior coverage, and provides special rules for agricultural holdings. This result does not apply those exceptions or any establishment-specific decision.'}</p>
                    <p>{language === 'ar'
                      ? 'المجموع الاعتيادي: 7.5% على الموظف و14.25% على صاحب العمل، أي 21.75% إجمالاً. يعتمد الحساب على الأجر الذي يدخل قانوناً ضمن الأجر الخاضع للاقتطاع، وليس بالضرورة كامل الراتب النقدي.'
                      : 'Standard total: 7.5% for the employee and 14.25% for the employer, or 21.75% combined. The calculation uses the legally insurable wage, which may differ from gross cash pay.'}</p>
                    <a href="https://www.ssc.gov.jo/wp-content/uploads/2025/02/law-26.1.2025-compressed.pdf" target="_blank" rel="noreferrer" className="inline-flex font-semibold text-[#176B87] underline underline-offset-2">
                      {language === 'ar' ? 'الرجوع إلى قانون الضمان الاجتماعي المنشور — المواد 24 و42 و48 و59' : 'Consult the published Social Security Law — Articles 24, 42, 48 and 59'}
                    </a>
                  </div>
                </section>
              )}

              {!isMandatory && (
                <section className="space-y-2 rounded-2xl border border-[#DCE4EC] bg-white p-5">
                  <h2 className="text-base font-bold text-[#10243A]">
                    {language === 'ar' ? 'الاشتراك الاختياري المعتاد — الحساب المنفصل' : 'Standard Voluntary Subscription — Separate Calculation'}
                  </h2>
                  <p className="text-sm leading-relaxed text-[#4B6073]">
                    {language === 'ar'
                      ? 'يُحتسب هنا الاشتراك الاختياري المعتاد الكامل بنسبة 17.5% لفرع الشيخوخة والعجز والوفاة، ويتحملها المشترك بالكامل. لا تُضاف إليه فروع إصابات العمل أو الأمومة أو التعطل الخاصة باشتراك المنشآت الإلزامي. تنبيه قانوني: شرائح 10% و25% و50% و75% و100% الواردة في نظام الشمول المعدّل رقم 90 لسنة 2026 تخص تأمين الشيخوخة وحده لفئات محددة من العاملين لحسابهم الخاص، وليست نسباً من مجموع تأمين الشيخوخة والعجز والوفاة؛ كما تضاف اشتراكات العجز والوفاة بنسبة 1% وفق النظام. لا تحتسب هذه الحاسبة تلك الشرائح أو الاشتراكات المرتبطة بها، ولا تحتسب فروقات الأجر للمشترك اختيارياً الذي ينتقل إلى عمل إلزامي بأجر أقل. لا تعتمد هذه النتيجة لهذه الحالات.'
                      : 'This calculator covers standard full voluntary OADD coverage at 17.5%, paid entirely by the subscriber. It does not add the mandatory employer-linked Work Injury, Maternity or Unemployment branches. Legal note: the 10%, 25%, 50%, 75% and 100% tiers under amended Coverage Bylaw No. 90 of 2026 apply to old-age insurance only for specified self-employed categories; they are not percentages of combined OADD coverage. A separate 1% disability-and-death contribution also applies under the bylaw. This calculator does not model those tiers or related contributions, nor wage-difference top-ups for voluntary subscribers moving into lower-paid mandatory employment. Do not use this result for those cases.'}
                  </p>
                  <a href="https://org.petra.gov.jo/Include/InnerPage.jsp?ID=365339&lang=ar&name=news" target="_blank" rel="noreferrer" className="inline-flex text-xs font-semibold text-[#176B87] underline underline-offset-2">
                    {language === 'ar' ? 'تفاصيل تحديث نظام الشمول لعام 2026' : '2026 Coverage Bylaw update'}
                  </a>
                </section>
              )}

              {/* Step-by-Step Calculation Explanations */}
              <div className="space-y-4 rounded-2xl border border-[#DCE4EC] bg-white shadow-[0_5px_22px_rgba(16,36,58,0.045)] p-5 sm:p-6">
                <div className="space-y-1">
                  <h2 className="text-base font-bold text-[#10243A]">
                    {t.calculator.calculationStepsTitle}
                  </h2>
                  <p className="text-xs leading-relaxed text-[#4B6073]">
                    {t.calculator.calculationStepsSubtitle}
                  </p>
                </div>

                <div className="divide-y divide-[#EEF2F6] text-xs sm:text-sm">
                  {isMandatory ? (
                    <>
                      <div className="space-y-1 py-3">
                        <p className="font-semibold text-[#10243A]">
                          {t.calculator.stepLabels.employeeTitle}
                        </p>
                        <p className="text-xs text-[#4B6073]">
                          {t.calculator.stepLabels.employeeDesc}
                        </p>
                        <p className="font-numeric text-xs font-medium text-[#176B87]">
                          {formatAmount(
                            calculationResult.monthlyInsuredWageJOD
                          )}{' '}
                          × {formatPercent(calculationResult.employeeRate)} ={' '}
                          {formatAmount(
                            calculationResult.monthlyEmployeeContributionJOD
                          )}{' '}
                          ({t.common.perMonth}) · × 12 ={' '}
                          {formatAmount(
                            calculationResult.annualEmployeeContributionJOD
                          )}{' '}
                          ({t.common.perYear})
                        </p>
                      </div>

                      <div className="space-y-1 py-3">
                        <p className="font-semibold text-[#10243A]">
                          {t.calculator.stepLabels.employerTitle}
                        </p>
                        <p className="text-xs text-[#4B6073]">
                          {t.calculator.stepLabels.employerDesc}
                        </p>
                        <p className="font-numeric text-xs font-medium text-[#176B87]">
                          {formatAmount(
                            calculationResult.monthlyInsuredWageJOD
                          )}{' '}
                          × {formatPercent(calculationResult.employerRate)} ={' '}
                          {formatAmount(
                            calculationResult.monthlyEmployerContributionJOD
                          )}{' '}
                          ({t.common.perMonth}) · × 12 ={' '}
                          {formatAmount(
                            calculationResult.annualEmployerContributionJOD
                          )}{' '}
                          ({t.common.perYear})
                        </p>
                      </div>
                    </>
                  ) : (
                    <div className="space-y-1 py-3">
                      <p className="font-semibold text-[#10243A]">
                        {t.calculator.stepLabels.voluntaryTitle}
                      </p>
                      <p className="text-xs text-[#4B6073]">
                        {t.calculator.stepLabels.voluntaryDesc}
                      </p>
                      <p className="font-numeric text-xs font-medium text-[#176B87]">
                        {formatAmount(calculationResult.monthlyInsuredWageJOD)} ×{' '}
                        {formatPercent(calculationResult.employeeRate)} ={' '}
                        {formatAmount(
                          calculationResult.monthlyEmployeeContributionJOD
                        )}{' '}
                        ({t.common.perMonth}) · × 12 ={' '}
                        {formatAmount(
                          calculationResult.annualEmployeeContributionJOD
                        )}{' '}
                        ({t.common.perYear})
                      </p>
                    </div>
                  )}

                  <div className="space-y-1 pt-3">
                    <p className="font-semibold text-[#10243A]">
                      {t.calculator.stepLabels.totalTitle}
                    </p>
                    <p className="text-xs text-[#4B6073]">
                      {isMandatory
                        ? t.calculator.stepLabels.totalMandatoryDesc
                        : t.calculator.stepLabels.totalVoluntaryDesc}
                    </p>
                    <p className="font-numeric text-xs font-semibold text-[#20A58A]">
                      {formatAmount(
                        calculationResult.monthlyTotalContributionJOD
                      )}{' '}
                      ({t.common.perMonth}) ·{' '}
                      {formatAmount(
                        calculationResult.annualTotalContributionJOD
                      )}{' '}
                      ({t.common.perYear})
                    </p>
                  </div>
                </div>

                {onNavigate && (
                  <div className="border-t border-[#EEF2F6] pt-3">
                    <button
                      type="button"
                      onClick={() => onNavigate('planner')}
                      className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 text-xs font-bold tracking-[0.08em] text-[#176B87] transition-colors hover:text-[#10243A]"
                    >
                      <span>{t.calculator.nextStepPlannerCta}</span>
                      <DirectionalArrow
                        className="h-3.5 w-3.5"
                        aria-hidden="true"
                      />
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-[#CBD6E2] bg-white p-10 text-center">
              <Calculator
                className="h-9 w-9 text-[#176B87]"
                aria-hidden="true"
              />
              <h2 className="mt-3 text-base font-bold text-[#10243A]">
                {t.calculator.emptyStateTitle}
              </h2>
              <p className="mt-1.5 max-w-md text-sm text-[#4B6073]">
                {t.calculator.emptyStateBody}
              </p>
            </div>
          )}

          {/* Sources & Calculation Methodology */}
          <details className="group space-y-5 rounded-2xl border border-[#DCE4EC] bg-white shadow-[0_5px_22px_rgba(16,36,58,0.045)] p-5 sm:p-6">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 border-b border-[#EEF2F6] pb-4 [&::-webkit-details-marker]:hidden">
              <span className="flex items-center gap-2">
                <BookOpenCheck className="h-4 w-4 shrink-0 text-[#176B87]" aria-hidden="true" />
                <span className="text-base font-bold text-[#10243A]">{t.calculator.ruleInspectorTitle}</span>
              </span>
              <span className="text-xs font-semibold text-[#176B87]">{language === 'ar' ? 'عرض الشرح القانوني والمنهجية' : 'Show legal notes & methodology'}</span>
            </summary>
            <p className="text-xs leading-relaxed text-[#4B6073]">
              {t.calculator.methodologyNonOfficialNotice}
            </p>

            {/* Group 1: Active Isolated Parameters */}
            <div className="space-y-2">
              <h3 className="text-xs font-bold text-[#176B87]">
                {t.calculator.methodologyVerifiedGroupTitle}
              </h3>
              <dl className="divide-y divide-[#EEF2F6] text-xs sm:text-sm">
                <div className="grid grid-cols-1 gap-1 py-2.5 sm:grid-cols-3">
                  <dt className="font-medium text-[#5A6F82]">
                    {t.calculator.ruleInspectorFields.scope}
                  </dt>
                  <dd className="text-[#10243A] sm:col-span-2">
                    {isMandatory
                      ? (language === 'ar'
                        ? 'تشمل الحاسبة الاشتراكات الاعتيادية للفروع الأربعة للموظف الإلزامي: الشيخوخة والعجز والوفاة، وإصابات العمل، والأمومة، والتعطل عن العمل. يظهر تفصيل فرع الشيخوخة والعجز والوفاة منفصلاً، ثم إجمالي الفروع.'
                        : 'For mandatory employees, the calculator covers the four standard branches: old-age, disability & death; work injury; maternity; and unemployment. OADD is itemized separately, followed by the all-branch total.')
                      : (language === 'ar'
                        ? 'للاشتراك الاختياري المعتاد، تُحسب حصة فرع الشيخوخة والعجز والوفاة بنسبة 17.5% فقط؛ ولا تشمل هذه الحاسبة الفروع المرتبطة بالمنشأة أو شرائح الشمول الجزئي للمهن الحرة.'
                        : 'For standard voluntary coverage, only the 17.5% OADD contribution is calculated; employer-linked branches and partial self-employed coverage tiers are not included.')}
                  </dd>
                </div>
                <div className="grid grid-cols-1 gap-1 py-2.5 sm:grid-cols-3">
                  <dt className="font-medium text-[#5A6F82]">
                    {t.calculator.ruleInspectorFields.appliedRates}
                  </dt>
                  <dd className="font-numeric font-medium text-[#10243A] sm:col-span-2">
                    {mandatoryRateSummary} ({formatPercent(0.175)}) ·{' '}
                    {voluntaryRateSummary}
                  </dd>
                </div>
                <div className="grid grid-cols-1 gap-1 py-2.5 sm:grid-cols-3">
                  <dt className="font-medium text-[#5A6F82]">
                    {t.calculator.ruleInspectorFields.otherBranches}
                  </dt>
                  <dd className="text-[#172B3A] sm:col-span-2">
                    {t.calculator.ruleInspectorFields.otherBranchesNo}
                  </dd>
                </div>
                <div className="grid grid-cols-1 gap-1 py-2.5 sm:grid-cols-3">
                  <dt className="font-medium text-[#5A6F82]">
                    {t.calculator.ruleInspectorFields.roundingMethod}
                  </dt>
                  <dd className="text-[#172B3A] sm:col-span-2">
                    {t.calculator.ruleInspectorFields.roundingMethodValue}
                  </dd>
                </div>
                <div className="grid grid-cols-1 gap-1 py-2.5 sm:grid-cols-3">
                  <dt className="font-medium text-[#5A6F82]">
                    {t.calculator.ruleInspectorFields.source}
                  </dt>
                  <dd className="space-y-1 sm:col-span-2">
                    {ACTIVE_CONTRIBUTION_RULES.sourceReference.url ? (
                      <a
                        href={ACTIVE_CONTRIBUTION_RULES.sourceReference.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 font-medium text-[#176B87] underline-offset-4 hover:underline"
                      >
                        <span>
                          {pickText(
                            ACTIVE_CONTRIBUTION_RULES.sourceReference.title
                          )}
                        </span>
                        <ExternalLink
                          className="h-3.5 w-3.5 shrink-0"
                          aria-hidden="true"
                        />
                      </a>
                    ) : (
                      <span className="font-medium text-[#10243A]">
                        {pickText(
                          ACTIVE_CONTRIBUTION_RULES.sourceReference.title
                        )}
                      </span>
                    )}
                    <p className="text-xs leading-relaxed text-[#4B6073]">
                      {pickText(
                        ACTIVE_CONTRIBUTION_RULES.sourceReference
                          .articleOrSection
                      )}
                    </p>
                  </dd>
                </div>
              </dl>
            </div>

            {/* Additional statutory parameters */}
            <div className="space-y-2 rounded-md border border-[#DCE4EC] bg-[#F8FAFC] p-4">
              <h3 className="text-xs font-bold text-[#176B87]">
                {t.calculator.methodologyPendingGroupTitle}
              </h3>
              <dl className="divide-y divide-[#E7EDF3] text-xs sm:text-sm">
                <div className="grid grid-cols-1 gap-1 py-2 sm:grid-cols-3">
                  <dt className="font-medium text-[#5A6F82]">
                    {t.calculator.ruleInspectorFields.effectiveDate}
                  </dt>
                  <dd className="text-[#172B3A] sm:col-span-2">
                    {t.calculator.ruleInspectorFields.effectiveDateValue}
                  </dd>
                </div>
                <div className="grid grid-cols-1 gap-1 py-2 sm:grid-cols-3">
                  <dt className="font-medium text-[#5A6F82]">
                    {t.calculator.ruleInspectorFields.minimumWage}
                  </dt>
                  <dd className="text-[#172B3A] sm:col-span-2">
                    {t.calculator.ruleInspectorFields.minimumWageValue}
                    {' '}
                    <a href="https://www.mol.gov.jo/AR/NewsDetails/قرار_رفع_الحد_الأدنى_للأجور_دخل_حيز_التنفيذ" target="_blank" rel="noopener noreferrer" className="font-semibold text-[#176B87] underline underline-offset-2">
                      {language === 'ar' ? 'وزارة العمل' : 'Ministry of Labour'}
                    </a>
                  </dd>
                </div>
                <div className="grid grid-cols-1 gap-1 py-2 sm:grid-cols-3">
                  <dt className="font-medium text-[#5A6F82]">
                    {t.calculator.ruleInspectorFields.wageCeiling}
                  </dt>
                  <dd className="text-[#172B3A] sm:col-span-2">
                    {t.calculator.ruleInspectorFields.wageCeilingValue}
                    {' '}
                    <a href="https://petra.gov.jo/wp-content/uploads/index.php/ar/news/الضمان-3733-ديناراً-الحد-الأعلى-للأجر-المشمول-بأحكام-القانون" target="_blank" rel="noopener noreferrer" className="font-semibold text-[#176B87] underline underline-offset-2">
                      {language === 'ar' ? 'وكالة الأنباء الأردنية' : 'Petra News Agency'}
                    </a>
                  </dd>
                </div>
                <div className="grid grid-cols-1 gap-1 py-2 sm:grid-cols-3">
                  <dt className="font-medium text-[#5A6F82]">
                    {t.calculator.ruleInspectorFields.otherBranchesRates}
                  </dt>
                  <dd className="text-[#172B3A] sm:col-span-2">
                    {t.calculator.ruleInspectorFields.otherBranchesRatesValue}
                  </dd>
                </div>
              </dl>
            </div>
          </details>
        </section>
      </div>

      <DisclaimerBanner
        title={t.common.disclaimerTitle}
        body={t.common.disclaimerBody}
        tone="info"
      />
    </div>
  );
}