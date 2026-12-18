import { ALL_REVIEW_SELECT_IDS } from "./application/data-dependencies.js";
import { buildFinalPaymentResult } from "./application/result-builder.js";
import { createUat001SampleFixture } from "./application/sample-data.js";
import { t } from "./i18n/index.js";
import {
  clearCopyFeedback,
  clearObsoleteCopyNotice,
  copyPaymentSummary,
  isCopyInFlight,
  syncCopyAvailability,
} from "./ui/copy-summary.js";
import { initializeLanguageSwitcher } from "./ui/dom-i18n.js";
import {
  initializeFormControls,
  refreshReferenceGuidanceLocalization,
  syncFormControls,
} from "./ui/form-controls.js";
import { readFormData } from "./ui/input-reader.js";
import { initializeMobileNavigation } from "./ui/mobile-navigation.js";
import {
  clearOtherPayments,
  initializeOtherPayments,
} from "./ui/other-payments.js";
import {
  renderCalculationFailure,
  renderCalculationResult,
  renderErrorSummary,
  clearErrorSummary,
  renderInitialResultState,
  renderStaleResult,
} from "./ui/result-renderer.js";
import { applySampleFixtureToForm } from "./ui/sample-loader.js";
import {
  getInputRevisionTracker,
  initializeVerificationProgress,
  notifySampleDataLoaded,
  refreshVerificationLocalization,
  resetVerificationState,
} from "./ui/verification.js";
import { refreshWorksheetScrollHint } from "./ui/worksheet-scroll-hint.js";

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

const versionLabel = "v1.2.0 Portfolio Release";

const defaultSection = "employment";

let activeSectionId = defaultSection;

const validSectionIds = new Set(workspaceSections.map((section) => section.id));

const reviewSelectIdSet = new Set(ALL_REVIEW_SELECT_IDS);

// ========================================
// Display Selected Section
// ========================================

function showSection(sectionId) {
  activeSectionId = validSectionIds.has(sectionId)
    ? sectionId
    : defaultSection;

  workspaceSections.forEach((section) => {
    section.hidden = section.id !== activeSectionId;
  });

  paymentForm.hidden = activeSectionId === "final-summary";

  updateNavigation(activeSectionId);
}

function updateMobileSectionContext(sectionId) {
  const context = document.getElementById("mobile-section-context");
  if (!context) {
    return;
  }
  const activeLink = navigationLinks.find(
    (link) => link.hash === `#${sectionId}`,
  );
  if (activeLink) {
    context.textContent = activeLink.textContent.trim();
  }
}

// ========================================
// Update Sidebar Active State
// ========================================

function updateNavigation(sectionId) {
  navigationLinks.forEach((link) => {
    const sectionIdFromLink = link.hash.slice(1);
    const isActive = sectionIdFromLink === sectionId;

    link.classList.toggle("active", isActive);

    if (isActive) {
      link.setAttribute("aria-current", "location");
    } else {
      link.removeAttribute("aria-current");
    }
  });

  updateMobileSectionContext(sectionId);
}

// ========================================
// Read Navigation State
// ========================================

function decodeFragmentId(rawFragment) {
  if (!rawFragment) {
    return "";
  }
  try {
    return decodeURIComponent(rawFragment);
  } catch {
    return rawFragment;
  }
}

function getHashTargetId() {
  return decodeFragmentId(window.location.hash.slice(1));
}

function getCurrentSection() {
  const hashTargetId = getHashTargetId();
  return validSectionIds.has(hashTargetId) ? hashTargetId : defaultSection;
}

function replaceHistorySection(sectionId) {
  if (typeof window.history?.replaceState !== "function") {
    return;
  }
  try {
    const currentState =
      window.history.state && typeof window.history.state === "object"
        ? window.history.state
        : {};
    if (currentState.sectionId === sectionId) {
      return;
    }
    window.history.replaceState({ ...currentState, sectionId }, "");
  } catch {
    // Ignore history state restrictions in sandboxed environments.
  }
}

function revealShortcutTarget(hashTargetId) {
  const target = document.getElementById(hashTargetId);
  if (!target) {
    return;
  }

  target.querySelectorAll("details").forEach((details) => {
    details.open = true;
  });

  const scrollTargetIntoView = () => {
    target.scrollIntoView({ block: "nearest" });

    const header = document.querySelector(".app-header");
    const isStickyHeader =
      header && window.getComputedStyle(header).position === "sticky";
    if (isStickyHeader) {
      const headerRect = header.getBoundingClientRect();
      const targetRect = target.getBoundingClientRect();
      const minTop = headerRect.bottom + 8;
      if (targetRect.top < minTop) {
        window.scrollBy(0, targetRect.top - minTop);
      }
      return;
    }

    const targetRect = target.getBoundingClientRect();
    if (targetRect.bottom > window.innerHeight) {
      const overflowBottom = targetRect.bottom - window.innerHeight + 16;
      const maxTopShift = Math.max(0, targetRect.top - 16);
      const delta = Math.min(overflowBottom, maxTopShift);
      if (delta > 0) {
        window.scrollBy(0, delta);
      }
    }
  };

  if (document.body.classList.contains("mobile-drawer-open")) {
    window.setTimeout(scrollTargetIntoView, 0);
  } else {
    scrollTargetIntoView();
  }
}

// ========================================
// Calculate, Reset, Copy & Stale Control
// ========================================

let hasDisplayedResult = false;
let latestSnapshot = null;
let latestSampleData = null;
let activeSampleData = null;
let lastRenderedView = { type: "initial" };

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
    ? t("sample.banner.modified", { caseId: activeSampleData.caseId })
    : t("sample.banner.loaded", { caseId: activeSampleData.caseId });
  paymentForm.dataset.sampleData = activeSampleData.caseId;
}

function refreshDynamicPresentationForLocale() {
  updateMobileSectionContext(activeSectionId);
  clearObsoleteCopyNotice();
  syncSampleDataBanner();
  refreshVerificationLocalization();
  refreshReferenceGuidanceLocalization();

  const revisionTracker = getInputRevisionTracker();
  if (lastRenderedView.type === "result" && lastRenderedView.result) {
    const { result, snapshot, sampleData } = lastRenderedView;
    if (revisionTracker.isResultCurrent(result)) {
      renderCalculationResult(result, snapshot, {
        revisionTracker,
        sampleData,
      });
      // Q892-01: Refresh the blocking error summary on locale switch so its
      // heading and issue messages reflect the active locale without
      // recalculating, without stealing focus, and without touching revision.
      if (result.status === "error") {
        renderErrorSummary(result, { focus: false });
        // Q892-01: After a locale switch, focus must follow the active language
        // switcher, not remain trapped on the error summary. Do not recalculate,
        // steal focus from the switcher, touch revision, or publish copy state.
        const activeButtons = [
          ...document.querySelectorAll(
            '.language-switcher [data-locale][aria-pressed="true"]',
          ),
        ];
        const activeButton =
          activeButtons.find((button) => button.getClientRects().length > 0) ??
          activeButtons[0];
        if (activeButton) {
          activeButton.focus();
        }
      } else {
        clearErrorSummary();
      }
      // Q892-02: Re-measure worksheet overflow after every locale refresh,
      // including the ordinary result branch.
      refreshWorksheetScrollHint();
    }
    return;
  }

  if (lastRenderedView.type === "stale") {
    renderStaleResult();
    clearErrorSummary();
    refreshWorksheetScrollHint();
    return;
  }

  if (lastRenderedView.type === "failure") {
    renderCalculationFailure(t("error.technical.calculationFailed"));
    renderErrorSummary(
      {
        issues: [
          {
            code: "ERR_TECHNICAL",
            severity: "error",
            messageKey: "error.technical.calculationFailed",
            message: t("error.technical.calculationFailed"),
          },
        ],
      },
    );
    refreshWorksheetScrollHint();
    return;
  }

  renderInitialResultState();
  refreshWorksheetScrollHint();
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
      lastRenderedView = { type: "stale" };
      refreshWorksheetScrollHint();
      return;
    }

    // Publish copyable result only after read, validation, calculation and render all succeed.
    hasDisplayedResult = true;
    lastRenderedView = {
      type: "result",
      result,
      snapshot,
      sampleData: sampleContext,
    };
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

    if (result.status === "error") {
      renderErrorSummary(result, { focus: true });
    } else {
      clearErrorSummary();
    }

    refreshWorksheetScrollHint();
  } catch {
    revisionTracker.clearCurrentResult();
    latestSnapshot = null;
    latestSampleData = null;
    clearCopyFeedback();
    hasDisplayedResult = true;
    lastRenderedView = { type: "failure" };
    renderCalculationFailure(t("error.technical.calculationFailed"));
    renderErrorSummary(
      {
        issues: [
          {
            code: "ERR_TECHNICAL",
            severity: "error",
            messageKey: "error.technical.calculationFailed",
            message: t("error.technical.calculationFailed"),
          },
        ],
      },
      { focus: true },
    );
    refreshWorksheetScrollHint();
  }
}

function handleLoadSampleData() {
  if (isCopyInFlight()) {
    return;
  }

  if (
    (hasEnteredData() || Boolean(activeSampleData?.active)) &&
    !window.confirm(t("dialog.confirmLoadSample"))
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
    !window.confirm(t("dialog.confirmReset"))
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
    onLocaleChange: refreshDynamicPresentationForLocale,
  });

  const initialHashTargetId = getHashTargetId();
  showSection(getCurrentSection());
  if (initialHashTargetId && !validSectionIds.has(initialHashTargetId)) {
    replaceHistorySection(activeSectionId);
    revealShortcutTarget(initialHashTargetId);
  }

  initializeFormControls();
  initializeOtherPayments();
  initializeVerificationProgress();
  renderInitialResultState();

  const revisionTracker = getInputRevisionTracker();
  revisionTracker.subscribe(({ invalidated, source }) => {
    latestSnapshot = null;
    latestSampleData = null;
    clearCopyFeedback();
    clearErrorSummary();
    if (source === "reset") {
      activeSampleData = null;
      syncSampleDataBanner();
      hasDisplayedResult = false;
      lastRenderedView = { type: "initial" };
      renderInitialResultState();
      refreshWorksheetScrollHint();
      return;
    }
    if (source === "sampleData") {
      hasDisplayedResult = false;
      lastRenderedView = { type: "initial" };
      renderInitialResultState();
      refreshWorksheetScrollHint();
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
      lastRenderedView = { type: "stale" };
      renderStaleResult();
      refreshWorksheetScrollHint();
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

  initializeMobileNavigation();
  refreshWorksheetScrollHint();

  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    const hashTargetId = decodeFragmentId(link.hash.slice(1));
    if (!hashTargetId || validSectionIds.has(hashTargetId)) {
      return;
    }
    link.addEventListener("click", () => {
      if (getHashTargetId() === hashTargetId) {
        window.setTimeout(() => revealShortcutTarget(hashTargetId), 0);
      }
    });
  });

  window.addEventListener("resize", refreshWorksheetScrollHint);
  window.addEventListener("hashchange", () => {
    const hashTargetId = getHashTargetId();
    if (validSectionIds.has(hashTargetId)) {
      showSection(hashTargetId);
      window.scrollTo(0, 0);
    } else if (!hashTargetId) {
      showSection(defaultSection);
      window.scrollTo(0, 0);
    } else {
      const historySectionId = window.history.state?.sectionId;
      if (
        typeof historySectionId === "string" &&
        validSectionIds.has(historySectionId)
      ) {
        if (historySectionId !== activeSectionId) {
          showSection(historySectionId);
        }
      } else {
        replaceHistorySection(activeSectionId);
      }
      // Non-section fragments (e.g. the sidebar #official-references shortcut)
      // reveal their target without switching the active workspace section.
      revealShortcutTarget(hashTargetId);
    }
    refreshWorksheetScrollHint();
  });

  paymentForm.addEventListener("submit", (event) => {
    event.preventDefault();
    handleCalculate();
  });

  console.log("FinalPay HK initialized successfully.");
}

initializeApp();
