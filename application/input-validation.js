function isValidDate(value) {
  if (
    typeof value !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(value) ||
    value.startsWith("0000")
  ) {
    return false;
  }

  const date = new Date(`${value}T00:00:00Z`);

  return (
    Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value
  );
}

function isValidMonth(value) {
  return (
    typeof value === "string" &&
    /^\d{4}-(0[1-9]|1[0-2])$/.test(value) &&
    !value.startsWith("0000")
  );
}

function isNonNegativeNumber(value) {
  return Number.isFinite(value) && value >= 0;
}

// ========================================
// Employment and Salary Validation
// ========================================

export function validateEmploymentAndSalary(data) {
  const { employment, salary } = data;
  const issues = [];

  function addIssue(item, field, severity, message) {
    issues.push({
      item,
      field,
      severity,
      message,
    });
  }

  function validateDate(field, value) {
    if (value === null) {
      addIssue("employment", field, "review", "Date has not been provided.");
    } else if (!isValidDate(value)) {
      addIssue("employment", field, "error", "Invalid date.");
    }
  }

  function validateChoice(item, field, value, choices) {
    if (value === null) {
      addIssue(item, field, "review", "Selection is required.");
    } else if (!choices.includes(value)) {
      addIssue(item, field, "error", "Unsupported selection.");
    }
  }

  function validateNumber(item, field, value) {
    if (value === null) {
      addIssue(item, field, "review", "Value has not been provided.");
    } else if (!isNonNegativeNumber(value)) {
      addIssue(item, field, "error", "Value must be a non-negative number.");
    }
  }

  // ========================================
  // Employment Information
  // ========================================

  validateDate("employment-start", employment.startDate);

  validateDate("termination-date", employment.terminationDate);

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
    );
  }

  if (employment.continuousContractStatus === "unsure") {
    addIssue(
      "employment",
      "continuous-contract",
      "review",
      "Continuous contract status requires verification.",
    );
  }

  if (!employment.verified) {
    addIssue(
      "employment",
      "employment-verified",
      "review",
      "Employment information has not been verified.",
    );
  }

  // ========================================
  // F001 - Outstanding Salary
  // ========================================

  validateNumber(
    "outstandingSalary",
    "previous-outstanding-wages",
    salary.previousOutstandingWages,
  );

  // ========================================
  // F002 - Current Period Salary
  // ========================================

  validateNumber(
    "proratedSalary",
    "monthly-basic-salary",
    salary.monthlyBasicSalary,
  );

  validateNumber(
    "proratedSalary",
    "salary-already-paid",
    salary.salaryAlreadyPaid,
  );

  if (salary.finalPayrollMonth === null) {
    addIssue(
      "proratedSalary",
      "final-payroll-month",
      "review",
      "Final payroll month is required.",
    );
  } else if (!isValidMonth(salary.finalPayrollMonth)) {
    addIssue(
      "proratedSalary",
      "final-payroll-month",
      "error",
      "Invalid payroll month.",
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
    );
  }

  validateChoice("proratedSalary", "payroll-period", salary.payrollPeriod, [
    "full",
    "partial",
  ]);

  if (!salary.verified) {
    for (const item of ["outstandingSalary", "proratedSalary"]) {
      addIssue(
        item,
        "salary-verified",
        "review",
        "Salary information has not been verified.",
      );
    }
  }

  // ========================================
  // Partial Month Validation
  // ========================================

  if (salary.payrollPeriod === "partial") {
    validateChoice(
      "proratedSalary",
      "proration-method",
      salary.prorationMethod,
      ["calendar", "fixed-30", "working", "custom"],
    );

    validateNumber("proratedSalary", "payable-days", salary.payableDays);

    validateNumber(
      "proratedSalary",
      "proration-divisor",
      salary.prorationDivisor,
    );

    if (salary.prorationDivisor === 0) {
      addIssue(
        "proratedSalary",
        "proration-divisor",
        "error",
        "Proration divisor must be greater than zero.",
      );
    }

    if (
      isNonNegativeNumber(salary.payableDays) &&
      isNonNegativeNumber(salary.prorationDivisor) &&
      salary.payableDays > salary.prorationDivisor
    ) {
      addIssue(
        "proratedSalary",
        "payable-days",
        "error",
        "Payable days cannot exceed the divisor.",
      );
    }

    if (
      salary.prorationMethod === "fixed-30" &&
      isNonNegativeNumber(salary.prorationDivisor) &&
      salary.prorationDivisor !== 30
    ) {
      addIssue(
        "proratedSalary",
        "proration-divisor",
        "error",
        "Fixed 30 Days requires a divisor of 30.",
      );
    }

    if (!salary.prorationVerified) {
      addIssue(
        "proratedSalary",
        "proration-verified",
        "review",
        "Salary proration method requires verification.",
      );
    }
  }

  return issues;
}
