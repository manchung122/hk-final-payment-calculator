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

function isNoticeVerified() {
  const party = getValue("notice-paying-party");

  if (party === "none") {
    return isChecked("notice-verified");
  }

  if (party === "employer") {
    const unit = getValue("notice-period-unit");
    const noticeGiven = getValue("notice-given");

    return (
      ["months", "days", "weeks"].includes(unit) &&
      ["yes", "no"].includes(noticeGiven) &&
      isChecked("notice-verified") &&
      isChecked("notice-wages-verified")
    );
  }

  return false;
}

function isAnnualLeaveVerified() {
  return (
    isChecked("leave-entitlement-verified") && isChecked("leave-wages-verified")
  );
}

function isOtherPaymentsVerified() {
  return isChecked("other-payments-verified");
}

function isReviewClear() {
  const fields = [
    "severance-review",
    "long-service-review",
    "end-of-year-review",
    "additional-entitlements-review",
    "deductions-review",
    "tax-clearance",
    "special-circumstances",
  ];

  return fields.every((id) => {
    return getValue(id) === "no";
  });
}

// ========================================
// Update Verification Progress
// ========================================

function updateVerificationProgress() {
  const verificationStates = [
    isEmploymentVerified(),
    isSalaryVerified(),
    isNoticeVerified(),
    isAnnualLeaveVerified(),
    isOtherPaymentsVerified(),
    isReviewClear(),
  ];

  const verifiedCount = verificationStates.filter(Boolean).length;

  getField("verification-progress").value = verifiedCount;

  getField("progress-text").textContent =
    `${verifiedCount} of 6 sections confirmed`;
}

// ========================================
// Invalidate Verification
// ========================================

function invalidateAnnualLeave() {
  getField("leave-entitlement-verified").checked = false;
  getField("leave-wages-verified").checked = false;
}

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

  if (isDataField) {
    if (field.closest("#employment")) {
      invalidateEmploymentDependencies();
    }

    if (field.closest("#annual-leave")) {
      invalidateAnnualLeave();
    }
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
