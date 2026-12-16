import { validateAnnualLeave } from "./annual-leave-validation.js";
import { validateCrossModuleOverlaps } from "./cross-module-validation.js";
import { getCalendarDays, validateEmploymentAndSalary } from "./input-validation.js";
import { validateNotice } from "./notice-validation.js";
import { validateOtherPayments } from "./other-payments-validation.js";
import { validateReviewChecklist } from "./review-validation.js";

// Canonical item IDs aligned with VALIDATION_CONTRACT.md for the future Result Builder.
export const CANONICAL_ITEM_MAP = Object.freeze({
  employment: "employment",
  outstandingSalary: "priorWages",
  priorWages: "priorWages",
  proratedSalary: "finalSalary",
  finalSalary: "finalSalary",
  employerPilon: "employerPilon",
  statutoryLeave: "statutoryLeave",
  contractualLeave: "contractualLeave",
  otherPayments: "otherPayments",
  reviewChecklist: "reviewChecklist",
});

function normalizeIssue(issue) {
  const itemId = CANONICAL_ITEM_MAP[issue.item] ?? issue.item ?? null;
  const scope =
    issue.scope ?? (issue.severity === "review" ? "entitlement" : null);
  return {
    ...issue,
    itemId,
    ...(scope ? { scope } : {}),
  };
}

function isStatutoryStatusReview(issue) {
  return (
    issue.severity === "review" &&
    issue.code === "W012" &&
    (issue.field === "probation-status" || issue.field === "continuous-contract")
  );
}

function summarizeStatus(issues, { notApplicable = false } = {}) {
  if (issues.some((issue) => issue.severity === "error")) {
    return "error";
  }
  if (issues.some((issue) => issue.severity === "review" && issue.scope !== "deduction")) {
    return "reviewRequired";
  }
  return notApplicable ? "notApplicable" : "valid";
}

function buildPriorWagesLine(salary, blockingEmploymentIssues, priorWagesIssues, overlapCheck) {
  const overlapIssues = overlapCheck.status === "reviewRequired" ? overlapCheck.issues : [];
  const lineIssues = [...priorWagesIssues, ...overlapIssues];
  const blockingIssues = [...blockingEmploymentIssues, ...lineIssues];
  const status = summarizeStatus(blockingIssues);
  const calculationEligible = status === "valid";

  return {
    itemId: "priorWages",
    status,
    calculationEligible,
    issues: lineIssues,
    calculationInput: calculationEligible
      ? { previousOutstandingWages: salary.previousOutstandingWages }
      : null,
  };
}

function buildFinalSalaryLine(salary, blockingEmploymentIssues, finalSalaryIssues, overlapCheck) {
  const overlapIssues = overlapCheck.status === "reviewRequired" ? overlapCheck.issues : [];
  const lineIssues = [...finalSalaryIssues, ...overlapIssues];
  const blockingIssues = [...blockingEmploymentIssues, ...lineIssues];
  const status = summarizeStatus(blockingIssues);
  const calculationEligible = status === "valid";

  let effectiveDivisor = salary.prorationDivisor;
  if (
    salary.payrollPeriod === "partial" &&
    salary.prorationMethod === "calendar" &&
    effectiveDivisor == null
  ) {
    effectiveDivisor = getCalendarDays(salary.finalPayrollMonth);
  }

  return {
    itemId: "finalSalary",
    status,
    calculationEligible,
    issues: lineIssues,
    calculationInput: calculationEligible
      ? {
          monthlyBasicSalary: salary.monthlyBasicSalary,
          isFullMonth: salary.payrollPeriod === "full",
          prorationDivisor: effectiveDivisor,
          payableDays: salary.payableDays,
          salaryAlreadyPaid: salary.salaryAlreadyPaid,
        }
      : null,
  };
}

function combineLineWithOverlap(itemId, lineResult, overlapIssues) {
  const issues = [...lineResult.issues.map(normalizeIssue), ...overlapIssues];
  const status = summarizeStatus(issues, {
    notApplicable: lineResult.status === "notApplicable",
  });
  const calculationEligible = status === "valid" && lineResult.calculationInput !== null;

  return {
    itemId,
    status,
    calculationEligible,
    issues,
    calculationInput: calculationEligible ? lineResult.calculationInput : null,
  };
}

// Coordinates all validators on one snapshot without computing payment totals.
export function validateWorkspace(data, options = {}) {
  const employmentSalaryRaw = validateEmploymentAndSalary(data, options).map(normalizeIssue);
  const noticeResult = validateNotice(data, options);
  const annualLeaveResult = validateAnnualLeave(data, options);
  const otherPaymentsResult = validateOtherPayments(data, options);
  const reviewResult = validateReviewChecklist(data, {
    mode: options.mode,
    noticeResult,
  });
  const overlapResult = validateCrossModuleOverlaps(data, options);

  const overlapIssues = overlapResult.issues.map(normalizeIssue);
  const salaryOverlapIssues = overlapIssues.filter(
    (issue) => issue.field === "salary-overlap-verified",
  );
  const leaveOverlapIssues = overlapIssues.filter(
    (issue) => issue.field === "leave-overlap-verified",
  );
  const otherOverlapIssues = overlapIssues.filter(
    (issue) => issue.field === "other-payments-overlap-verified",
  );

  const employmentIssues = employmentSalaryRaw.filter(
    (issue) => issue.itemId === "employment",
  );
  const priorWagesIssues = employmentSalaryRaw.filter(
    (issue) => issue.itemId === "priorWages",
  );
  const finalSalaryIssues = employmentSalaryRaw.filter(
    (issue) => issue.itemId === "finalSalary",
  );

  // Stage 6.2.7: When only probation or continuous-contract status is unsure (W012),
  // independently verified F001 and F002 remain eligible for Calculated Subtotal
  // while W012 stays active and blocks Completed status, F003 and F004.
  const salaryBlockingEmploymentIssues = employmentIssues.filter(
    (issue) => !isStatutoryStatusReview(issue),
  );

  const priorWages = buildPriorWagesLine(
    data.salary,
    salaryBlockingEmploymentIssues,
    priorWagesIssues,
    { status: overlapResult.checks.salaryOverlap.status, issues: salaryOverlapIssues },
  );
  const finalSalary = buildFinalSalaryLine(
    data.salary,
    salaryBlockingEmploymentIssues,
    finalSalaryIssues,
    { status: overlapResult.checks.salaryOverlap.status, issues: salaryOverlapIssues },
  );

  const employerPilon = combineLineWithOverlap("employerPilon", noticeResult, []);
  const statutoryLeave = combineLineWithOverlap(
    "statutoryLeave",
    annualLeaveResult.statutoryLeave,
    leaveOverlapIssues,
  );
  const contractualLeave = combineLineWithOverlap(
    "contractualLeave",
    annualLeaveResult.contractualLeave,
    [],
  );

  const otherPaymentsIssues = [
    ...otherPaymentsResult.issues.map(normalizeIssue),
    ...otherOverlapIssues,
  ];
  const hasUnverifiedOtherOverlap = otherOverlapIssues.length > 0;
  const otherPaymentRows = otherPaymentsResult.rows.map((row) => {
    const rowIssues = row.issues.map(normalizeIssue);
    const heldByOverlap = hasUnverifiedOtherOverlap && row.status !== "error";
    const status = heldByOverlap ? "reviewRequired" : row.status;
    const calculationEligible = status === "valid" && row.calculationInput !== null;

    return {
      rowIndex: row.rowIndex,
      status,
      calculationEligible,
      issues: heldByOverlap ? [...rowIssues, ...otherOverlapIssues] : rowIssues,
      calculationInput: calculationEligible ? row.calculationInput : null,
    };
  });

  const otherPaymentsStatus = summarizeStatus(otherPaymentsIssues, {
    notApplicable: otherPaymentsResult.status === "notApplicable",
  });
  const otherPayments = {
    itemId: "otherPayments",
    status: otherPaymentsStatus,
    calculationEligible: otherPaymentRows.some((row) => row.calculationEligible),
    completenessVerified: otherPaymentsResult.completenessVerified,
    duplicateGroups: otherPaymentsResult.duplicateGroups,
    rows: otherPaymentRows,
    issues: otherPaymentsIssues,
  };

  const salarySectionIssues = [
    ...priorWagesIssues,
    ...finalSalaryIssues,
    ...salaryOverlapIssues,
  ];
  const annualLeaveSectionIssues = [
    ...statutoryLeave.issues,
    ...contractualLeave.issues,
  ];
  const reviewSectionIssues = reviewResult.issues.map(normalizeIssue);

  const sections = {
    employment: {
      confirmed: employmentIssues.length === 0,
      status: summarizeStatus(employmentIssues),
      issues: employmentIssues,
    },
    salary: {
      confirmed: salarySectionIssues.length === 0,
      status: summarizeStatus(salarySectionIssues),
      issues: salarySectionIssues,
    },
    notice: {
      confirmed: employerPilon.issues.length === 0,
      status: employerPilon.status,
      issues: employerPilon.issues,
    },
    annualLeave: {
      confirmed:
        statutoryLeave.status === "valid" && contractualLeave.status === "valid",
      status: summarizeStatus(annualLeaveSectionIssues),
      issues: annualLeaveSectionIssues,
    },
    otherPayments: {
      confirmed: ["valid", "notApplicable"].includes(otherPayments.status),
      status: otherPayments.status,
      issues: otherPayments.issues,
    },
    review: {
      confirmed: reviewResult.status === "valid",
      status: reviewResult.status,
      issues: reviewSectionIssues,
      employeePilonIssue: reviewResult.employeePilonIssue
        ? normalizeIssue(reviewResult.employeePilonIssue)
        : null,
    },
  };

  // Deduplicated issue list: W006 is owned once by employerPilon (never duplicated).
  const issues = [
    ...employmentIssues,
    ...priorWagesIssues,
    ...finalSalaryIssues,
    ...employerPilon.issues,
    ...annualLeaveResult.statutoryLeave.issues.map(normalizeIssue),
    ...annualLeaveResult.contractualLeave.issues.map(normalizeIssue),
    ...otherPaymentsResult.issues.map(normalizeIssue),
    ...reviewSectionIssues,
    ...overlapIssues,
  ];

  return {
    payments: {
      priorWages,
      finalSalary,
      employerPilon,
      statutoryLeave,
      contractualLeave,
      otherPayments,
    },
    sections,
    overlaps: overlapResult,
    issues,
    details: {
      notice: noticeResult,
      annualLeave: annualLeaveResult,
      otherPayments: otherPaymentsResult,
      review: reviewResult,
    },
  };
}
