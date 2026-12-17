import { createDomainErrorDescriptor } from "../i18n/messages.js";
import {
  calculateContractualLeavePayment,
  calculateStatutoryLeavePayment,
} from "../modules/annual-leave.js";
import { createValidation, paymentValidationResult } from "./validation-helpers.js";

function validateLeaveLine({
  item, days, rate, rateRaw, rateField, rateKey, entitlementVerified, entitlementField,
  rateVerified, rateVerificationField, checkRange,
}, options) {
  const { issues, addIssue, validateNumber } = createValidation(options);
  const calculationInput = {};
  let hasPayableDays = false;
  let allDaysValid = true;

  for (const { field, key, value, raw } of days) {
    if (validateNumber(item, field, value, "ERR003", raw)) {
      if (value > 0) {
        hasPayableDays = true;
      }
    } else {
      allDaysValid = false;
    }
    calculationInput[key] = value;
  }

  if (entitlementVerified !== true) {
    addIssue(item, entitlementField, "review", "Verify the annual leave entitlement and days.",
      { code: "W004", scope: "entitlement", messageKey: "validation.leave.entitlementUnverified" });
  }

  if (hasPayableDays) {
    const rateValid = validateNumber(item, rateField, rate, "ERR003", rateRaw);
    if (rateValid && rate === 0) {
      addIssue(item, rateField, "review", "Verify the applicable rate for the positive leave days.",
        { scope: "entitlement", messageKey: "validation.leave.zeroRateForPositiveDays" });
    }
    if (rateVerified !== true) {
      addIssue(item, rateVerificationField, "review", "Verify the applicable daily rate.",
        {
          ...(item === "statutoryLeave" && { code: "W003" }),
          scope: "entitlement",
          messageKey: "validation.leave.rateUnverified",
        });
    }
    // S6-M03: Shared Entry & Calculate range/overflow check using core leave calculator.
    if (allDaysValid && rateValid && rate > 0) {
      try {
        checkRange({ ...calculationInput, [rateKey]: rate });
      } catch (error) {
        if (error instanceof RangeError) {
          const descriptor = createDomainErrorDescriptor(error);
          addIssue(item, rateField, "error", descriptor.message, {
            code: "ERR003",
            messageKey: descriptor.messageKey,
            ...(descriptor.messageParams ? { messageParams: descriptor.messageParams } : {}),
          });
        } else {
          throw error;
        }
      }
    }
  }

  calculationInput[rateKey] = hasPayableDays ? rate : null;
  return paymentValidationResult(issues, calculationInput);
}

export function validateAnnualLeave({ annualLeave }, options) {
  const raw = annualLeave.numericInputText ?? {};
  return {
    statutoryLeave: validateLeaveLine({
      item: "statutoryLeave",
      days: [
        {
          field: "accrued-statutory-days",
          key: "accruedStatutoryDays",
          value: annualLeave.accruedStatutoryDays,
          raw: raw.accruedStatutoryDays,
        },
        {
          field: "pro-rata-statutory-days",
          key: "proRataStatutoryDays",
          value: annualLeave.proRataStatutoryDays,
          raw: raw.proRataStatutoryDays,
        },
      ],
      rate: annualLeave.statutoryDailyRate,
      rateRaw: raw.statutoryDailyRate,
      rateField: "leave-average-daily-wages",
      rateKey: "statutoryDailyRate",
      entitlementVerified: annualLeave.entitlementVerified,
      entitlementField: "leave-entitlement-verified",
      rateVerified: annualLeave.wagesVerified,
      rateVerificationField: "leave-wages-verified",
      checkRange: calculateStatutoryLeavePayment,
    }, options),
    contractualLeave: validateLeaveLine({
      item: "contractualLeave",
      days: [
        {
          field: "contractual-leave-days",
          key: "contractualLeaveDays",
          value: annualLeave.contractualLeaveDays,
          raw: raw.contractualLeaveDays,
        },
      ],
      rate: annualLeave.contractualDailyRate,
      rateRaw: raw.contractualDailyRate,
      rateField: "contractual-daily-rate",
      rateKey: "contractualDailyRate",
      entitlementVerified: annualLeave.contractualEntitlementVerified,
      entitlementField: "contractual-leave-verified",
      rateVerified: annualLeave.contractualRateVerified,
      rateVerificationField: "contractual-rate-verified",
      checkRange: calculateContractualLeavePayment,
    }, options),
  };
}
