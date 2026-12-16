import {
  formatAverageWagesReferenceText,
  formatInformationalLengthOfService,
} from "../modules/date-utils.js";
import { MPF_SCOPE_NOTICE } from "./result-builder.js";

const hkdFormatter = new Intl.NumberFormat("en-HK", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const TERMINATION_REASON_LABELS = Object.freeze({
  resignation: "Resignation",
  termination: "Termination by Employer",
  "contract-expiry": "Contract Expiry",
  "probation-termination": "Probation Termination",
  other: "Other / Special Circumstances",
});

const PROBATION_STATUS_LABELS = Object.freeze({
  yes: "Under Probation",
  no: "Not Under Probation",
  unsure: "Unsure",
});

const LINE_STATUS_LABELS = Object.freeze({
  calculated: "Calculated",
  notApplicable: "Not Applicable",
  reviewRequired: "Review Required",
  error: "Error",
});

const RESULT_STATUS_LABELS = Object.freeze({
  completed: "Completed",
  reviewRequired: "Review Required",
  error: "Error",
});

function formatHkd(amount) {
  if (typeof amount !== "number" || !Number.isFinite(amount)) {
    return "—";
  }
  return `HK$${hkdFormatter.format(amount)}`;
}

function formatIssueLabel(issue) {
  const scopeLabel =
    issue.severity === "error"
      ? "Error"
      : issue.scope === "deduction"
        ? "Deduction Review"
        : issue.scope === "paymentRelease"
          ? "Payment Release Review"
          : issue.scope === "informational"
            ? "Info"
            : "Entitlement Review";
  return issue.code ? `[${scopeLabel} · ${issue.code}]` : `[${scopeLabel}]`;
}

// Re-evaluates all copy eligibility rules directly against Result Object & revision.
export function isCopyEligible(
  result,
  { revisionTracker = null, currentRevision = null } = {},
) {
  if (!result || typeof result !== "object") {
    return { eligible: false, reason: "noResult" };
  }
  if (result.isStale) {
    return { eligible: false, reason: "staleResult" };
  }
  if (result.hasTechnicalError) {
    return { eligible: false, reason: "technicalError" };
  }
  if (revisionTracker && !revisionTracker.isResultCurrent(result)) {
    return { eligible: false, reason: "staleRevision" };
  }
  if (
    revisionTracker === null &&
    currentRevision !== null &&
    result.inputRevision !== currentRevision
  ) {
    return { eligible: false, reason: "staleRevision" };
  }
  if (result.status !== "completed" && result.status !== "reviewRequired") {
    return { eligible: false, reason: "ineligibleStatus" };
  }
  const totalType = result.total?.type;
  const totalAmount = result.total?.amount;
  if (totalType !== "grossFinalPayment" && totalType !== "calculatedSubtotal") {
    return { eligible: false, reason: "noCalculableTotal" };
  }
  if (typeof totalAmount !== "number" || !Number.isFinite(totalAmount) || totalAmount < 0) {
    return { eligible: false, reason: "invalidTotalAmount" };
  }

  return { eligible: true, reason: null };
}

function formatPaymentLineText(line) {
  const statusLabel = LINE_STATUS_LABELS[line.status] ?? line.status;
  if (line.status === "calculated") {
    return `- ${line.label}: ${formatHkd(line.amount)} [${statusLabel}]`;
  }
  if (line.status === "notApplicable") {
    return `- ${line.label}: Not Applicable${line.reason ? ` (${line.reason})` : ""}`;
  }
  return `- ${line.label}: — [${statusLabel}]`;
}

// Pure plain-text formatter decoupled from DOM. Never recalculates any amounts.
export function formatPaymentSummary(
  result,
  snapshot = {},
  {
    version = "v1.0.0 Portfolio Release",
    revisionTracker = null,
    currentRevision = null,
    sampleData = null,
  } = {},
) {
  const eligibility = isCopyEligible(result, { revisionTracker, currentRevision });
  if (!eligibility.eligible) {
    return { ok: false, reason: eligibility.reason, text: null, inputRevision: null };
  }

  const emp = snapshot?.employment ?? {};
  const sal = snapshot?.salary ?? {};
  const statusLabel = RESULT_STATUS_LABELS[result.status] ?? result.status;
  const isSubtotal = result.total.type === "calculatedSubtotal";

  const sampleNotice =
    sampleData?.active === true
      ? (sampleData.notice ||
        "Synthetic Sample Data — fictional employee data for demonstration and testing only; not a real payroll case.")
      : null;

  const lines = [
    `FinalPay HK — Final Payment Summary (${version})`,
    "============================================================",
    ...(sampleNotice ? ["", `Data Source: ${sampleNotice}`] : []),
    "",
    "Employment Summary",
    `- Employment Start Date: ${emp.startDate ?? "—"}`,
    `- Termination Date: ${emp.terminationDate ?? "—"}`,
    `- Length of Service: ${formatInformationalLengthOfService(emp.startDate, emp.terminationDate)}`,
    `- Termination Reason: ${emp.terminationReason ? (TERMINATION_REASON_LABELS[emp.terminationReason] ?? emp.terminationReason) : "—"}`,
    `- Probation Status: ${emp.probationStatus ? (PROBATION_STATUS_LABELS[emp.probationStatus] ?? emp.probationStatus) : "—"}`,
    `- Monthly Basic Salary: ${typeof sal.monthlyBasicSalary === "number" && Number.isFinite(sal.monthlyBasicSalary) ? formatHkd(sal.monthlyBasicSalary) : "—"}`,
    `- Final Payroll Month: ${sal.finalPayrollMonth ?? "—"}`,
    "",
    "Calculation Summary",
    `- Calculation Status: ${statusLabel}`,
    isSubtotal
      ? `- Calculated Subtotal: ${formatHkd(result.total.amount)} (incomplete — unresolved entitlements remain)`
      : `- Gross Final Payment: ${formatHkd(result.total.amount)} (before applicable deductions)`,
    isSubtotal
      ? "- Note: Entitlements are not fully confirmed. This Calculated Subtotal includes independently verified items only and is not a complete Gross Final Payment or Net Payment."
      : "- Note: Gross Final Payment is before applicable deductions. It is not Net Payment and does not constitute payment release approval.",
    "",
    "Payment Breakdown (leaf items contributing to total)",
    ...result.payments.map(formatPaymentLineText),
  ];

  // Display-only roll-ups (explicitly marked so they are never added again)
  const rollupLines = [];
  if (result.groups?.annualLeave?.amount != null) {
    const tag = result.groups.annualLeave.isComplete ? "Display roll-up" : "Partial display roll-up";
    rollupLines.push(
      `- Annual Leave (${tag}, not added again to total): ${formatHkd(result.groups.annualLeave.amount)}`,
    );
  }
  const otherLines = result.payments.filter((line) => line.group === "otherPayments");
  const otherNotApplicable =
    otherLines.length === 1 && otherLines[0].status === "notApplicable";
  if (
    !otherNotApplicable &&
    result.groups?.otherPayments?.amount != null
  ) {
    const tag = result.groups.otherPayments.isComplete ? "Display roll-up" : "Partial display roll-up";
    rollupLines.push(
      `- Other Payments (${tag}, not added again to total): ${formatHkd(result.groups.otherPayments.amount)}`,
    );
  }
  if (rollupLines.length > 0) {
    lines.push("", "Group Display Roll-ups (for reference only — already included in leaf items above)", ...rollupLines);
  }

  if (result.averageWagesReferences) {
    const refLines = [];
    if (result.averageWagesReferences.employerPilon) {
      refLines.push(
        `- Employer PILON: ${formatAverageWagesReferenceText(result.averageWagesReferences.employerPilon)}`,
      );
    }
    if (result.averageWagesReferences.statutoryLeave) {
      refLines.push(
        `- Statutory Annual Leave: ${formatAverageWagesReferenceText(result.averageWagesReferences.statutoryLeave)}`,
      );
    }
    if (refLines.length > 0) {
      lines.push("", "Average Wages Reference Guidance (Informational Only)", ...refLines);
    }
  }

  lines.push("", "Review Issues & Warnings");
  if (Array.isArray(result.issues) && result.issues.length > 0) {
    for (const issue of result.issues) {
      lines.push(`- ${formatIssueLabel(issue)} ${issue.message}`);
    }
  } else {
    lines.push("- None");
  }

  const notices =
    Array.isArray(result.notices) && result.notices.some((n) => n.code === "W005")
      ? result.notices
      : [MPF_SCOPE_NOTICE, ...(result.notices ?? [])];

  lines.push("", "Notices & Disclaimers");
  if (sampleNotice) {
    lines.push(`- [Sample Data] ${sampleNotice}`);
  }
  for (const notice of notices) {
    lines.push(`- ${formatIssueLabel(notice)} ${notice.message}`);
  }
  lines.push(
    "- Payment Deadline Reminder: Verify applicable statutory termination-payment deadlines (commonly 7 days with statutory exceptions) independently.",
    "- Reference Only Disclaimer: Educational and demonstration prototype only. Not legal advice, net pay, or payroll processing approval. Verify all statutory entitlements, contract terms, MPF, deductions and tax clearance obligations independently.",
  );

  return {
    ok: true,
    reason: null,
    text: lines.join("\n"),
    inputRevision: result.inputRevision,
  };
}
