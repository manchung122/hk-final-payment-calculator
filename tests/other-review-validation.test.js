import { validateOtherPayments } from "../application/other-payments-validation.js";
import { validateReviewChecklist } from "../application/review-validation.js";
import { validateNotice } from "../application/notice-validation.js";
import { runTests } from "./test-utils.js";

function payments(items, evidence = {}, mode = "calculate") {
  return validateOtherPayments({ otherPayments: { items, ...evidence } }, { mode });
}

const matchingRows = [
  { name: " Commission ", amount: 1000, amountText: "1000.00" },
  { name: "cOMMISSION", amount: 1000, amountText: "1000" },
];
const separatePayment = { name: "Allowance", amount: 15.5 };

const allClear = {
  severancePayment: "no",
  longServicePayment: "no",
  endOfYearPayment: "no",
  otherEntitlements: "no",
  specialCircumstances: "no",
  deductions: "no",
  taxClearance: "no",
};

const scopes = {
  severancePayment: "entitlement",
  longServicePayment: "entitlement",
  endOfYearPayment: "entitlement",
  otherEntitlements: "entitlement",
  specialCircumstances: "entitlement",
  deductions: "deduction",
  taxClearance: "paymentRelease",
};

function review(overrides = {}, options) {
  return validateReviewChecklist({ review: { ...allClear, ...overrides } }, options);
}

const cases = [
  ["OV01", () => {
    const result = payments([], { verified: true });
    return result.status === "notApplicable" && result.issues.length === 0 && result.rows.length === 0;
  }],
  ["OV02", () => payments([]).status === "reviewRequired"],
  ["OV03", () => {
    const row = { name: "  ", amount: null };
    const draft = payments([row], { verified: true }, "entry");
    const formal = payments([row], { verified: true });
    return draft.status === "reviewRequired" && formal.status === "error" &&
      formal.issues.length === 2 &&
      formal.issues.every(issue => issue.code === "ERR002" && issue.rowIndex === 0) &&
      formal.rows[0].calculationInput === null;
  }],
  ["OV04", () => {
    const partial = payments([{ name: "Credit", amount: 0, amountText: "0.00", verified: true }]);
    const complete = payments([{ name: "Credit", amount: 0, amountText: "0.00", verified: true }], { verified: true });
    return partial.status === "reviewRequired" &&
      partial.issues.some(issue => issue.code === "W013" && issue.scope === "entitlement") &&
      partial.rows[0].status === "valid" && partial.rows[0].calculationInput.amount === 0 &&
      complete.status === "valid" && complete.rows[0].calculationInput.amount === 0;
  }],
  ["OV05", () => [-1, Infinity, NaN, "2"].every(amount => {
    const result = payments([{ name: "Commission", amount, verified: true }], {}, "entry");
    return result.status === "error" && result.issues[0].code === "ERR003" &&
      result.issues[0].field === "payment-amount" && result.rows[0].calculationInput === null;
  })],
  ["OV06", () => {
    const excess = [
      { amount: 0.001 },
      { amount: 10, amountText: "10.0000000000000001" },
      { amount: 90071992547409.9, amountText: "90071992547409.91" },
    ];
    return excess.every(amount => payments([{ name: "Commission", ...amount }]).issues[0].code === "ERR003");
  }],
  ["OV07", () => {
    const withoutRowChecks = payments([separatePayment, ...matchingRows.slice(1)], { verified: true });
    const withRowChecks = payments(
      [separatePayment, ...matchingRows.slice(1)].map(row => ({ ...row, verified: true })),
      { verified: true },
    );
    return withoutRowChecks.status === "reviewRequired" &&
      withoutRowChecks.rows.every(row => row.status === "reviewRequired" && row.calculationInput === null) &&
      withRowChecks.status === "valid" &&
      withRowChecks.rows.every(row => row.status === "valid") &&
      withRowChecks.duplicateGroups.length === 0;
  }],
  ["OV08", () => {
    const result = payments([...matchingRows, separatePayment], { verified: true });
    return result.status === "reviewRequired" && result.duplicateGroups[0].join(",") === "0,1" &&
      result.rows.every(row => row.status === "reviewRequired" && row.calculationInput === null) &&
      result.issues.filter(issue => issue.reason === "duplicatePaymentCandidate").every(
        issue => issue.scope === "entitlement");
  }],
  ["OV09", () => {
    const result = payments([...matchingRows, { ...separatePayment, verified: true }], { verified: true });
    return result.rows[0].calculationInput === null && result.rows[1].calculationInput === null &&
      result.rows[2].calculationInput.amount === separatePayment.amount;
  }],
  ["OV10", () => {
    const verifiedRows = matchingRows.map(row => ({ ...row, verified: true }));
    const result = payments(verifiedRows, { verified: true, duplicatesVerified: true });
    return result.status === "valid" && result.rows.length === 2 &&
      result.rows[0].calculationInput.name === "Commission" &&
      result.rows[1].calculationInput.name === "cOMMISSION" &&
      result.rows.every(row => row.calculationInput.amount === 1000) &&
      matchingRows[0].name === " Commission ";
  }],
  ["OV11", () => payments(matchingRows, { duplicatesVerified: true }).rows.every(
    row => row.status === "reviewRequired" && row.calculationInput === null)],
  ["OV12", () => {
    const result = payments(matchingRows.map(row => ({ ...row, verified: true })));
    return result.status === "reviewRequired" && result.rows.every(row => row.calculationInput === null);
  }],
  ["OV13", () => {
    const result = payments([
      { name: "Allowance", amount: 1000 },
      { name: "Commission", amount: 1000.01 },
      ...matchingRows,
      { name: "BONUS", amount: 0 },
      { name: "bonus", amount: 0 },
    ]);
    return result.duplicateGroups.map(group => group.join(",")).join(";") === "2,3;4,5";
  }],
  ["OV14", () => {
    const rows = payments([separatePayment, { name: "Verified", amount: 1, verified: true }]).rows;
    return rows[0].status === "reviewRequired" && rows[1].calculationInput.amount === 1;
  }],
  ["OV15", () => payments([null]).status === "error" && payments({ 0: separatePayment }).status === "error"],
  ["OV16", () => {
    const result = payments([
      { ...separatePayment, verified: true }, { name: "Missing amount", amount: null },
    ], { verified: true });
    return result.status === "error" && result.rows[0].status === "valid" &&
      result.rows[1].status === "error";
  }],
  ["OV17", () => {
    const result = payments([
      { name: "Commission", amount: 1200, amountText: "1200", verified: true },
      { name: "Allowance", amount: 300, amountText: "300", verified: true },
    ]);
    return result.status === "reviewRequired" && result.completenessVerified === false &&
      result.rows.every(row => row.status === "valid" && row.calculationInput !== null) &&
      result.issues.length === 1 && result.issues[0].code === "W013" &&
      result.issues[0].scope === "entitlement";
  }],
  ["OV18", () => {
    const result = payments(matchingRows, { verified: true, duplicatesVerified: false });
    return result.status === "reviewRequired" && result.completenessVerified === true &&
      result.issues.filter(issue => issue.code === "W014").length === 2 &&
      result.rows.every(row => row.status === "reviewRequired" && row.calculationInput === null);
  }],
  ["OV19", () => {
    const result = payments(matchingRows, { verified: true, duplicatesVerified: true });
    return result.status === "reviewRequired" &&
      result.rows.every(row =>
        row.status === "reviewRequired" &&
        row.calculationInput === null &&
        row.issues.some(issue => issue.field === "payment-verified"));
  }],
  ["OV20", () => {
    const result = payments(
      [{ ...separatePayment, verified: true }, { name: "Commission", amount: 1500, amountText: "1500", verified: false }],
      { verified: true },
    );
    return result.status === "reviewRequired" &&
      result.rows[0].status === "valid" && result.rows[0].calculationInput.amount === 15.5 &&
      result.rows[1].status === "reviewRequired" && result.rows[1].calculationInput === null;
  }],
  ["OV21", () => {
    const largeRows = [
      { name: "Payment A", amount: 50000000000000, amountText: "50000000000000", verified: true },
      { name: "Payment B", amount: 50000000000000, amountText: "50000000000000", verified: true },
    ];
    const entry = payments(largeRows, { verified: true }, "entry");
    const calc = payments(largeRows, { verified: true }, "calculate");
    return entry.status === "error" &&
      entry.issues.some(issue => issue.code === "ERR003" && issue.field === "other-payment-items") &&
      calc.status === "error";
  }],
  ["OV22", () => {
    // Stage 6.2.7: No keyword-based legal inference — descriptions are never auto-blocked or auto-cleared;
    // per-row supported-scope verification and completeness controls govern eligibility.
    const unverifiedKeyword = payments(
      [{ name: "Severance Payment", amount: 5000, amountText: "5000", verified: false }],
      { verified: true },
    );
    const verifiedEoy = payments(
      [{ name: "End-of-Year Payment", amount: 5000, amountText: "5000", verified: true }],
      { verified: true },
    );
    return unverifiedKeyword.status === "reviewRequired" &&
      unverifiedKeyword.rows[0].calculationInput === null &&
      unverifiedKeyword.rows[0].issues.some(i => i.field === "payment-verified" && i.message.includes("supported gross scope")) &&
      verifiedEoy.status === "valid" &&
      verifiedEoy.rows[0].calculationInput.amount === 5000;
  }],
  ["RV01", () => review().status === "valid" && review().issues.length === 0],
  ["RV02", () => Object.entries(scopes).every(([key, scope]) => ["yes", "unsure", null, ""].every(answer => {
    const result = review({ [key]: answer }, { mode: "calculate" });
    return result.status === "reviewRequired" && result.issues.length === 1 &&
      result.issues[0].scope === scope && result.issues[0].severity === "review";
  }))],
  ["RV03", () => ["entry", "calculate"].every(mode => {
    const result = review({ taxClearance: "pending", severancePayment: "yes" }, { mode });
    return result.status === "error" && result.issues.some(issue =>
      issue.field === "tax-clearance" && issue.severity === "error");
  })],
  ["RV04", () => ["entry", "calculate"].every(mode => {
    const result = validateReviewChecklist({ review: {} }, { mode });
    return result.issues.length === 7 && result.issues.every(issue => issue.answer === null &&
      issue.severity === "review");
  })],
  ["RV05", () => {
    const noticeResult = validateNotice({ notice: { payingParty: "employee", verified: true } });
    const result = review({}, { noticeResult });
    return result.status === "reviewRequired" && result.issues.length === 0 &&
      result.employeePilonIssue === noticeResult.issues[0] && result.employeePilonIssue.code === "W006";
  }],
  ["RV06", () => {
    const noticeResult = validateNotice({ notice: { payingParty: "employee", verified: true } });
    const result = review({ deductions: "yes", taxClearance: "yes" }, { noticeResult });
    return result.issues.some(issue => issue.code === "W008" && issue.scope === "deduction") &&
      result.issues.some(issue => issue.scope === "paymentRelease") &&
      [...noticeResult.issues, ...result.issues].filter(issue => issue.code === "W006").length === 1 &&
      !("total" in result) && !("amount" in result);
  }],
  ["RV07", () => {
    const result = review({ taxClearance: "yes" });
    return result.issues.length === 1 && result.issues[0].scope === "paymentRelease" &&
      !("amount" in result.issues[0]);
  }],
  ["RV08", () => {
    // Stage 6.2.7: W001/W002 keep Entitlement Review; end-of-year wording targets unincluded entitlement.
    const sp = review({ severancePayment: "yes" });
    const lsp = review({ longServicePayment: "unsure" });
    const eoy = review({ endOfYearPayment: "unsure" });
    return sp.issues[0].code === "W001" && sp.issues[0].scope === "entitlement" &&
      lsp.issues[0].code === "W002" && lsp.issues[0].scope === "entitlement" &&
      eoy.issues[0].code === "W007" && eoy.issues[0].scope === "entitlement" &&
      eoy.issues[0].message.includes("unincluded end-of-year payment");
  }],
];

runTests(cases.map(([id, calculate]) => ({ id, calculate, expected: true })));
