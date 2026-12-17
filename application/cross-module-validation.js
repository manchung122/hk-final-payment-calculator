import { createValidation, isNonNegativeNumber } from "./validation-helpers.js";

// Explicit HR cross-module duplicate/overlap verification (H05).
// Never infers duplicates solely from equal amounts and never deletes entries.

export function validateCrossModuleOverlaps(
  { salary = {}, annualLeave = {}, otherPayments = {} } = {},
  options,
) {
  const { issues, addIssue } = createValidation(options);

  const salaryApplicable =
    isNonNegativeNumber(salary.previousOutstandingWages) &&
    salary.previousOutstandingWages > 0;
  const salaryVerified = salary.noOverlapVerified === true;
  const salaryOverlap = {
    applicable: salaryApplicable,
    verified: salaryVerified,
    status: !salaryApplicable ? "notApplicable" : salaryVerified ? "valid" : "reviewRequired",
    affectedItems: ["priorWages", "finalSalary"],
  };

  if (salaryApplicable && !salaryVerified) {
    addIssue(
      "priorWages",
      "salary-overlap-verified",
      "review",
      "Confirm that previous outstanding wages (F001) do not include final-period basic salary (F002).",
      {
        code: "W015",
        scope: "entitlement",
        reason: "crossModuleOverlapUnverified",
        affectedItems: ["priorWages", "finalSalary"],
        messageKey: "validation.overlap.salary",
      },
    );
  }

  const statutoryLeaveApplicable =
    isNonNegativeNumber(annualLeave.accruedStatutoryDays) &&
    annualLeave.accruedStatutoryDays > 0 &&
    isNonNegativeNumber(annualLeave.proRataStatutoryDays) &&
    annualLeave.proRataStatutoryDays > 0;
  const statutoryLeaveVerified = annualLeave.noOverlapVerified === true;
  const statutoryLeaveOverlap = {
    applicable: statutoryLeaveApplicable,
    verified: statutoryLeaveVerified,
    status: !statutoryLeaveApplicable
      ? "notApplicable"
      : statutoryLeaveVerified
        ? "valid"
        : "reviewRequired",
    affectedItems: ["statutoryLeave"],
  };

  if (statutoryLeaveApplicable && !statutoryLeaveVerified) {
    addIssue(
      "statutoryLeave",
      "leave-overlap-verified",
      "review",
      "Confirm that accrued statutory annual leave and pro-rata statutory annual leave days do not overlap.",
      {
        code: "W016",
        scope: "entitlement",
        reason: "crossModuleOverlapUnverified",
        affectedItems: ["statutoryLeave"],
        messageKey: "validation.overlap.statutoryLeave",
      },
    );
  }

  const otherPaymentsApplicable =
    Array.isArray(otherPayments.items) && otherPayments.items.length > 0;
  const otherPaymentsVerified = otherPayments.noCoreOverlapVerified === true;
  const otherPaymentsOverlap = {
    applicable: otherPaymentsApplicable,
    verified: otherPaymentsVerified,
    status: !otherPaymentsApplicable
      ? "notApplicable"
      : otherPaymentsVerified
        ? "valid"
        : "reviewRequired",
    affectedItems: ["otherPayments"],
  };

  if (otherPaymentsApplicable && !otherPaymentsVerified) {
    addIssue(
      "otherPayments",
      "other-payments-overlap-verified",
      "review",
      "Confirm that other payments do not duplicate amounts already calculated in core payment modules.",
      {
        code: "W017",
        scope: "entitlement",
        reason: "crossModuleOverlapUnverified",
        affectedItems: ["otherPayments"],
        messageKey: "validation.overlap.otherPayments",
      },
    );
  }

  const affectedItems = [
    ...new Set(issues.flatMap((issue) => issue.affectedItems ?? [issue.item])),
  ];

  return {
    status: issues.length > 0 ? "reviewRequired" : "valid",
    checks: {
      salaryOverlap,
      statutoryLeaveOverlap,
      otherPaymentsOverlap,
    },
    issues,
    affectedItems,
  };
}
