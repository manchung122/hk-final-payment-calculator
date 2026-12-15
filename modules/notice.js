import { multiplyMoney } from "./money.js";
import { validateNonNegativeNumber } from "./validation.js";

export function isSupportedNoticeQuantity(value) {
  return Number.isSafeInteger(value) && value >= 0;
}

export function calculatePaymentInLieuOfNotice({
  noticePeriodUnit,
  outstandingNoticePeriod,
  averageWages,
}) {
  validateNoticePeriodUnit(noticePeriodUnit);

  validateNonNegativeNumber(averageWages, "Average wages");

  validateNonNegativeNumber(
    outstandingNoticePeriod,
    "Outstanding notice period",
  );

  if (!isSupportedNoticeQuantity(outstandingNoticePeriod)) {
    throw new RangeError(
      "Fractional or unsupported notice period requires manual review.",
    );
  }

  if (noticePeriodUnit === "months" && outstandingNoticePeriod === 0) {
    throw new RangeError(
      "Outstanding notice months must be greater than zero.",
    );
  }

  return multiplyMoney(averageWages, outstandingNoticePeriod);
}

function validateNoticePeriodUnit(unit) {
  const supportedUnits = ["months", "days", "weeks"];

  if (!supportedUnits.includes(unit)) {
    throw new RangeError("Unsupported notice period unit.");
  }
}
