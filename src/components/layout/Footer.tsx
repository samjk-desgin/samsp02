import { ExternalLink } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { PageId } from '../../types/socialSecurity';

interface FooterProps {
  onNavigate: (page: PageId) => void;
  onOpenKaviqBrand?: () => void;
}

const FOOTER_PAGES: PageId[] = [
  'home',
  'calculator',
  'eligibility',
  'planner',
  'guide',
  'about',
];

export function Footer({ onNavigate, onOpenKaviqBrand }: FooterProps) {
  const { t } = useLanguage();

  return (
    <footer className="mt-16 border-t border-[#DCE4EC] bg-[#10243A] text-white">
      <div className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-5 space-y-3">
            <div className="flex flex-wrap items-baseline gap-2">
              <span className="text-xl font-bold tracking-tight text-white">
                {t.meta.brandName}
              </span>
              <span className="text-xs font-semibold text-[#8CCDF5]">
                · {t.meta.productEndorsement}
              </span>
            </div>
            <p className="text-xs font-medium text-[#8CCDF5]/90">
              {t.meta.parentBrandName} · {t.meta.parentDescriptor} ·{' '}
              <span dir="ltr">{t.meta.parentTagline}</span>
            </p>
            <p className="text-xs font-medium text-white/90">
              {t.meta.productTagline}
            </p>
            <p className="max-w-md text-sm leading-relaxed text-[#CBD6E2]">
              {t.footer.description}
            </p>
            <p className="text-xs leading-relaxed text-[#9BB0C4]">
              {t.footer.disclaimerNote}
            </p>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h2 className="text-sm font-semibold text-white">
              {t.footer.navigationTitle}
            </h2>
            <ul className="space-y-2 text-sm text-[#CBD6E2]">
              {FOOTER_PAGES.map((pageId) => (
                <li key={pageId}>
                  <button
                    type="button"
                    onClick={() => {
                      onNavigate(pageId);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="cursor-pointer transition-colors hover:text-[#20A58A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#20A58A]"
                  >
                    {t.nav[pageId]}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-4 space-y-3">
            <h2 className="text-sm font-semibold text-white">
              {t.footer.referencesTitle}
            </h2>
            <div className="space-y-3 text-sm text-[#CBD6E2]">
              <a
                href="https://www.ssc.gov.jo"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-[#20A58A] underline-offset-4 hover:underline"
              >
                <span>{t.footer.officialPortalLink}</span>
                <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              </a>
              {onOpenKaviqBrand && (
                <div className="pt-1">
                  <a
                    href="#kaviq"
                    onClick={(e) => {
                      e.preventDefault();
                      onOpenKaviqBrand();
                    }}
                    className="inline-flex items-center gap-2 font-semibold text-[#8CCDF5] underline-offset-4 transition-colors hover:text-white hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8CCDF5]"
                  >
                    <span>KAVIQ — Brand Identity &amp; Guidelines</span>
                  </a>
                </div>
              )}
              <p className="text-xs leading-relaxed text-[#9BB0C4]">
                {t.common.privacyShortNotice}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-10 border-t border-white/10 pt-6 text-xs text-[#9BB0C4]">
          <span>{t.footer.copyright}</span>
        </div>
      </div>
    </footer>
  );
}
