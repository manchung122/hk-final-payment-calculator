import { ALL_REVIEW_SELECT_IDS } from "./application/data-dependencies.js";
import { buildFinalPaymentResult } from "./application/result-builder.js";
import { createUat001SampleFixture } from "./application/sample-data.js";
import {
  clearCopyFeedback,
  clearObsoleteCopyNotice,
  copyPaymentSummary,
  isCopyInFlight,
  syncCopyAvailability,
} from "./ui/copy-summary.js";
import { initializeLanguageSwitcher } from "./ui/dom-i18n.js";
import { initializeFormControls, syncFormControls } from "./ui/form-controls.js";
import { readFormData } from "./ui/input-reader.js";
import {
  clearOtherPayments,
  initializeOtherPayments,
} from "./ui/other-payments.js";
import {
  renderCalculationFailure,
  renderCalculationResult,
  renderInitialResultState,
  renderStaleResult,
} from "./ui/result-renderer.js";
import { applySampleFixtureToForm } from "./ui/sample-loader.js";
import {
  getInputRevisionTracker,
  initializeVerificationProgress,
  notifySampleDataLoaded,
  resetVerificationState,
} from "./ui/verification.js";

// ========================================
// Application Navigation
// ========================================

const navigationLinks = [...document.querySelectorAll(".sidebar nav a")];

const workspaceSections = [
  ...document.querySelectorAll(".workspace .form-section"),
];

const paymentForm = document.getElementById("final-payment-form");

const calculateButton = document.getElementById("calculate-payment");

const loadSampleButton = document.getElementById("load-sample-data");

const resetButton = document.getElementById("reset-form");

const copySummaryButton = document.getElementById("copy-summary");

const sampleDataBanner = document.getElementById("sample-data-banner");

const versionLabel = "v1.0.0 Portfolio Release";

const defaultSection = "employment";

const validSectionIds = new Set(workspaceSections.map((section) => section.id));

const reviewSelectIdSet = new Set(ALL_REVIEW_SELECT_IDS);

// ========================================
// Display Selected Section
// ========================================

function showSection(sectionId) {
  const activeSectionId = validSectionIds.has(sectionId)
    ? sectionId
    : defaultSection;

  workspaceSections.forEach((section) => {
    section.hidden = section.id !== activeSectionId;
  });

  paymentForm.hidden = activeSectionId === "final-summary";

  updateNavigation(activeSectionId);
}

// ========================================
// Update Sidebar Active State
// ========================================

function updateNavigation(activeSectionId) {
  navigationLinks.forEach((link) => {
    const sectionId = link.hash.slice(1);
    const isActive = sectionId === activeSectionId;

    link.classList.toggle("active", isActive);

    if (isActive) {
      link.setAttribute("aria-current", "location");
    } else {
      link.removeAttribute("aria-current");
    }
  });
}

// ========================================
// Read Navigation State
// ========================================

function getCurrentSection() {
  return window.location.hash.slice(1) || defaultSection;
}

// ========================================
// Calculate, Reset, Copy & Stale Control
// ========================================

let hasDisplayedResult = false;
let latestSnapshot = null;
let latestSampleData = null;
let activeSampleData = null;

function syncSampleDataBanner() {
  if (!sampleDataBanner) {
    return;
  }
  if (!activeSampleData?.active) {
    sampleDataBanner.hidden = true;
    sampleDataBanner.textContent = "";
    delete paymentForm.dataset.sampleData;
    return;
  }

  sampleDataBanner.hidden = false;
  sampleDataBanner.textContent = activeSampleData.modified
    ? `Synthetic Sample Data (${activeSampleData.caseId} — modified): Fictional employee data for demonstration and testing only. Use Reset Form to clear the sample marker.`
    : `Synthetic Sample Data (${activeSampleData.caseId}): Fictional employee data for demonstration and testing only. Use Reset Form to clear.`;
  paymentForm.dataset.sampleData = activeSampleData.caseId;
}

function hasEnteredData() {
  if (
    document
      .getElementById("other-payment-items")
      .querySelectorAll(".other-payment-row").length > 0
  ) {
    return true;
  }

  const controls = paymentForm.querySelectorAll("input, select");
  for (const control of controls) {
    if (control.type === "checkbox") {
      if (control.checked) {
        return true;
      }
      continue;
    }

    if (control.tagName === "SELECT") {
      const defaultValue = reviewSelectIdSet.has(control.id) ? "unsure" : "";
      if (control.value !== defaultValue) {
        return true;
      }
      continue;
    }

    if (control.value !== "" || control.validity?.badInput) {
      return true;
    }
  }

  return hasDisplayedResult || getInputRevisionTracker().getCurrentResult() !== null;
}

function handleCalculate() {
  if (isCopyInFlight()) {
    return;
  }

  const revisionTracker = getInputRevisionTracker();
  const snapshotRevision = revisionTracker.getRevision();

  // S6-M05: Revoke previous result, snapshot, fallback and Copy eligibility at Calculate start.
  revisionTracker.clearCurrentResult();
  latestSnapshot = null;
  latestSampleData = null;
  clearCopyFeedback();

  try {
    const snapshot = readFormData();
    const sampleContext = activeSampleData?.active ? { ...activeSampleData } : null;
    const result = buildFinalPaymentResult(snapshot, {
      inputRevision: snapshotRevision,
      revisionTracker,
      autoAttach: false,
    });

    const rendered = renderCalculationResult(result, snapshot, {
      revisionTracker,
      sampleData: sampleContext,
    });
    if (!rendered || !revisionTracker.isResultCurrent(result)) {
      revisionTracker.clearCurrentResult();
      latestSnapshot = null;
      latestSampleData = null;
      clearCopyFeedback();
      hasDisplayedResult = true;
      return;
    }

    // Publish copyable result only after read, validation, calculation and render all succeed.
    hasDisplayedResult = true;
    if (result.status !== "error" && !result.hasTechnicalError && !result.isStale) {
      latestSnapshot = snapshot;
      latestSampleData = sampleContext;
      revisionTracker.attachResult(result);
      syncCopyAvailability(result, { revisionTracker });
    } else {
      revisionTracker.clearCurrentResult();
      latestSnapshot = null;
      latestSampleData = null;
      clearCopyFeedback();
    }
  } catch (error) {
    revisionTracker.clearCurrentResult();
    latestSnapshot = null;
    latestSampleData = null;
    clearCopyFeedback();
    hasDisplayedResult = true;
    renderCalculationFailure(
      error instanceof Error
        ? error.message
        : "Calculation failed unexpectedly. No payment total is shown.",
    );
  }
}

function handleLoadSampleData() {
  if (isCopyInFlight()) {
    return;
  }

  if (
    (hasEnteredData() || Boolean(activeSampleData?.active)) &&
    !window.confirm(
      "Load synthetic sample data (UAT001) and overwrite existing form inputs, verifications and calculation results?",
    )
  ) {
    return;
  }

  const fixture = createUat001SampleFixture();
  applySampleFixtureToForm(fixture);
  activeSampleData = {
    active: true,
    caseId: fixture.caseId,
    modified: false,
    notice: fixture.notice,
  };
  syncSampleDataBanner();
  notifySampleDataLoaded();
}

function handleReset() {
  if (isCopyInFlight()) {
    return;
  }

  if (
    (hasEnteredData() || Boolean(activeSampleData?.active)) &&
    !window.confirm(
      "Reset the form and clear all entered data, verifications and calculation results?",
    )
  ) {
    return;
  }

  activeSampleData = null;
  latestSampleData = null;
  syncSampleDataBanner();
  paymentForm.reset();
  clearOtherPayments();
  syncFormControls();
  resetVerificationState();

  if (window.location.hash && window.location.hash !== `#${defaultSection}`) {
    window.location.hash = `#${defaultSection}`;
  }
  showSection(defaultSection);
  window.scrollTo(0, 0);
}

async function handleCopySummary() {
  if (isCopyInFlight()) {
    return;
  }

  const revisionTracker = getInputRevisionTracker();
  const currentResult = revisionTracker.getCurrentResult();
  await copyPaymentSummary({
    result: currentResult,
    snapshot: latestSnapshot,
    revisionTracker,
    version: versionLabel,
    sampleData: latestSampleData,
  });
}

// ========================================
// Initialise Application
// ========================================

function initializeApp() {
  initializeLanguageSwitcher({
    isSwitchBlocked: isCopyInFlight,
    onLocaleChange: () => {
      clearObsoleteCopyNotice();
    },
  });

  showSection(getCurrentSection());

  initializeFormControls();
  initializeOtherPayments();
  initializeVerificationProgress();

  const revisionTracker = getInputRevisionTracker();
  revisionTracker.subscribe(({ invalidated, source }) => {
    latestSnapshot = null;
    latestSampleData = null;
    clearCopyFeedback();
    if (source === "reset") {
      activeSampleData = null;
      syncSampleDataBanner();
      hasDisplayedResult = false;
      renderInitialResultState();
      return;
    }
    if (source === "sampleData") {
      hasDisplayedResult = false;
      renderInitialResultState();
      return;
    }
    if (activeSampleData?.active) {
      activeSampleData = {
        ...activeSampleData,
        modified: true,
        notice: `Synthetic Sample Data (${activeSampleData.caseId} — modified) — fictional employee data for demonstration and testing only; not a real payroll case.`,
      };
      syncSampleDataBanner();
    }
    if (invalidated || hasDisplayedResult) {
      hasDisplayedResult = false;
      renderStaleResult();
    }
  });

  calculateButton.addEventListener("click", handleCalculate);
  calculateButton.disabled = false;

  if (loadSampleButton) {
    loadSampleButton.addEventListener("click", handleLoadSampleData);
    loadSampleButton.disabled = false;
  }

  resetButton.addEventListener("click", handleReset);
  resetButton.disabled = false;

  copySummaryButton.addEventListener("click", handleCopySummary);
  clearCopyFeedback();

  window.addEventListener("hashchange", () => {
    showSection(getCurrentSection());
    window.scrollTo(0, 0);
  });

  paymentForm.addEventListener("submit", (event) => {
    event.preventDefault();
    handleCalculate();
  });

  console.log("FinalPay HK initialized successfully.");
}

initializeApp();
