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
    <div className="space-y-10 sm:space-y-14">
      {/* Focused Hero: Intro + Interactive Quick Calculator Preview */}
      <section className="relative grid grid-cols-1 items-stretch gap-5 lg:grid-cols-12">
        <div className="relative isolate flex min-h-[390px] flex-col justify-between overflow-hidden rounded-[28px] bg-gradient-to-br from-[#10243A] via-[#123B57] to-[#176B87] p-7 text-white shadow-[0_24px_60px_rgba(16,36,58,0.18)] sm:p-10 lg:col-span-7 lg:p-12">
          <div className="relative z-10 space-y-6">
            <p className="text-xs font-bold tracking-[0.12em] text-[#9DDAF5]">
              {t.meta.brandName} · {t.home.kicker} — {t.meta.productTagline}
            </p>
            <h1 className="headline-balance max-w-2xl text-3xl font-extrabold leading-[1.25] tracking-tight text-white sm:text-4xl lg:text-[3.25rem] lg:leading-[1.18]">
              {t.home.heroTitle}
            </h1>
            <p className="max-w-xl text-base leading-8 text-slate-200 sm:text-lg">
              {language === 'ar' ? 'افهم اشتراكاتك وشروط التقاعد، وقارن خياراتك المستقبلية، وارجع إلى المصادر الرسمية.' : 'Understand your contributions and retirement conditions, compare future options, and consult official sources.'}
            </p>
            <div className="max-w-xl rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-sm leading-6 text-slate-100 backdrop-blur">
              <span className="font-bold">{t.home.independentNoticeTitle}</span>
              <p className="mt-1 text-slate-200">{t.home.independentNotice}</p>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3 pt-4">
            <button
              type="button"
              onClick={handleOpenCalculator}
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-bold text-[#10243A] shadow-lg shadow-black/10 whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#EAF6FC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#176B87]"
            >
              <span>{t.home.primaryCta}</span>
              <DirectionalArrow className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('eligibility')}
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 py-3 text-sm font-semibold text-white backdrop-blur whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-white/50 hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#176B87]"
            >
              <span>{t.home.secondaryCta}</span>
            </button>
          </div>
        </div>

        {/* Interactive Quick Calculator Centerpiece */}
        <div className="flex flex-col justify-between rounded-[28px] border border-[#DCE8F0] bg-white p-6 shadow-[0_18px_48px_rgba(16,36,58,0.07)] sm:p-7 lg:col-span-5">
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
            <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-[#E2EAF1] bg-[#F3F7FA] p-1">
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
            <div className="divide-y divide-[#EEF2F6] rounded-xl border border-[#DCE4EC] bg-[#F7FAFC] px-4 py-1 text-xs">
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
                <span className="font-numeric shrink-0 whitespace-nowrap font-bold text-[#10243A]">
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
                <span className="font-numeric shrink-0 whitespace-nowrap font-bold text-[#10243A]">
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
                <span className="font-numeric shrink-0 whitespace-nowrap text-sm font-bold text-[#20A58A]">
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

            {previewResult?.wageCeilingApplied && (
              <p className="mb-3 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-3 text-xs font-semibold leading-relaxed text-amber-950">
                {language === 'ar' ? 'تم تطبيق سقف الأجر العام لعام 2026 (3,733 د.أ) على أساس الاحتساب في هذه النتيجة.' : 'The 2026 general wage ceiling (JOD 3,733) was applied to this calculation base.'}
              </p>
            )}
            <div
              role="note"
              className="rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-3 text-xs font-semibold leading-relaxed text-amber-950"
            >
              <p className="mb-1 font-bold">
                {language === 'ar' ? 'تنبيه مهم: النسب المعروضة جزئية' : 'Important: These are partial branch rates'}
              </p>
              <p>{t.home.quickCalcScopeNote}</p>
            </div>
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
        className="grid grid-cols-1 divide-y divide-[#DCE4EC] rounded-2xl border border-[#DCE4EC] bg-white shadow-sm sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x lg:rtl:divide-x-reverse"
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
              className="flex flex-col justify-between rounded-2xl border border-[#DCE4EC] bg-white p-6 shadow-[0_4px_18px_rgba(16,36,58,0.035)] transition-all duration-200 hover:-translate-y-1 hover:border-[#9CC8DC] hover:shadow-[0_16px_34px_rgba(16,36,58,0.08)]"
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
      <section className="rounded-[24px] border border-[#DCE4EC] bg-white p-6 shadow-sm sm:p-8">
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
