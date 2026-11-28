import assert from 'node:assert/strict';
import {
  assessPreliminaryEligibility,
  calculateContributions,
  compareRetirementScenarios,
  projectRetirementScenario,
  validateMonthlyWageInput,
  validateSubscribedMonthsInput,
} from './calculations';
import {
  GenderOption,
  InsuranceHistoryContext,
  MembershipType,
} from '../types/socialSecurity';

// 1. Mandatory Employee calculation test
{
  const validation = validateMonthlyWageInput('1000');
  assert.equal(validation.isValid, true);
  assert.equal(validation.parsedWageJOD, 1000);
  assert.equal(validation.largeWageAdvisory, false);

  const result = calculateContributions(MembershipType.MANDATORY_EMPLOYEE, 1000);
  assert.equal(result.employeeRate, 0.065);
  assert.equal(result.employerRate, 0.11);
  assert.equal(result.totalRate, 0.175);
  assert.equal(result.monthlyEmployeeContributionJOD, 65);
  assert.equal(result.monthlyEmployerContributionJOD, 110);
  assert.equal(result.monthlyTotalContributionJOD, 175);
  assert.equal(result.annualEmployeeContributionJOD, 780);
  assert.equal(result.annualEmployerContributionJOD, 1320);
  assert.equal(result.annualTotalContributionJOD, 2100);
  assert.equal(result.ruleMetadata.otherBranchesIncluded, false);
}

// 2. Voluntary Subscriber calculation test
{
  const result = calculateContributions(MembershipType.VOLUNTARY_SUBSCRIBER, 800);
  assert.equal(result.employeeRate, 0.175);
  assert.equal(result.employerRate, 0);
  assert.equal(result.monthlyEmployeeContributionJOD, 140);
  assert.equal(result.monthlyEmployerContributionJOD, 0);
  assert.equal(result.monthlyTotalContributionJOD, 140);
  assert.equal(result.annualTotalContributionJOD, 1680);
}

// 3. Empty input test
{
  const res = validateMonthlyWageInput('   ');
  assert.equal(res.isValid, false);
  assert.equal(res.errorCode, 'EMPTY_INPUT');

  const monthsEmpty = validateSubscribedMonthsInput('   ');
  assert.equal(monthsEmpty.isValid, false);
  assert.equal(monthsEmpty.errorCode, 'EMPTY_MONTHS');
}

// 4. Invalid inputs test
{
  for (const bad of ['abc', '12.34.56', '1e5', '1000 JOD', '--100']) {
    const res = validateMonthlyWageInput(bad);
    assert.equal(res.isValid, false, `Expected ${bad} to be invalid`);
    assert.equal(res.errorCode, 'INVALID_NUMBER');
  }

  for (const badMonths of ['12.5', 'abc', '1e2']) {
    const res = validateSubscribedMonthsInput(badMonths);
    assert.equal(res.isValid, false);
    assert.equal(res.errorCode, 'INVALID_MONTHS');
  }
}

// 5. Zero and negative values test
{
  const zeroRes = validateMonthlyWageInput('0');
  assert.equal(zeroRes.isValid, false);
  assert.equal(zeroRes.errorCode, 'ZERO_WAGE');

  const negRes = validateMonthlyWageInput('-450');
  assert.equal(negRes.isValid, false);
  assert.equal(negRes.errorCode, 'NEGATIVE_WAGE');

  const negMonths = validateSubscribedMonthsInput('-10');
  assert.equal(negMonths.isValid, false);
  assert.equal(negMonths.errorCode, 'NEGATIVE_MONTHS');
}

// 6. Large wage value test
{
  const largeValidation = validateMonthlyWageInput('15000');
  assert.equal(largeValidation.isValid, true);
  assert.equal(largeValidation.largeWageAdvisory, true);

  const largeCalc = calculateContributions(MembershipType.MANDATORY_EMPLOYEE, 15000);
  assert.equal(largeCalc.largeWageAdvisory, true);
  assert.equal(largeCalc.monthlyEmployeeContributionJOD, 975);
  assert.equal(largeCalc.monthlyEmployerContributionJOD, 1650);
  assert.equal(largeCalc.monthlyTotalContributionJOD, 2625);

  const overRange = validateMonthlyWageInput('999999999');
  assert.equal(overRange.isValid, false);
  assert.equal(overRange.errorCode, 'EXCEEDS_COMPUTABLE_RANGE');
}

// 7. Preliminary eligibility assessment test (incomplete, missing prerequisites, complete)
{
  const refDate = new Date(Date.UTC(2026, 10, 28));

  const incomplete = assessPreliminaryEligibility({
    dateOfBirth: '',
    gender: GenderOption.UNSPECIFIED,
    membershipType: MembershipType.MANDATORY_EMPLOYEE,
    subscribedMonthsInput: '',
    insuranceHistory: InsuranceHistoryContext.STANDARD_GENERAL,
    referenceDate: refDate,
  });
  assert.equal(incomplete.isInputValid, false);
  assert.equal(incomplete.preliminaryStatus, 'incomplete_input');
  assert.ok(incomplete.resultExplanation.en.length > 0);

  const zeroMonths = assessPreliminaryEligibility({
    dateOfBirth: '1990-01-01',
    gender: GenderOption.UNSPECIFIED,
    membershipType: MembershipType.VOLUNTARY_SUBSCRIBER,
    subscribedMonthsInput: '0',
    insuranceHistory: InsuranceHistoryContext.STANDARD_GENERAL,
    referenceDate: refDate,
  });
  assert.equal(zeroMonths.isInputValid, true);
  assert.equal(zeroMonths.preliminaryStatus, 'missing_basic_prerequisites');
  assert.ok(zeroMonths.unsatisfiedConditions.length >= 1);
  assert.ok(zeroMonths.missingRequirements.length >= 2);

  const complete = assessPreliminaryEligibility({
    dateOfBirth: '1975-05-15',
    gender: GenderOption.MALE,
    membershipType: MembershipType.MANDATORY_EMPLOYEE,
    subscribedMonthsInput: '216',
    insuranceHistory: InsuranceHistoryContext.STANDARD_GENERAL,
    referenceDate: refDate,
  });
  assert.equal(complete.isInputValid, true);
  assert.equal(complete.computedAgeYears, 51);
  assert.equal(complete.preliminaryStatus, 'preliminary_records_complete_pending_legal');
  assert.ok(complete.satisfiedConditions.length >= 4);
  assert.equal(complete.unsatisfiedConditions.length, 0);
  assert.ok(
    complete.conditions.some((c) => c.outcome === 'pending_legal_verification'),
    'Must explicitly mark unverified statutory thresholds as pending legal verification'
  );
}

// 8. Scenario projection & comparison test (including Voluntary + past target date error)
{
  const refDate = new Date(Date.UTC(2026, 10, 28)); // Nov 2026
  const comparison = compareRetirementScenarios(
    {
      id: 'A',
      name: 'Scenario A',
      membershipType: MembershipType.MANDATORY_EMPLOYEE,
      currentSubscribedMonthsInput: '120',
      targetRetirementDate: '2028-11',
      assumedMonthlyWageInput: '1000',
      annualWageGrowthPercentInput: '0',
    },
    {
      id: 'B',
      name: 'Scenario B',
      membershipType: MembershipType.VOLUNTARY_SUBSCRIBER,
      currentSubscribedMonthsInput: '120',
      targetRetirementDate: '2030-11',
      assumedMonthlyWageInput: '1200',
      annualWageGrowthPercentInput: '0',
    },
    undefined,
    refDate
  );

  assert.equal(comparison.canCompare, true);
  assert.equal(comparison.scenarioA.additionalMonthsUntilRetirement, 24);
  assert.equal(comparison.scenarioB.additionalMonthsUntilRetirement, 48);
  assert.equal(comparison.deltaAdditionalMonths, 24);
  assert.equal(comparison.deltaTotalMonths, 24);
  assert.equal(comparison.deltaInitialMonthlyWageJOD, 200);
  assert.equal(comparison.scenarioA.cumulativeTotalBranchContributionJOD, 24 * 175);
  assert.equal(comparison.scenarioB.cumulativeTotalBranchContributionJOD, 48 * 210);
  assert.equal(comparison.scenarioB.cumulativeEmployerJOD, 0);
  assert.equal(
    comparison.deltaCumulativeEmployerJOD,
    -(24 * 110)
  );
  assert.equal(comparison.scenarioA.pensionEstimateStatus, 'pending_legal_verification');
  assert.ok(comparison.narrativeSummary !== null);

  const pastDateScenario = projectRetirementScenario(
    {
      id: 'C',
      name: 'Past Target',
      membershipType: MembershipType.MANDATORY_EMPLOYEE,
      currentSubscribedMonthsInput: '100',
      targetRetirementDate: '2020-01',
      assumedMonthlyWageInput: '800',
      annualWageGrowthPercentInput: '0',
    },
    undefined,
    refDate
  );
  assert.equal(pastDateScenario.isValid, false);
  assert.ok(pastDateScenario.errors.includes('TARGET_DATE_IN_PAST'));
}

console.log('ALL SOCIALYTICS CALCULATION ENGINE TESTS PASSED');
