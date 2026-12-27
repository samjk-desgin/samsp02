import { AlertCircle, Eraser, Plus, RotateCcw, Save, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { DisclaimerBanner } from '../components/common/DisclaimerBanner';
import { RetirementAdvisor } from '../components/RetirementAdvisor';
import { ACTIVE_CONTRIBUTION_RULES } from '../config/socialSecurityRules';
import { useLanguage } from '../context/LanguageContext';
import { createUserSavedItem, deleteUserSavedItem, loadUserSavedItems } from '../lib/savedItems';
import { useAuthenticationGate } from '../components/account/AuthenticationGate';
import { arDictionary } from '../i18n/ar';
import { enDictionary } from '../i18n/en';
import {
  addYearsToYearMonth,
  compareRetirementScenarios,
  computeAgeParts,
  formatSignedDisplayAmount,
  projectRetirementScenario,
  validateMonthlyWageInput,
} from '../engine/calculations';
import {
  GenderOption,
  MembershipType,
  RetirementScenarioInput,
  ScenarioId,
  ScenarioValidationErrorCode,
  RetirementScenarioProjection,
} from '../types/socialSecurity';

interface SavedPlannerComparison {
  id: string;
  savedAt: string;
  scenarioA: RetirementScenarioInput;
  scenarioB: RetirementScenarioInput;
  scenarioC: RetirementScenarioInput | null;
}

const SAVED_PLANNER_COMPARISONS_KEY = 'sociva_saved_planner_comparisons';
const MAX_SAVED_PLANNER_COMPARISONS = 5;

interface AdvisorEligibilityContext {
  dateOfBirth: string;
  gender: GenderOption;
  totalMonths: number;
  actualMonths: number;
  membershipType: MembershipType;
  monthlyWage: string;
}

function isScenarioInput(value: unknown): value is RetirementScenarioInput {
  if (!value || typeof value !== 'object') return false;
  const item = value as Partial<RetirementScenarioInput>;
  return (item.id === 'A' || item.id === 'B' || item.id === 'C') &&
    typeof item.name === 'string' &&
    (item.membershipType === MembershipType.MANDATORY_EMPLOYEE || item.membershipType === MembershipType.VOLUNTARY_SUBSCRIBER) &&
    typeof item.currentSubscribedMonthsInput === 'string' &&
    typeof item.targetRetirementDate === 'string' &&
    typeof item.assumedMonthlyWageInput === 'string' &&
    typeof item.annualWageGrowthPercentInput === 'string' &&
    (item.wageCeilingTreatment === undefined || item.wageCeilingTreatment === 'standard' || item.wageCeilingTreatment === 'verified_historical_exception');
}

function isSavedPlannerComparison(value: unknown): value is SavedPlannerComparison {
  if (!value || typeof value !== 'object') return false;
  const item = value as Partial<SavedPlannerComparison>;
  return typeof item.id === 'string' && typeof item.savedAt === 'string' &&
    isScenarioInput(item.scenarioA) && isScenarioInput(item.scenarioB) &&
    (item.scenarioC === null || isScenarioInput(item.scenarioC));
}

function createDefaultScenario(
  id: ScenarioId,
  name: string
): RetirementScenarioInput {
  if (id === 'A') {
    return {
      id: 'A',
      name,
      membershipType: MembershipType.MANDATORY_EMPLOYEE,
      currentSubscribedMonthsInput: '120',
      targetRetirementDate: addYearsToYearMonth(5),
      assumedMonthlyWageInput: '1000',
      annualWageGrowthPercentInput: '2',
    };
  }
  if (id === 'B') {
    return {
      id: 'B',
      name,
      membershipType: MembershipType.MANDATORY_EMPLOYEE,
      currentSubscribedMonthsInput: '120',
      targetRetirementDate: addYearsToYearMonth(9),
      assumedMonthlyWageInput: '1000',
      annualWageGrowthPercentInput: '2',
    };
  }
  return {
    id: 'C',
    name,
    membershipType: MembershipType.VOLUNTARY_SUBSCRIBER,
    currentSubscribedMonthsInput: '120',
    targetRetirementDate: addYearsToYearMonth(7),
    assumedMonthlyWageInput: '1000',
    annualWageGrowthPercentInput: '2',
  };
}

function createEmptyScenario(id: ScenarioId, name: string): RetirementScenarioInput {
  return {
    id,
    name,
    membershipType: MembershipType.MANDATORY_EMPLOYEE,
    currentSubscribedMonthsInput: '',
    targetRetirementDate: '',
    assumedMonthlyWageInput: '',
    annualWageGrowthPercentInput: '2',
  };
}

export function PlannerPage() {
  const { t, pickText, formatCurrency, language } = useLanguage();
  const { session, requestAuthentication } = useAuthenticationGate();

  const [scenarioA, setScenarioA] = useState<RetirementScenarioInput>(() =>
    createDefaultScenario('A', t.planner.scenarioDefaults.nameA)
  );
  const [scenarioB, setScenarioB] = useState<RetirementScenarioInput>(() =>
    createDefaultScenario('B', t.planner.scenarioDefaults.nameB)
  );
  const [scenarioC, setScenarioC] = useState<RetirementScenarioInput | null>(null);
  const [advisorEligibilityContext, setAdvisorEligibilityContext] = useState<AdvisorEligibilityContext | null>(null);
  const applyAdvisorInputs = (months: string, membershipType: MembershipType, wage: string, actualMonths: string, dateOfBirth: string, gender: GenderOption) => {
    setAdvisorEligibilityContext({
      dateOfBirth,
      gender,
      totalMonths: Number(months),
      actualMonths: Number(actualMonths),
      membershipType,
      monthlyWage: wage,
    });
    setScenarioA((current) => ({ ...current, currentSubscribedMonthsInput: months, membershipType, assumedMonthlyWageInput: wage }));
    setScenarioB((current) => ({ ...current, currentSubscribedMonthsInput: months, membershipType, assumedMonthlyWageInput: wage }));
    setScenarioC((current) => current ? ({ ...current, currentSubscribedMonthsInput: months, membershipType, assumedMonthlyWageInput: wage }) : current);
  };
  const [savedNotice, setSavedNotice] = useState('');
  const [savedComparisons, setSavedComparisons] = useState<SavedPlannerComparison[]>(() => {
    try {
      const raw = window.localStorage.getItem(SAVED_PLANNER_COMPARISONS_KEY);
      if (!raw) return [];
      const parsed: unknown = JSON.parse(raw);
      return Array.isArray(parsed)
        ? parsed.filter(isSavedPlannerComparison).slice(0, MAX_SAVED_PLANNER_COMPARISONS)
        : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      const pendingId = window.localStorage.getItem('sociva_pending_planner_restore');
      if (!pendingId) return;
      const saved = savedComparisons.find((item) => item.id === pendingId);
      if (!saved) return;
      setScenarioA({ ...saved.scenarioA });
      setScenarioB({ ...saved.scenarioB });
      setScenarioC(saved.scenarioC ? { ...saved.scenarioC } : null);
      setSavedNotice(language === 'ar' ? 'تم فتح المقارنة المحفوظة.' : 'Saved comparison loaded.');
      window.localStorage.removeItem('sociva_pending_planner_restore');
    } catch {
      setSavedNotice(language === 'ar' ? 'تعذّر فتح المقارنة المحفوظة.' : 'Could not load the saved comparison.');
    }
  }, [savedComparisons, language]);

  useEffect(() => {
    let active = true;
    loadUserSavedItems<Omit<SavedPlannerComparison, 'id'>>('retirement_scenario')
      .then((items) => {
        if (!active || items === null) return;
        const cloudItems = items.map((item) => ({
          id: item.id,
          savedAt: item.payload.savedAt || item.created_at,
          scenarioA: item.payload.scenarioA,
          scenarioB: item.payload.scenarioB,
          scenarioC: item.payload.scenarioC ?? null,
        })).filter(isSavedPlannerComparison).slice(0, MAX_SAVED_PLANNER_COMPARISONS);
        if (cloudItems.length > 0) {
          setSavedComparisons((current) => [...cloudItems, ...current.filter((local) => !cloudItems.some((cloud) => cloud.id === local.id))].slice(0, MAX_SAVED_PLANNER_COMPARISONS));
          setSavedNotice(language === 'ar' ? 'تُحفظ المقارنات الجديدة في حسابك؛ وأي مقارنات قديمة محلية تبقى على هذا الجهاز.' : 'New comparisons save to your account; older local comparisons remain on this device.');
        } else {
          setSavedNotice(language === 'ar' ? 'لا توجد مقارنات محفوظة في الحساب بعد؛ تُعرض المقارنات المحلية الموجودة على هذا الجهاز.' : 'No account comparisons are saved yet; existing comparisons on this device are still shown.');
        }
      })
      .catch(() => {
        if (active) setSavedNotice(language === 'ar' ? 'تعذّر تحميل المقارنات السحابية؛ تُعرض النسخة المحلية على هذا الجهاز.' : 'Cloud comparisons could not be loaded; showing this device’s local copy.');
      });
    return () => { active = false; };
  }, [language]);

  // Sync untouched default scenario names cleanly when toggling Arabic <-> English
  useEffect(() => {
    setScenarioA((prev) =>
      prev.name === arDictionary.planner.scenarioDefaults.nameA ||
      prev.name === enDictionary.planner.scenarioDefaults.nameA
        ? { ...prev, name: t.planner.scenarioDefaults.nameA }
        : prev
    );
    setScenarioB((prev) =>
      prev.name === arDictionary.planner.scenarioDefaults.nameB ||
      prev.name === enDictionary.planner.scenarioDefaults.nameB
        ? { ...prev, name: t.planner.scenarioDefaults.nameB }
        : prev
    );
    setScenarioC((prev) =>
      prev &&
      (prev.name === arDictionary.planner.scenarioDefaults.nameC ||
        prev.name === enDictionary.planner.scenarioDefaults.nameC)
        ? { ...prev, name: t.planner.scenarioDefaults.nameC }
        : prev
    );
  }, [
    t.planner.scenarioDefaults.nameA,
    t.planner.scenarioDefaults.nameB,
    t.planner.scenarioDefaults.nameC,
  ]);

  const comparison = useMemo(
    () =>
      compareRetirementScenarios(scenarioA, scenarioB, ACTIVE_CONTRIBUTION_RULES),
    [scenarioA, scenarioB]
  );

  const projectionC = useMemo(
    () =>
      scenarioC
        ? projectRetirementScenario(scenarioC, ACTIVE_CONTRIBUTION_RULES)
        : null,
    [scenarioC]
  );

  const handleResetDefaults = () => {
    setScenarioA(createDefaultScenario('A', t.planner.scenarioDefaults.nameA));
    setScenarioB(createDefaultScenario('B', t.planner.scenarioDefaults.nameB));
    if (scenarioC) {
      setScenarioC(createDefaultScenario('C', t.planner.scenarioDefaults.nameC));
    }
  };

  const handleClearAll = () => {
    setScenarioA(createEmptyScenario('A', t.planner.scenarioDefaults.nameA));
    setScenarioB(createEmptyScenario('B', t.planner.scenarioDefaults.nameB));
    if (scenarioC) {
      setScenarioC(createEmptyScenario('C', t.planner.scenarioDefaults.nameC));
    }
  };

  const handleAddScenarioC = () => {
    setScenarioC(createDefaultScenario('C', t.planner.scenarioDefaults.nameC));
  };

  const persistSavedComparisons = (next: SavedPlannerComparison[]) => {
    setSavedComparisons(next);
    try {
      window.localStorage.setItem(SAVED_PLANNER_COMPARISONS_KEY, JSON.stringify(next));
    } catch {
      // Keep the current session usable if browser storage is unavailable.
    }
  };

  const handleSaveComparison = async () => {
    if (!session) {
      setSavedNotice(language === 'ar'
        ? 'سجّلي الدخول لحفظ المقارنة في حسابك. ستبقى السيناريوهات كما هي؛ وبعد الدخول اضغطي حفظ مرة أخرى.'
        : 'Sign in to save this comparison to your account. Your scenarios will stay on screen; after signing in, press Save again.');
      requestAuthentication();
      return;
    }
    const payload = {
      savedAt: new Date().toISOString(),
      scenarioA: { ...scenarioA },
      scenarioB: { ...scenarioB },
      scenarioC: scenarioC ? { ...scenarioC } : null,
    };
    try {
      const cloudId = await createUserSavedItem(
        'retirement_scenario',
        `${scenarioA.name || 'A'} · ${scenarioB.name || 'B'}`,
        payload
      );
      if (cloudId) {
        const saved: SavedPlannerComparison = { id: cloudId, ...payload };
        setSavedComparisons((current) => [saved, ...current].slice(0, MAX_SAVED_PLANNER_COMPARISONS));
        setSavedNotice(language === 'ar' ? 'تم حفظ المقارنة في حسابك.' : 'Comparison saved to your account.');
        return;
      }
      const saved: SavedPlannerComparison = { id: `${Date.now()}`, ...payload };
      persistSavedComparisons([saved, ...savedComparisons].slice(0, MAX_SAVED_PLANNER_COMPARISONS));
      setSavedNotice(language === 'ar' ? 'حُفظت المقارنة محلياً على هذا الجهاز. سجّلي الدخول للحفظ في حسابك.' : 'Saved locally on this device. Sign in to save to your account.');
    } catch {
      const saved: SavedPlannerComparison = { id: `${Date.now()}`, ...payload };
      persistSavedComparisons([saved, ...savedComparisons].slice(0, MAX_SAVED_PLANNER_COMPARISONS));
      setSavedNotice(language === 'ar' ? 'تعذّر الحفظ في الحساب؛ حُفظت المقارنة على هذا الجهاز.' : 'Account save failed; the comparison was saved on this device.');
    }
  };

  const handleLoadComparison = (saved: SavedPlannerComparison) => {
    setScenarioA({ ...saved.scenarioA });
    setScenarioB({ ...saved.scenarioB });
    setScenarioC(saved.scenarioC ? { ...saved.scenarioC } : null);
  };

  const handleDeleteComparison = async (id: string) => {
    if (/^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(id)) {
      try { await deleteUserSavedItem(id); }
      catch {
        setSavedNotice(language === 'ar' ? 'تعذّر حذف المقارنة من الحساب.' : 'Could not delete the account comparison.');
        return;
      }
      const next = savedComparisons.filter((item) => item.id !== id);
      setSavedComparisons(next);
      return;
    }
    persistSavedComparisons(savedComparisons.filter((item) => item.id !== id));
  };

  const getScenarioOldAgeStatus = (scenario: RetirementScenarioInput, projection: RetirementScenarioProjection | null) => {
    if (!advisorEligibilityContext || !projection?.isValid) return null;
    const [year, month] = scenario.targetRetirementDate.split('-').map(Number);
    const targetDate = new Date(year, month, 0);
    const ageAtTarget = computeAgeParts(advisorEligibilityContext.dateOfBirth, targetDate);
    const requiredAge = advisorEligibilityContext.gender === GenderOption.MALE ? 60 : advisorEligibilityContext.gender === GenderOption.FEMALE ? 55 : null;
    const ageMet = requiredAge !== null && ageAtTarget !== null && ageAtTarget.years >= requiredAge;
    const totalMet = projection.totalProjectedMonths >= 180;
    const projectedActualMonths = advisorEligibilityContext.actualMonths + projection.additionalMonthsUntilRetirement;
    const actualMet = projectedActualMonths >= 84;
    return { ageAtTarget, requiredAge, ageMet, totalMet, actualMet, projectedActualMonths, allMet: ageMet && totalMet && actualMet };
  };

  const renderScenarioEligibility = (scenario: RetirementScenarioInput, projection: RetirementScenarioProjection | null) => {
    const status = getScenarioOldAgeStatus(scenario, projection);
    return (
      <section className="rounded-xl border border-[#DCE4EC] bg-[#F8FBFD] p-3" aria-label={language === 'ar' ? 'حالة أهلية السيناريو' : 'Scenario eligibility status'}>
        <h3 className="text-sm font-bold text-[#10243A]">{language === 'ar' ? 'حالة الأهلية المتوقعة' : 'Projected eligibility status'}</h3>
        {!status ? (
          <p className="mt-1 text-xs leading-relaxed text-[#5A6F82]">{language === 'ar' ? 'أدخلي بيانات العمر والجنس والاشتراكات في المستشار التقاعدي أعلاه، ثم اختاري «استخدم بياناتي» لعرض فحص الأهلية لهذا السيناريو.' : 'Enter age, gender and contribution details in the advisor above, then choose “Use my details” to assess this scenario.'}</p>
        ) : (
          <>
            <ul className="mt-2 grid gap-1 text-xs text-[#30485E]">
              <li>{status.ageMet ? '✅' : '❌'} {language === 'ar' ? 'العمر عند التاريخ المستهدف' : 'Age at target date'}: {status.ageAtTarget?.years ?? '—'} / {status.requiredAge ?? (language === 'ar' ? 'حدّد الجنس' : 'Select gender')}</li>
              <li>{status.totalMet ? '✅' : '❌'} {language === 'ar' ? 'إجمالي الاشتراكات المتوقع' : 'Projected total contributions'}: {projection?.totalProjectedMonths ?? '—'} / 180</li>
              <li>{status.actualMet ? '✅' : '❌'} {language === 'ar' ? 'الفعلية المتوقعة، بافتراض استمرار الشمول' : 'Projected actual months, assuming continuous coverage'}: {status.projectedActualMonths} / 84</li>
            </ul>
            <p className={`mt-2 text-xs font-semibold ${status.allMet ? 'text-[#126B59]' : 'text-[#805B16]'}`}>
              {status.allMet
                ? (language === 'ar' ? 'تبدو شروط العمر والاشتراكات لتقاعد الشيخوخة متحققة عند هذا التاريخ.' : 'Old-age age and contribution conditions appear met by this date.')
                : (language === 'ar' ? 'لا تكتمل شروط تقاعد الشيخوخة في هذا السيناريو. هذا لا يعني عدم انطباق التقاعد المبكر أو المهن الخطرة أو المسارات الانتقالية.' : 'Old-age conditions are not all met in this scenario. This does not rule out early, hazardous-occupation or transitional routes.')}
            </p>
          </>
        )}
      </section>
    );
  };

  const renderScenarioCard = (
    label: string,
    scenario: RetirementScenarioInput,
    onChange: (next: RetirementScenarioInput) => void,
    errorCodes: ScenarioValidationErrorCode[],
    projection: RetirementScenarioProjection | null,
    onRemove?: () => void
  ) => {
    const hasMonthsErr =
      errorCodes.includes('EMPTY_MONTHS') ||
      errorCodes.includes('INVALID_MONTHS') ||
      errorCodes.includes('NEGATIVE_MONTHS');
    const hasDateErr =
      errorCodes.includes('INVALID_TARGET_DATE') ||
      errorCodes.includes('TARGET_DATE_IN_PAST');
    const hasWageErr =
      errorCodes.includes('EMPTY_WAGE') ||
      errorCodes.includes('INVALID_WAGE') ||
      errorCodes.includes('ZERO_OR_NEGATIVE_WAGE');
    const hasGrowthErr = errorCodes.includes('INVALID_GROWTH_RATE');
    const wageAdvisory = scenario.membershipType === MembershipType.MANDATORY_EMPLOYEE &&
      scenario.wageCeilingTreatment !== 'verified_historical_exception' &&
      validateMonthlyWageInput(scenario.assumedMonthlyWageInput, ACTIVE_CONTRIBUTION_RULES).largeWageAdvisory;

    return (
      <div className="rounded-2xl border border-[#DCE4EC] bg-white shadow-[0_5px_22px_rgba(16,36,58,0.045)] p-6 space-y-4">
        <div className="flex items-center justify-between gap-2 border-b border-[#EEF2F6] pb-3">
          <div className="flex items-center gap-2">
            <span className="font-numeric text-xs font-bold text-[#176B87]">
              {scenario.id}
            </span>
            <h2 className="text-base font-bold text-[#10243A]">{label}</h2>
          </div>
          {onRemove && (
            <button
              type="button"
              onClick={onRemove}
              className="inline-flex items-center gap-1 cursor-pointer text-xs font-semibold text-[#9E2424] hover:underline whitespace-nowrap shrink-0"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.planner.removeScenarioButton}</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5 sm:col-span-2">
            <label
              htmlFor={`scenario-${scenario.id}-name`}
              className="block text-xs font-semibold text-[#10243A]"
            >
              {t.planner.fields.scenarioName}
            </label>
            <input
              id={`scenario-${scenario.id}-name`}
              type="text"
              value={scenario.name}
              onChange={(e) => onChange({ ...scenario, name: e.target.value })}
              className="w-full min-h-[40px] rounded-md border border-[#CBD6E2] bg-white px-3 py-2 text-sm text-[#10243A] focus:border-[#176B87] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#176B87]"
            />
          </div>

          <div className="space-y-1.5 sm:col-span-2">
            <label
              htmlFor={`scenario-${scenario.id}-membership`}
              className="block text-xs font-semibold text-[#10243A]"
            >
              {t.planner.fields.membershipType}
            </label>
            <select
              id={`scenario-${scenario.id}-membership`}
              value={scenario.membershipType}
              onChange={(e) =>
                onChange({
                  ...scenario,
                  membershipType: e.target.value as MembershipType,
                  wageCeilingTreatment: 'standard',
                })
              }
              className="w-full min-h-[40px] rounded-md border border-[#CBD6E2] bg-white px-3 py-2 text-sm text-[#10243A] focus:border-[#176B87] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#176B87]"
            >
              <option value={MembershipType.MANDATORY_EMPLOYEE}>
                {t.calculator.membershipOptions[MembershipType.MANDATORY_EMPLOYEE].label}
              </option>
              <option value={MembershipType.VOLUNTARY_SUBSCRIBER}>
                {t.calculator.membershipOptions[MembershipType.VOLUNTARY_SUBSCRIBER].label}
              </option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor={`scenario-${scenario.id}-months`}
              className="block text-xs font-semibold text-[#10243A]"
            >
              {t.planner.fields.currentMonths}
            </label>
            <input
              id={`scenario-${scenario.id}-months`}
              type="text"
              inputMode="numeric"
              value={scenario.currentSubscribedMonthsInput}
              aria-invalid={hasMonthsErr}
              onChange={(e) =>
                onChange({
                  ...scenario,
                  currentSubscribedMonthsInput: e.target.value,
                })
              }
              className={`font-numeric w-full min-h-[40px] rounded-md border px-3 py-2 text-sm text-[#10243A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#176B87] ${
                hasMonthsErr
                  ? 'border-[#C93B3B] bg-[#FFF8F8]'
                  : 'border-[#CBD6E2] bg-white focus:border-[#176B87]'
              }`}
            />
            <p className="text-[11px] leading-relaxed text-[#5A6F82]">
              {t.planner.fieldHelp.currentMonths}
            </p>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor={`scenario-${scenario.id}-target`}
              className="block text-xs font-semibold text-[#10243A]"
            >
              {t.planner.fields.targetDate}
            </label>
            <input
              id={`scenario-${scenario.id}-target`}
              type="month"
              value={scenario.targetRetirementDate}
              aria-invalid={hasDateErr}
              onChange={(e) =>
                onChange({ ...scenario, targetRetirementDate: e.target.value })
              }
              className={`font-numeric w-full min-h-[40px] rounded-md border px-3 py-2 text-sm text-[#10243A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#176B87] ${
                hasDateErr
                  ? 'border-[#C93B3B] bg-[#FFF8F8]'
                  : 'border-[#CBD6E2] bg-white focus:border-[#176B87]'
              }`}
            />
            <p className="text-[11px] leading-relaxed text-[#5A6F82]">
              {t.planner.fieldHelp.targetDate}
            </p>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor={`scenario-${scenario.id}-wage`}
              className="block text-xs font-semibold text-[#10243A]"
            >
              {t.planner.fields.assumedWage}
            </label>
            <input
              id={`scenario-${scenario.id}-wage`}
              type="text"
              inputMode="decimal"
              value={scenario.assumedMonthlyWageInput}
              aria-invalid={hasWageErr}
              onChange={(e) =>
                onChange({ ...scenario, assumedMonthlyWageInput: e.target.value })
              }
              className={`font-numeric w-full min-h-[40px] rounded-md border px-3 py-2 text-sm text-[#10243A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#176B87] ${
                hasWageErr
                  ? 'border-[#C93B3B] bg-[#FFF8F8]'
                  : 'border-[#CBD6E2] bg-white focus:border-[#176B87]'
              }`}
            />
            <p className="text-[11px] leading-relaxed text-[#5A6F82]">
              {t.planner.fieldHelp.assumedWage}
            </p>
            {scenario.membershipType === MembershipType.VOLUNTARY_SUBSCRIBER && (
              <p className="rounded-lg border border-[#D8E5EE] bg-[#F2F7FA] p-2 text-[11px] leading-relaxed text-[#40596D]">
                {language === 'ar' ? 'هذا السيناريو يفترض أن الأجر المدخل هو الأجر المعتمد من الضمان للاشتراك الاختياري. الحد الأعلى للمنتسب لأول مرة يرتبط بالعمر ومتوسط الأجر، وتختلف قواعد من سبق شموله؛ لا تتحقق الأداة من هذه الحدود الفردية.' : 'This scenario assumes the entered wage is the wage approved by SSC for voluntary coverage. First-time maximums depend on age and average wage, while previously covered subscribers follow different rules; this tool does not validate those individual limits.'}
              </p>
            )}
            {scenario.membershipType === MembershipType.MANDATORY_EMPLOYEE && (
              <label className="flex cursor-pointer items-start gap-2 rounded-lg border border-[#E8D9B7] bg-[#FFFBF2] p-2 text-[11px] leading-relaxed text-[#6D5832]">
                <input type="checkbox" checked={scenario.wageCeilingTreatment === 'verified_historical_exception'} onChange={(e) => onChange({ ...scenario, wageCeilingTreatment: e.target.checked ? 'verified_historical_exception' : 'standard' })} className="mt-0.5 h-4 w-4 shrink-0 accent-[#176B87]" />
                <span>{language === 'ar' ? 'استثناء تاريخي موثّق: أدخلت الأجر الخاضع للاقتطاع المثبت في كشف الضمان.' : 'Documented historical exception: entered wage is the insurable wage shown on the SSC statement.'}</span>
              </label>
            )}
            {wageAdvisory && (
              <p className="rounded-lg border border-[#E8D9B7] bg-[#FFFBF2] p-2 text-[11px] leading-relaxed text-[#6D5832]">
                {language === 'ar'
                  ? 'سيُحتسب الاشتراك على سقف 3,733 د.أ شهرياً لعام 2026، وليس على كامل الأجر المدخل. لا يُطبّق هذا السقف على الاشتراك الاختياري المعتاد، وتوجد استثناءات تاريخية تتطلب توثيق الأجر المعتمد لدى الضمان.'
                  : 'Contributions will be calculated on the 2026 monthly ceiling of JOD 3,733, not the full entered wage. This ceiling is not applied to standard voluntary coverage; historical exceptions require verification of the insurable wage with SSC.'}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor={`scenario-${scenario.id}-growth`}
              className="block text-xs font-semibold text-[#10243A]"
            >
              {t.planner.fields.annualGrowth}
            </label>
            <input
              id={`scenario-${scenario.id}-growth`}
              type="text"
              inputMode="decimal"
              value={scenario.annualWageGrowthPercentInput}
              aria-invalid={hasGrowthErr}
              onChange={(e) =>
                onChange({
                  ...scenario,
                  annualWageGrowthPercentInput: e.target.value,
                })
              }
              className={`font-numeric w-full min-h-[40px] rounded-md border px-3 py-2 text-sm text-[#10243A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#176B87] ${
                hasGrowthErr
                  ? 'border-[#C93B3B] bg-[#FFF8F8]'
                  : 'border-[#CBD6E2] bg-white focus:border-[#176B87]'
              }`}
            />
            <p className="text-[11px] leading-relaxed text-[#5A6F82]">
              {t.planner.fieldHelp.annualGrowth}
            </p>
          </div>
        </div>

        {errorCodes.length > 0 && (
          <div
            role="alert"
            className="space-y-1 rounded-md border border-[#F1C5C5] bg-[#FFF5F5] p-3 text-xs text-[#9E2424]"
          >
            {errorCodes.map((code, idx) => (
              <div key={idx} className="flex items-start gap-2">
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{t.planner.validationErrors[code]}</span>
              </div>
            ))}
          </div>
        )}
        {renderScenarioEligibility(scenario, projection)}
      </div>
    );
  };

  const formatSignedDelta = (val: number | null, suffix: string) => {
    if (val === null) return '—';
    return formatSignedDisplayAmount(
      val,
      suffix,
      suffix === t.common.monthsUnit ? 0 : 2
    );
  };

  return (
    <div className="space-y-8">
      <RetirementAdvisor onUsePlannerInputs={applyAdvisorInputs} />
      <DisclaimerBanner
        title={language === 'ar' ? 'تنبيه بشأن مشروع تعديل قانون الضمان لعام 2026' : '2026 Social Security amendment notice'}
        body={language === 'ar' ? 'مشروع التعديل غير نافذ حتى الآن، وقد تتغير أحكامه بعد استكمال الإجراءات الدستورية والنشر الرسمي. لا تطبّق SOCIVA أي بند من المشروع في فحص الأهلية أو السيناريوهات؛ الحسابات مبنية على القانون النافذ فقط.' : 'The 2026 amendment bill is not yet in force and its provisions may change before constitutional completion and official publication. SOCIVA does not apply any draft provisions to eligibility checks or scenarios; calculations use the currently effective law only.'}
        tone="warning"
      />
            {advisorEligibilityContext && (() => {
        const age = computeAgeParts(advisorEligibilityContext.dateOfBirth);
        const requiredAge = advisorEligibilityContext.gender === GenderOption.MALE ? 60 : advisorEligibilityContext.gender === GenderOption.FEMALE ? 55 : null;
        const ageMet = requiredAge !== null && age !== null && age.years >= requiredAge;
        const totalMet = advisorEligibilityContext.totalMonths >= 180;
        const actualMet = advisorEligibilityContext.actualMonths >= 84;
        if (!(ageMet && totalMet && actualMet)) return null;
        return (
          <section className="rounded-2xl border border-[#BFE3DA] bg-[#F2FBF8] p-5 shadow-sm">
            <h2 className="text-lg font-bold text-[#126B59]">{language === 'ar' ? 'سيناريو التقاعد الآن' : 'Retirement now scenario'}</h2>
            <p className="mt-2 text-sm font-semibold text-[#126B59]">{language === 'ar' ? 'تبدو مستوفياً لشروط العمر والاشتراكات لتقاعد الشيخوخة.' : 'You appear to meet the age and contribution conditions for old-age retirement.'}</p>
            <p className="mt-1 text-sm text-[#40596D]">{language === 'ar' ? 'يبقى شرط انتهاء الخدمة، ويجب تأكيد سجل الاشتراكات والاستحقاق لدى المؤسسة العامة للضمان الاجتماعي. هذا مؤشر أولي وليس قراراً رسمياً.' : 'Service must also have ended, and SSC must verify the contribution record and entitlement. This is a preliminary indication, not an official decision.'}</p>
            <p className="mt-2 text-xs text-[#5A6F82]">{language === 'ar' ? 'إجمالي الاشتراكات المسجل ليس رصيد مدخرات شخصياً ولا مبلغاً قابلاً للسحب.' : 'Total contributions are not personal savings or a withdrawable account balance.'}</p>
          </section>
        );
      })()}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <p className="text-xs font-bold tracking-[0.08em] text-[#176B87]">
            {t.planner.kicker}
          </p>
          <h1 className="headline-balance text-3xl font-extrabold tracking-tight text-[#10243A] sm:text-4xl">
            {t.planner.title}
          </h1>
          <p className="max-w-3xl text-sm leading-relaxed text-[#4B6073]">
            {t.planner.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!scenarioC && (
            <button
              type="button"
              onClick={handleAddScenarioC}
              className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-md border border-[#176B87] bg-[#F2F7FA] px-3.5 py-2 text-xs font-semibold text-[#10243A] whitespace-nowrap shrink-0 transition-colors hover:bg-white"
            >
              <Plus className="h-3.5 w-3.5 text-[#176B87]" aria-hidden="true" />
              <span>{t.planner.addScenarioButton}</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleSaveComparison}
            className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-md border border-[#176B87] bg-[#10243A] px-3.5 py-2 text-xs font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#176B87]"
          >
            <Save className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.planner.saveComparisonButton}</span>
          </button>
          <button
            type="button"
            onClick={handleClearAll}
            className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-md border border-[#CBD6E2] bg-white px-3.5 py-2 text-xs font-semibold text-[#4B6073] whitespace-nowrap shrink-0 transition-colors hover:bg-[#F4F7FA] hover:text-[#10243A]"
          >
            <Eraser className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.planner.clearAllButton}</span>
          </button>
          <button
            type="button"
            onClick={handleResetDefaults}
            className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-md border border-[#CBD6E2] bg-white px-3.5 py-2 text-xs font-semibold text-[#10243A] whitespace-nowrap shrink-0 transition-colors hover:bg-[#F4F7FA]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.planner.loadPresetComparison}</span>
          </button>
        </div>
      </div>

      <DisclaimerBanner
        title={t.common.disclaimerTitle}
        body={t.planner.notOfficialDecisionWarning}
        tone="warning"
      />

      <p className="rounded-md border border-[#DCE4EC] bg-white px-4 py-3 text-xs leading-relaxed text-[#4B6073]">
        {t.planner.sampleAssumptionsNotice}
      </p>

      <section className="space-y-3 rounded-2xl border border-[#DCE4EC] bg-white p-5 shadow-[0_5px_22px_rgba(16,36,58,0.035)]" aria-label={t.planner.savedComparisonsTitle}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-[#10243A]">{t.planner.savedComparisonsTitle}</h2>
            <p className="mt-1 text-xs text-[#718294]">{savedNotice || t.planner.savedLocallyNotice}</p>
          </div>
          <span className="rounded-full bg-[#EFF6FA] px-3 py-1 text-xs font-semibold text-[#176B87]">{savedComparisons.length}/{MAX_SAVED_PLANNER_COMPARISONS}</span>
        </div>
        {savedComparisons.length === 0 ? (
          <p className="rounded-xl border border-dashed border-[#C8D6E2] bg-[#FBFDFF] px-4 py-5 text-center text-sm text-[#718294]">{t.planner.emptySavedComparisons}</p>
        ) : (
          <div className="grid gap-2 md:grid-cols-2">
            {savedComparisons.map((saved) => (
              <div key={saved.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E0E7EF] bg-[#FBFDFF] p-3">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-[#10243A]">{saved.scenarioA.name || t.planner.scenarioALabel} · {saved.scenarioB.name || t.planner.scenarioBLabel}</p>
                  <p className="mt-1 text-[11px] text-[#718294]">{new Date(saved.savedAt).toLocaleString(language === 'ar' ? 'ar-JO' : 'en-US')}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button type="button" onClick={() => handleLoadComparison(saved)} className="min-h-[36px] rounded-lg bg-[#EAF4F8] px-3 text-xs font-bold text-[#176B87] hover:bg-[#DCEFF7]">{t.planner.loadSavedComparison}</button>
                  <button type="button" onClick={() => handleDeleteComparison(saved.id)} aria-label={t.planner.deleteSavedComparison} title={t.planner.deleteSavedComparison} className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#F0D6D6] text-[#A33B3B] hover:bg-[#FFF5F5]"><Trash2 className="h-4 w-4" aria-hidden="true" /></button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Side-by-Side Scenario Editors */}
      <section
        className={`grid grid-cols-1 gap-6 ${
          scenarioC ? 'lg:grid-cols-3' : 'lg:grid-cols-2'
        }`}
      >
        {renderScenarioCard(
          t.planner.scenarioALabel,
          scenarioA,
          setScenarioA,
          comparison.scenarioA.errors,
          comparison.scenarioA
        )}
        {renderScenarioCard(
          t.planner.scenarioBLabel,
          scenarioB,
          setScenarioB,
          comparison.scenarioB.errors,
          comparison.scenarioB
        )}
        {scenarioC && projectionC &&
          renderScenarioCard(
            t.planner.scenarioCLabel,
            scenarioC,
            setScenarioC,
            projectionC.errors,
            projectionC,
            () => setScenarioC(null)
          )}
      </section>

      {/* Narrative Summary of Differences */}
      {comparison.narrativeSummary && (
        <DisclaimerBanner
          title={t.planner.comparisonExplanationTitle}
          body={pickText(comparison.narrativeSummary)}
          tone="info"
        />
      )}

      {/* Comparison Matrix */}
      <p className="rounded-xl border border-[#E8D9B7] bg-[#FFFBF2] p-3 text-xs leading-relaxed text-[#6D5832]">{language === 'ar' ? 'تنبيه: مجموع الاشتراكات المعروض هو مجموع مبالغ الاشتراكات المقدّرة للفروع المشمولة، وليس مدخرات شخصية أو رصيداً نقدياً باسم المشترك.' : 'Note: the displayed contribution total is an estimate of contributions paid to the covered branches, not personal savings or a cash balance owned by the insured person.'}</p>
      <section className="overflow-hidden rounded-2xl border border-[#DCE4EC] bg-white shadow-[0_5px_22px_rgba(16,36,58,0.045)]">
        <div className="border-b border-[#DCE4EC] px-6 py-4">
          <h2 className="text-base font-bold text-[#10243A]">
            {t.planner.comparisonMatrixTitle}
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-start text-sm">
            <thead>
              <tr className="border-b border-[#DCE4EC] bg-[#F4F7FA] text-xs font-semibold text-[#4B6073]">
                <th className="px-5 py-3 text-start">{t.planner.resultsHeading}</th>
                <th className="px-4 py-3 text-end">
                  {scenarioA.name || t.planner.scenarioALabel}
                </th>
                <th className="px-4 py-3 text-end">
                  {scenarioB.name || t.planner.scenarioBLabel}
                </th>
                {scenarioC && (
                  <th className="px-4 py-3 text-end">
                    {scenarioC.name || t.planner.scenarioCLabel}
                  </th>
                )}
                <th className="px-5 py-3 text-end">{t.planner.differenceColumn}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF2F6]">
              <tr>
                <td className="px-5 py-3.5 font-medium text-[#172B3A]">
                  {t.planner.metrics.additionalMonths}
                </td>
                <td className="font-numeric px-4 py-3.5 text-end text-[#10243A]">
                  {comparison.scenarioA.isValid
                    ? `${comparison.scenarioA.additionalMonthsUntilRetirement} ${t.common.monthsUnit}`
                    : '—'}
                </td>
                <td className="font-numeric px-4 py-3.5 text-end text-[#10243A]">
                  {comparison.scenarioB.isValid
                    ? `${comparison.scenarioB.additionalMonthsUntilRetirement} ${t.common.monthsUnit}`
                    : '—'}
                </td>
                {projectionC && (
                  <td className="font-numeric px-4 py-3.5 text-end text-[#10243A]">
                    {projectionC.isValid
                      ? `${projectionC.additionalMonthsUntilRetirement} ${t.common.monthsUnit}`
                      : '—'}
                  </td>
                )}
                <td className="font-numeric px-5 py-3.5 text-end font-semibold text-[#176B87]">
                  {formatSignedDelta(
                    comparison.deltaAdditionalMonths,
                    t.common.monthsUnit
                  )}
                </td>
              </tr>

              <tr>
                <td className="px-5 py-3.5 font-medium text-[#172B3A]">
                  {t.planner.metrics.totalDuration}
                </td>
                <td className="font-numeric px-4 py-3.5 text-end text-[#10243A]">
                  {comparison.scenarioA.isValid
                    ? `${comparison.scenarioA.totalProjectedMonths} ${t.common.monthsUnit} (${comparison.scenarioA.totalProjectedYears} ${t.common.yearsUnit})`
                    : '—'}
                </td>
                <td className="font-numeric px-4 py-3.5 text-end text-[#10243A]">
                  {comparison.scenarioB.isValid
                    ? `${comparison.scenarioB.totalProjectedMonths} ${t.common.monthsUnit} (${comparison.scenarioB.totalProjectedYears} ${t.common.yearsUnit})`
                    : '—'}
                </td>
                {projectionC && (
                  <td className="font-numeric px-4 py-3.5 text-end text-[#10243A]">
                    {projectionC.isValid
                      ? `${projectionC.totalProjectedMonths} ${t.common.monthsUnit} (${projectionC.totalProjectedYears} ${t.common.yearsUnit})`
                      : '—'}
                  </td>
                )}
                <td className="font-numeric px-5 py-3.5 text-end font-semibold text-[#176B87]">
                  {formatSignedDelta(
                    comparison.deltaTotalMonths,
                    t.common.monthsUnit
                  )}
                </td>
              </tr>

              <tr>
                <td className="px-5 py-3.5 text-[#172B3A]">
                  {t.planner.metrics.initialMonthlyWage}
                </td>
                <td className="font-numeric px-4 py-3.5 text-end">
                  {comparison.scenarioA.isValid
                    ? formatCurrency(comparison.scenarioA.initialMonthlyWageJOD)
                    : '—'}
                </td>
                <td className="font-numeric px-4 py-3.5 text-end">
                  {comparison.scenarioB.isValid
                    ? formatCurrency(comparison.scenarioB.initialMonthlyWageJOD)
                    : '—'}
                </td>
                {projectionC && (
                  <td className="font-numeric px-4 py-3.5 text-end">
                    {projectionC.isValid
                      ? formatCurrency(projectionC.initialMonthlyWageJOD)
                      : '—'}
                  </td>
                )}
                <td className="font-numeric px-5 py-3.5 text-end text-[#4B6073]">
                  {formatSignedDelta(
                    comparison.deltaInitialMonthlyWageJOD,
                    t.meta.currencyCode
                  )}
                </td>
              </tr>

              <tr>
                <td className="px-5 py-3.5 text-[#172B3A]">
                  {t.planner.metrics.finalMonthlyWage}
                </td>
                <td className="font-numeric px-4 py-3.5 text-end">
                  {comparison.scenarioA.isValid
                    ? formatCurrency(comparison.scenarioA.projectedFinalMonthlyWageJOD)
                    : '—'}
                </td>
                <td className="font-numeric px-4 py-3.5 text-end">
                  {comparison.scenarioB.isValid
                    ? formatCurrency(comparison.scenarioB.projectedFinalMonthlyWageJOD)
                    : '—'}
                </td>
                {projectionC && (
                  <td className="font-numeric px-4 py-3.5 text-end">
                    {projectionC.isValid
                      ? formatCurrency(projectionC.projectedFinalMonthlyWageJOD)
                      : '—'}
                  </td>
                )}
                <td className="font-numeric px-5 py-3.5 text-end text-[#4B6073]">
                  {formatSignedDelta(
                    comparison.deltaFinalMonthlyWageJOD,
                    t.meta.currencyCode
                  )}
                </td>
              </tr>

              <tr>
                <td className="px-5 py-3.5 text-[#172B3A]">
                  {t.planner.metrics.initialMonthlyContribution}
                </td>
                <td className="font-numeric px-4 py-3.5 text-end">
                  {comparison.scenarioA.isValid
                    ? formatCurrency(comparison.scenarioA.initialMonthlyTotalJOD)
                    : '—'}
                </td>
                <td className="font-numeric px-4 py-3.5 text-end">
                  {comparison.scenarioB.isValid
                    ? formatCurrency(comparison.scenarioB.initialMonthlyTotalJOD)
                    : '—'}
                </td>
                {projectionC && (
                  <td className="font-numeric px-4 py-3.5 text-end">
                    {projectionC.isValid
                      ? formatCurrency(projectionC.initialMonthlyTotalJOD)
                      : '—'}
                  </td>
                )}
                <td className="font-numeric px-5 py-3.5 text-end text-[#176B87]">
                  {formatSignedDelta(
                    comparison.deltaInitialMonthlyTotalJOD,
                    t.meta.currencyCode
                  )}
                </td>
              </tr>

              <tr>
                <td className="px-5 py-3.5 text-[#172B3A]">
                  {t.planner.metrics.cumulativeEmployeeOrVoluntary}
                </td>
                <td className="font-numeric px-4 py-3.5 text-end">
                  {comparison.scenarioA.isValid
                    ? formatCurrency(
                        comparison.scenarioA.cumulativeEmployeeOrVoluntaryJOD
                      )
                    : '—'}
                </td>
                <td className="font-numeric px-4 py-3.5 text-end">
                  {comparison.scenarioB.isValid
                    ? formatCurrency(
                        comparison.scenarioB.cumulativeEmployeeOrVoluntaryJOD
                      )
                    : '—'}
                </td>
                {projectionC && (
                  <td className="font-numeric px-4 py-3.5 text-end">
                    {projectionC.isValid
                      ? formatCurrency(projectionC.cumulativeEmployeeOrVoluntaryJOD)
                      : '—'}
                  </td>
                )}
                <td className="font-numeric px-5 py-3.5 text-end text-[#4B6073]">
                  {formatSignedDelta(
                    comparison.deltaCumulativeEmployeeOrVoluntaryJOD,
                    t.meta.currencyCode
                  )}
                </td>
              </tr>

              <tr>
                <td className="px-5 py-3.5 text-[#172B3A]">
                  {t.planner.metrics.cumulativeEmployer}
                </td>
                <td className="font-numeric px-4 py-3.5 text-end">
                  {comparison.scenarioA.isValid
                    ? formatCurrency(comparison.scenarioA.cumulativeEmployerJOD)
                    : '—'}
                </td>
                <td className="font-numeric px-4 py-3.5 text-end">
                  {comparison.scenarioB.isValid
                    ? formatCurrency(comparison.scenarioB.cumulativeEmployerJOD)
                    : '—'}
                </td>
                {projectionC && (
                  <td className="font-numeric px-4 py-3.5 text-end">
                    {projectionC.isValid
                      ? formatCurrency(projectionC.cumulativeEmployerJOD)
                      : '—'}
                  </td>
                )}
                <td className="font-numeric px-5 py-3.5 text-end text-[#4B6073]">
                  {formatSignedDelta(
                    comparison.deltaCumulativeEmployerJOD,
                    t.meta.currencyCode
                  )}
                </td>
              </tr>

              <tr className="bg-[#F8FAFC] font-semibold">
                <td className="px-5 py-4 text-[#10243A]">
                  {t.planner.metrics.cumulativeIsolatedTotal}
                </td>
                <td className="font-numeric px-4 py-4 text-end text-[#10243A]">
                  {comparison.scenarioA.isValid
                    ? formatCurrency(
                        comparison.scenarioA.cumulativeTotalBranchContributionJOD
                      )
                    : '—'}
                </td>
                <td className="font-numeric px-4 py-4 text-end text-[#10243A]">
                  {comparison.scenarioB.isValid
                    ? formatCurrency(
                        comparison.scenarioB.cumulativeTotalBranchContributionJOD
                      )
                    : '—'}
                </td>
                {projectionC && (
                  <td className="font-numeric px-4 py-4 text-end text-[#10243A]">
                    {projectionC.isValid
                      ? formatCurrency(
                          projectionC.cumulativeTotalBranchContributionJOD
                        )
                      : '—'}
                  </td>
                )}
                <td className="font-numeric px-5 py-4 text-end text-[#20A58A]">
                  {formatSignedDelta(
                    comparison.deltaCumulativeTotalJOD,
                    t.meta.currencyCode
                  )}
                </td>
              </tr>

              <tr>
                <td className="px-5 py-4 font-medium text-[#10243A]">
                  {t.planner.metrics.estimatedMonthlyPension}
                </td>
                <td className="px-4 py-4 text-end text-xs font-semibold text-[#9A6700]">
                  {t.common.pendingVerificationLabel}
                </td>
                <td className="px-4 py-4 text-end text-xs font-semibold text-[#9A6700]">
                  {t.common.pendingVerificationLabel}
                </td>
                {projectionC && (
                  <td className="px-4 py-4 text-end text-xs font-semibold text-[#9A6700]">
                    {t.common.pendingVerificationLabel}
                  </td>
                )}
                <td className="px-5 py-4 text-end text-xs text-[#5A6F82]">—</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Explanations of Input Impact */}
      <section className="rounded-2xl border border-[#DCE4EC] bg-white shadow-[0_5px_22px_rgba(16,36,58,0.045)] p-6 sm:p-8">
        <h2 className="text-lg font-bold text-[#10243A]">
          {t.planner.factorExplanationsTitle}
        </h2>
        <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-3">
          {t.planner.factorExplanations.map((item) => (
            <div
              key={item.title}
              className="border-t border-[#DCE4EC] pt-4 md:border-t-0 md:pt-0"
            >
              <h3 className="text-sm font-bold text-[#10243A]">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#4B6073]">
                {item.body}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
