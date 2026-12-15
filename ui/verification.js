import { validateAnnualLeave } from "../application/annual-leave-validation.js";
import { validateNotice } from "../application/notice-validation.js";
import { validateOtherPayments } from "../application/other-payments-validation.js";
import { validateReviewChecklist } from "../application/review-validation.js";
import { readFormData } from "./input-reader.js";
import { renderOtherPaymentsDuplicateReview } from "./other-payments.js";

function getField(id) {
  return document.getElementById(id);
}

function isChecked(id) {
  return getField(id).checked;
}

function getValue(id) {
  return getField(id).value;
}

// ========================================
// Verification Rules
// ========================================

function isEmploymentVerified() {
  return isChecked("employment-verified");
}

function isSalaryVerified() {
  const period = getValue("payroll-period");

  if (period === "full") {
    return isChecked("salary-verified");
  }

  if (period === "partial") {
    return isChecked("salary-verified") && isChecked("proration-verified");
  }

  return false;
}

function isAnnualLeaveVerified(data) {
  const { statutoryLeave, contractualLeave } = validateAnnualLeave(data);
  return statutoryLeave.status === "valid" && contractualLeave.status === "valid";
}

// ========================================
// Update Verification Progress
// ========================================

function updateVerificationProgress() {
  const data = readFormData();
  const noticeResult = validateNotice(data);
  const otherPaymentsResult = validateOtherPayments(data);
  const reviewResult = validateReviewChecklist(data, { noticeResult });
  renderOtherPaymentsDuplicateReview(otherPaymentsResult);

  const verificationStates = [
    isEmploymentVerified(),
    isSalaryVerified(),
    noticeResult.issues.length === 0,
    isAnnualLeaveVerified(data),
    ["valid", "notApplicable"].includes(otherPaymentsResult.status),
    reviewResult.status === "valid",
  ];

  const verifiedCount = verificationStates.filter(Boolean).length;

  getField("verification-progress").value = verifiedCount;

  getField("progress-text").textContent =
    `${verifiedCount} of 6 sections confirmed`;
}

// ========================================
// Invalidate Verification
// ========================================

function invalidateEmploymentDependencies() {
  const form = getField("final-payment-form");

  const checkboxes = form.querySelectorAll(
    '.verification input[type="checkbox"]',
  );

  checkboxes.forEach((checkbox) => {
    checkbox.checked = false;
  });

  const reviewFields = getField("review").querySelectorAll("select");

  reviewFields.forEach((field) => {
    field.value = "unsure";
  });
}

function handleFieldChange(event) {
  const field = event.target;

  const isDataField = field.matches('input:not([type="checkbox"]), select');

  if (isDataField && field.closest("#employment")) {
    invalidateEmploymentDependencies();
  }

  updateVerificationProgress();
}

// ========================================
// Initialisation
// ========================================

export function initializeVerificationProgress() {
  const form = getField("final-payment-form");

  form.addEventListener("input", handleFieldChange);

  form.addEventListener("change", handleFieldChange);

  form.addEventListener("click", (event) => {
    if (event.target.closest("#add-payment, .remove-payment")) {
      updateVerificationProgress();
    }
  });

  updateVerificationProgress();

  console.log("Verification Progress initialized successfully.");
}
