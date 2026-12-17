// Shared date-only utilities decoupled from DOM and local timezones (S6-L02, Stage 6.2.7).
const MS_PER_DAY = 86400000;

const integerFormatter = new Intl.NumberFormat("en-HK", {
  maximumFractionDigits: 0,
});

function pad2(value) {
  return String(value).padStart(2, "0");
}

function pad4(value) {
  return String(value).padStart(4, "0");
}

export function isValidDateString(value) {
  if (
    typeof value !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(value) ||
    value.startsWith("0000")
  ) {
    return false;
  }

  const date = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function getDaysInMonth(year, month) {
  if (
    !Number.isInteger(year) ||
    year < 1 ||
    !Number.isInteger(month) ||
    month < 1 ||
    month > 12
  ) {
    return null;
  }
  const leapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const monthLengths = [31, leapYear ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return monthLengths[month - 1];
}

// Returns total inclusive calendar days between two YYYY-MM-DD dates, or null if invalid.
export function getInclusiveCalendarDays(startDate, endDate) {
  if (!isValidDateString(startDate) || !isValidDateString(endDate) || endDate < startDate) {
    return null;
  }

  const [sy, sm, sd] = startDate.split("-").map(Number);
  const [ey, em, ed] = endDate.split("-").map(Number);
  const startUtcDay = Math.floor(Date.UTC(sy, sm - 1, sd) / MS_PER_DAY);
  const endUtcDay = Math.floor(Date.UTC(ey, em - 1, ed) / MS_PER_DAY);
  return endUtcDay - startUtcDay + 1;
}

// Informational-only calendar-day service display; not a statutory service determination.
export function formatInformationalLengthOfService(startDate, endDate) {
  const days = getInclusiveCalendarDays(startDate, endDate);
  if (days === null) {
    return "—";
  }

  const unit = days === 1 ? "calendar day" : "calendar days";
  return `${integerFormatter.format(days)} ${unit} (informational only; not a statutory service determination)`;
}

// Pure date-only 12-calendar-month average wages reference period guide (Stage 6.2.7).
// Never fabricates a period when dates are missing, invalid, reversed, or in the same month.
export function getAverageWagesReferencePeriod(startDate, referenceDate) {
  if (!isValidDateString(referenceDate)) {
    return {
      status: "manualReview",
      referenceDate: null,
      periodStart: null,
      periodEnd: null,
      isShorterPeriod: false,
      reason: "invalidReferenceDate",
      message:
        "Valid reference date required to determine the 12-month average wages reference period. Verify manually.",
    };
  }

  if (startDate == null || startDate === "") {
    return {
      status: "manualReview",
      referenceDate,
      periodStart: null,
      periodEnd: null,
      isShorterPeriod: false,
      reason: "missingStartDate",
      message:
        "Employment start date is required to determine the average wages reference period. Verify manually.",
    };
  }

  if (!isValidDateString(startDate)) {
    return {
      status: "manualReview",
      referenceDate,
      periodStart: null,
      periodEnd: null,
      isShorterPeriod: false,
      reason: "invalidStartDate",
      message:
        "Valid employment start date is required to determine the average wages reference period. Verify manually.",
    };
  }

  if (referenceDate < startDate) {
    return {
      status: "manualReview",
      referenceDate: null,
      periodStart: null,
      periodEnd: null,
      isShorterPeriod: false,
      reason: "referenceDateBeforeStartDate",
      message:
        "Reference date precedes employment start date. Resolve date discrepancy and verify manually.",
    };
  }

  const [refYear, refMonth] = referenceDate.split("-").map(Number);
  const windowStartYear = refYear - 1;
  if (windowStartYear < 1) {
    return {
      status: "manualReview",
      referenceDate,
      periodStart: null,
      periodEnd: null,
      isShorterPeriod: false,
      reason: "unsupportedYearRange",
      message:
        "Reference period falls outside supported calendar years. Verify manually.",
    };
  }

  const windowStart = `${pad4(windowStartYear)}-${pad2(refMonth)}-01`;
  const endYear = refMonth === 1 ? refYear - 1 : refYear;
  const endMonth = refMonth === 1 ? 12 : refMonth - 1;
  const endDay = getDaysInMonth(endYear, endMonth);
  const windowEnd = `${pad4(endYear)}-${pad2(endMonth)}-${pad2(endDay)}`;

  if (startDate > windowEnd) {
    return {
      status: "manualReview",
      referenceDate,
      periodStart: null,
      periodEnd: null,
      isShorterPeriod: true,
      reason: "noPrecedingCalendarMonthPeriod",
      message:
        "No preceding full calendar-month period exists (employment started in the same month as the reference date). Verify shorter-period average wages manually.",
    };
  }

  if (startDate > windowStart) {
    return {
      status: "available",
      referenceDate,
      periodStart: startDate,
      periodEnd: windowEnd,
      isShorterPeriod: true,
      reason: "shorterEmploymentPeriod",
      message: `Shorter employment period (${startDate} to ${windowEnd}, under 12 full calendar months before the reference month). Verify actual shorter-period cut-off, wages and disregarding provisions manually.`,
    };
  }

  return {
    status: "available",
    referenceDate,
    periodStart: windowStart,
    periodEnd: windowEnd,
    isShorterPeriod: false,
    reason: "full12CalendarMonths",
    message: `12 full calendar months preceding the reference month (${windowStart} to ${windowEnd}). Informational guide only; verify applicable wages and disregarding provisions manually.`,
  };
}

export function getPilonAverageWagesReference({
  startDate = null,
  terminationDate = null,
  payingParty = null,
  noticeGiven = null,
  noticeDate = null,
} = {}) {
  if (payingParty === "none" || payingParty === "employee") {
    return {
      status: "notApplicable",
      referenceDate: null,
      referenceDateSource: null,
      referenceDateLabel: null,
      ruleCode: null,
      payingParty,
      periodStart: null,
      periodEnd: null,
      isShorterPeriod: false,
      reason: "pilonNotApplicable",
      message:
        payingParty === "employee"
          ? "Not applicable to employer-payable PILON (employee-payable notice is flagged for deduction review)."
          : "Not applicable (no employer-payable PILON).",
    };
  }

  if (payingParty !== "employer") {
    return {
      status: "manualReview",
      referenceDate: null,
      referenceDateSource: null,
      referenceDateLabel: null,
      periodStart: null,
      periodEnd: null,
      isShorterPeriod: false,
      reason: "payingPartyUnconfirmed",
      message:
        "Confirm paying party before determining the PILON average wages reference period.",
    };
  }

  if (noticeGiven === "yes") {
    const label = "Notice Given Date";
    if (!isValidDateString(noticeDate)) {
      return {
        status: "manualReview",
        referenceDate: null,
        referenceDateSource: "noticeDate",
        referenceDateLabel: label,
        periodStart: null,
        periodEnd: null,
        isShorterPeriod: false,
        reason: "invalidNoticeDate",
        message:
          "Enter a valid Notice Date to display the PILON reference period. Verify manually.",
      };
    }

    if (isValidDateString(terminationDate) && noticeDate > terminationDate) {
      return {
        status: "manualReview",
        referenceDate: null,
        referenceDateSource: "noticeDate",
        referenceDateLabel: label,
        periodStart: null,
        periodEnd: null,
        isShorterPeriod: false,
        reason: "noticeDateAfterTerminationDate",
        message:
          "Notice Date cannot be after Termination Date. Resolve the date error and verify manually.",
      };
    }

    const period = getAverageWagesReferencePeriod(startDate, noticeDate);
    return {
      ...period,
      referenceDateSource: "noticeDate",
      referenceDateLabel: label,
      ruleCode: null,
    };
  }

  if (noticeGiven === "no") {
    const label = "Employment Termination Date (BR014)";
    if (!isValidDateString(terminationDate)) {
      return {
        status: "manualReview",
        referenceDate: null,
        referenceDateSource: "terminationDate",
        referenceDateLabel: label,
        ruleCode: "BR014",
        periodStart: null,
        periodEnd: null,
        isShorterPeriod: false,
        reason: "invalidTerminationDate",
        message:
          "Enter a valid Termination Date to display the no-notice PILON reference period (BR014). Verify manually.",
      };
    }

    const period = getAverageWagesReferencePeriod(startDate, terminationDate);
    return {
      ...period,
      referenceDateSource: "terminationDate",
      referenceDateLabel: label,
      ruleCode: "BR014",
      message:
        period.status === "available"
          ? `${period.message} No-notice reference date uses Termination Date (BR014 — supported by official guidance; HR basis confirmation and legal review still required).`
          : period.message,
    };
  }

  return {
    status: "manualReview",
    referenceDate: null,
    referenceDateSource: null,
    referenceDateLabel: null,
    periodStart: null,
    periodEnd: null,
    isShorterPeriod: false,
    reason: "noticeGivenUnconfirmed",
    message:
      "Confirm whether notice was given to determine the PILON reference date and period.",
  };
}

export function getStatutoryLeaveAverageWagesReference({
  startDate = null,
  terminationDate = null,
  accruedStatutoryDays = null,
  proRataStatutoryDays = null,
  treatZeroDaysAsNotApplicable = false,
} = {}) {
  const label = "Employment Termination Date (BR021)";
  if (
    treatZeroDaysAsNotApplicable &&
    accruedStatutoryDays === 0 &&
    proRataStatutoryDays === 0
  ) {
    return {
      status: "notApplicable",
      referenceDate: isValidDateString(terminationDate) ? terminationDate : null,
      referenceDateSource: "terminationDate",
      referenceDateLabel: label,
      ruleCode: "BR021",
      periodStart: null,
      periodEnd: null,
      isShorterPeriod: false,
      reason: "zeroStatutoryLeaveDays",
      message: "Not required for verified zero statutory annual leave days.",
    };
  }

  if (!isValidDateString(terminationDate)) {
    return {
      status: "manualReview",
      referenceDate: null,
      referenceDateSource: "terminationDate",
      referenceDateLabel: label,
      ruleCode: "BR021",
      periodStart: null,
      periodEnd: null,
      isShorterPeriod: false,
      reason: "invalidTerminationDate",
      message:
        "Enter a valid Termination Date to display the Statutory Annual Leave reference period (BR021). Verify manually.",
    };
  }

  const period = getAverageWagesReferencePeriod(startDate, terminationDate);
  return {
    ...period,
    referenceDateSource: "terminationDate",
    referenceDateLabel: label,
    ruleCode: "BR021",
  };
}

export function formatAverageWagesReferenceText(referenceInfo) {
  if (!referenceInfo) {
    return "";
  }
  if (referenceInfo.status === "available") {
    const scopeLabel = referenceInfo.isShorterPeriod
      ? "shorter employment period"
      : "12 preceding full calendar months";
    return `Reference Date (${referenceInfo.referenceDateLabel}): ${referenceInfo.referenceDate} · Reference Period: ${referenceInfo.periodStart} to ${referenceInfo.periodEnd} (${scopeLabel}). Informational only; verify AMW/ADW and disregarding provisions manually.`;
  }
  if (referenceInfo.status === "notApplicable") {
    return `Average wages reference: ${referenceInfo.message}`;
  }
  const datePart =
    referenceInfo.referenceDate && referenceInfo.referenceDateLabel
      ? `${referenceInfo.referenceDateLabel}: ${referenceInfo.referenceDate} · `
      : "";
  return `Average wages reference (Manual Review): ${datePart}${referenceInfo.message}`;
}
