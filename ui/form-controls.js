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

  setFieldVisibility(
    "proration-basis",
    isPartialMonth && getValue("proration-method") === "custom",
  );

  setFieldVisibility(
    "salary-overlap-verified",
    getField("previous-outstanding-wages").valueAsNumber > 0,
  );
}

// ========================================
// PILON Controls
// ========================================

function updateNoticeFields() {
  const employerPays = getValue("notice-paying-party") === "employer";

  const noticeGiven = getValue("notice-given");

  const noticeUnit = getValue("notice-period-unit");

  const usesMonthlyWages = noticeUnit === "months";

  const usesDailyWages = ["days", "weeks"].includes(noticeUnit);

  setFieldsVisibility(["notice-given", "notice-period-unit"], employerPays);

  setFieldVisibility("notice-date", employerPays && noticeGiven === "yes");
  setFieldVisibility("notice-basis-verified", employerPays && noticeGiven === "no");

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
// Annual Leave Controls
// ========================================

function updateAnnualLeaveFields() {
  const accruedDays = getField("accrued-statutory-days").valueAsNumber;
  const proRataDays = getField("pro-rata-statutory-days").valueAsNumber;
  const hasStatutoryDays = accruedDays > 0 || proRataDays > 0;
  const hasBothStatutoryCategories = accruedDays > 0 && proRataDays > 0;
  const hasContractualDays = getField("contractual-leave-days").valueAsNumber > 0;

  setFieldsVisibility(["leave-average-daily-wages", "leave-wages-verified"], hasStatutoryDays);
  setFieldVisibility("leave-overlap-verified", hasBothStatutoryCategories);
  setFieldsVisibility(["contractual-daily-rate", "contractual-rate-verified"], hasContractualDays);
}

// ========================================
// Field Visibility Bindings
// ========================================

function bindSectionVisibility(sectionId, updateFields) {
  const fields = getField(sectionId).querySelectorAll(
    'input:not([type="checkbox"]), select',
  );

  fields.forEach((field) => {
    field.addEventListener("input", updateFields);
    field.addEventListener("change", updateFields);
  });
}

export function syncFormControls() {
  updateSalaryFields();
  updateNoticeFields();
  updateAnnualLeaveFields();
}

// ========================================
// Initialisation
// ========================================

export function initializeFormControls() {
  bindSectionVisibility("salary", updateSalaryFields);
  bindSectionVisibility("notice", updateNoticeFields);
  bindSectionVisibility("statutory-leave", updateAnnualLeaveFields);
  bindSectionVisibility("contractual-leave", updateAnnualLeaveFields);

  syncFormControls();

  console.log("Dynamic Form Controls initialized successfully.");
}
