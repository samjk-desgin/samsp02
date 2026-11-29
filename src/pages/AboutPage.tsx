import { ExternalLink } from 'lucide-react';
import { DisclaimerBanner } from '../components/common/DisclaimerBanner';
import {
  ACTIVE_CONTRIBUTION_RULES,
  FUTURE_INTEGRATION_METADATA,
} from '../config/socialSecurityRules';
import { useLanguage } from '../context/LanguageContext';

export function AboutPage() {
  const { t, language, pickText, formatPercent } = useLanguage();

  return (
    <div className="space-y-10">
      <div className="space-y-2">
        <p className="text-xs font-semibold text-[#176B87]">{t.about.kicker}</p>
        <h1 className="headline-balance text-2xl font-bold text-[#10243A] sm:text-3xl">
          {t.about.title}
        </h1>
        <p className="max-w-3xl text-sm leading-relaxed text-[#4B6073]">
          {t.about.subtitle}
        </p>
      </div>

      {/* Mission & Privacy Split */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="rounded-lg border border-[#DCE4EC] bg-white p-6 space-y-4 lg:col-span-6">
          <h2 className="text-lg font-bold text-[#10243A]">
            {t.about.missionTitle}
          </h2>
          <div className="space-y-3 text-sm leading-relaxed text-[#3B4F62]">
            {t.about.missionParagraphs.map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}
          </div>
        </section>

        <section className="rounded-lg border border-[#DCE4EC] bg-white p-6 space-y-4 lg:col-span-6">
          <h2 className="text-lg font-bold text-[#10243A]">
            {t.about.privacyTitle}
          </h2>
          <ul className="space-y-2.5 text-sm text-[#172B3A]">
            {t.about.privacyItems.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <span
                  aria-hidden="true"
                  className="mt-2 h-1.5 w-1.5 shrink-0 bg-[#20A58A]"
                />
                <span className="leading-relaxed">{item}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Future Backend Integration Readiness */}
      <section className="space-y-4">
        <div className="space-y-1">
          <h2 className="text-lg font-bold text-[#10243A]">
            {t.about.architectureTitle}
          </h2>
          <p className="max-w-3xl text-sm leading-relaxed text-[#4B6073]">
            {t.about.architectureSubtitle}
          </p>
        </div>

        <DisclaimerBanner
          title={t.common.disclaimerTitle}
          body={t.about.architectureDisclaimer}
          tone="info"
        />

        <div className="overflow-hidden rounded-lg border border-[#DCE4EC] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-start text-sm">
              <thead>
                <tr className="border-b border-[#DCE4EC] bg-[#F4F7FA] text-xs font-semibold text-[#4B6073]">
                  <th className="px-5 py-3 text-start">
                    {language === 'ar' ? 'الطبقة المعمارية' : 'Architecture Layer'}
                  </th>
                  <th className="px-4 py-3 text-start">
                    {language === 'ar' ? 'التقنية المستهدفة' : 'Technology'}
                  </th>
                  <th className="px-4 py-3 text-start">
                    {language === 'ar' ? 'الدور الوظيفي' : 'Purpose'}
                  </th>
                  <th className="px-5 py-3 text-start">
                    {language === 'ar' ? 'الحالة الحالية' : 'Current Status'}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF2F6]">
                {t.about.architectureLayers.map((row) => (
                  <tr key={row.layer}>
                    <td className="px-5 py-3.5 font-semibold text-[#10243A]">
                      {row.layer}
                    </td>
                    <td className="font-numeric px-4 py-3.5 text-xs text-[#176B87]">
                      {row.technology}
                    </td>
                    <td className="px-4 py-3.5 text-[#3B4F62]">{row.purpose}</td>
                    <td className="px-5 py-3.5 text-xs font-medium text-[#4B6073]">
                      {row.status}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Active Ruleset Audit */}
      <section className="rounded-lg border border-[#DCE4EC] bg-white p-6 space-y-4">
        <div className="space-y-1">
          <h2 className="text-lg font-bold text-[#10243A]">
            {t.about.rulesAuditTitle}
          </h2>
          <p className="text-sm text-[#4B6073]">{t.about.rulesAuditSubtitle}</p>
        </div>

        <dl className="divide-y divide-[#EEF2F6] text-xs sm:text-sm">
          <div className="grid grid-cols-1 gap-1 py-2.5 sm:grid-cols-3">
            <dt className="font-medium text-[#5A6F82]">
              {t.calculator.ruleInspectorFields.ruleId}
            </dt>
            <dd className="font-numeric font-semibold text-[#10243A] sm:col-span-2">
              {ACTIVE_CONTRIBUTION_RULES.ruleId} ({ACTIVE_CONTRIBUTION_RULES.versionLabel})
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
              {language === 'ar'
                ? 'نسب فرع الشيخوخة والعجز والوفاة المعزولة'
                : 'Isolated Old-Age, Disability & Death (OADD) Branch Rates'}
            </dt>
            <dd className="font-numeric text-[#172B3A] sm:col-span-2">
              {language === 'ar' ? 'الموظف' : 'Employee'}{' '}
              {formatPercent(
                ACTIVE_CONTRIBUTION_RULES.mandatoryEmployeeOldAgeDisabilityDeathRate
              )}{' '}
              · {language === 'ar' ? 'صاحب العمل' : 'Employer'}{' '}
              {formatPercent(
                ACTIVE_CONTRIBUTION_RULES.mandatoryEmployerOldAgeDisabilityDeathRate
              )}{' '}
              · {language === 'ar' ? 'الاختياري' : 'Voluntary'}{' '}
              {formatPercent(
                ACTIVE_CONTRIBUTION_RULES.voluntarySubscriberOldAgeDisabilityDeathRate
              )}
            </dd>
          </div>
          <div className="grid grid-cols-1 gap-1 py-2.5 sm:grid-cols-3">
            <dt className="font-medium text-[#5A6F82]">
              {language === 'ar'
                ? 'حالة الاتصال بالخادم الخلفي الحي'
                : 'Live Backend Connected'}
            </dt>
            <dd className="text-[#172B3A] sm:col-span-2">
              {FUTURE_INTEGRATION_METADATA.liveConnectionActive
                ? language === 'ar'
                  ? 'متصل'
                  : 'Connected'
                : language === 'ar'
                ? 'غير متصل (نموذج واجهة أمامية محلي)'
                : 'Not connected (client-side MVP)'}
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
      </section>
    </div>
  );
}
