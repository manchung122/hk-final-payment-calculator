export function readFormData(root = document) {
  function getField(id) {
    const field = root.getElementById(id);

    if (!field) {
      throw new Error(`Field not found: ${id}`);
    }

    return field;
  }

  function readText(id) {
    const field = getField(id);

    if (field.disabled) {
      return null;
    }

    return field.value.trim() || null;
  }

  function readNumberField(field) {
    if (field.disabled) {
      return null;
    }

    if (field.validity.badInput) {
      return NaN;
    }

    if (field.value === "") {
      return null;
    }

    return field.valueAsNumber;
  }

  function readNumber(id) {
    return readNumberField(getField(id));
  }

  function readCheckbox(id) {
    const field = getField(id);

    return !field.disabled && field.checked;
  }

  // Employment Information
  const employment = {
    startDate: readText("employment-start"),
    terminationDate: readText("termination-date"),
    terminationReason: readText("termination-reason"),
    probationStatus: readText("probation-status"),
    continuousContractStatus: readText("continuous-contract"),
    verified: readCheckbox("employment-verified"),
  };

  // Salary Information
  const salary = {
    monthlyBasicSalary: readNumber("monthly-basic-salary"),
    finalPayrollMonth: readText("final-payroll-month"),
    payrollPeriod: readText("payroll-period"),
    prorationMethod: readText("proration-method"),
    payableDays: readNumber("payable-days"),
    prorationDivisor: readNumber("proration-divisor"),
    salaryAlreadyPaid: readNumber("salary-already-paid"),
    previousOutstandingWages: readNumber("previous-outstanding-wages"),
    prorationVerified: readCheckbox("proration-verified"),
    verified: readCheckbox("salary-verified"),
  };

  // Payment in Lieu of Notice
  const notice = {
    payingParty: readText("notice-paying-party"),
    noticeGiven: readText("notice-given"),
    noticeDate: readText("notice-date"),
    noticePeriodUnit: readText("notice-period-unit"),
    outstandingNoticeMonths: readNumber("outstanding-notice-months"),
    normallyPayableDays: readNumber("normally-payable-days"),
    averageMonthlyWages: readNumber("average-monthly-wages"),
    averageDailyWages: readNumber("notice-average-daily-wages"),
    verified: readCheckbox("notice-verified"),
    wagesVerified: readCheckbox("notice-wages-verified"),
  };

  // Annual Leave
  const annualLeave = {
    accruedStatutoryDays: readNumber("accrued-statutory-days"),
    proRataStatutoryDays: readNumber("pro-rata-statutory-days"),
    statutoryDailyRate: readNumber("leave-average-daily-wages"),
    contractualLeaveDays: readNumber("contractual-leave-days"),
    contractualDailyRate: readNumber("contractual-daily-rate"),
    entitlementVerified: readCheckbox("leave-entitlement-verified"),
    wagesVerified: readCheckbox("leave-wages-verified"),
  };

  // Other Payments
  const paymentRows = getField("other-payment-items").querySelectorAll(
    ".other-payment-row",
  );

  const otherPayments = {
    items: Array.from(paymentRows, (row) => ({
      name: row.querySelector(".payment-name").value.trim(),
      amount: readNumberField(row.querySelector(".payment-amount")),
    })),
    verified: readCheckbox("other-payments-verified"),
  };

  // Review Checklist
  const review = {
    severancePayment: readText("severance-review"),
    longServicePayment: readText("long-service-review"),
    endOfYearPayment: readText("end-of-year-review"),
    otherEntitlements: readText("additional-entitlements-review"),
    deductions: readText("deductions-review"),
    taxClearance: readText("tax-clearance"),
    specialCircumstances: readText("special-circumstances"),
  };

  return {
    employment,
    salary,
    notice,
    annualLeave,
    otherPayments,
    review,
  };
}
