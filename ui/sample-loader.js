import { syncFormControls } from "./form-controls.js";
import {
  addOtherPaymentRow,
  clearOtherPayments,
  updateOtherPaymentsControls,
} from "./other-payments.js";

function setValue(root, id, value) {
  const el = root.getElementById(id);
  if (el) {
    el.value = value ?? "";
  }
}

function setChecked(root, id, checked) {
  const el = root.getElementById(id);
  if (el) {
    el.checked = checked === true;
  }
}

// Populates the live form from a synthetic sample fixture without bypassing
// validation or injecting any precomputed Result Object.
export function applySampleFixtureToForm(fixture, { root = document } = {}) {
  const form = root.getElementById("final-payment-form");
  if (!form || !fixture) {
    return false;
  }

  // Wipe prior form state and dynamic rows first so repeated loads never duplicate rows.
  form.reset();
  clearOtherPayments();

  const { employment, salary, noticeDetails, annualLeave, otherPayments, review } = fixture;

  // 01. Employment
  setValue(root, "employment-start", employment.startDate);
  setValue(root, "termination-date", employment.terminationDate);
  setValue(root, "termination-reason", employment.terminationReason);
  setValue(root, "probation-status", employment.probationStatus);
  setValue(root, "continuous-contract", employment.continuousContractStatus);

  // 02. Salary
  setValue(root, "monthly-basic-salary", salary.monthlyBasicSalary);
  setValue(root, "final-payroll-month", salary.finalPayrollMonth);
  setValue(root, "payroll-period", salary.payrollPeriod);
  setValue(root, "proration-method", salary.prorationMethod);
  setValue(root, "payable-days", salary.payableDays);
  setValue(root, "proration-divisor", salary.prorationDivisor);
  setValue(root, "proration-basis", salary.prorationBasis);
  setValue(root, "salary-already-paid", salary.salaryAlreadyPaid);
  setValue(root, "previous-outstanding-wages", salary.previousOutstandingWages);

  // 03. PILON
  setValue(root, "notice-paying-party", noticeDetails.payingParty);
  setValue(root, "notice-given", noticeDetails.noticeGiven);
  setValue(root, "notice-date", noticeDetails.noticeDate);
  setValue(root, "notice-period-unit", noticeDetails.noticePeriodUnit);
  setValue(root, "outstanding-notice-months", noticeDetails.outstandingNoticeMonths);
  setValue(root, "normally-payable-days", noticeDetails.normallyPayableDays);
  setValue(root, "average-monthly-wages", noticeDetails.averageMonthlyWages);
  setValue(root, "notice-average-daily-wages", noticeDetails.averageDailyWages);

  // 04. Annual Leave
  setValue(root, "accrued-statutory-days", annualLeave.accruedStatutoryDays);
  setValue(root, "pro-rata-statutory-days", annualLeave.proRataStatutoryDays);
  setValue(root, "leave-average-daily-wages", annualLeave.statutoryDailyRate);
  setValue(root, "contractual-leave-days", annualLeave.contractualLeaveDays);
  setValue(root, "contractual-daily-rate", annualLeave.contractualDailyRate);

  // Synchronize conditional visibility & disabled flags before setting checkboxes.
  syncFormControls();

  // 05. Other Payments
  for (const item of otherPayments.items) {
    addOtherPaymentRow({
      name: item.name,
      amount: item.amount,
      verified: item.verified,
      focus: false,
    });
  }
  updateOtherPaymentsControls();

  // Verification checkboxes (from synthetic fixture only; blank form defaults unchanged).
  setChecked(root, "employment-verified", employment.verified);
  setChecked(root, "proration-verified", salary.prorationVerified);
  setChecked(root, "salary-verified", salary.verified);
  setChecked(root, "salary-overlap-verified", salary.noOverlapVerified);
  setChecked(root, "notice-verified", noticeDetails.verified);
  setChecked(root, "notice-basis-verified", noticeDetails.basisVerified);
  setChecked(root, "notice-wages-verified", noticeDetails.wagesVerified);
  setChecked(root, "leave-entitlement-verified", annualLeave.entitlementVerified);
  setChecked(root, "leave-wages-verified", annualLeave.wagesVerified);
  setChecked(root, "leave-overlap-verified", annualLeave.noOverlapVerified);
  setChecked(root, "contractual-leave-verified", annualLeave.contractualEntitlementVerified);
  setChecked(root, "contractual-rate-verified", annualLeave.contractualRateVerified);
  setChecked(root, "other-payments-verified", otherPayments.verified);
  setChecked(root, "other-payments-overlap-verified", otherPayments.noCoreOverlapVerified);
  setChecked(root, "other-payments-duplicates-verified", otherPayments.duplicatesVerified);

  // 06. Review Checklist
  setValue(root, "severance-review", review.severancePayment);
  setValue(root, "long-service-review", review.longServicePayment);
  setValue(root, "end-of-year-review", review.endOfYearPayment);
  setValue(root, "additional-entitlements-review", review.otherEntitlements);
  setValue(root, "deductions-review", review.deductions);
  setValue(root, "tax-clearance", review.taxClearance);
  setValue(root, "special-circumstances", review.specialCircumstances);

  // Final sync to refresh reference guidance banners.
  syncFormControls();

  return true;
}
