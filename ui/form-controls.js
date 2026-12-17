import { formatLocalizedAverageWagesReference } from "../i18n/messages.js";
import {
  getPilonAverageWagesReference,
  getStatutoryLeaveAverageWagesReference,
} from "../modules/date-utils.js";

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
// Average Wages Reference Guidance (Stage 6.2.7)
// ========================================

let lastReferenceGuidance = {
  pilonRef: null,
  leaveRef: null,
};

function renderReferenceGuidance() {
  const noticeGuideEl = document.getElementById("notice-reference-guidance");
  if (noticeGuideEl && lastReferenceGuidance.pilonRef) {
    noticeGuideEl.textContent = formatLocalizedAverageWagesReference(
      lastReferenceGuidance.pilonRef,
    );
  }

  const leaveGuideEl = document.getElementById("leave-reference-guidance");
  if (leaveGuideEl && lastReferenceGuidance.leaveRef) {
    leaveGuideEl.textContent = formatLocalizedAverageWagesReference(
      lastReferenceGuidance.leaveRef,
    );
  }
}

export function refreshReferenceGuidanceLocalization() {
  renderReferenceGuidance();
}

function updateReferenceGuidance() {
  const startDate = document.getElementById("employment-start")?.value || null;
  const terminationDate = document.getElementById("termination-date")?.value || null;

  const pilonRef = document.getElementById("notice-reference-guidance")
    ? getPilonAverageWagesReference({
        startDate,
        terminationDate,
        payingParty: document.getElementById("notice-paying-party")?.value || null,
        noticeGiven: document.getElementById("notice-given")?.value || null,
        noticeDate: document.getElementById("notice-date")?.value || null,
      })
    : null;

  let leaveRef = null;
  if (document.getElementById("leave-reference-guidance")) {
    const accruedEl = document.getElementById("accrued-statutory-days");
    const proRataEl = document.getElementById("pro-rata-statutory-days");
    const accruedIsZero = accruedEl && accruedEl.value !== "" && accruedEl.valueAsNumber === 0;
    const proRataIsZero = proRataEl && proRataEl.value !== "" && proRataEl.valueAsNumber === 0;
    leaveRef = getStatutoryLeaveAverageWagesReference({
      startDate,
      terminationDate,
      accruedStatutoryDays: accruedIsZero ? 0 : null,
      proRataStatutoryDays: proRataIsZero ? 0 : null,
      treatZeroDaysAsNotApplicable: accruedIsZero && proRataIsZero,
    });
  }

  lastReferenceGuidance = { pilonRef, leaveRef };
  renderReferenceGuidance();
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
  updateReferenceGuidance();
}

// ========================================
// Initialisation
// ========================================

export function initializeFormControls() {
  bindSectionVisibility("employment", updateReferenceGuidance);
  bindSectionVisibility("salary", updateSalaryFields);
  bindSectionVisibility("notice", () => {
    updateNoticeFields();
    updateReferenceGuidance();
  });
  bindSectionVisibility("statutory-leave", () => {
    updateAnnualLeaveFields();
    updateReferenceGuidance();
  });
  bindSectionVisibility("contractual-leave", updateAnnualLeaveFields);

  syncFormControls();

  console.log("Dynamic Form Controls initialized successfully.");
}
