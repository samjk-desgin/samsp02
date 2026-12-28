import { ExternalLink } from 'lucide-react';
import { DisclaimerBanner } from '../components/common/DisclaimerBanner';
import { useLanguage } from '../context/LanguageContext';

export function AboutPage() {
  const { t } = useLanguage();

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <p className="text-xs font-bold tracking-[0.08em] text-[#176B87]">{t.about.kicker}</p>
        <h1 className="headline-balance text-3xl font-extrabold tracking-tight text-[#10243A] sm:text-4xl">
          {t.about.title}
        </h1>
        <p className="max-w-3xl text-sm leading-relaxed text-[#4B6073]">
          {t.about.subtitle}
        </p>
      </div>

      {/* Independence & Privacy Split */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="rounded-2xl border border-[#DCE4EC] bg-white shadow-[0_5px_22px_rgba(16,36,58,0.045)] p-6 space-y-4 lg:col-span-6">
          <h2 className="text-lg font-bold text-[#10243A]">
            {t.about.missionTitle}
          </h2>
          <div className="space-y-3 text-sm leading-relaxed text-[#3B4F62]">
            {t.about.missionParagraphs.map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-[#DCE4EC] bg-white shadow-[0_5px_22px_rgba(16,36,58,0.045)] p-6 space-y-4 lg:col-span-6">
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
                <span className="leading-relaxed dark:text-[#F1F6FA]">{item}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Scope & Pending Verification Split */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="rounded-2xl border border-[#DCE4EC] bg-white shadow-[0_5px_22px_rgba(16,36,58,0.045)] p-6 space-y-4 lg:col-span-6">
          <h2 className="text-lg font-bold text-[#10243A]">
            {t.about.scopeTitle}
          </h2>
          <ul className="space-y-2.5 text-sm text-[#172B3A]">
            {t.about.scopeItems.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <span
                  aria-hidden="true"
                  className="mt-2 h-1.5 w-1.5 shrink-0 bg-[#176B87]"
                />
                <span className="leading-relaxed">{item}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-lg border border-[#EFE2BE] bg-[#FFFDF7] p-6 space-y-4 lg:col-span-6 dark:border-[#7893A8] dark:bg-[#20384C]">
          <h2 className="text-lg font-bold text-[#9A6700] dark:text-[#F5E6BE]">
            {t.about.pendingVerificationSummaryTitle}
          </h2>
          <ul className="space-y-2.5 text-sm text-[#4A3610] dark:text-[#F1F6FA]">
            {t.about.pendingVerificationItems.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <span
                  aria-hidden="true"
                  className="mt-2 h-1.5 w-1.5 shrink-0 bg-[#9A6700] dark:bg-[#F2D18A]"
                />
                <span className="leading-relaxed">{item}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Official Sources */}
      <section className="rounded-2xl border border-[#DCE4EC] bg-white shadow-[0_5px_22px_rgba(16,36,58,0.045)] p-6 space-y-3">
        <h2 className="text-lg font-bold text-[#10243A]">
          {t.about.officialSourcesTitle}
        </h2>
        <p className="max-w-3xl text-sm leading-relaxed text-[#3B4F62]">
          {t.about.officialSourcesBody}
        </p>
        <div className="pt-1">
          <a
            href="https://www.ssc.gov.jo"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[40px] items-center gap-2 text-sm font-semibold text-[#176B87] underline-offset-4 hover:text-[#10243A] hover:underline"
          >
            <span>{t.about.officialSourcesLinkLabel}</span>
            <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
          </a>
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
