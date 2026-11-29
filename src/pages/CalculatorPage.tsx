import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Calculator,
  Eraser,
  ExternalLink,
  RotateCcw,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { DisclaimerBanner } from '../components/common/DisclaimerBanner';
import { ACTIVE_CONTRIBUTION_RULES } from '../config/socialSecurityRules';
import { useLanguage } from '../context/LanguageContext';
import {
  calculateContributions,
  validateMonthlyWageInput,
} from '../engine/calculations';
import { MembershipType, PageId } from '../types/socialSecurity';

interface CalculatorPageProps {
  onNavigate?: (page: PageId) => void;
}

export function CalculatorPage({ onNavigate }: CalculatorPageProps) {
  const { t, dir, pickText, formatCurrency, formatPercent } = useLanguage();
  const DirectionalArrow = dir === 'rtl' ? ArrowLeft : ArrowRight;

  const [membershipType, setMembershipType] = useState<MembershipType>(
    MembershipType.MANDATORY_EMPLOYEE
  );
  const [wageInput, setWageInput] = useState<string>('1000');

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
      ACTIVE_CONTRIBUTION_RULES
    );
  }, [membershipType, validation]);

  const handleClear = () => {
    setWageInput('');
  };

  const handleReset = () => {
    setMembershipType(MembershipType.MANDATORY_EMPLOYEE);
    setWageInput('1000');
  };

  const mandatoryRateSummary = `${formatPercent(
    ACTIVE_CONTRIBUTION_RULES.mandatoryEmployeeOldAgeDisabilityDeathRate
  )} / ${formatPercent(
    ACTIVE_CONTRIBUTION_RULES.mandatoryEmployerOldAgeDisabilityDeathRate
  )}`;
  const voluntaryRateSummary = formatPercent(
    ACTIVE_CONTRIBUTION_RULES.voluntarySubscriberOldAgeDisabilityDeathRate
  );

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="space-y-2">
        <p className="text-xs font-semibold text-[#176B87]">
          {t.calculator.kicker}
        </p>
        <h1 className="headline-balance text-2xl font-bold text-[#10243A] sm:text-3xl">
          {t.calculator.title}
        </h1>
        <p className="max-w-3xl text-sm leading-relaxed text-[#4B6073]">
          {t.calculator.subtitle}
        </p>
      </div>

      <DisclaimerBanner
        title={t.calculator.isolatedScopeWarningTitle}
        body={t.calculator.isolatedScopeWarningBody}
        tone="warning"
      />

      {/* Main Two-Column Calculator Workspace */}
      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
        {/* Left / Start Column: Interactive Inputs */}
        <section
          aria-label={t.calculator.title}
          className="rounded-lg border border-[#DCE4EC] bg-white p-6 space-y-6 lg:col-span-5"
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
                    onClick={() => setMembershipType(type)}
                    aria-pressed={isSelected}
                    className={`cursor-pointer rounded-md border p-4 text-start transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#176B87] ${
                      isSelected
                        ? 'border-[#176B87] bg-[#F2F7FA]'
                        : 'border-[#DCE4EC] bg-white hover:border-[#9BB0C4]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-[#10243A]">
                        {opt.label}
                      </span>
                      <span className="font-numeric text-xs font-semibold text-[#176B87]">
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
              onChange={(e) => setWageInput(e.target.value)}
              placeholder={t.calculator.wageInputPlaceholder}
              aria-invalid={!validation.isValid}
              aria-describedby={
                !validation.isValid
                  ? 'wage-validation-error'
                  : 'wage-input-help'
              }
              className={`font-numeric w-full min-h-[44px] rounded-md border px-3.5 py-2.5 text-base text-[#10243A] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#176B87] ${
                !validation.isValid
                  ? 'border-[#C93B3B] bg-[#FFF8F8]'
                  : 'border-[#CBD6E2] bg-white focus:border-[#176B87]'
              }`}
            />
            <p
              id="wage-input-help"
              className="text-xs leading-relaxed text-[#5A6F82]"
            >
              {t.calculator.wageInputHelp}
            </p>

            {!validation.isValid && validation.errorCode && (
              <div
                id="wage-validation-error"
                role="alert"
                className="flex items-start gap-2 rounded-md border border-[#F1C5C5] bg-[#FFF5F5] p-3 text-xs font-medium text-[#9E2424]"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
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
                  onClick={() => setWageInput(preset.value)}
                  className={`min-h-[36px] cursor-pointer rounded-md border px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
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
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleClear}
                className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-md border border-[#CBD6E2] bg-white px-3.5 py-2 text-xs font-semibold text-[#4B6073] whitespace-nowrap shrink-0 transition-colors hover:bg-[#F4F7FA] hover:text-[#10243A]"
              >
                <Eraser className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.common.clear}</span>
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-md border border-[#CBD6E2] bg-[#F4F7FA] px-3.5 py-2 text-xs font-semibold text-[#10243A] whitespace-nowrap shrink-0 transition-colors hover:bg-white"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.common.reset}</span>
              </button>
            </div>
          </div>
        </section>

        {/* Right / End Column: Breakdown, Explanations & Traceability */}
        <section className="space-y-6 lg:col-span-7">
          <p className="rounded-md border border-[#DCE4EC] bg-white px-4 py-3 text-xs leading-relaxed text-[#4B6073]">
            {t.calculator.defaultWageNotice}
          </p>
          {calculationResult ? (
            <>
              {calculationResult.largeWageAdvisory && (
                <DisclaimerBanner
                  title={t.calculator.largeWageAdvisoryTitle}
                  body={t.calculator.largeWageAdvisoryBody}
                  tone="warning"
                />
              )}

              {/* Monthly & Annual Highlight Strip */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-lg border border-[#DCE4EC] bg-white p-5">
                  <p className="text-xs font-medium text-[#5A6F82]">
                    {t.calculator.monthlySummaryTitle}
                  </p>
                  <p className="font-numeric mt-2 text-2xl font-bold text-[#10243A]">
                    {formatCurrency(calculationResult.monthlyTotalContributionJOD)}
                  </p>
                  <p className="mt-1 text-xs text-[#176B87]">
                    {t.common.illustrativeScopeLabel} ·{' '}
                    <span className="font-numeric">
                      {formatPercent(calculationResult.totalRate)}
                    </span>
                  </p>
                </div>

                <div className="rounded-lg border border-[#DCE4EC] bg-white p-5">
                  <p className="text-xs font-medium text-[#5A6F82]">
                    {t.calculator.annualSummaryTitle}
                  </p>
                  <p className="font-numeric mt-2 text-2xl font-bold text-[#20A58A]">
                    {formatCurrency(calculationResult.annualTotalContributionJOD)}
                  </p>
                  <p className="mt-1 text-xs text-[#4B6073]">
                    {t.common.perYear} (12 ×{' '}
                    <span className="font-numeric">
                      {formatCurrency(calculationResult.monthlyTotalContributionJOD)}
                    </span>
                    )
                  </p>
                </div>
              </div>

              {/* Detailed Table */}
              <div className="overflow-hidden rounded-lg border border-[#DCE4EC] bg-white">
                <div className="border-b border-[#DCE4EC] px-6 py-4">
                  <h2 className="text-base font-bold text-[#10243A]">
                    {t.calculator.resultsHeading}
                  </h2>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-start text-sm">
                    <thead>
                      <tr className="border-b border-[#DCE4EC] bg-[#F4F7FA] text-xs font-semibold text-[#4B6073]">
                        <th className="px-5 py-3 text-start">
                          {t.calculator.tableHeaders.component}
                        </th>
                        <th className="px-4 py-3 text-end">
                          {t.calculator.tableHeaders.rate}
                        </th>
                        <th className="px-4 py-3 text-end">
                          {t.calculator.tableHeaders.monthlyAmount}
                        </th>
                        <th className="px-5 py-3 text-end">
                          {t.calculator.tableHeaders.annualAmount}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EEF2F6]">
                      <tr>
                        <td className="px-5 py-3.5 font-medium text-[#172B3A]">
                          {t.calculator.rows.insuredWageBase}
                        </td>
                        <td className="font-numeric px-4 py-3.5 text-end text-[#5A6F82]">
                          —
                        </td>
                        <td className="font-numeric px-4 py-3.5 text-end font-semibold text-[#10243A]">
                          {formatCurrency(calculationResult.monthlyInsuredWageJOD)}
                        </td>
                        <td className="font-numeric px-5 py-3.5 text-end text-[#4B6073]">
                          {formatCurrency(calculationResult.monthlyInsuredWageJOD * 12)}
                        </td>
                      </tr>

                      {calculationResult.membershipType ===
                      MembershipType.MANDATORY_EMPLOYEE ? (
                        <>
                          <tr>
                            <td className="px-5 py-3.5 text-[#172B3A]">
                              {t.calculator.rows.employeeShare}
                            </td>
                            <td className="font-numeric px-4 py-3.5 text-end text-[#176B87]">
                              {formatPercent(calculationResult.employeeRate)}
                            </td>
                            <td className="font-numeric px-4 py-3.5 text-end font-semibold text-[#10243A]">
                              {formatCurrency(
                                calculationResult.monthlyEmployeeContributionJOD
                              )}
                            </td>
                            <td className="font-numeric px-5 py-3.5 text-end text-[#4B6073]">
                              {formatCurrency(
                                calculationResult.annualEmployeeContributionJOD
                              )}
                            </td>
                          </tr>
                          <tr>
                            <td className="px-5 py-3.5 text-[#172B3A]">
                              {t.calculator.rows.employerShare}
                            </td>
                            <td className="font-numeric px-4 py-3.5 text-end text-[#176B87]">
                              {formatPercent(calculationResult.employerRate)}
                            </td>
                            <td className="font-numeric px-4 py-3.5 text-end font-semibold text-[#10243A]">
                              {formatCurrency(
                                calculationResult.monthlyEmployerContributionJOD
                              )}
                            </td>
                            <td className="font-numeric px-5 py-3.5 text-end text-[#4B6073]">
                              {formatCurrency(
                                calculationResult.annualEmployerContributionJOD
                              )}
                            </td>
                          </tr>
                        </>
                      ) : (
                        <tr>
                          <td className="px-5 py-3.5 text-[#172B3A]">
                            {t.calculator.rows.voluntaryShare}
                          </td>
                          <td className="font-numeric px-4 py-3.5 text-end text-[#176B87]">
                            {formatPercent(calculationResult.employeeRate)}
                          </td>
                          <td className="font-numeric px-4 py-3.5 text-end font-semibold text-[#10243A]">
                            {formatCurrency(
                              calculationResult.monthlyEmployeeContributionJOD
                            )}
                          </td>
                          <td className="font-numeric px-5 py-3.5 text-end text-[#4B6073]">
                            {formatCurrency(
                              calculationResult.annualEmployeeContributionJOD
                            )}
                          </td>
                        </tr>
                      )}

                      <tr className="bg-[#F8FAFC] font-semibold">
                        <td className="px-5 py-4 text-[#10243A]">
                          {t.calculator.rows.totalIsolatedBranch}
                        </td>
                        <td className="font-numeric px-4 py-4 text-end text-[#10243A]">
                          {formatPercent(calculationResult.totalRate)}
                        </td>
                        <td className="font-numeric px-4 py-4 text-end text-[#10243A]">
                          {formatCurrency(
                            calculationResult.monthlyTotalContributionJOD
                          )}
                        </td>
                        <td className="font-numeric px-5 py-4 text-end text-[#20A58A]">
                          {formatCurrency(
                            calculationResult.annualTotalContributionJOD
                          )}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Step-by-Step Calculation Explanations */}
              <div className="rounded-lg border border-[#DCE4EC] bg-white p-6 space-y-4">
                <div className="space-y-1">
                  <h2 className="text-base font-bold text-[#10243A]">
                    {t.calculator.calculationStepsTitle}
                  </h2>
                  <p className="text-xs leading-relaxed text-[#4B6073]">
                    {t.calculator.calculationStepsSubtitle}
                  </p>
                </div>

                <div className="divide-y divide-[#EEF2F6] text-xs sm:text-sm">
                  {calculationResult.membershipType ===
                  MembershipType.MANDATORY_EMPLOYEE ? (
                    <>
                      <div className="py-3 space-y-1">
                        <p className="font-semibold text-[#10243A]">
                          {t.calculator.stepLabels.employeeTitle}
                        </p>
                        <p className="text-xs text-[#4B6073]">
                          {t.calculator.stepLabels.employeeDesc}
                        </p>
                        <p className="font-numeric text-xs font-medium text-[#176B87]">
                          {formatCurrency(calculationResult.monthlyInsuredWageJOD)} ×{' '}
                          {formatPercent(calculationResult.employeeRate)} ={' '}
                          {formatCurrency(
                            calculationResult.monthlyEmployeeContributionJOD
                          )}{' '}
                          ({t.common.perMonth}) · × 12 ={' '}
                          {formatCurrency(
                            calculationResult.annualEmployeeContributionJOD
                          )}{' '}
                          ({t.common.perYear})
                        </p>
                      </div>

                      <div className="py-3 space-y-1">
                        <p className="font-semibold text-[#10243A]">
                          {t.calculator.stepLabels.employerTitle}
                        </p>
                        <p className="text-xs text-[#4B6073]">
                          {t.calculator.stepLabels.employerDesc}
                        </p>
                        <p className="font-numeric text-xs font-medium text-[#176B87]">
                          {formatCurrency(calculationResult.monthlyInsuredWageJOD)} ×{' '}
                          {formatPercent(calculationResult.employerRate)} ={' '}
                          {formatCurrency(
                            calculationResult.monthlyEmployerContributionJOD
                          )}{' '}
                          ({t.common.perMonth}) · × 12 ={' '}
                          {formatCurrency(
                            calculationResult.annualEmployerContributionJOD
                          )}{' '}
                          ({t.common.perYear})
                        </p>
                      </div>
                    </>
                  ) : (
                    <div className="py-3 space-y-1">
                      <p className="font-semibold text-[#10243A]">
                        {t.calculator.stepLabels.voluntaryTitle}
                      </p>
                      <p className="text-xs text-[#4B6073]">
                        {t.calculator.stepLabels.voluntaryDesc}
                      </p>
                      <p className="font-numeric text-xs font-medium text-[#176B87]">
                        {formatCurrency(calculationResult.monthlyInsuredWageJOD)} ×{' '}
                        {formatPercent(calculationResult.employeeRate)} ={' '}
                        {formatCurrency(
                          calculationResult.monthlyEmployeeContributionJOD
                        )}{' '}
                        ({t.common.perMonth}) · × 12 ={' '}
                        {formatCurrency(
                          calculationResult.annualEmployeeContributionJOD
                        )}{' '}
                        ({t.common.perYear})
                      </p>
                    </div>
                  )}

                  <div className="pt-3 space-y-1">
                    <p className="font-semibold text-[#10243A]">
                      {t.calculator.stepLabels.totalTitle}
                    </p>
                    <p className="text-xs text-[#4B6073]">
                      {calculationResult.membershipType ===
                      MembershipType.MANDATORY_EMPLOYEE
                        ? t.calculator.stepLabels.totalMandatoryDesc
                        : t.calculator.stepLabels.totalVoluntaryDesc}
                    </p>
                    <p className="font-numeric text-xs font-semibold text-[#20A58A]">
                      {formatCurrency(
                        calculationResult.monthlyTotalContributionJOD
                      )}{' '}
                      ({t.common.perMonth}) ·{' '}
                      {formatCurrency(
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
                      className="inline-flex min-h-[38px] cursor-pointer items-center gap-2 text-xs font-semibold text-[#176B87] transition-colors hover:text-[#10243A]"
                    >
                      <span>{t.calculator.nextStepPlannerCta}</span>
                      <DirectionalArrow className="h-3.5 w-3.5" aria-hidden="true" />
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

          {/* Active Ruleset Metadata & Source Traceability */}
          <div className="rounded-lg border border-[#DCE4EC] bg-white p-6">
            <h2 className="text-sm font-bold text-[#10243A]">
              {t.calculator.ruleInspectorTitle}
            </h2>
            <dl className="mt-4 divide-y divide-[#EEF2F6] text-xs sm:text-sm">
              <div className="grid grid-cols-1 gap-1 py-2.5 sm:grid-cols-3">
                <dt className="font-medium text-[#5A6F82]">
                  {t.calculator.ruleInspectorFields.ruleId}
                </dt>
                <dd className="font-numeric font-medium text-[#10243A] sm:col-span-2">
                  {ACTIVE_CONTRIBUTION_RULES.ruleId}
                </dd>
              </div>
              <div className="grid grid-cols-1 gap-1 py-2.5 sm:grid-cols-3">
                <dt className="font-medium text-[#5A6F82]">
                  {t.calculator.ruleInspectorFields.effectiveDate}
                </dt>
                <dd className="font-numeric font-medium text-[#9A6700] sm:col-span-2">
                  {ACTIVE_CONTRIBUTION_RULES.effectiveDate ??
                    t.common.pendingVerificationLabel}
                </dd>
              </div>
              <div className="grid grid-cols-1 gap-1 py-2.5 sm:grid-cols-3">
                <dt className="font-medium text-[#5A6F82]">
                  {t.calculator.ruleInspectorFields.scope}
                </dt>
                <dd className="text-[#172B3A] sm:col-span-2">
                  {pickText(ACTIVE_CONTRIBUTION_RULES.branchScope)}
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
                  {t.calculator.ruleInspectorFields.minimumWage}
                </dt>
                <dd className="font-medium text-[#9A6700] sm:col-span-2">
                  {t.common.pendingVerificationLabel}
                </dd>
              </div>
              <div className="grid grid-cols-1 gap-1 py-2.5 sm:grid-cols-3">
                <dt className="font-medium text-[#5A6F82]">
                  {t.calculator.ruleInspectorFields.wageCeiling}
                </dt>
                <dd className="font-medium text-[#9A6700] sm:col-span-2">
                  {t.common.pendingVerificationLabel}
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
                        {pickText(ACTIVE_CONTRIBUTION_RULES.sourceReference.title)}
                      </span>
                      <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    </a>
                  ) : (
                    <span className="font-medium text-[#10243A]">
                      {pickText(ACTIVE_CONTRIBUTION_RULES.sourceReference.title)}
                    </span>
                  )}
                  <p className="text-xs leading-relaxed text-[#4B6073]">
                    {pickText(
                      ACTIVE_CONTRIBUTION_RULES.sourceReference.articleOrSection
                    )}
                  </p>
                </dd>
              </div>
            </dl>
          </div>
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
