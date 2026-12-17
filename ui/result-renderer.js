import { MPF_SCOPE_NOTICE } from "../application/result-builder.js";
import { t } from "../i18n/index.js";
import {
  formatLocalizedAverageWagesReference,
  formatLocalizedIssuePrefix,
  formatLocalizedIssueText,
  formatLocalizedLengthOfService,
  resolveLocalizedMessage,
} from "../i18n/messages.js";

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

const STATUS_CLASS_MAP = Object.freeze({
  completed: "status-completed",
  calculated: "status-completed",
  reviewRequired: "status-review",
  error: "status-error",
  notApplicable: "status-neutral",
});

const INPUT_LABELS = Object.freeze({
  previousOutstandingWages: "Previous outstanding wages",
  monthlyBasicSalary: "Monthly basic salary",
  isFullMonth: "Full month",
  prorationMethod: "Proration method",
  prorationBasis: "Custom calculation basis",
  payableDays: "Payable days",
  prorationDivisor: "Proration divisor",
  salaryAlreadyPaid: "Salary already paid",
  noticePeriodUnit: "Notice period unit",
  outstandingNoticePeriod: "Outstanding notice period",
  averageWages: "Average wages",
  accruedStatutoryDays: "Accrued statutory days",
  proRataStatutoryDays: "Pro-rata statutory days",
  statutoryDailyRate: "Statutory daily rate",
  contractualLeaveDays: "Contractual leave days",
  contractualDailyRate: "Contractual daily rate",
  name: "Description",
  amount: "Amount",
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

function formatInputValue(key, value) {
  if (value === null || value === undefined) {
    return "Not required / blank";
  }
  if (typeof value === "boolean") {
    return value ? "Yes" : "No";
  }
  if (CURRENCY_INPUT_KEYS.has(key) && typeof value === "number") {
    return formatHkd(value);
  }
  if (key === "averageWages" || key === "statutoryDailyRate" || key === "contractualDailyRate") {
    return typeof value === "number" ? `HK$${value}` : String(value);
  }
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

function formatLineSummaryValue(line) {
  if (!line) {
    return "—";
  }
  if (line.status === "calculated") {
    return formatHkd(line.amount);
  }
  if (line.status === "notApplicable") {
    return "Not Applicable";
  }
  if (line.status === "error") {
    return "Error (—)";
  }
  return "Review Required (—)";
}

function formatLineAmountCell(line) {
  if (line.status === "calculated") {
    return formatHkd(line.amount);
  }
  if (line.status === "notApplicable") {
    return "Not Applicable";
  }
  return "—";
}

function buildLineDetailBlock(doc, line) {
  const block = doc.createElement("div");
  block.className = "detail-item-block";

  const header = createTextElement(
    doc,
    "p",
    `${line.label} — ${LINE_STATUS_LABELS[line.status] ?? line.status} · Amount: ${formatLineAmountCell(line)}`,
    `detail-item-heading ${STATUS_CLASS_MAP[line.status] ?? ""}`.trim(),
  );
  block.appendChild(header);

  if (line.status === "calculated" && line.calculation) {
    block.appendChild(createTextElement(doc, "p", `Formula: ${line.calculation.formula}`));

    const inputEntries = Object.entries(line.calculation.inputs ?? {});
    if (inputEntries.length > 0) {
      const inputsText = inputEntries
        .map(([key, val]) => `${INPUT_LABELS[key] ?? key}: ${formatInputValue(key, val)}`)
        .join("; ");
      block.appendChild(createTextElement(doc, "p", `Inputs: ${inputsText}`));
    }

    if (Array.isArray(line.calculation.steps) && line.calculation.steps.length > 0) {
      block.appendChild(
        createTextElement(doc, "p", `Steps: ${line.calculation.steps.join(" → ")}`),
      );
    }
  } else if (line.status === "notApplicable") {
    block.appendChild(
      createTextElement(doc, "p", `Reason: ${line.reason ?? "Confirmed not applicable."}`),
    );
  } else if (line.reason) {
    block.appendChild(createTextElement(doc, "p", `Note: ${line.reason}`));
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

  if (line.status === "calculated" && line.calculation) {
    cell.appendChild(createTextElement(doc, "div", line.calculation.formula, "worksheet-formula"));

    const inputEntries = Object.entries(line.calculation.inputs ?? {});
    if (inputEntries.length > 0) {
      const inputsText = inputEntries
        .map(([key, val]) => `${INPUT_LABELS[key] ?? key}: ${formatInputValue(key, val)}`)
        .join("; ");
      cell.appendChild(createTextElement(doc, "div", `Inputs: ${inputsText}`, "worksheet-meta"));
    }

    if (Array.isArray(line.calculation.steps) && line.calculation.steps.length > 0) {
      cell.appendChild(
        createTextElement(doc, "div", `Steps: ${line.calculation.steps.join(" → ")}`, "worksheet-meta"),
      );
    }
  } else if (line.status === "notApplicable") {
    cell.appendChild(
      createTextElement(doc, "div", line.reason ?? "Confirmed not applicable.", "worksheet-meta"),
    );
  } else {
    if (line.reason) {
      cell.appendChild(createTextElement(doc, "div", line.reason, "worksheet-meta"));
    }
    if (Array.isArray(line.issues) && line.issues.length > 0) {
      for (const issue of line.issues) {
        const prefix = issue.code ? `[${issue.code}] ` : "";
        cell.appendChild(
          createTextElement(doc, "div", `${prefix}${formatLocalizedIssueText(issue)}`, "worksheet-meta"),
        );
      }
    } else if (!line.reason) {
      cell.appendChild(createTextElement(doc, "div", "Pending review or correction.", "worksheet-meta"));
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

function getLocalizedResultStatusLabel(status) {
  if (status === "completed") return t("status.completed");
  if (status === "reviewRequired") return t("status.reviewRequired");
  if (status === "error") return t("status.error");
  return RESULT_STATUS_LABELS[status] ?? status;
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
    reasonEl.textContent = emp.terminationReason
      ? (TERMINATION_REASON_LABELS[emp.terminationReason] ?? emp.terminationReason)
      : "—";
  }
  if (probEl) {
    probEl.textContent = emp.probationStatus
      ? (PROBATION_STATUS_LABELS[emp.probationStatus] ?? emp.probationStatus)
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

const INITIAL_WORKSHEET_ITEMS = Object.freeze([
  "Prior Wages",
  "Final Salary",
  "Employer PILON",
  "Statutory Annual Leave",
  "Contractual Annual Leave",
  "Other Payments",
]);

export function renderInitialResultState({ root = document } = {}) {
  const doc = root.ownerDocument ?? root;

  const totalTypeEl = getEl(root, "total-type");
  totalTypeEl.textContent = "Not Calculated";
  totalTypeEl.classList.remove("status-completed", "status-review", "status-error", "status-neutral");
  getEl(root, "gross-total").textContent = "—";
  const statusEl = getEl(root, "calculation-status");
  statusEl.textContent = "Awaiting Calculation";
  statusEl.classList.remove("status-completed", "status-review", "status-error", "status-neutral");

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
    if (el) el.textContent = "Pending";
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
      el.replaceChildren(createTextElement(doc, "p", "Pending"));
    }
  }

  clearEmploymentSummary(root);

  const worksheetRows = INITIAL_WORKSHEET_ITEMS.map((label) => {
    const tr = doc.createElement("tr");
    tr.append(
      createTextElement(doc, "td", label),
      createTextElement(doc, "td", "Pending"),
      createTextElement(doc, "td", "Awaiting calculation"),
      createTextElement(doc, "td", "—"),
    );
    return tr;
  });
  getEl(root, "worksheet-items").replaceChildren(...worksheetRows);

  getEl(root, "worksheet-total-label").textContent = "Total";
  getEl(root, "worksheet-total").textContent = "—";

  const worksheetStatusEl = getEl(root, "worksheet-status");
  if (worksheetStatusEl) {
    worksheetStatusEl.textContent = "Awaiting Calculation";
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
    createTextElement(
      doc,
      "li",
      t("notice.initialReferenceOnly"),
    ),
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

  const totalTypeEl = getEl(root, "total-type");
  const grossTotalEl = getEl(root, "gross-total");
  const statusEl = getEl(root, "calculation-status");

  totalTypeEl.textContent = "Recalculation Required";
  setStatusClass(totalTypeEl, "reviewRequired");
  grossTotalEl.textContent = "—";
  statusEl.textContent = "Recalculation Required";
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
    if (el) el.textContent = "Recalculation Required";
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

  getEl(root, "worksheet-total-label").textContent = "Total";
  getEl(root, "worksheet-total").textContent = "—";

  const worksheetStatusEl = getEl(root, "worksheet-status");
  if (worksheetStatusEl) {
    worksheetStatusEl.textContent = "Recalculation Required";
    setStatusClass(worksheetStatusEl, "reviewRequired");
  }

  const warningsList = getEl(root, "review-warnings");
  warningsList.replaceChildren(
    createTextElement(doc, "li", message),
    createTextElement(
      doc,
      "li",
      t("notice.staleReferenceOnly"),
    ),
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
  totalTypeEl.textContent = "Calculation Blocked (Error)";
  setStatusClass(totalTypeEl, "error");
  getEl(root, "gross-total").textContent = "—";
  const statusEl = getEl(root, "calculation-status");
  statusEl.textContent = "Error";
  setStatusClass(statusEl, "error");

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
    if (el) el.textContent = "Error (—)";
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

  getEl(root, "worksheet-total-label").textContent = "Total Suppressed (Error)";
  getEl(root, "worksheet-total").textContent = "—";

  const worksheetStatusEl = getEl(root, "worksheet-status");
  if (worksheetStatusEl) {
    worksheetStatusEl.textContent = "Error";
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

  if (isError) {
    totalTypeEl.textContent = "Calculation Blocked (Error)";
    setStatusClass(totalTypeEl, "error");
    grossTotalEl.textContent = "—";
  } else if (result.total.label && result.total.amount !== null) {
    totalTypeEl.textContent = result.total.label;
    setStatusClass(
      totalTypeEl,
      result.total.type === "calculatedSubtotal" ? "reviewRequired" : "completed",
    );
    grossTotalEl.textContent = formatHkd(result.total.amount);
  } else {
    totalTypeEl.textContent = "No Calculable Amount";
    setStatusClass(totalTypeEl, "reviewRequired");
    grossTotalEl.textContent = "—";
  }

  const statusLabel = RESULT_STATUS_LABELS[result.status] ?? result.status;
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
    leaveRollupEl.textContent = "— (Suppressed)";
  } else if (result.groups?.annualLeave?.amount != null) {
    const suffix = result.groups.annualLeave.isComplete
      ? " (Display roll-up)"
      : " (Partial roll-up)";
    leaveRollupEl.textContent = `${formatHkd(result.groups.annualLeave.amount)}${suffix}`;
  } else if (!result.groups) {
    leaveRollupEl.textContent = "—";
  } else {
    leaveRollupEl.textContent = "Review Required (—)";
  }

  const otherRollupEl = getEl(root, "result-other-payments");
  const otherNotApplicable =
    otherLines.length === 1 && otherLines[0].status === "notApplicable";
  if (isError) {
    otherRollupEl.textContent = "— (Suppressed)";
  } else if (otherNotApplicable) {
    otherRollupEl.textContent = "Not Applicable";
  } else if (result.groups?.otherPayments?.amount != null) {
    const suffix = result.groups.otherPayments.isComplete
      ? " (Display roll-up)"
      : " (Partial roll-up)";
    otherRollupEl.textContent = `${formatHkd(result.groups.otherPayments.amount)}${suffix}`;
  } else if (!result.groups) {
    otherRollupEl.textContent = "—";
  } else {
    otherRollupEl.textContent = "Review Required (—)";
  }

  // 3. Calculation Details
  const renderSingleDetail = (id, line) => {
    const container = getEl(root, id);
    if (!container) return;
    if (!line) {
      container.replaceChildren(createTextElement(doc, "p", "Not available."));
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
          `Display roll-up (not counted again in total): ${formatHkd(result.groups.annualLeave.amount)}`,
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
          `Display roll-up (not counted again in total): ${formatHkd(result.groups.otherPayments.amount)}`,
          "detail-rollup-note",
        ),
      );
    }
    otherDetail.replaceChildren(...blocks);
  }

  // 4. Final Payment Worksheet (leaf lines only — never double-counts roll-ups)
  renderEmploymentSummary(root, snapshot);

  const worksheetStatusEl = getEl(root, "worksheet-status");
  if (worksheetStatusEl) {
    worksheetStatusEl.textContent = `${statusLabel} — ${result.message}`;
    setStatusClass(worksheetStatusEl, result.status);
  }

  const worksheetBody = getEl(root, "worksheet-items");
  const rows = result.payments.map((line) => {
    const tr = doc.createElement("tr");

    const nameCell = createTextElement(doc, "td", line.label);
    const statusCell = createTextElement(
      doc,
      "td",
      LINE_STATUS_LABELS[line.status] ?? line.status,
      STATUS_CLASS_MAP[line.status] ?? "",
    );
    const calcCell = buildWorksheetCalculationCell(doc, line);
    const amountCell = createTextElement(doc, "td", formatLineAmountCell(line));

    tr.append(nameCell, statusCell, calcCell, amountCell);
    return tr;
  });
  worksheetBody.replaceChildren(...rows);

  const worksheetTotalLabel = getEl(root, "worksheet-total-label");
  const worksheetTotal = getEl(root, "worksheet-total");
  if (isError) {
    worksheetTotalLabel.textContent = "Total Suppressed (Error)";
    worksheetTotal.textContent = "—";
  } else if (result.total.label && result.total.amount !== null) {
    worksheetTotalLabel.textContent = result.total.label;
    worksheetTotal.textContent = formatHkd(result.total.amount);
  } else {
    worksheetTotalLabel.textContent = "No Calculable Amount";
    worksheetTotal.textContent = "—";
  }

  // 5. Review & Warnings (issues + informational W005 & deadline/reference-only notices)
  const warningsList = getEl(root, "review-warnings");
  const warningItems = [];
  const localizedStatus = getLocalizedResultStatusLabel(result.status);
  const localizedHeadline = resolveLocalizedMessage({
    messageKey: result.messageKey,
    message: result.message,
  });

  warningItems.push(createTextElement(doc, "li", `${localizedStatus}: ${localizedHeadline}`));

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
