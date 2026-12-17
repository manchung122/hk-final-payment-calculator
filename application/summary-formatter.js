import {
  FALLBACK_LOCALE,
  isSupportedLocale,
  tForLocale,
} from "../i18n/index.js";
import {
  formatLocalizedAverageWagesReference,
  formatLocalizedIssuePrefix,
  formatLocalizedIssueText,
  formatLocalizedLengthOfService,
  resolveLineReason,
  resolvePaymentLineLabel,
} from "../i18n/messages.js";
import { MPF_SCOPE_NOTICE } from "./result-builder.js";

const hkdFormatter = new Intl.NumberFormat("en-HK", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const TERMINATION_REASON_KEYS = Object.freeze({
  resignation: "employment.reason.resignation",
  termination: "employment.reason.termination",
  "contract-expiry": "employment.reason.contractExpiry",
  "probation-termination": "employment.reason.probationTermination",
  other: "employment.reason.other",
});

const PROBATION_STATUS_KEYS = Object.freeze({
  yes: "employment.probation.yes",
  no: "employment.probation.no",
  unsure: "common.choice.unsure",
});

const LINE_STATUS_KEYS = Object.freeze({
  calculated: "status.calculated",
  notApplicable: "status.notApplicable",
  reviewRequired: "status.reviewRequired",
  error: "status.error",
});

const RESULT_STATUS_KEYS = Object.freeze({
  completed: "status.completed",
  reviewRequired: "status.reviewRequired",
  error: "status.error",
});

function formatHkd(amount) {
  if (typeof amount !== "number" || !Number.isFinite(amount)) {
    return "—";
  }
  return `HK$${hkdFormatter.format(amount)}`;
}

function formatSampleNotice(sampleData, locale) {
  if (sampleData?.active !== true) {
    return null;
  }
  if (sampleData.caseId) {
    const key = sampleData.modified
      ? "copySummary.sampleNoticeModified"
      : "copySummary.sampleNoticeCase";
    return tForLocale(locale, key, { caseId: sampleData.caseId });
  }
  if (typeof sampleData.notice === "string" && sampleData.notice.trim().length > 0) {
    return sampleData.notice;
  }
  return tForLocale(locale, "copySummary.sampleNoticeDefault");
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

function formatPaymentLineText(line, locale) {
  const label = resolvePaymentLineLabel(line, locale);
  const statusKey = LINE_STATUS_KEYS[line.status];
  const statusLabel = statusKey ? tForLocale(locale, statusKey) : line.status;
  if (line.status === "calculated") {
    return tForLocale(locale, "copySummary.line.calculated", {
      label,
      amount: formatHkd(line.amount),
      status: statusLabel,
    });
  }
  if (line.status === "notApplicable") {
    const reasonText = resolveLineReason(line, "", locale);
    if (reasonText) {
      return tForLocale(locale, "copySummary.line.notApplicableWithReason", {
        label,
        status: statusLabel,
        reason: reasonText,
      });
    }
    return tForLocale(locale, "copySummary.line.notApplicable", {
      label,
      status: statusLabel,
    });
  }
  return tForLocale(locale, "copySummary.line.unresolved", {
    label,
    status: statusLabel,
  });
}

// Pure plain-text formatter decoupled from DOM. Never recalculates any amounts.
// Defaults to en-HK when locale is omitted so callers and existing tests stay deterministic.
export function formatPaymentSummary(
  result,
  snapshot = {},
  {
    version = "v1.1.0 Portfolio Release",
    revisionTracker = null,
    currentRevision = null,
    sampleData = null,
    locale = FALLBACK_LOCALE,
  } = {},
) {
  const eligibility = isCopyEligible(result, { revisionTracker, currentRevision });
  if (!eligibility.eligible) {
    return { ok: false, reason: eligibility.reason, text: null, inputRevision: null };
  }

  const activeLocale = isSupportedLocale(locale) ? locale : FALLBACK_LOCALE;
  const emp = snapshot?.employment ?? {};
  const sal = snapshot?.salary ?? {};
  const resultStatusKey = RESULT_STATUS_KEYS[result.status];
  const statusLabel = resultStatusKey
    ? tForLocale(activeLocale, resultStatusKey)
    : result.status;
  const isSubtotal = result.total.type === "calculatedSubtotal";

  const sampleNotice = formatSampleNotice(sampleData, activeLocale);

  const terminationReasonText = emp.terminationReason
    ? (TERMINATION_REASON_KEYS[emp.terminationReason]
      ? tForLocale(activeLocale, TERMINATION_REASON_KEYS[emp.terminationReason])
      : emp.terminationReason)
    : "—";

  const probationStatusText = emp.probationStatus
    ? (PROBATION_STATUS_KEYS[emp.probationStatus]
      ? tForLocale(activeLocale, PROBATION_STATUS_KEYS[emp.probationStatus])
      : emp.probationStatus)
    : "—";

  const lines = [
    tForLocale(activeLocale, "copySummary.title", { version }),
    "============================================================",
    ...(sampleNotice ? ["", tForLocale(activeLocale, "copySummary.dataSource", { notice: sampleNotice })] : []),
    "",
    tForLocale(activeLocale, "copySummary.section.employment"),
    tForLocale(activeLocale, "copySummary.field.startDate", { value: emp.startDate ?? "—" }),
    tForLocale(activeLocale, "copySummary.field.terminationDate", { value: emp.terminationDate ?? "—" }),
    tForLocale(activeLocale, "copySummary.field.lengthOfService", {
      value: formatLocalizedLengthOfService(emp.startDate, emp.terminationDate, activeLocale),
    }),
    tForLocale(activeLocale, "copySummary.field.terminationReason", { value: terminationReasonText }),
    tForLocale(activeLocale, "copySummary.field.probationStatus", { value: probationStatusText }),
    tForLocale(activeLocale, "copySummary.field.monthlyBasicSalary", {
      value:
        typeof sal.monthlyBasicSalary === "number" && Number.isFinite(sal.monthlyBasicSalary)
          ? formatHkd(sal.monthlyBasicSalary)
          : "—",
    }),
    tForLocale(activeLocale, "copySummary.field.finalPayrollMonth", {
      value: sal.finalPayrollMonth ?? "—",
    }),
    "",
    tForLocale(activeLocale, "copySummary.section.calculation"),
    tForLocale(activeLocale, "copySummary.field.calculationStatus", { value: statusLabel }),
    isSubtotal
      ? tForLocale(activeLocale, "copySummary.total.subtotal", { amount: formatHkd(result.total.amount) })
      : tForLocale(activeLocale, "copySummary.total.gross", { amount: formatHkd(result.total.amount) }),
    isSubtotal
      ? tForLocale(activeLocale, "copySummary.note.subtotal")
      : tForLocale(activeLocale, "copySummary.note.gross"),
    "",
    tForLocale(activeLocale, "copySummary.section.breakdown"),
    ...result.payments.map((line) => formatPaymentLineText(line, activeLocale)),
  ];

  // Display-only roll-ups (explicitly marked so they are never added again)
  const rollupLines = [];
  if (result.groups?.annualLeave?.amount != null) {
    const tag = tForLocale(
      activeLocale,
      result.groups.annualLeave.isComplete
        ? "copySummary.rollup.complete"
        : "copySummary.rollup.partial",
    );
    rollupLines.push(
      tForLocale(activeLocale, "copySummary.rollup.line", {
        label: tForLocale(activeLocale, "copySummary.rollup.annualLeave"),
        tag,
        amount: formatHkd(result.groups.annualLeave.amount),
      }),
    );
  }
  const otherLines = result.payments.filter((line) => line.group === "otherPayments");
  const otherNotApplicable =
    otherLines.length === 1 && otherLines[0].status === "notApplicable";
  if (
    !otherNotApplicable &&
    result.groups?.otherPayments?.amount != null
  ) {
    const tag = tForLocale(
      activeLocale,
      result.groups.otherPayments.isComplete
        ? "copySummary.rollup.complete"
        : "copySummary.rollup.partial",
    );
    rollupLines.push(
      tForLocale(activeLocale, "copySummary.rollup.line", {
        label: tForLocale(activeLocale, "otherPayments.heading"),
        tag,
        amount: formatHkd(result.groups.otherPayments.amount),
      }),
    );
  }
  if (rollupLines.length > 0) {
    lines.push("", tForLocale(activeLocale, "copySummary.section.rollups"), ...rollupLines);
  }

  if (result.averageWagesReferences) {
    const refLines = [];
    if (result.averageWagesReferences.employerPilon) {
      refLines.push(
        tForLocale(activeLocale, "copySummary.avgWages.pilon", {
          text: formatLocalizedAverageWagesReference(
            result.averageWagesReferences.employerPilon,
            activeLocale,
          ),
        }),
      );
    }
    if (result.averageWagesReferences.statutoryLeave) {
      refLines.push(
        tForLocale(activeLocale, "copySummary.avgWages.statutoryLeave", {
          text: formatLocalizedAverageWagesReference(
            result.averageWagesReferences.statutoryLeave,
            activeLocale,
          ),
        }),
      );
    }
    if (refLines.length > 0) {
      lines.push("", tForLocale(activeLocale, "copySummary.section.averageWages"), ...refLines);
    }
  }

  lines.push("", tForLocale(activeLocale, "copySummary.section.warnings"));
  if (Array.isArray(result.issues) && result.issues.length > 0) {
    for (const issue of result.issues) {
      lines.push(
        `- ${formatLocalizedIssuePrefix(issue, activeLocale)}${formatLocalizedIssueText(issue, activeLocale)}`,
      );
    }
  } else {
    lines.push(tForLocale(activeLocale, "copySummary.warnings.none"));
  }

  const notices =
    Array.isArray(result.notices) && result.notices.some((n) => n.code === "W005")
      ? result.notices
      : [MPF_SCOPE_NOTICE, ...(result.notices ?? [])];

  lines.push("", tForLocale(activeLocale, "copySummary.section.notices"));
  if (sampleNotice) {
    lines.push(`- ${tForLocale(activeLocale, "copySummary.sampleTag")} ${sampleNotice}`);
  }
  for (const notice of notices) {
    lines.push(
      `- ${formatLocalizedIssuePrefix(notice, activeLocale)}${formatLocalizedIssueText(notice, activeLocale)}`,
    );
  }
  lines.push(
    tForLocale(activeLocale, "copySummary.deadlineReminder"),
    tForLocale(activeLocale, "copySummary.referenceDisclaimer"),
  );

  return {
    ok: true,
    reason: null,
    text: lines.join("\n"),
    inputRevision: result.inputRevision,
    locale: activeLocale,
  };
}
