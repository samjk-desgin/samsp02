import { TranslationDictionary } from './types';
import {
  InsuranceHistoryContext,
  MembershipType,
} from '../types/socialSecurity';

export const enDictionary: TranslationDictionary = {
  meta: {
    parentBrandName: '',
    parentTagline: "Built for What's Next.",
    parentDescriptor: 'Technology · Intelligence · Innovation',
    brandName: 'SOCIVA',
    productDescriptor: 'Jordan Social Security Services',
    productTagline: 'Your Social Security, Simplified.',
    currencyCode: 'JOD',
    currencyName: 'Jordanian Dinar',
    switchToLanguageLabel: 'العربية',
    skipToContent: 'Skip to main content',
  },
  nav: {
    home: 'Home',
    calculator: 'Calculator',
    eligibility: 'Eligibility',
    planner: 'Retirement Planner',
    guide: 'Guide',
    about: 'About Us',
    account: 'My Account',
    profile: 'My Profile',
    'account-settings': 'Account Settings',
    contact: 'Contact Us',
    admin: 'Admin Dashboard',
  },
  common: {
    openMenu: 'Open navigation menu',
    closeMenu: 'Close navigation menu',
    pendingVerificationLabel: 'Pending legal verification',
    illustrativeScopeLabel: 'Isolated illustrative calculation',
    verifiedPrincipleLabel: 'Legal reference notice',
    officialSourceLabel: 'Official Source',
    effectiveDateLabel: 'Reference Effective Date',
    ruleIdentifierLabel: 'Rule ID',
    monthsUnit: 'months',
    yearsUnit: 'years',
    perMonth: 'Monthly',
    perYear: 'Annual',
    reset: 'Reset',
    clear: 'Clear',
    calculate: 'Calculate',
    evaluatingStatus: 'Updating evaluation...',
    fictionalDataNotice: 'Helper tool for test data only — do not enter National ID numbers or government credentials.',
    disclaimerTitle: 'Legal & Methodological Notice',
    disclaimerBody:
      'All outputs displayed by SOCIVA are preliminary, illustrative calculations for individuals in Jordan. They do not represent official decisions or a live connection to the Social Security Corporation (SSC).',
    privacyShortNotice: 'Never enter National IDs or government login credentials.',
  },
  home: {
    kicker: 'Jordan Social Security Services',
    heroTitle: 'Understand your contributions and retirement options with clarity',
    heroSubtitle:
      'SOCIVA helps mandatory employees and voluntary subscribers in Jordan understand contribution branches through a comprehensive calculator, review preliminary eligibility inputs, compare future scenarios, and access official source guidance.',
    independentNoticeTitle: 'Independent service notice',
    independentNotice: 'SOCIVA is an independent assistance tool, not the official Social Security Corporation website. It has no connection to SSC databases and does not issue official decisions.',
    primaryCta: 'Open Contribution Calculator',
    secondaryCta: 'Check Preliminary Eligibility',
    quickCalcTitle: 'Quick OADD Contribution Preview',
    quickCalcSubtitle:
      'Enter a monthly wage in JOD to preview isolated Old-Age, Disability & Death branch amounts.',
    quickCalcScopeNote:
      'Rates (6.5% / 11% / 17.5%) apply to the Old-Age, Disability & Death branch only—not total Social Security deductions.',
    quickCalcOpenFullCta: 'Open full details in Calculator',
    quickCalcEligibilityCta: 'Check preliminary eligibility',
    methodologyStrip: [
      { label: 'Target Audience', value: 'Mandatory Employees & Voluntary Subscribers' },
      { label: 'Currency', value: 'Jordanian Dinar (JOD)' },
      { label: 'Calculation Scope', value: 'OADD preview + comprehensive branch calculator' },
      { label: 'Independence & Privacy', value: 'Independent Helper · No National IDs' },
    ],
    servicesHeading: 'Individual Social Security Services',
    servicesSubheading:
      'Choose the tool you need to understand your contributions, preliminary retirement rules, future scenarios, or official procedures.',
    services: [
      {
        page: 'calculator',
        index: '01',
        title: 'Contribution Calculator',
        description:
          'Review the standard mandatory contribution branches with separate shares, or calculate voluntary OADD-only coverage (17.5%) in JOD.',
        actionLabel: 'Open Calculator',
      },
      {
        page: 'eligibility',
        index: '02',
        title: 'Preliminary Eligibility Check',
        description:
          'Review age, contribution months, and coverage history to understand retirement rules, with clear notice that results are preliminary and not official decisions.',
        actionLabel: 'Start Preliminary Check',
      },
      {
        page: 'planner',
        index: '03',
        title: 'Retirement Planner',
        description:
          'Plan a possible retirement date and compare future coverage, wage, and contribution scenarios; the Eligibility Check instead evaluates current qualifying conditions.',
        actionLabel: 'Open Retirement Planner',
      },
      {
        page: 'guide',
        index: '04',
        title: 'Social Security Guide',
        description:
          'Clear bilingual explanations of coverage, contributions, retirement benefits, procedures, and official SSC services with links to official sources.',
        actionLabel: 'Read the Guide',
      },
    ],
    trustHeading: 'Built for Legal Clarity & User Privacy',
    trustPoints: [
      {
        title: 'Isolated Branch Scope Only',
        body: 'Old-Age, Disability & Death rates (6.5%, 11%, 17.5%) are clearly presented in isolation and never portrayed as the full multi-branch statutory deduction total.',
      },
      {
        title: 'No Invented Legal Thresholds',
        body: 'Unverified wage minimums, ceilings, or statutory retirement limits are openly marked "Pending legal verification" instead of being guessed.',
      },
      {
        title: 'Independent & Private',
        body: 'SOCIVA is an independent helper project for individuals—not an official SSC system. Inputs run locally in your browser with zero National IDs requested.',
      },
    ],
  },
  calculator: {
    kicker: 'Service 01 · Contribution Calculator',
    title: 'Contribution Calculator',
    subtitle:
      'Calculate the standard mandatory private-sector contribution branches with separate employee and employer shares, or calculate voluntary coverage separately.',
    membershipLabel: 'Coverage Membership Type',
    membershipOptions: {
      [MembershipType.MANDATORY_EMPLOYEE]: {
        label: 'Mandatory Employee',
        description: 'Isolated Old-Age, Disability & Death branch rates: 6.5% employee share + 11.0% employer share (17.5% combined branch rate).',
      },
      [MembershipType.VOLUNTARY_SUBSCRIBER]: {
        label: 'Voluntary Subscriber',
        description: 'Isolated Old-Age, Disability & Death branch rate: 17.5% paid in full by the voluntary subscriber.',
      },
    },
    wageInputLabel: 'Monthly Insured Wage (JOD)',
    wageInputPlaceholder: 'e.g., 850',
    wageInputHelp:
      'Enter the monthly wage approved by SSC for contribution purposes, which may differ from gross pay. For ordinary mandatory coverage, the calculator automatically applies the general 2026 ceiling of JOD 3,733; a documented historical exception may apply. The general minimum wage is JOD 290 through 2027, but applicability depends on coverage category.',
    defaultWageNotice:
      'The displayed amount is a sample value for demonstration. Enter your monthly wage to calculate illustrative contributions.',
    samplePresetsLabel: 'Sample test values:',
    samplePresets: [
      { label: '500 JOD', value: '500' },
      { label: '1,000 JOD', value: '1000' },
      { label: '1,750 JOD', value: '1750' },
      { label: '4,500 JOD (High Wage)', value: '4500' },
    ],
    validationErrors: {
      EMPTY_INPUT: 'Please enter a monthly insured wage in JOD to run the calculation.',
      INVALID_NUMBER: 'Invalid input. Please enter positive digits with an optional decimal point and no commas or text (e.g., 850 or 850.5).',
      ZERO_WAGE: 'Monthly insured wage cannot be zero (0 JOD). Please enter an amount greater than zero.',
      NEGATIVE_WAGE: 'Monthly insured wage cannot be negative. Please enter a positive amount.',
      SUB_FILS_PRECISION: 'Jordanian Dinar (JOD) supports at most 3 decimal places (1 fils = 0.001 JOD). Please enter no more than three decimal digits.',
      BELOW_FILS_COMPUTABLE_MINIMUM: 'Wages below 0.01 JOD round to 0.000 JOD contribution shares at 3-decimal fils precision. Please enter an amount of at least 0.01 JOD.',
      EXCEEDS_COMPUTABLE_RANGE: 'The entered value exceeds the safe calculation range supported by this tool.',
    },
    largeWageAdvisoryTitle: 'High-Wage & Statutory Ceiling Advisory',
    largeWageAdvisoryBody:
      'Your entered wage exceeds the 2026 general ceiling of JOD 3,733, so contributions are calculated on the ceiling rather than the full entered wage. If you have a documented historical exception, select the exception option and enter the insurable wage exactly as shown on your SSC statement.',
    isolatedScopeWarningTitle: 'OADD branch detail below; mandatory employees also see the full standard branch total',
    isolatedScopeWarningBody:
      'The first breakdown table shows Old-Age, Disability & Death only. Mandatory employees also see the standard private-sector estimate for Work Injury, Maternity and Unemployment. It excludes establishment/category exceptions, such as reduced employer OADD rates for certain first-time insured Jordanian workers under 30, and higher work-injury rates for hazardous occupations. Voluntary coverage is shown at 17.5% for OADD only, using the wage approved by SSC; its maximum wage depends on age and coverage history, and the special partial-coverage tiers for self-employed workers are not calculated here.',
    saveResultLabel: 'Save result',
    savedResultsTitle: 'Saved Results',
    savedResultsEmpty: 'No saved results yet.',
    savedOnDeviceNote: 'When signed in, results are sent to SOCIVA’s server (Supabase) and saved to your account; when signed out, they are stored on this device only.',
    removeSavedResultLabel: 'Remove',
    resultsHeading: 'Illustrative Contribution Breakdown',
    resultScopeNoticeTitle: 'The following table shows the OADD branch only',
    resultScopeNoticeBody:
      'This table shows the OADD branch only. See the comprehensive calculator section below for the standard all-branch total for mandatory employees.',
    emptyStateTitle: 'Enter a monthly wage to view results',
    emptyStateBody: 'Select a membership type and enter a positive JOD wage amount to compute monthly and annual summaries.',
    enteredWageCardTitle: 'Entered Insured Wage',
    employeeShareCardTitle: 'Employee Share (OADD Branch)',
    voluntaryShareCardTitle: 'Voluntary Share (OADD Branch)',
    employerShareCardTitle: 'Employer Share',
    noEmployerShareLabel: 'No employer share under voluntary coverage',
    monthlySummaryTitle: 'Monthly Branch Total (OADD Only)',
    annualSummaryTitle: 'Annual Branch Summary (12 Months — OADD Only)',
    precisionNote2Decimals:
      'Amounts are displayed to 2 decimal places with exact parity across shares, monthly totals, and 12-month totals.',
    precisionNote3Decimals:
      'Because this wage yields fractional Jordanian fils, all amounts are shown to 3 decimal places (nearest fils) so shares, monthly figures, and 12-month totals reconcile exactly.',
    tableHeaders: {
      component: 'Contribution Component',
      rate: 'Isolated Rate',
      monthlyAmount: 'Monthly (JOD)',
      annualAmount: 'Annual (JOD)',
    },
    rows: {
      insuredWageBase: 'Monthly Insured Wage Base',
      employeeShare: 'Employee Contribution (OADD Branch)',
      employerShare: 'Employer Contribution (OADD Branch)',
      voluntaryShare: 'Voluntary Subscriber Contribution (OADD Branch)',
      totalIsolatedBranch: 'Total Isolated OADD Branch Contribution',
    },
    calculationStepsTitle: 'Step-by-Step Calculation Explanation',
    calculationStepsSubtitle:
      'Each line item below is derived directly from your insured wage using the isolated OADD branch rates:',
    stepLabels: {
      employeeTitle: 'Employee Share Calculation',
      employeeDesc: 'Multiply the monthly insured wage by the isolated employee rate, then multiply by 12 months for the annual figure.',
      employerTitle: 'Employer Share Calculation',
      employerDesc: 'Multiply the monthly insured wage by the isolated employer rate for Old-Age, Disability & Death, then multiply by 12 months.',
      voluntaryTitle: 'Voluntary Subscriber Calculation',
      voluntaryDesc: 'A voluntary subscriber funds the entire isolated Old-Age, Disability & Death branch rate without an employer contribution.',
      totalTitle: 'Total Isolated Branch Summary',
      totalMandatoryDesc: 'Combined employee and employer share for Old-Age, Disability & Death only (excludes other mandatory branches).',
      totalVoluntaryDesc: 'Total monthly and annual obligation for the voluntary subscriber on the declared wage.',
    },
    nextStepPlannerCta: 'Compare this wage across future retirement dates in Planner',
    ruleInspectorTitle: 'Sources & Calculation Methodology',
    methodologyNonOfficialNotice:
      'Illustrative Estimation Tool Only: This calculator does not represent an official Social Security total deduction and is not a substitute for official Social Security Corporation (SSC) records or formal determinations.',
    methodologyVerifiedGroupTitle: 'Reference contribution rates and insurance-branch breakdown',
    methodologyPendingGroupTitle: 'Additional Legal Information',
    ruleInspectorFields: {
      ruleId: 'Reference Rule ID',
      effectiveDate: 'Legal Reference',
      effectiveDateValue: 'Social Security Law No. (1) of 2014 and its amendments — Article 59.',
      scope: 'Covered Insurance Branch',
      appliedRates: 'Applied Branch Rates',
      otherBranches: 'Insurance Branch Scope',
      otherBranchesNo: 'For mandatory employees: the comprehensive calculator shows all four standard branches (old-age, disability & death; work injury; maternity; and unemployment). The detailed table above isolates the old-age, disability & death branch. For voluntary coverage: only the 17.5% old-age, disability & death contribution is calculated; other branches and partial self-employed coverage tiers are not included.',
      roundingMethod: 'Rounding & Reconciliation Method',
      roundingMethodValue: 'Branch shares are calculated internally to the nearest Jordanian fils (3 decimal places); displayed monthly and annual totals follow the rounding rules for each result.',
      internalAdvisoryThreshold: 'General 2026 Insurable Wage Ceiling (JOD 3,733)',
      internalAdvisoryThresholdValue: 'The JOD 3,733 ceiling is automatically applied to ordinary mandatory coverage. Documented historical exceptions may apply. This general ceiling is not automatically applied to voluntary coverage, which has individual limits based on age and coverage history.',
      minimumWage: 'Minimum Wage',
      minimumWageValue: 'JOD 290 per month from 1 Jan 2025 through 31 Dec 2027 for workers covered by the Labor Law; this does not automatically apply to voluntary subscriptions.',
      wageCeiling: 'General Insurable Wage Ceiling for 2026',
      wageCeilingValue: 'JOD 3,733 per month as the general 2026 ceiling; statutory exceptions apply to specific insured categories.',
      otherBranchesRates: 'Other Mandatory Private-Sector Branches',
      otherBranchesRatesValue: 'Work Injury: 2% paid by the firm (may rise to 4%). Maternity: 0.75% paid by the firm. Unemployment: 0.5% paid by the firm and 1% by the insured. Exceptions apply to certain categories and sectors.',
      source: 'Legislative Reference',
    },
  },
  eligibility: {
    kicker: 'Service 02 · Preliminary Eligibility Check',
    title: 'Preliminary Retirement Eligibility Check',
    subtitle:
      'Enter minimal test inputs to understand retirement conditions and check prerequisite completeness. The result shown is preliminary and NOT an official decision.',
    privacyBanner:
      'Privacy Notice: This check never asks for National ID numbers, employer IDs, or personal login credentials.',
    proposedLawNoticeTitle: 'Notice about the 2026 Social Security Law amendment draft',
    proposedLawNoticeBody: 'The House of Representatives passed the 2026 Social Security amendment bill on 23 December 2026, but it is not yet in force and still requires completion of the constitutional process and publication in the Official Gazette. Conditions may change in the final enacted text. SOCIVA does not apply any draft provisions to calculations or eligibility checks; it continues to use the currently effective Article 62(a) rules: age 60 for men and 55 for women, with 180 contributions including 84 actual contributions.',
    proposedLawNoticeLink: 'Follow the draft bill updates from Jordan News Agency (Petra)',
    formTitle: 'Preliminary Check Inputs',
    sampleDataNotice:
      'Pre-filled inputs are fictional, editable test sample data (not real personal records). Modify or clear any field and run the check.',
    pendingSubmitNotice:
      'Inputs have changed — click "Run Preliminary Check" to update the assessment results.',
    dobLabel: 'Date of Birth',
    dobHelp: 'Used to calculate exact age in years and months as of today.',
    genderLabel: 'Gender (required only where legal rules differentiate age)',
    genderHelp: 'Jordanian Social Security statutory retirement age criteria differentiate between male and female insured persons.',
    genderOptions: {
      unspecified: 'Not specified (flag as missing)',
      male: 'Male',
      female: 'Female',
    },
    membershipLabel: 'Membership Type',
    subscribedMonthsLabel: 'Total Subscribed Months',
    subscribedMonthsPlaceholder: 'e.g., 180',
    subscribedMonthsHelp: 'Total cumulative contribution months recorded (e.g., 15 years = 180 months).',
    insuranceHistoryLabel: 'Relevant Insurance History',
    insuranceHistoryHelp: 'This checker covers old-age and early-retirement routes. Coverage before 15 October 2009 relates to a historical wage-ceiling exception, not a separate retirement route; disability and work-injury claims are outside this check.',
    insuranceHistoryOptions: {
      [InsuranceHistoryContext.STANDARD_GENERAL]: 'General coverage record',
      [InsuranceHistoryContext.PRE_2009_TRANSITION]: 'Coverage before 15 October 2009 (historical wage-ceiling exception only)',
      [InsuranceHistoryContext.HAZARDOUS_OCCUPATION]: 'Hazardous occupation service history',
      [InsuranceHistoryContext.DISABILITY_OR_WORK_INJURY]: 'Disability or work-injury case (outside retirement checker)',
    },
    submitButton: 'Run Preliminary Check',
    loadSampleButton: 'Load Test Profile',
    validationErrors: {
      MISSING_DOB: 'Date of birth is required.',
      INVALID_DOB: 'Please enter a valid calendar date of birth.',
      FUTURE_DOB: 'Date of birth cannot be in the future.',
      UNREALISTIC_DOB: 'Date of birth produces an unrealistic age (over 120 years).',
      MISSING_MONTHS: 'Total subscribed months is required.',
      INVALID_MONTHS: 'Subscribed months must be a whole integer.',
      NEGATIVE_MONTHS: 'Subscribed months cannot be negative.',
      EXCESSIVE_MONTHS: 'Entered months exceed realistic working career bounds (> 900 months).',
      MISSING_ACTUAL_MONTHS: 'Actual contribution months are required.',
      INVALID_ACTUAL_MONTHS: 'Actual contribution months must be a whole number between 0 and 900.',
      ACTUAL_EXCEEDS_TOTAL: 'Actual contribution months cannot exceed total subscribed months.',
      INVALID_HISTORICAL_ACTUAL_MONTHS: 'Pre-2014 actual-service months must be a whole number from 0 to 900.',
      HISTORICAL_ACTUAL_EXCEEDS_TOTAL: 'Pre-2014 actual-service months cannot exceed total actual-service months.'
      TOTAL_EXCEEDS_POSSIBLE_MONTHS: 'Total contribution months exceed the possible period since first coverage.',
      ACTUAL_EXCEEDS_POSSIBLE_MONTHS: 'Actual contribution months exceed the possible period since first coverage.',
      INVALID_FIRST_COVERAGE_DATE: 'First coverage date is invalid, before date of birth, or in the future.',
      PRE2014_AFTER_FIRST_COVERAGE: 'Pre-1 March 2014 contributions must be zero if first coverage began after 28 February 2014.',
    },
    statusLabels: {
      incomplete_input: 'Incomplete or invalid test inputs',
      preliminary_records_complete_pending_legal:
        'Preliminary Inputs Complete — Not an Official Decision (Pending Legal Verification)',
      missing_basic_prerequisites: 'Missing Basic Prerequisites Identified',
    },
    resultsTitle: 'Preliminary Check Result (Not an Official Decision)',
    resultExplanationTitle: 'Explanation of Preliminary Result',
    computedAgeLabel: 'Calculated Age at Evaluation',
    recordedMonthsLabel: 'Recorded Contribution Duration',
    satisfiedConditionsTitle: 'Completed and Validated Inputs',
    satisfiedConditionsNote:
      'Completing age, gender, total contributions and actual-service months only enables a baseline preliminary check; it does not establish final entitlement or resolve transitional exceptions.',
    noSatisfiedConditions: 'No completed and validated inputs yet while awaiting valid entries.',
    unsatisfiedConditionsTitle: 'Conditions Not Satisfied',
    noUnsatisfiedConditions: 'No invalid or unsatisfied baseline conditions detected in your inputs.',
    missingRequirementsTitle: 'Missing Information & Prerequisite Gaps',
    noMissingPrerequisites: 'All core test inputs are complete. Final legal entitlement requires official verification with the Social Security Corporation.',
    conditionsTableTitle: 'Applicable Legal Conditions Checklist',
    conditionOutcomeLabels: {
      met_preliminary: 'Recorded (Preliminary)',
      missing_requirement: 'Missing Requirement',
      pending_legal_verification: 'Pending legal verification',
    },
    sourcesTitle: 'Official Legal References',
    nextStepGuideCta: 'Read retirement rules in Guide',
    nextStepPlannerCta: 'Open Retirement Planner',
  },
  planner: {
    kicker: 'Service 03 · Retirement Planner',
    title: 'Retirement Planner',
    subtitle:
      'Explore and compare two or three illustrative retirement dates and monthly wage assumptions to understand future options and cumulative Old-Age, Disability & Death (OADD) branch contributions.',
    notOfficialDecisionWarning:
      'Important Notice: Scenarios are illustrative, not official decisions. This planner does not calculate a pension: that requires the applicable statutory average wage period (the last 36 contributions for old-age retirement or the last 60 for early retirement), actual-service details, and applicable reductions and increases. It also does not model the partial old-age tiers for specified self-employed categories under Coverage Bylaw No. 90 of 2026, or wage-difference top-ups when a voluntary subscriber moves into lower-paid mandatory employment. Do not treat cumulative contributions as a pension amount.',
    sampleAssumptionsNotice:
      'Editable Sample Assumptions: All pre-loaded scenarios, wages, dates, and growth percentages are fictional test assumptions—not real records—and can be freely edited or cleared.',
    scenarioALabel: 'Scenario A',
    scenarioBLabel: 'Scenario B',
    scenarioCLabel: 'Scenario C',
    addScenarioButton: 'Add Scenario C',
    removeScenarioButton: 'Remove Scenario C',
    clearAllButton: 'Clear Values',
    saveComparisonButton: 'Save Comparison',
    savedComparisonsTitle: 'Saved Comparisons',
    savedLocallyNotice: 'When signed in, comparisons are sent to SOCIVA’s server (Supabase) and saved to your account; when signed out, they are stored on this device only.',
    emptySavedComparisons: 'No comparisons saved yet. Select “Save Comparison” to keep your current scenarios.',
    loadSavedComparison: 'Load',
    deleteSavedComparison: 'Delete comparison',
    scenarioDefaults: {
      nameA: 'Baseline Path',
      nameB: 'Extended Tenure & Wage Growth',
      nameC: 'Voluntary Coverage Transition',
    },
    fields: {
      scenarioName: 'Scenario Label',
      membershipType: 'Membership Type',
      currentMonths: 'Current Subscribed Months',
      targetDate: 'Hypothetical Retirement Month',
      assumedWage: 'Assumed Monthly Wage (JOD)',
      annualGrowth: 'Assumed Annual Wage Growth (%)',
    },
    fieldHelp: {
      currentMonths: 'Existing subscribed months accumulated before this planning window.',
      targetDate: 'Expected future retirement month and year to compute added months.',
      assumedWage: 'Hypothetical monthly wage used to compute isolated branch amounts.',
      annualGrowth: 'Hypothetical annual wage growth assumption for modeling only.',
    },
    validationErrors: {
      EMPTY_MONTHS: 'Please enter current subscribed months (0 or more).',
      INVALID_MONTHS: 'Current subscribed months must be an integer between 0 and 900.',
      NEGATIVE_MONTHS: 'Current subscribed months cannot be negative.',
      INVALID_TARGET_DATE: 'Please select a valid hypothetical retirement month (YYYY-MM).',
      TARGET_DATE_IN_PAST: 'Hypothetical retirement month must be the current month or in the future.',
      EMPTY_WAGE: 'Please enter an assumed monthly wage.',
      INVALID_WAGE: 'Assumed monthly wage must be a valid positive number.',
      ZERO_OR_NEGATIVE_WAGE: 'Assumed monthly wage must be greater than zero.',
      INVALID_GROWTH_RATE: 'Annual wage growth assumption must be between -10% and 25%.',
    },
    loadPresetComparison: 'Reset to Default Comparison',
    resultsHeading: 'Side-by-Side Scenario Comparison',
    comparisonMatrixTitle: 'Illustrative Scenario Comparison (Isolated OADD Branch)',
    comparisonExplanationTitle: 'Explanation of Differences (Scenario B vs. Scenario A)',
    metrics: {
      additionalMonths: 'Additional Contribution Months',
      totalDuration: 'Projected Total Contribution Duration',
      initialMonthlyWage: 'Starting Monthly Wage',
      finalMonthlyWage: 'Final Monthly Wage at Horizon',
      initialMonthlyContribution: 'Starting Monthly OADD Branch Contribution Only',
      cumulativeEmployeeOrVoluntary: 'Cumulative Subscriber Share (Horizon)',
      cumulativeEmployer: 'Cumulative Employer Share (Horizon)',
      cumulativeIsolatedTotal: 'Total Cumulative OADD Branch Outlay Only',
      estimatedMonthlyPension: 'Estimated Official Monthly Pension',
    },
    differenceColumn: 'Difference (B − A)',
    factorExplanationsTitle: 'How Your Inputs Shape Future Options',
    factorExplanations: [
      {
        title: 'Impact of Retirement Date & Contribution Duration',
        body: 'Extending your target retirement date adds contribution months, which in Jordanian Social Security principles supports meeting statutory minimum thresholds and increases tenure-weighted pension accrual once official formulas apply.',
      },
      {
        title: 'Impact of Insured Wage & Annual Wage Growth',
        body: 'A higher insured wage raises immediate monthly branch contributions proportionally and influences the final-period reference wage average used in statutory retirement benefit formulas.',
      },
      {
        title: 'Mandatory vs. Voluntary Funding Split',
        body: 'Under mandatory employment, the employer funds 11.0% of the isolated Old-Age, Disability & Death branch while the employee contributes 6.5%. Voluntary subscribers fund the full 17.5% rate independently.',
      },
    ],
  },
  guide: {
    kicker: 'Service 04 · Social Security Guide',
    title: 'Jordanian Social Security Guide',
    subtitle:
      'Simplified bilingual guide to rights, benefits, procedures, and services under Jordanian Social Security Law No. (1) of 2014, with references to official sources.',
    searchPlaceholder: 'Search guide topics...',
    allCategoriesLabel: 'All Topics',
    categories: {
      coverage: 'Coverage Tracks',
      contributions: 'Contributions',
      retirement: 'Retirement',
      protection: 'Protection & Risk',
      procedures: 'Services & Procedures',
    },
    emptySearch: 'No guide articles match your current filter or search query.',
    clearFilters: 'Clear search & show all topics',
    legalNotePrefix: 'Legal Note:',
    generalPortalNote: 'Official Social Security Corporation Portal (ssc.gov.jo)',
    articles: [
      {
        id: 'mandatory-coverage',
        category: 'coverage',
        title: 'Mandatory Coverage',
        summary:
          'Jordanian law requires employers to register all eligible workers regardless of nationality, contract type, or duration once statutory working-age criteria are met.',
        keyPoints: [
          'Applies to private-sector employees and public-sector personnel not covered by separate civil or military pension laws.',
          'Employers are legally responsible for registration and timely monthly remittance.',
          'Includes full statutory insurance branches applicable to mandatory establishments.',
        ],
        legalNote:
          'Sector-specific exemptions and enrollment rules remain subject to active SSC regulations.',
        sourceTitle: 'Social Security Corporation — Coverage & Enrollment',
        sourceUrl: 'https://www.ssc.gov.jo',
      },
      {
        id: 'voluntary-coverage',
        category: 'coverage',
        title: 'Voluntary Coverage',
        summary:
          'Allows eligible Jordanian nationals not subject to mandatory coverage (such as self-employed individuals or expatriates) to enroll voluntarily to maintain continuous contribution records.',
        keyPoints: [
          'Focuses on Old-Age, Disability, and Death protection rather than employer-linked branches.',
          'The subscriber pays the full applicable branch contribution based on a chosen insurable wage within statutory limits.',
          'Consistent monthly payment maintains active protection status.',
        ],
        legalNote:
          'Entry age limits and annual wage-adjustment caps follow active SSC bylaws in force at application.',
        sourceTitle: 'SSC Voluntary Subscription Portal — ssc.gov.jo',
        sourceUrl: 'https://www.ssc.gov.jo',
      },
      {
        id: 'contributions',
        category: 'contributions',
        title: 'Contributions',
        summary:
          'Contributions are calculated as statutory percentages of the monthly insurable wage across designated insurance branches.',
        keyPoints: [
          'In SOCIVA isolated calculations, Old-Age, Disability & Death rates are 6.5% (employee), 11.0% (employer), and 17.5% (voluntary).',
          'Mandatory establishments also contribute to separate branches such as Work Injuries, Maternity, and Unemployment Insurance.',
          'Monthly insurable wages are bounded by official statutory minimums and inflation-indexed ceilings.',
        ],
        legalNote:
          'Never treat isolated Old-Age, Disability & Death branch rates as the complete multi-branch contribution total.',
        sourceTitle: 'Social Security Law No. (1) of 2014',
        sourceUrl: 'https://www.ssc.gov.jo',
      },
      {
        id: 'retirement-benefits',
        category: 'retirement',
        title: 'Retirement Benefits',
        summary:
          'Eligible insured individuals receive an ongoing monthly retirement pension upon satisfying statutory age and contribution-month requirements, or a lump-sum settlement when pension conditions are not met.',
        keyPoints: [
          'Statutory pensions reflect reference insurable wage averages, total subscribed months, and legal accrual factors.',
          'Benefits may include statutory dependency allowances and periodic inflation adjustments.',
          'Where minimum pension tenure is not achieved at retirement age, lump-sum provisions may apply.',
        ],
        legalNote:
          'Exact pension payout calculations require verified statutory formulas and ceilings, marked Pending legal verification in SOCIVA.',
        sourceTitle: 'SSC — Insurance Benefits Overview',
        sourceUrl: 'https://www.ssc.gov.jo',
      },
      {
        id: 'early-retirement',
        category: 'retirement',
        title: 'Early Retirement',
        summary:
          'Permits insured persons with extended contribution records to retire prior to normal old-age retirement age, subject to stricter tenure requirements and age-based pension adjustments.',
        keyPoints: [
          'Typically demands substantially more contribution months than standard old-age retirement.',
          'Subject to major statutory amendments and transitional rules distinguishing pre- and post-amendment enrollees.',
          'Early retirement reductions adjust monthly benefit amounts depending on retirement age.',
        ],
        legalNote:
          'Article 64 includes multiple early-retirement tracks: the general route at age 50 with 252 actual contributions for men or 228 for women, or at age 45 with 300 actual contributions; transitional routes based on age and prior records; and a hazardous-occupation route at age 45 with 216 actual contributions for men or 180 for women, including 60 hazardous-work contributions in the preceding 10 years. Paragraph (H) also sets a special route for people first covered after the 2019 amendment took effect: age 55 for men and 52 for women, with 252 and 228 actual contributions respectively. Early-retirement pension uses the average of the last 60 contributions and age-based reductions. This guide does not cover every case; initial coverage date, occupation and the official SSC record must be checked.',
        sourceTitle: 'Social Security Law No. (1) of 2014 & Amendments',
        sourceUrl: 'https://www.ssc.gov.jo',
      },
      {
        id: 'old-age-period-completion',
        category: 'retirement',
        title: 'Adding Service Periods to Complete Old-Age Pension Contributions',
        summary:
          'The SSC provides a service for an insured person who has reached old-age pension age (60 for men, 55 for women), whose service has ended, and who has not completed 180 paid contributions to request the additional period needed.',
        keyPoints: [
          'The SSC service card requires at least 84 actual-service contributions.',
          'The cost is determined under Table 3 using the last monthly wage subject to deduction and approved by the Corporation.',
          'The request may be initiated by phone or in person with the SSC; SOCIVA does not calculate the cost or confirm entitlement.',
        ],
        legalNote:
          'Age, actual and total contribution months, and the last deductible wage must be checked against the official SSC record before applying.',
        sourceTitle: 'SSC Service Card — Adding Service Periods',
        sourceUrl: 'https://www.ssc.gov.jo/wp-content/uploads/2024/08/%D8%A5%D8%B6%D8%A7%D9%81%D8%A9-%D9%85%D8%AF%D8%AF.pdf',
      },
      {
        id: 'return-lump-sum-compensation',
        category: 'retirement',
        title: 'Returning a Previous Lump-Sum Compensation',
        summary:
          'If an insured person previously received a lump-sum compensation under Article 70(b) and later became covered by the Law again, Article 70(c) allows the compensation to be returned with the interest prescribed by the applicable bylaws.',
        keyPoints: [
          'The returned compensation period is treated as actual service for calculating an old-age or disability pension.',
          'If the insured person dies, eligible survivors may return the compensation and accrued interest under the Article.',
          'The SSC must confirm the amount, interest and settlement procedure; SOCIVA does not calculate the payable amount.',
        ],
        legalNote:
          'The prior compensation decision, subsequent coverage record and interest calculation must be verified by the Corporation under the bylaws in force.',
        sourceTitle: 'Social Security Law — Article 70(c)',
        sourceUrl: 'https://www.ssc.gov.jo/wp-content/uploads/2025/02/law-26.1.2025-compressed.pdf#page=58',
      },
      {
        id: 'old-age-retirement',
        category: 'retirement',
        title: 'Old-Age Retirement',
        summary:
          'Standard retirement pension granted upon reaching the statutory old-age threshold with the required minimum months of coverage, without early-retirement reductions.',
        keyPoints: [
          'Statutory age thresholds differentiate between male and female insured persons and hazardous occupations.',
          'Subscribers nearing retirement age without full tenure may have statutory options to complete required months.',
          'Forms the primary anchor of the Old-Age, Disability, and Death branch.',
        ],
        legalNote:
          'Confirm exact current age and month thresholds directly through official SSC channels prior to filing.',
        sourceTitle: 'SSC — Old-Age Pension Guidelines',
        sourceUrl: 'https://www.ssc.gov.jo',
      },
      {
        id: 'disability-death-insurance',
        category: 'protection',
        title: 'Disability and Death Insurance',
        summary:
          'Protects insured subscribers and their eligible dependents in cases of natural permanent disability or natural death through disability or survivor pensions.',
        keyPoints: [
          'Covers natural total or partial permanent disability confirmed by SSC medical committees after prerequisite coverage.',
          'Provides survivor pensions to eligible dependents upon natural death of a qualifying subscriber.',
          'Work-related injuries and occupational diseases are governed under the separate Work Injury branch for mandatory workers.',
        ],
        legalNote:
          'Medical committee determinations and survivor distribution rules require formal SSC adjudication.',
        sourceTitle: 'Social Security Law — Old-Age, Disability & Death Branch',
        sourceUrl: 'https://www.ssc.gov.jo',
      },
      {
        id: 'official-procedures-services',
        category: 'procedures',
        title: 'Official Procedures & Individual Services',
        summary:
          'Formal account reviews, contribution history statements, voluntary enrollment requests, and retirement benefit claims are handled directly through the Social Security Corporation.',
        keyPoints: [
          'Review official registered wage and contribution statements or file employment coverage inquiries via the SSC e-services portal.',
          'Submit voluntary subscription enrollment, wage adjustments, and monthly payments through approved SSC channels.',
          'Apply for retirement pensions, lump-sum settlements, maternity, or unemployment benefits through the official SSC portal or branches.',
        ],
        legalNote:
          'Required documents, filing steps, and deadlines follow official SSC administrative procedures published on ssc.gov.jo.',
        sourceTitle: 'Social Security Corporation — Individual E-Services',
        sourceUrl: 'https://www.ssc.gov.jo',
      },
    ],
  },
  about: {
    kicker: 'About Us · SOCIVA',
    title: 'About Us',
    subtitle:
      'SOCIVA — an independent helper project by KAVIQ for individuals in Jordan (mandatory employees and voluntary subscribers), designed to simplify Social Security calculations and rights without acting as an official SSC system.',
    missionTitle: 'Project Goal & Independence',
    missionParagraphs: [
      'SOCIVA exists to help mandatory employees and voluntary subscribers in Jordan understand how Old-Age, Disability & Death branch contributions are calculated, review preliminary retirement prerequisites, and explore future contribution scenarios in plain Arabic and English.',
      'SOCIVA is strictly an independent individual helper project. It is NOT an official system affiliated with the Social Security Corporation (SSC), has no live connection to SSC databases or electronic services, and never issues binding legal or pension determinations.',
    ],
    scopeTitle: 'Who It Serves & Service Scope',
    scopeItems: [
      'Built specifically for individual employees (mandatory coverage) and voluntary subscribers in Jordan.',
      'Contribution calculations cover only the isolated Old-Age, Disability & Death branch (6.5% employee, 11.0% employer, 17.5% voluntary) and exclude Work Injuries, Maternity, and Unemployment branches.',
      'Published standard old-age baseline conditions are checked transparently; transitional exceptions, early-retirement tracks, category-specific wage applicability and final pension determinations still require official verification.',
    ],
    privacyTitle: 'Privacy & Data Boundaries',
    privacyItems: [
      'Never requests National ID numbers, social security numbers, phone numbers, or government login passwords.',
      'Runs locally in your browser using sample values or test figures you enter yourself.',
      'When signed in, only results you explicitly choose to save are stored in your account. Older local results remain on this device and are not transferred automatically.',
      'Does not claim or simulate any live integration with Social Security Corporation databases.',
      'Clearly separates illustrative planning figures from official SSC records and decisions.',
    ],
    officialSourcesTitle: 'Official Verification & Formal Services',
    officialSourcesBody:
      'To check your official contribution statement, confirm active statutory wage ceilings and retirement rules, or submit formal claims, please use the official Social Security Corporation portal directly.',
    officialSourcesLinkLabel: 'Visit the Social Security Corporation Official Portal (ssc.gov.jo)',
    pendingVerificationSummaryTitle: 'Items Clearly Marked "Pending Legal Verification"',
    pendingVerificationItems: [
      'Applicability of general minimum-wage and insurable-ceiling figures across coverage categories and legacy exceptions.',
      'Transitional rules, hazardous-occupation routes, and final entitlement matching against official SSC records.',
      'Official monthly pension payout formulas and rates for other SSC branches.',
    ],
  },
  footer: {
    description:
      'Simplified Jordan Social Security contribution tools, preliminary checks, and guidance for employees and voluntary subscribers.',
    navigationTitle: 'Services & Pages',
    referencesTitle: 'Official Sources',
    officialPortalLink: 'Social Security Corporation Official Portal (ssc.gov.jo)',
    disclaimerNote:
      'Independent helper for individuals — not an official Social Security Corporation (SSC) system.',
    copyright: '© 2026 SOCIVA.',
  },
};
