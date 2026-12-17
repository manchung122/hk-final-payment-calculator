import { createValidation } from "./validation-helpers.js";

const checklist = [
  ["severancePayment", "severance-review", "entitlement", "severance payment (out of calculation scope)", "W001", "validation.review.severance"],
  ["longServicePayment", "long-service-review", "entitlement", "long service payment (out of calculation scope)", "W002", "validation.review.longService"],
  ["endOfYearPayment", "end-of-year-review", "entitlement", "any unincluded end-of-year payment entitlement", "W007", "validation.review.endOfYear"],
  ["otherEntitlements", "additional-entitlements-review", "entitlement", "other unincluded entitlements", "W007", "validation.review.otherEntitlements"],
  ["specialCircumstances", "special-circumstances", "entitlement", "special termination circumstances", "W011", "validation.review.specialCircumstances"],
  ["deductions", "deductions-review", "deduction", "outstanding deductions", "W008", "validation.review.deductions"],
  ["taxClearance", "tax-clearance", "paymentRelease", "tax clearance (IR56G / withholding / Letter of Release)", "W010", "validation.review.taxClearance"],
];

export function validateReviewChecklist({ review }, { mode, noticeResult } = {}) {
  const { issues, addIssue, validateChoice } = createValidation({ mode });

  for (const [key, field, scope, label, code, messageKeyPrefix] of checklist) {
    const answer = review[key];
    const unanswered = answer == null || answer === "";
    if (!unanswered && !validateChoice("reviewChecklist", field, answer, ["yes", "no", "unsure"])) {
      continue;
    }

    if (answer !== "no") {
      const isConfirmedYes = answer === "yes";
      const message = isConfirmedYes ? `Review ${label}.` : `Confirm whether ${label} requires review.`;
      const messageKey = `${messageKeyPrefix}.${isConfirmedYes ? "yes" : "confirm"}`;
      addIssue("reviewChecklist", field, "review", message, {
        scope,
        ...(code && { code }),
        answer: unanswered ? null : answer,
        messageKey,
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
