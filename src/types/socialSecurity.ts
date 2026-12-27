export type Language = 'ar' | 'en';

export type PageId =
  | 'home'
  | 'calculator'
  | 'eligibility'
  | 'planner'
  | 'guide'
  | 'about'
  | 'account'
  | 'profile'
  | 'account-settings'
  | 'contact'
  | 'admin';

export type UserRole = 'employee' | 'retiree' | 'voluntary_subscriber';

export enum MembershipType {
  MANDATORY_EMPLOYEE = 'mandatory_employee',
  VOLUNTARY_SUBSCRIBER = 'voluntary_subscriber',
}

export type WageCeilingTreatment = 'standard' | 'verified_historical_exception';

export enum GenderOption {
  UNSPECIFIED = 'unspecified',
  MALE = 'male',
  FEMALE = 'female',
}

export enum InsuranceHistoryContext {
  STANDARD_GENERAL = 'standard_general',
  PRE_2009_TRANSITION = 'pre_2009_transition',
  HAZARDOUS_OCCUPATION = 'hazardous_occupation',
  DISABILITY_OR_WORK_INJURY = 'disability_or_work_injury',
}

export type LegalVerificationStatus =
  | 'illustrative_isolated_branch'
  | 'pending_legal_verification';

export interface BilingualText {
  ar: string;
  en: string;
}

export interface LegalSourceReference {
  id: string;
  title: BilingualText;
  articleOrSection: BilingualText;
  effectiveDate: string | null;
  url: string | null;
  verificationStatus: LegalVerificationStatus;
}

export interface ContributionRuleSet {
  ruleId: string;
  versionLabel: string;
  effectiveDate: string | null;
  currency: 'JOD';
  branchScope: BilingualText;
  mandatoryEmployeeOldAgeDisabilityDeathRate: number;
  mandatoryEmployerOldAgeDisabilityDeathRate: number;
  voluntarySubscriberOldAgeDisabilityDeathRate: number;
  statutoryMinimumWageJOD: number | null;
  statutoryWageCeilingJOD: number | null;
  largeWageNoticeThresholdJOD: number;
  largeWageNoticeIsStatutoryLimit: false;
  otherBranchesIncluded: boolean;
  excludedBranchesNote: BilingualText;
  sourceReference: LegalSourceReference;
}

export interface WageInputPayload {
  membershipType: MembershipType;
  monthlyWageInput: string;
}

export type WageValidationErrorCode =
  | 'EMPTY_INPUT'
  | 'INVALID_NUMBER'
  | 'ZERO_WAGE'
  | 'NEGATIVE_WAGE'
  | 'SUB_FILS_PRECISION'
  | 'BELOW_FILS_COMPUTABLE_MINIMUM'
  | 'EXCEEDS_COMPUTABLE_RANGE';

export interface WageValidationResult {
  isValid: boolean;
  errorCode: WageValidationErrorCode | null;
  parsedWageJOD: number | null;
  largeWageAdvisory: boolean;
}

export interface ContributionCalculationResult {
  membershipType: MembershipType;
  enteredMonthlyWageJOD: number;
  monthlyInsuredWageJOD: number;
  wageCeilingApplied: boolean;
  wageCeilingTreatment: WageCeilingTreatment;
  employeeRate: number;
  employerRate: number;
  totalRate: number;
  monthlyEmployeeContributionJOD: number;
  monthlyEmployerContributionJOD: number;
  monthlyTotalContributionJOD: number;
  annualEmployeeContributionJOD: number;
  annualEmployerContributionJOD: number;
  annualTotalContributionJOD: number;
  largeWageAdvisory: boolean;
  ruleMetadata: {
    ruleId: string;
    effectiveDate: string | null;
    branchScope: BilingualText;
    otherBranchesIncluded: boolean;
    sourceReference: LegalSourceReference;
    wageCeilingStatus: LegalVerificationStatus;
    minimumWageStatus: LegalVerificationStatus;
  };
}

export interface EligibilityConditionCheck {
  conditionId: string;
  title: BilingualText;
  description: BilingualText;
  verificationStatus: LegalVerificationStatus;
  outcome: 'met_preliminary' | 'missing_requirement' | 'pending_legal_verification';
  observedValue: BilingualText;
  sourceReference: LegalSourceReference;
}

export interface EligibilityAssessmentInput {
  dateOfBirth: string;
  gender: GenderOption;
  membershipType: MembershipType;
  subscribedMonthsInput: string;
  actualServiceMonthsInput: string;
  insuranceHistory: InsuranceHistoryContext;
  serviceEnded?: boolean;
  officiallyClassifiedHazardousOccupation?: boolean;
  hazardousOccupationMonthsLast10YearsInput?: string;
  actualServiceMonthsBefore20140301Input?: string;
  firstCoverageDateInput?: string;
  referenceDate?: Date;
}

export type EligibilityValidationErrorCode =
  | 'MISSING_GENDER'
  | 'MISSING_DOB'
  | 'INVALID_DOB'
  | 'FUTURE_DOB'
  | 'UNREALISTIC_DOB'
  | 'MISSING_MONTHS'
  | 'INVALID_MONTHS'
  | 'NEGATIVE_MONTHS'
  | 'EXCESSIVE_MONTHS'
  | 'MISSING_ACTUAL_MONTHS'
  | 'INVALID_ACTUAL_MONTHS'
  | 'ACTUAL_EXCEEDS_TOTAL'
  | 'INVALID_HISTORICAL_ACTUAL_MONTHS'
  | 'HISTORICAL_ACTUAL_EXCEEDS_TOTAL'
  | 'INVALID_FIRST_COVERAGE_DATE'
  | 'TOTAL_EXCEEDS_POSSIBLE_MONTHS'
  | 'ACTUAL_EXCEEDS_POSSIBLE_MONTHS'
  | 'PRE2014_AFTER_FIRST_COVERAGE';

export type MonthsValidationErrorCode =
  | 'EMPTY_MONTHS'
  | 'INVALID_MONTHS'
  | 'NEGATIVE_MONTHS'
  | 'EXCESSIVE_MONTHS';

export interface MonthsValidationResult {
  isValid: boolean;
  errorCode: MonthsValidationErrorCode | null;
  parsedMonths: number | null;
}

export interface EligibilityAssessmentResult {
  isInputValid: boolean;
  validationErrors: EligibilityValidationErrorCode[];
  preliminaryStatus:
    | 'incomplete_input'
    | 'preliminary_records_complete_pending_legal'
    | 'missing_basic_prerequisites';
  computedAgeYears: number | null;
  computedAgeMonthsRemainder: number | null;
  subscribedMonths: number | null;
  actualServiceMonths: number | null;
  subscribedYearsFormatted: number | null;
  satisfiedConditions: BilingualText[];
  unsatisfiedConditions: BilingualText[];
  missingRequirements: BilingualText[];
  resultExplanation: BilingualText;
  preliminaryRouteMatches: BilingualText[];
  specialCalculationNotes: BilingualText[];
  conditions: EligibilityConditionCheck[];
  sources: LegalSourceReference[];
}

export type ScenarioId = 'A' | 'B' | 'C';

export interface RetirementScenarioInput {
  id: ScenarioId;
  name: string;
  membershipType: MembershipType;
  currentSubscribedMonthsInput: string;
  targetRetirementDate: string; // YYYY-MM
  assumedMonthlyWageInput: string;
  annualWageGrowthPercentInput: string;
  wageCeilingTreatment?: WageCeilingTreatment;
}

export type ScenarioValidationErrorCode =
  | 'EMPTY_MONTHS'
  | 'INVALID_MONTHS'
  | 'NEGATIVE_MONTHS'
  | 'INVALID_TARGET_DATE'
  | 'TARGET_DATE_IN_PAST'
  | 'EMPTY_WAGE'
  | 'INVALID_WAGE'
  | 'ZERO_OR_NEGATIVE_WAGE'
  | 'INVALID_GROWTH_RATE';

export interface RetirementScenarioProjection {
  id: ScenarioId;
  name: string;
  isValid: boolean;
  errors: ScenarioValidationErrorCode[];
  membershipType: MembershipType;
  currentSubscribedMonths: number;
  additionalMonthsUntilRetirement: number;
  totalProjectedMonths: number;
  totalProjectedYears: number;
  totalProjectedRemainderMonths: number;
  initialMonthlyWageJOD: number;
  projectedFinalMonthlyWageJOD: number;
  initialMonthlyEmployeeOrVoluntaryJOD: number;
  initialMonthlyEmployerJOD: number;
  initialMonthlyTotalJOD: number;
  cumulativeEmployeeOrVoluntaryJOD: number;
  cumulativeEmployerJOD: number;
  cumulativeTotalBranchContributionJOD: number;
  pensionEstimateStatus: 'pending_legal_verification';
}

export interface ScenarioComparisonResult {
  scenarioA: RetirementScenarioProjection;
  scenarioB: RetirementScenarioProjection;
  canCompare: boolean;
  deltaAdditionalMonths: number | null;
  deltaTotalMonths: number | null;
  deltaInitialMonthlyWageJOD: number | null;
  deltaInitialMonthlyTotalJOD: number | null;
  deltaCumulativeEmployeeOrVoluntaryJOD: number | null;
  deltaCumulativeEmployerJOD: number | null;
  deltaCumulativeTotalJOD: number | null;
  deltaFinalMonthlyWageJOD: number | null;
  narrativeSummary: BilingualText | null;
}
