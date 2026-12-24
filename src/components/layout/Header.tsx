import { ArrowLeft, ArrowRight, ChevronDown, Globe, LogOut, Menu, Moon, Settings, ShieldCheck, Sun, UserRound, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { initializeSupabase } from '../../lib/supabase';
import { useLanguage } from '../../context/LanguageContext';
import { useTheme } from '../../context/ThemeContext';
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
  'account',
];

export function Header({
  currentPage,
  onNavigate,
}: HeaderProps) {
  const { t, dir, toggleLanguage, language } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const [profileName, setProfileName] = useState('');
  const [profileRole, setProfileRole] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState('');
  const [signOutBusy, setSignOutBusy] = useState(false);
  const [signOutError, setSignOutError] = useState('');

  useEffect(() => {
    let active = true;
    let unsubscribe: (() => void) | undefined;

    initializeSupabase().then(async (client) => {
      if (!active || !client) return;
      const syncAvatar = async (user: Session['user'] | null) => {
        const metadata = user?.user_metadata ?? {};
        const avatarPath = typeof metadata.avatar_path === 'string' ? metadata.avatar_path : '';
        if (avatarPath) {
          const { data: signedAvatar } = await client.storage.from('sociva-avatars').createSignedUrl(avatarPath, 3600);
          if (active) setAvatarUrl(signedAvatar?.signedUrl || '');
        } else if (active) {
          setAvatarUrl(String(metadata.avatar_url || metadata.picture || ''));
        }
      };
      const syncAdmin = async (user: Session['user'] | null) => {
        if (!user) { if (active) setIsAdmin(false); return; }
        const { data, error } = await client.from('user_roles').select('role')
          .eq('user_id', user.id).eq('role', 'admin').maybeSingle();
        if (active) setIsAdmin(!error && Boolean(data));
      };
      const { data: listener } = client.auth.onAuthStateChange((_event, nextSession) => {
        if (!active) return;
        setSession(nextSession);
        const metadata = nextSession?.user.user_metadata ?? {};
        setProfileName(String(metadata.display_name || metadata.full_name || metadata.name || nextSession?.user.email?.split('@')[0] || ''));
        setProfileRole(String(metadata.user_role || ''));
        queueMicrotask(() => { void syncAvatar(nextSession?.user ?? null); void syncAdmin(nextSession?.user ?? null); });
      });
      unsubscribe = () => listener.subscription.unsubscribe();

      const { data } = await client.auth.getSession();
      if (!active) return;
      setSession(data.session);
      const user = data.session?.user;
      if (user) {
        const metadata = user.user_metadata ?? {};
        setProfileName(String(metadata.display_name || metadata.full_name || metadata.name || user.email?.split('@')[0] || ''));
        setProfileRole(String(metadata.user_role || ''));
        await syncAvatar(user);
        await syncAdmin(user);
        const { data: profile } = await client.from('profiles')
          .select('display_name, user_role')
          .eq('id', user.id)
          .maybeSingle();
        if (active && profile) {
          if (profile.display_name) setProfileName(profile.display_name);
          if (profile.user_role) setProfileRole(profile.user_role);
        }
      } else {
        setProfileName('');
        setAvatarUrl('');
        setProfileRole('');
        setIsAdmin(false);
      }
    });

    return () => {
      active = false;
      unsubscribe?.();
    };
  }, []);

  const handleSignOut = async () => {
    if (signOutBusy) return;
    // Sign out immediately on click; avoid native confirmation dialogs that may be blocked in embedded previews.
    setSignOutBusy(true);
    setSignOutError('');
    try {
      const client = await initializeSupabase();
      if (!client) throw new Error(language === 'ar' ? 'تعذّر الاتصال بخدمة تسجيل الدخول. يرجى تحديث الصفحة والمحاولة مجددًا.' : 'Could not connect to the sign-in service. Refresh and try again.');
      // Clear only this browser's session; do not depend on revoking every device session.
      const { error } = await client.auth.signOut({ scope: 'local' });
      if (error) throw error;
      setSession(null);
      setProfileName('');
      setProfileRole('');
      setAvatarUrl('');
      setIsAdmin(false);
      setAccountMenuOpen(false);
      setMobileMenuOpen(false);
      onNavigate('home');
    } catch (cause) {
      setSignOutError(cause instanceof Error ? cause.message : (language === 'ar' ? 'تعذّر تسجيل الخروج. يرجى المحاولة مرة أخرى.' : 'Could not sign out. Please try again.'));
    } finally {
      setSignOutBusy(false);
    }
  };

  const roleLabel = profileRole === 'employee'
    ? (language === 'ar' ? 'موظف' : 'Employee')
    : profileRole === 'voluntary_subscriber'
      ? (language === 'ar' ? 'مشترك اختيارياً' : 'Voluntary subscriber')
      : profileRole === 'retiree'
        ? (language === 'ar' ? 'متقاعد' : 'Retiree')
        : (language === 'ar' ? 'حساب شخصي' : 'Personal account');
  const DirectionalArrow = dir === 'rtl' ? ArrowLeft : ArrowRight;

  const handleSelectPage = (page: PageId) => {
    onNavigate(page);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#DCE4EC] bg-white/95 shadow-[0_4px_24px_rgba(16,36,58,0.045)] backdrop-blur-xl">
      <div className="mx-auto flex h-[76px] max-w-[1360px] items-center justify-between gap-4 px-4 sm:px-6 lg:gap-8 lg:px-8">
        {/* Primary product identity */}
        <button
          type="button"
          onClick={() => handleSelectPage('home')}
          className="flex min-w-0 cursor-pointer items-center gap-2.5 text-start focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#176B87]"
        >
          <span
            aria-hidden="true"
            className="flex h-10 w-10 shrink-0 items-end justify-center gap-[3px] rounded-xl bg-gradient-to-br from-[#10243A] to-[#176B87] p-2 shadow-md shadow-[#10243A]/15"
          >
            <span className="h-2.5 w-1 rounded-[1px] bg-[#8CCDF5]" />
            <span className="h-3.5 w-1 rounded-[1px] bg-white" />
            <span className="h-[18px] w-1 rounded-[1px] bg-[#168BC5]" />
          </span>

          <span className="flex min-w-0 flex-col leading-tight">
            <span className="flex items-baseline gap-1.5">
              <span className="text-lg font-extrabold tracking-[0.04em] text-[#10243A] whitespace-nowrap">
                {t.meta.brandName}
              </span>
            </span>
            <span className="max-w-[175px] truncate text-[11px] text-[#4B6073] sm:max-w-[230px] lg:max-w-[210px] xl:max-w-none">
              {t.meta.productDescriptor}
            </span>
          </span>
        </button>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label="Primary"
          className="hidden xl:flex items-center gap-1 rounded-2xl bg-[#F4F7FA] p-1 text-sm font-medium"
        >
          {NAV_ITEMS.map((pageId) => {
            const isActive = currentPage === pageId;
            return (
              <button
                key={pageId}
                type="button"
                onClick={() => handleSelectPage(pageId)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative cursor-pointer rounded-xl px-3 py-2.5 whitespace-nowrap shrink-0 transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#176B87] ${
                  isActive
                    ? 'bg-white font-semibold text-[#10243A] shadow-sm'
                    : 'text-[#607286] hover:bg-white/70 hover:text-[#10243A]'
                }`}
              >
                {t.nav[pageId]}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="hidden"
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
            className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-md border border-[#CBD6E2] bg-[#F4F7FA] px-3.5 py-2 text-xs font-semibold text-[#10243A] whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-[#176B87] hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#176B87]"
          >
            <Globe className="h-4 w-4 text-[#176B87]" aria-hidden="true" />
            <span>{t.meta.switchToLanguageLabel}</span>
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={language === 'ar'
              ? (theme === 'dark' ? 'تفعيل الوضع الفاتح' : 'تفعيل الوضع الداكن')
              : (theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode')}
            title={language === 'ar'
              ? (theme === 'dark' ? 'الوضع الفاتح' : 'الوضع الداكن')
              : (theme === 'dark' ? 'Light mode' : 'Dark mode')}
            className="inline-flex min-h-[40px] min-w-[40px] cursor-pointer items-center justify-center rounded-md border border-[#CBD6E2] bg-white text-[#10243A] transition-colors duration-150 hover:border-[#176B87] hover:bg-[#F4F7FA] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#176B87]"
          >
            {theme === 'dark'
              ? <Sun className="h-4 w-4 text-[#D69E36]" aria-hidden="true" />
              : <Moon className="h-4 w-4 text-[#176B87]" aria-hidden="true" />}
          </button>

          {session?.user && (
            <div className="relative">
              <button
                type="button"
                onClick={() => setAccountMenuOpen((open) => !open)}
                aria-expanded={accountMenuOpen}
                aria-label={language === 'ar' ? 'قائمة الحساب' : 'Account menu'}
                className="flex min-h-[44px] max-w-[210px] cursor-pointer items-center gap-2 rounded-full border border-[#DCE4EC] bg-white py-1 ps-1 pe-2.5 text-start shadow-sm transition hover:border-[#8CCDF5] hover:bg-[#F8FBFD] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#176B87]"
              >
                {avatarUrl ? (
                  <img src={avatarUrl} alt="" referrerPolicy="no-referrer" className="h-9 w-9 shrink-0 rounded-full object-cover" />
                ) : (
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#DDF1FA] text-sm font-bold text-[#145477]">
                    {(profileName || session.user.email || 'U').trim().charAt(0).toUpperCase()}
                  </span>
                )}
                <span className="hidden min-w-0 flex-col sm:flex">
                  <span className="max-w-[112px] truncate text-xs font-bold text-[#10243A]">{profileName || session.user.email}</span>
                  <span className="text-[10px] text-[#718296]">{roleLabel}</span>
                </span>
                <ChevronDown className="h-4 w-4 shrink-0 text-[#718296]" aria-hidden="true" />
              </button>

              {accountMenuOpen && (
                <div className="absolute end-0 top-[calc(100%+10px)] z-50 w-64 overflow-hidden rounded-2xl border border-[#DCE4EC] bg-white p-2 shadow-[0_18px_48px_rgba(16,36,58,0.16)]">
                  <div className="flex items-center gap-3 border-b border-[#EEF2F6] px-3 py-3">
                    {avatarUrl ? (
                      <img src={avatarUrl} alt="" referrerPolicy="no-referrer" className="h-11 w-11 rounded-full object-cover" />
                    ) : (
                      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#DDF1FA] font-bold text-[#145477]">
                        {(profileName || session.user.email || 'U').trim().charAt(0).toUpperCase()}
                      </span>
                    )}
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-bold text-[#10243A]">{profileName || session.user.email}</span>
                      <span className="block truncate text-xs text-[#718296]">{session.user.email}</span>
                    </span>
                  </div>
                  <button type="button" onClick={() => { handleSelectPage('account'); setAccountMenuOpen(false); }} className="flex min-h-[42px] w-full items-center gap-3 rounded-xl px-3 text-sm font-medium text-[#40566A] hover:bg-[#F4F7FA]">
                    <UserRound className="h-4 w-4" />{language === 'ar' ? 'حسابي' : 'My account'}
                  </button>
                  <button type="button" onClick={() => { handleSelectPage('profile'); setAccountMenuOpen(false); }} className="flex min-h-[42px] w-full items-center gap-3 rounded-xl px-3 text-sm font-medium text-[#40566A] hover:bg-[#F4F7FA]">
                    <Settings className="h-4 w-4" />{language === 'ar' ? 'الملف الشخصي' : 'My profile'}
                  </button>
                  <button type="button" onClick={() => { handleSelectPage('account-settings'); setAccountMenuOpen(false); }} className="flex min-h-[42px] w-full items-center gap-3 rounded-xl px-3 text-sm font-medium text-[#40566A] hover:bg-[#F4F7FA]">
                    <Settings className="h-4 w-4" />{language === 'ar' ? 'إعدادات الحساب' : 'Account settings'}
                  </button>
                  {isAdmin && <button type="button" onClick={() => { handleSelectPage('admin'); setAccountMenuOpen(false); }} className="flex min-h-[42px] w-full items-center gap-3 rounded-xl px-3 text-sm font-semibold text-[#176B87] hover:bg-[#F4F7FA]">
                    <ShieldCheck className="h-4 w-4" />{language === 'ar' ? 'لوحة الإدارة' : 'Admin dashboard'}
                  </button>}
                  {signOutError && <p role="alert" className="mx-2 my-1 rounded-lg bg-[#FFF4F2] px-3 py-2 text-xs leading-5 text-[#A04444]">{signOutError}</p>}
                  <button type="button" onClick={() => void handleSignOut()} disabled={signOutBusy} className="flex min-h-[42px] w-full items-center gap-3 rounded-xl px-3 text-sm font-semibold text-[#B42318] hover:bg-[#FFF4F2] disabled:cursor-wait disabled:opacity-60">
                    <LogOut className="h-4 w-4" />{signOutBusy ? (language === 'ar' ? 'جارٍ تسجيل الخروج...' : 'Signing out...') : (language === 'ar' ? 'تسجيل الخروج' : 'Sign out')}
                  </button>
                </div>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? t.common.closeMenu : t.common.openMenu}
            className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-md border border-[#CBD6E2] bg-white text-[#10243A] transition-colors hover:bg-[#F4F7FA] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#176B87] xl:hidden"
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
          className="border-t border-[#DCE4EC] bg-white px-4 py-3 shadow-sm xl:hidden"
        >
          <div className="mb-3 border-b border-[#EEF2F6] pb-3 text-xs">
            <p className="font-semibold text-[#10243A]">
              {t.meta.brandName}{' '}
            </p>
            <p className="mt-0.5 text-[11px] text-[#4B6073]">
              {t.meta.productDescriptor} · {t.meta.productTagline}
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
                      ? 'bg-[#F4F7FA] font-semibold text-[#10243A]'
                      : 'text-[#4B6073] hover:bg-[#F4F7FA] hover:text-[#10243A]'
                  }`}
                >
                  <span>{t.nav[pageId]}</span>
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-4 rounded-sm bg-[#176B87]"
                    />
                  )}
                </button>
              );
            })}
            {session && isAdmin && (
              <button type="button" onClick={() => handleSelectPage('admin')} className="flex min-h-[44px] w-full items-center gap-3 rounded-md px-3 py-2 text-sm font-semibold text-[#176B87] hover:bg-[#F4F7FA]">
                <ShieldCheck className="h-4 w-4" />{language === 'ar' ? 'لوحة الإدارة' : 'Admin dashboard'}
              </button>
            )}
            {session && (
              <div className="mt-3 border-t border-[#EEF2F6] pt-3">
                <div className="mb-2 px-3">
                  <p className="text-sm font-bold text-[#10243A]">{profileName || session.user.email}</p>
                  <p className="text-xs text-[#718296]">{session.user.email}</p>
                </div>
                <button type="button" onClick={() => handleSelectPage('profile')} className="flex min-h-[44px] w-full items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-[#40566A] hover:bg-[#F4F7FA]">
                  <UserRound className="h-4 w-4" />{language === 'ar' ? 'الملف الشخصي' : 'My profile'}
                </button>
                <button type="button" onClick={() => handleSelectPage('account-settings')} className="flex min-h-[44px] w-full items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-[#40566A] hover:bg-[#F4F7FA]">
                  <Settings className="h-4 w-4" />{language === 'ar' ? 'إعدادات الحساب' : 'Account settings'}
                </button>
                {signOutError && <p role="alert" className="mx-3 my-1 rounded-lg bg-[#FFF4F2] px-3 py-2 text-xs leading-5 text-[#A04444]">{signOutError}</p>}
                <button type="button" onClick={() => void handleSignOut()} disabled={signOutBusy} className="flex min-h-[44px] w-full items-center gap-3 rounded-md px-3 py-2 text-sm font-semibold text-[#B42318] hover:bg-[#FFF4F2] disabled:cursor-wait disabled:opacity-60">
                  <LogOut className="h-4 w-4" />{signOutBusy ? (language === 'ar' ? 'جارٍ تسجيل الخروج...' : 'Signing out...') : (language === 'ar' ? 'تسجيل الخروج' : 'Sign out')}
                </button>
              </div>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
