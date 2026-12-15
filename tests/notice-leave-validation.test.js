import { validateNotice } from "../application/notice-validation.js";
import { validateAnnualLeave } from "../application/annual-leave-validation.js";
import { calculatePaymentInLieuOfNotice } from "../modules/notice.js";
import {
  calculateContractualLeavePayment,
  calculateStatutoryLeavePayment,
} from "../modules/annual-leave.js";
import { runTests } from "./test-utils.js";

function noticeResult(
  overrides = {},
  mode = "calculate",
  terminationDate = "2026-12-31",
  startDate = "2024-01-01",
) {
  return validateNotice({
    employment: { startDate, terminationDate },
    notice: {
      payingParty: "employer",
      noticeGiven: "yes",
      noticeDate: "2026-12-01",
      noticePeriodUnit: "months",
      outstandingNoticeMonths: 1,
      averageMonthlyWages: 21000,
      normallyPayableDays: 5,
      averageDailyWages: 700,
      verified: true,
      wagesVerified: true,
      ...overrides,
    },
  }, { mode });
}

function leaveResult(overrides = {}, mode = "calculate") {
  return validateAnnualLeave({
    salary: { monthlyBasicSalary: 21000 },
    annualLeave: {
      accruedStatutoryDays: 2.5,
      proRataStatutoryDays: 0.25,
      statutoryDailyRate: 700.125,
      contractualLeaveDays: 1.5,
      contractualDailyRate: 600,
      entitlementVerified: true,
      wagesVerified: true,
      contractualEntitlementVerified: true,
      contractualRateVerified: true,
      ...overrides,
    },
  }, { mode });
}

function hasIssue(result, field, severity, code) {
  return result.issues.some(issue => issue.field === field && issue.severity === severity &&
    (code === undefined || issue.code === code));
}

const cases = [
  ["NV01", () => {
    const result = noticeResult({ normallyPayableDays: -1, averageDailyWages: NaN });
    return result.status === "valid" &&
      result.calculationInput.noticePeriodUnit === "months" &&
      calculatePaymentInLieuOfNotice(result.calculationInput) === 21000;
  }],
  ["NV02", () => {
    const result = noticeResult({
      payingParty: "employee", noticeGiven: null, noticePeriodUnit: "years", averageMonthlyWages: NaN,
    });
    return result.status === "notApplicable" && result.calculationInput === null &&
      result.issues.length === 1 && result.issues[0].scope === "deduction" &&
      result.issues[0].code === "W006";
  }],
  ["NV03", () => {
    const result = noticeResult({ payingParty: "none", noticeDate: NaN, averageMonthlyWages: -1 });
    return result.status === "notApplicable" && result.issues.length === 0 && result.calculationInput === null;
  }],
  ["NV04", () => ["unsure", null].every(payingParty => {
    const result = noticeResult({ payingParty, noticeDate: NaN, averageMonthlyWages: null });
    return result.status === "reviewRequired" && result.calculationInput === null &&
      result.issues.length === 1 && result.issues[0].scope === "entitlement";
  })],
  ["NV05", () => ["none", "employer", "employee"].every(payingParty => {
    const result = noticeResult({ payingParty, verified: false });
    return result.status === "reviewRequired" && result.calculationInput === null &&
      result.issues.some(issue => issue.scope === "entitlement");
  })],
  ["NV06", () => {
    const input = { noticeDate: null };
    return hasIssue(noticeResult(input, "entry"), "notice-date", "review", "ERR002") &&
      hasIssue(noticeResult(input), "notice-date", "error", "ERR002");
  }],
  ["NV07", () => ["2026-02-30", NaN].every(noticeDate =>
    hasIssue(noticeResult({ noticeDate }), "notice-date", "error", "ERR001"))],
  ["NV08", () => hasIssue(noticeResult({ noticeDate: "2027-01-01" }),
    "notice-date", "error", "ERR001") &&
    noticeResult({ noticeDate: "2026-12-31" }).status === "valid"],
  ["NV09", () => hasIssue(noticeResult({}, "calculate", null), "termination-date", "error", "ERR002")],
  ["NV10", () => {
    const noNotice = { noticeGiven: "no", noticeDate: NaN };
    const unverified = noticeResult(noNotice);
    const verified = noticeResult({ ...noNotice, basisVerified: true });
    return unverified.status === "reviewRequired" &&
      hasIssue(unverified, "notice-basis-verified", "review") && verified.status === "valid" &&
      !("noticeDate" in verified.calculationInput) && !("referenceDate" in verified.calculationInput);
  }],
  ["NV11", () => hasIssue(noticeResult({ noticeGiven: "unsure" }), "notice-given", "review") &&
    hasIssue(noticeResult({ noticeGiven: null }), "notice-given", "error", "ERR002")],
  ["NV12", () => ["days", "weeks"].every(noticePeriodUnit => {
    const result = noticeResult({ noticePeriodUnit, outstandingNoticeMonths: -1, averageMonthlyWages: NaN });
    return result.status === "valid" && result.calculationInput.outstandingNoticePeriod === 5 &&
      result.calculationInput.noticePeriodUnit === noticePeriodUnit &&
      calculatePaymentInLieuOfNotice(result.calculationInput) === 3500;
  })],
  ["NV13", () => hasIssue(noticeResult({ outstandingNoticeMonths: 0 }),
    "outstanding-notice-months", "error", "ERR003")],
  ["NV14", () => [
    [{ averageMonthlyWages: 0 }, "average-monthly-wages"],
    [{ noticePeriodUnit: "weeks", averageDailyWages: 0 }, "notice-average-daily-wages"],
  ].every(([input, field]) => {
    const result = noticeResult(input);
    return result.status === "reviewRequired" && result.calculationInput === null &&
      hasIssue(result, field, "review");
  })],
  ["NV15", () => {
    const input = { noticePeriodUnit: "days", normallyPayableDays: 0, averageDailyWages: 0 };
    const verified = noticeResult(input);
    return verified.status === "valid" && calculatePaymentInLieuOfNotice(verified.calculationInput) === 0 &&
      noticeResult({ ...input, wagesVerified: false }).status === "reviewRequired" &&
      noticeResult({ ...input, averageDailyWages: null }).status === "error";
  }],
  ["NV16", () => [
    { outstandingNoticeMonths: 0.5 },
    { outstandingNoticeMonths: Number.MAX_SAFE_INTEGER + 1 },
    { noticePeriodUnit: "days", normallyPayableDays: 0.5 },
  ].every(input => {
    const result = noticeResult(input);
    return result.status === "reviewRequired" && result.calculationInput === null;
  })],
  ["NV17", () => [-1, NaN, Infinity, "1"].every(outstandingNoticeMonths =>
    hasIssue(noticeResult({ outstandingNoticeMonths }), "outstanding-notice-months", "error", "ERR003")) &&
    hasIssue(noticeResult({ noticePeriodUnit: "weeks", normallyPayableDays: -1 }),
      "normally-payable-days", "error", "ERR003")],
  ["NV18", () => [-1, NaN, Infinity].every(averageMonthlyWages =>
    hasIssue(noticeResult({ averageMonthlyWages }), "average-monthly-wages", "error", "ERR003"))],
  ["NV19", () => {
    const input = { noticePeriodUnit: "days", normallyPayableDays: null, averageDailyWages: null };
    return ["normally-payable-days", "notice-average-daily-wages"].every(field =>
      hasIssue(noticeResult(input, "entry"), field, "review", "ERR002") &&
      hasIssue(noticeResult(input), field, "error", "ERR002"));
  }],
  ["NV20", () => {
    const monthly = noticeResult({ averageMonthlyWages: 21000.1234, outstandingNoticeMonths: 2 });
    const daily = noticeResult({ noticePeriodUnit: "days", averageDailyWages: 700.1234 });
    return monthly.calculationInput.averageWages === 21000.1234 &&
      daily.calculationInput.averageWages === 700.1234 &&
      calculatePaymentInLieuOfNotice(monthly.calculationInput) === 42000.25 &&
      calculatePaymentInLieuOfNotice(daily.calculationInput) === 3500.62;
  }],
  ["NV21", () => hasIssue(noticeResult({ wagesVerified: false }), "notice-wages-verified", "review", "W003") &&
    hasIssue(noticeResult({ noticePeriodUnit: null }), "notice-period-unit", "error", "ERR002") &&
    hasIssue(noticeResult({ noticePeriodUnit: "years" }), "notice-period-unit", "error")],
  ["NV22", () => {
    const result = noticeResult({ noticeDate: "2026-05-31" }, "calculate", "2026-12-31", "2026-06-01");
    return result.status === "reviewRequired" &&
      result.calculationInput === null &&
      result.issues.some(issue =>
        issue.field === "notice-date" &&
        issue.severity === "review" &&
        issue.scope === "entitlement" &&
        issue.reason === "noticeDateBeforeStartDate");
  }],
  ["NV23", () => {
    const result = noticeResult({ noticeDate: "2026-06-01" }, "calculate", "2026-12-31", "2026-06-01");
    return result.status === "valid" && result.calculationInput !== null;
  }],
  ["NV24", () => {
    const afterTerm = noticeResult({ noticeDate: "2027-01-01" }, "calculate", "2026-12-31", "2026-06-01");
    const noNoticeUnverified = noticeResult({ noticeGiven: "no", noticeDate: null }, "calculate", "2026-12-31", "2026-06-01");
    return hasIssue(afterTerm, "notice-date", "error", "ERR001") &&
      noNoticeUnverified.status === "reviewRequired" &&
      hasIssue(noNoticeUnverified, "notice-basis-verified", "review");
  }],
  ["NV25", () => {
    const lostAdw = noticeResult({
      noticePeriodUnit: "days",
      normallyPayableDays: 1,
      averageDailyWages: 690.005,
      numericInputText: { normallyPayableDays: "1", averageDailyWages: "690.00499999999999" },
    }, "entry");
    const underflowDays = noticeResult({
      noticePeriodUnit: "days",
      normallyPayableDays: 0,
      averageDailyWages: 700,
      numericInputText: { normallyPayableDays: "1e-325", averageDailyWages: "700" },
    }, "entry");
    return lostAdw.status === "error" &&
      hasIssue(lostAdw, "notice-average-daily-wages", "error", "ERR003") &&
      underflowDays.status === "error" &&
      hasIssue(underflowDays, "normally-payable-days", "error", "ERR003");
  }],
  ["NV26", () => {
    const entryOverflow = noticeResult({
      averageMonthlyWages: 50000000000000,
      outstandingNoticeMonths: 12,
    }, "entry");
    const calcOverflow = noticeResult({
      averageMonthlyWages: 50000000000000,
      outstandingNoticeMonths: 12,
    }, "calculate");
    return entryOverflow.status === "error" &&
      hasIssue(entryOverflow, "average-monthly-wages", "error", "ERR003") &&
      calcOverflow.status === "error" && calcOverflow.calculationInput === null;
  }],
  ["LV01", () => {
    const { statutoryLeave, contractualLeave } = leaveResult();
    return statutoryLeave.status === "valid" && contractualLeave.status === "valid" &&
      statutoryLeave.calculationInput.accruedStatutoryDays === 2.5 &&
      statutoryLeave.calculationInput.proRataStatutoryDays === 0.25 &&
      statutoryLeave.calculationInput.statutoryDailyRate === 700.125 &&
      calculateStatutoryLeavePayment(statutoryLeave.calculationInput) === 1925.34 &&
      calculateContractualLeavePayment(contractualLeave.calculationInput) === 900;
  }],
  ["LV02", () => {
    const { statutoryLeave, contractualLeave } = leaveResult({
      accruedStatutoryDays: 0, proRataStatutoryDays: 0, statutoryDailyRate: null, wagesVerified: false,
      contractualLeaveDays: 0, contractualDailyRate: null, contractualRateVerified: false,
    });
    return statutoryLeave.status === "valid" && contractualLeave.status === "valid" &&
      calculateStatutoryLeavePayment(statutoryLeave.calculationInput) === 0 &&
      calculateContractualLeavePayment(contractualLeave.calculationInput) === 0;
  }],
  ["LV03", () => {
    const { statutoryLeave, contractualLeave } = leaveResult({
      accruedStatutoryDays: 0, proRataStatutoryDays: 0, statutoryDailyRate: NaN,
      contractualLeaveDays: 0, contractualDailyRate: -1,
    });
    return statutoryLeave.calculationInput.statutoryDailyRate === null &&
      contractualLeave.calculationInput.contractualDailyRate === null;
  }],
  ["LV04", () => {
    const result = leaveResult({ statutoryDailyRate: null, contractualDailyRate: null });
    return hasIssue(result.statutoryLeave, "leave-average-daily-wages", "error", "ERR002") &&
      hasIssue(result.contractualLeave, "contractual-daily-rate", "error", "ERR002");
  }],
  ["LV05", () => hasIssue(leaveResult({ statutoryDailyRate: null }, "entry").statutoryLeave,
    "leave-average-daily-wages", "review", "ERR002")],
  ["LV06", () => {
    const result = leaveResult({ accruedStatutoryDays: 0, proRataStatutoryDays: null, contractualLeaveDays: null });
    return hasIssue(result.statutoryLeave, "pro-rata-statutory-days", "error", "ERR002") &&
      hasIssue(result.contractualLeave, "contractual-leave-days", "error", "ERR002") &&
      result.statutoryLeave.calculationInput === null && result.contractualLeave.calculationInput === null;
  }],
  ["LV07", () => {
    const result = leaveResult({ accruedStatutoryDays: -1, proRataStatutoryDays: NaN, contractualLeaveDays: -0.5 });
    return hasIssue(result.statutoryLeave, "accrued-statutory-days", "error", "ERR003") &&
      hasIssue(result.statutoryLeave, "pro-rata-statutory-days", "error", "ERR003") &&
      hasIssue(result.contractualLeave, "contractual-leave-days", "error", "ERR003");
  }],
  ["LV08", () => {
    const { statutoryLeave, contractualLeave } = leaveResult({ statutoryDailyRate: -1, contractualDailyRate: NaN });
    return statutoryLeave.status === "error" && contractualLeave.status === "error";
  }],
  ["LV09", () => {
    const { statutoryLeave, contractualLeave } = leaveResult({ statutoryDailyRate: 0, contractualDailyRate: 0 });
    return statutoryLeave.status === "reviewRequired" && contractualLeave.status === "reviewRequired" &&
      statutoryLeave.calculationInput === null && contractualLeave.calculationInput === null;
  }],
  ["LV10", () => {
    const { statutoryLeave, contractualLeave } = leaveResult({ entitlementVerified: false });
    return statutoryLeave.status === "reviewRequired" && contractualLeave.status === "valid" &&
      calculateContractualLeavePayment(contractualLeave.calculationInput) === 900;
  }],
  ["LV11", () => {
    const { statutoryLeave, contractualLeave } = leaveResult({ contractualEntitlementVerified: false });
    return statutoryLeave.status === "valid" && contractualLeave.status === "reviewRequired";
  }],
  ["LV12", () => {
    const { statutoryLeave, contractualLeave } = leaveResult({ wagesVerified: false, contractualRateVerified: false });
    return hasIssue(statutoryLeave, "leave-wages-verified", "review") &&
      hasIssue(contractualLeave, "contractual-rate-verified", "review");
  }],
  ["LV13", () => leaveResult({ accruedStatutoryDays: 0, proRataStatutoryDays: 0,
    statutoryDailyRate: null, entitlementVerified: false }).statutoryLeave.status === "reviewRequired"],
  ["LV14", () => {
    const res = leaveResult({
      accruedStatutoryDays: 1,
      proRataStatutoryDays: 0,
      statutoryDailyRate: 690.005,
      numericInputText: { accruedStatutoryDays: "1", proRataStatutoryDays: "0", statutoryDailyRate: "690.00499999999999" },
    }, "entry");
    return res.statutoryLeave.status === "error" &&
      hasIssue(res.statutoryLeave, "leave-average-daily-wages", "error", "ERR003") &&
      res.statutoryLeave.calculationInput === null;
  }],
  ["LV15", () => {
    const res = leaveResult({
      accruedStatutoryDays: 0,
      proRataStatutoryDays: 0,
      statutoryDailyRate: null,
      numericInputText: { accruedStatutoryDays: "1e-325", proRataStatutoryDays: "0" },
    }, "entry");
    return res.statutoryLeave.status === "error" &&
      hasIssue(res.statutoryLeave, "accrued-statutory-days", "error", "ERR003") &&
      res.statutoryLeave.calculationInput === null;
  }],
  ["LV16", () => {
    const statOverflow = leaveResult({
      accruedStatutoryDays: 1000,
      proRataStatutoryDays: 0,
      statutoryDailyRate: 1e14,
    }, "entry");
    const contOverflow = leaveResult({
      contractualLeaveDays: 1000,
      contractualDailyRate: 1e14,
    }, "entry");
    return statOverflow.statutoryLeave.status === "error" &&
      hasIssue(statOverflow.statutoryLeave, "leave-average-daily-wages", "error", "ERR003") &&
      contOverflow.contractualLeave.status === "error" &&
      hasIssue(contOverflow.contractualLeave, "contractual-daily-rate", "error", "ERR003");
  }],
];

runTests(cases.map(([id, calculate]) => ({ id, calculate, expected: true })));
