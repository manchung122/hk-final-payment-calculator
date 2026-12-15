import {
  ALL_REVIEW_SELECT_IDS,
  ALL_VERIFICATION_CHECKBOX_IDS,
  createInputRevisionTracker,
  getInvalidationTargets,
} from "../application/data-dependencies.js";
import { validateCrossModuleOverlaps } from "../application/cross-module-validation.js";
import { validateWorkspace } from "../application/validation-coordinator.js";
import { runTests } from "./test-utils.js";

function makeSnapshot(overrides = {}) {
  return {
    employment: {
      startDate: "2024-01-01",
      terminationDate: "2026-12-31",
      terminationReason: "resignation",
      probationStatus: "no",
      continuousContractStatus: "yes",
      verified: true,
      ...overrides.employment,
    },
    salary: {
      monthlyBasicSalary: 20000,
      finalPayrollMonth: "2026-12",
      payrollPeriod: "full",
      prorationMethod: null,
      prorationBasis: null,
      payableDays: null,
      prorationDivisor: null,
      salaryAlreadyPaid: 0,
      previousOutstandingWages: 1000,
      prorationVerified: false,
      verified: true,
      noOverlapVerified: true,
      ...overrides.salary,
    },
    notice: {
      payingParty: "none",
      noticeGiven: null,
      noticeDate: null,
      noticePeriodUnit: null,
      outstandingNoticeMonths: null,
      normallyPayableDays: null,
      averageMonthlyWages: null,
      averageDailyWages: null,
      verified: true,
      wagesVerified: false,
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

const cases = [
  ["VD01", () => {
    const ws = validateWorkspace(makeSnapshot(), { mode: "calculate" });
    return Object.values(ws.sections).every((s) => s.confirmed) &&
      ws.issues.length === 0 &&
      ws.payments.priorWages.calculationEligible &&
      ws.payments.finalSalary.calculationEligible &&
      ws.payments.employerPilon.status === "notApplicable" &&
      ws.payments.statutoryLeave.calculationEligible &&
      ws.payments.contractualLeave.calculationEligible &&
      ws.payments.otherPayments.status === "valid" &&
      ws.payments.otherPayments.rows[0].calculationEligible;
  }],
  ["VD02", () => {
    const ws = validateWorkspace(makeSnapshot({ employment: { startDate: null, verified: true } }), { mode: "entry" });
    return !ws.sections.employment.confirmed &&
      !ws.payments.priorWages.calculationEligible &&
      !ws.payments.finalSalary.calculationEligible;
  }],
  ["VD03", () => {
    const ws = validateWorkspace(
      makeSnapshot({ employment: { startDate: "2026-12-31", terminationDate: "2026-01-01", verified: true } }),
      { mode: "entry" },
    );
    return ws.sections.employment.status === "error" && !ws.sections.employment.confirmed;
  }],
  ["VD04", () => {
    const blank = validateWorkspace(makeSnapshot({ salary: { monthlyBasicSalary: null, verified: true } }), { mode: "entry" });
    const negative = validateWorkspace(makeSnapshot({ salary: { monthlyBasicSalary: -100, verified: true } }), { mode: "entry" });
    return !blank.sections.salary.confirmed && !blank.payments.finalSalary.calculationEligible &&
      negative.sections.salary.status === "error" && !negative.sections.salary.confirmed;
  }],
  ["VD05", () => {
    const ws = validateWorkspace(
      makeSnapshot({
        employment: { verified: false },
        salary: { monthlyBasicSalary: 20000, salaryAlreadyPaid: 20000.01, verified: true },
      }),
      { mode: "entry" },
    );
    return !ws.sections.salary.confirmed &&
      !ws.payments.finalSalary.calculationEligible &&
      ws.payments.finalSalary.issues.some((i) => i.reason === "salaryOverpayment" && i.code === "W018");
  }],
  ["VD06", () => {
    const ws = validateWorkspace(
      makeSnapshot({
        otherPayments: {
          items: [
            { name: "Commission", amount: 1500, amountText: "1500", verified: true },
            { name: "Allowance", amount: 500, amountText: "500", verified: true },
          ],
          verified: false,
          noCoreOverlapVerified: true,
        },
      }),
      { mode: "calculate" },
    );
    return !ws.sections.otherPayments.confirmed &&
      ws.payments.otherPayments.status === "reviewRequired" &&
      ws.payments.otherPayments.rows.every((r) => r.status === "valid" && r.calculationEligible) &&
      ws.payments.otherPayments.issues.some((i) => i.code === "W013" && i.scope === "entitlement");
  }],
  ["VD07", () => {
    const ws = validateWorkspace(
      makeSnapshot({
        otherPayments: {
          items: [
            { name: "Bonus", amount: 1000, amountText: "1000", verified: true },
            { name: "bonus", amount: 1000, amountText: "1000.00", verified: true },
          ],
          verified: true,
          duplicatesVerified: false,
          noCoreOverlapVerified: true,
        },
      }),
      { mode: "calculate" },
    );
    return !ws.sections.otherPayments.confirmed &&
      ws.payments.otherPayments.rows.every((r) => !r.calculationEligible && r.status === "reviewRequired") &&
      ws.payments.otherPayments.issues.some((i) => i.code === "W014" && i.reason === "duplicatePaymentCandidate");
  }],
  ["VD08", () => {
    const ws = validateWorkspace(
      makeSnapshot({ salary: { previousOutstandingWages: 1000, noOverlapVerified: false } }),
      { mode: "calculate" },
    );
    return !ws.sections.salary.confirmed &&
      !ws.payments.priorWages.calculationEligible &&
      !ws.payments.finalSalary.calculationEligible &&
      ws.overlaps.checks.salaryOverlap.status === "reviewRequired" &&
      ws.overlaps.issues.some((i) => i.code === "W015" && i.affectedItems.join(",") === "priorWages,finalSalary");
  }],
  ["VD09", () => {
    const ws = validateWorkspace(
      makeSnapshot({ salary: { previousOutstandingWages: 0, noOverlapVerified: false } }),
      { mode: "calculate" },
    );
    return ws.overlaps.checks.salaryOverlap.status === "notApplicable" &&
      ws.sections.salary.confirmed &&
      ws.payments.priorWages.calculationEligible &&
      ws.payments.finalSalary.calculationEligible;
  }],
  ["VD10", () => {
    const ws = validateWorkspace(
      makeSnapshot({ annualLeave: { accruedStatutoryDays: 2, proRataStatutoryDays: 1, noOverlapVerified: false } }),
      { mode: "calculate" },
    );
    return !ws.sections.annualLeave.confirmed &&
      !ws.payments.statutoryLeave.calculationEligible &&
      ws.payments.contractualLeave.calculationEligible &&
      ws.overlaps.issues.some((i) => i.code === "W016" && i.affectedItems.join(",") === "statutoryLeave");
  }],
  ["VD11", () => {
    const onlyAccrued = validateWorkspace(
      makeSnapshot({ annualLeave: { accruedStatutoryDays: 2, proRataStatutoryDays: 0, noOverlapVerified: false } }),
      { mode: "calculate" },
    );
    const onlyProRata = validateWorkspace(
      makeSnapshot({ annualLeave: { accruedStatutoryDays: 0, proRataStatutoryDays: 1.5, noOverlapVerified: false } }),
      { mode: "calculate" },
    );
    return onlyAccrued.overlaps.checks.statutoryLeaveOverlap.status === "notApplicable" &&
      onlyAccrued.payments.statutoryLeave.calculationEligible &&
      onlyProRata.overlaps.checks.statutoryLeaveOverlap.status === "notApplicable" &&
      onlyProRata.payments.statutoryLeave.calculationEligible;
  }],
  ["VD12", () => {
    const ws = validateWorkspace(
      makeSnapshot({
        otherPayments: {
          items: [{ name: "Commission", amount: 1500, amountText: "1500", verified: true }],
          verified: true,
          noCoreOverlapVerified: false,
        },
      }),
      { mode: "calculate" },
    );
    return !ws.sections.otherPayments.confirmed &&
      ws.payments.otherPayments.status === "reviewRequired" &&
      ws.payments.otherPayments.rows[0].status === "reviewRequired" &&
      !ws.payments.otherPayments.rows[0].calculationEligible &&
      ws.overlaps.issues.some((i) => i.code === "W017");
  }],
  ["VD13", () => {
    // Equal amount to monthlyBasicSalary must not auto-flag or delete entries once HR confirms no overlap.
    const items = [{ name: "Retention Award", amount: 20000, amountText: "20000", verified: true }];
    const ws = validateWorkspace(
      makeSnapshot({
        salary: { monthlyBasicSalary: 20000 },
        otherPayments: { items, verified: true, noCoreOverlapVerified: true },
      }),
      { mode: "calculate" },
    );
    return ws.sections.otherPayments.confirmed &&
      ws.payments.otherPayments.rows.length === 1 &&
      ws.payments.otherPayments.rows[0].calculationEligible &&
      ws.payments.otherPayments.rows[0].calculationInput.amount === 20000 &&
      items.length === 1;
  }],
  ["VD14", () => {
    const ws = validateWorkspace(
      makeSnapshot({ otherPayments: { items: [], verified: true, noCoreOverlapVerified: false } }),
      { mode: "calculate" },
    );
    return ws.overlaps.checks.otherPaymentsOverlap.status === "notApplicable" &&
      ws.payments.otherPayments.status === "notApplicable" &&
      ws.sections.otherPayments.confirmed;
  }],
  ["VD15", () => {
    const rule = getInvalidationTargets("employment");
    return ALL_VERIFICATION_CHECKBOX_IDS.every((id) => rule.clearCheckboxes.includes(id)) &&
      rule.clearRowCheckboxes === "all" &&
      ALL_REVIEW_SELECT_IDS.every((id) => rule.resetReviewSelects.includes(id));
  }],
  ["VD16", () => {
    const rule = getInvalidationTargets("salary");
    return rule.clearCheckboxes.includes("salary-verified") &&
      rule.clearCheckboxes.includes("proration-verified") &&
      rule.clearCheckboxes.includes("salary-overlap-verified") &&
      rule.clearCheckboxes.includes("notice-wages-verified") &&
      rule.clearCheckboxes.includes("leave-wages-verified") &&
      rule.clearCheckboxes.includes("contractual-rate-verified") &&
      rule.clearCheckboxes.includes("other-payments-overlap-verified") &&
      !rule.clearCheckboxes.includes("employment-verified") &&
      !rule.clearCheckboxes.includes("leave-entitlement-verified") &&
      rule.clearRowCheckboxes === "none" &&
      rule.resetReviewSelects.includes("deductions-review") &&
      !rule.resetReviewSelects.includes("tax-clearance");
  }],
  ["VD17", () => {
    const rule = getInvalidationTargets("notice");
    return rule.clearCheckboxes.includes("notice-verified") &&
      rule.clearCheckboxes.includes("notice-basis-verified") &&
      rule.clearCheckboxes.includes("notice-wages-verified") &&
      rule.clearCheckboxes.includes("other-payments-overlap-verified") &&
      rule.resetReviewSelects.includes("deductions-review") &&
      !rule.clearCheckboxes.includes("salary-verified") &&
      !rule.clearCheckboxes.includes("leave-entitlement-verified");
  }],
  ["VD18", () => {
    const statutory = getInvalidationTargets("statutoryLeave");
    const contractual = getInvalidationTargets("contractualLeave");
    return statutory.clearCheckboxes.includes("leave-entitlement-verified") &&
      statutory.clearCheckboxes.includes("leave-wages-verified") &&
      statutory.clearCheckboxes.includes("leave-overlap-verified") &&
      !statutory.clearCheckboxes.includes("contractual-leave-verified") &&
      !statutory.clearCheckboxes.includes("contractual-rate-verified") &&
      contractual.clearCheckboxes.includes("contractual-leave-verified") &&
      contractual.clearCheckboxes.includes("contractual-rate-verified") &&
      !contractual.clearCheckboxes.includes("leave-entitlement-verified") &&
      !contractual.clearCheckboxes.includes("leave-wages-verified");
  }],
  ["VD19", () => {
    const rule = getInvalidationTargets("otherPayments");
    return rule.clearCheckboxes.includes("other-payments-verified") &&
      rule.clearCheckboxes.includes("other-payments-duplicates-verified") &&
      rule.clearCheckboxes.includes("other-payments-overlap-verified") &&
      rule.clearCheckboxes.includes("notice-wages-verified") &&
      rule.clearCheckboxes.includes("leave-wages-verified") &&
      rule.clearRowCheckboxes === "editedRow" &&
      !rule.clearCheckboxes.includes("salary-verified") &&
      !rule.clearCheckboxes.includes("employment-verified");
  }],
  ["VD20", () => {
    const tracker = createInputRevisionTracker(0);
    const events = [];
    const unsubscribe = tracker.subscribe((e) => events.push(e));
    const attached0 = tracker.attachResult({ inputRevision: 0, status: "completed" });
    const current0 = tracker.getCurrentResult();
    const change1 = tracker.markInputChanged({ source: "salary" });
    const rejectedStale = tracker.attachResult({ inputRevision: 0, status: "completed" });
    const attached1 = tracker.attachResult({ inputRevision: 1, status: "reviewRequired" });
    unsubscribe();
    tracker.markInputChanged({ source: "notice" });
    return attached0 && current0?.inputRevision === 0 &&
      change1.revision === 1 && change1.invalidated === true &&
      !rejectedStale && attached1 &&
      tracker.getCurrentResult() === null && tracker.getRevision() === 2 &&
      events.length === 1;
  }],
  ["VD21", () => {
    const ws = validateWorkspace(
      makeSnapshot({ notice: { payingParty: "employee", verified: true } }),
      { mode: "calculate" },
    );
    const w006Count = ws.issues.filter((i) => i.code === "W006").length;
    return w006Count === 1 &&
      ws.sections.review.employeePilonIssue?.code === "W006" &&
      ws.payments.priorWages.itemId === "priorWages" &&
      ws.payments.finalSalary.itemId === "finalSalary" &&
      ws.issues.every((i) => i.severity !== "review" || Boolean(i.scope));
  }],
  ["VD22", () => {
    const ws = validateWorkspace(
      makeSnapshot({
        employment: { terminationReason: "other", probationStatus: "unsure" },
        salary: {
          payrollPeriod: "partial",
          prorationMethod: "fixed-30",
          payableDays: 15,
          prorationDivisor: 30,
          prorationVerified: false,
          finalPayrollMonth: "2026-11",
          previousOutstandingWages: 500,
          noOverlapVerified: false,
        },
        annualLeave: { accruedStatutoryDays: 2, proRataStatutoryDays: 1, noOverlapVerified: false },
        otherPayments: {
          items: [
            { name: "Bonus", amount: 500, amountText: "500" },
            { name: "bonus", amount: 500, amountText: "500" },
          ],
          verified: false,
          duplicatesVerified: false,
          noCoreOverlapVerified: false,
        },
        review: { taxClearance: "yes", specialCircumstances: "yes" },
      }),
      { mode: "calculate" },
    );
    const codes = new Set(ws.issues.map((i) => i.code));
    return ["W009", "W010", "W011", "W012", "W013", "W014", "W015", "W016", "W017", "W018"].every(
      (code) => codes.has(code),
    );
  }],
  ["VD23", () => {
    const draft = validateWorkspace(makeSnapshot({ salary: { monthlyBasicSalary: null } }), { mode: "entry" });
    const formal = validateWorkspace(makeSnapshot({ salary: { monthlyBasicSalary: null } }), { mode: "calculate" });
    return draft.payments.finalSalary.status === "reviewRequired" &&
      formal.payments.finalSalary.status === "error" &&
      !("total" in formal) && !("totalAmount" in formal);
  }],
  ["VD24", () => {
    const ws = validateWorkspace(
      makeSnapshot({
        otherPayments: {
          items: [
            { name: "Verified Award", amount: 500, amountText: "500", verified: true },
            { name: "Pending Bonus", amount: 1000, amountText: "1000", verified: false },
          ],
          verified: false,
          noCoreOverlapVerified: true,
        },
      }),
      { mode: "calculate" },
    );
    const overlaps = validateCrossModuleOverlaps(makeSnapshot());
    return overlaps.status === "valid" &&
      ws.payments.otherPayments.rows[0].calculationEligible &&
      ws.payments.otherPayments.rows[0].calculationInput.amount === 500 &&
      !ws.payments.otherPayments.rows[1].calculationEligible &&
      ws.payments.otherPayments.status === "reviewRequired" &&
      !ws.sections.otherPayments.confirmed;
  }],
  ["VD25", () => {
    const tracker = createInputRevisionTracker(0);
    const beforeResetResult = { inputRevision: 0, status: "completed", total: { amount: 37600 } };
    const attachedBefore = tracker.attachResult(beforeResetResult);
    const resetEvent = tracker.markInputChanged({ source: "reset", fieldId: "reset-form" });
    const reattachRejected = tracker.attachResult(beforeResetResult);
    const secondReset = tracker.markInputChanged({ source: "reset", fieldId: "reset-form" });
    return attachedBefore &&
      resetEvent.revision === 1 && resetEvent.invalidated === true && resetEvent.source === "reset" &&
      tracker.getCurrentResult() === null &&
      !reattachRejected &&
      secondReset.revision === 2 && secondReset.invalidated === false;
  }],
  ["VD26", () => {
    const pilonOverflow = validateWorkspace(
      makeSnapshot({
        notice: {
          payingParty: "employer",
          noticeGiven: "yes",
          noticeDate: "2026-12-01",
          noticePeriodUnit: "months",
          outstandingNoticeMonths: 12,
          averageMonthlyWages: 50000000000000,
          verified: true,
          wagesVerified: true,
        },
      }),
      { mode: "entry" },
    );
    const leaveOverflow = validateWorkspace(
      makeSnapshot({
        annualLeave: { accruedStatutoryDays: 1000, proRataStatutoryDays: 0, statutoryDailyRate: 1e14 },
      }),
      { mode: "entry" },
    );
    const otherOverflow = validateWorkspace(
      makeSnapshot({
        otherPayments: {
          items: [
            { name: "A", amount: 50000000000000, amountText: "50000000000000", verified: true },
            { name: "B", amount: 50000000000000, amountText: "50000000000000", verified: true },
          ],
          verified: true,
          noCoreOverlapVerified: true,
        },
      }),
      { mode: "entry" },
    );
    return !pilonOverflow.sections.notice.confirmed && pilonOverflow.sections.notice.status === "error" &&
      !leaveOverflow.sections.annualLeave.confirmed && leaveOverflow.sections.annualLeave.status === "error" &&
      !otherOverflow.sections.otherPayments.confirmed && otherOverflow.sections.otherPayments.status === "error";
  }],
  ["VD27", () => {
    const tracker = createInputRevisionTracker(3);
    const res3 = { inputRevision: 3, status: "completed" };
    tracker.attachResult(res3);
    const cleared = tracker.clearCurrentResult();
    const clearedAgain = tracker.clearCurrentResult();
    const reattachedSameRev = tracker.attachResult(res3);
    const rejectedOldRev = tracker.attachResult({ inputRevision: 2, status: "completed" });
    return cleared === true && clearedAgain === false &&
      tracker.getRevision() === 3 &&
      reattachedSameRev === true && rejectedOldRev === false;
  }],
];

runTests(cases.map(([id, calculate]) => ({ id, calculate, expected: true })));
