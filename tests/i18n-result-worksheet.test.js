import { buildFinalPaymentResult } from "../application/result-builder.js";
import { formatPaymentSummary } from "../application/summary-formatter.js";
import { enHK } from "../i18n/en-hk.js";
import { MISSING_TRANSLATION_FALLBACK, setLocale } from "../i18n/index.js";
import {
  resolveCalculationSteps,
  resolveFormulaDescription,
  resolveLineReason,
  resolvePaymentLineLabel,
} from "../i18n/messages.js";
import { zhHantHK } from "../i18n/zh-hant-hk.js";
import { calculateContractualLeavePayment, calculateStatutoryLeavePayment } from "../modules/annual-leave.js";
import { calculatePaymentInLieuOfNotice } from "../modules/notice.js";
import { calculateProratedSalary } from "../modules/salary.js";
import { createTestSession } from "./test-utils.js";

const session = createTestSession();

function makeUat001() {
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

function extractPlaceholders(str) {
  return [...new Set([...str.matchAll(/\{([a-zA-Z0-9_]+)\}/g)].map((m) => m[1]))].sort();
}

// RW86-01 — F001-F005 result lines carry additive labelKey, formulaKey & stepDescriptors
{
  const res = buildFinalPaymentResult(makeUat001(), { inputRevision: 1 });
  const prior = res.payments.find((p) => p.id === "priorWages");
  const finalSal = res.payments.find((p) => p.id === "finalSalary");
  const pilon = res.payments.find((p) => p.id === "employerPilon");
  const statLeave = res.payments.find((p) => p.id === "statutoryLeave");
  const contLeave = res.payments.find((p) => p.id === "contractualLeave");
  const other0 = res.payments.find((p) => p.id === "otherPayment:0");

  session.test(
    "RW86-01 - F001-F005 lines attach additive labelKey, formulaKey and stepDescriptors",
    prior.labelKey === "details.priorWages" &&
      prior.calculation.formulaKey === "formula.priorWages" &&
      prior.calculation.stepDescriptors.length === 1 &&
      finalSal.labelKey === "details.finalSalary" &&
      finalSal.calculation.formulaKey === "formula.finalSalaryPartial" &&
      finalSal.calculation.stepDescriptors.length === 2 &&
      pilon.labelKey === "details.employerPilon" &&
      pilon.calculation.formulaKey === "formula.pilonMonthly" &&
      statLeave.labelKey === "summary.statutoryLeave" &&
      statLeave.calculation.formulaKey === "formula.statutoryLeave" &&
      contLeave.labelKey === "summary.contractualLeave" &&
      contLeave.calculation.formulaKey === "formula.contractualLeave" &&
      other0.labelKey === undefined &&
      other0.label === "Commission" &&
      other0.calculation.formulaKey === "formula.otherPayment",
  );
}

// RW86-02 — All F001-F005 formula descriptions resolve accurately in both locales
{
  const uatRes = buildFinalPaymentResult(makeUat001(), { inputRevision: 1 });

  const fullDaily = makeUat001();
  fullDaily.employment.terminationDate = "2026-12-31";
  fullDaily.salary.payrollPeriod = "full";
  fullDaily.notice.noticePeriodUnit = "days";
  fullDaily.notice.normallyPayableDays = 7;
  fullDaily.notice.averageDailyWages = 700;
  const fullDailyRes = buildFinalPaymentResult(fullDaily, { inputRevision: 1 });

  const calcs = [
    ...uatRes.payments.map((p) => p.calculation),
    fullDailyRes.payments.find((p) => p.id === "finalSalary").calculation,
    fullDailyRes.payments.find((p) => p.id === "employerPilon").calculation,
  ];

  setLocale("en-HK");
  const enMatch = calcs.every((c) => resolveFormulaDescription(c) === c.formula);
  setLocale("zh-Hant-HK");
  const zhValid = calcs.every((c) => {
    const text = resolveFormulaDescription(c);
    return text.length > 0 && text !== MISSING_TRANSLATION_FALLBACK && text !== c.formula;
  });
  const partialZh = resolveFormulaDescription(
    uatRes.payments.find((p) => p.id === "finalSalary").calculation,
  );
  const dailyPilonZh = resolveFormulaDescription(
    fullDailyRes.payments.find((p) => p.id === "employerPilon").calculation,
  );
  setLocale("en-HK");

  session.test(
    "RW86-02 - All F001-F005 formula descriptions localize accurately with matching operators",
    enMatch &&
      zhValid &&
      partialZh.includes("四捨五入（半入）") &&
      partialZh.includes("×") &&
      partialZh.includes("÷") &&
      partialZh.includes("−") &&
      dailyPilonZh.includes("通常須付給僱員工資的日數"),
  );
}

// RW86-03 — Calculation stepDescriptors preserve operands, operators and formatting across locales
{
  const res = buildFinalPaymentResult(makeUat001(), { inputRevision: 1 });
  const finalSal = res.payments.find((p) => p.id === "finalSalary");
  const other0 = res.payments.find((p) => p.id === "otherPayment:0");

  setLocale("en-HK");
  const enSteps = resolveCalculationSteps(finalSal.calculation);
  const enOtherSteps = resolveCalculationSteps(other0.calculation);
  setLocale("zh-Hant-HK");
  const zhSteps = resolveCalculationSteps(finalSal.calculation);
  const zhOtherSteps = resolveCalculationSteps(other0.calculation);
  setLocale("en-HK");

  session.test(
    "RW86-03 - Step descriptors localize rounding labels while preserving exact operands and user names",
    enSteps[0] === "RoundHalfUp(20000.00 × 15 ÷ 30) = 10000.00" &&
      enSteps[1] === "10000.00 − 2000.00 = 8000.00" &&
      zhSteps[0] === "四捨五入（半入）(20000.00 × 15 ÷ 30) = 10000.00" &&
      zhSteps[1] === "10000.00 − 2000.00 = 8000.00" &&
      enOtherSteps[0] === "Commission: 1500.00 = 1500.00" &&
      zhOtherSteps[0] === "Commission：1500.00 = 1500.00",
  );
}

// RW86-04 — total.labelKey maps Gross, Subtotal and null correctly
{
  const completed = buildFinalPaymentResult(makeUat001(), { inputRevision: 1 });
  const subtotalSnap = makeUat001();
  subtotalSnap.review.severancePayment = "yes";
  const subtotal = buildFinalPaymentResult(subtotalSnap, { inputRevision: 1 });
  const holdSnap = makeUat001();
  holdSnap.review.specialCircumstances = "yes";
  const held = buildFinalPaymentResult(holdSnap, { inputRevision: 1 });

  session.test(
    "RW86-04 - total.labelKey distinguishes Gross Final Payment, Calculated Subtotal and null",
    completed.total.labelKey === "summary.grossFinalPayment" &&
      completed.total.amount === 37600 &&
      subtotal.total.labelKey === "summary.calculatedSubtotal" &&
      subtotal.total.amount === 37600 &&
      held.total.labelKey === null &&
      held.total.amount === null,
  );
}

// RW86-05 — All reasonKey variants resolve in both locales
{
  const reasonKeys = [
    "result.reason.overpayment",
    "result.reason.specialCircumstancesHold",
    "result.reason.pilonEmploymentUnresolved",
    "result.reason.pilonEmployeeNotApplicable",
    "result.reason.pilonNoneConfirmed",
    "result.reason.statutoryLeaveEmploymentUnresolved",
    "result.reason.contractualLeaveEmploymentUnresolved",
    "result.reason.otherPaymentsNoneConfirmed",
    "result.reason.otherPaymentsEmploymentUnresolved",
  ];
  setLocale("zh-Hant-HK");
  const allZhOk = reasonKeys.every((key) => {
    const text = resolveLineReason({ reasonKey: key, reason: enHK[key] });
    return text === zhHantHK[key] && text.length > 0 && text !== MISSING_TRANSLATION_FALLBACK;
  });
  setLocale("en-HK");
  const allEnOk = reasonKeys.every(
    (key) => resolveLineReason({ reasonKey: key, reason: enHK[key] }) === enHK[key],
  );

  session.test(
    "RW86-05 - All result reasonKey explanations resolve in both en-HK and zh-Hant-HK",
    allZhOk && allEnOk,
  );
}

// RW86-06 — Missing translation and missing parameter protection for result helpers
{
  setLocale("zh-Hant-HK");
  const missingFormula = resolveFormulaDescription({
    formulaKey: "formula.nonexistent",
    formula: "Monthly basic salary − Salary already paid",
  });
  const missingStepParam = resolveCalculationSteps({
    stepDescriptors: [
      {
        messageKey: "step.finalSalaryFull",
        messageParams: { salary: "20000.00" }, // missing paid & amount
        message: "20000.00 − 2000.00 = 18000.00",
      },
    ],
  });
  const missingLabel = resolvePaymentLineLabel({
    labelKey: "payment.nonexistent",
    label: "Prior Wages",
  });
  const missingReason = resolveLineReason({
    reasonKey: "result.reason.nonexistent",
    reason: "Held for manual review.",
  });
  setLocale("en-HK");

  session.test(
    "RW86-06 - Missing keys or params never replace formulas, steps, labels or reasons with a dash",
    missingFormula === "Monthly basic salary − Salary already paid" &&
      missingStepParam[0] === "20000.00 − 2000.00 = 18000.00" &&
      missingLabel === "Prior Wages" &&
      missingReason === "Held for manual review.",
  );
}

// RW86-07 — User-entered Other Payments names stay verbatim while blank-name fallback localizes
{
  const snap = makeUat001();
  snap.otherPayments.items = [
    { name: "<img src=x onerror=1> Special Bonus", amount: 1200, verified: true },
    { name: "", amount: 500, verified: false },
  ];
  const res = buildFinalPaymentResult(snap, { inputRevision: 1 });
  const row0 = res.payments.find((p) => p.id === "otherPayment:0");
  const row1 = res.payments.find((p) => p.id === "otherPayment:1");

  setLocale("zh-Hant-HK");
  const row0Zh = resolvePaymentLineLabel(row0);
  const row1Zh = resolvePaymentLineLabel(row1);
  setLocale("en-HK");
  const row1En = resolvePaymentLineLabel(row1);

  session.test(
    "RW86-07 - User-entered Other Payments names stay verbatim while blank fallback localizes",
    row0.labelKey === undefined &&
      row0Zh === "<img src=x onerror=1> Special Bonus" &&
      row1.labelKey === "payment.otherFallbackLabel" &&
      row1Zh === "其他款項 #2" &&
      row1En === "Other Payment #2",
  );
}

// RW86-08 — Canonical Result Object invariance & independent expected business outcomes (Q86-03)
{
  const cases = [
    {
      name: "UAT001",
      snap: makeUat001(),
      expectedStatus: "completed",
      expectedTotalType: "grossFinalPayment",
      expectedAmount: 37600,
    },
    {
      name: "W001",
      snap: (() => { const s = makeUat001(); s.review.severancePayment = "yes"; return s; })(),
      expectedStatus: "reviewRequired",
      expectedTotalType: "calculatedSubtotal",
      expectedAmount: 37600,
    },
    {
      name: "W010",
      snap: (() => { const s = makeUat001(); s.review.taxClearance = "yes"; return s; })(),
      expectedStatus: "reviewRequired",
      expectedTotalType: "grossFinalPayment",
      expectedAmount: 37600,
    },
    {
      name: "W011",
      snap: (() => { const s = makeUat001(); s.review.specialCircumstances = "yes"; return s; })(),
      expectedStatus: "reviewRequired",
      expectedTotalType: null,
      expectedAmount: null,
    },
    {
      name: "W012",
      snap: (() => { const s = makeUat001(); s.employment.continuousContractStatus = "unsure"; return s; })(),
      expectedStatus: "reviewRequired",
      expectedTotalType: "calculatedSubtotal",
      expectedAmount: 12500,
    },
    {
      name: "ERR001",
      snap: (() => { const s = makeUat001(); s.employment.startDate = "2027-01-01"; return s; })(),
      expectedStatus: "error",
      expectedTotalType: null,
      expectedAmount: null,
    },
  ];

  const allValid = cases.every(({ snap, expectedStatus, expectedTotalType, expectedAmount }) => {
    setLocale("en-HK");
    const enRes = buildFinalPaymentResult(snap, { inputRevision: 4 });
    setLocale("zh-Hant-HK");
    const zhRes = buildFinalPaymentResult(snap, { inputRevision: 4 });
    const localeInvariant = JSON.stringify(enRes) === JSON.stringify(zhRes);
    const matchesExpected =
      enRes.status === expectedStatus &&
      enRes.total.amount === expectedAmount &&
      (expectedTotalType === null ? enRes.total.amount === null : enRes.total.type === expectedTotalType);
    return localeInvariant && matchesExpected;
  });
  setLocale("en-HK");

  session.test(
    "RW86-08 - UAT001, W001, W010, W011, W012 & ERR001 are locale-invariant and match independent expected outcomes",
    allValid,
  );
}

// RW86-09 — Zero amount vs Not Applicable vs null unresolved vs Error stay strictly distinct
{
  const snap = makeUat001();
  snap.salary.previousOutstandingWages = 0; // verified zero -> calculated 0
  snap.notice.payingParty = "none"; // notApplicable
  snap.annualLeave.accruedStatutoryDays = 0;
  snap.annualLeave.proRataStatutoryDays = 0;
  snap.annualLeave.statutoryDailyRate = null;
  snap.annualLeave.contractualLeaveDays = 0;
  snap.annualLeave.contractualDailyRate = null;
  snap.otherPayments.items = []; // notApplicable (verified: true)

  const res = buildFinalPaymentResult(snap, { inputRevision: 1 });
  const prior = res.payments.find((p) => p.id === "priorWages");
  const pilon = res.payments.find((p) => p.id === "employerPilon");
  const statLeave = res.payments.find((p) => p.id === "statutoryLeave");
  const contLeave = res.payments.find((p) => p.id === "contractualLeave");
  const other = res.payments.find((p) => p.id === "otherPayments");

  setLocale("zh-Hant-HK");
  const statStepZh = resolveCalculationSteps(statLeave.calculation)[0];
  const contStepZh = resolveCalculationSteps(contLeave.calculation)[0];
  const pilonReasonZh = resolveLineReason(pilon);
  const otherReasonZh = resolveLineReason(other);
  setLocale("en-HK");

  session.test(
    "RW86-09 - Verified zero, Not Applicable and zero-day leave metadata stay distinct and localized",
    prior.status === "calculated" &&
      prior.amount === 0 &&
      pilon.status === "notApplicable" &&
      pilonReasonZh === zhHantHK["result.reason.pilonNoneConfirmed"] &&
      other.status === "notApplicable" &&
      otherReasonZh === zhHantHK["result.reason.otherPaymentsNoneConfirmed"] &&
      statStepZh.includes("已核實零日無須每日平均工資") &&
      contStepZh.includes("已核實零日無須合約日薪率"),
  );
}

// RW86-10 — Custom proration basis & employee-payable PILON metadata
{
  const snap = makeUat001();
  snap.salary.prorationMethod = "custom";
  snap.salary.prorationBasis = "HR Policy Section 4.2 (22 working days)";
  snap.salary.prorationDivisor = 22;
  snap.salary.payableDays = 11;
  snap.notice.payingParty = "employee";
  const res = buildFinalPaymentResult(snap, { inputRevision: 1 });
  const finalSal = res.payments.find((p) => p.id === "finalSalary");
  const pilon = res.payments.find((p) => p.id === "employerPilon");

  setLocale("zh-Hant-HK");
  const pilonReasonZh = resolveLineReason(pilon);
  setLocale("en-HK");

  session.test(
    "RW86-10 - Custom basis preserved verbatim and employee-payable PILON reason localized",
    finalSal.calculation.inputs.prorationBasis === "HR Policy Section 4.2 (22 working days)" &&
      pilon.status === "notApplicable" &&
      pilon.reasonKey === "result.reason.pilonEmployeeNotApplicable" &&
      pilonReasonZh.includes("扣減項目覆核"),
  );
}

// RW86-11 — Deferred English Copy Payment Summary has zero regressions when UI is zh-Hant-HK
{
  const snap = makeUat001();
  setLocale("en-HK");
  const resEn = buildFinalPaymentResult(snap, { inputRevision: 2 });
  const copyEn = formatPaymentSummary(resEn, snap);
  setLocale("zh-Hant-HK");
  const resZh = buildFinalPaymentResult(snap, { inputRevision: 2 });
  const copyWhenZh = formatPaymentSummary(resZh, snap);
  setLocale("en-HK");

  session.test(
    "RW86-11 - Deferred English Copy Payment Summary output stays unchanged across locales",
    copyEn.ok === true &&
      copyWhenZh.ok === true &&
      copyEn.text === copyWhenZh.text &&
      copyWhenZh.text.includes("Gross Final Payment: HK$37,600.00"),
  );
}

// RW86-12 — Full Stage 8.6 dictionary key and interpolation parameter parity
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
    "RW86-12 - Stage 8.6 dictionaries maintain 100% key and interpolation parameter parity",
    enKeys.length > 400 && keyParity && paramParity,
  );
}

// RW86-13 — Approved Hong Kong terminology enforced in zh-hant-hk.js
session.test(
  "RW86-13 - Approved Hong Kong terminology matches Product Owner glossary",
  zhHantHK["status.completed"] === "計算完成" &&
    zhHantHK["summary.grossFinalPayment"] === "離職應付款項總額（扣減前）" &&
    zhHantHK["summary.calculatedSubtotal"] === "已計算小計" &&
    zhHantHK["status.reviewRequired"] === "須人工覆核" &&
    zhHantHK["status.recalculationRequired"] === "須重新計算" &&
    zhHantHK["status.notApplicable"] === "不適用" &&
    zhHantHK["scope.paymentRelease"] === "付款發放條件覆核" &&
    zhHantHK["scope.deduction"] === "扣減項目覆核",
);

// RW86-14 — Safe single-pass interpolation of special characters in step descriptors
{
  const snap = makeUat001();
  snap.otherPayments.items = [
    { name: "{amount} ${1+1} <script>x</script>", amount: 250, verified: true },
  ];
  const res = buildFinalPaymentResult(snap, { inputRevision: 1 });
  const row0 = res.payments.find((p) => p.id === "otherPayment:0");

  setLocale("zh-Hant-HK");
  const stepZh = resolveCalculationSteps(row0.calculation)[0];
  setLocale("en-HK");

  session.test(
    "RW86-14 - Special characters in user-entered payment descriptions stay literal in step output",
    stepZh === "{amount} ${1+1} <script>x</script>：250.00 = 250.00",
  );
}

// RW86-15 — Backward compatibility when legacy calculation object omits stepDescriptors
{
  setLocale("zh-Hant-HK");
  const steps = resolveCalculationSteps({ steps: ["Legacy step 1", "Legacy step 2"] });
  setLocale("en-HK");

  session.test(
    "RW86-15 - resolveCalculationSteps falls back cleanly to legacy steps array",
    steps.length === 2 && steps[0] === "Legacy step 1" && steps[1] === "Legacy step 2",
  );
}

// RW86-16 — Pure calculation modules produce identical outputs regardless of active locale
{
  setLocale("en-HK");
  const salEn = calculateProratedSalary({
    monthlyBasicSalary: 20000,
    isFullMonth: false,
    prorationDivisor: 30,
    payableDays: 15,
    salaryAlreadyPaid: 2000,
  });
  const pilonEn = calculatePaymentInLieuOfNotice({
    noticePeriodUnit: "months",
    outstandingNoticePeriod: 1,
    averageWages: 21000,
  });
  const statEn = calculateStatutoryLeavePayment({
    accruedStatutoryDays: 3,
    proRataStatutoryDays: 2,
    statutoryDailyRate: 690,
  });
  const contEn = calculateContractualLeavePayment({
    contractualLeaveDays: 1,
    contractualDailyRate: 650,
  });

  setLocale("zh-Hant-HK");
  const salZh = calculateProratedSalary({
    monthlyBasicSalary: 20000,
    isFullMonth: false,
    prorationDivisor: 30,
    payableDays: 15,
    salaryAlreadyPaid: 2000,
  });
  const pilonZh = calculatePaymentInLieuOfNotice({
    noticePeriodUnit: "months",
    outstandingNoticePeriod: 1,
    averageWages: 21000,
  });
  const statZh = calculateStatutoryLeavePayment({
    accruedStatutoryDays: 3,
    proRataStatutoryDays: 2,
    statutoryDailyRate: 690,
  });
  const contZh = calculateContractualLeavePayment({
    contractualLeaveDays: 1,
    contractualDailyRate: 650,
  });
  setLocale("en-HK");

  session.test(
    "RW86-16 - Pure calculation modules produce identical numeric results across locales",
    salEn === 8000 &&
      salZh === salEn &&
      pilonEn === 21000 &&
      pilonZh === pilonEn &&
      statEn === 3450 &&
      statZh === statEn &&
      contEn === 650 &&
      contZh === contEn,
  );
}

// RW86-17 — Calculation step fallback integrity when stepDescriptors are partial, missing or incomplete (Q86-01)
{
  setLocale("zh-Hant-HK");
  const unexpectedMsg = zhHantHK["error.technical.unexpected"];

  // 1. Partial descriptor array (fewer entries than canonical steps) preserves remaining canonical steps
  const partialSteps = resolveCalculationSteps({
    steps: [
      "RoundHalfUp(20000.00 × 15 ÷ 30) = 10000.00",
      "10000.00 − 2000.00 = 8000.00",
    ],
    stepDescriptors: [
      {
        messageKey: "step.finalSalaryProrateRound",
        messageParams: {
          salary: "20000.00",
          days: "15",
          divisor: "30",
          entitlement: "10000.00",
        },
      },
    ],
  });

  // 2. Null descriptor entry & descriptor missing message + params fall back to canonical steps without technical error
  const incompleteSteps = resolveCalculationSteps({
    steps: [
      "RoundHalfUp(20000.00 × 15 ÷ 30) = 10000.00",
      "10000.00 − 2000.00 = 8000.00",
    ],
    stepDescriptors: [
      null,
      {
        messageKey: "step.finalSalarySubtractPaid",
        messageParams: { entitlement: "10000.00" }, // missing paid & amount, and no descriptor.message
      },
    ],
  });

  // 3. Legacy calculation object without stepDescriptors returns canonical steps unchanged
  const legacySteps = resolveCalculationSteps({
    steps: ["Legacy step 1: 21000.00 × 1 = 21000.00"],
  });

  setLocale("en-HK");

  session.test(
    "RW86-17 - resolveCalculationSteps preserves all canonical steps when descriptors are partial, missing or legacy",
    partialSteps.length === 2 &&
      partialSteps[0] === "四捨五入（半入）(20000.00 × 15 ÷ 30) = 10000.00" &&
      partialSteps[1] === "10000.00 − 2000.00 = 8000.00" &&
      incompleteSteps.length === 2 &&
      incompleteSteps[0] === "RoundHalfUp(20000.00 × 15 ÷ 30) = 10000.00" &&
      incompleteSteps[1] === "10000.00 − 2000.00 = 8000.00" &&
      !incompleteSteps.some((s) => s === unexpectedMsg) &&
      legacySteps.length === 1 &&
      legacySteps[0] === "Legacy step 1: 21000.00 × 1 = 21000.00",
  );
}

// RW86-18 — Canonical calculation.steps length/order is authoritative over surplus or missing descriptors (Q87-04)
{
  setLocale("zh-Hant-HK");
  const surplus = resolveCalculationSteps({
    steps: ["10 × 2 = 20"],
    stepDescriptors: [
      { message: "10 × 2 = 20" },
      { message: "20 − 5 = 15" },
    ],
  });
  const surplusLocalized = resolveCalculationSteps({
    steps: ["20000 × 15 ÷ 30 = 10000"],
    stepDescriptors: [
      {
        messageKey: "step.finalSalaryProrateRound",
        messageParams: { salary: "20000", days: "15", divisor: "30", entitlement: "10000" },
        message: "RoundHalfUp(20000 × 15 ÷ 30) = 10000",
      },
      {
        messageKey: "step.finalSalarySubtractPaid",
        messageParams: { entitlement: "10000", paid: "2000", amount: "8000" },
        message: "10000 − 2000 = 8000",
      },
    ],
  });
  const emptyCanonical = resolveCalculationSteps({
    steps: [],
    stepDescriptors: [
      {
        messageKey: "step.priorWages",
        messageParams: { input: "1", amount: "1" },
        message: "1 = 1",
      },
    ],
  });
  const missingDescriptors = resolveCalculationSteps({
    steps: ["First canonical", "Second canonical"],
  });
  const partialDescriptors = resolveCalculationSteps({
    steps: ["1000 = 1000", "2000 = 2000"],
    stepDescriptors: [
      {
        messageKey: "step.priorWages",
        messageParams: { input: "1000", amount: "1000" },
        message: "1000 = 1000",
      },
    ],
  });
  const missingParameter = resolveCalculationSteps({
    steps: ["Fallback step"],
    stepDescriptors: [
      {
        messageKey: "step.priorWages",
        messageParams: { input: "1000" },
        message: "Should not be used",
      },
    ],
  });
  setLocale("en-HK");

  session.test(
    "RW86-18 - resolveCalculationSteps keeps canonical steps authoritative for surplus descriptors, empty arrays, missing/partial descriptors and missing params",
    surplus.length === 1 &&
      surplus[0] === "10 × 2 = 20" &&
      surplusLocalized.length === 1 &&
      surplusLocalized[0] === "四捨五入（半入）(20000 × 15 ÷ 30) = 10000" &&
      emptyCanonical.length === 0 &&
      missingDescriptors.length === 2 &&
      missingDescriptors[0] === "First canonical" &&
      missingDescriptors[1] === "Second canonical" &&
      partialDescriptors.length === 2 &&
      partialDescriptors[0] === "1000 = 1000" &&
      partialDescriptors[1] === "2000 = 2000" &&
      missingParameter.length === 1 &&
      missingParameter[0] === "Fallback step",
  );
}

session.finish();
