function getField(id) {
  const field = document.getElementById(id);

  if (!field) {
    throw new Error(`Field not found: ${id}`);
  }

  return field;
}

function getValue(id) {
  return getField(id).value;
}

function setFieldVisibility(id, isVisible) {
  const field = getField(id);

  const container = field.closest(".form-field, .verification");

  if (!container) {
    throw new Error(`Container not found: ${id}`);
  }

  container.hidden = !isVisible;
  field.disabled = !isVisible;
}

function setFieldsVisibility(ids, isVisible) {
  ids.forEach((id) => {
    setFieldVisibility(id, isVisible);
  });
}

// ========================================
// Salary Controls
// ========================================

function updateSalaryFields() {
  const isPartialMonth = getValue("payroll-period") === "partial";

  setFieldsVisibility(
    [
      "proration-method",
      "payable-days",
      "proration-divisor",
      "proration-verified",
    ],
    isPartialMonth,
  );
}

// ========================================
// PILON Controls
// ========================================

function updateNoticeFields() {
  const employerPays = getValue("notice-paying-party") === "employer";

  const noticeGiven = getValue("notice-given") === "yes";

  const noticeUnit = getValue("notice-period-unit");

  const usesMonthlyWages = noticeUnit === "months";

  const usesDailyWages = ["days", "weeks"].includes(noticeUnit);

  setFieldsVisibility(["notice-given", "notice-period-unit"], employerPays);

  setFieldVisibility("notice-date", employerPays && noticeGiven);

  setFieldsVisibility(
    ["outstanding-notice-months", "average-monthly-wages"],
    employerPays && usesMonthlyWages,
  );

  setFieldsVisibility(
    ["normally-payable-days", "notice-average-daily-wages"],
    employerPays && usesDailyWages,
  );

  setFieldVisibility(
    "notice-wages-verified",
    employerPays && (usesMonthlyWages || usesDailyWages),
  );
}

// ========================================
// Verification Controls
// ========================================

function clearVerification(ids) {
  ids.forEach((id) => {
    getField(id).checked = false;
  });
}

function bindSectionChanges(sectionId, verificationIds, updateFields) {
  const fields = getField(sectionId).querySelectorAll(
    'input:not([type="checkbox"]), select',
  );

  fields.forEach((field) => {
    function handleFieldChange() {
      clearVerification(verificationIds);
      updateFields();
    }

    field.addEventListener("input", handleFieldChange);

    field.addEventListener("change", handleFieldChange);
  });
}

// ========================================
// Initialisation
// ========================================

export function initializeFormControls() {
  bindSectionChanges(
    "salary",
    ["salary-verified", "proration-verified"],
    updateSalaryFields,
  );

  bindSectionChanges(
    "notice",
    ["notice-verified", "notice-wages-verified"],
    updateNoticeFields,
  );

  updateSalaryFields();
  updateNoticeFields();

  console.log("Dynamic Form Controls initialized successfully.");
}
