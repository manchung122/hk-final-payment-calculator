import { buildFinalPaymentResult } from "./application/result-builder.js";
import { initializeFormControls } from "./ui/form-controls.js";
import { readFormData } from "./ui/input-reader.js";
import { initializeOtherPayments } from "./ui/other-payments.js";
import {
  renderCalculationFailure,
  renderCalculationResult,
  renderStaleResult,
} from "./ui/result-renderer.js";
import {
  getInputRevisionTracker,
  initializeVerificationProgress,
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

const defaultSection = "employment";

const validSectionIds = new Set(workspaceSections.map((section) => section.id));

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
// Calculate & Stale Result Control
// ========================================

let hasDisplayedResult = false;

function handleCalculate() {
  const revisionTracker = getInputRevisionTracker();
  const snapshotRevision = revisionTracker.getRevision();

  try {
    const snapshot = readFormData();
    const result = buildFinalPaymentResult(snapshot, {
      inputRevision: snapshotRevision,
      revisionTracker,
    });
    hasDisplayedResult = true;
    renderCalculationResult(result, snapshot, { revisionTracker });
  } catch (error) {
    hasDisplayedResult = true;
    renderCalculationFailure(
      error instanceof Error
        ? error.message
        : "Calculation failed unexpectedly. No payment total is shown.",
    );
  }
}

// ========================================
// Initialise Application
// ========================================

function initializeApp() {
  showSection(getCurrentSection());

  initializeFormControls();
  initializeOtherPayments();
  initializeVerificationProgress();

  const revisionTracker = getInputRevisionTracker();
  revisionTracker.subscribe(({ invalidated }) => {
    if (invalidated || hasDisplayedResult) {
      hasDisplayedResult = false;
      renderStaleResult();
    }
  });

  calculateButton.addEventListener("click", handleCalculate);
  calculateButton.disabled = false;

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
