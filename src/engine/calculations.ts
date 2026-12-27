import {
  ACTIVE_CONTRIBUTION_RULES,
  ELIGIBILITY_PLAUSIBILITY_BOUNDS,
  ELIGIBILITY_RULE_DEFINITIONS,
  OFFICIAL_LEGAL_SOURCES,
} from '../config/socialSecurityRules';
import {
  BilingualText,
  ContributionCalculationResult,
  ContributionRuleSet,
  EligibilityAssessmentInput,
  EligibilityAssessmentResult,
  EligibilityConditionCheck,
  EligibilityValidationErrorCode,
  GenderOption,
  InsuranceHistoryContext,
  MembershipType,
  MonthsValidationResult,
  RetirementScenarioInput,
  RetirementScenarioProjection,
  ScenarioComparisonResult,
  ScenarioValidationErrorCode,
  WageValidationResult,
  WageCeilingTreatment,
} from '../types/socialSecurity';

const MAX_SAFE_MONTHLY_WAGE_JOD = 100_000_000;

export function roundToCurrency(value: number): number {
  return Math.round((value + Number.EPSILON) * 1000) / 1000;
}

export function roundToDisplayDecimals(
  value: number,
  fractionDigits = 2
): number {
  if (!Number.isFinite(value)) return 0;
  const factor = 10 ** fractionDigits;
  const rounded =
    Math.round((Math.abs(value) + Number.EPSILON) * factor) / factor;
  if (rounded === 0) return 0;
  return value < 0 ? -rounded : rounded;
}

export function formatDisplayNumber(
  value: number,
  fractionDigits = 2
): string {
  const rounded = roundToDisplayDecimals(value, fractionDigits);
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(rounded);
}

export function formatSignedDisplayAmount(
  value: number,
  suffix: string,
  fractionDigits = 2
): string {
  const rounded = roundToDisplayDecimals(value, fractionDigits);
  const prefix = rounded > 0 ? '+' : '';
  return `${prefix}${formatDisplayNumber(rounded, fractionDigits)} ${suffix}`;
}

export function isValidYearMonth(value: string): boolean {
  if (!/^\d{4}-\d{2}$/.test(value)) return false;
  const [yearPart, monthPart] = value.split('-').map(Number);
  return Number.isInteger(yearPart) && yearPart >= 1900 && yearPart <= 2120 &&
    Number.isInteger(monthPart) && monthPart >= 1 && monthPart <= 12;
}

export function getContributionDisplayDecimals(
  result: ContributionCalculationResult
): 2 | 3 {
  const valuesToCheck = [
    result.enteredMonthlyWageJOD,
    result.monthlyInsuredWageJOD,
    roundToCurrency(result.monthlyInsuredWageJOD * 12),
    result.monthlyEmployeeContributionJOD,
    result.monthlyEmployerContributionJOD,
    result.monthlyTotalContributionJOD,
    result.annualEmployeeContributionJOD,
    result.annualEmployerContributionJOD,
    result.annualTotalContributionJOD,
  ];

  const needsThreeDecimals = valuesToCheck.some(
    (val) => Math.abs(roundToCurrency(val) - roundToDisplayDecimals(val, 2)) > 1e-6
  );

  return needsThreeDecimals ? 3 : 2;
}

export function formatJodAmount(
  value: number,
  language: 'ar' | 'en',
  fractionDigits: 2 | 3 = 2
): string {
  const formatted = formatDisplayNumber(value, fractionDigits);
  return language === 'ar' ? `${formatted} د.أ` : `${formatted} JOD`;
}

export function validateMonthlyWageInput(
  rawInput: string,
  rules: ContributionRuleSet = ACTIVE_CONTRIBUTION_RULES
): WageValidationResult {
  const trimmed = rawInput.trim();

  if (trimmed === '') {
    return {
      isValid: false,
      errorCode: 'EMPTY_INPUT',
      parsedWageJOD: null,
      largeWageAdvisory: false,
    };
  }

  // Reject non-numeric strings, scientific notation tricks, or multiple decimals cleanly
  if (!/^-?\d+(\.\d+)?$/.test(trimmed)) {
    return {
      isValid: false,
      errorCode: 'INVALID_NUMBER',
      parsedWageJOD: null,
      largeWageAdvisory: false,
    };
  }

  const parsed = Number(trimmed);

  if (!Number.isFinite(parsed) || Number.isNaN(parsed)) {
    return {
      isValid: false,
      errorCode: 'INVALID_NUMBER',
      parsedWageJOD: null,
      largeWageAdvisory: false,
    };
  }

  if (parsed < 0) {
    return {
      isValid: false,
      errorCode: 'NEGATIVE_WAGE',
      parsedWageJOD: null,
      largeWageAdvisory: false,
    };
  }

  if (parsed === 0) {
    return {
      isValid: false,
      errorCode: 'ZERO_WAGE',
      parsedWageJOD: null,
      largeWageAdvisory: false,
    };
  }

  if (parsed > MAX_SAFE_MONTHLY_WAGE_JOD) {
    return {
      isValid: false,
      errorCode: 'EXCEEDS_COMPUTABLE_RANGE',
      parsedWageJOD: null,
      largeWageAdvisory: false,
    };
  }

  // Enforce 3-decimal Jordanian fils precision so entered wages are never silently rounded
  if (!/^\d+(\.\d{1,3})?$/.test(trimmed)) {
    return {
      isValid: false,
      errorCode: 'SUB_FILS_PRECISION',
      parsedWageJOD: null,
      largeWageAdvisory: false,
    };
  }

  // At 3-decimal fils precision, wages below 0.01 JOD yield 0.000 JOD for positive branch rates (e.g., 6.5%)
  if (parsed < 0.01) {
    return {
      isValid: false,
      errorCode: 'BELOW_FILS_COMPUTABLE_MINIMUM',
      parsedWageJOD: null,
      largeWageAdvisory: false,
    };
  }

  return {
    isValid: true,
    errorCode: null,
    parsedWageJOD: parsed,
    largeWageAdvisory: parsed > rules.largeWageNoticeThresholdJOD,
  };
}

export function validateSubscribedMonthsInput(
  rawInput: string,
  maxMonths = 900
): MonthsValidationResult {
  const trimmed = rawInput.trim();

  if (trimmed === '') {
    return { isValid: false, errorCode: 'EMPTY_MONTHS', parsedMonths: null };
  }

  if (!/^-?\d+$/.test(trimmed)) {
    return { isValid: false, errorCode: 'INVALID_MONTHS', parsedMonths: null };
  }

  const parsed = Number(trimmed);
  if (!Number.isSafeInteger(parsed)) {
    return { isValid: false, errorCode: 'INVALID_MONTHS', parsedMonths: null };
  }

  if (parsed < 0) {
    return { isValid: false, errorCode: 'NEGATIVE_MONTHS', parsedMonths: null };
  }

  if (parsed > maxMonths) {
    return { isValid: false, errorCode: 'EXCESSIVE_MONTHS', parsedMonths: null };
  }

  return { isValid: true, errorCode: null, parsedMonths: parsed };
}

export function calculateContributions(
  membershipType: MembershipType,
  monthlyWageJOD: number,
  rules: ContributionRuleSet = ACTIVE_CONTRIBUTION_RULES,
  wageCeilingTreatment: WageCeilingTreatment = 'standard'
): ContributionCalculationResult {
  if (!Number.isFinite(monthlyWageJOD) || monthlyWageJOD <= 0) {
    throw new Error('Monthly insured wage must be a positive finite number.');
  }

  const roundedWage = roundToCurrency(monthlyWageJOD);
  if (Math.abs(monthlyWageJOD - roundedWage) > 1e-9 || roundedWage < 0.01) {
    throw new Error(
      'Monthly insured wage must use at most 3 decimal places (fils precision) and be at least 0.01 JOD.'
    );
  }

  const isMandatory = membershipType === MembershipType.MANDATORY_EMPLOYEE;
  const wageCeilingApplied = isMandatory && wageCeilingTreatment === 'standard' &&
    rules.statutoryWageCeilingJOD !== null && roundedWage > rules.statutoryWageCeilingJOD;
  const insuredWage = wageCeilingApplied ? rules.statutoryWageCeilingJOD! : roundedWage;

  const employeeRate = isMandatory
    ? rules.mandatoryEmployeeOldAgeDisabilityDeathRate
    : rules.voluntarySubscriberOldAgeDisabilityDeathRate;

  const employerRate = isMandatory
    ? rules.mandatoryEmployerOldAgeDisabilityDeathRate
    : 0;

  const totalRate = roundToCurrency(employeeRate + employerRate);

  const monthlyEmployeeContributionJOD = roundToCurrency(insuredWage * employeeRate);
  const monthlyEmployerContributionJOD = roundToCurrency(insuredWage * employerRate);
  const monthlyTotalContributionJOD = roundToCurrency(
    monthlyEmployeeContributionJOD + monthlyEmployerContributionJOD
  );

  if (
    (employeeRate > 0 && monthlyEmployeeContributionJOD <= 0) ||
    (employerRate > 0 && monthlyEmployerContributionJOD <= 0) ||
    monthlyTotalContributionJOD <= 0
  ) {
    throw new Error(
      'Monthly insured wage is too small to yield non-zero contributions at 3-decimal fils precision.'
    );
  }

  const annualEmployeeContributionJOD = roundToCurrency(monthlyEmployeeContributionJOD * 12);
  const annualEmployerContributionJOD = roundToCurrency(monthlyEmployerContributionJOD * 12);
  const annualTotalContributionJOD = roundToCurrency(monthlyTotalContributionJOD * 12);

  return {
    membershipType,
    enteredMonthlyWageJOD: roundedWage,
    monthlyInsuredWageJOD: insuredWage,
    wageCeilingApplied,
    wageCeilingTreatment,
    employeeRate,
    employerRate,
    totalRate,
    monthlyEmployeeContributionJOD,
    monthlyEmployerContributionJOD,
    monthlyTotalContributionJOD,
    annualEmployeeContributionJOD,
    annualEmployerContributionJOD,
    annualTotalContributionJOD,
    largeWageAdvisory: wageCeilingApplied,
    ruleMetadata: {
      ruleId: rules.ruleId,
      effectiveDate: rules.effectiveDate,
      branchScope: rules.branchScope,
      otherBranchesIncluded: rules.otherBranchesIncluded,
      sourceReference: rules.sourceReference,
      // Figures are informational; category-specific applicability still needs official confirmation.
      wageCeilingStatus: 'pending_legal_verification',
      minimumWageStatus: 'pending_legal_verification',
    },
  };
}

export interface StandardMandatoryBranchContribution {
  key: 'oadd' | 'work-injury' | 'maternity' | 'unemployment';
  employeeRate: number;
  employerRate: number;
  monthlyEmployee: number;
  monthlyEmployer: number;
}

/**
 * Standard private-sector mandatory contribution branches.
 * Category- and establishment-specific statutory exceptions are not applied here.
 */
export function calculateStandardMandatoryBranchBreakdown(
  monthlyInsuredWageJOD: number
): StandardMandatoryBranchContribution[] {
  if (!Number.isFinite(monthlyInsuredWageJOD) || monthlyInsuredWageJOD <= 0) {
    throw new Error('Monthly insured wage must be a positive finite number.');
  }
  const branches = [
    { key: 'oadd' as const, employeeRate: 0.065, employerRate: 0.11 },
    { key: 'work-injury' as const, employeeRate: 0, employerRate: 0.02 },
    { key: 'maternity' as const, employeeRate: 0, employerRate: 0.0075 },
    { key: 'unemployment' as const, employeeRate: 0.01, employerRate: 0.005 },
  ];
  return branches.map((branch) => ({
    ...branch,
    monthlyEmployee: roundToCurrency(monthlyInsuredWageJOD * branch.employeeRate),
    monthlyEmployer: roundToCurrency(monthlyInsuredWageJOD * branch.employerRate),
  }));
}

export function computeAgeParts(
  dateOfBirthISO: string,
  referenceDate: Date = new Date()
): { years: number; monthsRemainder: number } | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateOfBirthISO)) {
    return null;
  }

  const [yStr, mStr, dStr] = dateOfBirthISO.split('-');
  const birthYear = Number(yStr);
  const birthMonth = Number(mStr);
  const birthDay = Number(dStr);

  const dob = new Date(Date.UTC(birthYear, birthMonth - 1, birthDay));
  if (
    dob.getUTCFullYear() !== birthYear ||
    dob.getUTCMonth() !== birthMonth - 1 ||
    dob.getUTCDate() !== birthDay
  ) {
    return null;
  }

  // Eligibility is evaluated against the user's local calendar date, not the UTC date.
  const refYear = referenceDate.getFullYear();
  const refMonth = referenceDate.getMonth() + 1;
  const refDay = referenceDate.getDate();

  let totalMonths = (refYear - birthYear) * 12 + (refMonth - birthMonth);
  if (refDay < birthDay) {
    totalMonths -= 1;
  }

  if (totalMonths < 0) {
    return { years: -1, monthsRemainder: 0 };
  }

  return {
    years: Math.floor(totalMonths / 12),
    monthsRemainder: totalMonths % 12,
  };
}

export function assessPreliminaryEligibility(
  input: EligibilityAssessmentInput
): EligibilityAssessmentResult {
  const refDate = input.referenceDate ?? new Date();
  const validationErrors: EligibilityValidationErrorCode[] = [];
  const missingRequirements: BilingualText[] = [];
  const satisfiedConditions: BilingualText[] = [];
  const unsatisfiedConditions: BilingualText[] = [];
  const usesStandardOldAgeThresholds =
    input.insuranceHistory === InsuranceHistoryContext.STANDARD_GENERAL ||
    input.insuranceHistory === InsuranceHistoryContext.PRE_2009_TRANSITION;

  let computedAgeYears: number | null = null;
  let computedAgeMonthsRemainder: number | null = null;

  if (!input.dateOfBirth.trim()) {
    validationErrors.push('MISSING_DOB');
    missingRequirements.push({
      ar: 'تاريخ الميلاد مطلوب لحساب العمر الفعلي عند التقييم.',
      en: 'Date of birth is required to compute actual age at evaluation.',
    });
  } else {
    const ageParts = computeAgeParts(input.dateOfBirth.trim(), refDate);
    if (!ageParts) {
      validationErrors.push('INVALID_DOB');
      unsatisfiedConditions.push({
        ar: 'صيغة تاريخ الميلاد المدخلة غير صالحة.',
        en: 'The entered date of birth is not a valid calendar date.',
      });
    } else if (ageParts.years < 0) {
      validationErrors.push('FUTURE_DOB');
      unsatisfiedConditions.push({
        ar: 'تاريخ الميلاد يقع في المستقبل ولا يثبت عمراً تأمينياً صالحاً.',
        en: 'Date of birth is in the future and does not establish an insurable age.',
      });
    } else if (ageParts.years > ELIGIBILITY_PLAUSIBILITY_BOUNDS.maxPlausibleAgeYears) {
      validationErrors.push('UNREALISTIC_DOB');
      unsatisfiedConditions.push({
        ar: `تاريخ الميلاد المدخل ينتج عمراً غير واقعي (${ageParts.years} سنة > ${ELIGIBILITY_PLAUSIBILITY_BOUNDS.maxPlausibleAgeYears} سنة).`,
        en: `The entered date of birth yields an unrealistic age (${ageParts.years} years > ${ELIGIBILITY_PLAUSIBILITY_BOUNDS.maxPlausibleAgeYears} years).`,
      });
    } else {
      computedAgeYears = ageParts.years;
      computedAgeMonthsRemainder = ageParts.monthsRemainder;
      if (ageParts.years < ELIGIBILITY_PLAUSIBILITY_BOUNDS.youngAgeAdvisoryThresholdYears) {
        missingRequirements.push({
          ar: `العمر المحسوب (${ageParts.years} سنة) أقل من عمر العمل المعتاد (${ELIGIBILITY_PLAUSIBILITY_BOUNDS.youngAgeAdvisoryThresholdYears} عاماً كمرجع استرشادي غير ملزم).`,
          en: `Calculated age (${ageParts.years} years) is below the general advisory employment-age cue of ${ELIGIBILITY_PLAUSIBILITY_BOUNDS.youngAgeAdvisoryThresholdYears} years.`,
        });
      } else {
        satisfiedConditions.push({
          ar: `احتساب العمر الفعلي عند التقييم (${ageParts.years} سنة و ${ageParts.monthsRemainder} شهر).`,
          en: `Actual age computed at evaluation (${ageParts.years} yrs, ${ageParts.monthsRemainder} mos).`,
        });
      }
    }
  }

  const monthsValidation = validateSubscribedMonthsInput(
    input.subscribedMonthsInput,
    ELIGIBILITY_PLAUSIBILITY_BOUNDS.maxCareerMonths
  );
  let subscribedMonths: number | null = null;
  let actualServiceMonths: number | null = null;

  if (!monthsValidation.isValid) {
    if (monthsValidation.errorCode === 'EMPTY_MONTHS') {
      validationErrors.push('MISSING_MONTHS');
      missingRequirements.push({
        ar: 'إجمالي عدد أشهر الاشتراك المسجلة مطلوب لإجراء التقييم الأولي.',
        en: 'Total subscribed months is required for preliminary assessment.',
      });
    } else if (monthsValidation.errorCode === 'NEGATIVE_MONTHS') {
      validationErrors.push('NEGATIVE_MONTHS');
      unsatisfiedConditions.push({
        ar: 'عدد أشهر الاشتراك المدخل قيمة سالبة غير مقبولة.',
        en: 'Subscribed months cannot be negative.',
      });
    } else if (monthsValidation.errorCode === 'EXCESSIVE_MONTHS') {
      validationErrors.push('EXCESSIVE_MONTHS');
      unsatisfiedConditions.push({
        ar: 'عدد أشهر الاشتراك المدخل يتجاوز الحد الواقعي للمسار الوظيفي (> 900 شهر).',
        en: 'Entered subscribed months exceed realistic career bounds (> 900 months).',
      });
    } else {
      validationErrors.push('INVALID_MONTHS');
      unsatisfiedConditions.push({
        ar: 'عدد أشهر الاشتراك يجب أن يكون رقماً صحيحاً.',
        en: 'Subscribed months must be a valid whole integer.',
      });
    }
  } else if (monthsValidation.parsedMonths !== null) {
    subscribedMonths = monthsValidation.parsedMonths;
    if (subscribedMonths === 0) {
      unsatisfiedConditions.push({
        ar: 'عدم وجود أي أشهر اشتراك فعلية (0 شهر)؛ يتطلب التقاعد وجود رصيد اشتراكات مسجل.',
        en: 'Zero active contribution months recorded (0 months); pension eligibility requires active contribution history.',
      });
      missingRequirements.push({
        ar: 'لا توجد أشهر اشتراك مسجلة (0 شهر)؛ استحقاق أي راتب تقاعدي يتطلب وجود مدة اشتراك فعلية.',
        en: 'Zero subscribed months recorded; pension entitlement requires active contribution history.',
      });
    } else {
      satisfiedConditions.push({
        ar: `تسجيل رصيد اشتراكات فعلي (${subscribedMonths} شهر / ${(subscribedMonths / 12).toFixed(1)} سنة).`,
        en: `Active contribution history recorded (${subscribedMonths} months / ${(subscribedMonths / 12).toFixed(1)} years).`,
      });
    }
  }

  const actualMonthsValidation = validateSubscribedMonthsInput(
    input.actualServiceMonthsInput,
    ELIGIBILITY_PLAUSIBILITY_BOUNDS.maxCareerMonths
  );
  if (!actualMonthsValidation.isValid) {
    if (actualMonthsValidation.errorCode === 'EMPTY_MONTHS') {
      validationErrors.push('MISSING_ACTUAL_MONTHS');
      missingRequirements.push({
        ar: 'عدد أشهر الخدمة الفعلية مطلوب للتحقق من شرط 84 شهراً.',
        en: 'Actual-service months are required to verify the 84-month condition.',
      });
    } else {
      validationErrors.push('INVALID_ACTUAL_MONTHS');
      unsatisfiedConditions.push({
        ar: 'عدد أشهر الخدمة الفعلية يجب أن يكون رقماً صحيحاً بين 0 و900.',
        en: 'Actual-service months must be a whole number between 0 and 900.',
      });
    }
  } else if (actualMonthsValidation.parsedMonths !== null) {
    actualServiceMonths = actualMonthsValidation.parsedMonths;
    if (subscribedMonths !== null && actualServiceMonths > subscribedMonths) {
      validationErrors.push('ACTUAL_EXCEEDS_TOTAL');
      unsatisfiedConditions.push({
        ar: 'أشهر الخدمة الفعلية لا يمكن أن تتجاوز إجمالي أشهر الاشتراك.',
        en: 'Actual-service months cannot exceed total subscribed months.',
      });
    }
  }

  if (usesStandardOldAgeThresholds && subscribedMonths !== null && subscribedMonths > 0 && subscribedMonths < 180) {
    missingRequirements.push({
      ar: `إجمالي الاشتراكات المدخل ${subscribedMonths} شهر؛ الحد المطلوب لمسار تقاعد الشيخوخة الاعتيادي 180 شهراً.`,
      en: `The entered total is ${subscribedMonths} months; the standard old-age route requires 180 months.`,
    });
    unsatisfiedConditions.push({
      ar: 'لم يتحقق الحد الأدنى البالغ 180 اشتراكاً مدفوعاً.',
      en: 'The minimum of 180 paid contributions has not been met.',
    });
  }
  if (usesStandardOldAgeThresholds && actualServiceMonths !== null && actualServiceMonths < 84) {
    missingRequirements.push({
      ar: `أشهر الخدمة الفعلية ${actualServiceMonths}؛ المطلوب 84 شهراً على الأقل لمسار تقاعد الشيخوخة الاعتيادي.`,
      en: `Actual-service months: ${actualServiceMonths}; at least 84 are required for the standard old-age route.`,
    });
    unsatisfiedConditions.push({
      ar: 'لم يتحقق شرط 84 اشتراكاً عن خدمة فعلية.',
      en: 'The requirement of 84 actual-service contributions has not been met.',
    });
  }

  if (input.gender === GenderOption.UNSPECIFIED) {
    missingRequirements.push({
      ar: 'لم يتم تحديد الجنس (مطلوب للتحقق من الفوارق العمرية القانونية بين الذكور والإناث).',
      en: 'Gender not specified (required where statutory age thresholds differ between male and female insured persons).',
    });
  } else {
    satisfiedConditions.push({
      ar: `تحديد معيار الجنس (${input.gender === GenderOption.MALE ? 'ذكر' : 'أنثى'}) لتطبيق المسار العمري المناسب.`,
      en: `Gender criterion recorded (${input.gender === GenderOption.MALE ? 'Male' : 'Female'}) for statutory age-track verification.`,
    });
  }

  satisfiedConditions.push({
    ar: `تحديد صفة الشمول التأميني (${input.membershipType === MembershipType.MANDATORY_EMPLOYEE ? 'موظف مشمول إلزامياً' : 'مشترك اختياري'}).`,
    en: `Coverage track recorded (${input.membershipType === MembershipType.MANDATORY_EMPLOYEE ? 'Mandatory Employee' : 'Voluntary Subscriber'}).`,
  });

  if (
    usesStandardOldAgeThresholds &&
    computedAgeYears !== null &&
    input.gender !== GenderOption.UNSPECIFIED
  ) {
    const requiredAge = input.gender === GenderOption.MALE ? 60 : 55;
    if (computedAgeYears < requiredAge) {
      missingRequirements.push({
        ar: `العمر الحالي ${computedAgeYears} سنة؛ السن المرجعي لتقاعد الشيخوخة الاعتيادي هو ${requiredAge} سنة.`,
        en: `Current age is ${computedAgeYears}; the standard old-age reference age is ${requiredAge}.`,
      });
      unsatisfiedConditions.push({
        ar: 'لم يتم بلوغ السن المرجعي لمسار تقاعد الشيخوخة الاعتيادي.',
        en: 'The standard old-age reference age has not yet been reached.',
      });
    }
  }

  const preliminaryRouteMatches: BilingualText[] = [];
  const specialCalculationNotes: BilingualText[] = [];
  if (input.insuranceHistory === InsuranceHistoryContext.DISABILITY_OR_WORK_INJURY) {
    specialCalculationNotes.push({
      ar: 'هذا الفحص مخصص لمسارات تقاعد الشيخوخة والتقاعد المبكر فقط؛ ولا يقيّم استحقاق راتب اعتلال العجز أو تعويضات إصابة العمل. راجع المؤسسة واللجان الطبية المختصة لهذه المطالبات.',
      en: 'This checker covers old-age and early-retirement routes only. It does not assess disability pensions or work-injury compensation; contact SSC and the competent medical committees for those claims.',
    });
  }
  const actualMonthsAvailable = actualServiceMonths !== null && subscribedMonths !== null &&
    actualServiceMonths <= subscribedMonths && actualServiceMonths > 0;
  const genderKnown = input.gender !== GenderOption.UNSPECIFIED;

  // Article 64(a): general early-retirement thresholds, conditional on service termination.
  if (computedAgeYears !== null && genderKnown && actualMonthsAvailable && input.serviceEnded === true) {
    const age50Months = input.gender === GenderOption.MALE ? 252 : 228;
    const age50 = computedAgeYears >= 50 && actualServiceMonths! >= age50Months;
    const age45 = computedAgeYears >= 45 && actualServiceMonths! >= 300;
    if (age50 || age45) {
      preliminaryRouteMatches.push({
        ar: `تطابق أولي محتمل مع مسار التقاعد المبكر العام (المادة 64/أ): العمر ${computedAgeYears} سنة وأشهر الخدمة الفعلية ${actualServiceMonths}. يلزم التحقق من كشف الضمان والشروط القانونية الأخرى.`,
        en: `Preliminary possible match for general early retirement (Article 64(a)): age ${computedAgeYears}, actual-service months ${actualServiceMonths}. SSC record and all other statutory conditions must be verified.`,
      });
    }
  }

  // Article 64(c): hazardous work requires official classification and 60 hazardous months in the last 10 years.
  const hazardousMonthsValidation = validateSubscribedMonthsInput(
    input.hazardousOccupationMonthsLast10YearsInput ?? '',
    120
  );
  const hazardousMonths = hazardousMonthsValidation.isValid ? hazardousMonthsValidation.parsedMonths : null;
  if (input.insuranceHistory === InsuranceHistoryContext.HAZARDOUS_OCCUPATION) {
    if (input.serviceEnded !== true) {
      missingRequirements.push({
        ar: 'يشترط لمسار المادة 64/ج انتهاء الخدمة المشمولة قبل طلب التقاعد المبكر.',
        en: 'Article 64(c) requires covered service to have ended before applying for early retirement.',
      });
    }
    if (computedAgeYears !== null && computedAgeYears < 45) {
      missingRequirements.push({
        ar: `العمر الحالي ${computedAgeYears} سنة؛ الحد الأدنى لمسار المهن الخطرة 45 سنة.`,
        en: `Current age is ${computedAgeYears}; the hazardous-occupation route requires at least age 45.`,
      });
    }
    if (genderKnown && actualServiceMonths !== null && actualMonthsAvailable) {
      const requiredActualMonths = input.gender === GenderOption.MALE ? 216 : 180;
      if (actualServiceMonths < requiredActualMonths) {
        missingRequirements.push({
          ar: `الاشتراكات الفعلية ${actualServiceMonths} شهر؛ المطلوب ${requiredActualMonths} شهراً لهذا المسار.`,
          en: `Actual contributions are ${actualServiceMonths} months; this route requires ${requiredActualMonths}.`,
        });
      }
    }
    if (input.officiallyClassifiedHazardousOccupation !== true) {
      missingRequirements.push({
        ar: 'يجب أن تكون المهنة مدرجة ومثبتة رسمياً لدى الضمان، وأن يطابق المسمى والوصف الوظيفي الجدول المعتمد.',
        en: 'The occupation must be officially recorded by SSC, with the job title and description matching the approved schedule.',
      });
    }
    if (hazardousMonths === null || hazardousMonths < 60) {
      missingRequirements.push({
        ar: 'يلزم وجود 60 اشتراكاً على الأقل في المهنة الخطرة خلال آخر 10 سنوات، وفق سجل الضمان.',
        en: 'At least 60 contributions in the hazardous occupation during the last 10 years are required, as recorded by SSC.',
      });
    }
  }
  if (
    input.insuranceHistory === InsuranceHistoryContext.HAZARDOUS_OCCUPATION &&
    input.serviceEnded === true &&
    computedAgeYears !== null && computedAgeYears >= 45 && genderKnown &&
    actualMonthsAvailable && input.officiallyClassifiedHazardousOccupation === true &&
    hazardousMonths !== null && hazardousMonths >= 60
  ) {
    const requiredActualMonths = input.gender === GenderOption.MALE ? 216 : 180;
    if (actualServiceMonths! >= requiredActualMonths) {
      preliminaryRouteMatches.push({
        ar: `تطابق أولي محتمل مع مسار المهن الخطرة (المادة 64/ج): العمر 45 سنة فأكثر، والخدمة الفعلية ${actualServiceMonths} شهر، والاشتراكات الخطرة خلال آخر 10 سنوات ${hazardousMonths} شهر. يجب تأكيد تصنيف المهنة والاشتراكات لدى الضمان.`,
        en: `Preliminary possible match for hazardous-occupation retirement (Article 64(c)): age 45+, actual service ${actualServiceMonths} months, and ${hazardousMonths} hazardous-occupation months in the last 10 years. SSC must confirm the occupation classification and contributions.`,
      });
    }
  }

  // Article 64(h): first coverage must be after the 2019-10-01 effective date.
  // Its text sets separate age/contribution thresholds notwithstanding the rest of Article 64;
  // unlike 64(a)-(c), it does not expressly state a service-termination condition.
  // Pension reductions are not calculated here.
  const firstCoverageDate = input.firstCoverageDateInput?.trim() ?? '';
  const firstCoverageAgeCheck = firstCoverageDate
    ? computeAgeParts(firstCoverageDate, refDate)
    : null;
  const firstCoverageDateValid = Boolean(firstCoverageDate && firstCoverageAgeCheck && firstCoverageAgeCheck.years >= 0);
  if (
    firstCoverageDateValid &&
    firstCoverageDate > '2019-10-01' &&
    computedAgeYears !== null && genderKnown && actualMonthsAvailable
  ) {
    const requiredAge = input.gender === GenderOption.MALE ? 55 : 52;
    const requiredActualMonths = input.gender === GenderOption.MALE ? 252 : 228;
    if (computedAgeYears >= requiredAge && actualServiceMonths! >= requiredActualMonths) {
      preliminaryRouteMatches.push({
        ar: `تطابق أولي محتمل مع المادة 64/ح: تاريخ أول شمول ${firstCoverageDate} بعد نفاذ تعديل 2019، والعمر ${computedAgeYears} سنة، والاشتراكات الفعلية ${actualServiceMonths} شهر. لا يشمل هذا الفحص حساب نسبة تخفيض الراتب، ويجب تأكيد السجل لدى الضمان.`,
        en: `Preliminary possible match for Article 64(h): first coverage date ${firstCoverageDate} is after the 2019 amendment took effect; age is ${computedAgeYears}; actual contributions are ${actualServiceMonths} months. This checker does not calculate the pension reduction; SSC must verify the record.`,
      });
    }
  }

  // The effective date is 2014-03-01; birthdays through 2014-02-28 belong to the pre-effective-date cohort.
  // 64(b)(1)-(3) need current actual contributions; 64(b)(4) also needs the
  // actual contribution count as at the law's effective date.
  const ageBeforeLaw = input.dateOfBirth
    ? computeAgeParts(input.dateOfBirth.trim(), new Date(Date.UTC(2014, 1, 28)))
    : null;
  const historicalRaw = (input.actualServiceMonthsBefore20140301Input ?? '').trim();
  const historicalMonthsValidation = validateSubscribedMonthsInput(
    historicalRaw,
    ELIGIBILITY_PLAUSIBILITY_BOUNDS.maxCareerMonths
  );
  // Blank means "unknown" for transitional-route assessment, not zero.
  // When first coverage is after 28 February 2014, blank is accepted as no pre-2014 service.
  const historicalActualMonths = historicalRaw === ''
    ? null
    : historicalMonthsValidation.isValid
      ? historicalMonthsValidation.parsedMonths
      : null;
  const firstCoverageRaw = (input.firstCoverageDateInput ?? '').trim();
  let firstCoverageMonths: number | null = null;
  if (firstCoverageRaw) {
    const firstCoverageDate = new Date(`${firstCoverageRaw}T00:00:00Z`);
    const validDate = /^\d{4}-\d{2}-\d{2}$/.test(firstCoverageRaw) &&
      Number.isFinite(firstCoverageDate.getTime()) &&
      firstCoverageDate.toISOString().slice(0, 10) === firstCoverageRaw &&
      firstCoverageRaw <= `${refDate.getFullYear()}-${String(refDate.getMonth() + 1).padStart(2, '0')}-${String(refDate.getDate()).padStart(2, '0')}` &&
      (!input.dateOfBirth || firstCoverageRaw >= input.dateOfBirth.trim());
    if (!validDate) {
      validationErrors.push('INVALID_FIRST_COVERAGE_DATE');
    } else {
      firstCoverageMonths = Math.max(0,
        (refDate.getFullYear() - firstCoverageDate.getFullYear()) * 12 +
        (refDate.getMonth() - firstCoverageDate.getMonth()) -
        (refDate.getDate() < firstCoverageDate.getDate() ? 1 : 0)
      );
    }
  } else if (computedAgeYears !== null && computedAgeYears >= ELIGIBILITY_PLAUSIBILITY_BOUNDS.youngAgeAdvisoryThresholdYears) {
    // Technical plausibility guard only, not a legal minimum age: for age 16+,
    // do not allow more months than elapsed time since the advisory threshold.
    firstCoverageMonths = Math.max(0, (computedAgeYears - ELIGIBILITY_PLAUSIBILITY_BOUNDS.youngAgeAdvisoryThresholdYears) * 12 + (computedAgeMonthsRemainder ?? 0));
  }
  if (firstCoverageMonths !== null && subscribedMonths !== null && subscribedMonths > firstCoverageMonths) {
    validationErrors.push('TOTAL_EXCEEDS_POSSIBLE_MONTHS');
    unsatisfiedConditions.push({
      ar: `إجمالي الاشتراكات (${subscribedMonths}) يتجاوز المدة الممكنة منذ أول شمول (${firstCoverageMonths} شهراً).`,
      en: `Total contributions (${subscribedMonths}) exceed the possible elapsed coverage period (${firstCoverageMonths} months).`,
    });
  }
  if (firstCoverageMonths !== null && actualServiceMonths !== null && actualServiceMonths > firstCoverageMonths) {
    validationErrors.push('ACTUAL_EXCEEDS_POSSIBLE_MONTHS');
    unsatisfiedConditions.push({
      ar: `الاشتراكات الفعلية (${actualServiceMonths}) تتجاوز المدة الممكنة منذ أول شمول (${firstCoverageMonths} شهراً).`,
      en: `Actual contributions (${actualServiceMonths}) exceed the possible elapsed coverage period (${firstCoverageMonths} months).`,
    });
  }
  const firstCoverageAfter2014 = firstCoverageRaw > '2014-02-28';
  if (firstCoverageAfter2014 && historicalActualMonths !== null && historicalActualMonths > 0) {
    validationErrors.push('PRE2014_AFTER_FIRST_COVERAGE');
    unsatisfiedConditions.push({
      ar: 'لا يمكن تسجيل اشتراكات قبل 1 آذار 2014 إذا كان تاريخ أول شمول بعد 28 شباط 2014؛ يجب أن تكون القيمة صفراً.',
      en: 'Pre-March 2014 contributions must be zero when first coverage began after 28 February 2014.',
    });
  }
  const historicalMonthsConsistent = historicalActualMonths !== null &&
    actualServiceMonths !== null && historicalActualMonths <= actualServiceMonths;
  if (historicalRaw !== '' && !historicalMonthsValidation.isValid) {
    validationErrors.push('INVALID_HISTORICAL_ACTUAL_MONTHS');
  } else if (historicalActualMonths !== null && actualServiceMonths !== null && historicalActualMonths > actualServiceMonths) {
    validationErrors.push('HISTORICAL_ACTUAL_EXCEEDS_TOTAL');
  }

  if (
    input.serviceEnded === true && computedAgeYears !== null && ageBeforeLaw !== null &&
    ageBeforeLaw.years >= 0 && genderKnown && actualMonthsAvailable
  ) {
    const currentThresholds = input.gender === GenderOption.MALE
      ? [228, 240, 252]
      : [192, 204, 216];
    const transitionalTracks = [
      { priorAge: 44, currentAge: 46, months: currentThresholds[0], clause: '1' },
      { priorAge: 43, currentAge: 47, months: currentThresholds[1], clause: '2' },
      { priorAge: 42, currentAge: 48, months: currentThresholds[2], clause: '3' },
    ];
    for (const track of transitionalTracks) {
      if (ageBeforeLaw.years === track.priorAge && computedAgeYears >= track.currentAge && actualServiceMonths! >= track.months) {
        preliminaryRouteMatches.push({
          ar: `تطابق أولي محتمل مع المسار الانتقالي للمادة 64/ب/${track.clause}: العمر قبل نفاذ القانون ${ageBeforeLaw.years} سنة، والعمر الحالي ${computedAgeYears}، والاشتراكات الفعلية ${actualServiceMonths} شهر. يلزم تأكيد السجل لدى الضمان.`,
          en: `Preliminary possible match for Article 64(b)(${track.clause}): age before the law took effect was ${ageBeforeLaw.years}, current age is ${computedAgeYears}, and actual contributions are ${actualServiceMonths} months. SSC must verify the official record.`,
        });
      }
    }

    // Article 64(b)(4): age 45 before the effective date, below the gender-specific
    // contribution threshold at that date, then the higher threshold at application.
    const priorThreshold = input.gender === GenderOption.MALE ? 216 : 180;
    const currentThreshold = input.gender === GenderOption.MALE ? 228 : 192;
    if (
      ageBeforeLaw.years >= 45 && computedAgeYears >= 45 &&
      actualServiceMonths! >= currentThreshold && historicalMonthsConsistent &&
      historicalActualMonths! < priorThreshold
    ) {
      preliminaryRouteMatches.push({
        ar: `تطابق أولي محتمل مع المادة 64/ب/4: كان العمر 45 سنة فأكثر قبل 1 آذار 2014، وكانت الاشتراكات الفعلية حينها أقل من ${priorThreshold}، وأصبحت ${actualServiceMonths} عند التقييم. يجب مطابقة الأرقام مع كشف الضمان.`,
        en: `Preliminary possible match for Article 64(b)(4): age was at least 45 before 1 March 2014, actual contributions then were below ${priorThreshold}, and current actual contributions are ${actualServiceMonths}. Verify both historical figures with SSC.`,
      });
    }
  }

  // Article 64(g): independent early-retirement eligibility for insured persons
  // who had the required actual contributions before 1 March 2014 and are at
  // least 45 at application. It also provides a special pension calculation.
  const article64gMinimum = input.gender === GenderOption.MALE ? 216 : 180;
  if (
    computedAgeYears !== null && computedAgeYears >= 45 && genderKnown &&
    historicalMonthsConsistent && historicalActualMonths! >= article64gMinimum
  ) {
    preliminaryRouteMatches.push({
      ar: `تطابق أولي محتمل مع مسار التقاعد المبكر وفق المادة 64/ز: كان لديك ${historicalActualMonths} اشتراكاً فعلياً قبل 1 آذار 2014، وبلغت 45 سنة على الأقل عند التقييم. يجب تأكيد مدة الاشتراك التاريخية لدى الضمان.`,
      en: `Preliminary possible match for early retirement under Article 64(g): ${historicalActualMonths} actual contributions were completed before 1 March 2014, and age 45 has been reached at assessment. SSC must verify the historical contribution record.`,
    });
    specialCalculationNotes.push({
      ar: 'قد يخضع الراتب في هذا المسار لطريقة الاحتساب الخاصة بالمادة 64/ز، التي تعتمد على متوسط أجر آخر 24 اشتراكاً وتطبق تخفيضاً مرتبطاً بالعمر وفق النص القانوني. لا يحسب SOCIVA مبلغ الراتب أو نسبة التخفيض لهذا المسار.',
      en: 'This route may use the special Article 64(g) pension formula, based on the average wage over the last 24 contributions with an age-related reduction under the statute. SOCIVA does not calculate the pension amount or reduction for this route.',
    });
  }

  // Article 65 and Insurance Benefits Bylaw Article 48(B)(2):
  // after reaching the standard old-age age and ending service, an insured
  // person with at least 84 actual contributions may request to add the
  // remaining period needed for an old-age pension.
  if (
    computedAgeYears !== null &&
    genderKnown &&
    input.serviceEnded === true &&
    subscribedMonths !== null &&
    subscribedMonths > 0 &&
    subscribedMonths < 180 &&
    actualServiceMonths !== null &&
    actualServiceMonths >= 84 &&
    computedAgeYears >= (input.gender === GenderOption.MALE ? 60 : 55)
  ) {
    preliminaryRouteMatches.push({
      ar: `تطابق أولي محتمل مع مسار استكمال مدة تقاعد الشيخوخة وفق المادة 65: بلغت السن المرجعي، وانتهت خدمتك، ولديك ${actualServiceMonths} اشتراكاً عن خدمة فعلية. قد تتمكن من طلب إضافة المدة الناقصة مقابل مبلغ تحدده المؤسسة وفق الجدول القانوني؛ يجب تأكيد الأهلية والكلفة لدى الضمان.`,
      en: `Preliminary possible match for the old-age service-completion route under Article 65: you have reached the statutory age, your service has ended, and you have ${actualServiceMonths} actual contributions. You may request to add the missing period for a payment calculated by SSC under the statutory schedule; SSC must confirm eligibility and cost.`,
    });
    specialCalculationNotes.push({
      ar: 'لا يحسب SOCIVA تكلفة إضافة مدة الاشتراك. تحدد المؤسسة المبلغ وفق الجدول (3) والأجر الخاضع للاقتطاع، مع مراعاة الحد الأدنى والشروط الواردة في التعليمات التنفيذية.',
      en: 'SOCIVA does not calculate the cost of adding service. SSC determines the amount under statutory Table 3 and the applicable deductible-wage basis, subject to the implementing bylaw conditions.',
    });
    specialCalculationNotes.push({
      ar: 'إذا كنت أردنياً، فقد يتيح لك نظام المنافع التأمينية خيار الاستمرار بالاشتراك الاختياري لاستكمال المدة اللازمة لتقاعد الشيخوخة، بدلاً من طلب إضافة المدة دفعة واحدة. لا يحدد SOCIVA أهليتك لهذا الخيار أو كلفته؛ يرجى تأكيد الشروط لدى المؤسسة.',
      en: 'If you are a Jordanian insured person, the Insurance Benefits Bylaw may also allow voluntary continuation to complete the period required for an old-age pension, instead of purchasing the missing period in a lump sum. SOCIVA does not determine eligibility or cost for this option; confirm the conditions with SSC.',
    });
  }

  if (input.insuranceHistory === InsuranceHistoryContext.DISABILITY_OR_WORK_INJURY) {
    preliminaryRouteMatches.length = 0;
  }

  const isInputValid = validationErrors.length === 0;

  const historyLabels: Record<InsuranceHistoryContext, BilingualText> = {
    [InsuranceHistoryContext.STANDARD_GENERAL]: {
      ar: 'سجل شمول عام',
      en: 'General coverage record',
    },
    [InsuranceHistoryContext.PRE_2009_TRANSITION]: {
      ar: 'شمول قبل 15 تشرين الأول 2009 (استثناء تاريخي لسقف الأجر، وليس مسار تقاعد مستقل)',
      en: 'Coverage before 15 October 2009 (historical wage-ceiling exception, not a separate retirement route)',
    },
    [InsuranceHistoryContext.HAZARDOUS_OCCUPATION]: {
      ar: 'سجل عمل في مهن خطرة',
      en: 'Hazardous occupation service record',
    },
    [InsuranceHistoryContext.DISABILITY_OR_WORK_INJURY]: {
      ar: 'حالة عجز أو إصابة عمل (خارج نطاق فحص التقاعد هذا)',
      en: 'Disability or work-injury case (outside this retirement checker)',
    },
  };

  const conditions: EligibilityConditionCheck[] = ELIGIBILITY_RULE_DEFINITIONS.map((def) => {
    if (def.id === 'age-and-gender-track') {
      const hasAge = computedAgeYears !== null;
      const hasGender = input.gender !== GenderOption.UNSPECIFIED;
      const genderTextAr =
        input.gender === GenderOption.MALE
          ? 'ذكر'
          : input.gender === GenderOption.FEMALE
          ? 'أنثى'
          : 'غير محدد';
      const genderTextEn =
        input.gender === GenderOption.MALE
          ? 'Male'
          : input.gender === GenderOption.FEMALE
          ? 'Female'
          : 'Unspecified';

      return {
        conditionId: def.id,
        title: def.title,
        description: def.description,
        verificationStatus: def.verificationStatus,
        outcome:
          !hasAge || !hasGender
            ? 'missing_requirement'
            : !usesStandardOldAgeThresholds
            ? 'pending_legal_verification'
            : computedAgeYears! >= (input.gender === GenderOption.MALE ? 60 : 55)
            ? 'met_preliminary'
            : 'missing_requirement',
        observedValue: hasAge
          ? {
              ar: `العمر: ${computedAgeYears} سنة و ${computedAgeMonthsRemainder} شهر · الجنس: ${genderTextAr} · السن المرجعي للمسار الاعتيادي: ${input.gender === GenderOption.MALE ? 60 : 55} سنة`,
              en: `Age: ${computedAgeYears} yrs, ${computedAgeMonthsRemainder} mos · Gender: ${genderTextEn} · Standard-route reference age: ${input.gender === GenderOption.MALE ? 60 : 55}`,
            }
          : {
              ar: 'بانتظار إدخال تاريخ ميلاد صالح وتحديد الجنس',
              en: 'Awaiting valid date of birth and gender selection',
            },
        sourceReference: def.sourceReference,
      };
    }

    if (def.id === 'minimum-contribution-months') {
      return {
        conditionId: def.id,
        title: def.title,
        description: def.description,
        verificationStatus: def.verificationStatus,
        outcome:
          subscribedMonths === null || actualServiceMonths === null
            ? 'missing_requirement'
            : !usesStandardOldAgeThresholds
            ? 'pending_legal_verification'
            : subscribedMonths >= 180 && actualServiceMonths >= 84
            ? 'met_preliminary'
            : 'missing_requirement',
        observedValue:
          subscribedMonths !== null
            ? {
                ar: `الإجمالي: ${subscribedMonths} شهر · الخدمة الفعلية: ${actualServiceMonths ?? 'غير مدخل'} شهر · المطلوب: 180 إجمالياً منها 84 فعلية`,
                en: `Total: ${subscribedMonths} months · Actual service: ${actualServiceMonths ?? 'not entered'} months · Required: 180 total including 84 actual`,
              }
            : {
                ar: 'بانتظار إدخال عدد أشهر الاشتراك',
                en: 'Awaiting subscribed months input',
              },
        sourceReference: def.sourceReference,
      };
    }

    if (def.id === 'enrollment-history-and-amendments') {
      return {
        conditionId: def.id,
        title: def.title,
        description: def.description,
        verificationStatus: def.verificationStatus,
        outcome: 'pending_legal_verification',
        observedValue: historyLabels[input.insuranceHistory],
        sourceReference: def.sourceReference,
      };
    }

    const membershipAr =
      input.membershipType === MembershipType.MANDATORY_EMPLOYEE
        ? 'موظف مشمول بالضمان الإلزامي'
        : 'مشترك اختياري';
    const membershipEn =
      input.membershipType === MembershipType.MANDATORY_EMPLOYEE
        ? 'Mandatory Employee'
        : 'Voluntary Subscriber';

    return {
      conditionId: def.id,
      title: def.title,
      description: def.description,
      verificationStatus: def.verificationStatus,
      outcome: 'pending_legal_verification',
      observedValue: {
        ar: `${membershipAr} (معطى اختباري أولي — التحقق الرسمي مطلوب)`,
        en: `${membershipEn} (preliminary test input — official verification pending)`,
      },
      sourceReference: def.sourceReference,
    };
  });

  let preliminaryStatus: EligibilityAssessmentResult['preliminaryStatus'] =
    'incomplete_input';

  // A validly entered value can still fail a basic preliminary condition.
  // Derive this from the evaluated conditions so shortfalls (e.g. <180 total
  // months or <84 actual-service months) are not mislabeled as complete.
  const hasBasicPrerequisiteGap =
    conditions.some((condition) => condition.outcome === 'missing_requirement') ||
    missingRequirements.length > 0;

  if (!isInputValid) {
    preliminaryStatus = 'incomplete_input';
  } else if (input.insuranceHistory === InsuranceHistoryContext.DISABILITY_OR_WORK_INJURY) {
    preliminaryStatus = 'preliminary_records_complete_pending_legal';
  } else if (hasBasicPrerequisiteGap && preliminaryRouteMatches.length === 0) {
    preliminaryStatus = 'missing_basic_prerequisites';
  } else {
    preliminaryStatus = 'preliminary_records_complete_pending_legal';
  }

  let resultExplanation: BilingualText;
  if (preliminaryStatus === 'incomplete_input') {
    resultExplanation = {
      ar: 'لا يمكن استكمال التقييم الأولي حالياً لوجود حقول ناقصة أو قيم غير صالحة. يرجى تصحيح الأخطاء المشار إليها (مثل تاريخ الميلاد أو عدد أشهر الاشتراك) لإعادة التقييم.',
      en: 'The preliminary assessment cannot be completed because required fields are empty or invalid. Correct the highlighted validation errors (such as date of birth or subscribed months) to update the assessment.',
    };
  } else if (input.insuranceHistory === InsuranceHistoryContext.DISABILITY_OR_WORK_INJURY) {
    resultExplanation = {
      ar: 'هذا المسار خارج نطاق حاسبة الأهلية الحالية؛ SOCIVA لا يقرر استحقاق راتب اعتلال العجز أو تعويض إصابة العمل. لا تعتبر هذه الصفحة نتيجة قبول أو رفض لهذه المطالبات.',
      en: 'This case is outside the scope of the current eligibility checker. SOCIVA does not determine entitlement to disability pensions or work-injury compensation. Do not treat this page as an approval or denial of those claims.',
    };
  } else if (preliminaryStatus === 'missing_basic_prerequisites') {
    resultExplanation = {
      ar: 'المعطيات المدخلة صالحة حسابياً، لكنها تشير إلى نقص في متطلبات أولية أساسية (مثل عدم تحديد الجنس أو وجود 0 شهر اشتراك). استكمل هذه المتطلبات ثم راجع المرجع الرسمي للعتبات التقاعدية.',
      en: 'Your inputs are technically valid, but basic prerequisite gaps were detected (such as unspecified gender or zero subscribed months). Completing these prerequisites is necessary before reviewing statutory retirement thresholds.',
    };
  } else if (preliminaryRouteMatches.length > 0 && missingRequirements.length > 0) {
    resultExplanation = {
      ar: 'توجد مطابقة أولية مع مسار تقاعد مبكر أو مسار استكمال مدة أو حكم خاص مذكور أدناه، رغم عدم اكتمال شروط تقاعد الشيخوخة الاعتيادي. هذه ليست موافقة رسمية، ويجب مطابقة السجل والشروط مع المؤسسة العامة للضمان الاجتماعي.',
      en: 'A preliminary match was found for an early-retirement, service-completion, or special route listed below, even though the standard old-age requirements are not met. This is not an official approval; the insured record and statutory conditions must be verified with the Social Security Corporation.',
    };
  } else if (missingRequirements.length > 0) {
    resultExplanation = {
      ar: 'تم إدخال البيانات الأساسية بنجاح، والأرقام صالحة حسابياً. لكن الشروط المطلوبة لمسار تقاعد الشيخوخة الاعتيادي لم تكتمل بعد. راجع النواقص المحددة أدناه؛ ولا تعني هذه النتيجة وجود نقص في الجنس أو بيانات الاشتراك التي أدخلتها.',
      en: 'Your required profile data was entered successfully and the figures are mathematically valid. However, the standard old-age retirement thresholds have not yet been met. Review the specific unmet conditions below; this does not mean your supplied gender or contribution data is missing.',
    };
  } else {
    resultExplanation = {
      ar: `تم التحقق من اكتمال المعطيات الاختبارية الأولية (العمر: ${computedAgeYears} سنة، مدة الاشتراك: ${subscribedMonths} شهر). ولأن عتبات السن والمدة الدقيقة تخضع لتاريخ بدء الاشتراك وتعديلات قانون الضمان الاجتماعي، تبقى النتيجة النهائية للاستحقاق «قيد التحقق القانوني» لحين مطابقتها مع الجداول الرسمية المعتمدة لدى المؤسسة العامة للضمان الاجتماعي.`,
      en: `Your preliminary test profile is complete (Age: ${computedAgeYears} years, Recorded tenure: ${subscribedMonths} months). Because exact statutory age and minimum contribution thresholds depend on initial coverage dates and active legislative amendments, final pension entitlement remains "Pending legal verification" against official Social Security Corporation schedules.`,
    };
  }

  return {
    isInputValid,
    validationErrors,
    preliminaryStatus,
    computedAgeYears,
    computedAgeMonthsRemainder,
    subscribedMonths,
    actualServiceMonths,
    subscribedYearsFormatted:
      subscribedMonths !== null ? roundToCurrency(subscribedMonths / 12) : null,
    satisfiedConditions,
    unsatisfiedConditions,
    missingRequirements,
    resultExplanation,
    preliminaryRouteMatches,
    specialCalculationNotes,
    conditions,
    sources: [
      OFFICIAL_LEGAL_SOURCES.lawNo1Of2014RetirementEligibility,
      OFFICIAL_LEGAL_SOURCES.insuranceBenefitsBylaw,
      OFFICIAL_LEGAL_SOURCES.sscPortal,
    ],
  };
}

export function calculateMonthsBetweenYearMonth(
  targetYearMonth: string,
  referenceDate: Date = new Date()
): number | null {
  const trimmed = targetYearMonth.trim();
  if (!/^\d{4}-\d{2}$/.test(trimmed)) {
    return null;
  }

  const [yStr, mStr] = trimmed.split('-');
  const targetYear = Number(yStr);
  const targetMonth = Number(mStr);

  if (targetMonth < 1 || targetMonth > 12 || targetYear < 1950 || targetYear > 2120) {
    return null;
  }

  // Planner dates follow the user's local calendar month.
  const refYear = referenceDate.getFullYear();
  const refMonth = referenceDate.getMonth() + 1;

  return (targetYear - refYear) * 12 + (targetMonth - refMonth);
}

export function addMonthsToYearMonth(
  monthsToAdd: number,
  referenceDate: Date = new Date()
): string {
  // Keep month arithmetic aligned with the user's local calendar month.
  const refYear = referenceDate.getFullYear();
  const refMonthIndex = referenceDate.getMonth(); // 0..11
  const totalMonths = refYear * 12 + refMonthIndex + Math.trunc(monthsToAdd);
  const targetYear = Math.floor(totalMonths / 12);
  const targetMonth = (((totalMonths % 12) + 12) % 12) + 1;
  return `${targetYear}-${String(targetMonth).padStart(2, '0')}`;
}

export function addYearsToYearMonth(
  yearsToAdd: number,
  referenceDate: Date = new Date()
): string {
  return addMonthsToYearMonth(Math.trunc(yearsToAdd) * 12, referenceDate);
}

export function projectRetirementScenario(
  input: RetirementScenarioInput,
  rules: ContributionRuleSet = ACTIVE_CONTRIBUTION_RULES,
  referenceDate: Date = new Date()
): RetirementScenarioProjection {
  const errors: ScenarioValidationErrorCode[] = [];

  const monthsValidation = validateSubscribedMonthsInput(
    input.currentSubscribedMonthsInput,
    ELIGIBILITY_PLAUSIBILITY_BOUNDS.maxCareerMonths
  );
  let currentMonths = 0;
  if (!monthsValidation.isValid || monthsValidation.parsedMonths === null) {
    if (monthsValidation.errorCode === 'EMPTY_MONTHS') {
      errors.push('EMPTY_MONTHS');
    } else if (monthsValidation.errorCode === 'NEGATIVE_MONTHS') {
      errors.push('NEGATIVE_MONTHS');
    } else {
      errors.push('INVALID_MONTHS');
    }
  } else {
    currentMonths = monthsValidation.parsedMonths;
  }

  const additionalMonthsRaw = calculateMonthsBetweenYearMonth(
    input.targetRetirementDate,
    referenceDate
  );
  let additionalMonths = 0;
  if (additionalMonthsRaw === null) {
    errors.push('INVALID_TARGET_DATE');
  } else if (additionalMonthsRaw < 0) {
    errors.push('TARGET_DATE_IN_PAST');
  } else if (additionalMonthsRaw > 720) {
    errors.push('INVALID_TARGET_DATE');
  } else {
    additionalMonths = additionalMonthsRaw;
  }

  const wageValidation = validateMonthlyWageInput(input.assumedMonthlyWageInput, rules);
  if (!wageValidation.isValid || wageValidation.parsedWageJOD === null) {
    if (wageValidation.errorCode === 'EMPTY_INPUT') {
      errors.push('EMPTY_WAGE');
    } else if (
      wageValidation.errorCode === 'ZERO_WAGE' ||
      wageValidation.errorCode === 'NEGATIVE_WAGE'
    ) {
      errors.push('ZERO_OR_NEGATIVE_WAGE');
    } else {
      errors.push('INVALID_WAGE');
    }
  }

  const growthTrimmed = input.annualWageGrowthPercentInput.trim();
  let annualGrowthPercent = 0;
  if (growthTrimmed === '') {
    annualGrowthPercent = 0;
  } else if (!/^-?\d+(\.\d+)?$/.test(growthTrimmed)) {
    errors.push('INVALID_GROWTH_RATE');
  } else {
    const g = Number(growthTrimmed);
    if (!Number.isFinite(g) || g < -10 || g > 25) {
      errors.push('INVALID_GROWTH_RATE');
    } else {
      annualGrowthPercent = g;
    }
  }

  if (errors.length > 0 || wageValidation.parsedWageJOD === null) {
    return {
      id: input.id,
      name: input.name,
      isValid: false,
      errors,
      membershipType: input.membershipType,
      currentSubscribedMonths: currentMonths,
      additionalMonthsUntilRetirement: 0,
      totalProjectedMonths: currentMonths,
      totalProjectedYears: Math.floor(currentMonths / 12),
      totalProjectedRemainderMonths: currentMonths % 12,
      initialMonthlyWageJOD: 0,
      projectedFinalMonthlyWageJOD: 0,
      initialMonthlyEmployeeOrVoluntaryJOD: 0,
      initialMonthlyEmployerJOD: 0,
      initialMonthlyTotalJOD: 0,
      cumulativeEmployeeOrVoluntaryJOD: 0,
      cumulativeEmployerJOD: 0,
      cumulativeTotalBranchContributionJOD: 0,
      pensionEstimateStatus: 'pending_legal_verification',
    };
  }

  const initialWage = wageValidation.parsedWageJOD;
  const wageCeilingTreatment = input.wageCeilingTreatment ?? 'standard';
  const baseContrib = calculateContributions(input.membershipType, initialWage, rules, wageCeilingTreatment);
  const isMandatory = input.membershipType === MembershipType.MANDATORY_EMPLOYEE;
  const empRate = isMandatory
    ? rules.mandatoryEmployeeOldAgeDisabilityDeathRate
    : rules.voluntarySubscriberOldAgeDisabilityDeathRate;
  const erRate = isMandatory ? rules.mandatoryEmployerOldAgeDisabilityDeathRate : 0;

  // Simulate month-by-month with annual step growth every 12 months
  let cumulativeEmp = 0;
  let cumulativeEr = 0;
  let finalWage = initialWage;

  for (let m = 0; m < additionalMonths; m++) {
    const yearIndex = Math.floor(m / 12);
    // Project the wage to Jordanian fils before calculating that month's contributions.
    const wageForMonth = roundToCurrency(
      initialWage * Math.pow(1 + annualGrowthPercent / 100, yearIndex)
    );
    finalWage = wageForMonth;
    const appliesGeneralCeiling = isMandatory && wageCeilingTreatment === 'standard' && rules.statutoryWageCeilingJOD !== null;
    const insuredWageForMonth = appliesGeneralCeiling ? Math.min(wageForMonth, rules.statutoryWageCeilingJOD!) : wageForMonth;
    // Match the calculator's monthly payroll convention: round each share to fils,
    // then accumulate the rounded monthly amounts rather than rounding only the grand total.
    cumulativeEmp += roundToCurrency(insuredWageForMonth * empRate);
    cumulativeEr += roundToCurrency(insuredWageForMonth * erRate);
  }

  const totalProjectedMonths = currentMonths + additionalMonths;

  return {
    id: input.id,
    name: input.name,
    isValid: true,
    errors: [],
    membershipType: input.membershipType,
    currentSubscribedMonths: currentMonths,
    additionalMonthsUntilRetirement: additionalMonths,
    totalProjectedMonths,
    totalProjectedYears: Math.floor(totalProjectedMonths / 12),
    totalProjectedRemainderMonths: totalProjectedMonths % 12,
    initialMonthlyWageJOD: baseContrib.monthlyInsuredWageJOD,
    projectedFinalMonthlyWageJOD: isMandatory && wageCeilingTreatment === 'standard' && rules.statutoryWageCeilingJOD !== null
      ? roundToCurrency(Math.min(finalWage, rules.statutoryWageCeilingJOD))
      : roundToCurrency(finalWage),
    initialMonthlyEmployeeOrVoluntaryJOD: baseContrib.monthlyEmployeeContributionJOD,
    initialMonthlyEmployerJOD: baseContrib.monthlyEmployerContributionJOD,
    initialMonthlyTotalJOD: baseContrib.monthlyTotalContributionJOD,
    cumulativeEmployeeOrVoluntaryJOD: roundToCurrency(cumulativeEmp),
    cumulativeEmployerJOD: roundToCurrency(cumulativeEr),
    cumulativeTotalBranchContributionJOD: roundToCurrency(cumulativeEmp + cumulativeEr),
    pensionEstimateStatus: 'pending_legal_verification',
  };
}

export function compareRetirementScenarios(
  inputA: RetirementScenarioInput,
  inputB: RetirementScenarioInput,
  rules: ContributionRuleSet = ACTIVE_CONTRIBUTION_RULES,
  referenceDate: Date = new Date()
): ScenarioComparisonResult {
  const scenarioA = projectRetirementScenario(inputA, rules, referenceDate);
  const scenarioB = projectRetirementScenario(inputB, rules, referenceDate);

  const canCompare = scenarioA.isValid && scenarioB.isValid;

  const deltaAdditionalMonths = canCompare
    ? scenarioB.additionalMonthsUntilRetirement - scenarioA.additionalMonthsUntilRetirement
    : null;
  const deltaTotalMonths = canCompare
    ? scenarioB.totalProjectedMonths - scenarioA.totalProjectedMonths
    : null;
  const deltaInitialMonthlyWageJOD = canCompare
    ? roundToCurrency(scenarioB.initialMonthlyWageJOD - scenarioA.initialMonthlyWageJOD)
    : null;
  const deltaInitialMonthlyTotalJOD = canCompare
    ? roundToCurrency(scenarioB.initialMonthlyTotalJOD - scenarioA.initialMonthlyTotalJOD)
    : null;
  const deltaCumulativeEmployeeOrVoluntaryJOD = canCompare
    ? roundToCurrency(
        scenarioB.cumulativeEmployeeOrVoluntaryJOD -
          scenarioA.cumulativeEmployeeOrVoluntaryJOD
      )
    : null;
  const deltaCumulativeEmployerJOD = canCompare
    ? roundToCurrency(scenarioB.cumulativeEmployerJOD - scenarioA.cumulativeEmployerJOD)
    : null;
  const deltaCumulativeTotalJOD = canCompare
    ? roundToCurrency(
        scenarioB.cumulativeTotalBranchContributionJOD -
          scenarioA.cumulativeTotalBranchContributionJOD
      )
    : null;
  const deltaFinalMonthlyWageJOD = canCompare
    ? roundToCurrency(
        scenarioB.projectedFinalMonthlyWageJOD - scenarioA.projectedFinalMonthlyWageJOD
      )
    : null;

  let narrativeSummary: BilingualText | null = null;
  if (
    canCompare &&
    deltaTotalMonths !== null &&
    deltaCumulativeTotalJOD !== null &&
    deltaInitialMonthlyTotalJOD !== null
  ) {
    const monthsDirAr =
      deltaTotalMonths > 0
        ? `يزيد مدة الاشتراك الإجمالية بمقدار ${deltaTotalMonths} شهراً`
        : deltaTotalMonths < 0
        ? `يقلل مدة الاشتراك الإجمالية بمقدار ${Math.abs(deltaTotalMonths)} شهراً`
        : 'يحافظ على نفس مدة الاشتراك الإجمالية';
    const monthsDirEn =
      deltaTotalMonths > 0
        ? `adds ${deltaTotalMonths} total contribution months`
        : deltaTotalMonths < 0
        ? `reduces total contribution months by ${Math.abs(deltaTotalMonths)}`
        : 'keeps total contribution duration unchanged';

    const roundedDeltaTotal = roundToDisplayDecimals(deltaCumulativeTotalJOD, 2);
    const formattedAbsDelta = formatDisplayNumber(Math.abs(roundedDeltaTotal), 2);
    const cumDirAr =
      roundedDeltaTotal > 0
        ? `بزيادة قدرها ${formattedAbsDelta} د.أ`
        : roundedDeltaTotal < 0
        ? `بانخفاض قدره ${formattedAbsDelta} د.أ`
        : `دون تغير صافٍ (${formattedAbsDelta} د.أ)`;
    const cumDirEn =
      roundedDeltaTotal > 0
        ? `resulting in +${formattedAbsDelta} JOD`
        : roundedDeltaTotal < 0
        ? `resulting in -${formattedAbsDelta} JOD`
        : `resulting in ${formattedAbsDelta} JOD`;

    narrativeSummary = {
      ar: `مقارنةً بالمسار (${scenarioA.name})، فإن المسار (${scenarioB.name}) ${monthsDirAr}، ويؤدي إلى تغير في إجمالي اشتراكات فرع الشيخوخة والعجز والوفاة التراكمية ${cumDirAr} (توضيحي معزول). وتبقى قيمة الراتب التقاعدي الشهري الرسمي قيد التحقق القانوني.`,
      en: `Compared with "${scenarioA.name}", "${scenarioB.name}" ${monthsDirEn}, ${cumDirEn} in cumulative isolated Old-Age, Disability & Death branch contributions. Official monthly pension payouts remain pending legal verification.`,
    };
  }

  return {
    scenarioA,
    scenarioB,
    canCompare,
    deltaAdditionalMonths,
    deltaTotalMonths,
    deltaInitialMonthlyWageJOD,
    deltaInitialMonthlyTotalJOD,
    deltaCumulativeEmployeeOrVoluntaryJOD,
    deltaCumulativeEmployerJOD,
    deltaCumulativeTotalJOD,
    deltaFinalMonthlyWageJOD,
    narrativeSummary,
  };
}
