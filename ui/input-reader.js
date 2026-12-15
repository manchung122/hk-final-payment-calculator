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

  function readDateValue(id) {
    const field = getField(id);
    return !field.disabled && field.validity.badInput ? NaN : readText(id);
  }

  function readCurrencyFieldText(field) {
    return field.disabled || field.value === "" ? undefined : field.value;
  }

  function readCurrencyText(id) {
    return readCurrencyFieldText(getField(id));
  }

  function readCheckbox(id) {
    const field = getField(id);

    return !field.disabled && field.checked;
  }

  // Employment Information
  const employment = {
    startDate: readDateValue("employment-start"),
    terminationDate: readDateValue("termination-date"),
    terminationReason: readText("termination-reason"),
    probationStatus: readText("probation-status"),
    continuousContractStatus: readText("continuous-contract"),
    verified: readCheckbox("employment-verified"),
  };

  // Salary Information
  const salary = {
    monthlyBasicSalary: readNumber("monthly-basic-salary"),
    finalPayrollMonth: readDateValue("final-payroll-month"),
    payrollPeriod: readText("payroll-period"),
    prorationMethod: readText("proration-method"),
    prorationBasis: readText("proration-basis"),
    payableDays: readNumber("payable-days"),
    prorationDivisor: readNumber("proration-divisor"),
    salaryAlreadyPaid: readNumber("salary-already-paid"),
    previousOutstandingWages: readNumber("previous-outstanding-wages"),
    currencyInputText: {
      monthlyBasicSalary: readCurrencyText("monthly-basic-salary"),
      salaryAlreadyPaid: readCurrencyText("salary-already-paid"),
      previousOutstandingWages: readCurrencyText("previous-outstanding-wages"),
    },
    numericInputText: {
      payableDays: readCurrencyText("payable-days"),
      prorationDivisor: readCurrencyText("proration-divisor"),
    },
    prorationVerified: readCheckbox("proration-verified"),
    verified: readCheckbox("salary-verified"),
    noOverlapVerified: readCheckbox("salary-overlap-verified"),
  };

  // Payment in Lieu of Notice
  const notice = {
    payingParty: readText("notice-paying-party"),
    noticeGiven: readText("notice-given"),
    noticeDate: readDateValue("notice-date"),
    noticePeriodUnit: readText("notice-period-unit"),
    outstandingNoticeMonths: readNumber("outstanding-notice-months"),
    normallyPayableDays: readNumber("normally-payable-days"),
    averageMonthlyWages: readNumber("average-monthly-wages"),
    averageDailyWages: readNumber("notice-average-daily-wages"),
    numericInputText: {
      outstandingNoticeMonths: readCurrencyText("outstanding-notice-months"),
      normallyPayableDays: readCurrencyText("normally-payable-days"),
      averageMonthlyWages: readCurrencyText("average-monthly-wages"),
      averageDailyWages: readCurrencyText("notice-average-daily-wages"),
    },
    verified: readCheckbox("notice-verified"),
    wagesVerified: readCheckbox("notice-wages-verified"),
    basisVerified: readCheckbox("notice-basis-verified"),
  };

  // Annual Leave
  const annualLeave = {
    accruedStatutoryDays: readNumber("accrued-statutory-days"),
    proRataStatutoryDays: readNumber("pro-rata-statutory-days"),
    statutoryDailyRate: readNumber("leave-average-daily-wages"),
    contractualLeaveDays: readNumber("contractual-leave-days"),
    contractualDailyRate: readNumber("contractual-daily-rate"),
    numericInputText: {
      accruedStatutoryDays: readCurrencyText("accrued-statutory-days"),
      proRataStatutoryDays: readCurrencyText("pro-rata-statutory-days"),
      statutoryDailyRate: readCurrencyText("leave-average-daily-wages"),
      contractualLeaveDays: readCurrencyText("contractual-leave-days"),
      contractualDailyRate: readCurrencyText("contractual-daily-rate"),
    },
    entitlementVerified: readCheckbox("leave-entitlement-verified"),
    wagesVerified: readCheckbox("leave-wages-verified"),
    noOverlapVerified: readCheckbox("leave-overlap-verified"),
    contractualEntitlementVerified: readCheckbox("contractual-leave-verified"),
    contractualRateVerified: readCheckbox("contractual-rate-verified"),
  };

  // Other Payments
  const paymentRows = getField("other-payment-items").querySelectorAll(
    ".other-payment-row",
  );

  const otherPayments = {
    items: Array.from(paymentRows, (row) => {
      const amount = row.querySelector(".payment-amount");
      const verification = row.querySelector(".payment-verified");
      return {
        name: row.querySelector(".payment-name").value.trim(),
        amount: readNumberField(amount),
        amountText: readCurrencyFieldText(amount),
        verified: !verification.disabled && verification.checked,
      };
    }),
    verified: readCheckbox("other-payments-verified"),
    duplicatesVerified: readCheckbox("other-payments-duplicates-verified"),
    noCoreOverlapVerified: readCheckbox("other-payments-overlap-verified"),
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
