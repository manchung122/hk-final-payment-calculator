import { toRoundedCents, fromCents } from "./money.js";

import { validateNonNegativeNumber } from "./validation.js";

export function calculateOtherPayments(payments) {
  if (!Array.isArray(payments)) {
    throw new TypeError("Other payments must be an array.");
  }

  let totalCents = 0;

  const paymentItems = Array.from(payments, (payment) => {
    if (
      payment === null ||
      typeof payment !== "object" ||
      Array.isArray(payment)
    ) {
      throw new TypeError("Invalid payment item.");
    }

    const { name, amount } = payment;

    if (typeof name !== "string" || name.trim() === "") {
      throw new TypeError("Payment description is required.");
    }

    validateNonNegativeNumber(amount, "Payment amount");

    const amountInCents = toRoundedCents(amount);

    totalCents += amountInCents;

    if (!Number.isSafeInteger(totalCents)) {
      const error = new RangeError("Total payments exceed the supported range.");
      error.errorKey = "domain.otherPayments.exceedsRange";
      throw error;
    }

    return {
      name: name.trim(),
      amount: fromCents(amountInCents),
    };
  });

  return {
    paymentItems,
    totalOtherPayments: fromCents(totalCents),
  };
}
