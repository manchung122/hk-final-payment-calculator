import {
  toRoundedCents,
  fromCents,
  prorateMoney,
  roundMoney,
} from "./money.js";

import { validateNonNegativeNumber } from "./validation.js";

export class SalaryOverpaymentError extends RangeError {
  constructor() {
    super("Salary already paid exceeds entitlement. Manual review required.");
    this.name = "SalaryOverpaymentError";
  }
}

export function calculateOutstandingSalary(previousOutstandingWages) {
  validateNonNegativeNumber(
    previousOutstandingWages,
    "Previous outstanding wages",
  );

  return roundMoney(previousOutstandingWages);
}

export function calculateProratedSalary({
  monthlyBasicSalary,
  isFullMonth,
  prorationDivisor,
  payableDays,
  salaryAlreadyPaid,
}) {
  validateNonNegativeNumber(monthlyBasicSalary, "Monthly basic salary");

  validateNonNegativeNumber(salaryAlreadyPaid, "Salary already paid");

  if (typeof isFullMonth !== "boolean") {
    throw new TypeError("Payroll period must be specified.");
  }

  let salaryEntitlement = monthlyBasicSalary;

  if (!isFullMonth) {
    validateNonNegativeNumber(prorationDivisor, "Proration divisor");

    validateNonNegativeNumber(payableDays, "Payable days");

    if (prorationDivisor === 0) {
      throw new RangeError("Proration divisor must be greater than zero.");
    }

    if (payableDays > prorationDivisor) {
      throw new RangeError("Payable days cannot exceed the divisor.");
    }

    salaryEntitlement = prorateMoney(
      monthlyBasicSalary,
      payableDays,
      prorationDivisor,
    );
  }

  const entitlementInCents = toRoundedCents(salaryEntitlement);

  const paidInCents = toRoundedCents(salaryAlreadyPaid);

  if (paidInCents > entitlementInCents) {
    throw new SalaryOverpaymentError();
  }

  return fromCents(entitlementInCents - paidInCents);
}
