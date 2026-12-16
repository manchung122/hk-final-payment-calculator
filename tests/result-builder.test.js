import { createInputRevisionTracker } from "../application/data-dependencies.js";
import {
  aggregatePaymentResult,
  buildFinalPaymentResult,
  MPF_SCOPE_NOTICE,
} from "../application/result-builder.js";
import { fromCents, toRoundedCents } from "../modules/money.js";
import { SalaryOverpaymentError } from "../modules/salary.js";
import { runTests } from "./test-utils.js";

function makeUat001(overrides = {}) {
  return {
    employment: {
      startDate: "2024-01-01",
      terminationDate: "2026-12-15",
      terminationReason: "termination",
      probationStatus: "no",
      continuousContractStatus: "yes",
      verified: true,
      ...overrides.employment,
    },
    salary: {
      monthlyBasicSalary: 20000,
      finalPayrollMonth: "2026-12",
      payrollPeriod: "partial",
      prorationMethod: "fixed-30",
      prorationBasis: null,
      payableDays: 15,
      prorationDivisor: 30,
      salaryAlreadyPaid: 2000,
      previousOutstandingWages: 1000,
      currencyInputText: {
        monthlyBasicSalary: "20000",
        salaryAlreadyPaid: "2000",
        previousOutstandingWages: "1000",
      },
      prorationVerified: true,
      verified: true,
      noOverlapVerified: true,
      ...overrides.salary,
    },
    notice: {
      payingParty: "employer",
      noticeGiven: "yes",
      noticeDate: "2026-12-01",
      noticePeriodUnit: "months",
      outstandingNoticeMonths: 1,
      normallyPayableDays: null,
      averageMonthlyWages: 21000,
      averageDailyWages: null,
      verified: true,
      wagesVerified: true,
      basisVerified: false,
      ...overrides.notice,
    },
    annualLeave: {
      accruedStatutoryDays: 3,
      proRataStatutoryDays: 2,
      statutoryDailyRate: 690,
      contractualLeaveDays: 1,
      contractualDailyRate: 650,
      entitlementVerified: true,
      wagesVerified: true,
      noOverlapVerified: true,
      contractualEntitlementVerified: true,
      contractualRateVerified: true,
      ...overrides.annualLeave,
    },
    otherPayments: {
      items: [
        { name: "Commission", amount: 1500, amountText: "1500", verified: true },
        { name: "Bonus", amount: 2000, amountText: "2000", verified: true },
      ],
      verified: true,
      duplicatesVerified: false,
      noCoreOverlapVerified: true,
      ...overrides.otherPayments,
    },
    review: {
      severancePayment: "no",
      longServicePayment: "no",
      endOfYearPayment: "no",
      otherEntitlements: "no",
      deductions: "no",
      taxClearance: "no",
      specialCircumstances: "no",
      ...overrides.review,
    },
  };
}

function makeSimpleGross8000(overrides = {}) {
  return makeUat001({
    employment: { terminationDate: "2026-12-31", terminationReason: "resignation", ...overrides.employment },
    salary: {
      monthlyBasicSalary: 20000,
      payrollPeriod: "full",
      prorationMethod: null,
      payableDays: null,
      prorationDivisor: null,
      salaryAlreadyPaid: 12000,
      previousOutstandingWages: 0,
      currencyInputText: {
        monthlyBasicSalary: "20000",
        salaryAlreadyPaid: "12000",
        previousOutstandingWages: "0",
      },
      prorationVerified: false,
      noOverlapVerified: false,
      ...overrides.salary,
    },
    notice: { payingParty: "none", verified: true, ...overrides.notice },
    annualLeave: {
      accruedStatutoryDays: 0,
      proRataStatutoryDays: 0,
      statutoryDailyRate: null,
      contractualLeaveDays: 0,
      contractualDailyRate: null,
      entitlementVerified: true,
      wagesVerified: false,
      noOverlapVerified: false,
      contractualEntitlementVerified: true,
      contractualRateVerified: false,
      ...overrides.annualLeave,
    },
    otherPayments: { items: [], verified: true, noCoreOverlapVerified: false, ...overrides.otherPayments },
    review: overrides.review,
  });
}

function findLine(result, id) {
  return result.payments.find((line) => line.id === id);
}

const cases = [
  ["RB01", () => {
    const result = buildFinalPaymentResult(makeUat001());
    return result.status === "completed" &&
      result.currency === "HKD" &&
      result.total.type === "grossFinalPayment" &&
      result.total.amount === 37600 &&
      findLine(result, "priorWages").amount === 1000 &&
      findLine(result, "finalSalary").amount === 8000 &&
      findLine(result, "employerPilon").amount === 21000 &&
      findLine(result, "statutoryLeave").amount === 3450 &&
      findLine(result, "contractualLeave").amount === 650 &&
      findLine(result, "otherPayment:0").amount === 1500 &&
      findLine(result, "otherPayment:1").amount === 2000 &&
      result.groups.annualLeave.amount === 4100 &&
      result.groups.otherPayments.amount === 3500 &&
      result.payments.every((line) => line.status === "calculated" && line.calculation?.formula && line.calculation?.steps.length > 0) &&
      result.notices.some((notice) => notice.code === "W005");
  }],
  ["RB02", () => {
    const result = buildFinalPaymentResult(makeSimpleGross8000());
    return result.status === "completed" &&
      result.total.type === "grossFinalPayment" &&
      result.total.amount === 8000 &&
      findLine(result, "employerPilon").status === "notApplicable" &&
      findLine(result, "employerPilon").amount === 0 &&
      findLine(result, "otherPayments").status === "notApplicable" &&
      findLine(result, "otherPayments").amount === 0 &&
      findLine(result, "finalSalary").calculation.steps[0] === "20000.00 − 12000.00 = 8000.00";
  }],
  ["RB03", () => {
    const result = buildFinalPaymentResult(
      makeSimpleGross8000({
        annualLeave: {
          accruedStatutoryDays: 5,
          proRataStatutoryDays: 0,
          statutoryDailyRate: 690,
          entitlementVerified: false,
          wagesVerified: true,
        },
      }),
    );
    return result.status === "reviewRequired" &&
      result.total.type === "calculatedSubtotal" &&
      result.total.amount === 8000 &&
      findLine(result, "statutoryLeave").status === "reviewRequired" &&
      findLine(result, "statutoryLeave").amount === null &&
      findLine(result, "statutoryLeave").issueCodes.includes("W004");
  }],
  ["RB04", () => {
    const result = buildFinalPaymentResult(
      makeSimpleGross8000({
        salary: { monthlyBasicSalary: 20000, salaryAlreadyPaid: 20000, currencyInputText: { monthlyBasicSalary: "20000", salaryAlreadyPaid: "20000", previousOutstandingWages: "0" } },
        annualLeave: { accruedStatutoryDays: 3, proRataStatutoryDays: 0, statutoryDailyRate: 700, entitlementVerified: false },
      }),
    );
    return result.status === "reviewRequired" &&
      result.total.type === "calculatedSubtotal" &&
      result.total.amount === 0;
  }],
  ["RB05", () => {
    const result = buildFinalPaymentResult(
      makeSimpleGross8000({
        salary: { verified: false },
        annualLeave: { entitlementVerified: false, contractualEntitlementVerified: false },
      }),
    );
    return result.status === "reviewRequired" &&
      result.total.type === null &&
      result.total.amount === null &&
      result.message.includes("No amount can be calculated yet");
  }],
  ["RB06", () => {
    const result = aggregatePaymentResult({
      inputRevision: 0,
      payments: [
        { id: "priorWages", itemId: "priorWages", group: "priorWages", label: "Prior Wages", status: "notApplicable", amount: 0, issueCodes: [], issues: [], calculation: null, reason: "Confirmed not applicable" },
        { id: "employerPilon", itemId: "employerPilon", group: "employerPilon", label: "Employer PILON", status: "notApplicable", amount: 0, issueCodes: [], issues: [], calculation: null, reason: "Confirmed not applicable" },
      ],
      issues: [],
    });
    return result.status === "reviewRequired" &&
      result.total.type === null &&
      result.total.amount === null &&
      result.message.includes("Not Applicable");
  }],
  ["RB07", () => {
    const zeroCompleted = buildFinalPaymentResult(
      makeSimpleGross8000({
        salary: { monthlyBasicSalary: 0, salaryAlreadyPaid: 0, previousOutstandingWages: 0, currencyInputText: { monthlyBasicSalary: "0", salaryAlreadyPaid: "0", previousOutstandingWages: "0" } },
      }),
    );
    const unanswered = buildFinalPaymentResult(
      makeSimpleGross8000({
        salary: { monthlyBasicSalary: 0, salaryAlreadyPaid: 0, previousOutstandingWages: 0, currencyInputText: { monthlyBasicSalary: "0", salaryAlreadyPaid: "0", previousOutstandingWages: "0" } },
        review: { severancePayment: null },
      }),
    );
    return zeroCompleted.status === "completed" &&
      zeroCompleted.total.type === "grossFinalPayment" &&
      zeroCompleted.total.amount === 0 &&
      unanswered.status === "reviewRequired" &&
      unanswered.total.type === "calculatedSubtotal" &&
      unanswered.total.amount === 0;
  }],
  ["RB08", () => {
    const baseCustom = {
      employment: { terminationDate: "2026-12-15" },
      salary: {
        monthlyBasicSalary: 20.15,
        payrollPeriod: "partial",
        prorationMethod: "custom",
        prorationBasis: "Verified two-day fixture",
        payableDays: 1,
        prorationDivisor: 2,
        previousOutstandingWages: 1000,
        prorationVerified: true,
        noOverlapVerified: true,
      },
    };
    const r01 = buildFinalPaymentResult(makeSimpleGross8000({
      ...baseCustom,
      salary: { ...baseCustom.salary, salaryAlreadyPaid: 10.07, currencyInputText: { monthlyBasicSalary: "20.15", salaryAlreadyPaid: "10.07", previousOutstandingWages: "1000" } },
    }));
    const r00 = buildFinalPaymentResult(makeSimpleGross8000({
      ...baseCustom,
      salary: { ...baseCustom.salary, salaryAlreadyPaid: 10.08, currencyInputText: { monthlyBasicSalary: "20.15", salaryAlreadyPaid: "10.08", previousOutstandingWages: "1000" } },
    }));
    const over = buildFinalPaymentResult(makeSimpleGross8000({
      ...baseCustom,
      salary: { ...baseCustom.salary, salaryAlreadyPaid: 10.09, currencyInputText: { monthlyBasicSalary: "20.15", salaryAlreadyPaid: "10.09", previousOutstandingWages: "1000" } },
    }));
    return findLine(r01, "finalSalary").amount === 0.01 &&
      findLine(r00, "finalSalary").amount === 0 &&
      r00.status === "completed" &&
      findLine(over, "finalSalary").status === "reviewRequired" &&
      findLine(over, "finalSalary").amount === null &&
      findLine(over, "priorWages").amount === 1000 &&
      over.status === "reviewRequired" &&
      over.total.type === "calculatedSubtotal" &&
      over.total.amount === 1000;
  }],
  ["RB09", () => {
    const result = buildFinalPaymentResult(
      makeUat001({
        salary: { prorationMethod: "calendar", prorationDivisor: 31, finalPayrollMonth: "2026-02" },
        employment: { terminationDate: "2026-02-15" },
        review: { severancePayment: "yes" },
      }),
    );
    return result.status === "error" &&
      result.total.type === null &&
      result.total.amount === null &&
      result.groups === null &&
      result.issues.some((i) => i.code === "ERR004");
  }],
  ["RB10", () => {
    const result = buildFinalPaymentResult(
      makeSimpleGross8000({ review: { deductions: "yes" } }),
    );
    return result.status === "reviewRequired" &&
      result.total.type === "grossFinalPayment" &&
      result.total.amount === 8000 &&
      !result.reviewScopes.entitlement &&
      result.reviewScopes.deduction &&
      !result.reviewScopes.paymentRelease &&
      result.issues.some((i) => i.code === "W008");
  }],
  ["RB11", () => {
    const result = buildFinalPaymentResult(
      makeSimpleGross8000({ notice: { payingParty: "employee", verified: true } }),
    );
    return result.status === "reviewRequired" &&
      result.total.type === "grossFinalPayment" &&
      result.total.amount === 8000 &&
      findLine(result, "employerPilon").status === "notApplicable" &&
      result.issues.filter((i) => i.code === "W006").length === 1;
  }],
  ["RB12", () => {
    const result = buildFinalPaymentResult(
      makeSimpleGross8000({ review: { taxClearance: "yes" } }),
    );
    return result.status === "reviewRequired" &&
      result.total.type === "grossFinalPayment" &&
      result.total.amount === 8000 &&
      !result.reviewScopes.entitlement &&
      !result.reviewScopes.deduction &&
      result.reviewScopes.paymentRelease &&
      result.issues.some((i) => i.code === "W010");
  }],
  ["RB13", () => {
    const dedAndTax = buildFinalPaymentResult(
      makeSimpleGross8000({
        notice: { payingParty: "employee", verified: true },
        review: { deductions: "yes", taxClearance: "yes" },
      }),
    );
    const allThree = buildFinalPaymentResult(
      makeSimpleGross8000({
        notice: { payingParty: "employee", verified: true },
        review: { severancePayment: "yes", deductions: "yes", taxClearance: "yes" },
      }),
    );
    return dedAndTax.status === "reviewRequired" &&
      dedAndTax.total.type === "grossFinalPayment" &&
      dedAndTax.total.amount === 8000 &&
      dedAndTax.reviewScopes.deduction && dedAndTax.reviewScopes.paymentRelease &&
      allThree.status === "reviewRequired" &&
      allThree.total.type === "calculatedSubtotal" &&
      allThree.total.amount === 8000 &&
      allThree.reviewScopes.entitlement && allThree.reviewScopes.deduction &&
      allThree.reviewScopes.paymentRelease;
  }],
  ["RB14", () => {
    const result = buildFinalPaymentResult(
      makeUat001({
        otherPayments: {
          items: [
            { name: "Commission", amount: 1500, amountText: "1500", verified: true },
            { name: "Bonus", amount: 2000, amountText: "2000", verified: true },
          ],
          verified: false,
          noCoreOverlapVerified: true,
        },
      }),
    );
    return result.status === "reviewRequired" &&
      result.total.type === "calculatedSubtotal" &&
      result.total.amount === 37600 &&
      result.issues.some((i) => i.code === "W013") &&
      result.groups.otherPayments.isComplete === false;
  }],
  ["RB15", () => {
    const matching = [
      { name: "Commission", amount: 1000, amountText: "1000", verified: true },
      { name: "commission", amount: 1000, amountText: "1000.00", verified: true },
      { name: "Allowance", amount: 500, amountText: "500", verified: true },
    ];
    const pending = buildFinalPaymentResult(
      makeSimpleGross8000({
        otherPayments: { items: matching, verified: true, duplicatesVerified: false, noCoreOverlapVerified: true },
      }),
    );
    const cleared = buildFinalPaymentResult(
      makeSimpleGross8000({
        otherPayments: { items: matching, verified: true, duplicatesVerified: true, noCoreOverlapVerified: true },
      }),
    );
    return pending.status === "reviewRequired" &&
      pending.total.type === "calculatedSubtotal" &&
      pending.total.amount === 8500 &&
      findLine(pending, "otherPayment:0").amount === null &&
      findLine(pending, "otherPayment:1").amount === null &&
      findLine(pending, "otherPayment:2").amount === 500 &&
      cleared.status === "completed" &&
      cleared.total.type === "grossFinalPayment" &&
      cleared.total.amount === 10500 &&
      findLine(cleared, "otherPayment:0").amount === 1000 &&
      findLine(cleared, "otherPayment:1").amount === 1000;
  }],
  ["RB16", () => {
    const salaryOverlap = buildFinalPaymentResult(makeUat001({ salary: { noOverlapVerified: false } }));
    const leaveOverlap = buildFinalPaymentResult(makeUat001({ annualLeave: { noOverlapVerified: false } }));
    const otherOverlap = buildFinalPaymentResult(makeUat001({ otherPayments: { noCoreOverlapVerified: false } }));
    return salaryOverlap.total.type === "calculatedSubtotal" &&
      salaryOverlap.total.amount === 28600 &&
      findLine(salaryOverlap, "priorWages").amount === null &&
      findLine(salaryOverlap, "finalSalary").amount === null &&
      leaveOverlap.total.type === "calculatedSubtotal" &&
      leaveOverlap.total.amount === 34150 &&
      findLine(leaveOverlap, "statutoryLeave").amount === null &&
      findLine(leaveOverlap, "contractualLeave").amount === 650 &&
      otherOverlap.total.type === "calculatedSubtotal" &&
      otherOverlap.total.amount === 34100 &&
      findLine(otherOverlap, "otherPayment:0").amount === null;
  }],
  ["RB17", () => {
    const statPending = buildFinalPaymentResult(makeUat001({ annualLeave: { entitlementVerified: false } }));
    const contPending = buildFinalPaymentResult(makeUat001({ annualLeave: { contractualEntitlementVerified: false } }));
    return findLine(statPending, "statutoryLeave").amount === null &&
      findLine(statPending, "contractualLeave").amount === 650 &&
      statPending.groups.annualLeave.amount === 650 &&
      statPending.groups.annualLeave.isComplete === false &&
      statPending.total.amount === 34150 &&
      findLine(contPending, "statutoryLeave").amount === 3450 &&
      findLine(contPending, "contractualLeave").amount === null &&
      contPending.groups.annualLeave.amount === 3450 &&
      contPending.total.amount === 36950;
  }],
  ["RB18", () => {
    const result = buildFinalPaymentResult(
      makeSimpleGross8000({
        notice: {
          payingParty: "employer",
          noticeGiven: "yes",
          noticeDate: "2026-12-01",
          noticePeriodUnit: "weeks",
          normallyPayableDays: 5,
          averageDailyWages: 700,
          verified: true,
          wagesVerified: true,
        },
      }),
    );
    return result.status === "completed" &&
      findLine(result, "employerPilon").amount === 3500 &&
      findLine(result, "statutoryLeave").amount === 0 &&
      findLine(result, "contractualLeave").amount === 0 &&
      result.total.amount === 11500;
  }],
  ["RB19", () => {
    const precise = buildFinalPaymentResult(
      makeUat001({
        notice: { averageMonthlyWages: 21000.1234, outstandingNoticeMonths: 2 },
        annualLeave: { accruedStatutoryDays: 2.5, proRataStatutoryDays: 0.25, statutoryDailyRate: 700.125 },
      }),
    );
    const leafSum = fromCents(
      precise.payments
        .filter((line) => line.status === "calculated")
        .reduce((sum, line) => sum + toRoundedCents(line.amount), 0),
    );
    const badCurrency = buildFinalPaymentResult(
      makeUat001({
        salary: { monthlyBasicSalary: 10.001, currencyInputText: { monthlyBasicSalary: "10.001", salaryAlreadyPaid: "0", previousOutstandingWages: "0" } },
      }),
    );
    return findLine(precise, "employerPilon").amount === 42000.25 &&
      findLine(precise, "statutoryLeave").amount === 1925.34 &&
      precise.total.amount === leafSum &&
      badCurrency.status === "error" &&
      badCurrency.total.amount === null;
  }],
  ["RB20", () => {
    const badFixed30 = buildFinalPaymentResult(makeUat001({ salary: { prorationDivisor: 31 } }));
    const unverifiedFixed30 = buildFinalPaymentResult(makeUat001({ salary: { prorationVerified: false } }));
    const missingCustom = buildFinalPaymentResult(makeUat001({ salary: { prorationMethod: "custom", prorationBasis: " " } }));
    return badFixed30.status === "error" && badFixed30.total.amount === null &&
      unverifiedFixed30.status === "reviewRequired" &&
      findLine(unverifiedFixed30, "finalSalary").amount === null &&
      unverifiedFixed30.total.type === "calculatedSubtotal" &&
      unverifiedFixed30.total.amount === 29600 &&
      missingCustom.status === "error" && missingCustom.total.amount === null;
  }],
  ["RB21", () => {
    const monthMismatch = buildFinalPaymentResult(makeUat001({ salary: { finalPayrollMonth: "2026-11" } }));
    const fullMismatch = buildFinalPaymentResult(
      makeSimpleGross8000({ employment: { startDate: "2026-12-02" } }),
    );
    return monthMismatch.status === "reviewRequired" &&
      findLine(monthMismatch, "finalSalary").amount === null &&
      monthMismatch.total.type === "calculatedSubtotal" &&
      monthMismatch.total.amount === 29600 &&
      fullMismatch.status === "reviewRequired" &&
      findLine(fullMismatch, "finalSalary").amount === null;
  }],
  ["RB22", () => {
    const unverifiedEmp = buildFinalPaymentResult(makeUat001({ employment: { verified: false } }));
    const specialTerm = buildFinalPaymentResult(makeUat001({ employment: { terminationReason: "other" } }));
    return unverifiedEmp.status === "reviewRequired" &&
      unverifiedEmp.total.amount === null &&
      unverifiedEmp.payments.every((line) => line.status === "reviewRequired" && line.amount === null) &&
      specialTerm.status === "reviewRequired" &&
      specialTerm.total.amount === null &&
      specialTerm.payments.every((line) => line.status === "reviewRequired" && line.amount === null);
  }],
  ["RB23", () => {
    // Stage 6.2.7 (Global Employment Gate): When only continuous-contract status is unsure (W012),
    // independently verified F001/F002 and F005 contribute to Calculated Subtotal while F003/F004
    // remain held and W012 prevents Completed status.
    const unsureCont = buildFinalPaymentResult(
      makeUat001({ employment: { continuousContractStatus: "unsure" } }),
    );
    return unsureCont.status === "reviewRequired" &&
      unsureCont.issues.some((i) => i.code === "W012") &&
      findLine(unsureCont, "priorWages").amount === 1000 &&
      findLine(unsureCont, "finalSalary").amount === 8000 &&
      findLine(unsureCont, "employerPilon").amount === null &&
      findLine(unsureCont, "statutoryLeave").amount === null &&
      findLine(unsureCont, "contractualLeave").amount === null &&
      findLine(unsureCont, "otherPayment:0").amount === 1500 &&
      findLine(unsureCont, "otherPayment:1").amount === 2000 &&
      unsureCont.total.type === "calculatedSubtotal" &&
      unsureCont.total.amount === 12500;
  }],
  ["RB24", () => {
    const tracker = createInputRevisionTracker(0);
    const fresh = buildFinalPaymentResult(makeUat001(), { inputRevision: 0, revisionTracker: tracker });
    const attached = tracker.getCurrentResult() === fresh;
    tracker.markInputChanged({ source: "salary" });
    const cleared = tracker.getCurrentResult() === null;
    const stale = buildFinalPaymentResult(makeUat001(), { inputRevision: 0, revisionTracker: tracker });
    const stillCleared = tracker.getCurrentResult() === null;
    return fresh.status === "completed" && fresh.inputRevision === 0 &&
      attached && cleared &&
      stale.isStale === true && stale.status === "error" &&
      stale.total.amount === null &&
      stale.issues.some((i) => i.code === "ERR_STALE_REVISION") &&
      stillCleared;
  }],
  ["RB25", () => {
    const technical = buildFinalPaymentResult(makeUat001(), {
      calculators: {
        calculatePaymentInLieuOfNotice() {
          throw new Error("Simulated unexpected failure");
        },
      },
    });
    const domain = buildFinalPaymentResult(makeSimpleGross8000(), {
      calculators: {
        calculateProratedSalary() {
          throw new SalaryOverpaymentError();
        },
      },
    });
    return technical.hasTechnicalError === true &&
      technical.status === "error" &&
      technical.total.amount === null &&
      technical.groups === null &&
      technical.issues.some((i) => i.code === "ERR_TECHNICAL" && i.errorCategory === "technical") &&
      domain.hasTechnicalError === false &&
      domain.status === "reviewRequired" &&
      findLine(domain, "finalSalary").status === "reviewRequired" &&
      domain.issues.some((i) => i.code === "W018" && i.errorCategory === "domain");
  }],
  ["RB26", () => {
    const result = aggregatePaymentResult({
      inputRevision: 0,
      payments: [
        { id: "priorWages", itemId: "priorWages", group: "priorWages", label: "Prior Wages", status: "calculated", amount: 60000000000000, issueCodes: [], issues: [], calculation: {} },
        { id: "finalSalary", itemId: "finalSalary", group: "finalSalary", label: "Final Salary", status: "calculated", amount: 60000000000000, issueCodes: [], issues: [], calculation: {} },
      ],
      issues: [],
    });
    return result.status === "error" &&
      result.total.amount === null &&
      result.groups === null &&
      result.issues.some((i) => i.reason === "aggregationOverflow");
  }],
  ["RB27", () => {
    const result = buildFinalPaymentResult(makeUat001());
    const mpfNotice = result.notices.find((n) => n.code === "W005");
    return result.status === "completed" &&
      mpfNotice === MPF_SCOPE_NOTICE &&
      mpfNotice.severity === "info" &&
      mpfNotice.scope === "informational" &&
      !result.issues.some((i) => i.code === "W005") &&
      !result.reviewScopes.deduction;
  }],
  ["RB28", () => {
    const neg = buildFinalPaymentResult(makeUat001(), { inputRevision: -1 });
    const bad = buildFinalPaymentResult(makeUat001(), { inputRevision: "1" });
    return neg.status === "error" && neg.hasTechnicalError && neg.total.amount === null &&
      bad.status === "error" && bad.hasTechnicalError && bad.total.amount === null;
  }],
  ["RB29", () => {
    // S6-H01: Verified HK$20,000 salary + unverified HK$1,500 commission -> Review Required, Subtotal HK$20,000
    const result = buildFinalPaymentResult(
      makeSimpleGross8000({
        salary: {
          monthlyBasicSalary: 20000,
          salaryAlreadyPaid: 0,
          previousOutstandingWages: 0,
          currencyInputText: { monthlyBasicSalary: "20000", salaryAlreadyPaid: "0", previousOutstandingWages: "0" },
        },
        otherPayments: {
          items: [{ name: "Commission", amount: 1500, amountText: "1500", verified: false }],
          verified: true,
          duplicatesVerified: false,
          noCoreOverlapVerified: true,
        },
      }),
    );
    return result.status === "reviewRequired" &&
      result.total.type === "calculatedSubtotal" &&
      result.total.amount === 20000 &&
      findLine(result, "finalSalary").amount === 20000 &&
      findLine(result, "otherPayment:0").status === "reviewRequired" &&
      findLine(result, "otherPayment:0").amount === null;
  }],
  ["RB30", () => {
    // S6-H02: Calendar Days exceeding employed calendar days in final payroll month -> Error, no total
    const result = buildFinalPaymentResult(
      makeUat001({
        employment: { startDate: "2026-12-10", terminationDate: "2026-12-20" },
        salary: { prorationMethod: "calendar", prorationDivisor: 31, payableDays: 12 },
      }),
    );
    return result.status === "error" &&
      result.total.type === null &&
      result.total.amount === null &&
      result.groups === null &&
      result.issues.some((i) => i.code === "ERR004" && i.field === "payable-days");
  }],
  ["RB31", () => {
    // S6-M02: Notice date before start date -> Entitlement Review, PILON null, other items form subtotal
    const result = buildFinalPaymentResult(
      makeUat001({
        employment: { startDate: "2026-06-01", terminationDate: "2026-12-15" },
        notice: { noticeDate: "2026-05-31" },
      }),
    );
    return result.status === "reviewRequired" &&
      findLine(result, "employerPilon").status === "reviewRequired" &&
      findLine(result, "employerPilon").amount === null &&
      result.total.type === "calculatedSubtotal" &&
      result.total.amount === 16600;
  }],
  ["RB32", () => {
    // S6-M07: Special Termination Circumstances = Yes holds ALL items, no Gross or Subtotal
    const result = buildFinalPaymentResult(
      makeUat001({ review: { specialCircumstances: "yes" } }),
    );
    return result.status === "reviewRequired" &&
      result.total.type === null &&
      result.total.amount === null &&
      result.groups.annualLeave.amount === null &&
      result.groups.otherPayments.amount === null &&
      result.payments.every((line) => line.status === "reviewRequired" && line.amount === null) &&
      result.issues.some((i) => i.code === "W011" && i.field === "special-circumstances");
  }],
  ["RB33", () => {
    // S6-M07: Unsure or unanswered Special Termination Circumstances holds ALL items with W011
    return ["unsure", null, ""].every((answer) => {
      const result = buildFinalPaymentResult(
        makeUat001({ review: { specialCircumstances: answer } }),
      );
      return result.status === "reviewRequired" &&
        result.total.type === null &&
        result.total.amount === null &&
        result.payments.every((line) => line.status === "reviewRequired" && line.amount === null) &&
        result.issues.some((i) => i.code === "W011" && i.field === "special-circumstances");
    });
  }],
  ["RB34", () => {
    // S6-M07: specialCircumstances = No clears W011 only and never bypasses other checks
    const unverifiedSalary = buildFinalPaymentResult(
      makeSimpleGross8000({ salary: { verified: false }, review: { specialCircumstances: "no" } }),
    );
    const withError = buildFinalPaymentResult(
      makeUat001({ salary: { prorationDivisor: 31 }, review: { specialCircumstances: "yes" } }),
    );
    return unverifiedSalary.status === "reviewRequired" &&
      findLine(unverifiedSalary, "finalSalary").amount === null &&
      !unverifiedSalary.issues.some((i) => i.code === "W011") &&
      withError.status === "error" &&
      withError.total.amount === null;
  }],
  ["RB35", () => {
    // S6-M01: ADW 690.00499999999999 and positive day underflow 1e-325 rejected with ERR003, no total
    const badAdw = buildFinalPaymentResult(
      makeUat001({
        annualLeave: {
          accruedStatutoryDays: 1,
          proRataStatutoryDays: 0,
          statutoryDailyRate: 690.005,
          numericInputText: { accruedStatutoryDays: "1", proRataStatutoryDays: "0", statutoryDailyRate: "690.00499999999999" },
        },
      }),
    );
    const underflowDays = buildFinalPaymentResult(
      makeSimpleGross8000({
        annualLeave: {
          accruedStatutoryDays: 0,
          proRataStatutoryDays: 0,
          numericInputText: { accruedStatutoryDays: "1e-325", proRataStatutoryDays: "0" },
        },
      }),
    );
    return badAdw.status === "error" && badAdw.total.amount === null &&
      badAdw.issues.some((i) => i.code === "ERR003" && i.field === "leave-average-daily-wages") &&
      underflowDays.status === "error" && underflowDays.total.amount === null &&
      underflowDays.issues.some((i) => i.code === "ERR003" && i.field === "accrued-statutory-days");
  }],
  ["RB36", () => {
    // S6-M03: Overflowing PILON or Other Payments rejected with ERR003 and suppressed total
    const pilonOverflow = buildFinalPaymentResult(
      makeUat001({ notice: { averageMonthlyWages: 50000000000000, outstandingNoticeMonths: 12 } }),
    );
    const otherOverflow = buildFinalPaymentResult(
      makeUat001({
        otherPayments: {
          items: [
            { name: "A", amount: 50000000000000, amountText: "50000000000000", verified: true },
            { name: "B", amount: 50000000000000, amountText: "50000000000000", verified: true },
          ],
          verified: true,
          noCoreOverlapVerified: true,
        },
      }),
    );
    return pilonOverflow.status === "error" && pilonOverflow.total.amount === null &&
      pilonOverflow.issues.some((i) => i.code === "ERR003") &&
      otherOverflow.status === "error" && otherOverflow.total.amount === null &&
      otherOverflow.issues.some((i) => i.code === "ERR003");
  }],
  ["RB37", () => {
    // S6-L01: Verified Custom Basis is preserved in Result Object inputs without changing formula
    const customRes = buildFinalPaymentResult(
      makeUat001({
        salary: {
          prorationMethod: "custom",
          prorationBasis: "  Contract clause 4.2 custom basis  ",
          prorationDivisor: 30,
          payableDays: 15,
        },
      }),
    );
    const fixedRes = buildFinalPaymentResult(makeUat001());
    const customLine = findLine(customRes, "finalSalary");
    const fixedLine = findLine(fixedRes, "finalSalary");
    return customLine.status === "calculated" &&
      customLine.amount === 8000 &&
      customLine.calculation.inputs.prorationBasis === "Contract clause 4.2 custom basis" &&
      customLine.calculation.formula === fixedLine.calculation.formula &&
      !("prorationBasis" in fixedLine.calculation.inputs);
  }],
  ["RB38", () => {
    // Stage 6.2.7: Probation unsure (W012) also permits verified F001/F002 into Subtotal,
    // never Completed, while unverified employment and W011 still hold all payments.
    const unsureProb = buildFinalPaymentResult(
      makeSimpleGross8000({ employment: { probationStatus: "unsure" } }),
    );
    const w011Hold = buildFinalPaymentResult(
      makeUat001({ review: { specialCircumstances: "yes" } }),
    );
    const unverifiedEmp = buildFinalPaymentResult(
      makeUat001({ employment: { verified: false, continuousContractStatus: "unsure" } }),
    );
    return unsureProb.status === "reviewRequired" &&
      unsureProb.issues.some((i) => i.code === "W012") &&
      findLine(unsureProb, "priorWages").amount === 0 &&
      findLine(unsureProb, "finalSalary").amount === 8000 &&
      findLine(unsureProb, "employerPilon").amount === null &&
      findLine(unsureProb, "statutoryLeave").amount === null &&
      findLine(unsureProb, "contractualLeave").amount === null &&
      unsureProb.total.type === "calculatedSubtotal" &&
      unsureProb.total.amount === 8000 &&
      w011Hold.status === "reviewRequired" &&
      w011Hold.total.amount === null &&
      w011Hold.payments.every((line) => line.amount === null) &&
      unverifiedEmp.status === "reviewRequired" &&
      unverifiedEmp.total.amount === null &&
      unverifiedEmp.payments.every((line) => line.amount === null);
  }],
  ["RB39", () => {
    // Stage 6.2.7: Distinct PILON (Notice Date) vs Statutory AL (Termination Date) reference periods,
    // no-notice BR014 Termination Date reference, and Not Applicable cases.
    const splitDates = buildFinalPaymentResult(
      makeUat001({ notice: { noticeGiven: "yes", noticeDate: "2026-11-16" } }),
    );
    const noNotice = buildFinalPaymentResult(
      makeUat001({ notice: { noticeGiven: "no", noticeDate: null, basisVerified: true } }),
    );
    const notApp = buildFinalPaymentResult(makeSimpleGross8000());
    const pilonSplit = findLine(splitDates, "employerPilon").averageWagesReference;
    const leaveSplit = findLine(splitDates, "statutoryLeave").averageWagesReference;
    const pilonNoNotice = findLine(noNotice, "employerPilon").averageWagesReference;
    return pilonSplit.status === "available" &&
      pilonSplit.referenceDate === "2026-11-16" &&
      pilonSplit.periodStart === "2025-11-01" &&
      pilonSplit.periodEnd === "2026-10-31" &&
      leaveSplit.status === "available" &&
      leaveSplit.referenceDate === "2026-12-15" &&
      leaveSplit.periodStart === "2025-12-01" &&
      leaveSplit.periodEnd === "2026-11-30" &&
      pilonNoNotice.status === "available" &&
      pilonNoNotice.referenceDate === "2026-12-15" &&
      pilonNoNotice.referenceDateSource === "terminationDate" &&
      pilonNoNotice.periodStart === "2025-12-01" &&
      pilonNoNotice.periodEnd === "2026-11-30" &&
      splitDates.averageWagesReferences.employerPilon === pilonSplit &&
      notApp.averageWagesReferences.employerPilon.status === "notApplicable" &&
      notApp.averageWagesReferences.statutoryLeave.status === "notApplicable";
  }],
  ["RB40", () => {
    // Stage 6.2.7: Shorter employment period & same-month join/terminate never fabricate misleading dates.
    const shorter = buildFinalPaymentResult(
      makeUat001({ employment: { startDate: "2026-06-15", terminationDate: "2026-12-15" } }),
    );
    const sameMonth = buildFinalPaymentResult(
      makeUat001({
        employment: { startDate: "2026-12-01", terminationDate: "2026-12-15" },
        notice: { noticeDate: "2026-12-10" },
      }),
    );
    const shorterRef = findLine(shorter, "statutoryLeave").averageWagesReference;
    const sameMonthLeaveRef = findLine(sameMonth, "statutoryLeave").averageWagesReference;
    const sameMonthPilonRef = findLine(sameMonth, "employerPilon").averageWagesReference;
    return shorterRef.status === "available" &&
      shorterRef.isShorterPeriod === true &&
      shorterRef.periodStart === "2026-06-15" &&
      shorterRef.periodEnd === "2026-11-30" &&
      sameMonthLeaveRef.status === "manualReview" &&
      sameMonthLeaveRef.periodStart === null &&
      sameMonthLeaveRef.periodEnd === null &&
      sameMonthPilonRef.status === "manualReview" &&
      sameMonthPilonRef.periodStart === null &&
      sameMonthPilonRef.periodEnd === null;
  }],
  ["RB41", () => {
    // Stage 6.2.7: W001/W002 hold Entitlement Review; verified EOY in Other Payments without keyword
    // blocking allows Completed when endOfYearPayment is "no" and never double-counts.
    const withW001 = buildFinalPaymentResult(makeUat001({ review: { severancePayment: "yes" } }));
    const withW002 = buildFinalPaymentResult(makeUat001({ review: { longServicePayment: "unsure" } }));
    const verifiedEoy = buildFinalPaymentResult(
      makeSimpleGross8000({
        otherPayments: {
          items: [{ name: "End-of-Year Payment", amount: 5000, amountText: "5000", verified: true }],
          verified: true,
          noCoreOverlapVerified: true,
        },
        review: { endOfYearPayment: "no" },
      }),
    );
    return withW001.status === "reviewRequired" &&
      withW001.total.type === "calculatedSubtotal" &&
      withW001.issues.some((i) => i.code === "W001" && i.scope === "entitlement") &&
      withW002.status === "reviewRequired" &&
      withW002.total.type === "calculatedSubtotal" &&
      withW002.issues.some((i) => i.code === "W002" && i.scope === "entitlement") &&
      verifiedEoy.status === "completed" &&
      verifiedEoy.total.type === "grossFinalPayment" &&
      verifiedEoy.total.amount === 13000;
  }],
];

runTests(cases.map(([id, calculate]) => ({ id, calculate, expected: true })));
