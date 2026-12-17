import {
  multiplyMoney,
  multiplyMoneyBySum,
  toRoundedCents,
  fromCents,
} from "./money.js";

import { validateNonNegativeNumber } from "./validation.js";

function validatePayableRate(rate, name) {
  validateNonNegativeNumber(rate, `${name} daily rate`);
  if (rate === 0) {
    const error = new RangeError(
      `Positive ${name.toLowerCase()} leave days require a verified positive daily rate. Manual review required.`,
    );
    error.errorKey =
      name === "Statutory"
        ? "domain.leave.statutoryRatePositive"
        : "domain.leave.contractualRatePositive";
    throw error;
  }
}

export function calculateStatutoryLeavePayment({
  accruedStatutoryDays,
  proRataStatutoryDays,
  statutoryDailyRate,
}) {
  validateNonNegativeNumber(
    accruedStatutoryDays,
    "Accrued statutory leave days",
  );

  validateNonNegativeNumber(
    proRataStatutoryDays,
    "Pro-rata statutory leave days",
  );

  if (accruedStatutoryDays === 0 && proRataStatutoryDays === 0) {
    return 0;
  }

  validatePayableRate(statutoryDailyRate, "Statutory");
  return multiplyMoneyBySum(statutoryDailyRate, [
    accruedStatutoryDays,
    proRataStatutoryDays,
  ]);
}

export function calculateContractualLeavePayment({ contractualLeaveDays, contractualDailyRate }) {
  validateNonNegativeNumber(contractualLeaveDays, "Contractual leave days");
  if (contractualLeaveDays === 0) {
    return 0;
  }

  validatePayableRate(contractualDailyRate, "Contractual");
  return multiplyMoney(contractualDailyRate, contractualLeaveDays);
}

export function calculateAnnualLeavePayment(input) {
  const statutoryLeavePayment = calculateStatutoryLeavePayment(input);
  const contractualLeavePayment = calculateContractualLeavePayment(input);

  const totalAnnualLeavePayment = fromCents(
    toRoundedCents(statutoryLeavePayment) +
      toRoundedCents(contractualLeavePayment),
  );

  return {
    statutoryLeavePayment,
    contractualLeavePayment,
    totalAnnualLeavePayment,
  };
}
