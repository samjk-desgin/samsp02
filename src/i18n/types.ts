import {
  EligibilityValidationErrorCode,
  InsuranceHistoryContext,
  MembershipType,
  PageId,
  ScenarioValidationErrorCode,
  WageValidationErrorCode,
} from '../types/socialSecurity';

export interface GuideArticle {
  id: string;
  category: 'coverage' | 'contributions' | 'retirement' | 'protection' | 'procedures';
  title: string;
  summary: string;
  keyPoints: string[];
  legalNote: string;
  sourceTitle: string;
  sourceUrl: string;
}

export interface TranslationDictionary {
  meta: {
    parentBrandName: string;
    parentTagline: string;
    parentDescriptor: string;
    brandName: string;
    productDescriptor: string;
    productTagline: string;
    productEndorsement: string;
    kaviqIdentityLink: string;
    currencyCode: string;
    currencyName: string;
    switchToLanguageLabel: string;
    skipToContent: string;
  };
  nav: Record<PageId, string>;
  common: {
    openMenu: string;
    closeMenu: string;
    pendingVerificationLabel: string;
    illustrativeScopeLabel: string;
    verifiedPrincipleLabel: string;
    officialSourceLabel: string;
    effectiveDateLabel: string;
    ruleIdentifierLabel: string;
    monthsUnit: string;
    yearsUnit: string;
    perMonth: string;
    perYear: string;
    reset: string;
    clear: string;
    calculate: string;
    evaluatingStatus: string;
    fictionalDataNotice: string;
    disclaimerTitle: string;
    disclaimerBody: string;
    privacyShortNotice: string;
  };
  home: {
    kicker: string;
    heroTitle: string;
    heroSubtitle: string;
    independentNoticeTitle: string;
    independentNotice: string;
    primaryCta: string;
    secondaryCta: string;
    quickCalcTitle: string;
    quickCalcSubtitle: string;
    quickCalcScopeNote: string;
    quickCalcOpenFullCta: string;
    quickCalcEligibilityCta: string;
    methodologyStrip: {
      label: string;
      value: string;
    }[];
    servicesHeading: string;
    servicesSubheading: string;
    services: {
      page: PageId;
      index: string;
      title: string;
      description: string;
      actionLabel: string;
    }[];
    trustHeading: string;
    trustPoints: {
      title: string;
      body: string;
    }[];
  };
  calculator: {
    kicker: string;
    title: string;
    subtitle: string;
    membershipLabel: string;
    membershipOptions: Record<MembershipType, { label: string; description: string }>;
    wageInputLabel: string;
    wageInputPlaceholder: string;
    wageInputHelp: string;
    defaultWageNotice: string;
    samplePresetsLabel: string;
    samplePresets: { label: string; value: string }[];
    validationErrors: Record<WageValidationErrorCode, string>;
    largeWageAdvisoryTitle: string;
    largeWageAdvisoryBody: string;
    isolatedScopeWarningTitle: string;
    isolatedScopeWarningBody: string;
    saveResultLabel: string;
    savedResultsTitle: string;
    savedResultsEmpty: string;
    savedOnDeviceNote: string;
    removeSavedResultLabel: string;
    resultsHeading: string;
    resultScopeNoticeTitle: string;
    resultScopeNoticeBody: string;
    emptyStateTitle: string;
    emptyStateBody: string;
    enteredWageCardTitle: string;
    employeeShareCardTitle: string;
    voluntaryShareCardTitle: string;
    employerShareCardTitle: string;
    noEmployerShareLabel: string;
    monthlySummaryTitle: string;
    annualSummaryTitle: string;
    precisionNote2Decimals: string;
    precisionNote3Decimals: string;
    tableHeaders: {
      component: string;
      rate: string;
      monthlyAmount: string;
      annualAmount: string;
    };
    rows: {
      employeeShare: string;
      employerShare: string;
      voluntaryShare: string;
      totalIsolatedBranch: string;
      insuredWageBase: string;
    };
    calculationStepsTitle: string;
    calculationStepsSubtitle: string;
    stepLabels: {
      employeeTitle: string;
      employeeDesc: string;
      employerTitle: string;
      employerDesc: string;
      voluntaryTitle: string;
      voluntaryDesc: string;
      totalTitle: string;
      totalMandatoryDesc: string;
      totalVoluntaryDesc: string;
    };
    nextStepPlannerCta: string;
    ruleInspectorTitle: string;
    methodologyNonOfficialNotice: string;
    methodologyVerifiedGroupTitle: string;
    methodologyPendingGroupTitle: string;
    ruleInspectorFields: {
      ruleId: string;
      effectiveDate: string;
      effectiveDateValue: string;
      scope: string;
      appliedRates: string;
      otherBranches: string;
      otherBranchesNo: string;
      roundingMethod: string;
      roundingMethodValue: string;
      internalAdvisoryThreshold: string;
      internalAdvisoryThresholdValue: string;
      minimumWage: string;
      minimumWageValue: string;
      wageCeiling: string;
      wageCeilingValue: string;
      otherBranchesRates: string;
      otherBranchesRatesValue: string;
      source: string;
    };
  };
  eligibility: {
    kicker: string;
    title: string;
    subtitle: string;
    privacyBanner: string;
    proposedLawNoticeTitle: string;
    proposedLawNoticeBody: string;
    proposedLawNoticeLink: string;
    formTitle: string;
    sampleDataNotice: string;
    pendingSubmitNotice: string;
    dobLabel: string;
    dobHelp: string;
    genderLabel: string;
    genderHelp: string;
    genderOptions: {
      unspecified: string;
      male: string;
      female: string;
    };
    membershipLabel: string;
    subscribedMonthsLabel: string;
    subscribedMonthsPlaceholder: string;
    subscribedMonthsHelp: string;
    insuranceHistoryLabel: string;
    insuranceHistoryHelp: string;
    insuranceHistoryOptions: Record<InsuranceHistoryContext, string>;
    submitButton: string;
    loadSampleButton: string;
    validationErrors: Record<EligibilityValidationErrorCode, string>;
    statusLabels: {
      incomplete_input: string;
      preliminary_records_complete_pending_legal: string;
      missing_basic_prerequisites: string;
    };
    resultsTitle: string;
    resultExplanationTitle: string;
    computedAgeLabel: string;
    recordedMonthsLabel: string;
    satisfiedConditionsTitle: string;
    satisfiedConditionsNote: string;
    noSatisfiedConditions: string;
    unsatisfiedConditionsTitle: string;
    noUnsatisfiedConditions: string;
    missingRequirementsTitle: string;
    noMissingPrerequisites: string;
    conditionsTableTitle: string;
    conditionOutcomeLabels: {
      met_preliminary: string;
      missing_requirement: string;
      pending_legal_verification: string;
    };
    sourcesTitle: string;
    nextStepGuideCta: string;
    nextStepPlannerCta: string;
  };
  planner: {
    kicker: string;
    title: string;
    subtitle: string;
    notOfficialDecisionWarning: string;
    sampleAssumptionsNotice: string;
    scenarioALabel: string;
    scenarioBLabel: string;
    scenarioCLabel: string;
    addScenarioButton: string;
    removeScenarioButton: string;
    clearAllButton: string;
    saveComparisonButton: string;
    savedComparisonsTitle: string;
    savedLocallyNotice: string;
    emptySavedComparisons: string;
    loadSavedComparison: string;
    deleteSavedComparison: string;
    scenarioDefaults: {
      nameA: string;
      nameB: string;
      nameC: string;
    };
    fields: {
      scenarioName: string;
      membershipType: string;
      currentMonths: string;
      targetDate: string;
      assumedWage: string;
      annualGrowth: string;
    };
    fieldHelp: {
      currentMonths: string;
      targetDate: string;
      assumedWage: string;
      annualGrowth: string;
    };
    validationErrors: Record<ScenarioValidationErrorCode, string>;
    loadPresetComparison: string;
    resultsHeading: string;
    comparisonMatrixTitle: string;
    comparisonExplanationTitle: string;
    metrics: {
      additionalMonths: string;
      totalDuration: string;
      initialMonthlyWage: string;
      finalMonthlyWage: string;
      initialMonthlyContribution: string;
      cumulativeEmployeeOrVoluntary: string;
      cumulativeEmployer: string;
      cumulativeIsolatedTotal: string;
      estimatedMonthlyPension: string;
    };
    differenceColumn: string;
    factorExplanationsTitle: string;
    factorExplanations: {
      title: string;
      body: string;
    }[];
  };
  guide: {
    kicker: string;
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    allCategoriesLabel: string;
    categories: Record<GuideArticle['category'], string>;
    emptySearch: string;
    clearFilters: string;
    legalNotePrefix: string;
    generalPortalNote: string;
    articles: GuideArticle[];
  };
  about: {
    kicker: string;
    title: string;
    subtitle: string;
    missionTitle: string;
    missionParagraphs: string[];
    scopeTitle: string;
    scopeItems: string[];
    privacyTitle: string;
    privacyItems: string[];
    officialSourcesTitle: string;
    officialSourcesBody: string;
    officialSourcesLinkLabel: string;
    pendingVerificationSummaryTitle: string;
    pendingVerificationItems: string[];
  };
  footer: {
    description: string;
    navigationTitle: string;
    referencesTitle: string;
    officialPortalLink: string;
    disclaimerNote: string;
    copyright: string;
  };
}
