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
  const hasStatutoryDays = getField("accrued-statutory-days").valueAsNumber > 0 ||
    getField("pro-rata-statutory-days").valueAsNumber > 0;
  const hasContractualDays = getField("contractual-leave-days").valueAsNumber > 0;

  setFieldsVisibility(["leave-average-daily-wages", "leave-wages-verified"], hasStatutoryDays);
  setFieldsVisibility(["contractual-daily-rate", "contractual-rate-verified"], hasContractualDays);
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
    ["notice-verified", "notice-wages-verified", "notice-basis-verified"],
    updateNoticeFields,
  );

  bindSectionChanges(
    "statutory-leave",
    ["leave-entitlement-verified", "leave-wages-verified"],
    updateAnnualLeaveFields,
  );

  bindSectionChanges(
    "contractual-leave",
    ["contractual-leave-verified", "contractual-rate-verified"],
    updateAnnualLeaveFields,
  );

  updateSalaryFields();
  updateNoticeFields();
  updateAnnualLeaveFields();

  console.log("Dynamic Form Controls initialized successfully.");
}
