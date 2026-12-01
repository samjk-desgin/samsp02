import { ArrowLeft, ArrowRight, Globe, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { PageId } from '../../types/socialSecurity';
import { KaviqMonogramSvg } from '../brand/KaviqBrandMarks';

interface HeaderProps {
  currentPage: PageId;
  onNavigate: (page: PageId) => void;
  onOpenKaviqBrand?: () => void;
}

const NAV_ITEMS: PageId[] = [
  'home',
  'calculator',
  'eligibility',
  'planner',
  'guide',
  'about',
];

export function Header({
  currentPage,
  onNavigate,
  onOpenKaviqBrand,
}: HeaderProps) {
  const { t, dir, toggleLanguage, language } = useLanguage();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const DirectionalArrow = dir === 'rtl' ? ArrowLeft : ArrowRight;

  const handleSelectPage = (page: PageId) => {
    onNavigate(page);
    setMobileMenuOpen(false);
  };

  const handleOpenKaviq = () => {
    setMobileMenuOpen(false);
    if (onOpenKaviqBrand) {
      onOpenKaviqBrand();
    } else {
      window.location.hash = 'kaviq';
    }
  };

  return (
    <header className="sticky top-0 z-40 shadow-[0_1px_0_rgba(11,25,44,0.06)]">
      {/* Tier 1: Parent Brand Bar — KAVIQ */}
      <div className="border-b border-white/10 bg-[#0B192C] text-[#F4F6F9]">
        <div className="mx-auto flex min-h-[38px] max-w-[1200px] items-center justify-between gap-4 px-4 py-1.5 sm:px-6 lg:px-8">
          <a
            href="#kaviq"
            onClick={(e) => {
              e.preventDefault();
              handleOpenKaviq();
            }}
            className="group inline-flex min-w-0 items-center gap-2.5 text-start focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8CCDF5]"
          >
            <KaviqMonogramSvg
              variant="dark-duo"
              className="h-5 w-5 shrink-0 transition-transform duration-150 group-hover:scale-105"
              title="KAVIQ"
            />
            <span className="text-sm font-bold tracking-tight text-white whitespace-nowrap sm:text-base">
              {t.meta.parentBrandName}
            </span>
            <span
              aria-hidden="true"
              className="hidden text-[#8CCDF5]/50 md:inline"
            >
              ·
            </span>
            <span className="hidden text-xs font-medium text-[#8CCDF5] whitespace-nowrap md:inline">
              {t.meta.parentDescriptor}
            </span>
          </a>

          <div className="flex shrink-0 items-center gap-3">
            <span
              dir="ltr"
              className="hidden text-xs font-medium text-[#F4F6F9]/85 whitespace-nowrap sm:inline"
            >
              {t.meta.parentTagline}
            </span>
            <span
              aria-hidden="true"
              className="hidden text-white/20 sm:inline"
            >
              |
            </span>
            <a
              href="#kaviq"
              onClick={(e) => {
                e.preventDefault();
                handleOpenKaviq();
              }}
              className="inline-flex min-h-[28px] items-center gap-1 text-xs font-semibold text-[#8CCDF5] whitespace-nowrap transition-colors duration-150 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8CCDF5]"
            >
              <span>{t.meta.kaviqIdentityLink}</span>
              <DirectionalArrow className="h-3 w-3 shrink-0" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>

      {/* Tier 2: Product Header — SOCIALYTICS (Secondary Hierarchy) + Navigation */}
      <div className="border-b border-[#DCE4EC] bg-[#F4F6F9]/95 backdrop-blur-sm">
        <div className="mx-auto flex min-h-[58px] max-w-[1200px] items-center justify-between gap-4 px-4 py-2 sm:px-6 lg:gap-6 lg:px-8">
          {/* Zone 1: Secondary Product Lockup */}
          <button
            type="button"
            onClick={() => handleSelectPage('home')}
            className="flex min-w-0 cursor-pointer items-center gap-2.5 text-start focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#168BC5]"
          >
            <span
              aria-hidden="true"
              className="flex h-8 w-8 shrink-0 items-end justify-center gap-[2.5px] rounded-md bg-[#0B192C] p-1.5"
            >
              <span className="h-2.5 w-1 rounded-[1px] bg-[#8CCDF5]" />
              <span className="h-3.5 w-1 rounded-[1px] bg-white" />
              <span className="h-[18px] w-1 rounded-[1px] bg-[#168BC5]" />
            </span>

            <span className="flex min-w-0 flex-col leading-tight">
              <span className="flex items-baseline gap-1.5">
                <span className="text-sm font-bold tracking-tight text-[#0B192C] whitespace-nowrap sm:text-base">
                  {t.meta.brandName}
                </span>
                <span className="hidden text-[11px] font-semibold text-[#168BC5] whitespace-nowrap sm:inline">
                  · {t.meta.productEndorsement}
                </span>
              </span>
              <span className="max-w-[180px] truncate text-[11px] text-[#4B6073] sm:max-w-[260px] lg:max-w-[215px] xl:max-w-none">
                {t.meta.productDescriptor}
              </span>
            </span>
          </button>

          {/* Zone 2: Clean single-line text navigation links */}
          <nav
            aria-label="Primary"
            className="hidden lg:flex items-center gap-4 xl:gap-6 text-sm font-medium"
          >
            {NAV_ITEMS.map((pageId) => {
              const isActive = currentPage === pageId;
              return (
                <button
                  key={pageId}
                  type="button"
                  onClick={() => handleSelectPage(pageId)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative cursor-pointer py-2 whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#168BC5] ${
                    isActive
                      ? 'font-semibold text-[#0B192C]'
                      : 'text-[#4B6073] hover:text-[#0B192C]'
                  }`}
                >
                  {t.nav[pageId]}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-0.5 bg-[#168BC5]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Language Switcher + Mobile Toggle */}
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={toggleLanguage}
              aria-label={
                language === 'ar'
                  ? 'Switch language to English'
                  : 'تبديل اللغة إلى العربية'
              }
              className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-md border border-[#CBD6E2] bg-white px-3.5 py-2 text-xs font-semibold text-[#0B192C] whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-[#168BC5] hover:bg-[#F4F6F9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#168BC5]"
            >
              <Globe className="h-4 w-4 text-[#168BC5]" aria-hidden="true" />
              <span>{t.meta.switchToLanguageLabel}</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? t.common.closeMenu : t.common.openMenu}
              className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-md border border-[#CBD6E2] bg-white text-[#0B192C] transition-colors hover:bg-[#F4F6F9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#168BC5] lg:hidden"
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile"
          className="border-b border-[#DCE4EC] bg-white px-4 py-3 shadow-sm lg:hidden"
        >
          <div className="mb-3 border-b border-[#EEF2F6] pb-3 text-xs">
            <p className="font-semibold text-[#0B192C]">
              {t.meta.parentBrandName} ·{' '}
              <span className="font-normal text-[#168BC5]">
                {t.meta.parentDescriptor}
              </span>
            </p>
            <p className="mt-0.5 text-[11px] text-[#4B6073]">
              {t.meta.brandName} — {t.meta.productEndorsement} ·{' '}
              <span dir="ltr">{t.meta.parentTagline}</span>
            </p>
          </div>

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
                      ? 'bg-[#F4F6F9] font-semibold text-[#0B192C]'
                      : 'text-[#4B6073] hover:bg-[#F4F6F9] hover:text-[#0B192C]'
                  }`}
                >
                  <span>{t.nav[pageId]}</span>
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-4 rounded-sm bg-[#168BC5]"
                    />
                  )}
                </button>
              );
            })}

            <div className="mt-2 border-t border-[#EEF2F6] pt-2">
              <a
                href="#kaviq"
                onClick={(e) => {
                  e.preventDefault();
                  handleOpenKaviq();
                }}
                className="flex min-h-[44px] w-full items-center justify-between rounded-md bg-[#0B192C] px-3 py-2 text-xs font-semibold text-[#8CCDF5] transition-colors hover:text-white"
              >
                <span>KAVIQ — {t.meta.kaviqIdentityLink}</span>
                <DirectionalArrow className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              </a>
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
