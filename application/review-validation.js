import { createValidation } from "./validation-helpers.js";

const checklist = [
  ["severancePayment", "severance-review", "entitlement", "severance payment (out of calculation scope)", "W001"],
  ["longServicePayment", "long-service-review", "entitlement", "long service payment (out of calculation scope)", "W002"],
  ["endOfYearPayment", "end-of-year-review", "entitlement", "any unincluded end-of-year payment entitlement", "W007"],
  ["otherEntitlements", "additional-entitlements-review", "entitlement", "other unincluded entitlements", "W007"],
  ["specialCircumstances", "special-circumstances", "entitlement", "special termination circumstances", "W011"],
  ["deductions", "deductions-review", "deduction", "outstanding deductions", "W008"],
  ["taxClearance", "tax-clearance", "paymentRelease", "tax clearance (IR56G / withholding / Letter of Release)", "W010"],
];

export function validateReviewChecklist({ review }, { mode, noticeResult } = {}) {
  const { issues, addIssue, validateChoice } = createValidation({ mode });

  for (const [key, field, scope, label, code] of checklist) {
    const answer = review[key];
    const unanswered = answer == null || answer === "";
    if (!unanswered && !validateChoice("reviewChecklist", field, answer, ["yes", "no", "unsure"])) {
      continue;
    }

    if (answer !== "no") {
      const message = answer === "yes" ? `Review ${label}.` : `Confirm whether ${label} requires review.`;
      addIssue("reviewChecklist", field, "review", message, {
        scope,
        ...(code && { code }),
        answer: unanswered ? null : answer,
      });
    }
  }

  // The notice validator owns W006. Borrow it for readiness without emitting it again.
  const employeePilonIssue = noticeResult?.issues?.find(
    issue => issue.code === "W006" && issue.scope === "deduction",
  ) ?? null;

  let status = "valid";
  if (issues.some(issue => issue.severity === "error")) {
    status = "error";
  } else if (issues.length > 0 || employeePilonIssue) {
    status = "reviewRequired";
  }
  return { status, issues, employeePilonIssue };
}
