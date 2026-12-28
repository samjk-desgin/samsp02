import { useMemo, useState, type FormEvent } from 'react';
import { AlertCircle, CheckCircle2, Clock, Compass, ShieldCheck } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { assessPreliminaryEligibility } from '../engine/calculations';
import {
  GenderOption,
  InsuranceHistoryContext,
  MembershipType,
  type EligibilityAssessmentInput,
} from '../types/socialSecurity';

function parseJordanianDate(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return '';
  const match = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(trimmed);
  if (!match) return trimmed;
  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) return trimmed;
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

const EMPTY_INPUT: EligibilityAssessmentInput = {
  dateOfBirth: '',
  gender: GenderOption.UNSPECIFIED,
  membershipType: MembershipType.MANDATORY_EMPLOYEE,
  subscribedMonthsInput: '',
  actualServiceMonthsInput: '',
  insuranceHistory: InsuranceHistoryContext.STANDARD_GENERAL,
  serviceEnded: false,
  officiallyClassifiedHazardousOccupation: false,
  hazardousOccupationMonthsLast10YearsInput: '',
  actualServiceMonthsBefore20140301Input: '',
  firstCoverageDateInput: '',
};

interface RetirementAdvisorProps {
  onUsePlannerInputs?: (months: string, membershipType: MembershipType, wage: string, actualMonths: string, dateOfBirth: string, gender: GenderOption) => void;
}

export function RetirementAdvisor({ onUsePlannerInputs }: RetirementAdvisorProps) {
  const { language } = useLanguage();
  const ar = language === 'ar';
  const [input, setInput] = useState<EligibilityAssessmentInput>(EMPTY_INPUT);
  const [result, setResult] = useState<ReturnType<typeof assessPreliminaryEligibility> | null>(null);
  const [monthlyWage, setMonthlyWage] = useState('');
  const [dateOfBirthDisplay, setDateOfBirthDisplay] = useState('');
  const [firstCoverageDateDisplay, setFirstCoverageDateDisplay] = useState('');
  const update = <K extends keyof EligibilityAssessmentInput,>(key: K, value: EligibilityAssessmentInput[K]) => {
    setInput((current) => ({ ...current, [key]: value }));
    setResult(null);
  };
  const draft = useMemo(
    () => assessPreliminaryEligibility({ ...input, dateOfBirth: parseJordanianDate(dateOfBirthDisplay) ?? '' }),
    [input, dateOfBirthDisplay]
  );

  const parsedDob = parseJordanianDate(dateOfBirthDisplay) ?? '';
  const oldAgeThreshold = input.gender === GenderOption.MALE ? 60 : input.gender === GenderOption.FEMALE ? 55 : null;
  const oldAgeAgeMet = oldAgeThreshold !== null && result?.computedAgeYears !== null && result?.computedAgeYears !== undefined && result.computedAgeYears >= oldAgeThreshold;
  const oldAgeTotalMet = result?.subscribedMonths !== null && result?.subscribedMonths !== undefined && result.subscribedMonths >= 180;
  const oldAgeActualMet = result?.actualServiceMonths !== null && result?.actualServiceMonths !== undefined && result.actualServiceMonths >= 84;
  const wageTrimmed = monthlyWage.trim();
  const wageIsValid = /^\d+(\.\d{1,3})?$/.test(wageTrimmed) && Number.isFinite(Number(wageTrimmed)) && Number(wageTrimmed) > 0;
  const oldAgeReady = Boolean(result?.isInputValid && wageIsValid && oldAgeAgeMet && oldAgeTotalMet && oldAgeActualMet);
  const oldAgeServiceEnded = input.serviceEnded === true;
  const oldAgeMissingItems = [
    ...(!oldAgeAgeMet ? [{ ar: 'العمر: ' + (oldAgeThreshold === null ? 'يلزم تحديد الجنس' : oldAgeThreshold + ' سنة'), en: 'Age: ' + (oldAgeThreshold === null ? 'gender must be selected' : oldAgeThreshold + ' years') }] : []),
    ...(!oldAgeTotalMet ? [{ ar: 'إجمالي الاشتراكات: 180 شهراً على الأقل (المتاح: ' + (result?.subscribedMonths ?? 'غير محدد') + ').', en: 'Total contributions: at least 180 months (recorded: ' + (result?.subscribedMonths ?? 'not provided') + ').' }] : []),
    ...(!oldAgeActualMet ? [{ ar: 'الاشتراكات الفعلية: 84 شهراً على الأقل (المتاح: ' + (result?.actualServiceMonths ?? 'غير محدد') + ').', en: 'Actual contributions: at least 84 months (recorded: ' + (result?.actualServiceMonths ?? 'not provided') + ').' }] : []),
    ...(!oldAgeServiceEnded ? [{ ar: 'انتهاء الخدمة شرط لاستحقاق راتب تقاعد الشيخوخة.', en: 'Service must have ended to qualify for an old-age pension.' }] : []),
  ];
  const ageNow = result?.computedAgeYears ?? null;
  const actualNow = result?.actualServiceMonths ?? null;
  const genderKnown = input.gender !== GenderOption.UNSPECIFIED;
  const earlyFirstAgeMet = ageNow !== null && ageNow >= 50;
  const earlyFirstActualRequired = input.gender === GenderOption.MALE ? 252 : input.gender === GenderOption.FEMALE ? 228 : null;
  const earlyFirstActualMet = earlyFirstActualRequired !== null && actualNow !== null && actualNow >= earlyFirstActualRequired;
  const earlySecondAgeMet = ageNow !== null && ageNow >= 45;
  const earlySecondActualMet = actualNow !== null && actualNow >= 300;
  const earlyRouteFirstMet = earlyFirstAgeMet && earlyFirstActualMet;
  const earlyRouteSecondMet = earlySecondAgeMet && earlySecondActualMet;
  const earlyAgeAndMonthsMet = earlyRouteFirstMet || earlyRouteSecondMet;
  const hazardousMonths = Number(input.hazardousOccupationMonthsLast10YearsInput || 0);
  const hazardousPathChecks = [
    { label: ar ? 'انتهاء الخدمة' : 'Service has ended', met: input.serviceEnded === true },
    { label: ar ? 'العمر 45 سنة فأكثر' : 'Age 45 or older', met: ageNow !== null && ageNow >= 45 },
    { label: ar ? 'الاشتراكات الفعلية المطلوبة حسب الجنس' : 'Required actual contributions by gender', met: genderKnown && actualNow !== null && actualNow >= (input.gender === GenderOption.MALE ? 216 : 180) },
    { label: ar ? 'تصنيف المهنة رسمياً لدى الضمان' : 'Occupation officially classified by SSC', met: input.officiallyClassifiedHazardousOccupation === true },
    { label: ar ? '60 اشتراكاً خطراً خلال آخر 10 سنوات' : '60 hazardous contributions in the last 10 years', met: Number.isInteger(hazardousMonths) && hazardousMonths >= 60 && hazardousMonths <= 120 },
  ];
  const firstCoverageDate = input.firstCoverageDateInput || '';
  const transitionalAge = input.gender === GenderOption.MALE ? 55 : input.gender === GenderOption.FEMALE ? 52 : null;
  const transitionalActual = input.gender === GenderOption.MALE ? 252 : input.gender === GenderOption.FEMALE ? 228 : null;
  const transitionalNotApplicable = input.insuranceHistory === InsuranceHistoryContext.PRE_2009_TRANSITION ||
    Boolean(firstCoverageDate && firstCoverageDate <= '2019-10-01');
  const transitionalNeedsDate = !firstCoverageDate && !transitionalNotApplicable;
  const transitionalPathChecks = [
    { label: ar ? 'أول شمول بعد 1/10/2019' : 'First coverage after 1 Oct 2019', met: Boolean(firstCoverageDate && firstCoverageDate > '2019-10-01') },
    { label: ar ? 'العمر المطلوب للمسار الانتقالي' : 'Age threshold for transitional route', met: transitionalAge !== null && ageNow !== null && ageNow >= transitionalAge },
    { label: ar ? 'الاشتراكات الفعلية المطلوبة للمسار' : 'Actual contributions for transitional route', met: transitionalActual !== null && actualNow !== null && actualNow >= transitionalActual },
  ];

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setResult(draft);
  };

  const fieldClass = 'mt-1 w-full rounded-lg border border-[#CBD6E2] bg-white px-3 py-2.5 text-sm text-[#10243A] focus:border-[#176B87] focus:outline-none focus:ring-2 focus:ring-[#176B87]/15';
  const labelClass = 'block text-xs font-semibold text-[#30485E]';

  return (
    <section className="overflow-hidden rounded-2xl border border-[#CFE0EC] bg-white shadow-[0_8px_30px_rgba(16,36,58,0.06)]">
      <div className="bg-gradient-to-br from-[#10243A] to-[#176B87] px-5 py-6 text-white sm:px-7">
        <div className="flex items-center gap-2 text-sm font-semibold text-[#BDE7FF]">
          <Compass className="h-4 w-4" aria-hidden="true" />
          {ar ? 'أدوات التخطيط' : 'PLANNING TOOLS'}
        </div>
        <h2 className="mt-2 text-2xl font-extrabold">
          {ar ? 'مخطط التقاعد' : 'Retirement Planner'}
        </h2>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-white/80">
          {ar
            ? 'استعرض مسارك الحالي، ثم انقل أشهر الاشتراك والأجر إلى مقارنة السيناريوهات المستقبلية أدناه. فحص الأهلية صفحة مستقلة للتحقق من شروط الاستحقاق الحالية.'
            : 'Review your current path, then carry your contribution months and wage into the future-scenario comparison below. The Eligibility Check is a separate page for assessing current qualifying conditions.'}
        </p>
      </div>

      <form noValidate onSubmit={submit} className="space-y-5 p-5 sm:p-7">
        <div className="flex items-start gap-2 rounded-xl border border-[#DCE8F0] bg-[#F5FAFD] p-3 text-xs leading-relaxed text-[#40566B]">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#176B87]" aria-hidden="true" />
          <span>{ar
            ? 'للخصوصية: لا تدخل الرقم الوطني أو بيانات الدخول الحكومية. تُستخدم المدخلات هنا داخل المتصفح للتخطيط الإرشادي، ولا يوجد اتصال بسجل المؤسسة.'
            : 'Privacy: do not enter a National ID or government login details. Inputs are used in this browser for planning guidance; no SSC record is accessed.'}</span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <label className={labelClass}>
            {ar ? 'تاريخ الميلاد' : 'Date of birth'}
            <input className={fieldClass} type="text" inputMode="numeric" placeholder="DD/MM/YYYY" pattern="\d{1,2}/\d{1,2}/\d{4}" value={dateOfBirthDisplay} onChange={(e) => { setDateOfBirthDisplay(e.target.value); setResult(null); }} aria-label={ar ? 'تاريخ الميلاد باليوم ثم الشهر ثم السنة' : 'Date of birth in day, month, year order'} />
          </label>
          <label className={labelClass}>
            {ar ? 'الجنس لأغراض تطبيق شروط القانون' : 'Gender for statutory thresholds'}
            <select className={fieldClass} value={input.gender} onChange={(e) => update('gender', e.target.value as GenderOption)}>
              <option value={GenderOption.UNSPECIFIED}>{ar ? 'غير محدد' : 'Not specified'}</option>
              <option value={GenderOption.MALE}>{ar ? 'ذكر' : 'Male'}</option>
              <option value={GenderOption.FEMALE}>{ar ? 'أنثى' : 'Female'}</option>
            </select>
          </label>
          <label className={labelClass}>
            {ar ? 'مسار السجل التأميني' : 'Insurance history path'}
            <select className={fieldClass} value={input.insuranceHistory} onChange={(e) => update('insuranceHistory', e.target.value as InsuranceHistoryContext)}>
              <option value={InsuranceHistoryContext.STANDARD_GENERAL}>{ar ? 'شمول عام' : 'General coverage'}</option>
              <option value={InsuranceHistoryContext.PRE_2009_TRANSITION}>{ar ? 'شمول قبل 15/10/2009 (استثناء تاريخي للأجر)' : 'Coverage before 15/10/2009 (historical wage exception)'}</option>
              <option value={InsuranceHistoryContext.HAZARDOUS_OCCUPATION}>{ar ? 'مسار المهن الخطرة' : 'Hazardous-occupation path'}</option>
              <option value={InsuranceHistoryContext.DISABILITY_OR_WORK_INJURY}>{ar ? 'عجز أو إصابة عمل (خارج فحص التقاعد)' : 'Disability/work injury (outside retirement check)'}</option>
            </select>
          </label>
          <label className={labelClass}>
            {ar ? 'نوع الاشتراك' : 'Membership type'}
            <select className={fieldClass} value={input.membershipType} onChange={(e) => update('membershipType', e.target.value as MembershipType)}>
              <option value={MembershipType.MANDATORY_EMPLOYEE}>{ar ? 'موظف مشمول إلزامياً' : 'Mandatory employee'}</option>
              <option value={MembershipType.VOLUNTARY_SUBSCRIBER}>{ar ? 'مشترك اختيارياً' : 'Voluntary subscriber'}</option>
            </select>
          </label>
          <label className={labelClass}>
            {ar ? 'إجمالي أشهر الاشتراك المسجلة' : 'Total recorded contribution months'}
            <input className={fieldClass} type="number" min="0" max="900" step="1" inputMode="numeric" placeholder={ar ? 'مثال: 180' : 'e.g. 180'} value={input.subscribedMonthsInput} onChange={(e) => update('subscribedMonthsInput', e.target.value)} />
          </label>
          <label className={labelClass}>
            {ar ? 'أشهر الاشتراكات الفعلية' : 'Actual contribution months'}
            <input className={fieldClass} type="number" min="0" max="900" step="1" required inputMode="numeric" placeholder={ar ? 'مثال: 120' : 'e.g. 120'} value={input.actualServiceMonthsInput} onChange={(e) => update('actualServiceMonthsInput', e.target.value)} />
          </label>
          <label className={labelClass}>
            {ar ? 'الأجر الشهري الحالي (د.أ)' : 'Current monthly wage (JOD)'}
            <input className={fieldClass} type="number" min="0.01" step="0.001" value={monthlyWage} onChange={(e) => { setMonthlyWage(e.target.value); setResult(null); }} placeholder={ar ? 'مثال: 750' : 'e.g. 750'} aria-invalid={Boolean(result && !wageIsValid)} />
            {result && !wageIsValid && <p className="mt-1 text-xs font-semibold text-[#B42318]" role="alert">{ar ? 'يرجى إدخال أجر شهري موجب وصالح، دون ترك الحقل فارغاً أو إدخال قيمة سالبة.' : 'Enter a valid positive monthly wage; the field cannot be blank or negative.'}</p>}
          </label>
          <label className={labelClass}>
            {ar ? 'تاريخ أول شمول بالضمان (إن عُرف)' : 'First coverage date (if known)'}
            <input className={fieldClass} type="text" inputMode="numeric" placeholder="DD/MM/YYYY" pattern="\\d{1,2}/\\d{1,2}/\\d{4}" value={firstCoverageDateDisplay} onChange={(e) => { const display = e.target.value; setFirstCoverageDateDisplay(display); const parsed = parseJordanianDate(display); update('firstCoverageDateInput', parsed && /^\\d{4}-\\d{2}-\\d{2}$/.test(parsed) ? parsed : ''); }} aria-label={ar ? 'تاريخ أول شمول باليوم ثم الشهر ثم السنة' : 'First coverage date in day, month, year order'} />
          </label>
          <label className={labelClass}>
            {ar ? 'الاشتراكات الفعلية قبل 1/3/2014' : 'Actual contributions before 1 Mar 2014'}
            <input className={fieldClass} type="number" min="0" max="900" step="1" value={input.actualServiceMonthsBefore20140301Input || ''} onChange={(e) => update('actualServiceMonthsBefore20140301Input', e.target.value)} placeholder="0" />
          </label>
          {input.insuranceHistory === InsuranceHistoryContext.HAZARDOUS_OCCUPATION && (
            <>
              <label className={labelClass}>
                {ar ? 'أشهر العمل في المهنة الخطرة خلال آخر 10 سنوات' : 'Hazardous-occupation months in the last 10 years'}
                <input className={fieldClass} type="number" min="0" max="120" step="1" value={input.hazardousOccupationMonthsLast10YearsInput || ''} onChange={(e) => update('hazardousOccupationMonthsLast10YearsInput', e.target.value)} />
              </label>
              <label className="flex items-center gap-2 self-end text-xs font-semibold text-[#30485E]">
                <input type="checkbox" checked={Boolean(input.officiallyClassifiedHazardousOccupation)} onChange={(e) => update('officiallyClassifiedHazardousOccupation', e.target.checked)} className="h-4 w-4 accent-[#176B87]" />
                {ar ? 'المهنة مصنفة رسمياً لدى الضمان' : 'Occupation officially classified by SSC'}
              </label>
            </>
          )}
        </div>

        <label className="flex cursor-pointer items-center gap-2 text-sm text-[#30485E]">
          <input type="checkbox" checked={Boolean(input.serviceEnded)} onChange={(e) => update('serviceEnded', e.target.checked)} className="h-4 w-4 accent-[#176B87]" />
          {ar ? 'انتهت خدمتي / توقفت عن الاشتراك حالياً' : 'My employment/coverage has ended'}
        </label>

        <div className="flex flex-wrap items-center gap-3">
          <button type="submit" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#176B87] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#10243A]">
            <Compass className="h-4 w-4" aria-hidden="true" />
            {ar ? 'حلّل مساري التقاعدي' : 'Analyze my retirement path'}
          </button>
          <button type="button" onClick={() => { setInput(EMPTY_INPUT); setDateOfBirthDisplay(''); setResult(null); setMonthlyWage(''); }} className="min-h-11 rounded-lg border border-[#CBD6E2] px-4 py-2.5 text-sm font-semibold text-[#40566B] hover:bg-[#F4F7FA]">
            {ar ? 'مسح البيانات' : 'Clear inputs'}
          </button>
        </div>

        {result && (
          <div className="space-y-4 border-t border-[#E5EDF3] pt-5" aria-live="polite">
            <div className={`rounded-xl border p-4 ${result.isInputValid && wageIsValid ? 'border-[#BFE3DA] bg-[#F2FBF8]' : 'border-[#E6C98B] bg-[#FFFBEB]'}`}>
              <div className="flex items-center gap-2 font-bold text-[#10243A]">
                {result.isInputValid && wageIsValid ? <CheckCircle2 className="h-5 w-5 text-[#167A66]" /> : <AlertCircle className="h-5 w-5 text-[#9A6700]" />}
                {ar ? 'ملخص وضعك الحالي' : 'Your current position'}
              </div>
              <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
                <div><p className="text-xs text-[#607286]">{ar ? 'العمر المحسوب' : 'Calculated age'}</p><p className="mt-1 font-numeric text-lg font-bold text-[#10243A]">{result.computedAgeYears === null ? '—' : `${result.computedAgeYears} ${ar ? 'سنة' : 'years'}`}</p></div>
                <div><p className="text-xs text-[#607286]">{ar ? 'مدة الاشتراك' : 'Contribution period'}</p><p className="mt-1 font-numeric text-lg font-bold text-[#10243A]">{result.subscribedMonths === null ? '—' : `${result.subscribedMonths} ${ar ? 'شهر' : 'months'}`}</p></div>
                <div><p className="text-xs text-[#607286]">{ar ? 'الاشتراكات الفعلية' : 'Actual contributions'}</p><p className="mt-1 font-numeric text-lg font-bold text-[#10243A]">{result.actualServiceMonths === null ? '—' : `${result.actualServiceMonths} ${ar ? 'شهر' : 'months'}`}</p></div>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-[#30485E]">{result.isInputValid && wageIsValid
                ? (ar ? 'هذا تقييم أولي لمسارات التقاعد المدخلة. شروط تقاعد الشيخوخة معروضة بصورة مستقلة أدناه؛ وعدم بلوغ سن الشيخوخة لا يعني عدم انطباق التقاعد المبكر أو المهن الخطرة أو المسارات الانتقالية. يجب تأكيد السجل والشروط لدى المؤسسة.' : 'This is a preliminary review of the selected retirement paths. Old-age conditions are shown separately below; being below old-age age does not rule out early, hazardous-occupation or transitional routes. Confirm the record and conditions with SSC.')
                : (ar ? 'لا يمكن إكمال الفحص قبل تصحيح الحقول الناقصة أو غير الصالحة، بما فيها الأجر الشهري.' : 'The check cannot be completed until missing or invalid fields, including monthly wage, are corrected.')}</p>
            </div>

            <section className="rounded-xl border border-[#DCE4EC] p-4" aria-label={ar ? 'شروط تقاعد الشيخوخة' : 'Old-age retirement conditions'}>
              <h3 className="font-bold text-[#10243A]">{ar ? 'فحص شروط تقاعد الشيخوخة' : 'Old-age retirement conditions'}</h3>
              <p className="mt-1 text-xs text-[#607286]">{ar ? 'المادة 62/أ من القانون النافذ. هذا المسار مستقل عن التقاعد المبكر والمهن الخطرة والمسارات الانتقالية.' : 'Article 62(a) under the currently effective law. This route is separate from early retirement, hazardous work and transitional paths.'}</p>
              {!result.isInputValid && <p className="mt-3 text-sm font-semibold text-[#9E2424]" role="alert">{ar ? 'لا تعرض نتيجة أهلية قبل تصحيح البيانات المطلوبة.' : 'No eligibility outcome is shown until the invalid or missing inputs are corrected.'}</p>}
              {result.isInputValid && wageIsValid && <ul className="mt-3 grid gap-2 sm:grid-cols-3">
                {[
                  { label: ar ? 'العمر القانوني' : 'Statutory age', met: oldAgeAgeMet, value: oldAgeThreshold === null ? (ar ? 'يلزم تحديد الجنس' : 'Select gender') : oldAgeThreshold + ' ' + (ar ? 'سنة' : 'years'), observed: result.computedAgeYears === null ? '—' : result.computedAgeYears + ' ' + (ar ? 'سنة' : 'years') },
                  { label: ar ? 'إجمالي الاشتراكات' : 'Total contributions', met: oldAgeTotalMet, value: '180 ' + (ar ? 'شهراً' : 'months'), observed: result.subscribedMonths === null ? '—' : result.subscribedMonths + ' ' + (ar ? 'شهراً' : 'months') },
                  { label: ar ? 'الاشتراكات الفعلية' : 'Actual contributions', met: oldAgeActualMet, value: '84 ' + (ar ? 'شهراً' : 'months'), observed: result.actualServiceMonths === null ? '—' : result.actualServiceMonths + ' ' + (ar ? 'شهراً' : 'months') },
                ].map((item) => (
                  <li key={item.label} className="rounded-lg bg-[#F5F8FA] p-3 text-sm">
                    <div className="font-semibold text-[#30485E]">{item.label}</div>
                    <div className="mt-1 flex items-center gap-2 font-bold text-[#10243A]"><span aria-hidden="true">{item.met ? '✅' : '❌'}</span>{item.observed} / {item.value}</div>
                  </li>
                ))}
              </ul>}
              {result.isInputValid && wageIsValid && oldAgeReady ? (
                <div className="mt-3 rounded-lg border border-[#BFE3DA] bg-[#F2FBF8] p-3 text-sm font-semibold text-[#126B59]">
                  {ar ? 'تشير البيانات إلى استيفاء شروط العمر والاشتراكات لتقاعد الشيخوخة.' : 'You appear to meet the age and contribution conditions for old-age retirement.'}
                  <p className="mt-1 font-normal">{ar ? 'يبقى شرط انتهاء الخدمة، مع ضرورة مطابقة السجل وتأكيد الاستحقاق لدى المؤسسة العامة للضمان الاجتماعي.' : 'Service must also have ended, and the Social Security Corporation must verify the record and confirm entitlement.'}</p>
                </div>
              ) : result.isInputValid && wageIsValid ? <p className="mt-3 text-sm text-[#805B16]">{ar ? 'توجد شروط لم تتحقق بعد أو تحتاج إلى استكمال. هذا لا ينفي احتمال انطباق مسار تقاعد آخر.' : 'One or more old-age conditions are not yet met or need completion. This does not rule out another retirement route.'}</p> : null}
            </section>

            {result.isInputValid && wageIsValid && result.preliminaryRouteMatches.length > 0 && <div className="rounded-xl border border-[#DCE4EC] p-4">
              <h3 className="font-bold text-[#10243A]">{ar ? 'المسارات التي قد تنطبق مبدئياً' : 'Potential preliminary routes'}</h3>
              <ul className="mt-2 space-y-2 text-sm text-[#30485E]">{result.preliminaryRouteMatches.map((item, index) => <li key={index} className="flex gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#167A66]" /><span>{ar ? item.ar : item.en}</span></li>)}</ul>
            </div>}

            {result.isInputValid && wageIsValid && <section className="grid gap-3 lg:grid-cols-3" aria-label={ar ? 'المسارات الأخرى' : 'Other retirement routes'}>
              <div className="rounded-xl border border-[#DCE4EC] p-3">
                <h3 className="text-sm font-bold text-[#10243A]">{ar ? 'التقاعد المبكر العام · المادة 64/أ' : 'General early retirement · Article 64(a)'}</h3>
                <p className="mt-2 text-xs font-semibold text-[#40566B]">{ar ? 'بعد انتهاء الخدمة، يكفي تحقق أحد البديلين التاليين:' : 'After service ends, either of the following alternatives must be met:'}</p>
                <div className="mt-2 rounded-lg bg-[#F5F8FA] p-2.5">
                  <p className="text-xs font-bold text-[#30485E]">{ar ? 'البديل الأول' : 'Alternative 1'}</p>
                  <ul className="mt-1 space-y-1 text-xs text-[#40566B]">
                    <li>{earlyFirstAgeMet ? '✅' : '❌'} {ar ? 'العمر: 50 سنة فأكثر (الحالي: ' + (ageNow ?? 'غير محدد') + ')' : 'Age: 50 or older (current: ' + (ageNow ?? 'not provided') + ')'}</li>
                    <li>{earlyFirstActualMet ? '✅' : '❌'} {ar ? 'الاشتراكات الفعلية: ' + (earlyFirstActualRequired === null ? '252 للذكر أو 228 للأنثى' : earlyFirstActualRequired + ' شهراً') + ' على الأقل (المتاح: ' + (actualNow ?? 'غير محدد') + ')' : 'Actual contributions: at least ' + (earlyFirstActualRequired === null ? '252 (male) or 228 (female)' : earlyFirstActualRequired + ' months') + ' (recorded: ' + (actualNow ?? 'not provided') + ')'}</li>
                  </ul>
                </div>
                <div className="mt-2 rounded-lg bg-[#F5F8FA] p-2.5">
                  <p className="text-xs font-bold text-[#30485E]">{ar ? 'البديل الثاني' : 'Alternative 2'}</p>
                  <ul className="mt-1 space-y-1 text-xs text-[#40566B]">
                    <li>{earlySecondAgeMet ? '✅' : '❌'} {ar ? 'العمر: 45 سنة فأكثر (الحالي: ' + (ageNow ?? 'غير محدد') + ')' : 'Age: 45 or older (current: ' + (ageNow ?? 'not provided') + ')'}</li>
                    <li>{earlySecondActualMet ? '✅' : '❌'} {ar ? 'الاشتراكات الفعلية: 300 شهر على الأقل (المتاح: ' + (actualNow ?? 'غير محدد') + ')' : 'Actual contributions: at least 300 months (recorded: ' + (actualNow ?? 'not provided') + ')'}</li>
                  </ul>
                </div>
                <p className={`mt-2 text-xs font-semibold ${input.serviceEnded && earlyAgeAndMonthsMet ? 'text-[#126B59]' : 'text-[#805B16]'}`}>{input.serviceEnded && earlyAgeAndMonthsMet ? (ar ? 'تطابق أولي للشروط؛ يلزم تأكيد المؤسسة.' : 'Preliminary match; SSC confirmation is required.') : (ar ? 'تحقق من انتهاء الخدمة ومن استيفاء أحد البديلين.' : 'Confirm service termination and at least one qualifying alternative.')}</p>
              </div>
              <div className="rounded-xl border border-[#DCE4EC] p-3">
                <h3 className="text-sm font-bold text-[#10243A]">{ar ? 'المهن الخطرة · المادة 64/ج' : 'Hazardous occupations · Article 64(c)'}</h3>
                {input.insuranceHistory !== InsuranceHistoryContext.HAZARDOUS_OCCUPATION
                  ? <p className="mt-2 text-sm font-semibold text-[#607286]">{ar ? 'لا ينطبق على مسار السجل المحدد.' : 'Not applicable to the selected insurance-history path.'}</p>
                  : <>
                    <ul className="mt-2 space-y-1.5 text-xs text-[#40566B]">{hazardousPathChecks.map((check) => <li key={check.label}>{check.met ? '✅' : '❌'} {check.label}</li>)}</ul>
                    <p className={`mt-2 text-xs font-semibold ${hazardousPathChecks.every((check) => check.met) ? 'text-[#126B59]' : 'text-[#805B16]'}`}>{hazardousPathChecks.every((check) => check.met) ? (ar ? 'تطابق أولي للشروط؛ يلزم تأكيد المؤسسة.' : 'Preliminary match; SSC confirmation is required.') : (ar ? 'توجد شروط ناقصة أو غير مثبتة لهذا المسار.' : 'Some conditions are missing or unverified for this route.')}</p>
                  </>}
              </div>
              <div className="rounded-xl border border-[#DCE4EC] p-3">
                <h3 className="text-sm font-bold text-[#10243A]">{ar ? 'المسار الانتقالي · المادة 64/ح' : 'Transitional route · Article 64(h)'}</h3>
                {transitionalNotApplicable
                  ? <p className="mt-2 text-sm font-semibold text-[#607286]">{ar ? 'لا ينطبق على تاريخ الشمول المحدد.' : 'Not applicable to the entered first-coverage date.'}</p>
                  : transitionalNeedsDate
                    ? <p className="mt-2 text-sm text-[#805B16]">{ar ? 'يرجى إدخال تاريخ أول شمول لتحديد انطباق هذا المسار.' : 'Enter the first coverage date to determine whether this route applies.'}</p>
                    : <>
                      <ul className="mt-2 space-y-1.5 text-xs text-[#40566B]">{transitionalPathChecks.map((check) => <li key={check.label}>{check.met ? '✅' : '❌'} {check.label}</li>)}</ul>
                      <p className={`mt-2 text-xs font-semibold ${transitionalPathChecks.every((check) => check.met) ? 'text-[#126B59]' : 'text-[#805B16]'}`}>{transitionalPathChecks.every((check) => check.met) ? (ar ? 'تطابق أولي للشروط؛ يلزم تأكيد المؤسسة.' : 'Preliminary match; SSC confirmation is required.') : (ar ? 'توجد شروط ناقصة أو غير مثبتة لهذا المسار.' : 'Some conditions are missing or unverified for this route.')}</p>
                    </>}
              </div>
            </section>}
            {result.isInputValid && wageIsValid && input.insuranceHistory === InsuranceHistoryContext.PRE_2009_TRANSITION && <p className="rounded-lg border border-[#DCE4EC] bg-[#F5F8FA] p-3 text-xs text-[#40566B]">{ar ? 'تنبيه: الشمول قبل 15/10/2009 يرتبط باستثناء تاريخي لسقف الأجر، وليس مسار تقاعد مستقلاً.' : 'Note: coverage before 15 Oct 2009 relates to a historical wage-ceiling exception, not a separate retirement route.'}</p>}
            {result.isInputValid && wageIsValid && input.insuranceHistory === InsuranceHistoryContext.DISABILITY_OR_WORK_INJURY && <p className="rounded-lg border border-[#E8D9B7] bg-[#FFFBF2] p-3 text-xs text-[#6D5832]">{ar ? 'حالات العجز وإصابة العمل خارج نطاق فحص التقاعد هذا؛ لا تُصنّف هنا بالقبول أو الرفض.' : 'Disability and work-injury claims are outside this retirement check and are not approved or denied here.'}</p>}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-[#DCE4EC] p-4">
                <h3 className="font-bold text-[#10243A]">{ar ? 'ما يبدو مستوفى' : 'Conditions that appear met'}</h3>
                {result.isInputValid && wageIsValid && result.satisfiedConditions.length ? <ul className="mt-2 space-y-2 text-sm text-[#30485E]">{result.satisfiedConditions.map((item, index) => {
                  const isMislabelledBalance = item.ar.includes('تسجيل رصيد اشتراكات فعلي') || item.en.includes('Active contribution history recorded');
                  const corrected = isMislabelledBalance
                    ? { ar: 'تسجيل ' + (result.actualServiceMonths ?? 0) + ' شهراً من الاشتراكات الفعلية.', en: (result.actualServiceMonths ?? 0) + ' actual contribution months recorded.' }
                    : item;
                  return <li key={index} className="flex gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#167A66]" /><span>{ar ? corrected.ar : corrected.en}</span></li>;
                })}</ul> : <p className="mt-2 text-sm text-[#607286]">{ar ? 'لا توجد شروط مؤكدة من البيانات المدخلة بعد.' : 'No conditions can be confirmed from the current inputs yet.'}</p>}
              </div>
              <div className="rounded-xl border border-[#DCE4EC] p-4">
                <h3 className="font-bold text-[#10243A]">{ar ? 'نواقص مسار تقاعد الشيخوخة فقط' : 'Missing items for the old-age route only'}</h3>
                {result.isInputValid && wageIsValid && oldAgeMissingItems.length > 0
                  ? <ul className="mt-2 space-y-2 text-sm text-[#805B16]">{oldAgeMissingItems.map((item, index) => <li key={index} className="flex gap-2"><Clock className="mt-0.5 h-4 w-4 shrink-0" /><span>{ar ? item.ar : item.en}</span></li>)}</ul>
                  : result.isInputValid && wageIsValid && oldAgeReady && oldAgeServiceEnded
                    ? <p className="mt-2 text-sm text-[#126B59]">{ar ? 'لا توجد نواقص ظاهرة في مسار تقاعد الشيخوخة ضمن البيانات المدخلة.' : 'No missing items are apparent for the old-age retirement route in the entered data.'}</p>
                    : <p className="mt-2 text-sm text-[#607286]">{ar ? 'لا يمكن تحديد نواقص مسار الشيخوخة قبل تصحيح البيانات المطلوبة.' : 'Old-age route gaps cannot be assessed until required inputs are valid.'}</p>}
              </div>
            </div>

            {result.specialCalculationNotes.length > 0 && <div className="rounded-xl border border-[#E6C98B] bg-[#FFFBEB] p-4">
              <h3 className="font-bold text-[#664B19]">{ar ? 'ملاحظات مهمة على حالتك' : 'Important notes for your case'}</h3>
              <ul className="mt-2 list-disc space-y-1 ps-5 text-sm text-[#664B19]">{result.specialCalculationNotes.map((item, index) => <li key={index}>{ar ? item.ar : item.en}</li>)}</ul>
            </div>}

            {onUsePlannerInputs && result.isInputValid && wageIsValid && (
              <button type="button" onClick={() => onUsePlannerInputs(input.subscribedMonthsInput, input.membershipType, monthlyWage, input.actualServiceMonthsInput, parsedDob, input.gender)} className="inline-flex min-h-10 items-center justify-center rounded-lg border border-[#176B87] px-4 py-2 text-sm font-bold text-[#176B87] hover:bg-[#F2FAFD]">
                {ar ? 'استخدم بياناتي في مقارنة السيناريوهات أدناه' : 'Use my details in the scenario comparison below'}
              </button>
            )}
            <p className="text-xs leading-relaxed text-[#607286]">
              {ar
                ? 'هذا تحليل أولي مبني على البيانات المدخلة وقواعد مبرمجة محددة. لا يضمن الاستحقاق ولا يحسب راتب التقاعد، ولا يغطي جميع الأحكام الانتقالية أو الاستثناءات. يجب مطابقة كشف الاشتراكات والوثائق مع المؤسسة العامة للضمان الاجتماعي.'
                : 'This is a preliminary analysis based on your inputs and a defined set of programmed rules. It does not guarantee entitlement or calculate a pension, and it does not cover every transitional provision or exception. Confirm your contribution statement and documents with the Social Security Corporation.'}
            </p>
          </div>
        )}
      </form>
    </section>
  );
}
