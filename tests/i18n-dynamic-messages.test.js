import { validateAnnualLeave } from "../application/annual-leave-validation.js";
import { validateCrossModuleOverlaps } from "../application/cross-module-validation.js";
import { validateEmploymentAndSalary } from "../application/input-validation.js";
import { validateNotice } from "../application/notice-validation.js";
import { validateOtherPayments } from "../application/other-payments-validation.js";
import { buildFinalPaymentResult } from "../application/result-builder.js";
import { validateReviewChecklist } from "../application/review-validation.js";
import { validateWorkspace } from "../application/validation-coordinator.js";
import { createValidation } from "../application/validation-helpers.js";
import { enHK } from "../i18n/en-hk.js";
import { MISSING_TRANSLATION_FALLBACK, setLocale, t } from "../i18n/index.js";
import {
  createDomainErrorDescriptor,
  formatLocalizedAverageWagesReference,
  formatLocalizedIssuePrefix,
  formatLocalizedIssueText,
  formatLocalizedLengthOfService,
  resolveLocalizedMessage,
} from "../i18n/messages.js";
import { zhHantHK } from "../i18n/zh-hant-hk.js";
import {
  calculateContractualLeavePayment,
  calculateStatutoryLeavePayment,
} from "../modules/annual-leave.js";
import {
  getPilonAverageWagesReference,
  getStatutoryLeaveAverageWagesReference,
} from "../modules/date-utils.js";
import { calculateFinalPayment } from "../modules/final-payment.js";
import { fromCents, prorateMoney, toRoundedCents } from "../modules/money.js";
import { calculatePaymentInLieuOfNotice } from "../modules/notice.js";
import { calculateOtherPayments } from "../modules/other-payments.js";
import { calculateProratedSalary, SalaryOverpaymentError } from "../modules/salary.js";
import { createTestSession } from "./test-utils.js";

const session = createTestSession();

function makeUat001Snapshot() {
  return {
    employment: {
      startDate: "2024-01-01",
      terminationDate: "2026-12-15",
      terminationReason: "termination",
      probationStatus: "no",
      continuousContractStatus: "yes",
      verified: true,
    },
    salary: {
      monthlyBasicSalary: 20000,
      finalPayrollMonth: "2026-12",
      payrollPeriod: "partial",
      prorationMethod: "fixed-30",
      payableDays: 15,
      prorationDivisor: 30,
      prorationBasis: null,
      salaryAlreadyPaid: 2000,
      previousOutstandingWages: 1000,
      prorationVerified: true,
      verified: true,
      noOverlapVerified: true,
    },
    notice: {
      payingParty: "employer",
      noticeGiven: "yes",
      noticeDate: "2026-12-01",
      noticePeriodUnit: "months",
      outstandingNoticeMonths: 1,
      normallyPayableDays: null,
      averageMonthlyWages: 21000,
      averageDailyWages: null,
      verified: true,
      basisVerified: false,
      wagesVerified: true,
    },
    annualLeave: {
      accruedStatutoryDays: 3,
      proRataStatutoryDays: 2,
      statutoryDailyRate: 690,
      entitlementVerified: true,
      wagesVerified: true,
      noOverlapVerified: true,
      contractualLeaveDays: 1,
      contractualDailyRate: 650,
      contractualEntitlementVerified: true,
      contractualRateVerified: true,
    },
    otherPayments: {
      items: [
        { name: "Commission", amount: 1500, verified: true },
        { name: "Bonus", amount: 2000, verified: true },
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

function captureThrown(fn) {
  try {
    fn();
    return null;
  } catch (error) {
    return error;
  }
}

function extractPlaceholders(str) {
  return [...new Set([...str.matchAll(/\{([a-zA-Z0-9_]+)\}/g)].map((m) => m[1]))].sort();
}

// DM85-01 — Validation helpers emit structured messageKeys for all helper paths
{
  const v = createValidation({ mode: "calculate" });
  v.validateDate("employment", "employment-start", null);
  v.validateDate("employment", "employment-start", "2026-02-30");
  v.validateChoice("employment", "termination-reason", null, ["resignation"]);
  v.validateChoice("employment", "termination-reason", "invalid", ["resignation"]);
  v.validateNumber("proratedSalary", "payable-days", null);
  v.validateNumber("proratedSalary", "payable-days", -1);
  v.validateNumber("proratedSalary", "payable-days", Number("690.00499999999999"), "ERR003", "690.00499999999999");
  v.validateCurrency("proratedSalary", "monthly-basic-salary", 10.123, "10.123");

  const expectedKeys = [
    "validation.common.dateMissing",
    "validation.common.dateInvalid",
    "validation.common.selectionRequired",
    "validation.common.selectionUnsupported",
    "validation.common.valueMissing",
    "validation.common.valueNonNegative",
    "validation.common.valuePrecisionExceeded",
    "validation.common.currencyInvalid",
  ];
  const actualKeys = v.issues.map((i) => i.messageKey);
  setLocale("zh-Hant-HK");
  const allLocalizedZh = v.issues.every((i) => {
    const text = formatLocalizedIssueText(i);
    return text.length > 0 && text !== MISSING_TRANSLATION_FALLBACK && text !== i.message;
  });
  setLocale("en-HK");
  const allMatchEn = v.issues.every((i) => formatLocalizedIssueText(i) === i.message);

  session.test(
    "DM85-01 - Validation helpers emit valid messageKeys resolving in both locales",
    JSON.stringify(actualKeys) === JSON.stringify(expectedKeys) && allLocalizedZh && allMatchEn,
  );
}

// DM85-02 — Employment & Salary validation variants including parameterized ERR004
{
  const issues1 = validateEmploymentAndSalary(
    {
      employment: {
        startDate: "2026-12-20",
        terminationDate: "2026-12-10",
        terminationReason: "other",
        probationStatus: "unsure",
        continuousContractStatus: "unsure",
        verified: false,
      },
      salary: {
        monthlyBasicSalary: 20000,
        finalPayrollMonth: "2026-11",
        payrollPeriod: "partial",
        prorationMethod: "calendar",
        payableDays: 10,
        prorationDivisor: 31,
        prorationBasis: null,
        salaryAlreadyPaid: 0,
        previousOutstandingWages: 0,
        prorationVerified: false,
        verified: false,
      },
    },
    { mode: "calculate" },
  );

  const issues2 = validateEmploymentAndSalary(
    {
      employment: {
        startDate: "2026-12-01",
        terminationDate: "2026-12-15",
        terminationReason: "resignation",
        probationStatus: "no",
        continuousContractStatus: "yes",
        verified: true,
      },
      salary: {
        monthlyBasicSalary: 20000,
        finalPayrollMonth: "2026-12",
        payrollPeriod: "partial",
        prorationMethod: "calendar",
        payableDays: 20,
        prorationDivisor: 31,
        prorationBasis: null,
        salaryAlreadyPaid: 0,
        previousOutstandingWages: 0,
        prorationVerified: true,
        verified: true,
      },
    },
    { mode: "calculate" },
  );

  const calDivIssue = issues1.find((i) => i.messageKey === "validation.salary.calendarDivisor");
  const empCapIssue = issues2.find((i) => i.messageKey === "validation.salary.payableDaysExceedEmployed");
  setLocale("zh-Hant-HK");
  const calZh = formatLocalizedIssueText(calDivIssue);
  const capZh = formatLocalizedIssueText(empCapIssue);
  setLocale("en-HK");

  session.test(
    "DM85-02 - Employment & Salary validation emit distinct keys and interpolate parameters",
    Boolean(calDivIssue) &&
      calDivIssue.messageParams?.calendarDays === 30 &&
      calZh.includes("30") &&
      Boolean(empCapIssue) &&
      empCapIssue.messageParams?.employedDays === 15 &&
      empCapIssue.messageParams?.payrollMonth === "2026-12" &&
      capZh.includes("2026-12") &&
      capZh.includes("15") &&
      issues1.some((i) => i.code === "ERR001" && i.messageKey === "validation.employment.terminationBeforeStart") &&
      issues1.some((i) => i.code === "W011" && i.messageKey === "validation.employment.specialCircumstances") &&
      issues1.some((i) => i.code === "W012" && i.messageKey === "validation.employment.probationUnsure") &&
      issues1.some((i) => i.code === "W012" && i.messageKey === "validation.employment.continuousContractUnsure") &&
      issues1.some((i) => i.code === "W009" && i.messageKey === "validation.salary.prorationUnverified"),
  );
}

// DM85-03 — Notice / PILON validation variants
{
  const empRes = validateNotice(
    {
      employment: { startDate: "2025-01-01", terminationDate: "2026-12-15" },
      notice: { payingParty: "employee", verified: false },
    },
    { mode: "calculate" },
  );
  const beforeStartRes = validateNotice(
    {
      employment: { startDate: "2025-06-01", terminationDate: "2026-12-15" },
      notice: {
        payingParty: "employer",
        noticeGiven: "yes",
        noticeDate: "2025-05-01",
        noticePeriodUnit: "months",
        outstandingNoticeMonths: 1.5,
        averageMonthlyWages: 0,
        verified: true,
        wagesVerified: false,
      },
    },
    { mode: "calculate" },
  );
  const noNoticeRes = validateNotice(
    {
      employment: { startDate: "2025-01-01", terminationDate: "2026-12-15" },
      notice: {
        payingParty: "employer",
        noticeGiven: "no",
        noticePeriodUnit: "months",
        outstandingNoticeMonths: 0,
        averageMonthlyWages: 20000,
        verified: true,
        basisVerified: false,
        wagesVerified: true,
      },
    },
    { mode: "calculate" },
  );

  const all = [...empRes.issues, ...beforeStartRes.issues, ...noNoticeRes.issues];
  session.test(
    "DM85-03 - Notice validation covers W006, W003, ERR003, noticeDateBeforeStart and no-notice basis",
    empRes.issues.some((i) => i.code === "W006" && i.messageKey === "validation.notice.employeePayable") &&
      beforeStartRes.issues.some((i) => i.messageKey === "validation.notice.dateBeforeStart") &&
      beforeStartRes.issues.some((i) => i.messageKey === "validation.notice.unsupportedQuantity") &&
      beforeStartRes.issues.some((i) => i.messageKey === "validation.notice.zeroWagesForPositiveQuantity") &&
      beforeStartRes.issues.some((i) => i.code === "W003" && i.messageKey === "validation.notice.wagesUnverified") &&
      noNoticeRes.issues.some((i) => i.messageKey === "validation.notice.noNoticeBasisUnverified") &&
      noNoticeRes.issues.some((i) => i.code === "ERR003" && i.messageKey === "validation.notice.monthsPositive") &&
      all.every((i) => typeof i.messageKey === "string" && Object.hasOwn(zhHantHK, i.messageKey)),
  );
}

// DM85-04 — Annual Leave validation variants
{
  const res = validateAnnualLeave(
    {
      annualLeave: {
        accruedStatutoryDays: 2,
        proRataStatutoryDays: 0,
        statutoryDailyRate: 0,
        entitlementVerified: false,
        wagesVerified: false,
        contractualLeaveDays: 1,
        contractualDailyRate: 1e14,
        contractualEntitlementVerified: true,
        contractualRateVerified: true,
      },
    },
    { mode: "calculate" },
  );
  const all = [...res.statutoryLeave.issues, ...res.contractualLeave.issues];
  session.test(
    "DM85-04 - Annual Leave validation covers W004, W003, zero rate and overflow domain error",
    res.statutoryLeave.issues.some((i) => i.code === "W004" && i.messageKey === "validation.leave.entitlementUnverified") &&
      res.statutoryLeave.issues.some((i) => i.messageKey === "validation.leave.zeroRateForPositiveDays") &&
      res.statutoryLeave.issues.some((i) => i.code === "W003" && i.messageKey === "validation.leave.rateUnverified") &&
      res.contractualLeave.issues.some((i) => i.code === "ERR003" && i.messageKey === "domain.money.exceedsPrecision") &&
      all.every((i) => typeof i.messageKey === "string" && Object.hasOwn(zhHantHK, i.messageKey)),
  );
}

// DM85-05 — Other Payments validation variants (W013, W014, per-row, empty, overflow)
{
  const emptyRes = validateOtherPayments(
    { otherPayments: { items: [], verified: false, duplicatesVerified: false } },
    { mode: "calculate" },
  );
  const dupRes = validateOtherPayments(
    {
      otherPayments: {
        items: [
          { name: "Bonus", amount: 1000, verified: true },
          { name: "bonus", amount: 1000, verified: true },
          { name: "Allowance", amount: 500, verified: false },
        ],
        verified: false,
        duplicatesVerified: false,
      },
    },
    { mode: "calculate" },
  );

  session.test(
    "DM85-05 - Other Payments validation distinguishes W013 none-due, W013 declared, W014 and per-row",
    emptyRes.issues.some((i) => i.code === "W013" && i.messageKey === "validation.otherPayments.confirmNoneDue") &&
      dupRes.issues.some((i) => i.code === "W014" && i.messageKey === "validation.otherPayments.duplicateReview") &&
      dupRes.issues.some((i) => i.messageKey === "validation.otherPayments.rowUnverified") &&
      dupRes.issues.some((i) => i.code === "W013" && i.messageKey === "validation.otherPayments.confirmAllDeclared"),
  );
}

// DM85-06 — Review Checklist validation emits all 14 distinct yes/confirm variants with stable scopes & codes
{
  const allYes = validateReviewChecklist(
    {
      review: {
        severancePayment: "yes",
        longServicePayment: "yes",
        endOfYearPayment: "yes",
        otherEntitlements: "yes",
        specialCircumstances: "yes",
        deductions: "yes",
        taxClearance: "yes",
      },
    },
    { mode: "calculate" },
  );
  const allUnsure = validateReviewChecklist(
    {
      review: {
        severancePayment: "unsure",
        longServicePayment: "unsure",
        endOfYearPayment: "unsure",
        otherEntitlements: "unsure",
        specialCircumstances: "unsure",
        deductions: "unsure",
        taxClearance: "unsure",
      },
    },
    { mode: "calculate" },
  );

  const uniqueKeys = new Set([...allYes.issues, ...allUnsure.issues].map((i) => i.messageKey));
  session.test(
    "DM85-06 - Review Checklist emits 14 distinct yes/confirm keys with stable codes & scopes",
    allYes.issues.length === 7 &&
      allUnsure.issues.length === 7 &&
      uniqueKeys.size === 14 &&
      [...uniqueKeys].every((k) => Object.hasOwn(enHK, k) && Object.hasOwn(zhHantHK, k)) &&
      allYes.issues.find((i) => i.code === "W001")?.scope === "entitlement" &&
      allYes.issues.find((i) => i.code === "W008")?.scope === "deduction" &&
      allYes.issues.find((i) => i.code === "W010")?.scope === "paymentRelease",
  );
}

// DM85-07 — Cross-module overlaps (W015, W016, W017)
{
  const overlapRes = validateCrossModuleOverlaps(
    {
      salary: { previousOutstandingWages: 500, noOverlapVerified: false },
      annualLeave: { accruedStatutoryDays: 2, proRataStatutoryDays: 1, noOverlapVerified: false },
      otherPayments: { items: [{ name: "Bonus", amount: 500 }], noCoreOverlapVerified: false },
    },
    { mode: "calculate" },
  );
  session.test(
    "DM85-07 - Cross-module overlaps emit W015, W016 and W017 messageKeys",
    overlapRes.issues.length === 3 &&
      overlapRes.issues.some((i) => i.code === "W015" && i.messageKey === "validation.overlap.salary") &&
      overlapRes.issues.some((i) => i.code === "W016" && i.messageKey === "validation.overlap.statutoryLeave") &&
      overlapRes.issues.some((i) => i.code === "W017" && i.messageKey === "validation.overlap.otherPayments"),
  );
}

// DM85-08 — Domain errors from pure calculation modules carry structured errorKey & preserve class
{
  const errors = [
    [captureThrown(() => calculateProratedSalary({ monthlyBasicSalary: 1000, isFullMonth: true, salaryAlreadyPaid: 1500 })), SalaryOverpaymentError, "domain.salary.overpayment"],
    [captureThrown(() => calculateProratedSalary({ monthlyBasicSalary: 1000, isFullMonth: false, prorationDivisor: 0, payableDays: 5, salaryAlreadyPaid: 0 })), RangeError, "validation.salary.divisorPositive"],
    [captureThrown(() => calculateProratedSalary({ monthlyBasicSalary: 1000, isFullMonth: false, prorationDivisor: 10, payableDays: 12, salaryAlreadyPaid: 0 })), RangeError, "validation.salary.payableDaysExceedDivisor"],
    [captureThrown(() => toRoundedCents(1e14)), RangeError, "domain.money.exceedsPrecision"],
    [captureThrown(() => fromCents(Number.MAX_SAFE_INTEGER)), RangeError, "domain.money.centPrecisionOverflow"],
    [captureThrown(() => prorateMoney(100, 1, 0)), RangeError, "domain.money.divisorPositive"],
    [captureThrown(() => calculatePaymentInLieuOfNotice({ noticePeriodUnit: "months", outstandingNoticePeriod: 1.5, averageWages: 1000 })), RangeError, "domain.notice.unsupportedQuantity"],
    [captureThrown(() => calculatePaymentInLieuOfNotice({ noticePeriodUnit: "months", outstandingNoticePeriod: 0, averageWages: 1000 })), RangeError, "validation.notice.monthsPositive"],
    [captureThrown(() => calculatePaymentInLieuOfNotice({ noticePeriodUnit: "years", outstandingNoticePeriod: 1, averageWages: 1000 })), RangeError, "domain.notice.unsupportedUnit"],
    [captureThrown(() => calculateStatutoryLeavePayment({ accruedStatutoryDays: 2, proRataStatutoryDays: 0, statutoryDailyRate: 0 })), RangeError, "domain.leave.statutoryRatePositive"],
    [captureThrown(() => calculateContractualLeavePayment({ contractualLeaveDays: 1, contractualDailyRate: 0 })), RangeError, "domain.leave.contractualRatePositive"],
    [captureThrown(() => calculateOtherPayments([{ name: "A", amount: 90000000000000 }, { name: "B", amount: 90000000000000 }])), RangeError, "domain.otherPayments.exceedsRange"],
    [captureThrown(() => calculateFinalPayment({ payments: { outstandingSalary: 90000000000000, proratedSalary: 90000000000000 }, hasUnresolvedEntitlements: false, hasPendingDeductions: false })), RangeError, "domain.finalPayment.exceedsRange"],
  ];

  session.test(
    "DM85-08 - All user-facing module domain errors carry structured errorKey & preserve error class",
    errors.every(
      ([err, ErrClass, expectedKey]) =>
        err instanceof ErrClass &&
        err.errorKey === expectedKey &&
        Object.hasOwn(enHK, expectedKey) &&
        Object.hasOwn(zhHantHK, expectedKey),
    ),
  );
}

// DM85-09 — createDomainErrorDescriptor maps known & unknown RangeErrors safely
{
  const known = createDomainErrorDescriptor(new SalaryOverpaymentError());
  const unknown = createDomainErrorDescriptor(new RangeError("Synthetic custom range error"));
  setLocale("zh-Hant-HK");
  const knownZh = resolveLocalizedMessage(known);
  const unknownZh = resolveLocalizedMessage(unknown);
  setLocale("en-HK");

  session.test(
    "DM85-09 - Domain error descriptor localizes known and unknown RangeErrors cleanly",
    known.messageKey === "domain.salary.overpayment" &&
      knownZh === zhHantHK["domain.salary.overpayment"] &&
      unknown.messageKey === "domain.calculation.rangeError" &&
      unknownZh === zhHantHK["domain.calculation.rangeError"],
  );
}

// DM85-10 — Missing translation protection never replaces warnings/errors with "—"
{
  setLocale("zh-Hant-HK");
  const withFallbackMsg = resolveLocalizedMessage({
    messageKey: "missing.statutory.warning",
    message: "Important statutory warning must stay readable.",
  });
  const withoutMsg = resolveLocalizedMessage({ messageKey: "missing.key.noMessage" });
  setLocale("en-HK");

  session.test(
    "DM85-10 - Missing required translation never silently becomes a dash",
    withFallbackMsg === "Important statutory warning must stay readable." &&
      withoutMsg !== MISSING_TRANSLATION_FALLBACK &&
      withoutMsg === zhHantHK["error.technical.unexpected"],
  );
}

// DM85-11 — Issue prefix localization preserves canonical codes across all scopes
{
  setLocale("zh-Hant-HK");
  const errPrefix = formatLocalizedIssuePrefix({ severity: "error", code: "ERR001" });
  const entPrefix = formatLocalizedIssuePrefix({ severity: "review", scope: "entitlement", code: "W001" });
  const dedPrefix = formatLocalizedIssuePrefix({ severity: "review", scope: "deduction", code: "W006" });
  const relPrefix = formatLocalizedIssuePrefix({ severity: "review", scope: "paymentRelease", code: "W010" });
  const infoPrefix = formatLocalizedIssuePrefix({ severity: "info", scope: "informational", code: "W005" });
  setLocale("en-HK");
  const enErrPrefix = formatLocalizedIssuePrefix({ severity: "error", code: "ERR001" });

  session.test(
    "DM85-11 - Issue prefix localizes scope labels while keeping canonical codes invariant",
    errPrefix === "[錯誤 · ERR001] " &&
      entPrefix === "[權益覆核 · W001] " &&
      dedPrefix === "[扣減項目覆核 · W006] " &&
      relPrefix === "[付款發放條件覆核 · W010] " &&
      infoPrefix === "[資訊 · W005] " &&
      enErrPrefix === "[Error · ERR001] ",
  );
}

// DM85-12 — Dynamic Length of Service localization (singular, plural, invalid)
{
  setLocale("en-HK");
  const enOne = formatLocalizedLengthOfService("2026-12-15", "2026-12-15");
  const enMany = formatLocalizedLengthOfService("2024-01-01", "2026-12-15");
  const enInvalid = formatLocalizedLengthOfService("2026-12-16", "2026-12-15");

  setLocale("zh-Hant-HK");
  const zhOne = formatLocalizedLengthOfService("2026-12-15", "2026-12-15");
  const zhMany = formatLocalizedLengthOfService("2024-01-01", "2026-12-15");
  const zhInvalid = formatLocalizedLengthOfService(null, "2026-12-15");
  setLocale("en-HK");

  session.test(
    "DM85-12 - Length of Service localizes singular, plural and invalid cleanly",
    enOne.startsWith("1 calendar day (informational only") &&
      enMany.startsWith("1,080 calendar days (informational only") &&
      enInvalid === "—" &&
      zhOne === "1 個公曆日（僅供參考；不構成法定服務年期判定）" &&
      zhMany === "1,080 個公曆日（僅供參考；不構成法定服務年期判定）" &&
      zhInvalid === "—",
  );
}

// DM85-13 — Average wages reference guidance localizes all states from structured fields
{
  const pilonNotice = getPilonAverageWagesReference({
    startDate: "2024-01-01",
    terminationDate: "2026-12-15",
    payingParty: "employer",
    noticeGiven: "yes",
    noticeDate: "2026-12-01",
  });
  const pilonNoNotice = getPilonAverageWagesReference({
    startDate: "2026-06-15",
    terminationDate: "2026-12-15",
    payingParty: "employer",
    noticeGiven: "no",
  });
  const pilonEmployee = getPilonAverageWagesReference({ payingParty: "employee" });
  const leaveRef = getStatutoryLeaveAverageWagesReference({
    startDate: "2024-01-01",
    terminationDate: "2026-12-15",
  });
  const leaveZero = getStatutoryLeaveAverageWagesReference({
    startDate: "2024-01-01",
    terminationDate: "2026-12-15",
    accruedStatutoryDays: 0,
    proRataStatutoryDays: 0,
    treatZeroDaysAsNotApplicable: true,
  });
  const leaveInvalid = getStatutoryLeaveAverageWagesReference({
    startDate: "2024-01-01",
    terminationDate: null,
  });

  setLocale("zh-Hant-HK");
  const textsZh = [
    formatLocalizedAverageWagesReference(pilonNotice),
    formatLocalizedAverageWagesReference(pilonNoNotice),
    formatLocalizedAverageWagesReference(pilonEmployee),
    formatLocalizedAverageWagesReference(leaveRef),
    formatLocalizedAverageWagesReference(leaveZero),
    formatLocalizedAverageWagesReference(leaveInvalid),
  ];
  setLocale("en-HK");

  session.test(
    "DM85-13 - Average wages reference guidance localizes available, BR014, BR021, N/A and manual review",
    textsZh[0].includes("發出通知日期") &&
      textsZh[0].includes("2025-12-01 至 2026-11-30") &&
      textsZh[1].includes("BR014") &&
      textsZh[1].includes("較短受僱期間") &&
      textsZh[2].includes("扣減項目覆核") &&
      textsZh[3].includes("BR021") &&
      textsZh[4].includes("無須參考期間") &&
      textsZh[5].includes("須人工覆核"),
  );
}

// DM85-14 — UAT001 canonical Result Object is invariant across en-HK and zh-Hant-HK
{
  setLocale("en-HK");
  const resEn = buildFinalPaymentResult(makeUat001Snapshot(), { inputRevision: 7 });
  setLocale("zh-Hant-HK");
  const resZh = buildFinalPaymentResult(makeUat001Snapshot(), { inputRevision: 7 });
  setLocale("en-HK");

  session.test(
    "DM85-14 - UAT001 canonical result and HK$37,600.00 total are identical across locales",
    resEn.status === "completed" &&
      resEn.total.amount === 37600 &&
      JSON.stringify(resEn) === JSON.stringify(resZh),
  );
}

// DM85-15 — W001, W010, W011, W012 & ERR001 semantics invariant + Chinese messages resolved
{
  const w001Snap = makeUat001Snapshot();
  w001Snap.review.severancePayment = "yes";
  const w001Res = buildFinalPaymentResult(w001Snap, { inputRevision: 1 });

  const w010Snap = makeUat001Snapshot();
  w010Snap.review.taxClearance = "yes";
  const w010Res = buildFinalPaymentResult(w010Snap, { inputRevision: 1 });

  const w011Snap = makeUat001Snapshot();
  w011Snap.review.specialCircumstances = "yes";
  const w011Res = buildFinalPaymentResult(w011Snap, { inputRevision: 1 });

  const w012Snap = makeUat001Snapshot();
  w012Snap.employment.continuousContractStatus = "unsure";
  const w012Res = buildFinalPaymentResult(w012Snap, { inputRevision: 1 });

  const err001Snap = makeUat001Snapshot();
  err001Snap.employment.startDate = "2027-01-01";
  const err001Res = buildFinalPaymentResult(err001Snap, { inputRevision: 1 });

  setLocale("zh-Hant-HK");
  const w001Text = formatLocalizedIssueText(w001Res.issues.find((i) => i.code === "W001"));
  const w010Text = formatLocalizedIssueText(w010Res.issues.find((i) => i.code === "W010"));
  const w011Text = formatLocalizedIssueText(w011Res.issues.find((i) => i.code === "W011"));
  const w012Text = formatLocalizedIssueText(w012Res.issues.find((i) => i.code === "W012"));
  const err001Text = formatLocalizedIssueText(err001Res.issues.find((i) => i.code === "ERR001"));
  setLocale("en-HK");

  session.test(
    "DM85-15 - W001, W010, W011, W012 and ERR001 preserve canonical rules while localizing text",
    w001Res.status === "reviewRequired" &&
      w001Res.total.type === "calculatedSubtotal" &&
      w001Res.total.amount === 37600 &&
      w001Text.includes("遣散費") &&
      w010Res.status === "reviewRequired" &&
      w010Res.total.type === "grossFinalPayment" &&
      w010Res.total.amount === 37600 &&
      w010Text.includes("IR56G") &&
      w011Res.status === "reviewRequired" &&
      w011Res.total.amount === null &&
      w011Text.includes("特殊終止僱傭情況") &&
      w012Res.status === "reviewRequired" &&
      w012Res.total.type === "calculatedSubtotal" &&
      w012Res.total.amount === 12500 &&
      w012Text.includes("連續性合約") &&
      err001Res.status === "error" &&
      err001Res.total.amount === null &&
      err001Text.includes("離職日期不可早於入職日期"),
  );
}

// DM85-16 — Unexpected technical failures emit ERR_TECHNICAL with safe localized messageKey
{
  const techRes = buildFinalPaymentResult(makeUat001Snapshot(), {
    inputRevision: 1,
    calculators: {
      calculateOutstandingSalary() {
        throw new Error("INTERNAL_DB_SECRET_LEAK");
      },
    },
  });
  const techIssue = techRes.issues.find((i) => i.code === "ERR_TECHNICAL");
  setLocale("zh-Hant-HK");
  const techZh = formatLocalizedIssueText(techIssue);
  setLocale("en-HK");

  session.test(
    "DM85-16 - Technical errors produce safe localized messages without leaking internal error text",
    techRes.status === "error" &&
      techRes.hasTechnicalError === true &&
      techRes.total.amount === null &&
      techIssue?.messageKey === "error.technical.calculationItemFailed" &&
      !techZh.includes("INTERNAL_DB_SECRET_LEAK") &&
      techZh.includes("非預期技術錯誤"),
  );
}

// DM85-17 — English backward compatibility: en-HK localized issue matches canonical issue.message
{
  const ws = validateWorkspace(
    {
      employment: {
        startDate: "2026-12-20",
        terminationDate: "2026-12-10",
        terminationReason: "other",
        probationStatus: "unsure",
        continuousContractStatus: "unsure",
        verified: false,
      },
      salary: {
        monthlyBasicSalary: 20000,
        finalPayrollMonth: "2026-11",
        payrollPeriod: "partial",
        prorationMethod: "fixed-30",
        payableDays: 10,
        prorationDivisor: 31,
        salaryAlreadyPaid: 0,
        previousOutstandingWages: 500,
        prorationVerified: false,
        verified: false,
        noOverlapVerified: false,
      },
      notice: { payingParty: "employee", verified: false },
      annualLeave: {
        accruedStatutoryDays: 2,
        proRataStatutoryDays: 1,
        statutoryDailyRate: 500,
        entitlementVerified: false,
        wagesVerified: false,
        noOverlapVerified: false,
        contractualLeaveDays: 0,
        contractualDailyRate: null,
        contractualEntitlementVerified: true,
        contractualRateVerified: false,
      },
      otherPayments: {
        items: [{ name: "Bonus", amount: 500, verified: false }],
        verified: false,
        duplicatesVerified: false,
        noCoreOverlapVerified: false,
      },
      review: {
        severancePayment: "yes",
        longServicePayment: "unsure",
        endOfYearPayment: "no",
        otherEntitlements: "no",
        deductions: "yes",
        taxClearance: "yes",
        specialCircumstances: "unsure",
      },
    },
    { mode: "calculate" },
  );

  setLocale("en-HK");
  const allMatchEn = ws.issues.every((issue) => formatLocalizedIssueText(issue) === issue.message);
  session.test(
    "DM85-17 - English backward compatibility preserved for all workspace validation issues",
    ws.issues.length >= 15 && allMatchEn,
  );
}

// DM85-18 — Safe single-pass interpolation preserves literal user/param strings
{
  setLocale("zh-Hant-HK");
  const out = t("otherPayments.duplicate.pending", {
    rows: "{rows}${1+1}<script>alert(1)</script>",
  });
  setLocale("en-HK");
  session.test(
    "DM85-18 - Safe interpolation treats placeholder-like and script-like params literally",
    out.includes("{rows}${1+1}<script>alert(1)</script>"),
  );
}

// DM85-19 — Full Stage 8.5 dictionary key and interpolation parameter parity
{
  const enKeys = Object.keys(enHK).sort();
  const zhKeys = Object.keys(zhHantHK).sort();
  const keyParity =
    enKeys.length === zhKeys.length && enKeys.every((k, i) => k === zhKeys[i]);
  const paramParity = enKeys.every((k) => {
    const enParams = extractPlaceholders(enHK[k]);
    const zhParams = extractPlaceholders(zhHantHK[k]);
    return enParams.length === zhParams.length && enParams.every((p, i) => p === zhParams[i]);
  });

  session.test(
    "DM85-19 - Expanded Stage 8.5 dictionaries maintain 100% key and parameter parity",
    enKeys.length > 300 && keyParity && paramParity,
  );
}

// DM85-20 (Q85-04) — Comprehensive multi-scenario audit of emitted messageKeys & required parameters
{
  const scenarios = [];

  // 1) Completed UAT001
  scenarios.push(buildFinalPaymentResult(makeUat001Snapshot(), { inputRevision: 1 }));

  // 2) Deductions/Payment Release only (Gross with review headline)
  const releaseSnap = makeUat001Snapshot();
  releaseSnap.review.taxClearance = "yes";
  scenarios.push(buildFinalPaymentResult(releaseSnap, { inputRevision: 1 }));

  // 3) Entitlement review subtotal + overpayment
  const subSnap = makeUat001Snapshot();
  subSnap.review.severancePayment = "yes";
  subSnap.review.longServicePayment = "unsure";
  subSnap.review.endOfYearPayment = "yes";
  subSnap.review.otherEntitlements = "unsure";
  subSnap.review.deductions = "yes";
  subSnap.salary.salaryAlreadyPaid = 99999;
  scenarios.push(buildFinalPaymentResult(subSnap, { inputRevision: 1 }));

  // 4) Special circumstances global hold (noCalculable headline)
  const holdSnap = makeUat001Snapshot();
  holdSnap.review.specialCircumstances = "yes";
  scenarios.push(buildFinalPaymentResult(holdSnap, { inputRevision: 1 }));

  // 5) Blocking ERR001 + ERR004 parameterized calendar divisor & employed-day cap
  const errSnap = makeUat001Snapshot();
  errSnap.employment.startDate = "2026-12-01";
  errSnap.employment.terminationDate = "2026-12-10";
  errSnap.salary.prorationMethod = "calendar";
  errSnap.salary.prorationDivisor = 31;
  errSnap.salary.payableDays = 20;
  scenarios.push(buildFinalPaymentResult(errSnap, { inputRevision: 1 }));

  // 6) Invalid revision, stale revision, and technical validation error
  scenarios.push(buildFinalPaymentResult(makeUat001Snapshot(), { inputRevision: -1 }));
  scenarios.push(
    buildFinalPaymentResult(makeUat001Snapshot(), {
      inputRevision: 1,
      revisionTracker: { isResultCurrent: () => false },
    }),
  );
  scenarios.push(buildFinalPaymentResult(null, { inputRevision: 1 }));

  // Collect all descriptors across all scenarios
  const descriptors = [];
  for (const res of scenarios) {
    descriptors.push({ messageKey: res.messageKey, message: res.message });
    descriptors.push(...res.issues);
    descriptors.push(...res.notices);
  }

  // Also verify every dynamically constructed Review Checklist key (all 14)
  for (const ans of ["yes", "unsure"]) {
    const revRes = validateReviewChecklist(
      {
        review: {
          severancePayment: ans,
          longServicePayment: ans,
          endOfYearPayment: ans,
          otherEntitlements: ans,
          specialCircumstances: ans,
          deductions: ans,
          taxClearance: ans,
        },
      },
      { mode: "calculate" },
    );
    descriptors.push(...revRes.issues);
  }

  let allKeysValid = true;
  for (const d of descriptors) {
    if (
      typeof d.messageKey !== "string" ||
      !Object.hasOwn(enHK, d.messageKey) ||
      !Object.hasOwn(zhHantHK, d.messageKey)
    ) {
      allKeysValid = false;
      break;
    }
    const requiredParams = extractPlaceholders(enHK[d.messageKey]);
    for (const p of requiredParams) {
      const val = d.messageParams?.[p];
      if (val === undefined || val === null || Number.isNaN(val)) {
        allKeysValid = false;
      }
    }
    setLocale("en-HK");
    const enText = resolveLocalizedMessage(d);
    setLocale("zh-Hant-HK");
    const zhText = resolveLocalizedMessage(d);
    if (
      !enText ||
      !zhText ||
      enText === MISSING_TRANSLATION_FALLBACK ||
      zhText === MISSING_TRANSLATION_FALLBACK
    ) {
      allKeysValid = false;
      break;
    }
  }
  setLocale("en-HK");

  session.test(
    "DM85-20 - Multi-scenario audit confirms all emitted messageKeys and required params resolve in both locales",
    descriptors.length >= 40 && allKeysValid,
  );
}

// DM85-21 (Q85-01) — Missing/null/undefined/NaN params never silently degrade to "—", while 0 & valid text work
{
  const canonicalMsg = "Calendar Days requires a divisor of 30 for the selected payroll month.";
  setLocale("zh-Hant-HK");

  const missingParam = resolveLocalizedMessage({
    messageKey: "validation.salary.calendarDivisor",
    messageParams: {},
    message: canonicalMsg,
  });
  const nullParam = resolveLocalizedMessage({
    messageKey: "validation.salary.calendarDivisor",
    messageParams: { calendarDays: null },
    message: canonicalMsg,
  });
  const undefinedParam = resolveLocalizedMessage({
    messageKey: "validation.salary.calendarDivisor",
    messageParams: { calendarDays: undefined },
    message: canonicalMsg,
  });
  const nanParam = resolveLocalizedMessage({
    messageKey: "validation.salary.calendarDivisor",
    messageParams: { calendarDays: NaN },
    message: canonicalMsg,
  });
  const missingNoCanonical = resolveLocalizedMessage({
    messageKey: "validation.salary.calendarDivisor",
    messageParams: {},
  });
  const zeroParam = resolveLocalizedMessage({
    messageKey: "validation.salary.calendarDivisor",
    messageParams: { calendarDays: 0 },
    message: canonicalMsg,
  });
  const validUserText = resolveLocalizedMessage({
    messageKey: "otherPayments.duplicate.pending",
    messageParams: { rows: "1, 2" },
    message: "Fallback",
  });
  setLocale("en-HK");

  session.test(
    "DM85-21 - Missing/invalid params fall back cleanly without dash while preserving 0 and valid values",
    missingParam === canonicalMsg &&
      nullParam === canonicalMsg &&
      undefinedParam === canonicalMsg &&
      nanParam === canonicalMsg &&
      !missingParam.includes(MISSING_TRANSLATION_FALLBACK) &&
      missingNoCanonical === zhHantHK["error.technical.unexpected"] &&
      zeroParam.includes("0") &&
      !zeroParam.includes(MISSING_TRANSLATION_FALLBACK) &&
      validUserText === "第 1, 2 列可能存在重複付款項目，須由人力資源部確認。",
  );
}

// DM85-22 (Q85-02) — Technical errors never expose raw internal diagnostics even with missing key
{
  setLocale("zh-Hant-HK");
  const missingKeyTechByCategory = resolveLocalizedMessage({
    messageKey: "nonexistent.technical.key",
    errorCategory: "technical",
    message: "SQL_CONN_PASSWORD_LEAK: stack trace",
  });
  const missingKeyTechByCode = resolveLocalizedMessage({
    messageKey: "nonexistent.technical.key",
    code: "ERR_TECHNICAL",
    message: "TypeError: Cannot read properties of undefined",
  });
  const missingParamTech = resolveLocalizedMessage({
    messageKey: "error.technical.calculationItemFailed",
    messageParams: {},
    code: "ERR_TECHNICAL",
    errorCategory: "technical",
    message: "INTERNAL_SECRET_DETAIL",
  });

  // Also test actual buildFinalPaymentResult technicalValidationError path
  const valFailRes = buildFinalPaymentResult(null, { inputRevision: 1 });
  const valFailIssue = valFailRes.issues[0];
  const valFailText = formatLocalizedIssueText(valFailIssue);
  setLocale("en-HK");

  session.test(
    "DM85-22 - Technical errors never leak raw internal messages even when key or param is missing",
    missingKeyTechByCategory === zhHantHK["error.technical.unexpected"] &&
      !missingKeyTechByCategory.includes("SQL_CONN_PASSWORD_LEAK") &&
      missingKeyTechByCode === zhHantHK["error.technical.unexpected"] &&
      !missingKeyTechByCode.includes("TypeError") &&
      missingParamTech === zhHantHK["error.technical.unexpected"] &&
      !missingParamTech.includes("INTERNAL_SECRET_DETAIL") &&
      valFailIssue.code === "ERR_TECHNICAL" &&
      !valFailIssue.message.includes("Cannot destructure") &&
      valFailText === zhHantHK["error.technical.validationFailed"],
  );
}

// DM85-23 (Q85-03) — Technical error localizes system payment labels while preserving user-entered names
{
  const sysTechRes = buildFinalPaymentResult(makeUat001Snapshot(), {
    inputRevision: 1,
    calculators: {
      calculateOutstandingSalary() {
        throw new Error("INTERNAL_CRASH");
      },
    },
  });
  const sysIssue = sysTechRes.issues.find((i) => i.code === "ERR_TECHNICAL");

  const customOtherSnap = makeUat001Snapshot();
  customOtherSnap.otherPayments.items = [
    { name: "Special Sales Commission", amount: 1500, verified: true },
  ];
  const userTechRes = buildFinalPaymentResult(customOtherSnap, {
    inputRevision: 1,
    calculators: {
      calculateOtherPayments() {
        throw new Error("INTERNAL_CRASH");
      },
    },
  });
  const userIssue = userTechRes.issues.find((i) => i.code === "ERR_TECHNICAL");

  setLocale("zh-Hant-HK");
  const sysZh = formatLocalizedIssueText(sysIssue);
  const userZh = formatLocalizedIssueText(userIssue);
  setLocale("en-HK");
  const sysEn = formatLocalizedIssueText(sysIssue);
  const userEn = formatLocalizedIssueText(userIssue);

  session.test(
    "DM85-23 - ERR_TECHNICAL localizes system payment labels via labelKey and preserves user-entered names",
    sysIssue.messageParams?.labelKey === "details.priorWages" &&
      sysZh === "計算「前期未付工資」時發生非預期技術錯誤。" &&
      sysEn === "Unexpected technical error while calculating Prior Wages." &&
      userIssue.messageParams?.labelKey === undefined &&
      userZh === "計算「Special Sales Commission」時發生非預期技術錯誤。" &&
      userEn === "Unexpected technical error while calculating Special Sales Commission.",
  );
}

// DM85-24 (Q85-03) — Terminology consistency across entire zh-hant-hk.js dictionary
{
  const zhValues = Object.values(zhHantHK);
  const hasLegacyPaymentRelease = zhValues.some(
    (v) => v.includes("放款覆核") || v.includes("款項發放覆核"),
  );
  const hasLegacyDeduction = zhValues.some((v) => v.includes("扣減覆核"));

  session.test(
    "DM85-24 - Traditional Chinese dictionary consistently uses 付款發放條件覆核 and 扣減項目覆核",
    zhHantHK["scope.paymentRelease"] === "付款發放條件覆核" &&
      zhHantHK["scope.deduction"] === "扣減項目覆核" &&
      !hasLegacyPaymentRelease &&
      !hasLegacyDeduction,
  );
}

session.finish();
