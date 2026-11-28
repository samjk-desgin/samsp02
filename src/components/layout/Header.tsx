import { Globe, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { PageId } from '../../types/socialSecurity';

interface HeaderProps {
  currentPage: PageId;
  onNavigate: (page: PageId) => void;
}

const NAV_ITEMS: PageId[] = [
  'home',
  'calculator',
  'eligibility',
  'planner',
  'guide',
  'about',
];

export function Header({ currentPage, onNavigate }: HeaderProps) {
  const { t, toggleLanguage, language } = useLanguage();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSelectPage = (page: PageId) => {
    onNavigate(page);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#DCE4EC] bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleSelectPage('home')}
          className="cursor-pointer text-xl font-bold tracking-tight text-[#10243A] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#176B87]"
        >
          {t.meta.brandName}
        </button>

        {/* Zone 2: Clean single-line text navigation links */}
        <nav
          aria-label="Primary"
          className="hidden lg:flex items-center gap-6 text-sm font-medium"
        >
          {NAV_ITEMS.map((pageId) => {
            const isActive = currentPage === pageId;
            return (
              <button
                key={pageId}
                type="button"
                onClick={() => handleSelectPage(pageId)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative cursor-pointer py-2 whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#176B87] ${
                  isActive
                    ? 'font-semibold text-[#10243A]'
                    : 'text-[#4B6073] hover:text-[#10243A]'
                }`}
              >
                {t.nav[pageId]}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-0.5 bg-[#20A58A]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary header action (Language Switcher) + Mobile toggle */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={toggleLanguage}
            aria-label={
              language === 'ar'
                ? 'Switch language to English'
                : 'تبديل اللغة إلى العربية'
            }
            className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-md border border-[#CBD6E2] bg-[#F4F7FA] px-4 py-2 text-xs font-semibold text-[#10243A] whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-[#176B87] hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#176B87]"
          >
            <Globe className="h-4 w-4 text-[#176B87]" aria-hidden="true" />
            <span>{t.meta.switchToLanguageLabel}</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? t.common.closeMenu : t.common.openMenu}
            className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-md border border-[#CBD6E2] bg-white text-[#10243A] transition-colors hover:bg-[#F4F7FA] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#176B87] lg:hidden"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile"
          className="border-t border-[#DCE4EC] bg-white px-4 py-3 lg:hidden"
        >
          <div className="flex flex-col gap-1">
            {NAV_ITEMS.map((pageId) => {
              const isActive = currentPage === pageId;
              return (
                <button
                  key={pageId}
                  type="button"
                  onClick={() => handleSelectPage(pageId)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex min-h-[44px] w-full cursor-pointer items-center justify-between rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#F4F7FA] font-semibold text-[#10243A]'
                      : 'text-[#4B6073] hover:bg-[#F4F7FA] hover:text-[#10243A]'
                  }`}
                >
                  <span>{t.nav[pageId]}</span>
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-4 rounded-sm bg-[#20A58A]"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}
