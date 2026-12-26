import { useCallback, useEffect, useState } from 'react';
import { Footer } from './components/layout/Footer';
import { Header } from './components/layout/Header';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import { ThemeProvider } from './context/ThemeContext';
import { AboutPage } from './pages/AboutPage';
import { CalculatorPage } from './pages/CalculatorPage';
import { EligibilityPage } from './pages/EligibilityPage';
import { GuidePage } from './pages/GuidePage';
import { HomePage } from './pages/HomePage';
import { PlannerPage } from './pages/PlannerPage';
import { AccountPage } from './pages/AccountPage';
import { ContactPage } from './pages/ContactPage';
import { AdminPage } from './pages/AdminPage';
import { AccountManagementPanel } from './components/account/AccountManagementPanel';
import { AuthenticationGate, useAuthenticationGate } from './components/account/AuthenticationGate';
import { MembershipType, PageId } from './types/socialSecurity';

const VALID_PAGES: PageId[] = [
  'home', 'calculator', 'eligibility', 'planner', 'guide', 'about',
  'account', 'profile', 'account-settings', 'contact', 'admin',
];
const AUTH_REQUIRED_PAGES = new Set<PageId>([
  // All interactive personal services, including the calculator, require an account.
  'calculator', 'eligibility', 'planner', 'account', 'profile', 'account-settings', 'admin',
]);
const AUTH_RETURN_PAGE_KEY = 'sociva_auth_return_to';

function getNormalizedHash(): string {
  return window.location.hash.replace(/^#/, '').replace(/\/+$/, '').split('?')[0].trim().toLowerCase();
}

function getStoredReturnPage(): PageId | null {
  try {
    const value = window.localStorage.getItem(AUTH_RETURN_PAGE_KEY) as PageId | null;
    return value && VALID_PAGES.includes(value) ? value : null;
  } catch {
    return null;
  }
}

function getInitialPage(): PageId {
  const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ''));
  const searchParams = new URLSearchParams(window.location.search);
  const isRecovery = searchParams.get('sociva_recovery') === '1'
    || hashParams.get('type') === 'recovery'
    || searchParams.get('type') === 'recovery';
  if (isRecovery) return 'account';
  return getStoredReturnPage() || (VALID_PAGES.includes(getNormalizedHash() as PageId)
    ? getNormalizedHash() as PageId : 'home');
}

function AppShell() {
  const { t } = useLanguage();
  const { session, ready: authReady, authDialogOpen, requestAuthentication, closeAuthentication } = useAuthenticationGate();
  const [currentPage, setCurrentPage] = useState<PageId>('home');
  const [pendingPage, setPendingPage] = useState<PageId | null>(null);
  const [calcPresetMembership, setCalcPresetMembership] = useState<MembershipType>(MembershipType.MANDATORY_EMPLOYEE);
  const [calcPresetWage, setCalcPresetWage] = useState<string>('1000');

  const commitNavigation = useCallback((page: PageId) => {
    setCurrentPage(page);
    if (window.location.pathname !== '/') {
      window.history.replaceState(null, '', `/#${page}`);
    } else if (window.location.hash !== `#${page}`) {
      window.location.hash = page;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleNavigate = useCallback((page: PageId) => {
    if (AUTH_REQUIRED_PAGES.has(page) && !authReady) {
      setPendingPage(page);
      try { window.localStorage.setItem(AUTH_RETURN_PAGE_KEY, page); } catch { /* Storage may be unavailable. */ }
      return;
    }
    if (AUTH_REQUIRED_PAGES.has(page) && !session) {
      setPendingPage(page);
      try { window.localStorage.setItem(AUTH_RETURN_PAGE_KEY, page); } catch { /* Session flow still works in memory. */ }
      requestAuthentication();
      return;
    }
    setPendingPage(null);
    try { window.localStorage.removeItem(AUTH_RETURN_PAGE_KEY); } catch { /* Ignore unavailable storage. */ }
    commitNavigation(page);
  }, [authReady, commitNavigation, requestAuthentication, session]);

  useEffect(() => {
    if (!authReady) return;
    const requestedPage = getInitialPage();
    // A signed-in visitor landing on the root page should see their account dashboard first.
    // Explicit routes and post-auth return destinations keep their requested destination.
    const requested = session && requestedPage === 'home' ? 'account' : requestedPage;
    if (AUTH_REQUIRED_PAGES.has(requested) && !session) {
      setCurrentPage('home');
      setPendingPage(requested);
      requestAuthentication();
      return;
    }
    setPendingPage(null);
    try { window.localStorage.removeItem(AUTH_RETURN_PAGE_KEY); } catch { /* Ignore unavailable storage. */ }
    commitNavigation(requested);
    if (session) {
      try { window.localStorage.removeItem('sociva_google_auth_pending'); } catch { /* Ignore unavailable storage. */ }
    }
  // Run once when the auth session is first resolved; subsequent sign-ins are handled below.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authReady]);

  useEffect(() => {
    if (!authDialogOpen && !session && pendingPage) {
      setPendingPage(null);
      try { window.localStorage.removeItem(AUTH_RETURN_PAGE_KEY); } catch { /* Ignore unavailable storage. */ }
    }
  }, [authDialogOpen, session, pendingPage]);

  useEffect(() => {
    if (!session || !pendingPage) return;
    const destination = pendingPage;
    setPendingPage(null);
    try {
      window.localStorage.removeItem(AUTH_RETURN_PAGE_KEY);
      window.localStorage.removeItem('sociva_google_auth_pending');
    } catch { /* Ignore unavailable storage. */ }
    closeAuthentication();
    commitNavigation(destination);
  }, [session, pendingPage, closeAuthentication, commitNavigation]);

  useEffect(() => {
    const syncRoute = () => {
      const hash = getNormalizedHash() as PageId;
      if (VALID_PAGES.includes(hash)) handleNavigate(hash);
    };
    window.addEventListener('hashchange', syncRoute);
    window.addEventListener('popstate', syncRoute);
    return () => {
      window.removeEventListener('hashchange', syncRoute);
      window.removeEventListener('popstate', syncRoute);
    };
  }, [handleNavigate]);

  const handleOpenCalculatorWith = (membership: MembershipType, wageInput: string) => {
    setCalcPresetMembership(membership);
    setCalcPresetWage(wageInput);
    handleNavigate('calculator');
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F4F7FA] text-[#172B3A]">
      <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:start-2 focus:z-50 focus:rounded-md focus:bg-[#10243A] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white">
        {t.meta.skipToContent}
      </a>
      <Header currentPage={currentPage} onNavigate={handleNavigate} />
      <main id="main-content" className="mx-auto w-full max-w-[1200px] flex-1 px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        {currentPage === 'home' && <HomePage onNavigate={handleNavigate} onOpenCalculatorWith={handleOpenCalculatorWith} />}
        {currentPage === 'calculator' && <CalculatorPage onNavigate={handleNavigate} initialMembership={calcPresetMembership} initialWage={calcPresetWage} />}
        {currentPage === 'eligibility' && <EligibilityPage onNavigate={handleNavigate} />}
        {currentPage === 'planner' && <PlannerPage />}
        {currentPage === 'guide' && <GuidePage onNavigate={handleNavigate} onOpenCalculatorWith={handleOpenCalculatorWith} />}
        {currentPage === 'about' && <AboutPage />}
        {currentPage === 'contact' && <ContactPage />}
        {currentPage === 'admin' && <AdminPage />}
        {currentPage === 'account' && <AccountPage onNavigate={handleNavigate} onOpenCalculatorWith={handleOpenCalculatorWith} />}
        {currentPage === 'profile' && <AccountManagementPanel initialTab="profile" standalone onNavigate={handleNavigate} />}
        {currentPage === 'account-settings' && <AccountManagementPanel initialTab="settings" standalone onNavigate={handleNavigate} />}
      </main>
      <Footer onNavigate={handleNavigate} />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <AuthenticationGate>
          <AppShell />
        </AuthenticationGate>
      </LanguageProvider>
    </ThemeProvider>
  );
}
