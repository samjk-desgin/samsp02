import { ArrowLeft, ArrowRight, Calculator } from 'lucide-react';
import { useMemo, useState } from 'react';
import { DisclaimerBanner } from '../components/common/DisclaimerBanner';
import { ACTIVE_CONTRIBUTION_RULES } from '../config/socialSecurityRules';
import { useLanguage } from '../context/LanguageContext';
import {
  calculateContributions,
  formatJodAmount,
  getContributionDisplayDecimals,
  validateMonthlyWageInput,
} from '../engine/calculations';
import { MembershipType, PageId } from '../types/socialSecurity';

interface HomePageProps {
  onNavigate: (page: PageId) => void;
  onOpenCalculatorWith?: (membership: MembershipType, wageInput: string) => void;
}

export function HomePage({ onNavigate, onOpenCalculatorWith }: HomePageProps) {
  const { t, dir, language, formatPercent } = useLanguage();
  const [membershipType, setMembershipType] = useState<MembershipType>(
    MembershipType.MANDATORY_EMPLOYEE
  );
  const [wageInput, setWageInput] = useState<string>('1000');

  const DirectionalArrow = dir === 'rtl' ? ArrowLeft : ArrowRight;

  const validation = useMemo(
    () => validateMonthlyWageInput(wageInput, ACTIVE_CONTRIBUTION_RULES),
    [wageInput]
  );

  const previewResult = useMemo(() => {
    if (!validation.isValid || validation.parsedWageJOD === null) {
      return null;
    }
    return calculateContributions(
      membershipType,
      validation.parsedWageJOD,
      ACTIVE_CONTRIBUTION_RULES
    );
  }, [membershipType, validation]);

  const decimals = useMemo<2 | 3>(
    () => (previewResult ? getContributionDisplayDecimals(previewResult) : 2),
    [previewResult]
  );

  const handleOpenCalculator = () => {
    if (onOpenCalculatorWith) {
      onOpenCalculatorWith(membershipType, wageInput.trim() ? wageInput : '1000');
    } else {
      onNavigate('calculator');
    }
  };

  return (
    <div className="space-y-12">
      {/* Focused Hero: Intro + Interactive Quick Calculator Preview */}
      <section className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
        <div className="flex flex-col justify-between rounded-lg border border-[#DCE4EC] bg-white p-6 sm:p-8 lg:col-span-7 lg:p-10">
          <div className="space-y-5">
            <p className="text-xs font-semibold text-[#176B87]">
              {t.meta.brandName} · {t.home.kicker} — {t.meta.productTagline}
            </p>
            <h1 className="headline-balance text-2xl font-bold leading-snug text-[#10243A] sm:text-4xl lg:leading-tight">
              {t.home.heroTitle}
            </h1>
            <p className="max-w-2xl text-base leading-relaxed text-[#3B4F62]">
              {t.home.heroSubtitle}
            </p>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3 pt-4">
            <button
              type="button"
              onClick={handleOpenCalculator}
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-md bg-[#10243A] px-6 py-2.5 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#176B87] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#176B87]"
            >
              <span>{t.home.primaryCta}</span>
              <DirectionalArrow className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('eligibility')}
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-md border border-[#CBD6E2] bg-[#F4F7FA] px-5 py-2.5 text-sm font-semibold text-[#10243A] whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-[#176B87] hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#176B87]"
            >
              <span>{t.home.secondaryCta}</span>
            </button>
          </div>
        </div>

        {/* Interactive Quick Calculator Centerpiece */}
        <div className="flex flex-col justify-between rounded-lg border border-[#DCE4EC] bg-white p-6 lg:col-span-5">
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-[#F2F7FA] text-[#176B87]">
                <Calculator className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="space-y-1">
                <h2 className="text-base font-bold text-[#10243A]">
                  {t.home.quickCalcTitle}
                </h2>
                <p className="text-xs leading-relaxed text-[#4B6073]">
                  {t.home.quickCalcSubtitle}
                </p>
              </div>
            </div>

            {/* Membership Toggle */}
            <div className="grid grid-cols-2 gap-1.5 rounded-md border border-[#DCE4EC] bg-[#F4F7FA] p-1">
              {[
                MembershipType.MANDATORY_EMPLOYEE,
                MembershipType.VOLUNTARY_SUBSCRIBER,
              ].map((type) => {
                const active = membershipType === type;
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setMembershipType(type)}
                    aria-pressed={active}
                    className={`min-h-[38px] cursor-pointer rounded px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                      active
                        ? 'bg-[#10243A] text-white'
                        : 'text-[#4B6073] hover:text-[#10243A]'
                    }`}
                  >
                    {t.calculator.membershipOptions[type].label}
                  </button>
                );
              })}
            </div>

            {/* Wage Input */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="home-quick-wage"
                  className="text-xs font-semibold text-[#10243A]"
                >
                  {t.calculator.wageInputLabel}
                </label>
                <span className="font-numeric text-xs text-[#5A6F82]">
                  {t.meta.currencyCode}
                </span>
              </div>
              <input
                id="home-quick-wage"
                type="text"
                inputMode="decimal"
                value={wageInput}
                onChange={(e) => setWageInput(e.target.value)}
                placeholder={t.calculator.wageInputPlaceholder}
                aria-invalid={!validation.isValid}
                className={`font-numeric min-h-[42px] w-full rounded-md border px-3 py-2 text-sm text-[#10243A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#176B87] ${
                  !validation.isValid
                    ? 'border-[#C93B3B] bg-[#FFF8F8]'
                    : 'border-[#CBD6E2] bg-white focus:border-[#176B87]'
                }`}
              />
              {!validation.isValid && validation.errorCode && (
                <p className="text-xs font-medium text-[#9E2424]">
                  {t.calculator.validationErrors[validation.errorCode]}
                </p>
              )}
            </div>

            {/* Live Isolated Output Summary */}
            <div className="divide-y divide-[#EEF2F6] rounded-md border border-[#DCE4EC] bg-[#F8FAFC] px-4 py-1 text-xs">
              <div className="flex items-center justify-between gap-2 py-2.5">
                <span className="text-[#4B6073]">
                  {membershipType === MembershipType.MANDATORY_EMPLOYEE
                    ? t.calculator.employeeShareCardTitle
                    : t.calculator.voluntaryShareCardTitle}{' '}
                  ({formatPercent(
                    membershipType === MembershipType.MANDATORY_EMPLOYEE
                      ? ACTIVE_CONTRIBUTION_RULES.mandatoryEmployeeOldAgeDisabilityDeathRate
                      : ACTIVE_CONTRIBUTION_RULES.voluntarySubscriberOldAgeDisabilityDeathRate
                  )})
                </span>
                <span className="font-numeric font-bold text-[#10243A]">
                  {previewResult
                    ? formatJodAmount(
                        previewResult.monthlyEmployeeContributionJOD,
                        language,
                        decimals
                      )
                    : '—'}
                </span>
              </div>

              <div className="flex items-center justify-between gap-2 py-2.5">
                <span className="text-[#4B6073]">
                  {t.calculator.employerShareCardTitle} (
                  {formatPercent(
                    membershipType === MembershipType.MANDATORY_EMPLOYEE
                      ? ACTIVE_CONTRIBUTION_RULES.mandatoryEmployerOldAgeDisabilityDeathRate
                      : 0
                  )})
                </span>
                <span className="font-numeric font-bold text-[#10243A]">
                  {previewResult
                    ? formatJodAmount(
                        previewResult.monthlyEmployerContributionJOD,
                        language,
                        decimals
                      )
                    : '—'}
                </span>
              </div>

              <div className="flex items-center justify-between gap-2 py-2.5">
                <span className="font-semibold text-[#10243A]">
                  {t.calculator.monthlySummaryTitle}
                </span>
                <span className="font-numeric text-sm font-bold text-[#20A58A]">
                  {previewResult
                    ? formatJodAmount(
                        previewResult.monthlyTotalContributionJOD,
                        language,
                        decimals
                      )
                    : '—'}
                </span>
              </div>
            </div>

            <p className="text-[11px] leading-relaxed text-[#5A6F82]">
              {t.home.quickCalcScopeNote}
            </p>
          </div>

          <div className="mt-5 border-t border-[#EEF2F6] pt-4">
            <button
              type="button"
              onClick={handleOpenCalculator}
              className="inline-flex min-h-[40px] w-full cursor-pointer items-center justify-center gap-2 rounded-md border border-[#176B87] bg-[#F2F7FA] px-4 py-2 text-xs font-semibold text-[#10243A] transition-colors hover:bg-[#176B87] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#176B87]"
            >
              <span>{t.home.quickCalcOpenFullCta}</span>
              <DirectionalArrow className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      {/* Full-Width 4-Column Scope Strip */}
      <section
        aria-label="Service Scope"
        className="grid grid-cols-1 divide-y divide-[#DCE4EC] rounded-lg border border-[#DCE4EC] bg-white sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x lg:rtl:divide-x-reverse"
      >
        {t.home.methodologyStrip.map((item) => (
          <div key={item.label} className="p-5 sm:p-6">
            <p className="text-xs font-medium text-[#5A6F82]">{item.label}</p>
            <p className="mt-1.5 text-sm font-semibold text-[#10243A]">
              {item.value}
            </p>
          </div>
        ))}
      </section>

      {/* Individual Services Grid */}
      <section className="space-y-6">
        <div className="space-y-2">
          <h2 className="headline-balance text-2xl font-bold text-[#10243A]">
            {t.home.servicesHeading}
          </h2>
          <p className="max-w-3xl text-sm leading-relaxed text-[#4B6073]">
            {t.home.servicesSubheading}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {t.home.services.map((service) => (
            <div
              key={service.page}
              className="flex flex-col justify-between rounded-lg border border-[#DCE4EC] bg-white p-6 transition-colors duration-150 hover:border-[#176B87]"
            >
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#176B87]">
                  <span className="font-numeric">{service.index}.</span>
                  <span aria-hidden="true">/</span>
                  <span>{t.nav[service.page]}</span>
                </div>
                <h3 className="text-lg font-bold text-[#10243A]">
                  {service.title}
                </h3>
                <p className="text-sm leading-relaxed text-[#4B6073]">
                  {service.description}
                </p>
              </div>

              <div className="mt-6 border-t border-[#EEF2F6] pt-4">
                <button
                  type="button"
                  onClick={() => onNavigate(service.page)}
                  className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 text-sm font-semibold text-[#176B87] transition-colors hover:text-[#10243A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#176B87]"
                >
                  <span>{service.actionLabel}</span>
                  <DirectionalArrow className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Legal Clarity & Privacy Principles */}
      <section className="rounded-lg border border-[#DCE4EC] bg-white p-6 sm:p-8">
        <h2 className="text-xl font-bold text-[#10243A]">
          {t.home.trustHeading}
        </h2>
        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
          {t.home.trustPoints.map((point) => (
            <div
              key={point.title}
              className="border-t border-[#DCE4EC] pt-4 md:border-t-0 md:pt-0"
            >
              <h3 className="text-base font-semibold text-[#10243A]">
                {point.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#4B6073]">
                {point.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      <DisclaimerBanner
        title={t.common.disclaimerTitle}
        body={t.common.disclaimerBody}
        tone="info"
      />
    </div>
  );
}
