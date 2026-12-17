import {
  ALL_REVIEW_SELECT_IDS,
  ALL_VERIFICATION_CHECKBOX_IDS,
  createInputRevisionTracker,
  getInvalidationTargets,
} from "../application/data-dependencies.js";
import { validateWorkspace } from "../application/validation-coordinator.js";
import { t } from "../i18n/index.js";
import { readFormData } from "./input-reader.js";
import { isCopyInFlight } from "./copy-summary.js";
import { renderOtherPaymentsDuplicateReview } from "./other-payments.js";

const revisionTracker = createInputRevisionTracker(0);
let lastVerificationPresentation = {
  sections: null,
  verifiedCount: 0,
  otherPayments: null,
};

export function getInputRevisionTracker() {
  return revisionTracker;
}

function getField(id) {
  return document.getElementById(id);
}

// ========================================
// Dependency Source Mapping
// ========================================

function resolveDependencySource(field) {
  if (field.closest("#employment")) {
    return "employment";
  }
  if (field.closest("#salary")) {
    return "salary";
  }
  if (field.closest("#notice")) {
    return "notice";
  }
  if (field.closest("#statutory-leave")) {
    return "statutoryLeave";
  }
  if (field.closest("#contractual-leave")) {
    return "contractualLeave";
  }
  if (field.matches(".payment-name, .payment-amount")) {
    return "otherPayments";
  }
  return null;
}

function applyInvalidation(source, editedRow = null) {
  const { clearCheckboxes, clearRowCheckboxes, resetReviewSelects } =
    getInvalidationTargets(source);

  clearCheckboxes.forEach((id) => {
    const checkbox = getField(id);
    if (checkbox) {
      checkbox.checked = false;
    }
  });

  if (clearRowCheckboxes === "all") {
    getField("other-payment-items")
      .querySelectorAll(".payment-verified")
      .forEach((checkbox) => {
        checkbox.checked = false;
      });
  } else if (clearRowCheckboxes === "editedRow" && editedRow) {
    const rowCheckbox = editedRow.querySelector(".payment-verified");
    if (rowCheckbox) {
      rowCheckbox.checked = false;
    }
  }

  resetReviewSelects.forEach((id) => {
    const select = getField(id);
    if (select) {
      select.value = "unsure";
    }
  });
}

// ========================================
// Update Verification Progress
// ========================================

function syncRevisionAttribute() {
  const form = getField("final-payment-form");
  form.dataset.inputRevision = String(revisionTracker.getRevision());
}

const SECTION_NAV_MAP = Object.freeze([
  ["employment", "#employment"],
  ["salary", "#salary"],
  ["notice", "#notice"],
  ["annualLeave", "#annual-leave"],
  ["otherPayments", "#other-payments"],
  ["review", "#review"],
]);

function updateSectionNavIndicators(sections) {
  for (const [key, hash] of SECTION_NAV_MAP) {
    const link = document.querySelector(`.sidebar nav a[href="${hash}"]`);
    const section = sections?.[key];
    if (!link || !section) {
      continue;
    }

    const navStatus = section.confirmed
      ? "confirmed"
      : section.status === "error"
        ? "error"
        : "review";
    link.dataset.sectionStatus = navStatus;
    link.title =
      navStatus === "confirmed"
        ? t("nav.tooltip.confirmed")
        : navStatus === "error"
          ? t("nav.tooltip.error")
          : t("nav.tooltip.review");
  }
}

function renderVerificationPresentation() {
  if (lastVerificationPresentation.otherPayments) {
    renderOtherPaymentsDuplicateReview(lastVerificationPresentation.otherPayments);
  }
  if (lastVerificationPresentation.sections) {
    updateSectionNavIndicators(lastVerificationPresentation.sections);
  }

  const progressEl = getField("verification-progress");
  if (progressEl) {
    progressEl.value = lastVerificationPresentation.verifiedCount;
  }

  const progressTextEl = getField("progress-text");
  if (progressTextEl) {
    progressTextEl.textContent = t("progress.sectionsConfirmed", {
      confirmed: lastVerificationPresentation.verifiedCount,
      total: 6,
    });
  }
}

export function refreshVerificationLocalization() {
  renderVerificationPresentation();
}

function updateVerificationProgress() {
  const data = readFormData();
  const workspace = validateWorkspace(data, { mode: "entry" });

  const verifiedCount = Object.values(workspace.sections).filter(
    (section) => section.confirmed,
  ).length;

  lastVerificationPresentation = {
    sections: workspace.sections,
    verifiedCount,
    otherPayments: workspace.payments.otherPayments,
  };

  renderVerificationPresentation();
  syncRevisionAttribute();
}

// ========================================
// Event Handlers
// ========================================

function handleFieldChange(event) {
  if (isCopyInFlight()) {
    return;
  }
  const field = event.target;
  const isFormControl = field.matches("input, select");
  if (!isFormControl) {
    return;
  }

  const isDataField = field.matches('input:not([type="checkbox"]), select');
  const source = isDataField ? resolveDependencySource(field) : null;

  if (source) {
    const editedRow =
      source === "otherPayments" ? field.closest(".other-payment-row") : null;
    applyInvalidation(source, editedRow);
  }

  revisionTracker.markInputChanged({
    source: source ?? "verificationOrReview",
    fieldId: field.id || field.className || null,
  });

  updateVerificationProgress();
}

function handleOtherPaymentsListClick(event) {
  if (isCopyInFlight()) {
    return;
  }
  const button = event.target.closest("#add-payment, .remove-payment");
  if (!button) {
    return;
  }

  applyInvalidation("otherPayments", null);
  revisionTracker.markInputChanged({
    source: "otherPayments",
    fieldId: button.id || "remove-payment",
  });

  updateVerificationProgress();
}

export function resetVerificationState() {
  ALL_VERIFICATION_CHECKBOX_IDS.forEach((id) => {
    const checkbox = getField(id);
    if (checkbox) {
      checkbox.checked = false;
    }
  });

  ALL_REVIEW_SELECT_IDS.forEach((id) => {
    const select = getField(id);
    if (select) {
      select.value = "unsure";
    }
  });

  revisionTracker.markInputChanged({
    source: "reset",
    fieldId: "reset-form",
  });

  updateVerificationProgress();
}

export function notifySampleDataLoaded() {
  revisionTracker.markInputChanged({
    source: "sampleData",
    fieldId: "load-sample-data",
  });

  updateVerificationProgress();
}

// ========================================
// Initialisation
// ========================================

export function initializeVerificationProgress() {
  const form = getField("final-payment-form");

  form.addEventListener("input", handleFieldChange);
  form.addEventListener("change", handleFieldChange);
  form.addEventListener("click", handleOtherPaymentsListClick);

  updateVerificationProgress();

  console.log("Verification Progress initialized successfully.");
}
