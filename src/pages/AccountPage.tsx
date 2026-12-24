import { useEffect, useRef, useState } from 'react';
import {
  ArrowUpLeft, ArrowUpRight, BadgeCheck, BriefcaseBusiness, Calculator,
  ChartNoAxesCombined, CircleHelp,
  ExternalLink, FileClock, HeartHandshake, RefreshCw, ShieldCheck, UserRound, Wallet,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { isValidYearMonth } from '../engine/calculations';
import { MembershipType, PageId, UserRole } from '../types/socialSecurity';
import { initializeSupabase } from '../lib/supabase';
import { loadUserSavedItems } from '../lib/savedItems';
import { AccountPrivacySection } from '../components/AccountPrivacySection';

interface AccountPageProps {
  onNavigate: (page: PageId) => void;
  onOpenCalculatorWith: (membership: MembershipType, wageInput: string) => void;
}

interface SavedContributionHistoryItem {
  id: string;
  membershipType: MembershipType;
  wageJOD: number;
  monthlyTotalJOD: number;
  annualTotalJOD: number;
  savedAt: string;
  source: 'account' | 'device';
}

interface SavedPlannerHistoryItem {
  id: string;
  title: string;
  savedAt: string;
  source: 'account' | 'device';
}

const ROLE_STORAGE_KEY = 'sociva_selected_role';

export function AccountPage({ onNavigate, onOpenCalculatorWith }: AccountPageProps) {
  const { language } = useLanguage();
  const isAr = language === 'ar';
  const roleTouchedRef = useRef(false);
  const [roleSyncMessage, setRoleSyncMessage] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);
  const [accountName, setAccountName] = useState('');
  const [accountEmail, setAccountEmail] = useState('');
  const [accountPhone, setAccountPhone] = useState('');
  const [cloudSavedCount, setCloudSavedCount] = useState(0);
  const [cloudSavedLoading, setCloudSavedLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const loadAccountIdentity = async () => {
      const client = await initializeSupabase();
      if (!active || !client) return;
      const { data: { user } } = await client.auth.getUser();
      if (!active || !user) return;
      setAccountEmail(user.email ?? '');
      const metadata = user.user_metadata ?? {};
      const metadataName = String(metadata.display_name || metadata.full_name || metadata.name || '').trim();
      const { data: profile } = await client.from('profiles').select('display_name, phone').eq('id', user.id).maybeSingle();
      if (active) {
        setAccountName(String(profile?.display_name || metadataName).trim());
        setAccountPhone(String(profile?.phone || metadata.phone_number || '').trim());
      }
    };
    void loadAccountIdentity();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    let active = true;
    const loadCloudSavedCount = async () => {
      try {
        const [contributions, retirementPlans, eligibilityChecks] = await Promise.all([
          loadUserSavedItems('contribution_calculation'),
          loadUserSavedItems('retirement_scenario'),
          loadUserSavedItems('eligibility_check'),
        ]);
        if (!active) return;
        setCloudSavedCount((contributions?.length ?? 0) + (retirementPlans?.length ?? 0) + (eligibilityChecks?.length ?? 0));
      } catch {
        if (active) setCloudSavedCount(0);
      } finally {
        if (active) setCloudSavedLoading(false);
      }
    };
    void loadCloudSavedCount();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    let active = true;
    let unsubscribe: (() => void) | undefined;
    const checkAdminAccess = async () => {
      const client = await initializeSupabase();
      if (!active || !client) return;
      const { data: { user }, error: authError } = await client.auth.getUser();
      if (!active) return;
      if (authError || !user) { setIsAdmin(false); return; }
      const { data, error } = await client.from('user_roles').select('role')
        .eq('user_id', user.id).eq('role', 'admin').maybeSingle();
      if (active) setIsAdmin(!error && Boolean(data));
    };
    void checkAdminAccess();
    initializeSupabase().then((client) => {
      if (!active || !client) return;
      const { data } = client.auth.onAuthStateChange(() => { void checkAdminAccess(); });
      unsubscribe = () => data.subscription.unsubscribe();
    });
    return () => { active = false; unsubscribe?.(); };
  }, []);

  const [role, setRole] = useState<UserRole | null>(() => {
    try {
      const saved = window.localStorage.getItem(ROLE_STORAGE_KEY);
      return saved === 'employee' || saved === 'retiree' || saved === 'voluntary_subscriber' ? saved : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    if (!role) return;
    try {
      window.localStorage.setItem(ROLE_STORAGE_KEY, role);
    } catch {
      // Keep the selected profile available for this session.
    }
  }, [role]);

  useEffect(() => {
    let active = true;
    let unsubscribe: (() => void) | undefined;
    const syncRoleFromAccount = async () => {
      const client = await initializeSupabase();
      if (!active || !client) return;
      const { data: { user }, error: userError } = await client.auth.getUser();
      if (!active || userError || !user) return;
      const { data, error } = await client
        .from('profiles')
        .select('user_role')
        .eq('id', user.id)
        .maybeSingle();
      if (!active || error || roleTouchedRef.current) return;
      const savedRole = data?.user_role;
      if (savedRole === 'employee' || savedRole === 'retiree' || savedRole === 'voluntary_subscriber') {
        setRole(savedRole);
      }
    };
    void syncRoleFromAccount();
    initializeSupabase().then((client) => {
      if (!active || !client) return;
      const { data } = client.auth.onAuthStateChange(() => {
        void syncRoleFromAccount();
      });
      unsubscribe = () => data.subscription.unsubscribe();
    });
    return () => {
      active = false;
      unsubscribe?.();
    };
  }, []);

  const selectRole = async (nextRole: UserRole) => {
    roleTouchedRef.current = true;
    setRole(nextRole);
    setRoleSyncMessage('');
    try {
      const client = await initializeSupabase();
      if (!client) return;
      const { data: { user }, error: userError } = await client.auth.getUser();
      if (userError || !user) return;
      const { error } = await client.from('profiles').upsert({
        id: user.id,
        user_role: nextRole,
        updated_at: new Date().toISOString(),
      }, { onConflict: 'id' });
      if (error) throw error;
      setRoleSyncMessage(isAr ? 'تم حفظ صفتك في حسابك.' : 'Your profile selection is saved to your account.');
    } catch {
      setRoleSyncMessage(isAr ? 'حُفظت الصفة على هذا الجهاز، لكن تعذّر مزامنتها مع الحساب.' : 'Your profile selection is saved on this device, but account sync failed.');
    }
  };

  interface WageEntry { month: string; wage: number; savedAt: string }
  const WAGE_LOG_KEY = 'sociva_wage_log_v1';
  const REMINDER_KEY = 'sociva_account_reminders_v1';
  const [wageMonth, setWageMonth] = useState(() => new Date().toISOString().slice(0, 7));
  const [wageValue, setWageValue] = useState('');
  const backupInputRef = useRef<HTMLInputElement>(null);
  const [backupMessage, setBackupMessage] = useState('');
  const [wageEntries, setWageEntries] = useState<WageEntry[]>(() => {
    try { const raw = window.localStorage.getItem(WAGE_LOG_KEY); const parsed = raw ? JSON.parse(raw) : []; return Array.isArray(parsed) ? parsed.filter((x): x is WageEntry => x && typeof x.month === 'string' && typeof x.wage === 'number' && typeof x.savedAt === 'string').slice(0, 12) : []; } catch { return []; }
  });
  const [reminders, setReminders] = useState<boolean[]>(() => {
    try { const raw = window.localStorage.getItem(REMINDER_KEY); const parsed = raw ? JSON.parse(raw) : [false, false, false]; return Array.isArray(parsed) ? [0, 1, 2].map((i) => parsed[i] === true) : [false, false, false]; } catch { return [false, false, false]; }
  });
  const [savedContributionHistory, setSavedContributionHistory] = useState<SavedContributionHistoryItem[]>(() => {
    try {
      const raw = window.localStorage.getItem('sociva_saved_contribution_calculations');
      const parsed: unknown = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed.filter((item): item is SavedContributionHistoryItem =>
        Boolean(item && typeof item === 'object' && typeof item.id === 'string' &&
          (item.membershipType === MembershipType.MANDATORY_EMPLOYEE || item.membershipType === MembershipType.VOLUNTARY_SUBSCRIBER) &&
          typeof item.wageJOD === 'number' && typeof item.monthlyTotalJOD === 'number' &&
          typeof item.annualTotalJOD === 'number' && typeof item.savedAt === 'string')
      ).map((item) => ({ ...item, source: 'device' as const })).slice(0, 5) : [];
    } catch { return []; }
  });
  const [savedPlannerHistory, setSavedPlannerHistory] = useState<SavedPlannerHistoryItem[]>(() => {
    try {
      const raw = window.localStorage.getItem('sociva_saved_planner_comparisons');
      const parsed: unknown = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed.filter((item) =>
        Boolean(item && typeof item === 'object' && typeof item.id === 'string' &&
          typeof item.savedAt === 'string' && item.scenarioA && item.scenarioB)
      ).map((item) => ({
        id: item.id,
        title: [item.scenarioA?.name, item.scenarioB?.name].filter((name: unknown) => typeof name === 'string' && name.trim()).join(' · ') || (isAr ? 'مقارنة تقاعدية' : 'Retirement comparison'),
        savedAt: item.savedAt,
        source: 'device' as const,
      })).slice(0, 5) : [];
    } catch { return []; }
  });
  const [savedHistoryMessage, setSavedHistoryMessage] = useState('');
  useEffect(() => {
    let active = true;
    const loadHistory = async () => {
      try {
        const [contributionItems, plannerItems] = await Promise.all([
          loadUserSavedItems<Record<string, unknown>>('contribution_calculation'),
          loadUserSavedItems<Record<string, unknown>>('retirement_scenario'),
        ]);
        if (!active) return;
        if (contributionItems) {
          const cloudItems = contributionItems.filter((item) =>
            (item.payload.membershipType === MembershipType.MANDATORY_EMPLOYEE || item.payload.membershipType === MembershipType.VOLUNTARY_SUBSCRIBER) &&
            typeof item.payload.wageJOD === 'number' &&
            typeof item.payload.monthlyTotalJOD === 'number' &&
            typeof item.payload.annualTotalJOD === 'number'
          ).map((item): SavedContributionHistoryItem => ({
            id: item.id,
            membershipType: item.payload.membershipType as MembershipType,
            wageJOD: item.payload.wageJOD as number,
            monthlyTotalJOD: item.payload.monthlyTotalJOD as number,
            annualTotalJOD: item.payload.annualTotalJOD as number,
            savedAt: typeof item.payload.savedAt === 'string' ? item.payload.savedAt : item.created_at,
            source: 'account',
          })).slice(0, 5);
          setSavedContributionHistory((current) => [
            ...cloudItems,
            ...current.filter((local) => !cloudItems.some((cloud) => cloud.membershipType === local.membershipType && cloud.wageJOD === local.wageJOD)),
          ].slice(0, 5));
        }
        if (plannerItems) {
          const cloudItems = plannerItems.filter((item) =>
            item.payload.scenarioA && typeof item.payload.scenarioA === 'object' &&
            item.payload.scenarioB && typeof item.payload.scenarioB === 'object'
          ).map((item): SavedPlannerHistoryItem => ({
            id: item.id,
            title: item.title || (isAr ? 'مقارنة تقاعدية' : 'Retirement comparison'),
            savedAt: typeof item.payload.savedAt === 'string' ? item.payload.savedAt : item.created_at,
            source: 'account',
          })).slice(0, 5);
          setSavedPlannerHistory((current) => [
            ...cloudItems,
            ...current.filter((local) => !cloudItems.some((cloud) => cloud.id === local.id)),
          ].slice(0, 5));
        }
      } catch {
        if (active) setSavedHistoryMessage(isAr
          ? 'تعذّر تحميل بعض المحفوظات من الحساب؛ ما هو محفوظ على هذا الجهاز ما زال ظاهراً.'
          : 'Some account-saved items could not be loaded; items stored on this device are still shown.');
      }
    };
    void loadHistory();
    return () => { active = false; };
  }, [isAr]);
  const wageShareRate = role === 'voluntary_subscriber' ? 0.175 : 0.065;
  const savedCalculationsCount = (() => { try { const raw = window.localStorage.getItem('sociva_saved_contribution_calculations'); const parsed = raw ? JSON.parse(raw) : []; return Array.isArray(parsed) ? parsed.length : 0; } catch { return 0; } })();
  const savedPlansCount = (() => { try { const raw = window.localStorage.getItem('sociva_saved_planner_comparisons'); const parsed = raw ? JSON.parse(raw) : []; return Array.isArray(parsed) ? parsed.length : 0; } catch { return 0; } })();

  const saveWageEntry = () => {
    const wage = Number(wageValue);
    if (!isValidYearMonth(wageMonth) || !Number.isFinite(wage) || wage <= 0) return;
    const next = [{ month: wageMonth, wage, savedAt: new Date().toISOString() }, ...wageEntries.filter((entry) => entry.month !== wageMonth)].sort((a, b) => b.month.localeCompare(a.month)).slice(0, 12);
    setWageEntries(next);
    try { window.localStorage.setItem(WAGE_LOG_KEY, JSON.stringify(next)); } catch { /* Keep current session state. */ }
    setWageValue('');
  };
  const averageLoggedWage = wageEntries.length ? wageEntries.reduce((sum, entry) => sum + entry.wage, 0) / wageEntries.length : 0;
  const highestLoggedWage = wageEntries.length ? Math.max(...wageEntries.map((entry) => entry.wage)) : 0;
  const exportWageHistory = () => {
    if (wageEntries.length === 0) return;
    const rows = [[isAr ? 'الشهر' : 'Month', isAr ? 'الأجر بالدينار' : 'Wage JOD', isAr ? 'النسبة التوضيحية' : 'Illustrative rate', isAr ? 'القيمة التوضيحية' : 'Illustrative amount'], ...wageEntries.map((entry) => [entry.month, entry.wage.toFixed(2), role === 'voluntary_subscriber' ? '17.5%' : '6.5%', (entry.wage * wageShareRate).toFixed(2)])];
    const csv = '\uFEFF' + rows.map((row) => row.map((cell) => '"' + String(cell).replace(/"/g, '""') + '"').join(',')).join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url; link.download = 'SOCIVA-wage-history.csv';
    document.body.appendChild(link); link.click(); link.remove(); URL.revokeObjectURL(url);
  };
  const exportMySocivaData = () => {
    const readLocalValue = (key: string): unknown => {
      try { const raw = window.localStorage.getItem(key); return raw ? JSON.parse(raw) : null; } catch { return null; }
    };
    const backup = {
      product: 'SOCIVA',
      schemaVersion: 1,
      exportedAt: new Date().toISOString(),
      notice: 'Personal data stored locally in this browser. This is not an official SSC record.',
      selectedProfile: role,
      wageHistory: readLocalValue(WAGE_LOG_KEY),
      reminders: readLocalValue(REMINDER_KEY),
      savedContributionCalculations: readLocalValue('sociva_saved_contribution_calculations'),
      savedPlannerComparisons: readLocalValue('sociva_saved_planner_comparisons'),
    };
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url; link.download = 'SOCIVA-personal-data-backup.json';
    document.body.appendChild(link); link.click(); link.remove(); URL.revokeObjectURL(url);
  };
  const importMySocivaData = async (file: File | undefined) => {
    if (!file) return;
    setBackupMessage('');
    try {
      if (file.size > 2_000_000) throw new Error('SIZE');
      const parsed: unknown = JSON.parse(await file.text());
      if (!parsed || typeof parsed !== 'object') throw new Error('FORMAT');
      const backup = parsed as Record<string, unknown>;
      if (backup.product !== 'SOCIVA' || backup.schemaVersion !== 1) throw new Error('VERSION');
      const profile = backup.selectedProfile;
      if (profile !== null && profile !== 'employee' && profile !== 'retiree' && profile !== 'voluntary_subscriber') throw new Error('PROFILE');
      const validWages = Array.isArray(backup.wageHistory)
        ? backup.wageHistory.filter((item): item is WageEntry => Boolean(item && typeof item === 'object' && typeof (item as WageEntry).month === 'string' && isValidYearMonth((item as WageEntry).month) && typeof (item as WageEntry).wage === 'number' && Number.isFinite((item as WageEntry).wage) && (item as WageEntry).wage > 0 && typeof (item as WageEntry).savedAt === 'string')).slice(0, 12)
        : [];
      const reminderValues = backup.reminders;
      const validReminders = Array.isArray(reminderValues) ? [0, 1, 2].map((i) => reminderValues[i] === true) : [false, false, false];
      const savedCalculations = Array.isArray(backup.savedContributionCalculations) ? backup.savedContributionCalculations : [];
      const savedPlans = Array.isArray(backup.savedPlannerComparisons) ? backup.savedPlannerComparisons : [];
      const confirmed = window.confirm(isAr
        ? 'سيتم استبدال البيانات المحلية الحالية بالبيانات الموجودة في النسخة الاحتياطية. هل تريد المتابعة؟'
        : 'This will replace the current local data with the backup contents. Continue?');
      if (!confirmed) return;
      const values: [string, unknown][] = [
        [WAGE_LOG_KEY, validWages],
        [REMINDER_KEY, validReminders],
        ['sociva_saved_contribution_calculations', savedCalculations],
        ['sociva_saved_planner_comparisons', savedPlans],
      ];
      values.forEach(([key, value]) => window.localStorage.setItem(key, JSON.stringify(value)));
      if (profile) window.localStorage.setItem(ROLE_STORAGE_KEY, profile);
      else window.localStorage.removeItem(ROLE_STORAGE_KEY);
      setRole(profile as UserRole | null);
      setWageEntries(validWages);
      setReminders(validReminders);
      setBackupMessage(isAr ? 'تم استيراد النسخة الاحتياطية على هذا الجهاز.' : 'Backup restored on this device.');
    } catch {
      setBackupMessage(isAr
        ? 'تعذّر استيراد الملف. تأكد أنه نسخة SOCIVA أصلية وغير تالفة.'
        : 'Could not restore this file. Make sure it is a valid, unmodified SOCIVA backup.');
    } finally {
      if (backupInputRef.current) backupInputRef.current.value = '';
    }
  };
  const clearAllLocalData = () => {
    const confirmed = window.confirm(isAr
      ? 'سيتم حذف بياناتك التجريبية المحفوظة في هذا المتصفح فقط، بما فيها الصفة وسجل الأجور والتذكيرات والحسابات والمقارنات. لن يؤثر ذلك على موقع SOCIVA أو ملفات المشروع. هل تريد المتابعة؟'
      : 'This will delete only your demo data saved in this browser, including your profile, wage history, reminders, saved calculations, and planning comparisons. It will not affect the SOCIVA website or project files. Continue?');
    if (!confirmed) return;
    [ROLE_STORAGE_KEY, WAGE_LOG_KEY, REMINDER_KEY, 'sociva_saved_contribution_calculations', 'sociva_saved_planner_comparisons'].forEach((key) => {
      try { window.localStorage.removeItem(key); } catch { /* Continue clearing the remaining SOCIVA data. */ }
    });
    setRole(null);
    setWageEntries([]);
    setReminders([false, false, false]);
    setBackupMessage(isAr ? 'تم مسح بيانات SOCIVA المحلية من هذا المتصفح.' : 'SOCIVA local data was cleared from this browser.');
  };

  const clearWageHistory = () => {
    const confirmed = window.confirm(isAr ? 'هل تريد حذف سجل الأجور اليدوي بالكامل؟ لا يمكن التراجع عن هذا الإجراء.' : 'Delete the entire manual wage history? This action cannot be undone.');
    if (!confirmed) return;
    setWageEntries([]);
    try { window.localStorage.removeItem(WAGE_LOG_KEY); } catch { /* Keep the current session usable. */ }
  };
  const openCalculatorForWage = (wage: number) => {
    const membership = role === 'voluntary_subscriber' ? MembershipType.VOLUNTARY_SUBSCRIBER : MembershipType.MANDATORY_EMPLOYEE;
    onOpenCalculatorWith(membership, String(wage));
  };

  const toggleReminder = (index: number) => {
    const next = reminders.map((value, i) => i === index ? !value : value);
    setReminders(next);
    try { window.localStorage.setItem(REMINDER_KEY, JSON.stringify(next)); } catch { /* Keep current session state. */ }
  };

  const roles: { id: UserRole; title: string; short: string; description: string; icon: typeof UserRound }[] = [
    {
      id: 'employee',
      title: isAr ? 'موظف' : 'Employee',
      short: isAr ? 'موظف مشمول إلزامياً' : 'Mandatory employee',
      description: isAr ? 'تابع حصتك من الاشتراك وافهم أثر الأجر ومدة الشمول على تخطيطك.' : 'Understand your contribution share and how wages and coverage periods affect your planning.',
      icon: BriefcaseBusiness,
    },
    {
      id: 'retiree',
      title: isAr ? 'متقاعد' : 'Retiree',
      short: isAr ? 'متقاعد' : 'Retiree',
      description: isAr ? 'اعثر على المعلومات والإرشادات المتعلقة بالمنافع والخدمات التقاعدية.' : 'Find guidance and information about retirement benefits and services.',
      icon: HeartHandshake,
    },
    {
      id: 'voluntary_subscriber',
      title: isAr ? 'مشترك اختيارياً' : 'Voluntary subscriber',
      short: isAr ? 'مشترك اختيارياً' : 'Voluntary subscriber',
      description: isAr ? 'استكشف قيمة الاشتراك والسيناريوهات الممكنة للاستمرار.' : 'Explore contribution amounts and possible continuation scenarios.',
      icon: UserRound,
    },
  ];

  const serviceItems = role === 'retiree'
    ? [
        { title: isAr ? 'معلومات الأهلية' : 'Eligibility information', detail: isAr ? 'راجع المعلومات الأولية والشروط المنشورة، دون اعتبارها قراراً رسمياً.' : 'Review preliminary information and published conditions; this is not an official decision.', page: 'eligibility' as PageId, icon: BadgeCheck, tag: isAr ? 'معلومات وإرشاد' : 'Guidance' },
        { title: isAr ? 'التخطيط والسيناريوهات' : 'Planning and scenarios', detail: isAr ? 'قارن افتراضات مختلفة لمدة الاشتراك والأجر.' : 'Compare different assumed contribution periods and wages.', page: 'planner' as PageId, icon: ChartNoAxesCombined, tag: isAr ? 'أداة تفاعلية' : 'Interactive tool' },
        { title: isAr ? 'دليل الخدمات والإجراءات' : 'Services and procedures guide', detail: isAr ? 'تعرّف على الخطوات والروابط الرسمية ذات الصلة.' : 'Explore steps and relevant official links.', page: 'guide' as PageId, icon: FileClock, tag: isAr ? 'دليل' : 'Guide' },
      ]
    : [
        { title: isAr ? 'حاسبة الاشتراكات' : 'Contribution calculator', detail: role === 'voluntary_subscriber' ? (isAr ? 'قدّر الاشتراك الاختياري في فرع الشيخوخة والعجز والوفاة فقط؛ النتيجة توضيحية وليست إجمالي فروع الضمان.' : 'Estimate voluntary contributions for the Old-Age, Disability and Death branch only; this is illustrative, not the total SSC contribution.') : (isAr ? 'قدّر حصة الموظف وصاحب العمل في فرع الشيخوخة والعجز والوفاة فقط؛ النتيجة لا تمثل إجمالي فروع الضمان.' : 'Estimate employee and employer shares for the Old-Age, Disability and Death branch only; this is not the total SSC contribution.'), page: 'calculator' as PageId, icon: Calculator, tag: isAr ? 'حاسبة' : 'Calculator' },
        { title: isAr ? 'فحص الأهلية المبدئي' : 'Preliminary eligibility check', detail: isAr ? 'راجع معلومات العمر ومدة الاشتراك وفق البيانات التي تدخلها.' : 'Review age and contribution-period information based on your inputs.', page: 'eligibility' as PageId, icon: BadgeCheck, tag: isAr ? 'فحص أولي' : 'Initial check' },
        { title: isAr ? 'التخطيط التقاعدي' : 'Retirement planning', detail: isAr ? 'قارن سيناريوهات مستقبلية توضيحية دون إصدار تقدير معاش رسمي.' : 'Compare illustrative future scenarios without issuing an official pension estimate.', page: 'planner' as PageId, icon: ChartNoAxesCombined, tag: isAr ? 'تخطيط' : 'Planning' },
      ];

  const openService = (page: PageId) => {
    if (page === 'calculator') {
      const membership = role === 'voluntary_subscriber'
        ? MembershipType.VOLUNTARY_SUBSCRIBER
        : MembershipType.MANDATORY_EMPLOYEE;
      onOpenCalculatorWith(membership, '1000');
      return;
    }
    onNavigate(page);
  };

  const Arrow = isAr ? ArrowUpLeft : ArrowUpRight;
  const activeRole = roles.find((item) => item.id === role);

  return (
    <div className="space-y-5">
      {isAdmin && (
        <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#C9E2EF] bg-[#F4FAFD] p-4 sm:p-5" aria-label={isAr ? 'إدارة الموقع' : 'Site administration'}>
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-[#168BC5]"><ShieldCheck className="h-5 w-5" /></span>
            <div>
              <h2 className="text-sm font-bold text-[#10243A]">{isAr ? 'صلاحيات الإدارة' : 'Administrator access'}</h2>
              <p className="mt-1 text-xs text-[#607286]">{isAr ? 'إدارة رسائل التواصل الواردة إلى SOCIVA.' : 'Manage incoming SOCIVA contact messages.'}</p>
            </div>
          </div>
          <button type="button" onClick={() => onNavigate('admin')} className="rounded-xl bg-[#10243A] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#183B59]">{isAr ? 'فتح لوحة الإدارة' : 'Open admin dashboard'}</button>
        </section>
      )}
      <div className="mx-auto max-w-6xl space-y-7 sm:space-y-9">
      <section className="relative isolate overflow-hidden rounded-3xl bg-[#10243A] px-6 py-8 text-white shadow-[0_18px_50px_rgba(16,36,58,0.13)] sm:px-9 sm:py-10">
        <div aria-hidden="true" className="pointer-events-none absolute -end-16 -top-28 h-72 w-72 rounded-full border-[42px] border-white/[0.045]" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-32 start-[38%] h-64 w-64 rounded-full bg-[#168BC5]/20 blur-3xl" />
        <div className="relative flex flex-col justify-between gap-7 md:flex-row md:items-end">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.07] px-3 py-1.5 text-[11px] font-semibold tracking-wide text-[#B9E4FA]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#64C6A5]" />
              {isAr ? 'مساحة الأفراد · الضمان الاجتماعي الأردني' : 'INDIVIDUAL SPACE · JORDAN SOCIAL SECURITY'}
            </div>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              {accountName ? (isAr ? `أهلاً ${accountName}،` : `Welcome, ${accountName},`) : (isAr ? 'كل خدماتك ومتابعتك في مكان واحد.' : 'Your services and personal overview, together.')}
            </h1>
            <p className="max-w-xl text-sm leading-7 text-slate-300 sm:text-base">
              {isAr
                ? 'هذه مساحتك الشخصية في SOCIVA. تابعي خدماتك وبياناتك وأدواتك من مكان واحد.'
                : 'Your personal SOCIVA space. Review your services, account details, and tools in one place.'}
            </p>
            {accountEmail && <p className="text-xs font-medium text-slate-300">{accountEmail}</p>}
            {accountPhone && <p className="text-xs font-medium text-slate-300">{isAr ? 'الهاتف:' : 'Phone:'} {accountPhone}</p>}
            <div className="flex flex-wrap gap-2 pt-1">
              <button type="button" onClick={() => onNavigate('profile')} className="rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-[#10243A] transition hover:bg-[#EAF4F8]">{isAr ? 'ملفي الشخصي' : 'My profile'}</button>
              <button type="button" onClick={() => onNavigate('account-settings')} className="rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-white/15">{isAr ? 'إعدادات الحساب' : 'Account settings'}</button>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.07] p-3 md:min-w-[230px]">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#168BC5]/20 text-[#8CCDF5]">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <span className="min-w-0">
              <span className="block text-xs font-semibold text-white">{isAr ? 'معلومات توعوية' : 'Informational tools'}</span>
              <span className="mt-1 block text-[11px] leading-5 text-slate-300">{isAr ? 'ليست بديلاً عن خدمات المؤسسة الرسمية' : 'Not a replacement for official services'}</span>
            </span>
          </div>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-[0.85fr_1.4fr]">
        <div className="space-y-4">
          <div className="space-y-1">
            <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#168BC5]">{isAr ? 'اختيار الصفة' : 'CHOOSE YOUR PROFILE'}</p>
            <h2 className="text-xl font-bold text-[#10243A]">{isAr ? 'كيف تستفيد من SOCIVA؟' : 'How do you use SOCIVA?'}</h2>
            <p className="text-sm leading-6 text-[#607286]">{isAr ? 'اختر صفتك لعرض الأدوات والإرشادات الأقرب لاحتياجك. يمكنك تغييرها متى شئت.' : 'Choose your profile to see the tools and guidance most relevant to you. You can change it at any time.'}</p>
          </div>
          <div className="space-y-2.5">
            {roles.map(({ id, title, short, description, icon: Icon }) => {
              const selected = role === id;
              return (
                <button key={id} type="button" onClick={() => void selectRole(id)} aria-pressed={selected}
                  className={`group flex w-full items-start gap-3 rounded-2xl border p-4 text-start transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#168BC5] ${selected ? 'border-[#168BC5] bg-[#EFF8FC] shadow-[0_8px_24px_rgba(22,139,197,0.09)]' : 'border-[#E0E7EF] bg-white hover:border-[#A8C9DB] hover:bg-[#FBFDFF]'}`}>
                  <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${selected ? 'bg-[#D9EFF9] text-[#0875A8]' : 'bg-[#F0F4F8] text-[#607286]'}`}><Icon className="h-5 w-5" /></span>
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-[#10243A]">{title}</span>
                      {selected && <span className="rounded-full bg-[#D8F1E8] px-2 py-0.5 text-[10px] font-bold text-[#167A5A]">{isAr ? 'ملفك الحالي' : 'Current profile'}</span>}
                    </span>
                    <span className="mt-1 block text-xs leading-5 text-[#607286]">{description}</span>
                  </span>
                  <span className={`mt-1 h-4 w-4 shrink-0 rounded-full border-2 ${selected ? 'border-[#168BC5] bg-[#168BC5] shadow-[inset_0_0_0_3px_white]' : 'border-[#C7D2DE]'}`} />
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="space-y-1">
              <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#168BC5]">{isAr ? 'مركز الخدمات' : 'SERVICE CENTER'}</p>
              <h2 className="text-xl font-bold text-[#10243A]">{isAr ? 'أدوات وخدمات متاحة' : 'Tools and services'}</h2>
            </div>
            {role && <span className="rounded-full bg-[#EAF4F8] px-3 py-1.5 text-xs font-semibold text-[#176B87]">{activeRole?.short}</span>}
          </div>

          {!role ? (
            <div className="flex min-h-[310px] flex-col items-center justify-center rounded-2xl border border-dashed border-[#C8D6E2] bg-white px-6 py-10 text-center">
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EFF6FA] text-[#168BC5]"><UserRound className="h-7 w-7" /></span>
              <h3 className="mt-4 text-base font-bold text-[#10243A]">{isAr ? 'ابدأ باختيار صفتك' : 'Start by choosing your profile'}</h3>
              <p className="mt-2 max-w-sm text-sm leading-6 text-[#607286]">{isAr ? 'ستظهر هنا الخدمات المناسبة لك بعد اختيار موظف أو متقاعد أو مشترك اختيارياً.' : 'Relevant services will appear here once you select employee, retiree, or voluntary subscriber.'}</p>
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {serviceItems.map(({ title, detail, page, icon: Icon, tag }) => (
                <button key={page} type="button" onClick={() => openService(page)}
                  className="group flex min-h-[176px] flex-col rounded-2xl border border-[#E0E7EF] bg-white p-5 text-start shadow-[0_2px_8px_rgba(16,36,58,0.025)] transition-all hover:-translate-y-0.5 hover:border-[#A8C9DB] hover:shadow-[0_12px_30px_rgba(16,36,58,0.08)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#168BC5]">
                  <span className="flex w-full items-center justify-between">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EAF4F8] text-[#168BC5]"><Icon className="h-5 w-5" /></span>
                    <Arrow className="h-4 w-4 text-[#91A4B5] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#168BC5]" />
                  </span>
                  <span className="mt-4 block text-sm font-bold text-[#10243A]">{title}</span>
                  <span className="mt-1 block text-xs leading-6 text-[#607286]">{detail}</span>
                  <span className="mt-auto pt-3 text-[10px] font-bold text-[#168BC5]">{tag}</span>
                </button>
              ))}
            </div>
          )}

          {role === 'voluntary_subscriber' && (
            <section className="space-y-4 rounded-2xl border border-[#D8E8F1] bg-[#F4FAFD] p-4 sm:p-5" aria-labelledby="voluntary-overview-title">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#168BC5]">{isAr ? 'مساحة المشترك اختيارياً' : 'VOLUNTARY SUBSCRIBER SPACE'}</p>
                  <h3 id="voluntary-overview-title" className="text-base font-bold text-[#10243A]">{isAr ? 'ملخص اشتراكك وتخطيطك' : 'Your contribution snapshot'}</h3>
                  <p className="text-xs leading-5 text-[#607286]">{isAr ? 'ملخص مبني على الأجور التي أدخلتها يدوياً، وليس على سجل رسمي.' : 'A snapshot based on wages you entered manually, not an official record.'}</p>
                </div>
                <span className="rounded-full border border-[#C9E2EF] bg-white px-3 py-1 text-[10px] font-semibold text-[#176B87]">{isAr ? 'بيانات محلية' : 'Local data'}</span>
              </div>
              <div className="grid gap-2 sm:grid-cols-3">
                <div className="rounded-xl border border-[#DCEAF1] bg-white p-3">
                  <p className="text-[10px] font-semibold text-[#718294]">{isAr ? 'آخر أجر مسجل' : 'Latest logged wage'}</p>
                  <p className="mt-1 text-lg font-bold tabular-nums text-[#10243A]">{wageEntries[0] ? wageEntries[0].wage.toFixed(2) : '—'} <span className="text-[10px] font-medium">{isAr ? 'د.أ' : 'JOD'}</span></p>
                  <p className="mt-1 text-[10px] text-[#8493A2]">{wageEntries[0]?.month ?? (isAr ? 'لم يُسجل بعد' : 'Not added yet')}</p>
                </div>
                <div className="rounded-xl border border-[#DCEAF1] bg-white p-3">
                  <p className="text-[10px] font-semibold text-[#718294]">{isAr ? 'متوسط أجورك المسجلة' : 'Average logged wage'}</p>
                  <p className="mt-1 text-lg font-bold tabular-nums text-[#10243A]">{wageEntries.length ? averageLoggedWage.toFixed(2) : '—'} <span className="text-[10px] font-medium">{isAr ? 'د.أ' : 'JOD'}</span></p>
                  <p className="mt-1 text-[10px] text-[#8493A2]">{wageEntries.length} {isAr ? 'شهر مسجل' : 'logged months'}</p>
                </div>
                <div className="rounded-xl border border-[#DCEAF1] bg-white p-3">
                  <p className="text-[10px] font-semibold text-[#718294]">{isAr ? 'قيمة توضيحية على آخر أجر' : 'Illustrative amount on latest wage'}</p>
                  <p className="mt-1 text-lg font-bold tabular-nums text-[#10243A]">{wageEntries[0] ? (wageEntries[0].wage * 0.175).toFixed(2) : '—'} <span className="text-[10px] font-medium">{isAr ? 'د.أ' : 'JOD'}</span></p>
                  <p className="mt-1 text-[10px] text-[#8493A2]">{isAr ? 'باستخدام نسبة 17.5%' : 'Using the 17.5% rate'}</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={() => onOpenCalculatorWith(MembershipType.VOLUNTARY_SUBSCRIBER, wageEntries[0] ? String(wageEntries[0].wage) : '1000')} className="rounded-xl bg-[#10243A] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#183B59]">{isAr ? 'احسب اشتراكك' : 'Calculate contribution'}</button>
                <button type="button" onClick={() => onNavigate('planner')} className="rounded-xl border border-[#C9DCE8] bg-white px-4 py-2.5 text-xs font-bold text-[#176B87] transition hover:bg-[#EAF4F8]">{isAr ? 'قارن سيناريوهاتك' : 'Compare scenarios'}</button>
              </div>
              <p className="text-[10px] leading-5 text-[#8A6B32]">{isAr ? 'تنبيه: نسبة 17.5% تخص فرع الشيخوخة والعجز والوفاة فقط، ولا تمثل إجمالي اشتراكات الضمان. جميع القيم توضيحية وقيد التحقق القانوني، ولا تثبت مدة اشتراك أو استحقاقاً.' : 'Note: 17.5% applies only to the Old-Age, Disability and Death branch, not total SSC contributions. All values are illustrative and pending legal verification; they do not establish coverage periods or entitlement.'}</p>
            </section>
          )}
          {role === 'employee' && (
            <section className="space-y-4 rounded-2xl border border-[#D8E8F1] bg-[#F4FAFD] p-4 sm:p-5" aria-labelledby="employee-overview-title">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#168BC5]">{isAr ? 'مساحة الموظف' : 'EMPLOYEE SPACE'}</p>
                  <h3 id="employee-overview-title" className="text-base font-bold text-[#10243A]">{isAr ? 'ملخص أجرك وحصتك التوضيحية' : 'Your wage and contribution snapshot'}</h3>
                  <p className="text-xs leading-5 text-[#607286]">{isAr ? 'تابع الأجر الذي سجلته يدوياً وافهم الحصة التوضيحية المرتبطة به.' : 'Review your manually entered wage and the illustrative employee share linked to it.'}</p>
                </div>
                <span className="rounded-full border border-[#C9E2EF] bg-white px-3 py-1 text-[10px] font-semibold text-[#176B87]">{isAr ? 'بيانات محلية' : 'Local data'}</span>
              </div>
              <div className="grid gap-2 sm:grid-cols-3">
                <div className="rounded-xl border border-[#DCEAF1] bg-white p-3">
                  <p className="text-[10px] font-semibold text-[#718294]">{isAr ? 'آخر أجر مسجل' : 'Latest logged wage'}</p>
                  <p className="mt-1 text-lg font-bold tabular-nums text-[#10243A]">{wageEntries[0] ? wageEntries[0].wage.toFixed(2) : '—'} <span className="text-[10px] font-medium">{isAr ? 'د.أ' : 'JOD'}</span></p>
                  <p className="mt-1 text-[10px] text-[#8493A2]">{wageEntries[0]?.month ?? (isAr ? 'لم يُسجل بعد' : 'Not added yet')}</p>
                </div>
                <div className="rounded-xl border border-[#DCEAF1] bg-white p-3">
                  <p className="text-[10px] font-semibold text-[#718294]">{isAr ? 'حصة الموظف التوضيحية شهرياً' : 'Illustrative employee share / month'}</p>
                  <p className="mt-1 text-lg font-bold tabular-nums text-[#10243A]">{wageEntries[0] ? (wageEntries[0].wage * 0.065).toFixed(2) : '—'} <span className="text-[10px] font-medium">{isAr ? 'د.أ' : 'JOD'}</span></p>
                  <p className="mt-1 text-[10px] text-[#8493A2]">{isAr ? 'على أساس 6.5%' : 'Based on 6.5%'}</p>
                </div>
                <div className="rounded-xl border border-[#DCEAF1] bg-white p-3">
                  <p className="text-[10px] font-semibold text-[#718294]">{isAr ? 'قيمة سنوية توضيحية' : 'Illustrative yearly amount'}</p>
                  <p className="mt-1 text-lg font-bold tabular-nums text-[#10243A]">{wageEntries[0] ? (wageEntries[0].wage * 0.065 * 12).toFixed(2) : '—'} <span className="text-[10px] font-medium">{isAr ? 'د.أ' : 'JOD'}</span></p>
                  <p className="mt-1 text-[10px] text-[#8493A2]">{isAr ? 'بافتراض ثبات الأجر 12 شهراً' : 'Assuming the same wage for 12 months'}</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={() => onOpenCalculatorWith(MembershipType.MANDATORY_EMPLOYEE, wageEntries[0] ? String(wageEntries[0].wage) : '1000')} className="rounded-xl bg-[#10243A] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#183B59]">{isAr ? 'احسب حصتك التوضيحية' : 'Estimate my share'}</button>
                <button type="button" onClick={() => onNavigate('planner')} className="rounded-xl border border-[#C9DCE8] bg-white px-4 py-2.5 text-xs font-bold text-[#176B87] transition hover:bg-[#EAF4F8]">{isAr ? 'افتح التخطيط التقاعدي' : 'Open retirement planner'}</button>
              </div>
              <p className="text-[10px] leading-5 text-[#8A6B32]">{isAr ? 'تنبيه: نسبة 6.5% تخص حصة الموظف في فرع الشيخوخة والعجز والوفاة فقط، ولا تمثل إجمالي اقتطاعات الضمان. القيمة السنوية افتراضية بافتراض ثبات الأجر، وجميع القيم توضيحية وليست كشف راتب أو سجلاً رسمياً.' : 'Note: 6.5% is the employee share for the Old-Age, Disability and Death branch only, not the total SSC deduction. The yearly figure assumes an unchanged wage and is illustrative, not a payslip or official record.'}</p>
            </section>
          )}
          {role === 'retiree' && (
            <div className="flex items-start gap-3 rounded-2xl border border-[#F0E4C5] bg-[#FFFCF4] p-4">
              <CircleHelp className="mt-0.5 h-5 w-5 shrink-0 text-[#A47A22]" />
              <p className="text-xs leading-6 text-[#715A2C]">{isAr ? 'أي تقدير لقيمة المعاش أو قرار الاستحقاق يبقى غير متاح حتى التحقق من المعادلات والشروط القانونية النافذة.' : 'Pension amounts and entitlement decisions remain unavailable until applicable legal formulas and conditions are verified.'}</p>
            </div>
          )}
        </div>
      </section>

      {role === 'retiree' && (
        <section className="space-y-4 rounded-2xl border border-[#DCE6EE] bg-white p-5 shadow-[0_4px_18px_rgba(16,36,58,0.035)] sm:p-6">
          <div className="space-y-1">
            <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#168BC5]">{isAr ? 'مصادر مخصصة للمتقاعدين' : 'RETIREE RESOURCES'}</p>
            <h2 className="text-lg font-bold text-[#10243A]">{isAr ? 'أدلة وخدمات من مؤسسة الضمان' : 'Guides and services from the SSC'}</h2>
            <p className="text-xs leading-6 text-[#607286]">{isAr ? 'روابط إلى أدلة رسمية تساعدك على فهم الإجراءات. تقديم الطلبات والاطلاع على بياناتك يتم حصراً عبر بوابة المؤسسة.' : 'Official guides to help you understand the process. Applications and personal records remain available only through the SSC portal.'}</p>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            <a href="https://www.ssc.gov.jo/wp-content/uploads/2024/05/%D8%A2%D9%84%D9%8A%D8%A9-%D8%AA%D9%82%D8%AF%D9%8A%D9%85-%D8%B7%D9%84%D8%A8-%D8%AA%D8%AE%D8%B5%D9%8A%D8%B5-%D8%B1%D8%A7%D8%AA%D8%A8-%D8%A7%D9%84%D8%B4%D9%8A%D8%AE%D9%88%D8%AE%D8%A9-%D8%A3%D9%88-%D8%A7%D9%84%D9%85%D8%A8%D9%83%D8%B1-%D9%88%D8%AA%D8%A8%D9%84%D8%BA-%D8%A7%D9%84%D9%82%D8%B1%D8%A7%D8%B1-%D8%A7%D9%84%D9%83%D8%AA%D8%B1%D9%88%D9%86%D9%8A%D8%A7.pdf" target="_blank" rel="noreferrer" className="group flex min-h-[92px] items-center justify-between gap-3 rounded-xl border border-[#E0E7EF] bg-[#FBFDFF] p-4 transition-colors hover:border-[#A8C9DB] hover:bg-[#F4FAFD] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#168BC5]">
              <span><span className="block text-sm font-bold text-[#10243A]">{isAr ? 'دليل طلب راتب الشيخوخة أو المبكر' : 'Old-age or early-retirement pension guide'}</span><span className="mt-1 block text-[11px] leading-5 text-[#718294]">{isAr ? 'خطوات تقديم الطلب ومتابعة القرار' : 'Application steps and decision follow-up'}</span></span>
              <ExternalLink className="h-4 w-4 shrink-0 text-[#168BC5]" aria-hidden="true" />
            </a>
            <a href="https://www.ssc.gov.jo/wp-content/uploads/2024/08/%D8%A7%D9%84%D8%A7%D8%AD%D8%AA%D8%B3%D8%A7%D8%A8-%D8%A7%D9%84%D8%A7%D9%81%D8%AA%D8%B1%D8%A7%D8%B6%D9%8A-%D9%84%D9%84%D8%B1%D8%A7%D8%AA%D8%A8-%D8%A7%D9%84%D8%AA%D9%82%D8%A7%D8%B9%D8%AF%D9%8A.pdf" target="_blank" rel="noreferrer" className="group flex min-h-[92px] items-center justify-between gap-3 rounded-xl border border-[#E0E7EF] bg-[#FBFDFF] p-4 transition-colors hover:border-[#A8C9DB] hover:bg-[#F4FAFD] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#168BC5]">
              <span><span className="block text-sm font-bold text-[#10243A]">{isAr ? 'دليل الاحتساب الافتراضي للراتب التقاعدي' : 'Virtual pension calculation guide'}</span><span className="mt-1 block text-[11px] leading-5 text-[#718294]">{isAr ? 'شرح خدمة الاحتساب الافتراضي لدى المؤسسة' : 'How the SSC virtual pension calculation service works'}</span></span>
              <ExternalLink className="h-4 w-4 shrink-0 text-[#168BC5]" aria-hidden="true" />
            </a>
          </div>
        </section>
      )}

{roleSyncMessage && <p role="status" className="mt-2 text-[11px] leading-5 text-[#496477]">{roleSyncMessage}</p>}
      <section className="grid gap-3 rounded-2xl border border-[#E0E7EF] bg-white p-5 sm:grid-cols-3 sm:p-6">
        <div className="flex items-start gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F0F4F8] text-[#607286]"><Wallet className="h-4 w-4" /></span>
          <div><h3 className="text-xs font-bold text-[#10243A]">{isAr ? 'حساب SOCIVA' : 'SOCIVA account'}</h3><p className="mt-1 text-[11px] leading-5 text-[#718294]">{isAr ? 'تُحفظ نتائج الحاسبة ومقارنات التخطيط واختيار الصفة في حسابك عند تسجيل الدخول. سجل الأجور والتذكيرات يبقيان محليين على هذا الجهاز.' : 'Calculator results, planning comparisons, and your profile selection sync to your account when signed in. Wage history and checklist selections remain local to this device.'}</p></div>
        </div>
        <div className="flex items-start gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F0F4F8] text-[#607286]"><RefreshCw className="h-4 w-4" /></span>
          <div><h3 className="text-xs font-bold text-[#10243A]">{isAr ? 'يمكنك التغيير' : 'Flexible profile'}</h3><p className="mt-1 text-[11px] leading-5 text-[#718294]">{isAr ? 'غيّر صفتك لعرض مجموعة خدمات مختلفة.' : 'Change your profile to see a different set of services.'}</p></div>
        </div>
        <div className="flex items-start gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F0F4F8] text-[#607286]"><ShieldCheck className="h-4 w-4" /></span>
          <div><h3 className="text-xs font-bold text-[#10243A]">{isAr ? 'خصوصيتك مهمة' : 'Privacy matters'}</h3><p className="mt-1 text-[11px] leading-5 text-[#718294]">{isAr ? 'لا تدخل الرقم الوطني أو بيانات الدخول الحكومية.' : 'Do not enter your national ID or government login credentials.'}</p></div>
        </div>
      </section>
      <section className="space-y-4 rounded-2xl border border-[#DCE6EE] bg-white p-5 shadow-[0_4px_18px_rgba(16,36,58,0.035)] sm:p-6">
        <div className="space-y-1">
          <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#168BC5]">{isAr ? 'القنوات الرسمية' : 'OFFICIAL CHANNELS'}</p>
          <h2 className="text-lg font-bold text-[#10243A]">{isAr ? 'أنجز معاملاتك من مصدرها الرسمي' : 'Use the official source for your transactions'}</h2>
          <p className="text-xs leading-6 text-[#607286]">{isAr ? 'للاطلاع على بياناتك أو تنفيذ معاملة فعلية، انتقل إلى المؤسسة العامة للضمان الاجتماعي. SOCIVA لا تستقبل بيانات الدخول ولا تنفذ المعاملات نيابةً عنك.' : 'For personal records or real transactions, use the Social Security Corporation. SOCIVA does not collect your login details or submit transactions on your behalf.'}</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <a href="https://www.ssc.gov.jo/" target="_blank" rel="noreferrer" className="group flex min-h-[76px] items-center justify-between gap-3 rounded-xl border border-[#E0E7EF] bg-[#FBFDFF] p-4 transition-colors hover:border-[#A8C9DB] hover:bg-[#F4FAFD] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#168BC5]">
            <span><span className="block text-sm font-bold text-[#10243A]">{isAr ? 'موقع مؤسسة الضمان' : 'SSC official website'}</span><span className="mt-1 block text-[11px] text-[#718294]">{isAr ? 'الأخبار والتشريعات والخدمات' : 'News, legislation, and services'}</span></span>
            <ExternalLink className="h-4 w-4 shrink-0 text-[#168BC5]" aria-hidden="true" />
          </a>
          <a href="https://eservices.ssc.gov.jo/external/login" target="_blank" rel="noreferrer" className="group flex min-h-[76px] items-center justify-between gap-3 rounded-xl border border-[#E0E7EF] bg-[#FBFDFF] p-4 transition-colors hover:border-[#A8C9DB] hover:bg-[#F4FAFD] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#168BC5]">
            <span><span className="block text-sm font-bold text-[#10243A]">{isAr ? 'بوابة الخدمات الإلكترونية' : 'E-services portal'}</span><span className="mt-1 block text-[11px] text-[#718294]">{isAr ? 'الدخول إلى الخدمات الرسمية' : 'Access official online services'}</span></span>
            <ExternalLink className="h-4 w-4 shrink-0 text-[#168BC5]" aria-hidden="true" />
          </a>
        </div>
      </section>
      <section className="space-y-4 rounded-2xl border border-[#DCE6EE] bg-white p-5 shadow-[0_4px_18px_rgba(16,36,58,0.035)] sm:p-6">
        <div className="space-y-1"><p className="text-xs font-bold uppercase tracking-[0.12em] text-[#168BC5]">{isAr ? 'ملخص مساحتك' : 'YOUR OVERVIEW'}</p><h2 className="text-lg font-bold text-[#10243A]">{isAr ? 'نظرة سريعة على نشاطك' : 'A quick view of your activity'}</h2><p className="text-xs leading-6 text-[#607286]">{isAr ? 'يعرض هذا الملخص البيانات المحلية على هذا الجهاز فقط؛ وقد تظهر العناصر المحفوظة في حسابك داخل أدواتها. ليس سجلاً رسمياً لدى المؤسسة.' : 'This summary counts local information on this device only; account-saved items appear in their respective tools. It is not an official SSC record.'}</p></div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {[
            { label: isAr ? 'نتائج اشتراكات محفوظة محلياً' : 'Locally saved contribution results', value: savedCalculationsCount },
            { label: isAr ? 'مقارنات تخطيط محفوظة محلياً' : 'Locally saved planning comparisons', value: savedPlansCount },
            { label: isAr ? 'عناصر محفوظة في الحساب' : 'Items saved to your account', value: cloudSavedLoading ? '—' : cloudSavedCount },
            { label: isAr ? 'أشهر أجور مسجلة يدوياً' : 'Manually logged wage months', value: wageEntries.length },
          ].map((item) => <div key={item.label} className="rounded-xl bg-[#F4F8FB] p-4"><p className="text-2xl font-bold tabular-nums text-[#10243A]">{item.value}</p><p className="mt-1 text-xs text-[#607286]">{item.label}</p></div>)}
        </div>
      </section>

      <section className="space-y-4 rounded-2xl border border-[#DCE6EE] bg-white p-5 shadow-[0_4px_18px_rgba(16,36,58,0.035)] sm:p-6">
        <div className="space-y-1">
          <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#168BC5]">{isAr ? 'محفوظاتك' : 'YOUR SAVED ITEMS'}</p>
          <h2 className="text-lg font-bold text-[#10243A]">{isAr ? 'ارجع إلى حساباتك ومقارناتك السابقة' : 'Return to your saved calculations and plans'}</h2>
          <p className="text-xs leading-6 text-[#607286]">{isAr ? 'تظهر هنا النتائج والمقارنات التي حفظتها في حساب SOCIVA أو على هذا الجهاز. هذه تقديرات وأدوات تخطيط وليست سجلات رسمية لدى المؤسسة.' : 'Find calculations and comparisons saved to your SOCIVA account or this device. These are estimates and planning tools, not official SSC records.'}</p>
        </div>
        {savedHistoryMessage && <p role="status" className="rounded-xl bg-[#FFF9ED] px-3 py-2 text-xs text-[#8A6B32]">{savedHistoryMessage}</p>}
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="space-y-3 rounded-xl bg-[#F7FAFC] p-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-[#10243A]">{isAr ? 'نتائج حاسبة الاشتراكات' : 'Contribution calculations'}</h3>
              <span className="rounded-full bg-white px-2.5 py-1 text-[10px] font-semibold text-[#607286]">{savedContributionHistory.length}</span>
            </div>
            {savedContributionHistory.length ? savedContributionHistory.map((item) => (
              <div key={item.id} className="rounded-xl border border-[#E2EAF0] bg-white p-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-bold text-[#10243A]">{item.membershipType === MembershipType.VOLUNTARY_SUBSCRIBER ? (isAr ? 'مشترك اختيارياً' : 'Voluntary subscriber') : (isAr ? 'موظف' : 'Employee')}</p>
                    <p className="mt-1 text-[11px] text-[#718294]">{isAr ? 'الأجر' : 'Wage'}: {item.wageJOD.toFixed(2)} {isAr ? 'د.أ' : 'JOD'}</p>
                  </div>
                  <span className="rounded-full bg-[#EAF4F8] px-2 py-1 text-[10px] font-semibold text-[#176B87]">{item.source === 'account' ? (isAr ? 'حسابك' : 'Account') : (isAr ? 'هذا الجهاز' : 'This device')}</span>
                </div>
                <div className="mt-3 flex flex-wrap items-end justify-between gap-2">
                  <div><p className="text-[10px] text-[#718294]">{isAr ? 'الإجمالي الشهري المحفوظ' : 'Saved monthly total'}</p><p className="mt-1 text-sm font-bold tabular-nums text-[#10243A]">{item.monthlyTotalJOD.toFixed(2)} {isAr ? 'د.أ' : 'JOD'}</p></div>
                  <button type="button" onClick={() => onOpenCalculatorWith(item.membershipType, String(item.wageJOD))} className="rounded-lg bg-[#10243A] px-3 py-2 text-xs font-bold text-white transition hover:bg-[#183B59]">{isAr ? 'فتح الحاسبة' : 'Open calculator'}</button>
                </div>
                <p className="mt-2 text-[10px] text-[#8493A2]">{isAr ? 'تاريخ الحفظ' : 'Saved'}: {new Date(item.savedAt).toLocaleDateString(isAr ? 'ar-JO' : 'en-US')}</p>
              </div>
            )) : <p className="rounded-lg border border-dashed border-[#D5E0E9] bg-white p-4 text-xs text-[#718294]">{isAr ? 'لا توجد نتائج محفوظة بعد. احفظ نتيجة من حاسبة الاشتراكات لتظهر هنا.' : 'No saved results yet. Save a result from the contribution calculator to see it here.'}</p>}
          </div>
          <div className="space-y-3 rounded-xl bg-[#F7FAFC] p-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-[#10243A]">{isAr ? 'مقارنات التخطيط التقاعدي' : 'Retirement planning comparisons'}</h3>
              <span className="rounded-full bg-white px-2.5 py-1 text-[10px] font-semibold text-[#607286]">{savedPlannerHistory.length}</span>
            </div>
            {savedPlannerHistory.length ? savedPlannerHistory.map((item) => (
              <div key={item.id} className="rounded-xl border border-[#E2EAF0] bg-white p-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div><p className="text-xs font-bold text-[#10243A]">{item.title}</p><p className="mt-1 text-[10px] text-[#8493A2]">{isAr ? 'تاريخ الحفظ' : 'Saved'}: {new Date(item.savedAt).toLocaleDateString(isAr ? 'ar-JO' : 'en-US')}</p></div>
                  <span className="rounded-full bg-[#EAF4F8] px-2 py-1 text-[10px] font-semibold text-[#176B87]">{item.source === 'account' ? (isAr ? 'حسابك' : 'Account') : (isAr ? 'هذا الجهاز' : 'This device')}</span>
                </div>
                <div className="mt-3 flex justify-end"><button type="button" onClick={() => { try { window.localStorage.setItem('sociva_pending_planner_restore', item.id); } catch { /* Navigation remains available if storage is blocked. */ } onNavigate('planner'); }} className="rounded-lg bg-[#10243A] px-3 py-2 text-xs font-bold text-white transition hover:bg-[#183B59]">{isAr ? 'فتح المقارنة' : 'Open comparison'}</button></div>
              </div>
            )) : <p className="rounded-lg border border-dashed border-[#D5E0E9] bg-white p-4 text-xs text-[#718294]">{isAr ? 'لا توجد مقارنات محفوظة بعد. احفظ مقارنة من أداة التخطيط لتظهر هنا.' : 'No saved comparisons yet. Save a comparison in the planner to see it here.'}</p>}
          </div>
        </div>
      </section>

      {(role === 'employee' || role === 'voluntary_subscriber') && <section className="space-y-4 rounded-2xl border border-[#DCE6EE] bg-white p-5 shadow-[0_4px_18px_rgba(16,36,58,0.035)] sm:p-6">
        <div className="space-y-1"><p className="text-xs font-bold uppercase tracking-[0.12em] text-[#168BC5]">{isAr ? 'سجل الأجر الشخصي' : 'PERSONAL WAGE LOG'}</p><h2 className="text-lg font-bold text-[#10243A]">{isAr ? 'تابع الأجور التي تدخلها بنفسك' : 'Track wages you enter'}</h2><p className="text-xs leading-6 text-[#607286]">{isAr ? 'أدخل أجرك الشهري لأغراض التنظيم والمقارنة فقط. هذه البيانات يدوية وليست مستخرجة من سجلات الضمان.' : 'Enter monthly wages for personal organization only. These are manual entries, not retrieved from SSC records.'}</p></div>
        {wageEntries.length > 0 && <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl bg-[#F4F8FB] p-3"><p className="text-[10px] font-semibold text-[#718294]">{isAr ? 'متوسط الأجر المسجل' : 'Average logged wage'}</p><p className="mt-1 text-lg font-bold tabular-nums text-[#10243A]">{averageLoggedWage.toFixed(2)} <span className="text-xs font-medium">د.أ</span></p></div>
          <div className="rounded-xl bg-[#F4F8FB] p-3"><p className="text-[10px] font-semibold text-[#718294]">{isAr ? 'أعلى أجر مسجل' : 'Highest logged wage'}</p><p className="mt-1 text-lg font-bold tabular-nums text-[#10243A]">{highestLoggedWage.toFixed(2)} <span className="text-xs font-medium">د.أ</span></p></div>
          <div className="flex flex-wrap items-center gap-2 sm:justify-end"><button type="button" onClick={exportWageHistory} className="rounded-xl border border-[#C9DCE8] bg-white px-3 py-2.5 text-xs font-bold text-[#176B87] hover:bg-[#F4FAFD]">{isAr ? 'تصدير CSV' : 'Export CSV'}</button><button type="button" onClick={clearWageHistory} className="rounded-xl border border-[#E8D6D6] bg-white px-3 py-2.5 text-xs font-bold text-[#A04444] hover:bg-[#FFF8F8]">{isAr ? 'حذف السجل' : 'Clear history'}</button></div>
        </div>}
        <div className="grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
          <label className="space-y-1 text-xs font-semibold text-[#496477]"><span>{isAr ? 'الشهر' : 'Month'}</span><input type="month" value={wageMonth} onChange={(e) => setWageMonth(e.target.value)} className="w-full rounded-xl border border-[#D5E0E9] bg-white px-3 py-2.5 text-sm text-[#10243A]"/></label>
          <label className="space-y-1 text-xs font-semibold text-[#496477]"><span>{isAr ? 'الأجر الشهري (د.أ)' : 'Monthly wage (JOD)'}</span><input type="number" min="0.01" step="0.01" value={wageValue} onChange={(e) => setWageValue(e.target.value)} placeholder="1000" className="w-full rounded-xl border border-[#D5E0E9] bg-white px-3 py-2.5 text-sm text-[#10243A]"/></label>
          <button type="button" onClick={saveWageEntry} disabled={!wageValue || Number(wageValue) <= 0} className="rounded-xl bg-[#10243A] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#183B59] disabled:cursor-not-allowed disabled:opacity-40">{isAr ? 'حفظ الشهر' : 'Save month'}</button>
        </div>
        {wageEntries.length > 0 ? <div className="overflow-x-auto rounded-xl border border-[#E0E7EF]"><table className="w-full min-w-[420px] text-start text-xs"><thead className="bg-[#F4F8FB] text-[#496477]"><tr><th className="p-3 text-start">{isAr ? 'الشهر' : 'Month'}</th><th className="p-3 text-start">{isAr ? 'الأجر (د.أ)' : 'Wage (JOD)'}</th><th className="p-3 text-start">{role === 'voluntary_subscriber' ? (isAr ? 'قيمة الاشتراك الاختياري التوضيحية 17.5%' : 'Illustrative voluntary contribution 17.5%') : (isAr ? 'حصة الموظف التوضيحية 6.5%' : 'Illustrative employee share 6.5%')}</th><th className="p-3 text-start">{isAr ? 'استخدام الأجر' : 'Use wage'}</th><th className="p-3 text-start">{isAr ? 'إجراء' : 'Action'}</th></tr></thead><tbody>{wageEntries.map((entry) => <tr key={entry.month} className="border-t border-[#E8EEF3]"><td className="p-3 font-semibold text-[#10243A]">{entry.month}</td><td className="p-3 tabular-nums">{entry.wage.toFixed(2)}</td><td className="p-3 tabular-nums">{(entry.wage * wageShareRate).toFixed(2)}</td><td className="p-3"><button type="button" onClick={() => openCalculatorForWage(entry.wage)} className="inline-flex items-center gap-1 rounded-lg bg-[#EAF4F8] px-2.5 py-2 font-semibold text-[#176B87] hover:bg-[#DCEFF7]"><Calculator className="h-3.5 w-3.5" />{isAr ? 'احسب بهذا الأجر' : 'Calculate with wage'}</button></td><td className="p-3"><button type="button" onClick={() => { const next = wageEntries.filter((item) => item.month !== entry.month); setWageEntries(next); try { window.localStorage.setItem(WAGE_LOG_KEY, JSON.stringify(next)); } catch { /* Keep current session state. */ } }} className="font-semibold text-[#B04444] hover:underline">{isAr ? 'حذف' : 'Delete'}</button></td></tr>)}</tbody></table></div> : <p className="rounded-xl bg-[#F7FAFC] p-4 text-xs text-[#718294]">{isAr ? 'لم تضف أي أشهر بعد. ابدأ بإدخال شهر وأجر.' : 'No months added yet. Start by entering a month and wage.'}</p>}
        <p className="text-[11px] leading-5 text-[#8A6B32]">{role === 'voluntary_subscriber' ? (isAr ? 'النسبة 17.5% تخص اشتراك المشترك اختيارياً في فرع الشيخوخة والعجز والوفاة فقط، ولا تمثل إجمالي فروع الضمان. النسبة توضيحية وتحتاج إلى التحقق من التشريعات النافذة.' : 'The 17.5% rate applies to voluntary subscribers for the Old-Age, Disability and Death branch only; it does not represent all SSC branches. This is illustrative and should be verified against current legislation.') : (isAr ? 'النسبة 6.5% تخص حصة الموظف في فرع الشيخوخة والعجز والوفاة فقط، ولا تمثل إجمالي اقتطاعات الضمان.' : 'The 6.5% rate is the employee share for the Old-Age, Disability and Death branch only; it is not the total SSC deduction.')}</p>
      </section>}

      <section className="space-y-4 rounded-2xl border border-[#DCE6EE] bg-white p-5 shadow-[0_4px_18px_rgba(16,36,58,0.035)] sm:p-6">
        <div className="space-y-1"><p className="text-xs font-bold uppercase tracking-[0.12em] text-[#168BC5]">{isAr ? 'متابعتك الشخصية' : 'PERSONAL CHECKLIST'}</p><h2 className="text-lg font-bold text-[#10243A]">{isAr ? 'قائمة مهام بسيطة' : 'A simple task checklist'}</h2><p className="text-xs leading-6 text-[#607286]">{isAr ? 'علّم ما أنجزته؛ هذه قائمة متابعة يدوية وليست إشعارات أو تنبيهات تلقائية، وتُحفظ العلامات على هذا الجهاز فقط.' : 'Check off what you have reviewed. This is a manual checklist, not automatic notifications or alerts; selections are saved on this device only.'}</p></div>
        <div className="grid gap-2 sm:grid-cols-3">{(role === 'retiree' ? [isAr ? 'مراجعة دليل طلب التقاعد' : 'Review the retirement application guide', isAr ? 'تجهيز أسئلتي قبل التواصل مع المؤسسة' : 'Prepare questions before contacting the SSC', isAr ? 'استخدام بوابة المؤسسة الرسمية للمعاملات' : 'Use the official SSC portal for transactions'] : role === 'voluntary_subscriber' ? [isAr ? 'مراجعة الأجر الذي أدخلته' : 'Review my entered wage', isAr ? 'مراجعة مدة الاشتراك المسجلة لديّ' : 'Review my recorded contribution period', isAr ? 'التحقق من خيارات الاستمرار من المصادر الرسمية' : 'Verify continuation options with official sources'] : [isAr ? 'مراجعة الأجر المسجل' : 'Review entered wage', isAr ? 'مراجعة مدة الاشتراك' : 'Review contribution period', isAr ? 'الرجوع إلى المصادر الرسمية عند الحاجة' : 'Check official sources when needed']).map((label, index) => <label key={label} className="flex cursor-pointer items-start gap-3 rounded-xl border border-[#E0E7EF] p-3 text-xs leading-5 text-[#496477]"><input type="checkbox" checked={reminders[index]} onChange={() => toggleReminder(index)} className="mt-0.5 h-4 w-4 accent-[#168BC5]"/><span className={reminders[index] ? 'line-through opacity-60' : ''}>{label}</span></label>)}</div>
      </section>


      <section className="space-y-3 rounded-2xl border border-[#DCE6EE] bg-white p-5 shadow-[0_4px_18px_rgba(16,36,58,0.035)] sm:p-6">
        <div className="space-y-1"><p className="text-xs font-bold uppercase tracking-[0.12em] text-[#168BC5]">{isAr ? 'بياناتك وخصوصيتك' : 'YOUR DATA & PRIVACY'}</p><h2 className="text-lg font-bold text-[#10243A]">{isAr ? 'احتفظ بنسخة من بياناتك' : 'Keep a copy of your data'}</h2><p className="text-xs leading-6 text-[#607286]">{isAr ? 'نزّل نسخة من بياناتك المحلية على هذا الجهاز: الصفة وسجل الأجور والتذكيرات وأي حسابات أو مقارنات محفوظة محلياً. لا يشمل الملف العناصر المحفوظة في حسابك السحابي.' : 'Download a copy of local data on this device: profile selection, wage history, reminders, and any locally saved calculations or comparisons. Cloud-saved items are not included.'}</p></div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={exportMySocivaData} className="rounded-xl border border-[#C9DCE8] bg-[#F4FAFD] px-4 py-3 text-xs font-bold text-[#176B87] transition hover:bg-[#EAF4F8]">{isAr ? 'تنزيل نسخة بياناتي' : 'Download my data backup'}</button>
          <button type="button" onClick={() => backupInputRef.current?.click()} className="rounded-xl border border-[#C9DCE8] bg-white px-4 py-3 text-xs font-bold text-[#176B87] transition hover:bg-[#F4FAFD]">{isAr ? 'استعادة نسخة احتياطية' : 'Restore a backup'}</button>
          <input ref={backupInputRef} type="file" accept="application/json,.json" className="hidden" aria-label={isAr ? 'اختيار ملف النسخة الاحتياطية' : 'Choose backup file'} onChange={(event) => void importMySocivaData(event.target.files?.[0])} />
        </div>
        <details className="rounded-xl border border-[#F0DEDE] bg-[#FFFCFC] p-4">
          <summary className="cursor-pointer text-xs font-bold text-[#A04444] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A04444]">{isAr ? 'إعادة ضبط بياناتي التجريبية' : 'Reset my demo data'}</summary>
          <div className="mt-3 space-y-3">
            <p className="text-xs leading-6 text-[#7D6262]">{isAr ? 'هذا الإجراء يحذف البيانات المحفوظة محلياً في هذا المتصفح فقط. لا يحذف الموقع أو ملفات المشروع، ولا يؤثر على بيانات أي مستخدم آخر.' : 'This removes data saved locally in this browser only. It does not delete the website or project files, and it does not affect any other user.'}</p>
            <button type="button" onClick={clearAllLocalData} className="rounded-lg border border-[#E8D6D6] bg-white px-3 py-2 text-xs font-bold text-[#A04444] transition hover:bg-[#FFF3F3]">{isAr ? 'تأكيد إعادة ضبط بياناتي' : 'Confirm data reset'}</button>
          </div>
        </details>
        {backupMessage && <p role="status" className="rounded-xl bg-[#F4F8FB] p-3 text-xs text-[#496477]">{backupMessage}</p>}
      </section>

      <AccountPrivacySection isAr={isAr} />

      <p className="text-center text-[11px] leading-5 text-[#8493A2]">{isAr ? 'SOCIVA منصة مساعدة مستقلة، وليست موقعاً رسمياً أو نظاماً متصلاً بقاعدة بيانات المؤسسة العامة للضمان الاجتماعي.' : 'SOCIVA is an independent assistance platform, not an official website or a system connected to the Social Security Corporation database.'}</p>
      </div>
    </div>
  );
}