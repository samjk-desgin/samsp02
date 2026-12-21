import { useEffect, useState } from 'react';
import { Footer } from './components/layout/Footer';
import { Header } from './components/layout/Header';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import { AboutPage } from './pages/AboutPage';
import { CalculatorPage } from './pages/CalculatorPage';
import { EligibilityPage } from './pages/EligibilityPage';
import { GuidePage } from './pages/GuidePage';
import { HomePage } from './pages/HomePage';
import { KaviqBrandPage } from './pages/KaviqBrandPage';
import { PlannerPage } from './pages/PlannerPage';
import { AccountPage } from './pages/AccountPage';
import { ContactPage } from './pages/ContactPage';
import { AdminPage } from './pages/AdminPage';
import { AccountManagementPanel } from './components/account/AccountManagementPanel';
import { AuthenticationGate } from './components/account/AuthenticationGate';
import { MembershipType, PageId } from './types/socialSecurity';

const VALID_PAGES: PageId[] = [
  'home',
  'calculator',
  'eligibility',
  'planner',
  'guide',
  'about',
  'account',
  'contact',
  'admin',
];

function getNormalizedHash(): string {
  return window.location.hash
    .replace(/^#/, '')
    .replace(/\/+$/, '')
    .split('?')[0]
    .trim()
    .toLowerCase();
}

function hasPendingPasswordRecovery(): boolean {
  try {
    return window.localStorage.getItem('sociva_password_recovery_pending') === '1';
  } catch {
    return false;
  }
}

function hasPendingGoogleAuth(): boolean {
  try {
    return window.localStorage.getItem('sociva_google_auth_pending') === '1';
  } catch {
    return false;
  }
}

function isPasswordRecoveryRedirect(): boolean {
  const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ''));
  const searchParams = new URLSearchParams(window.location.search);
  return hasPendingPasswordRecovery()
    || searchParams.get('sociva_recovery') === '1'
    || hashParams.get('type') === 'recovery'
    || searchParams.get('type') === 'recovery';
}

function isKaviqBrandRoute(): boolean {
  const hash = getNormalizedHash();
  const path = window.location.pathname.replace(/\/+$/, '').toLowerCase();
  return hash === 'kaviq' || path === '/kaviq';
}

function getInitialPage(): PageId {
  if (isPasswordRecoveryRedirect() || hasPendingGoogleAuth()) return 'account';
  const hash = getNormalizedHash() as PageId;
  return VALID_PAGES.includes(hash) ? hash : 'home';
}

function AppShell() {
  const { t } = useLanguage();
  const [currentPage, setCurrentPage] = useState<PageId>(getInitialPage);
  const [accountTab, setAccountTab] = useState<'profile' | 'settings'>('profile');
  const [showKaviqBrand, setShowKaviqBrand] = useState<boolean>(isKaviqBrandRoute);
  const [calcPresetMembership, setCalcPresetMembership] = useState<MembershipType>(
    MembershipType.MANDATORY_EMPLOYEE
  );
  const [calcPresetWage, setCalcPresetWage] = useState<string>('1000');

  useEffect(() => {
    const syncRoute = () => {
      if (isKaviqBrandRoute()) {
        setShowKaviqBrand(true);
        return;
      }
      setShowKaviqBrand(false);
      if (isPasswordRecoveryRedirect() || hasPendingGoogleAuth()) {
        setCurrentPage('account');
        return;
      }
      const hash = getNormalizedHash() as PageId;
      if (VALID_PAGES.includes(hash)) {
        setCurrentPage(hash);
      }
    };
    window.addEventListener('hashchange', syncRoute);
    window.addEventListener('popstate', syncRoute);
    return () => {
      window.removeEventListener('hashchange', syncRoute);
      window.removeEventListener('popstate', syncRoute);
    };
  }, []);

  const handleNavigate = (page: PageId) => {
    setShowKaviqBrand(false);
    setCurrentPage(page);
    if (window.location.pathname !== '/') {
      window.history.replaceState(null, '', `/#${page}`);
    } else if (window.location.hash !== `#${page}`) {
      window.location.hash = page;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigateAccountTab = (tab: 'profile' | 'settings') => {
    setAccountTab(tab);
    handleNavigate('account');
  };

  const handleOpenCalculatorWith = (
    membership: MembershipType,
    wageInput: string
  ) => {
    setCalcPresetMembership(membership);
    setCalcPresetWage(wageInput);
    handleNavigate('calculator');
  };

  const handleOpenKaviqBrand = () => {
    setShowKaviqBrand(true);
    if (window.location.hash !== '#kaviq') {
      window.location.hash = 'kaviq';
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (showKaviqBrand) {
    return (
      <KaviqBrandPage onBackToSociva={() => handleNavigate('home')} />
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F4F7FA] text-[#172B3A]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:start-2 focus:z-50 focus:rounded-md focus:bg-[#10243A] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        {t.meta.skipToContent}
      </a>

      <Header
        currentPage={currentPage}
        onNavigate={handleNavigate}
        onNavigateAccountTab={handleNavigateAccountTab}
        onOpenKaviqBrand={handleOpenKaviqBrand}
      />

      <main
        id="main-content"
        className="mx-auto w-full max-w-[1200px] flex-1 px-4 py-8 sm:px-6 sm:py-10 lg:px-8"
      >
        {currentPage === 'home' && (
          <HomePage
            onNavigate={handleNavigate}
            onOpenCalculatorWith={handleOpenCalculatorWith}
          />
        )}
        {currentPage === 'calculator' && (
          <CalculatorPage
            onNavigate={handleNavigate}
            initialMembership={calcPresetMembership}
            initialWage={calcPresetWage}
          />
        )}
        {currentPage === 'eligibility' && (
          <EligibilityPage onNavigate={handleNavigate} />
        )}
        {currentPage === 'planner' && <PlannerPage />}
        {currentPage === 'guide' && (
          <GuidePage
            onNavigate={handleNavigate}
            onOpenCalculatorWith={handleOpenCalculatorWith}
          />
        )}
        {currentPage === 'about' && <AboutPage />}
        {currentPage === 'contact' && <ContactPage />}
        {currentPage === 'admin' && <AdminPage />}
        {currentPage === 'account' && (
          <>
          <AccountManagementPanel initialTab={accountTab} />
          <AccountPage
            onNavigate={handleNavigate}
            onOpenCalculatorWith={handleOpenCalculatorWith}
          />
          </>
        )}
      </main>

      <Footer
        onNavigate={handleNavigate}
        onOpenKaviqBrand={handleOpenKaviqBrand}
      />
    </div>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <AuthenticationGate>
        <AppShell />
      </AuthenticationGate>
    </LanguageProvider>
  );
}
