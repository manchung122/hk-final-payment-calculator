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
    const error = new RangeError(
      "Fractional or unsupported notice period requires manual review.",
    );
    error.errorKey = "domain.notice.unsupportedQuantity";
    throw error;
  }

  if (noticePeriodUnit === "months" && outstandingNoticePeriod === 0) {
    const error = new RangeError(
      "Outstanding notice months must be greater than zero.",
    );
    error.errorKey = "validation.notice.monthsPositive";
    throw error;
  }

  return multiplyMoney(averageWages, outstandingNoticePeriod);
}

function validateNoticePeriodUnit(unit) {
  const supportedUnits = ["months", "days", "weeks"];

  if (!supportedUnits.includes(unit)) {
    const error = new RangeError("Unsupported notice period unit.");
    error.errorKey = "domain.notice.unsupportedUnit";
    throw error;
  }
}
