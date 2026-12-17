import { createDomainErrorDescriptor } from "../i18n/messages.js";
import {
  calculatePaymentInLieuOfNotice,
  isSupportedNoticeQuantity,
} from "../modules/notice.js";
import { createValidation, isValidDate, paymentValidationResult } from "./validation-helpers.js";

export function validateNotice({ notice, employment }, options) {
  const { issues, addIssue, validateChoice, validateDate, validateNumber } =
    createValidation(options);
  const item = "employerPilon";

  function review(field, message, details) {
    addIssue(item, field, "review", message, { scope: "entitlement", ...details });
  }

  if (notice.payingParty == null || notice.payingParty === "unsure") {
    review("notice-paying-party", "Confirm whether payment in lieu of notice applies.", {
      messageKey: "validation.notice.payingPartyUnconfirmed",
    });
    return paymentValidationResult(issues, null);
  }

  if (!validateChoice(item, "notice-paying-party", notice.payingParty, ["employer", "employee", "none"])) {
    return paymentValidationResult(issues, null);
  }

  if (notice.verified !== true) {
    review("notice-verified", "Verify the notice entitlement and paying party.", {
      messageKey: "validation.notice.unverified",
    });
  }

  if (notice.payingParty === "employee") {
    addIssue(item, "notice-paying-party", "review",
      "Employee-payable notice requires deduction review. No automatic deduction is made.",
      { code: "W006", scope: "deduction", messageKey: "validation.notice.employeePayable" });
  }

  if (notice.payingParty !== "employer") {
    return paymentValidationResult(issues, null, { notApplicable: true });
  }

  const hasTerminationDate = validateDate(item, "termination-date", employment.terminationDate);
  validateChoice(item, "notice-given", notice.noticeGiven, ["yes", "no", "unsure"]);

  if (notice.noticeGiven === "yes") {
    const hasNoticeDate = validateDate(item, "notice-date", notice.noticeDate);
    if (hasNoticeDate && hasTerminationDate && notice.noticeDate > employment.terminationDate) {
      addIssue(item, "notice-date", "error", "Notice date cannot be after the termination date.",
        { code: "ERR001", messageKey: "validation.notice.dateAfterTermination" });
    } else if (hasNoticeDate && isValidDate(employment.startDate) && notice.noticeDate < employment.startDate) {
      review(
        "notice-date",
        "Notice date is before employment start date. Manual entitlement review required.",
        { reason: "noticeDateBeforeStartDate", messageKey: "validation.notice.dateBeforeStart" },
      );
    }
  } else if (notice.noticeGiven === "no" && notice.basisVerified !== true) {
    review("notice-basis-verified", "HR must verify the applicable calculation basis when no notice was given.", {
      messageKey: "validation.notice.noNoticeBasisUnverified",
    });
  } else if (notice.noticeGiven === "unsure") {
    review("notice-given", "Confirm whether notice was given.", {
      messageKey: "validation.notice.noticeGivenUnconfirmed",
    });
  }

  const { noticePeriodUnit } = notice;
  if (!validateChoice(item, "notice-period-unit", noticePeriodUnit, ["months", "days", "weeks"])) {
    return paymentValidationResult(issues, null);
  }

  const isMonthly = noticePeriodUnit === "months";
  const quantityField = isMonthly ? "outstanding-notice-months" : "normally-payable-days";
  const wageField = isMonthly ? "average-monthly-wages" : "notice-average-daily-wages";
  const outstandingNoticePeriod = isMonthly ? notice.outstandingNoticeMonths : notice.normallyPayableDays;
  const averageWages = isMonthly ? notice.averageMonthlyWages : notice.averageDailyWages;
  const rawQuantity = isMonthly
    ? notice.numericInputText?.outstandingNoticeMonths
    : notice.numericInputText?.normallyPayableDays;
  const rawWages = isMonthly
    ? notice.numericInputText?.averageMonthlyWages
    : notice.numericInputText?.averageDailyWages;

  const hasQuantity = validateNumber(item, quantityField, outstandingNoticePeriod, "ERR003", rawQuantity);
  const hasWages = validateNumber(item, wageField, averageWages, "ERR003", rawWages);

  const quantitySupported =
    hasQuantity &&
    !(isMonthly && outstandingNoticePeriod === 0) &&
    isSupportedNoticeQuantity(outstandingNoticePeriod);

  if (hasQuantity && isMonthly && outstandingNoticePeriod === 0) {
    addIssue(item, quantityField, "error", "Outstanding notice months must be greater than zero.",
      { code: "ERR003", messageKey: "validation.notice.monthsPositive" });
  } else if (hasQuantity && !isSupportedNoticeQuantity(outstandingNoticePeriod)) {
    review(quantityField, "Fractional or unsupported notice quantities require manual review.", {
      messageKey: "validation.notice.unsupportedQuantity",
    });
  }

  // S6-M03: Shared Entry & Calculate range/overflow validation via core calculator.
  if (quantitySupported && hasWages) {
    try {
      calculatePaymentInLieuOfNotice({
        noticePeriodUnit,
        outstandingNoticePeriod,
        averageWages,
      });
    } catch (error) {
      if (error instanceof RangeError) {
        const descriptor = createDomainErrorDescriptor(error);
        addIssue(item, wageField, "error", descriptor.message, {
          code: "ERR003",
          messageKey: descriptor.messageKey,
          ...(descriptor.messageParams ? { messageParams: descriptor.messageParams } : {}),
        });
      } else {
        throw error;
      }
    }
  }

  if (hasWages && hasQuantity && outstandingNoticePeriod > 0 && averageWages === 0) {
    review(wageField, "Verify the applicable average wages for the positive notice quantity.", {
      messageKey: "validation.notice.zeroWagesForPositiveQuantity",
    });
  }
  if (notice.wagesVerified !== true) {
    review("notice-wages-verified", "Verify the applicable average wages.", {
      code: "W003",
      messageKey: "validation.notice.wagesUnverified",
    });
  }

  return paymentValidationResult(issues, {
    noticePeriodUnit,
    outstandingNoticePeriod,
    averageWages,
  });
}
