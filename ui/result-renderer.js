import { MPF_SCOPE_NOTICE } from "../application/result-builder.js";
import { t } from "../i18n/index.js";
import {
  formatLocalizedAverageWagesReference,
  formatLocalizedIssuePrefix,
  formatLocalizedIssueText,
  formatLocalizedLengthOfService,
  resolveCalculationSteps,
  resolveFormulaDescription,
  resolveLineReason,
  resolveLocalizedMessage,
  resolvePaymentLineLabel,
} from "../i18n/messages.js";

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

const PRORATION_METHOD_KEYS = Object.freeze({
  calendar: "salary.method.calendar",
  "fixed-30": "salary.method.fixed30",
  working: "salary.method.working",
  custom: "salary.method.custom",
});

const NOTICE_UNIT_KEYS = Object.freeze({
  months: "notice.unit.months",
  days: "notice.unit.days",
  weeks: "notice.unit.weeks",
});

const LINE_STATUS_KEYS = Object.freeze({
  calculated: "status.calculated",
  notApplicable: "status.notApplicable",
  reviewRequired: "status.reviewRequired",
  error: "status.error",
});

const ERROR_SUMMARY_ID = "error-summary";
const ERROR_SUMMARY_LIST_ID = "error-summary-list";

// Fields currently carrying error-summary aria associations, so they can be
// cleanly cleared on invalidation, reset or successful recalculation.
let errorSummaryFields = new Set();

/**
 * Return the blocking (error-severity) issues of a calculation result,
 * excluding review-scope W011 and W012 which are never blocking errors.
 * Exported for unit testing of the error summary gating.
 * @param {object} result
 * @returns {Array<object>}
 */
export function getBlockingIssues(result) {
  return (result?.issues ?? []).filter(
    (issue) =>
      issue.severity === "error" && issue.code !== "W011" && issue.code !== "W012",
  );
}

function clearFieldErrorAssociations() {
  for (const fieldId of errorSummaryFields) {
    const fieldEl = document.getElementById(fieldId);
    if (!fieldEl) {
      continue;
    }
    fieldEl.removeAttribute("aria-invalid");
    const describedBy = (
      fieldEl.getAttribute("aria-describedby") || ""
    )
      .split(/\s+/)
      .filter(
        (id) => id !== ERROR_SUMMARY_ID && !id.startsWith("error-item-"),
      );
    if (describedBy.length === 0) {
      fieldEl.removeAttribute("aria-describedby");
    } else {
      fieldEl.setAttribute("aria-describedby", describedBy.join(" "));
    }
  }
  errorSummaryFields = new Set();
}

/**
 * Render (or clear) the compact localized blocking error summary near the
 * Calculate button. Reuses existing issue objects and localization resolvers,
 * preserving codes, severity and legal wording. W011 and W012 are review
 * scope and are never classified as blocking errors.
 * @param {object} result
 * @param {{ focus?: boolean }} [options]
 */
export function renderErrorSummary(result, { focus = false } = {}) {
  const summaryEl = getEl(document, ERROR_SUMMARY_ID);
  const listEl = getEl(document, ERROR_SUMMARY_LIST_ID);
  if (!summaryEl || !listEl) {
    return;
  }

  const blockingIssues = getBlockingIssues(result);

  clearFieldErrorAssociations();

  if (blockingIssues.length === 0) {
    summaryEl.hidden = true;
    listEl.replaceChildren();
    return;
  }

  summaryEl.hidden = false;
  const items = [];
  // fieldId -> Set of error-item IDs that describe this field, so multiple
  // blocking issues on the same field each get a unique ID and the field
  // references all of them.
  const fieldErrorItems = new Map();

  blockingIssues.forEach((issue, index) => {
    const text = `${formatLocalizedIssuePrefix(issue)}${formatLocalizedIssueText(issue)}`;
    const li = createTextElement(document, "li", text);
    let itemId = null;
    if (issue.field) {
      // Q892-03: unique ID per issue occurrence to avoid duplicate DOM IDs
      // when multiple blocking issues refer to the same field.
      itemId = `error-item-${issue.field}-${index}`;
      li.id = itemId;
      li.setAttribute("data-error-field", issue.field);
      if (!fieldErrorItems.has(issue.field)) {
        fieldErrorItems.set(issue.field, new Set());
      }
      fieldErrorItems.get(issue.field).add(itemId);
    }
    items.push(li);
  });
  listEl.replaceChildren(...items);

  // Associate each affected field with its relevant error message(s), using
  // aria-describedby while preserving pre-existing help-text tokens.
  for (const [fieldId, itemIds] of fieldErrorItems) {
    const fieldEl = document.getElementById(fieldId);
    if (!fieldEl) {
      continue;
    }
    fieldEl.setAttribute("aria-invalid", "true");
    errorSummaryFields.add(fieldId);
    const describedBy = (
      fieldEl.getAttribute("aria-describedby") || ""
    )
      .split(/\s+/)
      .filter(Boolean);
    if (!describedBy.includes(ERROR_SUMMARY_ID)) {
      describedBy.push(ERROR_SUMMARY_ID);
    }
    for (const itemId of itemIds) {
      if (!describedBy.includes(itemId)) {
        describedBy.push(itemId);
      }
    }
    fieldEl.setAttribute("aria-describedby", describedBy.join(" "));
  }

  if (focus) {
    summaryEl.focus();
  }
}

export function clearErrorSummary() {
  const summaryEl = getEl(document, ERROR_SUMMARY_ID);
  const listEl = getEl(document, ERROR_SUMMARY_LIST_ID);
  if (summaryEl) {
    summaryEl.hidden = true;
  }
  if (listEl) {
    listEl.replaceChildren();
  }
  clearFieldErrorAssociations();
}

const RESULT_STATUS_KEYS = Object.freeze({
  completed: "status.completed",
  reviewRequired: "status.reviewRequired",
  error: "status.error",
});

const STATUS_CLASS_MAP = Object.freeze({
  completed: "status-completed",
  calculated: "status-completed",
  reviewRequired: "status-review",
  error: "status-error",
  notApplicable: "status-neutral",
});

const INPUT_LABEL_KEYS = Object.freeze({
  previousOutstandingWages: "inputLabel.previousOutstandingWages",
  monthlyBasicSalary: "inputLabel.monthlyBasicSalary",
  isFullMonth: "inputLabel.isFullMonth",
  prorationMethod: "inputLabel.prorationMethod",
  prorationBasis: "inputLabel.prorationBasis",
  payableDays: "inputLabel.payableDays",
  prorationDivisor: "inputLabel.prorationDivisor",
  salaryAlreadyPaid: "inputLabel.salaryAlreadyPaid",
  noticePeriodUnit: "inputLabel.noticePeriodUnit",
  outstandingNoticePeriod: "inputLabel.outstandingNoticePeriod",
  averageWages: "inputLabel.averageWages",
  accruedStatutoryDays: "inputLabel.accruedStatutoryDays",
  proRataStatutoryDays: "inputLabel.proRataStatutoryDays",
  statutoryDailyRate: "inputLabel.statutoryDailyRate",
  contractualLeaveDays: "inputLabel.contractualLeaveDays",
  contractualDailyRate: "inputLabel.contractualDailyRate",
  name: "inputLabel.name",
  amount: "inputLabel.amount",
});

const CURRENCY_INPUT_KEYS = new Set([
  "previousOutstandingWages",
  "monthlyBasicSalary",
  "salaryAlreadyPaid",
  "amount",
]);

export function formatHkd(amount) {
  if (typeof amount !== "number" || !Number.isFinite(amount)) {
    return "—";
  }
  return `HK$${hkdFormatter.format(amount)}`;
}

function getLocalizedLineStatus(status) {
  const key = LINE_STATUS_KEYS[status];
  return key ? resolveLocalizedMessage({ messageKey: key }, status) : status;
}

function getLocalizedResultStatus(status) {
  const key = RESULT_STATUS_KEYS[status];
  return key ? resolveLocalizedMessage({ messageKey: key }, status) : status;
}

function getLocalizedTotalLabel(total) {
  if (!total) {
    return "";
  }
  const key =
    total.labelKey ??
    (total.type === "grossFinalPayment"
      ? "summary.grossFinalPayment"
      : total.type === "calculatedSubtotal"
        ? "summary.calculatedSubtotal"
        : null);
  return resolveLocalizedMessage(
    { messageKey: key, message: total.label },
    total.label ?? "",
  );
}

function getLocalizedInputLabel(key) {
  const labelKey = INPUT_LABEL_KEYS[key];
  return labelKey ? resolveLocalizedMessage({ messageKey: labelKey }, key) : key;
}

function formatInputValue(key, value) {
  if (value === null || value === undefined) {
    return t("detail.notRequiredBlank");
  }
  if (typeof value === "boolean") {
    return value ? t("common.choice.yes") : t("common.choice.no");
  }
  if (key === "prorationMethod" && typeof value === "string" && PRORATION_METHOD_KEYS[value]) {
    return t(PRORATION_METHOD_KEYS[value]);
  }
  if (key === "noticePeriodUnit" && typeof value === "string" && NOTICE_UNIT_KEYS[value]) {
    return t(NOTICE_UNIT_KEYS[value]);
  }
  if (CURRENCY_INPUT_KEYS.has(key) && typeof value === "number") {
    return formatHkd(value);
  }
  if (key === "averageWages" || key === "statutoryDailyRate" || key === "contractualDailyRate") {
    return typeof value === "number" ? `HK$${value}` : String(value);
  }
  // Preserve user-entered Custom Basis and Other Payments descriptions verbatim.
  return String(value);
}

function getEl(root, id) {
  return root.getElementById(id);
}

function setStatusClass(element, status) {
  element.classList.remove("status-completed", "status-review", "status-error", "status-neutral");
  const cls = STATUS_CLASS_MAP[status];
  if (cls) {
    element.classList.add(cls);
  }
}

function createTextElement(doc, tag, text, className = "") {
  const el = doc.createElement(tag);
  if (className) {
    el.className = className;
  }
  el.textContent = text;
  return el;
}

function createWorksheetCell(doc, text, labelKey, className = "") {
  const cell = createTextElement(doc, "td", text, className);
  cell.dataset.label = t(labelKey);
  return cell;
}

function formatLineSummaryValue(line) {
  if (!line) {
    return "—";
  }
  if (line.status === "calculated") {
    return formatHkd(line.amount);
  }
  if (line.status === "notApplicable") {
    return t("status.notApplicable");
  }
  if (line.status === "error") {
    return t("result.lineValue.error");
  }
  return t("result.lineValue.reviewRequired");
}

function formatLineAmountCell(line) {
  if (line.status === "calculated") {
    return formatHkd(line.amount);
  }
  if (line.status === "notApplicable") {
    return t("status.notApplicable");
  }
  return "—";
}

function buildLineDetailBlock(doc, line) {
  const block = doc.createElement("div");
  block.className = "detail-item-block";

  const label = resolvePaymentLineLabel(line);
  const statusLabel = getLocalizedLineStatus(line.status);
  const header = createTextElement(
    doc,
    "p",
    t("detail.lineHeading", {
      label,
      status: statusLabel,
      amount: formatLineAmountCell(line),
    }),
    `detail-item-heading ${STATUS_CLASS_MAP[line.status] ?? ""}`.trim(),
  );
  block.appendChild(header);

  if (line.status === "calculated" && line.calculation) {
    const formulaText = resolveFormulaDescription(line.calculation);
    block.appendChild(
      createTextElement(doc, "p", t("detail.formulaPrefix", { formula: formulaText })),
    );

    const inputEntries = Object.entries(line.calculation.inputs ?? {});
    if (inputEntries.length > 0) {
      const inputsText = inputEntries
        .map(([key, val]) => `${getLocalizedInputLabel(key)}: ${formatInputValue(key, val)}`)
        .join("; ");
      block.appendChild(
        createTextElement(doc, "p", t("detail.inputsPrefix", { inputs: inputsText })),
      );
    }

    const steps = resolveCalculationSteps(line.calculation);
    if (steps.length > 0) {
      block.appendChild(
        createTextElement(doc, "p", t("detail.stepsPrefix", { steps: steps.join(" → ") })),
      );
    }
  } else if (line.status === "notApplicable") {
    const reasonText = resolveLineReason(line, t("detail.confirmedNotApplicable"));
    block.appendChild(
      createTextElement(doc, "p", t("detail.reasonPrefix", { reason: reasonText })),
    );
  } else if (line.reasonKey || line.reason) {
    const noteText = resolveLineReason(line);
    block.appendChild(createTextElement(doc, "p", t("detail.notePrefix", { note: noteText })));
  }

  if (line.averageWagesReference) {
    block.appendChild(
      createTextElement(
        doc,
        "p",
        formatLocalizedAverageWagesReference(line.averageWagesReference),
        "detail-reference-note",
      ),
    );
  }

  if (Array.isArray(line.issues) && line.issues.length > 0) {
    const list = doc.createElement("ul");
    list.className = "detail-issues-list";
    for (const issue of line.issues) {
      const codePrefix = issue.code ? `[${issue.code}] ` : "";
      list.appendChild(createTextElement(doc, "li", `${codePrefix}${formatLocalizedIssueText(issue)}`));
    }
    block.appendChild(list);
  }

  return block;
}

function buildWorksheetCalculationCell(doc, line) {
  const cell = doc.createElement("td");
  cell.dataset.label = t("worksheet.colFormula");

  if (line.status === "calculated" && line.calculation) {
    const formulaText = resolveFormulaDescription(line.calculation);
    cell.appendChild(createTextElement(doc, "div", formulaText, "worksheet-formula"));

    const inputEntries = Object.entries(line.calculation.inputs ?? {});
    if (inputEntries.length > 0) {
      const inputsText = inputEntries
        .map(([key, val]) => `${getLocalizedInputLabel(key)}: ${formatInputValue(key, val)}`)
        .join("; ");
      cell.appendChild(
        createTextElement(doc, "div", t("detail.inputsPrefix", { inputs: inputsText }), "worksheet-meta"),
      );
    }

    const steps = resolveCalculationSteps(line.calculation);
    if (steps.length > 0) {
      cell.appendChild(
        createTextElement(
          doc,
          "div",
          t("detail.stepsPrefix", { steps: steps.join(" → ") }),
          "worksheet-meta",
        ),
      );
    }
  } else if (line.status === "notApplicable") {
    const reasonText = resolveLineReason(line, t("detail.confirmedNotApplicable"));
    cell.appendChild(createTextElement(doc, "div", reasonText, "worksheet-meta"));
  } else {
    if (line.reasonKey || line.reason) {
      cell.appendChild(createTextElement(doc, "div", resolveLineReason(line), "worksheet-meta"));
    }
    if (Array.isArray(line.issues) && line.issues.length > 0) {
      for (const issue of line.issues) {
        const prefix = issue.code ? `[${issue.code}] ` : "";
        cell.appendChild(
          createTextElement(doc, "div", `${prefix}${formatLocalizedIssueText(issue)}`, "worksheet-meta"),
        );
      }
    } else if (!line.reasonKey && !line.reason) {
      cell.appendChild(
        createTextElement(doc, "div", t("detail.pendingReviewOrCorrection"), "worksheet-meta"),
      );
    }
  }

  if (line.averageWagesReference) {
    cell.appendChild(
      createTextElement(
        doc,
        "div",
        formatLocalizedAverageWagesReference(line.averageWagesReference),
        "worksheet-meta",
      ),
    );
  }

  return cell;
}

function formatIssuePrefix(issue) {
  return formatLocalizedIssuePrefix(issue);
}

function renderEmploymentSummary(root, snapshot) {
  const emp = snapshot?.employment ?? {};
  const sal = snapshot?.salary ?? {};

  const startEl = getEl(root, "summary-start-date");
  const endEl = getEl(root, "summary-termination-date");
  const losEl = getEl(root, "summary-length-of-service");
  const reasonEl = getEl(root, "summary-termination-reason");
  const probEl = getEl(root, "summary-probation-status");
  const salaryEl = getEl(root, "summary-monthly-salary");
  const monthEl = getEl(root, "summary-payroll-month");

  if (startEl) startEl.textContent = emp.startDate ?? "—";
  if (endEl) endEl.textContent = emp.terminationDate ?? "—";
  if (losEl) losEl.textContent = formatLocalizedLengthOfService(emp.startDate, emp.terminationDate);
  if (reasonEl) {
    const reasonKey = TERMINATION_REASON_KEYS[emp.terminationReason];
    reasonEl.textContent = emp.terminationReason
      ? reasonKey
        ? t(reasonKey)
        : emp.terminationReason
      : "—";
  }
  if (probEl) {
    const probKey = PROBATION_STATUS_KEYS[emp.probationStatus];
    probEl.textContent = emp.probationStatus
      ? probKey
        ? t(probKey)
        : emp.probationStatus
      : "—";
  }
  if (salaryEl) {
    salaryEl.textContent =
      typeof sal.monthlyBasicSalary === "number" && Number.isFinite(sal.monthlyBasicSalary)
        ? formatHkd(sal.monthlyBasicSalary)
        : "—";
  }
  if (monthEl) monthEl.textContent = sal.finalPayrollMonth ?? "—";
}

function clearEmploymentSummary(root) {
  for (const id of [
    "summary-start-date",
    "summary-termination-date",
    "summary-length-of-service",
    "summary-termination-reason",
    "summary-probation-status",
    "summary-monthly-salary",
    "summary-payroll-month",
  ]) {
    const el = getEl(root, id);
    if (el) el.textContent = "—";
  }
}

const INITIAL_WORKSHEET_ITEM_KEYS = Object.freeze([
  "details.priorWages",
  "details.finalSalary",
  "details.employerPilon",
  "summary.statutoryLeave",
  "summary.contractualLeave",
  "otherPayments.heading",
]);

export function renderInitialResultState({ root = document } = {}) {
  const doc = root.ownerDocument ?? root;

  const totalTypeEl = getEl(root, "total-type");
  totalTypeEl.textContent = t("status.notCalculated");
  totalTypeEl.classList.remove("status-completed", "status-review", "status-error", "status-neutral");
  getEl(root, "gross-total").textContent = "—";
  const statusEl = getEl(root, "calculation-status");
  statusEl.textContent = t("status.awaitingCalculation");
  statusEl.classList.remove("status-completed", "status-review", "status-error", "status-neutral");

  const pendingText = t("status.pending");
  for (const id of [
    "result-outstanding-salary",
    "result-prorated-salary",
    "result-pilon",
    "result-statutory-leave",
    "result-contractual-leave",
    "result-annual-leave",
    "result-other-payments",
  ]) {
    const el = getEl(root, id);
    if (el) el.textContent = pendingText;
  }

  for (const id of [
    "detail-outstanding-salary",
    "detail-prorated-salary",
    "detail-pilon",
    "detail-statutory-leave",
    "detail-contractual-leave",
    "detail-annual-leave",
    "detail-other-payments",
  ]) {
    const el = getEl(root, id);
    if (el) {
      el.replaceChildren(createTextElement(doc, "p", pendingText));
    }
  }

  clearEmploymentSummary(root);

  const awaitingLower = t("worksheet.awaitingCalculationLower");
  const worksheetRows = INITIAL_WORKSHEET_ITEM_KEYS.map((labelKey) => {
    const tr = doc.createElement("tr");
    tr.append(
      createWorksheetCell(doc, t(labelKey), "worksheet.colItem"),
      createWorksheetCell(doc, pendingText, "worksheet.colStatus"),
      createWorksheetCell(doc, awaitingLower, "worksheet.colFormula"),
      createWorksheetCell(doc, "—", "worksheet.colAmount"),
    );
    return tr;
  });
  getEl(root, "worksheet-items").replaceChildren(...worksheetRows);

  getEl(root, "worksheet-total-label").textContent = t("worksheet.total");
  getEl(root, "worksheet-total").textContent = "—";

  const worksheetStatusEl = getEl(root, "worksheet-status");
  if (worksheetStatusEl) {
    worksheetStatusEl.textContent = t("status.awaitingCalculation");
    worksheetStatusEl.classList.remove(
      "status-completed",
      "status-review",
      "status-error",
      "status-neutral",
    );
  }

  getEl(root, "review-warnings").replaceChildren(
    createTextElement(doc, "li", t("warnings.notCompleted")),
    createTextElement(
      doc,
      "li",
      `${formatIssuePrefix(MPF_SCOPE_NOTICE)}${formatLocalizedIssueText(MPF_SCOPE_NOTICE)}`,
    ),
    createTextElement(doc, "li", t("notice.initialReferenceOnly")),
  );

  const summarySection = getEl(root, "final-summary");
  if (summarySection) {
    delete summarySection.dataset.renderedRevision;
  }
}

export function renderStaleResult(
  {
    root = document,
    message = t("warnings.staleInputsChanged"),
  } = {},
) {
  const doc = root.ownerDocument ?? root;
  const recalcLabel = t("status.recalculationRequired");

  const totalTypeEl = getEl(root, "total-type");
  const grossTotalEl = getEl(root, "gross-total");
  const statusEl = getEl(root, "calculation-status");

  totalTypeEl.textContent = recalcLabel;
  setStatusClass(totalTypeEl, "reviewRequired");
  grossTotalEl.textContent = "—";
  statusEl.textContent = recalcLabel;
  setStatusClass(statusEl, "reviewRequired");

  for (const id of [
    "result-outstanding-salary",
    "result-prorated-salary",
    "result-pilon",
    "result-statutory-leave",
    "result-contractual-leave",
    "result-annual-leave",
    "result-other-payments",
  ]) {
    const el = getEl(root, id);
    if (el) el.textContent = recalcLabel;
  }

  for (const id of [
    "detail-outstanding-salary",
    "detail-prorated-salary",
    "detail-pilon",
    "detail-statutory-leave",
    "detail-contractual-leave",
    "detail-annual-leave",
    "detail-other-payments",
  ]) {
    const el = getEl(root, id);
    if (el) {
      el.replaceChildren(createTextElement(doc, "p", message));
    }
  }

  clearEmploymentSummary(root);

  const worksheetBody = getEl(root, "worksheet-items");
  const tr = doc.createElement("tr");
  const td = doc.createElement("td");
  td.colSpan = 4;
  td.textContent = message;
  tr.appendChild(td);
  worksheetBody.replaceChildren(tr);

  getEl(root, "worksheet-total-label").textContent = t("worksheet.total");
  getEl(root, "worksheet-total").textContent = "—";

  const worksheetStatusEl = getEl(root, "worksheet-status");
  if (worksheetStatusEl) {
    worksheetStatusEl.textContent = recalcLabel;
    setStatusClass(worksheetStatusEl, "reviewRequired");
  }

  const warningsList = getEl(root, "review-warnings");
  warningsList.replaceChildren(
    createTextElement(doc, "li", message),
    createTextElement(doc, "li", t("notice.staleReferenceOnly")),
  );

  const summarySection = getEl(root, "final-summary");
  if (summarySection) {
    delete summarySection.dataset.renderedRevision;
  }
}

export function renderCalculationFailure(
  errorMessage = t("error.technical.unexpected"),
  { root = document } = {},
) {
  const doc = root.ownerDocument ?? root;

  const totalTypeEl = getEl(root, "total-type");
  totalTypeEl.textContent = t("result.totalType.blockedError");
  setStatusClass(totalTypeEl, "error");
  getEl(root, "gross-total").textContent = "—";
  const statusEl = getEl(root, "calculation-status");
  statusEl.textContent = t("status.error");
  setStatusClass(statusEl, "error");

  const errorLineValue = t("result.lineValue.error");
  for (const id of [
    "result-outstanding-salary",
    "result-prorated-salary",
    "result-pilon",
    "result-statutory-leave",
    "result-contractual-leave",
    "result-annual-leave",
    "result-other-payments",
  ]) {
    const el = getEl(root, id);
    if (el) el.textContent = errorLineValue;
  }

  for (const id of [
    "detail-outstanding-salary",
    "detail-prorated-salary",
    "detail-pilon",
    "detail-statutory-leave",
    "detail-contractual-leave",
    "detail-annual-leave",
    "detail-other-payments",
  ]) {
    const el = getEl(root, id);
    if (el) el.replaceChildren(createTextElement(doc, "p", errorMessage));
  }

  clearEmploymentSummary(root);

  const tr = doc.createElement("tr");
  const td = doc.createElement("td");
  td.colSpan = 4;
  td.textContent = errorMessage;
  tr.appendChild(td);
  getEl(root, "worksheet-items").replaceChildren(tr);

  getEl(root, "worksheet-total-label").textContent = t("worksheet.totalSuppressedError");
  getEl(root, "worksheet-total").textContent = "—";

  const worksheetStatusEl = getEl(root, "worksheet-status");
  if (worksheetStatusEl) {
    worksheetStatusEl.textContent = t("status.error");
    setStatusClass(worksheetStatusEl, "error");
  }

  getEl(root, "review-warnings").replaceChildren(
    createTextElement(doc, "li", `[${t("scope.error")}] ${errorMessage}`),
  );

  const summarySection = getEl(root, "final-summary");
  if (summarySection) {
    delete summarySection.dataset.renderedRevision;
  }
}

export function renderCalculationResult(
  result,
  snapshot,
  { root = document, revisionTracker = null, sampleData = null } = {},
) {
  if (!result || result.isStale || (revisionTracker && !revisionTracker.isResultCurrent(result))) {
    renderStaleResult({
      root,
      message: t("warnings.staleResultRejected"),
    });
    return false;
  }

  const doc = root.ownerDocument ?? root;
  const isError = result.status === "error";

  // 1. Payment Summary Header & Status
  const totalTypeEl = getEl(root, "total-type");
  const grossTotalEl = getEl(root, "gross-total");
  const statusEl = getEl(root, "calculation-status");
  const localizedTotalLabel = getLocalizedTotalLabel(result.total);

  if (isError) {
    totalTypeEl.textContent = t("result.totalType.blockedError");
    setStatusClass(totalTypeEl, "error");
    grossTotalEl.textContent = "—";
  } else if (localizedTotalLabel && result.total.amount !== null) {
    totalTypeEl.textContent = localizedTotalLabel;
    setStatusClass(
      totalTypeEl,
      result.total.type === "calculatedSubtotal" ? "reviewRequired" : "completed",
    );
    grossTotalEl.textContent = formatHkd(result.total.amount);
  } else {
    totalTypeEl.textContent = t("result.totalType.noCalculable");
    setStatusClass(totalTypeEl, "reviewRequired");
    grossTotalEl.textContent = "—";
  }

  const statusLabel = getLocalizedResultStatus(result.status);
  statusEl.textContent = statusLabel;
  setStatusClass(statusEl, result.status);

  // Locate payment lines
  const findById = (id) => result.payments.find((line) => line.id === id) ?? null;
  const priorWages = findById("priorWages");
  const finalSalary = findById("finalSalary");
  const employerPilon = findById("employerPilon");
  const statutoryLeave = findById("statutoryLeave");
  const contractualLeave = findById("contractualLeave");
  const otherLines = result.payments.filter((line) => line.group === "otherPayments");

  // 2. Payment Summary Breakdown
  getEl(root, "result-outstanding-salary").textContent = formatLineSummaryValue(priorWages);
  getEl(root, "result-prorated-salary").textContent = formatLineSummaryValue(finalSalary);
  getEl(root, "result-pilon").textContent = formatLineSummaryValue(employerPilon);

  const statSummaryEl = getEl(root, "result-statutory-leave");
  const contSummaryEl = getEl(root, "result-contractual-leave");
  if (statSummaryEl) statSummaryEl.textContent = formatLineSummaryValue(statutoryLeave);
  if (contSummaryEl) contSummaryEl.textContent = formatLineSummaryValue(contractualLeave);

  const leaveRollupEl = getEl(root, "result-annual-leave");
  if (isError) {
    leaveRollupEl.textContent = t("result.rollup.suppressed");
  } else if (result.groups?.annualLeave?.amount != null) {
    const rollupKey = result.groups.annualLeave.isComplete
      ? "result.rollup.display"
      : "result.rollup.partial";
    leaveRollupEl.textContent = t(rollupKey, {
      amount: formatHkd(result.groups.annualLeave.amount),
    });
  } else if (!result.groups) {
    leaveRollupEl.textContent = "—";
  } else {
    leaveRollupEl.textContent = t("result.lineValue.reviewRequired");
  }

  const otherRollupEl = getEl(root, "result-other-payments");
  const otherNotApplicable =
    otherLines.length === 1 && otherLines[0].status === "notApplicable";
  if (isError) {
    otherRollupEl.textContent = t("result.rollup.suppressed");
  } else if (otherNotApplicable) {
    otherRollupEl.textContent = t("status.notApplicable");
  } else if (result.groups?.otherPayments?.amount != null) {
    const rollupKey = result.groups.otherPayments.isComplete
      ? "result.rollup.display"
      : "result.rollup.partial";
    otherRollupEl.textContent = t(rollupKey, {
      amount: formatHkd(result.groups.otherPayments.amount),
    });
  } else if (!result.groups) {
    otherRollupEl.textContent = "—";
  } else {
    otherRollupEl.textContent = t("result.lineValue.reviewRequired");
  }

  // 3. Calculation Details
  const renderSingleDetail = (id, line) => {
    const container = getEl(root, id);
    if (!container) return;
    if (!line) {
      container.replaceChildren(createTextElement(doc, "p", t("detail.notAvailable")));
      return;
    }
    container.replaceChildren(buildLineDetailBlock(doc, line));
  };

  renderSingleDetail("detail-outstanding-salary", priorWages);
  renderSingleDetail("detail-prorated-salary", finalSalary);
  renderSingleDetail("detail-pilon", employerPilon);
  renderSingleDetail("detail-statutory-leave", statutoryLeave);
  renderSingleDetail("detail-contractual-leave", contractualLeave);

  const annualLeaveDetail = getEl(root, "detail-annual-leave");
  if (annualLeaveDetail) {
    const blocks = [];
    if (statutoryLeave) blocks.push(buildLineDetailBlock(doc, statutoryLeave));
    if (contractualLeave) blocks.push(buildLineDetailBlock(doc, contractualLeave));
    if (!isError && result.groups?.annualLeave?.amount != null) {
      blocks.push(
        createTextElement(
          doc,
          "p",
          t("detail.rollupNote", { amount: formatHkd(result.groups.annualLeave.amount) }),
          "detail-rollup-note",
        ),
      );
    }
    annualLeaveDetail.replaceChildren(...blocks);
  }

  const otherDetail = getEl(root, "detail-other-payments");
  if (otherDetail) {
    const blocks = otherLines.map((line) => buildLineDetailBlock(doc, line));
    const sectionIssues = result.issues.filter(
      (issue) =>
        issue.itemId === "otherPayments" &&
        issue.rowIndex === undefined &&
        (issue.code === "W013" || issue.code === "W017"),
    );
    for (const issue of sectionIssues) {
      blocks.push(
        createTextElement(
          doc,
          "p",
          `${formatIssuePrefix(issue)}${formatLocalizedIssueText(issue)}`,
          "detail-rollup-note",
        ),
      );
    }
    if (!isError && !otherNotApplicable && result.groups?.otherPayments?.amount != null) {
      blocks.push(
        createTextElement(
          doc,
          "p",
          t("detail.rollupNote", { amount: formatHkd(result.groups.otherPayments.amount) }),
          "detail-rollup-note",
        ),
      );
    }
    otherDetail.replaceChildren(...blocks);
  }

  // 4. Final Payment Worksheet (leaf lines only — never double-counts roll-ups)
  renderEmploymentSummary(root, snapshot);

  const localizedHeadline = resolveLocalizedMessage({
    messageKey: result.messageKey,
    message: result.message,
  });

  const worksheetStatusEl = getEl(root, "worksheet-status");
  if (worksheetStatusEl) {
    worksheetStatusEl.textContent = t("worksheet.statusLine", {
      status: statusLabel,
      message: localizedHeadline,
    });
    setStatusClass(worksheetStatusEl, result.status);
  }

  const worksheetBody = getEl(root, "worksheet-items");
  const rows = result.payments.map((line) => {
    const tr = doc.createElement("tr");

    const nameCell = createWorksheetCell(
      doc,
      resolvePaymentLineLabel(line),
      "worksheet.colItem",
    );
    const statusCell = createWorksheetCell(
      doc,
      getLocalizedLineStatus(line.status),
      "worksheet.colStatus",
      STATUS_CLASS_MAP[line.status] ?? "",
    );
    const calcCell = buildWorksheetCalculationCell(doc, line);
    const amountCell = createWorksheetCell(
      doc,
      formatLineAmountCell(line),
      "worksheet.colAmount",
    );

    tr.append(nameCell, statusCell, calcCell, amountCell);
    return tr;
  });
  worksheetBody.replaceChildren(...rows);

  const worksheetTotalLabel = getEl(root, "worksheet-total-label");
  const worksheetTotal = getEl(root, "worksheet-total");
  if (isError) {
    worksheetTotalLabel.textContent = t("worksheet.totalSuppressedError");
    worksheetTotal.textContent = "—";
  } else if (localizedTotalLabel && result.total.amount !== null) {
    worksheetTotalLabel.textContent = localizedTotalLabel;
    worksheetTotal.textContent = formatHkd(result.total.amount);
  } else {
    worksheetTotalLabel.textContent = t("result.totalType.noCalculable");
    worksheetTotal.textContent = "—";
  }

  // 5. Review & Warnings (issues + informational W005 & deadline/reference-only notices)
  const warningsList = getEl(root, "review-warnings");
  const warningItems = [];

  warningItems.push(createTextElement(doc, "li", `${statusLabel}: ${localizedHeadline}`));

  if (sampleData?.active === true) {
    const sampleNoticeText = sampleData.caseId
      ? sampleData.modified
        ? t("sample.notice.modified", { caseId: sampleData.caseId })
        : t("sample.notice.loaded", { caseId: sampleData.caseId })
      : sampleData.notice || t("sample.notice.loaded", { caseId: "UAT001" });
    warningItems.push(
      createTextElement(
        doc,
        "li",
        `[${t("sample.warningTag")}] ${sampleNoticeText}`,
      ),
    );
  }

  for (const issue of result.issues) {
    warningItems.push(
      createTextElement(doc, "li", `${formatIssuePrefix(issue)}${formatLocalizedIssueText(issue)}`),
    );
  }

  for (const notice of result.notices ?? []) {
    warningItems.push(
      createTextElement(doc, "li", `${formatIssuePrefix(notice)}${formatLocalizedIssueText(notice)}`),
    );
  }

  warningsList.replaceChildren(...warningItems);

  const summarySection = getEl(root, "final-summary");
  if (summarySection) {
    summarySection.dataset.renderedRevision = String(result.inputRevision);
  }

  return true;
}
