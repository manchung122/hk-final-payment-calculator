export function calculateOutstandingSalary(previousOutstandingWages) {
  if (!Number.isFinite(previousOutstandingWages)) {
    throw new TypeError("Previous outstanding wages must be a valid number.");
  }

  if (previousOutstandingWages < 0) {
    throw new RangeError("Previous outstanding wages cannot be negative.");
  }

  return previousOutstandingWages;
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

    salaryEntitlement = monthlyBasicSalary * (payableDays / prorationDivisor);
  }

  const entitlementInCents = toRoundedCents(salaryEntitlement);
  const paidInCents = toRoundedCents(salaryAlreadyPaid);

  if (paidInCents > entitlementInCents) {
    throw new RangeError(
      "Salary already paid exceeds entitlement. Manual review required.",
    );
  }

  return (entitlementInCents - paidInCents) / 100;
}

function validateNonNegativeNumber(value, fieldName) {
  if (!Number.isFinite(value)) {
    throw new TypeError(`${fieldName} must be a valid number.`);
  }

  if (value < 0) {
    throw new RangeError(`${fieldName} cannot be negative.`);
  }
}

function toRoundedCents(amount) {
  const scaledAmount = amount * 100;

  const roundedCents = Math.round(
    scaledAmount + Number.EPSILON * Math.abs(scaledAmount),
  );

  if (!Number.isSafeInteger(roundedCents)) {
    throw new RangeError("Amount exceeds the supported precision.");
  }

  return roundedCents;
}
