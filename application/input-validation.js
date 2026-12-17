import { createDomainErrorDescriptor } from "../i18n/messages.js";
import { getDaysInMonth } from "../modules/date-utils.js";
import {
  calculateProratedSalary,
  SalaryOverpaymentError,
} from "../modules/salary.js";
import { toRoundedCents } from "../modules/money.js";
import { createValidation, isValidDate, isNonNegativeNumber } from "./validation-helpers.js";

function isValidMonth(value) {
  return (
    typeof value === "string" &&
    /^\d{4}-(0[1-9]|1[0-2])$/.test(value) &&
    !value.startsWith("0000")
  );
}

export function getCalendarDays(payrollMonth) {
  if (!isValidMonth(payrollMonth)) {
    return null;
  }

  const [year, month] = payrollMonth.split("-").map(Number);
  return getDaysInMonth(year, month);
}

// Date-only inclusive calendar-day intersection between [startDate, terminationDate]
// and the specified YYYY-MM payroll month (S6-H02).
export function getEmployedCalendarDaysInMonth(startDate, terminationDate, payrollMonth) {
  const calendarDays = getCalendarDays(payrollMonth);
  if (
    calendarDays === null ||
    !isValidDate(startDate) ||
    !isValidDate(terminationDate) ||
    startDate > terminationDate
  ) {
    return null;
  }

  const monthStart = `${payrollMonth}-01`;
  const monthEnd = `${payrollMonth}-${String(calendarDays).padStart(2, "0")}`;
  const overlapStart = startDate > monthStart ? startDate : monthStart;
  const overlapEnd = terminationDate < monthEnd ? terminationDate : monthEnd;

  if (overlapStart > overlapEnd) {
    return 0;
  }

  const startDay = Number(overlapStart.slice(8, 10));
  const endDay = Number(overlapEnd.slice(8, 10));
  return endDay - startDay + 1;
}

// ========================================
// Employment and Salary Validation
// ========================================

export function validateEmploymentAndSalary(data, options) {
  const { employment, salary } = data;
  const { issues, addIssue, addMissing, validateDate, validateChoice, validateNumber, validateCurrency } =
    createValidation(options);

  // ========================================
  // Employment Information
  // ========================================

  validateDate("employment", "employment-start", employment.startDate);

  validateDate("employment", "termination-date", employment.terminationDate);

  if (
    isValidDate(employment.startDate) &&
    isValidDate(employment.terminationDate) &&
    employment.terminationDate < employment.startDate
  ) {
    addIssue(
      "employment",
      "termination-date",
      "error",
      "Termination date cannot precede employment start date.",
      { code: "ERR001", messageKey: "validation.employment.terminationBeforeStart" },
    );
  }

  validateChoice(
    "employment",
    "termination-reason",
    employment.terminationReason,
    [
      "resignation",
      "termination",
      "contract-expiry",
      "probation-termination",
      "other",
    ],
  );

  if (employment.terminationReason === "other") {
    addIssue(
      "employment",
      "termination-reason",
      "review",
      "Special termination circumstances require manual review.",
      { code: "W011", scope: "entitlement", messageKey: "validation.employment.specialCircumstances" },
    );
  }

  validateChoice("employment", "probation-status", employment.probationStatus, [
    "yes",
    "no",
    "unsure",
  ]);

  validateChoice(
    "employment",
    "continuous-contract",
    employment.continuousContractStatus,
    ["yes", "no", "unsure"],
  );

  if (employment.probationStatus === "unsure") {
    addIssue(
      "employment",
      "probation-status",
      "review",
      "Probation status requires verification.",
      { code: "W012", scope: "entitlement", messageKey: "validation.employment.probationUnsure" },
    );
  }

  if (employment.continuousContractStatus === "unsure") {
    addIssue(
      "employment",
      "continuous-contract",
      "review",
      "Continuous contract status requires verification.",
      {
        code: "W012",
        scope: "entitlement",
        messageKey: "validation.employment.continuousContractUnsure",
      },
    );
  }

  if (!employment.verified) {
    addIssue(
      "employment",
      "employment-verified",
      "review",
      "Employment information has not been verified.",
      { scope: "entitlement", messageKey: "validation.employment.unverified" },
    );
  }

  // ========================================
  // F001 - Outstanding Salary
  // ========================================

  const priorCents = validateCurrency(
    "outstandingSalary",
    "previous-outstanding-wages",
    salary.previousOutstandingWages,
    salary.currencyInputText?.previousOutstandingWages,
  );

  // ========================================
  // F002 - Current Period Salary
  // ========================================

  validateCurrency(
    "proratedSalary",
    "monthly-basic-salary",
    salary.monthlyBasicSalary,
    salary.currencyInputText?.monthlyBasicSalary,
  );

  validateCurrency(
    "proratedSalary",
    "salary-already-paid",
    salary.salaryAlreadyPaid,
    salary.currencyInputText?.salaryAlreadyPaid,
  );

  const calendarDays = getCalendarDays(salary.finalPayrollMonth);
  if (salary.finalPayrollMonth == null) {
    addMissing(
      "proratedSalary",
      "final-payroll-month",
      "Final payroll month is required.",
      { messageKey: "validation.salary.payrollMonthMissing" },
    );
  } else if (calendarDays === null) {
    addIssue(
      "proratedSalary",
      "final-payroll-month",
      "error",
      "Invalid payroll month. Use YYYY-MM format (e.g. 2026-12).",
      { messageKey: "validation.salary.payrollMonthInvalid" },
    );
  } else if (
    isValidDate(employment.terminationDate) &&
    salary.finalPayrollMonth !== employment.terminationDate.slice(0, 7)
  ) {
    addIssue(
      "proratedSalary",
      "final-payroll-month",
      "review",
      "Payroll month differs from termination month.",
      { code: "W018", scope: "entitlement", messageKey: "validation.salary.payrollMonthDiffers" },
    );
  }

  validateChoice("proratedSalary", "payroll-period", salary.payrollPeriod, [
    "full",
    "partial",
  ]);

  if (
    salary.payrollPeriod === "full" &&
    calendarDays !== null &&
    isValidDate(employment.startDate) &&
    isValidDate(employment.terminationDate) &&
    employment.startDate <= employment.terminationDate &&
    (employment.startDate > `${salary.finalPayrollMonth}-01` ||
      employment.terminationDate < `${salary.finalPayrollMonth}-${calendarDays}`)
  ) {
    addIssue(
      "proratedSalary",
      "payroll-period",
      "review",
      "Employment dates do not cover the selected full payroll month. Manual review required.",
      { code: "W018", scope: "entitlement", messageKey: "validation.salary.fullMonthNotCovered" },
    );
  }

  if (!salary.verified) {
    for (const item of ["outstandingSalary", "proratedSalary"]) {
      addIssue(
        item,
        "salary-verified",
        "review",
        "Salary information has not been verified.",
        { scope: "entitlement", messageKey: "validation.salary.unverified" },
      );
    }
  }

  // ========================================
  // Partial Month Validation
  // ========================================

  let effectiveDivisor = salary.prorationDivisor;
  if (salary.payrollPeriod === "partial") {
    validateChoice(
      "proratedSalary",
      "proration-method",
      salary.prorationMethod,
      ["calendar", "fixed-30", "working", "custom"],
    );

    validateNumber(
      "proratedSalary",
      "payable-days",
      salary.payableDays,
      "ERR004",
      salary.numericInputText?.payableDays,
    );

    const usesCalendar = salary.prorationMethod === "calendar";
    if (usesCalendar && effectiveDivisor == null) {
      effectiveDivisor = calendarDays;
    } else if (
      effectiveDivisor != null ||
      ["fixed-30", "working", "custom"].includes(salary.prorationMethod)
    ) {
      validateNumber(
        "proratedSalary",
        "proration-divisor",
        effectiveDivisor,
        "ERR004",
        salary.numericInputText?.prorationDivisor,
      );
    }

    const hasPositiveDivisor = Number.isFinite(effectiveDivisor) && effectiveDivisor > 0;
    if (effectiveDivisor === 0) {
      addIssue(
        "proratedSalary",
        "proration-divisor",
        "error",
        "Proration divisor must be greater than zero.",
        { code: "ERR004", messageKey: "validation.salary.divisorPositive" },
      );
    } else if (
      hasPositiveDivisor &&
      isNonNegativeNumber(salary.payableDays) &&
      salary.payableDays > effectiveDivisor
    ) {
      addIssue(
        "proratedSalary",
        "payable-days",
        "error",
        "Payable days cannot exceed the divisor.",
        { code: "ERR004", messageKey: "validation.salary.payableDaysExceedDivisor" },
      );
    }

    if (
      salary.prorationMethod === "fixed-30" &&
      hasPositiveDivisor &&
      effectiveDivisor !== 30
    ) {
      addIssue(
        "proratedSalary",
        "proration-divisor",
        "error",
        "Fixed 30 Days requires a divisor of 30.",
        { code: "ERR004", messageKey: "validation.salary.fixed30Divisor" },
      );
    }

    if (
      usesCalendar &&
      calendarDays !== null &&
      hasPositiveDivisor &&
      effectiveDivisor !== calendarDays
    ) {
      addIssue(
        "proratedSalary",
        "proration-divisor",
        "error",
        `Calendar Days requires a divisor of ${calendarDays} for the selected payroll month.`,
        {
          code: "ERR004",
          messageKey: "validation.salary.calendarDivisor",
          messageParams: { calendarDays },
        },
      );
    }

    // S6-H02: For Calendar Days when payroll month matches termination month,
    // payable days cannot exceed the inclusive employed calendar days in that month.
    if (
      usesCalendar &&
      calendarDays !== null &&
      isValidDate(employment.startDate) &&
      isValidDate(employment.terminationDate) &&
      employment.startDate <= employment.terminationDate &&
      salary.finalPayrollMonth === employment.terminationDate.slice(0, 7) &&
      isNonNegativeNumber(salary.payableDays) &&
      (!hasPositiveDivisor || salary.payableDays <= effectiveDivisor)
    ) {
      const employedDaysInMonth = getEmployedCalendarDaysInMonth(
        employment.startDate,
        employment.terminationDate,
        salary.finalPayrollMonth,
      );
      if (employedDaysInMonth !== null && salary.payableDays > employedDaysInMonth) {
        addIssue(
          "proratedSalary",
          "payable-days",
          "error",
          `Payable days cannot exceed the ${employedDaysInMonth} employed calendar day(s) in ${salary.finalPayrollMonth}.`,
          {
            code: "ERR004",
            messageKey: "validation.salary.payableDaysExceedEmployed",
            messageParams: {
              employedDays: employedDaysInMonth,
              payrollMonth: salary.finalPayrollMonth,
            },
          },
        );
      }
    }

    if (salary.prorationMethod === "custom") {
      const basis = salary.prorationBasis;
      if (basis == null || (typeof basis === "string" && !basis.trim())) {
        addMissing("proratedSalary", "proration-basis", "Custom calculation basis is required.", {
          messageKey: "validation.salary.customBasisMissing",
        });
      } else if (typeof basis !== "string") {
        addIssue("proratedSalary", "proration-basis", "error", "Invalid custom calculation basis.", {
          messageKey: "validation.salary.customBasisInvalid",
        });
      }
    }

    if (!salary.prorationVerified) {
      addIssue(
        "proratedSalary",
        "proration-verified",
        "review",
        "Verify the proration method and its basis, including company policy for Fixed 30 or HR-confirmed counts for Working Days.",
        { code: "W009", scope: "entitlement", messageKey: "validation.salary.prorationUnverified" },
      );
    }
  }

  const hasProratedSalaryBlocker = issues.some(
    ({ item, severity, code }) =>
      item === "proratedSalary" && (severity === "error" || code === "ERR002"),
  );
  const canCheckOverpayment =
    !hasProratedSalaryBlocker &&
    (salary.payrollPeriod === "full" ||
      (salary.payrollPeriod === "partial" &&
        Number.isFinite(effectiveDivisor) &&
        effectiveDivisor > 0 &&
        isNonNegativeNumber(salary.payableDays) &&
        salary.payableDays <= effectiveDivisor));

  if (canCheckOverpayment) {
    try {
      const finalSalaryAmount = calculateProratedSalary({
        monthlyBasicSalary: salary.monthlyBasicSalary,
        isFullMonth: salary.payrollPeriod === "full",
        prorationDivisor: effectiveDivisor,
        payableDays: salary.payableDays,
        salaryAlreadyPaid: salary.salaryAlreadyPaid,
      });
      // S6-M03: Shared range check for combined F001 + F002 within safe integer cents.
      if (
        priorCents !== null &&
        !Number.isSafeInteger(priorCents + toRoundedCents(finalSalaryAmount))
      ) {
        addIssue(
          "outstandingSalary",
          "previous-outstanding-wages",
          "error",
          "Combined salary amounts exceed the supported calculation range.",
          { code: "ERR003", messageKey: "validation.salary.combinedOverflow" },
        );
      }
    } catch (error) {
      if (error instanceof SalaryOverpaymentError) {
        const descriptor = createDomainErrorDescriptor(error, "domain.salary.overpayment");
        addIssue("proratedSalary", "salary-already-paid", "review", descriptor.message, {
          code: "W018",
          reason: "salaryOverpayment",
          scope: "entitlement",
          messageKey: descriptor.messageKey,
          ...(descriptor.messageParams ? { messageParams: descriptor.messageParams } : {}),
        });
      } else if (error instanceof RangeError) {
        const descriptor = createDomainErrorDescriptor(error);
        addIssue("proratedSalary", "monthly-basic-salary", "error", descriptor.message, {
          code: "ERR003",
          messageKey: descriptor.messageKey,
          ...(descriptor.messageParams ? { messageParams: descriptor.messageParams } : {}),
        });
      } else {
        throw error;
      }
    }
  }

  return issues;
}
