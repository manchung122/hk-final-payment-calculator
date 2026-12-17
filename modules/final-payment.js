import { toRoundedCents, fromCents } from "./money.js";

import { validateNonNegativeNumber } from "./validation.js";

const PAYMENT_KEYS = [
  "outstandingSalary",
  "proratedSalary",
  "paymentInLieuOfNotice",
  "annualLeavePayment",
  "otherPayments",
];

export function calculateFinalPayment({
  payments,
  hasUnresolvedEntitlements,
  hasPendingDeductions,
}) {
  if (
    payments === null ||
    typeof payments !== "object" ||
    Array.isArray(payments)
  ) {
    throw new TypeError("Invalid payment information.");
  }

  if (
    typeof hasUnresolvedEntitlements !== "boolean" ||
    typeof hasPendingDeductions !== "boolean"
  ) {
    throw new TypeError("Review status must be specified.");
  }

  let totalCents = 0;
  const paymentItems = [];
  const unresolvedPaymentKeys = [];
  const warnings = [];

  for (const key of PAYMENT_KEYS) {
    const amount = payments[key];

    if (amount === null) {
      unresolvedPaymentKeys.push(key);

      paymentItems.push({
        key,
        amount: null,
      });

      continue;
    }

    validateNonNegativeNumber(amount, key);

    const amountInCents = toRoundedCents(amount);

    totalCents += amountInCents;

    if (!Number.isSafeInteger(totalCents)) {
      const error = new RangeError("Final payment exceeds the supported range.");
      error.errorKey = "domain.finalPayment.exceedsRange";
      throw error;
    }

    paymentItems.push({
      key,
      amount: fromCents(amountInCents),
    });
  }

  const isIncomplete =
    unresolvedPaymentKeys.length > 0 || hasUnresolvedEntitlements;

  if (unresolvedPaymentKeys.length > 0) {
    warnings.push("Some payment items are not verified or calculated.");
  }

  if (hasUnresolvedEntitlements) {
    warnings.push("Additional entitlements require manual review.");
  }

  if (hasPendingDeductions) {
    warnings.push("Deductions require manual review.");
  }

  const reviewRequired = isIncomplete || hasPendingDeductions;

  return {
    paymentItems,
    unresolvedPaymentKeys,
    totalAmount: fromCents(totalCents),
    totalType: isIncomplete ? "Calculated Subtotal" : "Gross Final Payment",
    status: reviewRequired ? "Review Required" : "Completed",
    warnings,
  };
}
