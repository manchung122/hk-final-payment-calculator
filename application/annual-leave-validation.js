import { createValidation, paymentValidationResult } from "./validation-helpers.js";

function validateLeaveLine({
  item, days, rate, rateField, rateKey, entitlementVerified, entitlementField,
  rateVerified, rateVerificationField,
}, options) {
  const { issues, addIssue, validateNumber } = createValidation(options);
  const calculationInput = {};
  let hasPayableDays = false;

  for (const { field, key, value } of days) {
    if (validateNumber(item, field, value) && value > 0) {
      hasPayableDays = true;
    }
    calculationInput[key] = value;
  }

  if (entitlementVerified !== true) {
    addIssue(item, entitlementField, "review", "Verify the annual leave entitlement and days.",
      { code: "W004", scope: "entitlement" });
  }

  if (hasPayableDays) {
    if (validateNumber(item, rateField, rate) && rate === 0) {
      addIssue(item, rateField, "review", "Verify the applicable rate for the positive leave days.",
        { scope: "entitlement" });
    }
    if (rateVerified !== true) {
      addIssue(item, rateVerificationField, "review", "Verify the applicable daily rate.",
        { ...(item === "statutoryLeave" && { code: "W003" }), scope: "entitlement" });
    }
  }

  calculationInput[rateKey] = hasPayableDays ? rate : null;
  return paymentValidationResult(issues, calculationInput);
}

export function validateAnnualLeave({ annualLeave }, options) {
  return {
    statutoryLeave: validateLeaveLine({
      item: "statutoryLeave",
      days: [
        { field: "accrued-statutory-days", key: "accruedStatutoryDays", value: annualLeave.accruedStatutoryDays },
        { field: "pro-rata-statutory-days", key: "proRataStatutoryDays", value: annualLeave.proRataStatutoryDays },
      ],
      rate: annualLeave.statutoryDailyRate,
      rateField: "leave-average-daily-wages",
      rateKey: "statutoryDailyRate",
      entitlementVerified: annualLeave.entitlementVerified,
      entitlementField: "leave-entitlement-verified",
      rateVerified: annualLeave.wagesVerified,
      rateVerificationField: "leave-wages-verified",
    }, options),
    contractualLeave: validateLeaveLine({
      item: "contractualLeave",
      days: [
        { field: "contractual-leave-days", key: "contractualLeaveDays", value: annualLeave.contractualLeaveDays },
      ],
      rate: annualLeave.contractualDailyRate,
      rateField: "contractual-daily-rate",
      rateKey: "contractualDailyRate",
      entitlementVerified: annualLeave.contractualEntitlementVerified,
      entitlementField: "contractual-leave-verified",
      rateVerified: annualLeave.contractualRateVerified,
      rateVerificationField: "contractual-rate-verified",
    }, options),
  };
}
