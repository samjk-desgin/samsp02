// Exercise calendar calculations in Jordan's local timezone, including UTC date boundaries.
process.env.TZ = 'Asia/Amman';

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  ACTIVE_CONTRIBUTION_RULES,
  ELIGIBILITY_PLAUSIBILITY_BOUNDS,
  ELIGIBILITY_RULE_DEFINITIONS,
  OFFICIAL_LEGAL_SOURCES,
} from '../config/socialSecurityRules';
import {
  GenderOption,
  InsuranceHistoryContext,
  MembershipType,
} from '../types/socialSecurity';
import {
  addMonthsToYearMonth,
  addYearsToYearMonth,
  assessPreliminaryEligibility,
  calculateContributions,
  calculateStandardMandatoryBranchBreakdown,
  calculateMonthsBetweenYearMonth,
  compareRetirementScenarios,
  computeAgeParts,
  formatDisplayNumber,
  formatJodAmount,
  formatSignedDisplayAmount,
  getContributionDisplayDecimals,
  isValidYearMonth,
  projectRetirementScenario,
  roundToCurrency,
  roundToDisplayDecimals,
  validateMonthlyWageInput,
  validateSubscribedMonthsInput,
} from './calculations';

describe('isValidYearMonth', () => {
  it('accepts valid year-month values and rejects malformed or out-of-range months', () => {
    assert.equal(isValidYearMonth('2026-12'), true);
    assert.equal(isValidYearMonth('2000-02'), true);
    assert.equal(isValidYearMonth('2026-00'), false);
    assert.equal(isValidYearMonth('2026-13'), false);
    assert.equal(isValidYearMonth('2026-2'), false);
    assert.equal(isValidYearMonth('1899-12'), false);
    assert.equal(isValidYearMonth('2121-01'), false);
    assert.equal(isValidYearMonth('not-a-month'), false);
  });
});

describe('Centralized legal rules & source integrity', () => {
  it('keeps OADD rates isolated and displays sourced wage reference values', () => {
    assert.equal(ACTIVE_CONTRIBUTION_RULES.mandatoryEmployeeOldAgeDisabilityDeathRate, 0.065);
    assert.equal(ACTIVE_CONTRIBUTION_RULES.mandatoryEmployerOldAgeDisabilityDeathRate, 0.11);
    assert.equal(ACTIVE_CONTRIBUTION_RULES.voluntarySubscriberOldAgeDisabilityDeathRate, 0.175);
    assert.equal(ACTIVE_CONTRIBUTION_RULES.otherBranchesIncluded, false);
    assert.equal(ACTIVE_CONTRIBUTION_RULES.statutoryMinimumWageJOD, 290);
    assert.equal(ACTIVE_CONTRIBUTION_RULES.statutoryWageCeilingJOD, 3733);
    assert.equal(ACTIVE_CONTRIBUTION_RULES.largeWageNoticeThresholdJOD, 3733);
    assert.equal(ACTIVE_CONTRIBUTION_RULES.largeWageNoticeIsStatutoryLimit, false);
    assert.equal(ACTIVE_CONTRIBUTION_RULES.effectiveDate, null);
    assert.ok(ACTIVE_CONTRIBUTION_RULES.sourceReference.url?.startsWith('https://www.ssc.gov.jo/'));
    assert.equal(
      ACTIVE_CONTRIBUTION_RULES.sourceReference.verificationStatus,
      'illustrative_isolated_branch'
    );
  });

  it('marks unverified eligibility thresholds and wage schedules as pending_legal_verification', () => {
    for (const [key, src] of Object.entries(OFFICIAL_LEGAL_SOURCES)) {
      if (key === 'coverageBylaw2026') {
        assert.equal(src.effectiveDate, '2026-11-12');
      } else {
        assert.equal(src.effectiveDate, null);
      }
    }
    assert.equal(OFFICIAL_LEGAL_SOURCES.coverageBylaw2026.verificationStatus, 'pending_legal_verification');
    assert.ok(OFFICIAL_LEGAL_SOURCES.coverageBylaw2026.url?.endsWith('/4068.pdf'));
    assert.match(OFFICIAL_LEGAL_SOURCES.coverageBylaw2026.articleOrSection.en, /old-age insurance contribution rate only/i);
    assert.match(OFFICIAL_LEGAL_SOURCES.coverageBylaw2026.articleOrSection.en, /1% disability-and-death contribution/i);
    assert.ok(OFFICIAL_LEGAL_SOURCES.lawNo1Of2014Branches.url?.startsWith('https://www.ssc.gov.jo/'));
    assert.equal(
      OFFICIAL_LEGAL_SOURCES.sscPortal.verificationStatus,
      'pending_legal_verification'
    );
    assert.equal(
      OFFICIAL_LEGAL_SOURCES.lawNo1Of2014RetirementEligibility.verificationStatus,
      'pending_legal_verification'
    );
    assert.equal(OFFICIAL_LEGAL_SOURCES.insuranceBenefitsBylaw.verificationStatus, 'pending_legal_verification');
    assert.ok(OFFICIAL_LEGAL_SOURCES.insuranceBenefitsBylaw.url?.endsWith('/Insurance-Benefits-Bylaw.pdf'));
    assert.match(OFFICIAL_LEGAL_SOURCES.insuranceBenefitsBylaw.articleOrSection.en, /Article 44/);
    assert.equal(
      OFFICIAL_LEGAL_SOURCES.wageLimitsSchedule.verificationStatus,
      'pending_legal_verification'
    );
    for (const def of ELIGIBILITY_RULE_DEFINITIONS) {
      assert.equal(def.verificationStatus, 'pending_legal_verification');
    }
    assert.equal(ELIGIBILITY_PLAUSIBILITY_BOUNDS.maxPlausibleAgeYears, 120);
    assert.equal(ELIGIBILITY_PLAUSIBILITY_BOUNDS.youngAgeAdvisoryThresholdYears, 16);
    assert.equal(ELIGIBILITY_PLAUSIBILITY_BOUNDS.maxCareerMonths, 900);
  });
});

describe('validateMonthlyWageInput', () => {
  it('accepts valid integers and decimals with whitespace trimming', () => {
    const intRes = validateMonthlyWageInput(' 1000 ');
    assert.equal(intRes.isValid, true);
    assert.equal(intRes.errorCode, null);
    assert.equal(intRes.parsedWageJOD, 1000);
    assert.equal(intRes.largeWageAdvisory, false);

    const decRes = validateMonthlyWageInput('850.375');
    assert.equal(decRes.isValid, true);
    assert.equal(decRes.parsedWageJOD, 850.375);

    const minPositive = validateMonthlyWageInput('0.01');
    assert.equal(minPositive.isValid, true);
    assert.equal(minPositive.parsedWageJOD, 0.01);
  });

  it('rejects empty, non-numeric, zero, negative, and out-of-range inputs', () => {
    assert.equal(validateMonthlyWageInput('').errorCode, 'EMPTY_INPUT');
    assert.equal(validateMonthlyWageInput('   ').errorCode, 'EMPTY_INPUT');

    for (const bad of ['abc', '1,000', '12.34.56', '1e5', '1000 JOD', '--100', 'NaN', '.5']) {
      const res = validateMonthlyWageInput(bad);
      assert.equal(res.isValid, false, `Expected "${bad}" to be invalid`);
      assert.equal(res.errorCode, 'INVALID_NUMBER');
      assert.equal(res.largeWageAdvisory, false);
    }

    assert.equal(validateMonthlyWageInput('0').errorCode, 'ZERO_WAGE');
    assert.equal(validateMonthlyWageInput('0.000').errorCode, 'ZERO_WAGE');
    assert.equal(validateMonthlyWageInput('-450').errorCode, 'NEGATIVE_WAGE');
    assert.equal(validateMonthlyWageInput('-0.01').errorCode, 'NEGATIVE_WAGE');
  });

  it('rejects sub-fils (>3 decimal) inputs and <0.01 JOD inputs that would yield zero shares', () => {
    for (const subFils of ['0.0001', '0.0004', '0.0009', '100.1234', '850.5555']) {
      const res = validateMonthlyWageInput(subFils);
      assert.equal(res.isValid, false, `Expected "${subFils}" to be rejected`);
      assert.equal(res.errorCode, 'SUB_FILS_PRECISION');
      assert.equal(res.parsedWageJOD, null);
    }

    for (const tooSmall of ['0.001', '0.005', '0.007', '0.009']) {
      const res = validateMonthlyWageInput(tooSmall);
      assert.equal(res.isValid, false, `Expected "${tooSmall}" to be rejected`);
      assert.equal(res.errorCode, 'BELOW_FILS_COMPUTABLE_MINIMUM');
      assert.equal(res.parsedWageJOD, null);
    }
  });

  it('handles 3,733 JOD advisory and 100,000,000 JOD range boundaries accurately', () => {
    const exactThreshold = validateMonthlyWageInput('3733');
    assert.equal(exactThreshold.isValid, true);
    assert.equal(exactThreshold.largeWageAdvisory, false);

    const aboveThreshold = validateMonthlyWageInput('3733.01');
    assert.equal(aboveThreshold.isValid, true);
    assert.equal(aboveThreshold.largeWageAdvisory, true);

    const maxSafe = validateMonthlyWageInput('100000000');
    assert.equal(maxSafe.isValid, true);
    assert.equal(maxSafe.parsedWageJOD, 100_000_000);

    const overMax = validateMonthlyWageInput('100000000.01');
    assert.equal(overMax.isValid, false);
    assert.equal(overMax.errorCode, 'EXCEEDS_COMPUTABLE_RANGE');
  });
});

describe('calculateContributions', () => {
  it('computes Mandatory Employee (6.5% / 11% / 17.5%) monthly and annual amounts', () => {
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
    assert.equal(result.ruleMetadata.wageCeilingStatus, 'pending_legal_verification');
    assert.equal(result.ruleMetadata.minimumWageStatus, 'pending_legal_verification');
  });

  it('applies the 2026 general ceiling to ordinary mandatory wages and allows a documented historical exception', () => {
    const capped = calculateContributions(MembershipType.MANDATORY_EMPLOYEE, 4500);
    assert.equal(capped.enteredMonthlyWageJOD, 4500);
    assert.equal(capped.monthlyInsuredWageJOD, 3733);
    assert.equal(capped.wageCeilingApplied, true);
    assert.equal(capped.monthlyEmployeeContributionJOD, roundToCurrency(3733 * 0.065));
    assert.equal(capped.monthlyEmployerContributionJOD, roundToCurrency(3733 * 0.11));
    const exception = calculateContributions(MembershipType.MANDATORY_EMPLOYEE, 4500, ACTIVE_CONTRIBUTION_RULES, 'verified_historical_exception');
    assert.equal(exception.monthlyInsuredWageJOD, 4500);
    assert.equal(exception.wageCeilingApplied, false);
    const voluntary = calculateContributions(MembershipType.VOLUNTARY_SUBSCRIBER, 4500);
    assert.equal(voluntary.monthlyInsuredWageJOD, 4500);
    assert.equal(voluntary.wageCeilingApplied, false);
  });

  it('computes Voluntary Subscriber (17.5% / 0%) monthly and annual amounts', () => {
    const result = calculateContributions(MembershipType.VOLUNTARY_SUBSCRIBER, 800);
    assert.equal(result.employeeRate, 0.175);
    assert.equal(result.employerRate, 0);
    assert.equal(result.totalRate, 0.175);
    assert.equal(result.monthlyEmployeeContributionJOD, 140);
    assert.equal(result.monthlyEmployerContributionJOD, 0);
    assert.equal(result.monthlyTotalContributionJOD, 140);
    assert.equal(result.annualEmployeeContributionJOD, 1680);
    assert.equal(result.annualEmployerContributionJOD, 0);
    assert.equal(result.annualTotalContributionJOD, 1680);
  });

  it('rounds fractional JOD/fils values cleanly to 3 decimal places', () => {
    const result = calculateContributions(MembershipType.MANDATORY_EMPLOYEE, 777.55);
    assert.equal(result.monthlyEmployeeContributionJOD, roundToCurrency(777.55 * 0.065));
    assert.equal(result.monthlyEmployerContributionJOD, roundToCurrency(777.55 * 0.11));
    assert.equal(
      result.monthlyTotalContributionJOD,
      roundToCurrency(
        result.monthlyEmployeeContributionJOD + result.monthlyEmployerContributionJOD
      )
    );
  });

  it('throws on zero, negative, non-finite, sub-fils, or <0.01 JOD wages', () => {
    assert.throws(() => calculateContributions(MembershipType.MANDATORY_EMPLOYEE, 0));
    assert.throws(() => calculateContributions(MembershipType.MANDATORY_EMPLOYEE, -100));
    assert.throws(() => calculateContributions(MembershipType.VOLUNTARY_SUBSCRIBER, Number.NaN));
    assert.throws(() =>
      calculateContributions(MembershipType.VOLUNTARY_SUBSCRIBER, Number.POSITIVE_INFINITY)
    );
    assert.throws(() => calculateContributions(MembershipType.MANDATORY_EMPLOYEE, 0.0004));
    assert.throws(() => calculateContributions(MembershipType.VOLUNTARY_SUBSCRIBER, 0.0009));
    assert.throws(() => calculateContributions(MembershipType.MANDATORY_EMPLOYEE, 100.1234));
    assert.throws(() => calculateContributions(MembershipType.MANDATORY_EMPLOYEE, 0.001));
    assert.throws(() => calculateContributions(MembershipType.VOLUNTARY_SUBSCRIBER, 0.001));
    assert.throws(() => calculateContributions(MembershipType.MANDATORY_EMPLOYEE, 0.007));
  });

  it('maintains exact monthly vs 12x annual and share-sum parity across varied wages', () => {
    const testWages = [0.01, 200.07, 500, 777.55, 1000, 1750, 3000, 4500];
    for (const wage of testWages) {
      for (const membership of [
        MembershipType.MANDATORY_EMPLOYEE,
        MembershipType.VOLUNTARY_SUBSCRIBER,
      ]) {
        const res = calculateContributions(membership, wage);

        assert.equal(
          res.monthlyTotalContributionJOD,
          roundToCurrency(
            res.monthlyEmployeeContributionJOD + res.monthlyEmployerContributionJOD
          )
        );
        assert.equal(
          res.annualEmployeeContributionJOD,
          roundToCurrency(res.monthlyEmployeeContributionJOD * 12)
        );
        assert.equal(
          res.annualEmployerContributionJOD,
          roundToCurrency(res.monthlyEmployerContributionJOD * 12)
        );
        assert.equal(
          res.annualTotalContributionJOD,
          roundToCurrency(res.monthlyTotalContributionJOD * 12)
        );
        assert.equal(
          res.annualTotalContributionJOD,
          roundToCurrency(
            res.annualEmployeeContributionJOD + res.annualEmployerContributionJOD
          )
        );

        const decimals = getContributionDisplayDecimals(res);
        const dispEmp = roundToDisplayDecimals(
          res.monthlyEmployeeContributionJOD,
          decimals
        );
        const dispEr = roundToDisplayDecimals(
          res.monthlyEmployerContributionJOD,
          decimals
        );
        const dispTot = roundToDisplayDecimals(
          res.monthlyTotalContributionJOD,
          decimals
        );
        const dispAnnEmp = roundToDisplayDecimals(
          res.annualEmployeeContributionJOD,
          decimals
        );
        const dispAnnEr = roundToDisplayDecimals(
          res.annualEmployerContributionJOD,
          decimals
        );
        const dispAnnTot = roundToDisplayDecimals(
          res.annualTotalContributionJOD,
          decimals
        );

        assert.ok(
          dispEmp > 0 && dispTot > 0 && dispAnnTot > 0,
          `Accepted positive wage=${wage} must never display 0 contribution for ${membership}`
        );
        if (membership === MembershipType.MANDATORY_EMPLOYEE) {
          assert.ok(dispEr > 0 && dispAnnEr > 0);
        }
        assert.equal(
          roundToDisplayDecimals(dispEmp + dispEr, decimals),
          dispTot,
          `Displayed monthly shares must equal displayed total for wage=${wage}, membership=${membership}`
        );
        assert.equal(
          roundToDisplayDecimals(dispAnnEmp + dispAnnEr, decimals),
          dispAnnTot,
          `Displayed annual shares must equal displayed annual total for wage=${wage}, membership=${membership}`
        );
        assert.equal(
          roundToDisplayDecimals(dispTot * 12, decimals),
          dispAnnTot,
          `Displayed 12x monthly total must equal displayed annual total for wage=${wage}, membership=${membership}`
        );
        assert.equal(
          roundToDisplayDecimals(dispEmp * 12, decimals),
          dispAnnEmp,
          `Displayed 12x monthly employee/voluntary share must equal displayed annual share for wage=${wage}, membership=${membership}`
        );
        assert.equal(
          roundToDisplayDecimals(dispEr * 12, decimals),
          dispAnnEr,
          `Displayed 12x monthly employer share must equal displayed annual share for wage=${wage}, membership=${membership}`
        );
      }
    }
  });

  it('uses 2 decimals for clean qirsh amounts and 3 decimals when fractional fils exist', () => {
    const clean = calculateContributions(MembershipType.MANDATORY_EMPLOYEE, 1000);
    assert.equal(getContributionDisplayDecimals(clean), 2);
    assert.equal(formatJodAmount(clean.monthlyTotalContributionJOD, 'en', 2), '175.00 JOD');
    assert.equal(formatJodAmount(clean.annualTotalContributionJOD, 'ar', 2), '2,100.00 د.أ');

    const fractionalFils = calculateContributions(
      MembershipType.MANDATORY_EMPLOYEE,
      200.07
    );
    assert.equal(getContributionDisplayDecimals(fractionalFils), 3);
    assert.equal(fractionalFils.monthlyEmployeeContributionJOD, 13.005);
    assert.equal(fractionalFils.monthlyEmployerContributionJOD, 22.008);
    assert.equal(fractionalFils.monthlyTotalContributionJOD, 35.013);
    assert.equal(fractionalFils.annualTotalContributionJOD, 420.156);
    assert.equal(
      formatJodAmount(fractionalFils.monthlyTotalContributionJOD, 'en', 3),
      '35.013 JOD'
    );
    assert.equal(
      formatJodAmount(fractionalFils.annualTotalContributionJOD, 'en', 3),
      '420.156 JOD'
    );
  });

  it('caps ordinary mandatory wages above the 2026 ceiling while leaving standard voluntary coverage uncapped by this rule', () => {
    const atThreshold = calculateContributions(MembershipType.MANDATORY_EMPLOYEE, 3733);
    assert.equal(atThreshold.largeWageAdvisory, false);
    assert.equal(atThreshold.monthlyInsuredWageJOD, 3733);

    const aboveThreshold = calculateContributions(MembershipType.MANDATORY_EMPLOYEE, 4000);
    assert.equal(aboveThreshold.largeWageAdvisory, true);
    assert.equal(aboveThreshold.enteredMonthlyWageJOD, 4000);
    assert.equal(aboveThreshold.monthlyInsuredWageJOD, 3733);

    const voluntary = calculateContributions(MembershipType.VOLUNTARY_SUBSCRIBER, 4000);
    assert.equal(voluntary.largeWageAdvisory, false);
    assert.equal(voluntary.monthlyInsuredWageJOD, 4000);
    assert.equal(voluntary.monthlyTotalContributionJOD, 700);
    assert.equal(voluntary.annualTotalContributionJOD, 8400);
  });
});

describe('calculateStandardMandatoryBranchBreakdown', () => {
  it('reconciles full standard mandatory branch totals after applying the 2026 wage ceiling', () => {
    const capped = calculateContributions(MembershipType.MANDATORY_EMPLOYEE, 4500);
    const branches = calculateStandardMandatoryBranchBreakdown(capped.monthlyInsuredWageJOD);
    const employee = roundToCurrency(branches.reduce((sum, item) => sum + item.monthlyEmployee, 0));
    const employer = roundToCurrency(branches.reduce((sum, item) => sum + item.monthlyEmployer, 0));
    assert.equal(capped.monthlyInsuredWageJOD, 3733);
    assert.equal(employee, 279.975);
    assert.equal(employer, 531.953);
    assert.equal(roundToCurrency(employee + employer), 811.928);
  });

  it('computes every standard private-sector branch and reconciles totals', () => {
    const branches = calculateStandardMandatoryBranchBreakdown(1000);
    assert.deepEqual(branches.map((branch) => branch.key), [
      'oadd', 'work-injury', 'maternity', 'unemployment',
    ]);
    assert.deepEqual(branches.map((branch) => [branch.employeeRate, branch.employerRate]), [
      [0.065, 0.11],
      [0, 0.02],
      [0, 0.0075],
      [0.01, 0.005],
    ]);
    assert.deepEqual(branches.map((branch) => [branch.monthlyEmployee, branch.monthlyEmployer]), [
      [65, 110],
      [0, 20],
      [0, 7.5],
      [10, 5],
    ]);
    const employeeTotal = branches.reduce((sum, branch) => sum + branch.monthlyEmployee, 0);
    const employerTotal = branches.reduce((sum, branch) => sum + branch.monthlyEmployer, 0);
    assert.equal(employeeTotal, 75);
    assert.equal(employerTotal, 142.5);
    assert.equal(roundToCurrency(employeeTotal + employerTotal), 217.5);
  });

  it('reconciles the standard all-branch total at a JOD 4,500 entered wage', () => {
    const branches = calculateStandardMandatoryBranchBreakdown(4500);
    const employeeTotal = roundToCurrency(
      branches.reduce((sum, branch) => sum + branch.monthlyEmployee, 0)
    );
    const employerTotal = roundToCurrency(
      branches.reduce((sum, branch) => sum + branch.monthlyEmployer, 0)
    );

    assert.equal(employeeTotal, 337.5);
    assert.equal(employerTotal, 641.25);
    assert.equal(roundToCurrency(employeeTotal + employerTotal), 978.75);
  });

  it('rounds each branch to fils and rejects invalid wage inputs', () => {
    const branches = calculateStandardMandatoryBranchBreakdown(200.07);
    const employeeTotal = branches.reduce((sum, branch) => sum + branch.monthlyEmployee, 0);
    const employerTotal = branches.reduce((sum, branch) => sum + branch.monthlyEmployer, 0);
    assert.equal(roundToCurrency(employeeTotal), employeeTotal);
    assert.equal(roundToCurrency(employerTotal), employerTotal);
    assert.throws(() => calculateStandardMandatoryBranchBreakdown(0));
    assert.throws(() => calculateStandardMandatoryBranchBreakdown(-1));
    assert.throws(() => calculateStandardMandatoryBranchBreakdown(Number.NaN));
  });
});

describe('validateSubscribedMonthsInput', () => {
  it('accepts boundary integer values 0 and 900', () => {
    const zero = validateSubscribedMonthsInput('0');
    assert.equal(zero.isValid, true);
    assert.equal(zero.parsedMonths, 0);

    const max = validateSubscribedMonthsInput('900');
    assert.equal(max.isValid, true);
    assert.equal(max.parsedMonths, 900);
  });

  it('rejects empty, decimal, negative, and >900 month values', () => {
    assert.equal(validateSubscribedMonthsInput('   ').errorCode, 'EMPTY_MONTHS');
    assert.equal(validateSubscribedMonthsInput('12.5').errorCode, 'INVALID_MONTHS');
    assert.equal(validateSubscribedMonthsInput('abc').errorCode, 'INVALID_MONTHS');
    assert.equal(validateSubscribedMonthsInput('1e2').errorCode, 'INVALID_MONTHS');
    assert.equal(validateSubscribedMonthsInput('-1').errorCode, 'NEGATIVE_MONTHS');
    assert.equal(validateSubscribedMonthsInput('901').errorCode, 'EXCESSIVE_MONTHS');
  });
});

describe('local calendar boundaries', () => {
  it('uses the Jordan local date for age and planner month calculations near UTC midnight', () => {
    // 21:30 UTC on 31 Dec is 00:30 on 1 Jan in Jordan.
    const justAfterJordanMidnight = new Date('2026-12-31T21:30:00.000Z');

    assert.equal(computeAgeParts('2000-01-01', justAfterJordanMidnight)?.years, 27);
    assert.equal(calculateMonthsBetweenYearMonth('2027-01', justAfterJordanMidnight), 0);
    assert.equal(addMonthsToYearMonth(0, justAfterJordanMidnight), '2027-01');
  });
});

describe('computeAgeParts & assessPreliminaryEligibility', () => {
  const refDate = new Date(Date.UTC(2026, 10, 28)); // 2026-11-28

  it('handles calendar validation and exact birthday boundaries', () => {
    assert.equal(computeAgeParts('2025-02-30', refDate), null);
    assert.equal(computeAgeParts('1990-13-01', refDate), null);
    assert.equal(computeAgeParts('not-a-date', refDate), null);

    const dayBeforeBirthday = computeAgeParts('1976-11-29', refDate);
    assert.deepEqual(dayBeforeBirthday, { years: 49, monthsRemainder: 11 });

    const onBirthday = computeAgeParts('1976-11-28', refDate);
    assert.deepEqual(onBirthday, { years: 50, monthsRemainder: 0 });
  });

  it('flags empty, invalid, future, and unrealistic (>120 yrs) dates without misleading outputs', () => {
    const incomplete = assessPreliminaryEligibility({
      dateOfBirth: '',
      gender: GenderOption.UNSPECIFIED,
      membershipType: MembershipType.MANDATORY_EMPLOYEE,
      subscribedMonthsInput: '',
      actualServiceMonthsInput: '',
      insuranceHistory: InsuranceHistoryContext.STANDARD_GENERAL,
      referenceDate: refDate,
    });
    assert.equal(incomplete.isInputValid, false);
    assert.equal(incomplete.preliminaryStatus, 'incomplete_input');
    assert.ok(incomplete.validationErrors.includes('MISSING_DOB'));
    assert.ok(incomplete.validationErrors.includes('MISSING_MONTHS'));

    const future = assessPreliminaryEligibility({
      dateOfBirth: '2030-01-01',
      gender: GenderOption.MALE,
      membershipType: MembershipType.MANDATORY_EMPLOYEE,
      subscribedMonthsInput: '12',
      actualServiceMonthsInput: '12',
      insuranceHistory: InsuranceHistoryContext.STANDARD_GENERAL,
      referenceDate: refDate,
    });
    assert.equal(future.isInputValid, false);
    assert.ok(future.validationErrors.includes('FUTURE_DOB'));
    assert.equal(future.computedAgeYears, null);

    const unrealistic = assessPreliminaryEligibility({
      dateOfBirth: '1890-01-01',
      gender: GenderOption.FEMALE,
      membershipType: MembershipType.MANDATORY_EMPLOYEE,
      subscribedMonthsInput: '120',
      actualServiceMonthsInput: '120',
      insuranceHistory: InsuranceHistoryContext.STANDARD_GENERAL,
      referenceDate: refDate,
    });
    assert.equal(unrealistic.isInputValid, false);
    assert.ok(unrealistic.validationErrors.includes('UNREALISTIC_DOB'));
    assert.equal(unrealistic.computedAgeYears, null);
  });

  it('treats age under 16 as a non-statutory advisory gap rather than a verified legal ban', () => {
    const youngProfile = assessPreliminaryEligibility({
      dateOfBirth: '2014-05-01', // 12 years old on refDate
      gender: GenderOption.MALE,
      membershipType: MembershipType.MANDATORY_EMPLOYEE,
      subscribedMonthsInput: '6',
      actualServiceMonthsInput: '6',
      insuranceHistory: InsuranceHistoryContext.STANDARD_GENERAL,
      referenceDate: refDate,
    });
    assert.equal(youngProfile.isInputValid, true);
    assert.equal(youngProfile.validationErrors.length, 0);
    assert.equal(youngProfile.computedAgeYears, 12);
    assert.equal(youngProfile.preliminaryStatus, 'missing_basic_prerequisites');
    assert.ok(youngProfile.missingRequirements.length >= 1);
  });

  it('checks the standard old-age baseline using age, total months and actual-service months', () => {
    const eligibleBaseline = assessPreliminaryEligibility({
      dateOfBirth: '1960-05-15',
      gender: GenderOption.MALE,
      membershipType: MembershipType.MANDATORY_EMPLOYEE,
      subscribedMonthsInput: '180',
      actualServiceMonthsInput: '84',
      insuranceHistory: InsuranceHistoryContext.STANDARD_GENERAL,
      referenceDate: refDate,
    });
    assert.equal(eligibleBaseline.preliminaryStatus, 'preliminary_records_complete_pending_legal');
    assert.equal(eligibleBaseline.conditions.find((c) => c.conditionId === 'age-and-gender-track')?.outcome, 'met_preliminary');
    assert.equal(eligibleBaseline.conditions.find((c) => c.conditionId === 'minimum-contribution-months')?.outcome, 'met_preliminary');

    const insufficientActual = assessPreliminaryEligibility({
      dateOfBirth: '1960-05-15',
      gender: GenderOption.MALE,
      membershipType: MembershipType.MANDATORY_EMPLOYEE,
      subscribedMonthsInput: '180',
      actualServiceMonthsInput: '83',
      insuranceHistory: InsuranceHistoryContext.STANDARD_GENERAL,
      referenceDate: refDate,
    });
    assert.equal(insufficientActual.preliminaryStatus, 'missing_basic_prerequisites');
    assert.equal(insufficientActual.conditions.find((c) => c.conditionId === 'minimum-contribution-months')?.outcome, 'missing_requirement');

    const tooYoung = assessPreliminaryEligibility({
      dateOfBirth: '1972-05-15',
      gender: GenderOption.FEMALE,
      membershipType: MembershipType.VOLUNTARY_SUBSCRIBER,
      subscribedMonthsInput: '240',
      actualServiceMonthsInput: '120',
      insuranceHistory: InsuranceHistoryContext.STANDARD_GENERAL,
      referenceDate: refDate,
    });
    assert.equal(tooYoung.conditions.find((c) => c.conditionId === 'age-and-gender-track')?.outcome, 'missing_requirement');
  });

  it('identifies only preliminary matches for general and hazardous early-retirement routes', () => {
    const generalMale = assessPreliminaryEligibility({
      dateOfBirth: '1975-01-01',
      gender: GenderOption.MALE,
      membershipType: MembershipType.MANDATORY_EMPLOYEE,
      subscribedMonthsInput: '252',
      actualServiceMonthsInput: '252',
      insuranceHistory: InsuranceHistoryContext.STANDARD_GENERAL,
      serviceEnded: true,
      referenceDate: new Date(Date.UTC(2026, 11, 20)),
    });
    assert.equal(generalMale.preliminaryRouteMatches.length, 1);
    assert.ok(generalMale.preliminaryRouteMatches[0].en.includes('Article 64(a)'));

    const serviceNotEnded = assessPreliminaryEligibility({
      dateOfBirth: '1975-01-01',
      gender: GenderOption.MALE,
      membershipType: MembershipType.MANDATORY_EMPLOYEE,
      subscribedMonthsInput: '252',
      actualServiceMonthsInput: '252',
      insuranceHistory: InsuranceHistoryContext.STANDARD_GENERAL,
      serviceEnded: false,
      referenceDate: new Date(Date.UTC(2026, 11, 20)),
    });
    assert.equal(serviceNotEnded.preliminaryRouteMatches.length, 0);

    const hazardous = assessPreliminaryEligibility({
      dateOfBirth: '1980-01-01',
      gender: GenderOption.FEMALE,
      membershipType: MembershipType.MANDATORY_EMPLOYEE,
      subscribedMonthsInput: '180',
      actualServiceMonthsInput: '180',
      insuranceHistory: InsuranceHistoryContext.HAZARDOUS_OCCUPATION,
      serviceEnded: true,
      officiallyClassifiedHazardousOccupation: true,
      hazardousOccupationMonthsLast10YearsInput: '60',
      referenceDate: new Date(Date.UTC(2026, 11, 20)),
    });
    assert.equal(hazardous.preliminaryRouteMatches.length, 1);
    assert.ok(hazardous.preliminaryRouteMatches[0].en.includes('Article 64(c)'));

    const belowHazardousMinimum = assessPreliminaryEligibility({
      dateOfBirth: '1980-01-01',
      gender: GenderOption.FEMALE,
      membershipType: MembershipType.MANDATORY_EMPLOYEE,
      subscribedMonthsInput: '180',
      actualServiceMonthsInput: '180',
      insuranceHistory: InsuranceHistoryContext.HAZARDOUS_OCCUPATION,
      serviceEnded: true,
      officiallyClassifiedHazardousOccupation: true,
      hazardousOccupationMonthsLast10YearsInput: '59',
      referenceDate: new Date(Date.UTC(2026, 11, 20)),
    });
    assert.equal(belowHazardousMinimum.preliminaryRouteMatches.length, 0);

    const unclassified = assessPreliminaryEligibility({
      dateOfBirth: '1980-01-01',
      gender: GenderOption.FEMALE,
      membershipType: MembershipType.MANDATORY_EMPLOYEE,
      subscribedMonthsInput: '180',
      actualServiceMonthsInput: '180',
      insuranceHistory: InsuranceHistoryContext.HAZARDOUS_OCCUPATION,
      serviceEnded: true,
      officiallyClassifiedHazardousOccupation: false,
      hazardousOccupationMonthsLast10YearsInput: '60',
      referenceDate: new Date(Date.UTC(2026, 11, 20)),
    });
    assert.equal(unclassified.preliminaryRouteMatches.length, 0);

    const hazardousServiceActive = assessPreliminaryEligibility({
      dateOfBirth: '1980-01-01',
      gender: GenderOption.FEMALE,
      membershipType: MembershipType.MANDATORY_EMPLOYEE,
      subscribedMonthsInput: '180',
      actualServiceMonthsInput: '180',
      insuranceHistory: InsuranceHistoryContext.HAZARDOUS_OCCUPATION,
      serviceEnded: false,
      officiallyClassifiedHazardousOccupation: true,
      hazardousOccupationMonthsLast10YearsInput: '60',
      referenceDate: new Date(Date.UTC(2026, 11, 20)),
    });
    assert.equal(hazardousServiceActive.preliminaryRouteMatches.length, 0);
  });

  it('applies standard old-age prerequisites to pre-2009 records without inventing a separate pension route', () => {
    const assessment = assessPreliminaryEligibility({
      dateOfBirth: '1975-01-01',
      gender: GenderOption.MALE,
      membershipType: MembershipType.MANDATORY_EMPLOYEE,
      subscribedMonthsInput: '120',
      actualServiceMonthsInput: '80',
      insuranceHistory: InsuranceHistoryContext.PRE_2009_TRANSITION,
      serviceEnded: false,
      referenceDate: new Date(Date.UTC(2026, 11, 20)),
    });
    assert.equal(assessment.preliminaryStatus, 'missing_basic_prerequisites');
    assert.ok(assessment.missingRequirements.some((item) => item.en.includes('180 months')));
    assert.ok(assessment.missingRequirements.some((item) => item.en.includes('84')));
    assert.equal(assessment.preliminaryRouteMatches.length, 0);
  });

  it('explains missing hazardous-route conditions instead of returning an unexplained pending result', () => {
    const assessment = assessPreliminaryEligibility({
      dateOfBirth: '1982-01-01',
      gender: GenderOption.FEMALE,
      membershipType: MembershipType.MANDATORY_EMPLOYEE,
      subscribedMonthsInput: '180',
      actualServiceMonthsInput: '179',
      insuranceHistory: InsuranceHistoryContext.HAZARDOUS_OCCUPATION,
      serviceEnded: false,
      officiallyClassifiedHazardousOccupation: false,
      hazardousOccupationMonthsLast10YearsInput: '59',
      referenceDate: new Date(Date.UTC(2026, 11, 20)),
    });
    assert.equal(assessment.preliminaryStatus, 'missing_basic_prerequisites');
    assert.equal(assessment.preliminaryRouteMatches.length, 0);
    assert.ok(assessment.missingRequirements.some((item) => item.en.includes('service to have ended')));
    assert.ok(assessment.missingRequirements.some((item) => item.en.includes('age 45')));
    assert.ok(assessment.missingRequirements.some((item) => item.en.includes('180')));
    assert.ok(assessment.missingRequirements.some((item) => item.en.includes('officially recorded')));
    assert.ok(assessment.missingRequirements.some((item) => item.en.includes('60 contributions')));
  });

  it('does not present disability or work-injury claims as retirement eligibility results', () => {
    const assessment = assessPreliminaryEligibility({
      dateOfBirth: '1970-01-01',
      gender: GenderOption.MALE,
      membershipType: MembershipType.MANDATORY_EMPLOYEE,
      subscribedMonthsInput: '80',
      actualServiceMonthsInput: '80',
      insuranceHistory: InsuranceHistoryContext.DISABILITY_OR_WORK_INJURY,
      firstCoverageDateInput: '2019-10-02',
      serviceEnded: false,
      referenceDate: new Date(Date.UTC(2026, 11, 20)),
    });
    assert.equal(assessment.preliminaryStatus, 'preliminary_records_complete_pending_legal');
    assert.equal(assessment.preliminaryRouteMatches.length, 0);
    assert.ok(assessment.specialCalculationNotes.some((item) => item.en.includes('does not assess disability pensions')));
    assert.ok(assessment.resultExplanation.en.includes('outside the scope'));
  });

  it('checks Article 64(h) first-coverage date and gender-specific thresholds', () => {
    const maleMatch = assessPreliminaryEligibility({
      dateOfBirth: '1970-01-01',
      gender: GenderOption.MALE,
      membershipType: MembershipType.MANDATORY_EMPLOYEE,
      subscribedMonthsInput: '252',
      actualServiceMonthsInput: '252',
      insuranceHistory: InsuranceHistoryContext.STANDARD_GENERAL,
      firstCoverageDateInput: '2019-10-02',
      serviceEnded: true,
      referenceDate: new Date(Date.UTC(2026, 11, 20)),
    });
    assert.ok(maleMatch.preliminaryRouteMatches.some((route) => route.en.includes('Article 64(h)')));

    const maleStillWorking = assessPreliminaryEligibility({
      dateOfBirth: '1970-01-01',
      gender: GenderOption.MALE,
      membershipType: MembershipType.MANDATORY_EMPLOYEE,
      subscribedMonthsInput: '252',
      actualServiceMonthsInput: '252',
      insuranceHistory: InsuranceHistoryContext.STANDARD_GENERAL,
      firstCoverageDateInput: '2019-10-02',
      serviceEnded: false,
      referenceDate: new Date(Date.UTC(2026, 11, 20)),
    });
    assert.ok(maleStillWorking.preliminaryRouteMatches.some((route) => route.en.includes('Article 64(h)')));

    const femaleMatch = assessPreliminaryEligibility({
      dateOfBirth: '1974-01-01',
      gender: GenderOption.FEMALE,
      membershipType: MembershipType.MANDATORY_EMPLOYEE,
      subscribedMonthsInput: '228',
      actualServiceMonthsInput: '228',
      insuranceHistory: InsuranceHistoryContext.STANDARD_GENERAL,
      firstCoverageDateInput: '2019-10-02',
      serviceEnded: true,
      referenceDate: new Date(Date.UTC(2026, 11, 20)),
    });
    assert.ok(femaleMatch.preliminaryRouteMatches.some((route) => route.en.includes('Article 64(h)')));

    const coverageOnEffectiveDate = assessPreliminaryEligibility({
      dateOfBirth: '1970-01-01',
      gender: GenderOption.MALE,
      membershipType: MembershipType.MANDATORY_EMPLOYEE,
      subscribedMonthsInput: '252',
      actualServiceMonthsInput: '252',
      insuranceHistory: InsuranceHistoryContext.STANDARD_GENERAL,
      firstCoverageDateInput: '2019-10-01',
      serviceEnded: true,
      referenceDate: new Date(Date.UTC(2026, 11, 20)),
    });
    assert.ok(!coverageOnEffectiveDate.preliminaryRouteMatches.some((route) => route.en.includes('Article 64(h)')));

    const belowThreshold = assessPreliminaryEligibility({
      dateOfBirth: '1970-01-01',
      gender: GenderOption.MALE,
      membershipType: MembershipType.MANDATORY_EMPLOYEE,
      subscribedMonthsInput: '251',
      actualServiceMonthsInput: '251',
      insuranceHistory: InsuranceHistoryContext.STANDARD_GENERAL,
      firstCoverageDateInput: '2019-10-02',
      serviceEnded: true,
      referenceDate: new Date(Date.UTC(2026, 11, 20)),
    });
    assert.ok(!belowThreshold.preliminaryRouteMatches.some((route) => route.en.includes('Article 64(h)')));
  });

  it('identifies the Article 65 old-age service-completion route only when its basic conditions are met', () => {
    const referenceDate = new Date(Date.UTC(2026, 11, 20));
    const maleMatch = assessPreliminaryEligibility({
      dateOfBirth: '1966-12-20',
      gender: GenderOption.MALE,
      membershipType: MembershipType.MANDATORY_EMPLOYEE,
      subscribedMonthsInput: '120',
      actualServiceMonthsInput: '84',
      insuranceHistory: InsuranceHistoryContext.STANDARD_GENERAL,
      serviceEnded: true,
      referenceDate,
    });
    assert.ok(maleMatch.preliminaryRouteMatches.some((route) => route.en.includes('Article 65')));

    const femaleMatch = assessPreliminaryEligibility({
      dateOfBirth: '1971-12-20',
      gender: GenderOption.FEMALE,
      membershipType: MembershipType.MANDATORY_EMPLOYEE,
      subscribedMonthsInput: '120',
      actualServiceMonthsInput: '84',
      insuranceHistory: InsuranceHistoryContext.STANDARD_GENERAL,
      serviceEnded: true,
      referenceDate,
    });
    assert.ok(femaleMatch.preliminaryRouteMatches.some((route) => route.en.includes('Article 65')));

    const belowActualMinimum = assessPreliminaryEligibility({
      dateOfBirth: '1966-12-20',
      gender: GenderOption.MALE,
      membershipType: MembershipType.MANDATORY_EMPLOYEE,
      subscribedMonthsInput: '120',
      actualServiceMonthsInput: '83',
      insuranceHistory: InsuranceHistoryContext.STANDARD_GENERAL,
      serviceEnded: true,
      referenceDate,
    });
    assert.ok(!belowActualMinimum.preliminaryRouteMatches.some((route) => route.en.includes('Article 65')));

    const serviceNotEnded = assessPreliminaryEligibility({
      dateOfBirth: '1966-12-20',
      gender: GenderOption.MALE,
      membershipType: MembershipType.MANDATORY_EMPLOYEE,
      subscribedMonthsInput: '120',
      actualServiceMonthsInput: '84',
      insuranceHistory: InsuranceHistoryContext.STANDARD_GENERAL,
      serviceEnded: false,
      referenceDate,
    });
    assert.ok(!serviceNotEnded.preliminaryRouteMatches.some((route) => route.en.includes('Article 65')));
  });

  it('checks Article 64(b) transitional cohorts and distinguishes Article 64(g) calculation treatment', () => {
    const refDate = new Date(Date.UTC(2026, 11, 20));
    const b1 = assessPreliminaryEligibility({
      dateOfBirth: '1970-02-27',
      gender: GenderOption.MALE,
      membershipType: MembershipType.MANDATORY_EMPLOYEE,
      subscribedMonthsInput: '228',
      actualServiceMonthsInput: '228',
      insuranceHistory: InsuranceHistoryContext.STANDARD_GENERAL,
      serviceEnded: true,
      referenceDate: refDate,
    });
    assert.ok(b1.preliminaryRouteMatches.some((route) => route.en.includes('Article 64(b)(1)')));

    const b4 = assessPreliminaryEligibility({
      dateOfBirth: '1969-02-27',
      gender: GenderOption.MALE,
      membershipType: MembershipType.MANDATORY_EMPLOYEE,
      subscribedMonthsInput: '228',
      actualServiceMonthsInput: '228',
      actualServiceMonthsBefore20140301Input: '215',
      insuranceHistory: InsuranceHistoryContext.STANDARD_GENERAL,
      serviceEnded: true,
      referenceDate: refDate,
    });
    assert.ok(b4.preliminaryRouteMatches.some((route) => route.en.includes('Article 64(b)(4)')));
    assert.ok(!b4.preliminaryRouteMatches.some((route) => route.en.includes('Article 64(g)')));

    const specialCalculation = assessPreliminaryEligibility({
      dateOfBirth: '1970-02-28',
      gender: GenderOption.MALE,
      membershipType: MembershipType.MANDATORY_EMPLOYEE,
      subscribedMonthsInput: '252',
      actualServiceMonthsInput: '252',
      actualServiceMonthsBefore20140301Input: '216',
      insuranceHistory: InsuranceHistoryContext.STANDARD_GENERAL,
      serviceEnded: true,
      referenceDate: refDate,
    });
    assert.ok(specialCalculation.specialCalculationNotes.some((note) => note.en.includes('Article 64(g)')));
    assert.ok(specialCalculation.preliminaryRouteMatches.some((route) => route.en.includes('Article 64(g)')));
    assert.ok(specialCalculation.preliminaryRouteMatches.some((route) => route.en.includes('Article 64(a)')));

    // Article 64(g) is a special exception to paragraphs (a)-(d) and does not
    // state the service-termination condition required by the general route.
    const article64gStillWorking = assessPreliminaryEligibility({
      dateOfBirth: '1970-02-28',
      gender: GenderOption.MALE,
      membershipType: MembershipType.MANDATORY_EMPLOYEE,
      subscribedMonthsInput: '216',
      actualServiceMonthsInput: '216',
      actualServiceMonthsBefore20140301Input: '216',
      insuranceHistory: InsuranceHistoryContext.STANDARD_GENERAL,
      serviceEnded: false,
      referenceDate: refDate,
    });
    assert.ok(article64gStillWorking.preliminaryRouteMatches.some((route) => route.en.includes('Article 64(g)')));
    assert.ok(!article64gStillWorking.preliminaryRouteMatches.some((route) => route.en.includes('Article 64(a)')));

    const unspecifiedGenderArticle64g = assessPreliminaryEligibility({
      dateOfBirth: '1970-02-28',
      gender: GenderOption.UNSPECIFIED,
      membershipType: MembershipType.MANDATORY_EMPLOYEE,
      subscribedMonthsInput: '216',
      actualServiceMonthsInput: '216',
      actualServiceMonthsBefore20140301Input: '216',
      insuranceHistory: InsuranceHistoryContext.STANDARD_GENERAL,
      serviceEnded: false,
      referenceDate: refDate,
    });
    assert.ok(!unspecifiedGenderArticle64g.preliminaryRouteMatches.some((route) => route.en.includes('Article 64(g)')));

    const femaleArticle64g = assessPreliminaryEligibility({
      dateOfBirth: '1969-02-27',
      gender: GenderOption.FEMALE,
      membershipType: MembershipType.MANDATORY_EMPLOYEE,
      subscribedMonthsInput: '180',
      actualServiceMonthsInput: '180',
      actualServiceMonthsBefore20140301Input: '180',
      insuranceHistory: InsuranceHistoryContext.STANDARD_GENERAL,
      serviceEnded: true,
      referenceDate: refDate,
    });
    assert.ok(femaleArticle64g.preliminaryRouteMatches.some((route) => route.en.includes('Article 64(g)')));

    const belowArticle64gThreshold = assessPreliminaryEligibility({
      dateOfBirth: '1970-02-27',
      gender: GenderOption.MALE,
      membershipType: MembershipType.MANDATORY_EMPLOYEE,
      subscribedMonthsInput: '215',
      actualServiceMonthsInput: '215',
      actualServiceMonthsBefore20140301Input: '215',
      insuranceHistory: InsuranceHistoryContext.STANDARD_GENERAL,
      serviceEnded: true,
      referenceDate: refDate,
    });
    assert.ok(!belowArticle64gThreshold.preliminaryRouteMatches.some((route) => route.en.includes('Article 64(g)')));

    const inconsistentHistory = assessPreliminaryEligibility({
      dateOfBirth: '1970-02-28',
      gender: GenderOption.MALE,
      membershipType: MembershipType.MANDATORY_EMPLOYEE,
      subscribedMonthsInput: '200',
      actualServiceMonthsInput: '200',
      actualServiceMonthsBefore20140301Input: '216',
      insuranceHistory: InsuranceHistoryContext.STANDARD_GENERAL,
      serviceEnded: true,
      referenceDate: refDate,
    });
    assert.ok(!inconsistentHistory.preliminaryRouteMatches.some((route) => route.en.includes('Article 64(g)')));
  });


  it('uses 2014-02-28 as the final day before the Law took effect on 2014-03-01 for Article 64(b) age cohorts', () => {
    const february27Birthday = assessPreliminaryEligibility({
      dateOfBirth: '1970-02-27',
      gender: GenderOption.MALE,
      membershipType: MembershipType.MANDATORY_EMPLOYEE,
      subscribedMonthsInput: '228',
      actualServiceMonthsInput: '228',
      insuranceHistory: InsuranceHistoryContext.STANDARD_GENERAL,
      serviceEnded: true,
      referenceDate: new Date(Date.UTC(2026, 11, 20)),
    });
    assert.ok(february27Birthday.preliminaryRouteMatches.some((route) => route.en.includes('Article 64(b)(1)')));

    const february28Birthday = assessPreliminaryEligibility({
      dateOfBirth: '1970-02-28',
      gender: GenderOption.MALE,
      membershipType: MembershipType.MANDATORY_EMPLOYEE,
      subscribedMonthsInput: '228',
      actualServiceMonthsInput: '228',
      insuranceHistory: InsuranceHistoryContext.STANDARD_GENERAL,
      serviceEnded: true,
      referenceDate: new Date(Date.UTC(2026, 11, 20)),
    });
    assert.ok(february28Birthday.preliminaryRouteMatches.some((route) => route.en.includes('Article 64(b)(1)')));

    const march1Birthday = assessPreliminaryEligibility({
      dateOfBirth: '1970-03-01',
      gender: GenderOption.MALE,
      membershipType: MembershipType.MANDATORY_EMPLOYEE,
      subscribedMonthsInput: '228',
      actualServiceMonthsInput: '228',
      insuranceHistory: InsuranceHistoryContext.STANDARD_GENERAL,
      serviceEnded: true,
      referenceDate: new Date(Date.UTC(2026, 11, 20)),
    });
    assert.ok(!march1Birthday.preliminaryRouteMatches.some((route) => route.en.includes('Article 64(b)(1)')));
  });

  it('does not show an early-retirement route match as a failure of basic old-age prerequisites', () => {
    const earlyRoute = assessPreliminaryEligibility({
      dateOfBirth: '1975-01-01',
      gender: GenderOption.MALE,
      membershipType: MembershipType.MANDATORY_EMPLOYEE,
      subscribedMonthsInput: '252',
      actualServiceMonthsInput: '252',
      insuranceHistory: InsuranceHistoryContext.STANDARD_GENERAL,
      serviceEnded: true,
      referenceDate: new Date(Date.UTC(2026, 11, 20)),
    });
    assert.equal(earlyRoute.preliminaryStatus, 'preliminary_records_complete_pending_legal');
    assert.ok(earlyRoute.missingRequirements.length > 0);
    assert.ok(earlyRoute.resultExplanation.en.includes('early-retirement'));
  });

  it('handles zero months & unspecified gender, and marks complete profile thresholds pending legal verification', () => {
    const zeroMonths = assessPreliminaryEligibility({
      dateOfBirth: '1990-01-01',
      gender: GenderOption.UNSPECIFIED,
      membershipType: MembershipType.VOLUNTARY_SUBSCRIBER,
      subscribedMonthsInput: '0',
      actualServiceMonthsInput: '0',
      insuranceHistory: InsuranceHistoryContext.STANDARD_GENERAL,
      referenceDate: refDate,
    });
    assert.equal(zeroMonths.isInputValid, true);
    assert.equal(zeroMonths.preliminaryStatus, 'missing_basic_prerequisites');
    assert.ok(zeroMonths.unsatisfiedConditions.length >= 1);
    assert.ok(zeroMonths.missingRequirements.length >= 2);

    const complete = assessPreliminaryEligibility({
      dateOfBirth: '1960-05-15',
      gender: GenderOption.MALE,
      membershipType: MembershipType.MANDATORY_EMPLOYEE,
      subscribedMonthsInput: '216',
      actualServiceMonthsInput: '84',
      insuranceHistory: InsuranceHistoryContext.STANDARD_GENERAL,
      referenceDate: refDate,
    });
    assert.equal(complete.isInputValid, true);
    assert.equal(complete.computedAgeYears, 66);
    assert.equal(complete.actualServiceMonths, 84);
    assert.equal(complete.preliminaryStatus, 'preliminary_records_complete_pending_legal');
    assert.ok(complete.satisfiedConditions.length >= 4);
    assert.equal(complete.unsatisfiedConditions.length, 0);
    assert.equal(complete.conditions.find((c) => c.conditionId === 'age-and-gender-track')?.outcome, 'met_preliminary');
    assert.equal(complete.conditions.find((c) => c.conditionId === 'minimum-contribution-months')?.outcome, 'met_preliminary');
    assert.equal(complete.conditions.find((c) => c.conditionId === 'enrollment-history-and-amendments')?.outcome, 'pending_legal_verification');
  });
});

describe('projectRetirementScenario & compareRetirementScenarios', () => {
  const refDate = new Date(Date.UTC(2026, 10, 28)); // 2026-11

  it('calculates month differences accurately and validates YYYY-MM format', () => {
    assert.equal(calculateMonthsBetweenYearMonth('2026-11', refDate), 0);
    assert.equal(calculateMonthsBetweenYearMonth(' 2028-11 ', refDate), 24);
    assert.equal(calculateMonthsBetweenYearMonth('2026-13', refDate), null);
    assert.equal(calculateMonthsBetweenYearMonth('', refDate), null);
  });

  it('compares Mandatory vs Voluntary scenarios accurately and keeps pension pending verification', () => {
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
    assert.equal(comparison.deltaCumulativeEmployerJOD, -(24 * 110));
    assert.equal(comparison.scenarioA.pensionEstimateStatus, 'pending_legal_verification');
    assert.equal(comparison.scenarioB.pensionEstimateStatus, 'pending_legal_verification');
    assert.ok(comparison.narrativeSummary !== null);
  });

  it('applies annual step growth cleanly and allows 0 additional months in current month', () => {
    const growthProj = projectRetirementScenario(
      {
        id: 'A',
        name: 'Growth',
        membershipType: MembershipType.VOLUNTARY_SUBSCRIBER,
        currentSubscribedMonthsInput: '0',
        targetRetirementDate: '2028-11', // 24 months: 12 at 1000, 12 at 1100
        assumedMonthlyWageInput: '1000',
        annualWageGrowthPercentInput: '10',
      },
      undefined,
      refDate
    );
    assert.equal(growthProj.isValid, true);
    assert.equal(growthProj.projectedFinalMonthlyWageJOD, 1100);
    assert.equal(
      growthProj.cumulativeTotalBranchContributionJOD,
      roundToCurrency(12 * 1000 * 0.175 + 12 * 1100 * 0.175)
    );

    const immediateProj = projectRetirementScenario(
      {
        id: 'B',
        name: 'Immediate',
        membershipType: MembershipType.MANDATORY_EMPLOYEE,
        currentSubscribedMonthsInput: '240',
        targetRetirementDate: '2026-11',
        assumedMonthlyWageInput: '900',
        annualWageGrowthPercentInput: '',
      },
      undefined,
      refDate
    );
    assert.equal(immediateProj.isValid, true);
    assert.equal(immediateProj.additionalMonthsUntilRetirement, 0);
    assert.equal(immediateProj.totalProjectedMonths, 240);
    assert.equal(immediateProj.cumulativeTotalBranchContributionJOD, 0);
  });

  it('applies the general ceiling month by month in mandatory retirement projections, unless a documented exception is selected', () => {
    const standard = projectRetirementScenario({ id: 'A', name: 'Capped', membershipType: MembershipType.MANDATORY_EMPLOYEE, currentSubscribedMonthsInput: '120', targetRetirementDate: '2028-11', assumedMonthlyWageInput: '4500', annualWageGrowthPercentInput: '0' }, ACTIVE_CONTRIBUTION_RULES, refDate);
    assert.equal(standard.initialMonthlyWageJOD, 3733);
    assert.equal(standard.projectedFinalMonthlyWageJOD, 3733);
    assert.equal(standard.cumulativeEmployeeOrVoluntaryJOD, roundToCurrency(24 * roundToCurrency(3733 * 0.065)));
    assert.equal(standard.cumulativeEmployerJOD, roundToCurrency(24 * roundToCurrency(3733 * 0.11)));

    const exception = projectRetirementScenario({ id: 'B', name: 'Verified exception', membershipType: MembershipType.MANDATORY_EMPLOYEE, currentSubscribedMonthsInput: '120', targetRetirementDate: '2028-11', assumedMonthlyWageInput: '4500', annualWageGrowthPercentInput: '0', wageCeilingTreatment: 'verified_historical_exception' }, ACTIVE_CONTRIBUTION_RULES, refDate);
    assert.equal(exception.initialMonthlyWageJOD, 4500);
    assert.equal(exception.projectedFinalMonthlyWageJOD, 4500);
    assert.equal(exception.cumulativeEmployeeOrVoluntaryJOD, roundToCurrency(24 * roundToCurrency(4500 * 0.065)));
  });

  it('rounds projected monthly wages and contribution shares to fils before accumulating', () => {
    const projection = projectRetirementScenario(
      {
        id: 'A',
        name: 'Fils rounding',
        membershipType: MembershipType.VOLUNTARY_SUBSCRIBER,
        currentSubscribedMonthsInput: '0',
        targetRetirementDate: '2028-11',
        assumedMonthlyWageInput: '200.07',
        annualWageGrowthPercentInput: '1.25',
      },
      undefined,
      refDate
    );

    const yearTwoWage = roundToCurrency(200.07 * 1.0125);
    const firstYearMonthlyShare = roundToCurrency(200.07 * 0.175);
    const secondYearMonthlyShare = roundToCurrency(yearTwoWage * 0.175);

    assert.equal(projection.isValid, true);
    assert.equal(projection.projectedFinalMonthlyWageJOD, yearTwoWage);
    assert.equal(
      projection.cumulativeTotalBranchContributionJOD,
      roundToCurrency(12 * firstYearMonthlyShare + 12 * secondYearMonthlyShare)
    );
  });

  it('rejects invalid scenario inputs and suppresses comparison deltas when either scenario is invalid', () => {
    const invalidAll = projectRetirementScenario(
      {
        id: 'C',
        name: 'Invalid',
        membershipType: MembershipType.MANDATORY_EMPLOYEE,
        currentSubscribedMonthsInput: '',
        targetRetirementDate: '2020-01',
        assumedMonthlyWageInput: '0',
        annualWageGrowthPercentInput: '30',
      },
      undefined,
      refDate
    );
    assert.equal(invalidAll.isValid, false);
    assert.ok(invalidAll.errors.includes('EMPTY_MONTHS'));
    assert.ok(invalidAll.errors.includes('TARGET_DATE_IN_PAST'));
    assert.ok(invalidAll.errors.includes('ZERO_OR_NEGATIVE_WAGE'));
    assert.ok(invalidAll.errors.includes('INVALID_GROWTH_RATE'));

    const brokenCompare = compareRetirementScenarios(
      {
        id: 'A',
        name: 'Valid A',
        membershipType: MembershipType.MANDATORY_EMPLOYEE,
        currentSubscribedMonthsInput: '100',
        targetRetirementDate: '2028-11',
        assumedMonthlyWageInput: '1000',
        annualWageGrowthPercentInput: '2',
      },
      {
        id: 'B',
        name: 'Invalid B',
        membershipType: MembershipType.MANDATORY_EMPLOYEE,
        currentSubscribedMonthsInput: '12.5',
        targetRetirementDate: '',
        assumedMonthlyWageInput: '-500',
        annualWageGrowthPercentInput: '-15',
      },
      undefined,
      refDate
    );
    assert.equal(brokenCompare.canCompare, false);
    assert.equal(brokenCompare.deltaTotalMonths, null);
    assert.equal(brokenCompare.deltaCumulativeTotalJOD, null);
    assert.equal(brokenCompare.narrativeSummary, null);
    assert.ok(brokenCompare.scenarioB.errors.includes('INVALID_MONTHS'));
    assert.ok(brokenCompare.scenarioB.errors.includes('INVALID_TARGET_DATE'));
    assert.ok(brokenCompare.scenarioB.errors.includes('ZERO_OR_NEGATIVE_WAGE'));
    assert.ok(brokenCompare.scenarioB.errors.includes('INVALID_GROWTH_RATE'));
  });

  it('rounds and formats display deltas consistently between comparison table and narrative summary', () => {
    assert.equal(roundToDisplayDecimals(14698.605, 2), 14698.61);
    assert.equal(roundToDisplayDecimals(-14698.605, 2), -14698.61);
    assert.equal(roundToDisplayDecimals(-0.001, 2), 0);
    assert.equal(formatDisplayNumber(14698.605, 2), '14,698.61');
    assert.equal(formatSignedDisplayAmount(14698.605, 'JOD', 2), '+14,698.61 JOD');
    assert.equal(formatSignedDisplayAmount(-14698.605, 'JOD', 2), '-14,698.61 JOD');
    assert.equal(formatSignedDisplayAmount(-0.001, 'JOD', 2), '0.00 JOD');

    // Default Planner baseline (900 JOD / 2% / +5 yrs) vs extended (1150 JOD / 3% / +9 yrs)
    const defaultComparison = compareRetirementScenarios(
      {
        id: 'A',
        name: 'Baseline Path',
        membershipType: MembershipType.MANDATORY_EMPLOYEE,
        currentSubscribedMonthsInput: '120',
        targetRetirementDate: addYearsToYearMonth(5, refDate),
        assumedMonthlyWageInput: '900',
        annualWageGrowthPercentInput: '2',
      },
      {
        id: 'B',
        name: 'Extended Tenure & Wage Growth',
        membershipType: MembershipType.MANDATORY_EMPLOYEE,
        currentSubscribedMonthsInput: '120',
        targetRetirementDate: addYearsToYearMonth(9, refDate),
        assumedMonthlyWageInput: '1150',
        annualWageGrowthPercentInput: '3',
      },
      undefined,
      refDate
    );

    assert.equal(defaultComparison.deltaCumulativeTotalJOD, 14698.596);
    assert.equal(
      formatSignedDisplayAmount(defaultComparison.deltaCumulativeTotalJOD!, 'JOD', 2),
      '+14,698.60 JOD'
    );
    assert.ok(defaultComparison.narrativeSummary?.en.includes('+14,698.60 JOD'));
    assert.ok(defaultComparison.narrativeSummary?.ar.includes('14,698.60 د.أ'));
  });

  it('computes dynamic YYYY-MM planner dates cleanly across year boundaries and leap years', () => {
    const nov2026 = new Date(Date.UTC(2026, 10, 29));
    assert.equal(addYearsToYearMonth(5, nov2026), '2031-11');
    assert.equal(addYearsToYearMonth(7, nov2026), '2033-11');
    assert.equal(addYearsToYearMonth(9, nov2026), '2035-11');
    assert.equal(calculateMonthsBetweenYearMonth(addYearsToYearMonth(5, nov2026), nov2026), 60);
    assert.equal(calculateMonthsBetweenYearMonth(addYearsToYearMonth(9, nov2026), nov2026), 108);

    const dec2026 = new Date(Date.UTC(2026, 11, 31));
    assert.equal(addMonthsToYearMonth(1, dec2026), '2027-01');

    const leapDay = new Date(Date.UTC(2024, 1, 29));
    assert.equal(addYearsToYearMonth(5, leapDay), '2029-02');
    assert.equal(calculateMonthsBetweenYearMonth(addYearsToYearMonth(5, leapDay), leapDay), 60);
  });
});



describe('SOCIVA old-age eligibility regression cases', () => {
  const referenceDate = new Date(2026, 11, 27, 12, 0, 0);
  const assess = (dateOfBirth: string, gender: GenderOption, total: number, actual: number, firstCoverageDateInput = '') =>
    assessPreliminaryEligibility({
      dateOfBirth,
      gender,
      membershipType: MembershipType.MANDATORY_EMPLOYEE,
      subscribedMonthsInput: String(total),
      actualServiceMonthsInput: String(actual),
      actualServiceMonthsBefore20140301Input: '0',
      firstCoverageDateInput,
      insuranceHistory: InsuranceHistoryContext.STANDARD_GENERAL,
      serviceEnded: false,
      officiallyClassifiedHazardousOccupation: false,
      hazardousOccupationMonthsLast10YearsInput: '0',
      referenceDate,
    });

  it('marks male age 61 with 200 total and 200 actual as preliminarily meeting old-age thresholds', () => {
    const result = assess('1965-01-01', GenderOption.MALE, 200, 200);
    assert.equal(result.isInputValid, true);
    assert.equal(result.computedAgeYears, 61);
    assert.equal(result.preliminaryStatus, 'preliminary_records_complete_pending_legal');
    assert.equal(result.subscribedMonths, 200);
    assert.equal(result.actualServiceMonths, 200);
  });

  it('reports a shortfall of 10 total months for 170/170', () => {
    const result = assess('1965-01-01', GenderOption.MALE, 170, 170);
    assert.equal(result.isInputValid, true);
    assert.ok(result.missingRequirements.some((item) => item.en.includes('170 months') && item.en.includes('180 months')));
  });

  it('marks female age 56 with 190 total and 100 actual as preliminarily meeting old-age thresholds', () => {
    const result = assess('1970-01-01', GenderOption.FEMALE, 190, 100);
    assert.equal(result.isInputValid, true);
    assert.equal(result.computedAgeYears, 56);
    assert.equal(result.preliminaryStatus, 'preliminary_records_complete_pending_legal');
  });

  it('reports a shortfall of 14 actual months for 190/70', () => {
    const result = assess('1970-01-01', GenderOption.FEMALE, 190, 70);
    assert.equal(result.isInputValid, true);
    assert.ok(result.missingRequirements.some((item) => item.en.includes('70') && item.en.includes('84')));
  });

  it('does not meet the male old-age age threshold at age 59', () => {
    const result = assess('1967-01-01', GenderOption.MALE, 240, 240);
    assert.equal(result.isInputValid, true);
    assert.equal(result.computedAgeYears, 59);
    assert.ok(result.missingRequirements.some((item) => item.en.includes('reference age is 60')));
  });

  it('rejects implausible 300-month history at age 30', () => {
    const result = assess('1996-01-01', GenderOption.MALE, 300, 300);
    assert.equal(result.isInputValid, false);
    assert.ok(result.validationErrors.includes('TOTAL_EXCEEDS_POSSIBLE_MONTHS'));
  });

  it('rejects pre-2014 contributions when first coverage began after February 2014', () => {
    const result = assessPreliminaryEligibility({
      dateOfBirth: '1965-01-01',
      gender: GenderOption.MALE,
      membershipType: MembershipType.MANDATORY_EMPLOYEE,
      subscribedMonthsInput: '200',
      actualServiceMonthsInput: '200',
      actualServiceMonthsBefore20140301Input: '1',
      firstCoverageDateInput: '2015-01-01',
      insuranceHistory: InsuranceHistoryContext.STANDARD_GENERAL,
      referenceDate,
    });
    assert.equal(result.isInputValid, false);
    assert.ok(result.validationErrors.includes('PRE2014_AFTER_FIRST_COVERAGE'));
  });
});


describe('Eligibility required-field validation', () => {
  it('flags unspecified gender for verification rather than assuming a statutory age', () => {
    const result = assessPreliminaryEligibility({
      dateOfBirth: '1965-01-01',
      gender: GenderOption.UNSPECIFIED,
      membershipType: MembershipType.MANDATORY_EMPLOYEE,
      subscribedMonthsInput: '200',
      actualServiceMonthsInput: '200',
      actualServiceMonthsBefore20140301Input: '0',
      firstCoverageDateInput: '',
      insuranceHistory: InsuranceHistoryContext.STANDARD_GENERAL,
      referenceDate: new Date(2026, 11, 27, 12, 0, 0),
    });
    assert.equal(result.isInputValid, true);
    assert.ok(result.missingRequirements.some((item) => item.en.includes('Gender not specified')));
  });
});
