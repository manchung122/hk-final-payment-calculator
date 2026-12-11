import {
  multiplyMoney,
  multiplyMoneyBySum,
  toRoundedCents,
  fromCents,
} from "./money.js";

import { validateNonNegativeNumber } from "./validation.js";

export function calculateAnnualLeavePayment({
  accruedStatutoryDays,
  proRataStatutoryDays,
  statutoryDailyRate,
  contractualLeaveDays,
  contractualDailyRate,
}) {
  validateNonNegativeNumber(
    accruedStatutoryDays,
    "Accrued statutory leave days",
  );

  validateNonNegativeNumber(
    proRataStatutoryDays,
    "Pro-rata statutory leave days",
  );

  validateNonNegativeNumber(statutoryDailyRate, "Statutory daily rate");

  validateNonNegativeNumber(contractualLeaveDays, "Contractual leave days");

  validateNonNegativeNumber(contractualDailyRate, "Contractual daily rate");

  if (
    (accruedStatutoryDays > 0 || proRataStatutoryDays > 0) &&
    statutoryDailyRate === 0
  ) {
    throw new RangeError(
      "Positive statutory leave days require a verified positive daily rate. Manual review required.",
    );
  }

  if (contractualLeaveDays > 0 && contractualDailyRate === 0) {
    throw new RangeError(
      "Positive contractual leave days require a verified positive daily rate. Manual review required.",
    );
  }

  const statutoryLeavePayment = multiplyMoneyBySum(statutoryDailyRate, [
    accruedStatutoryDays,
    proRataStatutoryDays,
  ]);

  const contractualLeavePayment = multiplyMoney(
    contractualDailyRate,
    contractualLeaveDays,
  );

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
