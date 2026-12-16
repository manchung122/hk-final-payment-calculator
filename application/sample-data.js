// Independent reusable synthetic sample fixture (F021 — UAT001).
// Pure data module decoupled from DOM. Fictional employee data only.

export const UAT001_SAMPLE_CASE_ID = "UAT001";

export const SAMPLE_DATA_NOTICE =
  "Synthetic Sample Data (UAT001) — fictional employee data for demonstration and testing only; not a real payroll case.";

export function createUat001SampleFixture() {
  return {
    caseId: UAT001_SAMPLE_CASE_ID,
    isSyntheticSample: true,
    notice: SAMPLE_DATA_NOTICE,
    employment: {
      startDate: "2024-01-01",
      terminationDate: "2026-12-15",
      terminationReason: "termination",
      probationStatus: "no",
      continuousContractStatus: "yes",
      verified: true,
    },
    salary: {
      monthlyBasicSalary: "20000",
      finalPayrollMonth: "2026-12",
      payrollPeriod: "partial",
      prorationMethod: "fixed-30",
      payableDays: "15",
      prorationDivisor: "30",
      prorationBasis: "",
      salaryAlreadyPaid: "2000",
      previousOutstandingWages: "1000",
      prorationVerified: true,
      verified: true,
      noOverlapVerified: true,
    },
    noticeDetails: {
      payingParty: "employer",
      noticeGiven: "yes",
      noticeDate: "2026-12-01",
      noticePeriodUnit: "months",
      outstandingNoticeMonths: "1",
      normallyPayableDays: "",
      averageMonthlyWages: "21000",
      averageDailyWages: "",
      verified: true,
      basisVerified: false,
      wagesVerified: true,
    },
    annualLeave: {
      accruedStatutoryDays: "3",
      proRataStatutoryDays: "2",
      statutoryDailyRate: "690",
      entitlementVerified: true,
      wagesVerified: true,
      noOverlapVerified: true,
      contractualLeaveDays: "1",
      contractualDailyRate: "650",
      contractualEntitlementVerified: true,
      contractualRateVerified: true,
    },
    otherPayments: {
      items: [
        { name: "Commission", amount: "1500", verified: true },
        { name: "Bonus", amount: "2000", verified: true },
      ],
      verified: true,
      duplicatesVerified: false,
      noCoreOverlapVerified: true,
    },
    review: {
      severancePayment: "no",
      longServicePayment: "no",
      endOfYearPayment: "no",
      otherEntitlements: "no",
      deductions: "no",
      taxClearance: "no",
      specialCircumstances: "no",
    },
  };
}
