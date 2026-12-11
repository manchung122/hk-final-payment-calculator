import { initializeFormControls } from "./ui/form-controls.js";

import { initializeOtherPayments } from "./ui/other-payments.js";

import { initializeVerificationProgress } from "./ui/verification.js";

// ========================================
// Application Navigation
// ========================================

const navigationLinks = [...document.querySelectorAll(".sidebar nav a")];

const workspaceSections = [
  ...document.querySelectorAll(".workspace .form-section"),
];

const paymentForm = document.getElementById("final-payment-form");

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
// Initialise Application
// ========================================

function initializeApp() {
  showSection(getCurrentSection());

  initializeFormControls();
  initializeOtherPayments();
  initializeVerificationProgress();

  window.addEventListener("hashchange", () => {
    showSection(getCurrentSection());
    window.scrollTo(0, 0);
  });

  paymentForm.addEventListener("submit", (event) => {
    event.preventDefault();
  });

  console.log("FinalPay HK initialized successfully.");
}

initializeApp();
