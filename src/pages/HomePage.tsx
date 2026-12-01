import { ArrowLeft, ArrowRight, Building2 } from 'lucide-react';
import { useState } from 'react';
import { DisclaimerBanner } from '../components/common/DisclaimerBanner';
import { useLanguage } from '../context/LanguageContext';
import { PageId } from '../types/socialSecurity';

interface HomePageProps {
  onNavigate: (page: PageId) => void;
}

const HERO_IMAGE_SRC = '/src/assets/images/amman_institutional_hero_1795885110134.jpg';

export function HomePage({ onNavigate }: HomePageProps) {
  const { t, dir } = useLanguage();
  const [imageError, setImageError] = useState(false);

  const DirectionalArrow = dir === 'rtl' ? ArrowLeft : ArrowRight;

  return (
    <div className="space-y-14">
      {/* Institutional Hero Split */}
      <section className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
        <div className="flex flex-col justify-between rounded-lg border border-[#DCE4EC] bg-white p-6 sm:p-8 lg:col-span-7 lg:p-10">
          <div className="space-y-5">
            <p className="text-xs font-semibold tracking-wide text-[#176B87]">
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
              onClick={() => onNavigate('calculator')}
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-md bg-[#10243A] px-6 py-2.5 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#176B87] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#176B87]"
            >
              <span>{t.home.primaryCta}</span>
              <DirectionalArrow className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('guide')}
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-md border border-[#CBD6E2] bg-[#F4F7FA] px-5 py-2.5 text-sm font-semibold text-[#10243A] whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-[#176B87] hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#176B87]"
            >
              <span>{t.home.secondaryCta}</span>
            </button>
          </div>
        </div>

        <div className="flex flex-col overflow-hidden rounded-lg border border-[#DCE4EC] bg-white lg:col-span-5">
          <div className="relative flex-1 min-h-[240px] bg-[#E8EFF5]">
            {!imageError ? (
              <img
                src={HERO_IMAGE_SRC}
                alt={t.home.heroImageAlt}
                referrerPolicy="no-referrer"
                onError={() => setImageError(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full min-h-[240px] flex-col items-center justify-center gap-3 bg-[#10243A] p-8 text-center text-white">
                <Building2 className="h-10 w-10 text-[#20A58A]" aria-hidden="true" />
                <p className="text-sm font-semibold">{t.meta.brandName}</p>
              </div>
            )}
          </div>
          <div className="border-t border-[#DCE4EC] bg-white px-5 py-3.5 text-xs leading-relaxed text-[#4B6073]">
            {t.home.heroCaption}
          </div>
        </div>
      </section>

      {/* Full-Width 4-Column Institutional Scope Strip */}
      <section
        aria-label="Platform Scope"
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

      {/* Core Services Grid */}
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

              <div className="mt-6 pt-4 border-t border-[#EEF2F6]">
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

      {/* Epistemic & Privacy Principles */}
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
