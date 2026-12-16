import {
  formatAverageWagesReferenceText,
  formatInformationalLengthOfService,
  getAverageWagesReferencePeriod,
  getInclusiveCalendarDays,
  getPilonAverageWagesReference,
  getStatutoryLeaveAverageWagesReference,
} from "../modules/date-utils.js";
import {
  SAMPLE_DATA_NOTICE,
  UAT001_SAMPLE_CASE_ID,
  createUat001SampleFixture,
} from "../application/sample-data.js";
import { createInputRevisionTracker } from "../application/data-dependencies.js";
import { buildFinalPaymentResult } from "../application/result-builder.js";
import {
  formatPaymentSummary,
  isCopyEligible,
} from "../application/summary-formatter.js";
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

function makeSimple(overrides = {}) {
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
      currencyInputText: { monthlyBasicSalary: "20000", salaryAlreadyPaid: "12000", previousOutstandingWages: "0" },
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

const cases = [
  ["SF01", () => {
    const snap = makeUat001();
    const res = buildFinalPaymentResult(snap, { inputRevision: 3 });
    const out = formatPaymentSummary(res, snap, { currentRevision: 3, version: "v1.0.0 Portfolio Release" });
    return out.ok &&
      out.text.includes("FinalPay HK") &&
      out.text.includes("v1.0.0 Portfolio Release") &&
      out.text.includes("2024-01-01") &&
      out.text.includes("Calculation Status: Completed") &&
      out.text.includes("Gross Final Payment: HK$37,600.00") &&
      out.text.includes("not Net Payment") &&
      out.text.includes("Prior Wages: HK$1,000.00 [Calculated]") &&
      out.text.includes("Final Salary: HK$8,000.00 [Calculated]") &&
      out.text.includes("Employer PILON: HK$21,000.00 [Calculated]") &&
      out.text.includes("Statutory Annual Leave: HK$3,450.00 [Calculated]") &&
      out.text.includes("Contractual Annual Leave: HK$650.00 [Calculated]") &&
      out.text.includes("Commission: HK$1,500.00 [Calculated]") &&
      out.text.includes("Bonus: HK$2,000.00 [Calculated]") &&
      out.text.includes("not added again to total") &&
      out.text.includes("W005") &&
      out.text.includes("Payment Deadline Reminder") &&
      out.text.includes("Reference Only Disclaimer");
  }],
  ["SF02", () => {
    const snap = makeUat001({ annualLeave: { entitlementVerified: false } });
    const res = buildFinalPaymentResult(snap);
    const out = formatPaymentSummary(res, snap);
    return out.ok &&
      out.text.includes("Calculation Status: Review Required") &&
      out.text.includes("Calculated Subtotal: HK$34,150.00") &&
      out.text.includes("Entitlements are not fully confirmed") &&
      out.text.includes("Statutory Annual Leave: — [Review Required]") &&
      !out.text.includes("Statutory Annual Leave: HK$0.00") &&
      out.text.includes("W004");
  }],
  ["SF03", () => {
    const snap = makeSimple({
      notice: { payingParty: "employee", verified: true },
      review: { deductions: "yes" },
    });
    const res = buildFinalPaymentResult(snap);
    const out = formatPaymentSummary(res, snap);
    return out.ok &&
      out.text.includes("Calculation Status: Review Required") &&
      out.text.includes("Gross Final Payment: HK$8,000.00") &&
      out.text.includes("Employer PILON: Not Applicable") &&
      out.text.includes("W006") &&
      out.text.includes("W008");
  }],
  ["SF04", () => {
    const snap = makeSimple({ review: { taxClearance: "yes" } });
    const res = buildFinalPaymentResult(snap);
    const out = formatPaymentSummary(res, snap);
    return out.ok &&
      out.text.includes("Calculation Status: Review Required") &&
      out.text.includes("Gross Final Payment: HK$8,000.00") &&
      out.text.includes("Payment Release Review · W010");
  }],
  ["SF05", () => {
    const snap = makeSimple({
      notice: { payingParty: "employee", verified: true },
      review: { severancePayment: "yes", deductions: "yes", taxClearance: "yes" },
    });
    const res = buildFinalPaymentResult(snap);
    const out = formatPaymentSummary(res, snap);
    return out.ok &&
      out.text.includes("Calculated Subtotal: HK$8,000.00") &&
      out.text.includes("W001") &&
      out.text.includes("W006") &&
      out.text.includes("W008") &&
      out.text.includes("W010");
  }],
  ["SF06", () => {
    const snap = makeSimple({
      salary: { monthlyBasicSalary: 0, salaryAlreadyPaid: 0, previousOutstandingWages: 0, currencyInputText: { monthlyBasicSalary: "0", salaryAlreadyPaid: "0", previousOutstandingWages: "0" } },
    });
    const res = buildFinalPaymentResult(snap);
    const out = formatPaymentSummary(res, snap);
    return isCopyEligible(res).eligible &&
      out.ok &&
      out.text.includes("Calculation Status: Completed") &&
      out.text.includes("Gross Final Payment: HK$0.00") &&
      out.text.includes("Final Salary: HK$0.00 [Calculated]") &&
      out.text.includes("Employer PILON: Not Applicable");
  }],
  ["SF07", () => {
    const snap = makeSimple({ salary: { verified: false } });
    const res = buildFinalPaymentResult(snap);
    const out = formatPaymentSummary(res, snap);
    return out.ok &&
      out.text.includes("Final Salary: — [Review Required]") &&
      !out.text.includes("Final Salary: HK$0.00");
  }],
  ["SF08", () => {
    const snap = makeUat001({ salary: { prorationDivisor: 31 } });
    const res = buildFinalPaymentResult(snap);
    const out = formatPaymentSummary(res, snap);
    return res.status === "error" && !isCopyEligible(res).eligible && !out.ok && out.text === null;
  }],
  ["SF09", () => {
    const snap = makeSimple({
      salary: { verified: false },
      annualLeave: { entitlementVerified: false, contractualEntitlementVerified: false },
    });
    const res = buildFinalPaymentResult(snap);
    const out = formatPaymentSummary(res, snap);
    return res.total.amount === null && !isCopyEligible(res).eligible && !out.ok && out.text === null;
  }],
  ["SF10", () => {
    const tracker = createInputRevisionTracker(2);
    const snap = makeUat001();
    const res = buildFinalPaymentResult(snap, { inputRevision: 2, revisionTracker: tracker });
    tracker.markInputChanged({ source: "salary" });
    return !isCopyEligible(res, { revisionTracker: tracker }).eligible &&
      !formatPaymentSummary(res, snap, { revisionTracker: tracker }).ok &&
      !isCopyEligible(res, { currentRevision: 99 }).eligible &&
      !isCopyEligible({ ...res, isStale: true }).eligible;
  }],
  ["SF11", () => {
    const snap = makeUat001();
    const res = buildFinalPaymentResult(snap);
    return !isCopyEligible(null).eligible &&
      !isCopyEligible({ ...res, hasTechnicalError: true }).eligible;
  }],
  ["SF12", () => {
    // Formatter reuses Result Object without recalculating and keeps roll-ups display-only
    const snap = makeUat001();
    const res = buildFinalPaymentResult(snap);
    const out = formatPaymentSummary(res, snap);
    return out.ok &&
      out.text.includes("Gross Final Payment: HK$37,600.00") &&
      out.text.includes("Annual Leave (Display roll-up, not added again to total): HK$4,100.00") &&
      out.text.includes("Other Payments (Display roll-up, not added again to total): HK$3,500.00");
  }],
  ["SF13", () => {
    const snap = makeUat001({ otherPayments: { verified: false, noCoreOverlapVerified: true } });
    const res = buildFinalPaymentResult(snap);
    const out = formatPaymentSummary(res, snap);
    return out.ok &&
      out.text.includes("Calculated Subtotal: HK$37,600.00") &&
      out.text.includes("W013");
  }],
  ["SF14", () => {
    const snap = makeSimple();
    const res = { ...buildFinalPaymentResult(snap), notices: [] };
    const out = formatPaymentSummary(res, snap);
    return out.ok && out.text.includes("W005") && out.text.includes("Calculation Status: Completed");
  }],
  ["SF15", () => {
    const payload = '<img src=x onerror="x">';
    const snap = makeSimple({
      otherPayments: {
        items: [{ name: payload, amount: 100, amountText: "100", verified: true }],
        verified: true,
        noCoreOverlapVerified: true,
      },
    });
    const res = buildFinalPaymentResult(snap);
    const out = formatPaymentSummary(res, snap);
    return out.ok && out.text.includes(`${payload}: HK$100.00 [Calculated]`);
  }],
  ["SF16", () => {
    const snap = makeSimple();
    const res = buildFinalPaymentResult(snap);
    return !isCopyEligible({ ...res, total: { type: "grossFinalPayment", amount: -1 } }).eligible &&
      !isCopyEligible({ ...res, total: { type: "grossFinalPayment", amount: NaN } }).eligible;
  }],
  ["SF17", () => ["yes", "unsure", null].every((specialCircumstances) => {
    const snap = makeUat001({ review: { specialCircumstances } });
    const res = buildFinalPaymentResult(snap);
    const out = formatPaymentSummary(res, snap);
    return res.status === "reviewRequired" &&
      res.total.amount === null &&
      !isCopyEligible(res).eligible &&
      !out.ok &&
      out.text === null;
  })],
  ["SF18", () =>
    getInclusiveCalendarDays("2026-12-15", "2026-12-15") === 1 &&
    getInclusiveCalendarDays("2026-01-31", "2026-02-28") === 29 &&
    getInclusiveCalendarDays("2025-12-31", "2026-01-01") === 2 &&
    getInclusiveCalendarDays("2024-01-01", "2024-12-31") === 366 &&
    getInclusiveCalendarDays("2026-01-01", "2026-12-31") === 365 &&
    getInclusiveCalendarDays("2000-02-01", "2000-02-29") === 29 &&
    getInclusiveCalendarDays("1900-02-01", "1900-02-29") === null &&
    getInclusiveCalendarDays("2026-12-31", "2026-01-01") === null &&
    formatInformationalLengthOfService("2026-12-15", "2026-12-15") ===
      "1 calendar day (informational only; not a statutory service determination)" &&
    formatInformationalLengthOfService("2026-02-30", "2026-12-15") === "—"],
  ["SF19", () => {
    const snap = makeUat001();
    const res = buildFinalPaymentResult(snap);
    const out = formatPaymentSummary(res, snap);
    return out.ok &&
      out.text.includes("Length of Service: 1,080 calendar days (informational only; not a statutory service determination)");
  }],
  ["SF20", () => {
    // Stage 6.2.7: Pure date-only 12-month reference period helper (normal, shorter, same-month,
    // cross-year, leap/non-leap, invalid/reversed dates, PILON notice vs no-notice BR014).
    const crossYear = getAverageWagesReferencePeriod("2020-01-01", "2026-01-15");
    const leapYear = getAverageWagesReferencePeriod("2020-01-01", "2024-03-10");
    const nonLeap = getAverageWagesReferencePeriod("2020-01-01", "2025-03-10");
    const shorter = getAverageWagesReferencePeriod("2026-06-15", "2026-12-15");
    const oneDayPriorMonth = getAverageWagesReferencePeriod("2026-11-30", "2026-12-15");
    const sameMonth = getAverageWagesReferencePeriod("2026-12-01", "2026-12-15");
    const invalidRef = getAverageWagesReferencePeriod("2024-01-01", "2026-02-30");
    const missingStart = getAverageWagesReferencePeriod(null, "2026-12-15");
    const reversed = getAverageWagesReferencePeriod("2026-12-20", "2026-12-15");
    const badNoticeOrder = getPilonAverageWagesReference({
      startDate: "2024-01-01",
      terminationDate: "2026-12-15",
      payingParty: "employer",
      noticeGiven: "yes",
      noticeDate: "2026-12-20",
    });
    const noNotice = getPilonAverageWagesReference({
      startDate: "2024-01-01",
      terminationDate: "2026-12-15",
      payingParty: "employer",
      noticeGiven: "no",
    });
    const empPays = getPilonAverageWagesReference({ payingParty: "employee" });
    const leaveZero = getStatutoryLeaveAverageWagesReference({
      startDate: "2024-01-01",
      terminationDate: "2026-12-15",
      accruedStatutoryDays: 0,
      proRataStatutoryDays: 0,
      treatZeroDaysAsNotApplicable: true,
    });
    return crossYear.status === "available" && crossYear.periodStart === "2025-01-01" && crossYear.periodEnd === "2025-12-31" &&
      leapYear.status === "available" && leapYear.periodStart === "2023-03-01" && leapYear.periodEnd === "2024-02-29" &&
      nonLeap.status === "available" && nonLeap.periodStart === "2024-03-01" && nonLeap.periodEnd === "2025-02-28" &&
      shorter.status === "available" && shorter.isShorterPeriod === true && shorter.periodStart === "2026-06-15" && shorter.periodEnd === "2026-11-30" &&
      oneDayPriorMonth.status === "available" && oneDayPriorMonth.periodStart === "2026-11-30" && oneDayPriorMonth.periodEnd === "2026-11-30" &&
      sameMonth.status === "manualReview" && sameMonth.periodStart === null && sameMonth.periodEnd === null &&
      invalidRef.status === "manualReview" && invalidRef.periodStart === null && invalidRef.periodEnd === null &&
      missingStart.status === "manualReview" && missingStart.periodStart === null && missingStart.periodEnd === null &&
      reversed.status === "manualReview" && reversed.periodStart === null && reversed.periodEnd === null &&
      badNoticeOrder.status === "manualReview" && badNoticeOrder.periodStart === null && badNoticeOrder.periodEnd === null &&
      noNotice.status === "available" && noNotice.referenceDate === "2026-12-15" && noNotice.periodStart === "2025-12-01" && noNotice.periodEnd === "2026-11-30" &&
      empPays.status === "notApplicable" &&
      leaveZero.status === "notApplicable" &&
      formatAverageWagesReferenceText(leapYear).includes("2023-03-01 to 2024-02-29");
  }],
  ["SF21", () => {
    const snap = makeUat001({ notice: { noticeDate: "2026-11-16" } });
    const res = buildFinalPaymentResult(snap);
    const out = formatPaymentSummary(res, snap);
    return out.ok &&
      out.text.includes("Gross Final Payment: HK$37,600.00") &&
      out.text.includes("Average Wages Reference Guidance (Informational Only)") &&
      out.text.includes("2025-11-01 to 2026-10-31") &&
      out.text.includes("2025-12-01 to 2026-11-30");
  }],
  ["SF22", () => {
    // F021: Reusable UAT001 fixture returns independent deep copies with exact synthetic values.
    const a = createUat001SampleFixture();
    const b = createUat001SampleFixture();
    a.employment.startDate = "1999-01-01";
    a.otherPayments.items[0].name = "Mutated";
    return b.caseId === UAT001_SAMPLE_CASE_ID &&
      b.isSyntheticSample === true &&
      b.notice === SAMPLE_DATA_NOTICE &&
      b.employment.startDate === "2024-01-01" &&
      b.employment.terminationDate === "2026-12-15" &&
      b.employment.terminationReason === "termination" &&
      b.employment.probationStatus === "no" &&
      b.employment.continuousContractStatus === "yes" &&
      b.salary.monthlyBasicSalary === "20000" &&
      b.salary.prorationMethod === "fixed-30" &&
      b.salary.payableDays === "15" &&
      b.salary.prorationDivisor === "30" &&
      b.salary.salaryAlreadyPaid === "2000" &&
      b.salary.previousOutstandingWages === "1000" &&
      b.noticeDetails.noticeDate === "2026-12-01" &&
      b.noticeDetails.averageMonthlyWages === "21000" &&
      b.annualLeave.accruedStatutoryDays === "3" &&
      b.annualLeave.proRataStatutoryDays === "2" &&
      b.annualLeave.statutoryDailyRate === "690" &&
      b.annualLeave.contractualLeaveDays === "1" &&
      b.annualLeave.contractualDailyRate === "650" &&
      b.otherPayments.items.length === 2 &&
      b.otherPayments.items[0].name === "Commission" &&
      b.otherPayments.items[0].amount === "1500" &&
      b.otherPayments.items[1].name === "Bonus" &&
      b.otherPayments.items[1].amount === "2000";
  }],
  ["SF23", () => {
    // F021: Copy Summary includes Synthetic Sample Data marker when active and omits it otherwise.
    const snap = makeUat001();
    const res = buildFinalPaymentResult(snap);
    const withSample = formatPaymentSummary(res, snap, {
      sampleData: { active: true, caseId: "UAT001", notice: SAMPLE_DATA_NOTICE },
    });
    const withoutSample = formatPaymentSummary(res, snap);
    return withSample.ok &&
      withSample.text.includes("Synthetic Sample Data (UAT001)") &&
      withSample.text.includes("[Sample Data]") &&
      withSample.text.includes("Gross Final Payment: HK$37,600.00") &&
      withoutSample.ok &&
      !withoutSample.text.includes("Synthetic Sample Data") &&
      !withoutSample.text.includes("[Sample Data]");
  }],
];

runTests(cases.map(([id, calculate]) => ({ id, calculate, expected: true })));
