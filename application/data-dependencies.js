// Centralized data dependency rules and input revision tracking.
// Business dependency metadata stays decoupled from DOM manipulation.

export const ALL_VERIFICATION_CHECKBOX_IDS = Object.freeze([
  "employment-verified",
  "salary-verified",
  "proration-verified",
  "salary-overlap-verified",
  "notice-verified",
  "notice-basis-verified",
  "notice-wages-verified",
  "leave-entitlement-verified",
  "leave-wages-verified",
  "leave-overlap-verified",
  "contractual-leave-verified",
  "contractual-rate-verified",
  "other-payments-verified",
  "other-payments-duplicates-verified",
  "other-payments-overlap-verified",
]);

export const ALL_REVIEW_SELECT_IDS = Object.freeze([
  "severance-review",
  "long-service-review",
  "end-of-year-review",
  "additional-entitlements-review",
  "deductions-review",
  "tax-clearance",
  "special-circumstances",
]);

export const DATA_DEPENDENCY_RULES = Object.freeze({
  employment: Object.freeze({
    clearCheckboxes: ALL_VERIFICATION_CHECKBOX_IDS,
    clearRowCheckboxes: "all",
    resetReviewSelects: ALL_REVIEW_SELECT_IDS,
    rationale:
      "Employment dates, termination reason, probation and continuous contract status govern all entitlement, proration, reference date and review determinations.",
  }),
  salary: Object.freeze({
    clearCheckboxes: Object.freeze([
      "salary-verified",
      "proration-verified",
      "salary-overlap-verified",
      "notice-wages-verified",
      "leave-wages-verified",
      "contractual-rate-verified",
      "other-payments-overlap-verified",
    ]),
    clearRowCheckboxes: "none",
    resetReviewSelects: Object.freeze([
      "end-of-year-review",
      "additional-entitlements-review",
      "deductions-review",
    ]),
    rationale:
      "Salary and payment-record edits may affect average-wage lookbacks, contractual daily rates, cross-module overlap and wage-related review items (conservative control).",
  }),
  notice: Object.freeze({
    clearCheckboxes: Object.freeze([
      "notice-verified",
      "notice-basis-verified",
      "notice-wages-verified",
      "other-payments-overlap-verified",
    ]),
    clearRowCheckboxes: "none",
    resetReviewSelects: Object.freeze(["deductions-review"]),
    rationale:
      "Notice edits affect PILON basis, average-wage confirmation, core-payment overlap and potential employee-payable PILON deduction review.",
  }),
  statutoryLeave: Object.freeze({
    clearCheckboxes: Object.freeze([
      "leave-entitlement-verified",
      "leave-wages-verified",
      "leave-overlap-verified",
      "other-payments-overlap-verified",
    ]),
    clearRowCheckboxes: "none",
    resetReviewSelects: Object.freeze([]),
    rationale:
      "Statutory leave edits invalidate statutory entitlement, statutory rate, accrued/pro-rata overlap and core-payment overlap while preserving independent contractual leave confirmations.",
  }),
  contractualLeave: Object.freeze({
    clearCheckboxes: Object.freeze([
      "contractual-leave-verified",
      "contractual-rate-verified",
      "other-payments-overlap-verified",
    ]),
    clearRowCheckboxes: "none",
    resetReviewSelects: Object.freeze([]),
    rationale:
      "Contractual leave edits invalidate contractual leave confirmations and core-payment overlap while preserving independent statutory leave confirmations.",
  }),
  otherPayments: Object.freeze({
    clearCheckboxes: Object.freeze([
      "other-payments-verified",
      "other-payments-duplicates-verified",
      "other-payments-overlap-verified",
      "notice-wages-verified",
      "leave-wages-verified",
    ]),
    clearRowCheckboxes: "editedRow",
    resetReviewSelects: Object.freeze([]),
    rationale:
      "Other payment edits invalidate affected row accuracy, list completeness, duplicate and core-overlap confirmations, and conservatively clear statutory average-wage confirmations because eligible other wages may enter average-wage calculations.",
  }),
});

export function getInvalidationTargets(source) {
  const rule = DATA_DEPENDENCY_RULES[source];
  if (!rule) {
    return {
      clearCheckboxes: [],
      clearRowCheckboxes: "none",
      resetReviewSelects: [],
      rationale: "No invalidation rule matched.",
    };
  }
  return {
    clearCheckboxes: [...rule.clearCheckboxes],
    clearRowCheckboxes: rule.clearRowCheckboxes,
    resetReviewSelects: [...rule.resetReviewSelects],
    rationale: rule.rationale,
  };
}

export function createInputRevisionTracker(initialRevision = 0) {
  if (!Number.isSafeInteger(initialRevision) || initialRevision < 0) {
    throw new RangeError("Initial revision must be a non-negative safe integer.");
  }

  let revision = initialRevision;
  let currentResult = null;
  const listeners = new Set();

  return {
    getRevision() {
      return revision;
    },
    getCurrentResult() {
      return currentResult && currentResult.inputRevision === revision
        ? currentResult
        : null;
    },
    isResultCurrent(result) {
      return Boolean(result) && result.inputRevision === revision;
    },
    attachResult(result) {
      if (!result || result.inputRevision !== revision) {
        return false;
      }
      currentResult = result;
      return true;
    },
    clearCurrentResult() {
      const cleared = currentResult !== null;
      currentResult = null;
      return cleared;
    },
    markInputChanged(meta = {}) {
      revision += 1;
      const invalidated = currentResult !== null;
      currentResult = null;
      const event = { revision, invalidated, ...meta };
      listeners.forEach((listener) => listener(event));
      return event;
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}
