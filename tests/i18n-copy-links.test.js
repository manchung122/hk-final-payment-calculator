import { buildFinalPaymentResult } from "../application/result-builder.js";
import {
  formatPaymentSummary,
  isCopyEligible,
} from "../application/summary-formatter.js";
import { enHK } from "../i18n/en-hk.js";
import { setLocale } from "../i18n/index.js";
import {
  OFFICIAL_REFERENCE_LINKS,
  resolveOfficialLink,
} from "../i18n/official-links.js";
import { zhHantHK } from "../i18n/zh-hant-hk.js";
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

// CL87-01 — English backward compatibility when locale is omitted (independent of global setLocale)
{
  const snap = makeUat001();
  const res = buildFinalPaymentResult(snap, { inputRevision: 1 });
  setLocale("zh-Hant-HK");
  const outDefault = formatPaymentSummary(res, snap);
  setLocale("en-HK");
  const outExplicitEn = formatPaymentSummary(res, snap, { locale: "en-HK" });

  session.test(
    "CL87-01 - formatPaymentSummary defaults deterministically to en-HK regardless of global locale",
    outDefault.ok === true &&
      outExplicitEn.ok === true &&
      outDefault.locale === "en-HK" &&
      outDefault.text === outExplicitEn.text &&
      outDefault.text.includes("FinalPay HK — Final Payment Summary (v1.0.0 Portfolio Release)") &&
      outDefault.text.includes("Gross Final Payment: HK$37,600.00 (before applicable deductions)"),
  );
}

// CL87-02 — Complete Traditional Chinese summary output for UAT001
{
  const snap = makeUat001();
  const res = buildFinalPaymentResult(snap, { inputRevision: 2 });
  const out = formatPaymentSummary(res, snap, { locale: "zh-Hant-HK" });

  session.test(
    "CL87-02 - Complete Traditional Chinese summary localizes headings, status, total, guidance, W005 and disclaimers",
    out.ok === true &&
      out.locale === "zh-Hant-HK" &&
      out.text.includes("FinalPay HK — 離職薪酬摘要（v1.0.0 Portfolio Release）") &&
      out.text.includes("僱傭摘要") &&
      out.text.includes("- 離職原因：僱主終止僱傭合約") &&
      out.text.includes("- 試用期狀態：非試用期內") &&
      out.text.includes("- 計算狀態：計算完成") &&
      out.text.includes("- 離職應付款項總額（扣減前）：HK$37,600.00（扣減前金額）") &&
      out.text.includes("平均工資參考指引（僅供參考）") &&
      out.text.includes("[資訊 · W005]") &&
      out.text.includes("付款期限提示：") &&
      out.text.includes("僅供參考免責聲明："),
  );
}

// CL87-03 — Identical leaf payment amounts & display-only roll-ups across en-HK and zh-Hant-HK
{
  const snap = makeUat001();
  const res = buildFinalPaymentResult(snap, { inputRevision: 3 });
  const en = formatPaymentSummary(res, snap, { locale: "en-HK" }).text;
  const zh = formatPaymentSummary(res, snap, { locale: "zh-Hant-HK" }).text;

  const expectedAmounts = [
    "HK$1,000.00",
    "HK$8,000.00",
    "HK$21,000.00",
    "HK$3,450.00",
    "HK$650.00",
    "HK$1,500.00",
    "HK$2,000.00",
    "HK$4,100.00",
    "HK$3,500.00",
    "HK$37,600.00",
  ];
  const allAmountsPresent = expectedAmounts.every((amt) => en.includes(amt) && zh.includes(amt));

  session.test(
    "CL87-03 - Leaf amounts and display-only roll-ups match across locales without implying double counting",
    allAmountsPresent &&
      en.includes("Group Display Roll-ups (for reference only — already included in leaf items above)") &&
      en.includes("not added again to total") &&
      zh.includes("分組顯示彙總（僅供參考 — 已計入上述個別項目，切勿重複加總）") &&
      zh.includes("不重複計入總額"),
  );
}

// CL87-04 — W001 Calculated Subtotal in zh-Hant-HK
{
  const snap = makeUat001();
  snap.review.severancePayment = "yes";
  const res = buildFinalPaymentResult(snap, { inputRevision: 1 });
  const zh = formatPaymentSummary(res, snap, { locale: "zh-Hant-HK" });

  session.test(
    "CL87-04 - W001 renders localized Calculated Subtotal HK$37,600.00 and Entitlement Review scope",
    zh.ok === true &&
      zh.text.includes("- 計算狀態：須人工覆核") &&
      zh.text.includes("- 已計算小計：HK$37,600.00（未完整 — 尚有未解決的付款權益）") &&
      zh.text.includes("[權益覆核 · W001]"),
  );
}

// CL87-05 — W010 Payment Release Review preserves Gross Final Payment HK$37,600.00
{
  const snap = makeUat001();
  snap.review.taxClearance = "yes";
  const res = buildFinalPaymentResult(snap, { inputRevision: 1 });
  const zh = formatPaymentSummary(res, snap, { locale: "zh-Hant-HK" });

  session.test(
    "CL87-05 - W010 preserves Gross Final Payment HK$37,600.00 with localized Payment Release Review",
    zh.ok === true &&
      zh.text.includes("- 計算狀態：須人工覆核") &&
      zh.text.includes("- 離職應付款項總額（扣減前）：HK$37,600.00（扣減前金額）") &&
      zh.text.includes("[付款發放條件覆核 · W010]"),
  );
}

// CL87-06 — W012 Subtotal HK$12,500.00 keeps unresolved items as — [須人工覆核]
{
  const snap = makeUat001();
  snap.employment.continuousContractStatus = "unsure";
  const res = buildFinalPaymentResult(snap, { inputRevision: 1 });
  const zh = formatPaymentSummary(res, snap, { locale: "zh-Hant-HK" });

  session.test(
    "CL87-06 - W012 renders Subtotal HK$12,500.00 and never formats unresolved PILON/Leave as zero",
    zh.ok === true &&
      zh.text.includes("- 已計算小計：HK$12,500.00（未完整 — 尚有未解決的付款權益）") &&
      zh.text.includes("- 僱主應付代通知金：— [須人工覆核]") &&
      zh.text.includes("- 法定年假：— [須人工覆核]") &&
      zh.text.includes("[權益覆核 · W012]"),
  );
}

// CL87-07 — W011 global hold and ERR001 blocking error remain non-copyable in both locales
{
  const w011Snap = makeUat001();
  w011Snap.review.specialCircumstances = "yes";
  const w011Res = buildFinalPaymentResult(w011Snap, { inputRevision: 1 });

  const errSnap = makeUat001();
  errSnap.employment.startDate = "2027-01-01";
  const errRes = buildFinalPaymentResult(errSnap, { inputRevision: 1 });

  session.test(
    "CL87-07 - W011 and ERR001 remain non-copyable across both locales",
    isCopyEligible(w011Res).eligible === false &&
      formatPaymentSummary(w011Res, w011Snap, { locale: "zh-Hant-HK" }).ok === false &&
      isCopyEligible(errRes).eligible === false &&
      formatPaymentSummary(errRes, errSnap, { locale: "zh-Hant-HK" }).ok === false,
  );
}

// CL87-08 — Verified zero, Not Applicable and null unresolved stay strictly distinct in zh-Hant-HK
{
  const snap = makeUat001();
  snap.salary.previousOutstandingWages = 0;
  snap.notice.payingParty = "none";
  snap.otherPayments.items = [];
  const res = buildFinalPaymentResult(snap, { inputRevision: 1 });
  const zh = formatPaymentSummary(res, snap, { locale: "zh-Hant-HK" });

  session.test(
    "CL87-08 - Verified zero (HK$0.00 [已計算]) and Not Applicable (不適用) stay strictly distinct in zh-Hant-HK",
    zh.ok === true &&
      zh.text.includes("- 前期未付工資：HK$0.00 [已計算]") &&
      zh.text.includes("- 僱主應付代通知金：不適用（已確認並無僱主應付代通知金。）") &&
      zh.text.includes("- 其他款項：不適用（已確認並無其他應付款項。）"),
  );
}

// CL87-09 — Sample Data markers (loaded and modified) localize accurately
{
  const snap = makeUat001();
  const res = buildFinalPaymentResult(snap, { inputRevision: 1 });
  const loadedZh = formatPaymentSummary(res, snap, {
    locale: "zh-Hant-HK",
    sampleData: { active: true, caseId: "UAT001", modified: false },
  }).text;
  const modifiedZh = formatPaymentSummary(res, snap, {
    locale: "zh-Hant-HK",
    sampleData: { active: true, caseId: "UAT001", modified: true },
  }).text;
  const loadedEn = formatPaymentSummary(res, snap, {
    locale: "en-HK",
    sampleData: { active: true, caseId: "UAT001", modified: false },
  }).text;

  session.test(
    "CL87-09 - Sample Data loaded and modified markers localize accurately across locales",
    loadedZh.includes("資料來源：虛構示範資料（UAT001）") &&
      loadedZh.includes("- [示範資料] 虛構示範資料（UAT001）") &&
      modifiedZh.includes("資料來源：虛構示範資料（UAT001 — 已修改）") &&
      loadedEn.includes("Data Source: Synthetic Sample Data (UAT001)") &&
      loadedEn.includes("- [Sample Data] Synthetic Sample Data (UAT001)"),
  );
}

// CL87-10 — User-entered Other Payments descriptions stay verbatim in zh-Hant-HK
{
  const snap = makeUat001();
  snap.otherPayments.items = [
    { name: "Q4 Sales Commission (Team A)", amount: 1500, verified: true },
    { name: "Year-End Attendance Bonus", amount: 2000, verified: true },
  ];
  const res = buildFinalPaymentResult(snap, { inputRevision: 1 });
  const zh = formatPaymentSummary(res, snap, { locale: "zh-Hant-HK" }).text;

  session.test(
    "CL87-10 - User-entered Other Payments descriptions stay verbatim in zh-Hant-HK summary",
    zh.includes("- Q4 Sales Commission (Team A)：HK$1,500.00 [已計算]") &&
      zh.includes("- Year-End Attendance Bonus：HK$2,000.00 [已計算]"),
  );
}

// CL87-11 — Missing translation key/params never drop warnings or expose raw technical details
{
  const snap = makeUat001();
  const res = buildFinalPaymentResult(snap, { inputRevision: 1 });
  const syntheticRes = {
    ...res,
    status: "reviewRequired",
    issues: [
      {
        code: "W099",
        severity: "review",
        scope: "entitlement",
        messageKey: "nonexistent.warning.key",
        message: "Canonical HR review warning preserved.",
      },
      {
        code: "ERR_TECHNICAL",
        severity: "error",
        scope: "entitlement",
        errorCategory: "technical",
        messageKey: "nonexistent.tech.key",
        message: "INTERNAL_STACK_TRACE_SECRET",
      },
    ],
  };
  const zh = formatPaymentSummary(syntheticRes, snap, { locale: "zh-Hant-HK" }).text;

  session.test(
    "CL87-11 - Missing keys preserve canonical warnings and never expose raw technical diagnostics",
    zh.includes("[權益覆核 · W099] Canonical HR review warning preserved.") &&
      !zh.includes("INTERNAL_STACK_TRACE_SECRET") &&
      zh.includes(zhHantHK["error.technical.unexpected"]) &&
      zh.includes("付款期限提示：") &&
      zh.includes("僅供參考免責聲明："),
  );
}

// CL87-12 — Unsupported locale falls back deterministically to en-HK
{
  const snap = makeUat001();
  const res = buildFinalPaymentResult(snap, { inputRevision: 1 });
  const fallback = formatPaymentSummary(res, snap, { locale: "fr-FR" });
  const en = formatPaymentSummary(res, snap, { locale: "en-HK" });

  session.test(
    "CL87-12 - Unsupported locale falls back deterministically to en-HK",
    fallback.ok === true && fallback.locale === "en-HK" && fallback.text === en.text,
  );
}

// CL87-13 — All 9 official reference links match independently specified EN/TC URLs and labels
{
  const expectedLinks = {
    cap57b: {
      enHref: "https://www.labour.gov.hk/eng/faq/cap57b_whole.htm",
      zhHref: "https://www.labour.gov.hk/tc/faq/cap57b_whole.htm",
      enLabel: "Labour Department — Continuous Contract of Employment (Cap. 57 FAQ)",
      zhLabel: "勞工處 — 連續性僱傭合約（第 57 章常見問題）",
    },
    cap57c: {
      enHref: "https://www.labour.gov.hk/eng/faq/cap57c_whole.htm",
      zhHref: "https://www.labour.gov.hk/tc/faq/cap57c_whole.htm",
      enLabel: "Labour Department — Wages & Payment of Wages (Cap. 57 FAQ)",
      zhLabel: "勞工處 — 工資及工資支付（第 57 章常見問題）",
    },
    cap57d: {
      enHref: "https://www.labour.gov.hk/eng/faq/cap57d_whole.htm",
      zhHref: "https://www.labour.gov.hk/tc/faq/cap57d_whole.htm",
      enLabel: "Labour Department — Termination of Contract of Employment & PILON (Cap. 57 FAQ)",
      zhLabel: "勞工處 — 終止僱傭合約及代通知金（第 57 章常見問題）",
    },
    avgWagesCalc: {
      enHref: "https://www.labour.gov.hk/eng/labour/avgMonthSalaryCalculator.htm",
      zhHref: "https://www.labour.gov.hk/tc/labour/avgMonthSalaryCalculator.htm",
      enLabel: "Labour Department — 12-Month Average Wages Reference Calculator",
      zhLabel: "勞工處 — 12 個月平均工資參考計算機",
    },
    cap57i: {
      enHref: "https://www.labour.gov.hk/eng/faq/cap57i_whole.htm",
      zhHref: "https://www.labour.gov.hk/tc/faq/cap57i_whole.htm",
      enLabel: "Labour Department — Annual Leave (Cap. 57 FAQ)",
      zhLabel: "勞工處 — 年假（第 57 章常見問題）",
    },
    statutoryCalc: {
      enHref:
        "https://www.labour.gov.hk/eng/labour/Statutory_Employment_Entitlements_Reference_Calculator.htm",
      zhHref:
        "https://www.labour.gov.hk/tc/labour/Statutory_Employment_Entitlements_Reference_Calculator.htm",
      enLabel: "Labour Department — Statutory Employment Entitlements Reference Calculator",
      zhLabel: "勞工處 — 法定僱傭權益參考計算機",
    },
    mpfOffsetting: {
      enHref: "https://www.op.labour.gov.hk/en/",
      zhHref: "https://www.op.labour.gov.hk/tc/",
      enLabel: "Labour Department — Abolition of MPF Offsetting Arrangement (SP/LSP Transition)",
      zhLabel: "勞工處 — 取消強積金「對沖」安排（遣散費／長期服務金轉制）",
    },
    mpfaEmployees: {
      enHref: "https://www.mpfa.org.hk/en/mpf-system/mandatory-contributions/employees",
      zhHref: "https://www.mpfa.org.hk/tc/mpf-system/mandatory-contributions/employees",
      enLabel: "MPFA — Mandatory Contributions & Relevant Income for Employees",
      zhLabel: "積金局 — 僱員強制性供款及有關入息",
    },
    irdObligations: {
      enHref: "https://www.ird.gov.hk/eng/tax/ere_obl.htm",
      zhHref: "https://www.ird.gov.hk/chi/tax/ere_obl.htm",
      enLabel: "IRD — Employer's Tax Obligations (IR56F / IR56G / Letter of Release)",
      zhLabel: "稅務局 — 僱主稅務責任（IR56F／IR56G／同意釋款書）",
    },
  };
  const expectedIds = Object.keys(expectedLinks);
  const actualIds = Object.keys(OFFICIAL_REFERENCE_LINKS);
  const registryIdsMatch =
    actualIds.length === expectedIds.length &&
    expectedIds.every((id) => Object.hasOwn(OFFICIAL_REFERENCE_LINKS, id));

  const allVerified = expectedIds.every((id) => {
    const expected = expectedLinks[id];
    const enLink = resolveOfficialLink(id, "en-HK");
    const zhLink = resolveOfficialLink(id, "zh-Hant-HK");
    return (
      enLink !== null &&
      zhLink !== null &&
      enLink.id === id &&
      zhLink.id === id &&
      enLink.href === expected.enHref &&
      zhLink.href === expected.zhHref &&
      enLink.label === expected.enLabel &&
      zhLink.label === expected.zhLabel &&
      enLink.href.startsWith("https://") &&
      zhLink.href.startsWith("https://") &&
      !enLink.href.includes("?") &&
      !zhLink.href.includes("?") &&
      enLink.isEnglishFallback === false &&
      zhLink.isEnglishFallback === false &&
      enLink.href !== zhLink.href &&
      enLink.label.length > 0 &&
      zhLink.label.length > 0
    );
  });

  session.test(
    "CL87-13 - All 9 official links match independently specified EN/TC URLs and labels",
    registryIdsMatch && allVerified,
  );
}

// CL87-14 — Safe English fallback and availability note when a TC URL is absent; rejects unsafe URLs
{
  const mockRegistry = {
    enOnly: {
      id: "enOnly",
      labelKey: "links.cap57b",
      urls: {
        "en-HK": "https://www.labour.gov.hk/eng/faq/cap57b_whole.htm",
        "zh-Hant-HK": null,
      },
    },
    unsafe: {
      id: "unsafe",
      labelKey: "links.cap57b",
      urls: {
        "en-HK": "javascript:alert(1)",
        "zh-Hant-HK": "http://example.com",
      },
    },
  };
  const fallbackZh = resolveOfficialLink("enOnly", "zh-Hant-HK", mockRegistry);
  const unsafeResolved = resolveOfficialLink("unsafe", "zh-Hant-HK", mockRegistry);
  const unknownResolved = resolveOfficialLink("unknown-id", "zh-Hant-HK");

  session.test(
    "CL87-14 - Missing TC link falls back safely to verified EN HTTPS URL with availability note and rejects unsafe protocols",
    fallbackZh !== null &&
      fallbackZh.href === "https://www.labour.gov.hk/eng/faq/cap57b_whole.htm" &&
      fallbackZh.isEnglishFallback === true &&
      fallbackZh.label.endsWith("（僅提供英文版本）") &&
      unsafeResolved === null &&
      unknownResolved === null,
  );
}

// CL87-15 — Full Stage 8.7 dictionary key and {placeholder} parity
{
  const enKeys = Object.keys(enHK).sort();
  const zhKeys = Object.keys(zhHantHK).sort();
  const keyParity =
    enKeys.length === zhKeys.length && enKeys.every((k, i) => k === zhKeys[i]);
  const extract = (str) => [...str.matchAll(/\{([a-zA-Z0-9_]+)\}/g)].map((m) => m[1]).sort().join(",");
  const paramParity = enKeys.every((k) => extract(enHK[k]) === extract(zhHantHK[k]));

  session.test(
    "CL87-15 - Dictionary key and interpolation parameter parity across all Stage 8.7 keys",
    keyParity && paramParity && enKeys.length >= 470,
  );
}

// CL87-16 — F018 HR Guidance and approved Hong Kong payroll terminology consistency
{
  const requiredTerms = [
    ["status.completed", "計算完成"],
    ["summary.grossFinalPayment", "離職應付款項總額（扣減前）"],
    ["copySummary.total.subtotal", "已計算小計"],
    ["status.reviewRequired", "須人工覆核"],
    ["scope.paymentRelease", "付款發放條件覆核"],
    ["scope.deduction", "扣減項目覆核"],
    ["copySummary.sampleNoticeDefault", "虛構示範資料"],
    ["notice.heading", "代通知金"],
    ["review.severance", "遣散費"],
    ["review.longService", "長期服務金"],
    ["employment.guidanceItem1Title", "連續性合約"],
    ["notice.guidanceItem1Title", "不予計算在內的期間及工資（剔除規定）"],
  ];
  const allTermsMatch = requiredTerms.every(([key, term]) => zhHantHK[key].includes(term));

  session.test(
    "CL87-16 - Approved Hong Kong payroll terminology is consistent across dictionaries and F018 HR Guidance",
    allTermsMatch &&
      zhHantHK["review.guidanceItem1Title"].includes("取消強積金「對沖」") &&
      zhHantHK["review.guidanceItem1Body"].includes("轉制前的強積金「對沖」安排"),
  );
}

// CL87-17 — Hardened official link validation rejects malformed/credentialed URLs and missing labels
{
  const validEnUrl = "https://www.labour.gov.hk/eng/faq/cap57b_whole.htm";
  const mockRegistry = {
    emptyEntry: null,
    emptyHttps: {
      id: "emptyHttps",
      labelKey: "links.cap57b",
      urls: { "en-HK": "https://", "zh-Hant-HK": "https://" },
    },
    credentialed: {
      id: "credentialed",
      labelKey: "links.cap57b",
      urls: {
        "en-HK": "https://user:pass@example.com/",
        "zh-Hant-HK": "https://user:pass@example.com/",
      },
    },
    whitespace: {
      id: "whitespace",
      labelKey: "links.cap57b",
      urls: {
        "en-HK": ` ${validEnUrl}`,
        "zh-Hant-HK": `${validEnUrl}\n`,
      },
    },
    missingLabel: {
      id: "missingLabel",
      labelKey: "links.missingOfficialLabel",
      urls: { "en-HK": validEnUrl, "zh-Hant-HK": validEnUrl },
    },
    noId: {
      labelKey: "links.cap57b",
      urls: { "en-HK": validEnUrl, "zh-Hant-HK": null },
    },
  };

  const rejectedIds = [
    "emptyEntry",
    "emptyHttps",
    "credentialed",
    "whitespace",
    "missingLabel",
  ];
  const allRejected = rejectedIds.every(
    (id) => resolveOfficialLink(id, "zh-Hant-HK", mockRegistry) === null,
  );
  const resolvedNoId = resolveOfficialLink("noId", "zh-Hant-HK", mockRegistry);

  session.test(
    "CL87-17 - Malformed or credentialed HTTPS URLs and missing label keys are rejected; custom entries keep a stable id",
    allRejected &&
      resolvedNoId !== null &&
      resolvedNoId.id === "noId" &&
      resolvedNoId.href === validEnUrl &&
      resolvedNoId.isEnglishFallback === true &&
      resolvedNoId.label.endsWith("（僅提供英文版本）"),
  );
}

// CL87-18 — Caller-supplied sample notice stays intact in zh-Hant-HK while blank/missing notices localize
{
  const snap = makeUat001();
  const res = buildFinalPaymentResult(snap, { inputRevision: 1 });
  const customNotice = "Custom synthetic notice — fictional data only.";
  const zhCustom = formatPaymentSummary(res, snap, {
    locale: "zh-Hant-HK",
    sampleData: { active: true, notice: customNotice },
  });
  const zhBlank = formatPaymentSummary(res, snap, {
    locale: "zh-Hant-HK",
    sampleData: { active: true, notice: "   " },
  });
  const enCustom = formatPaymentSummary(res, snap, {
    locale: "en-HK",
    sampleData: { active: true, notice: customNotice },
  });

  session.test(
    "CL87-18 - Caller-supplied Sample Data notice is preserved in zh-Hant-HK and blank notices use localized defaults",
    zhCustom.ok === true &&
      zhCustom.text.includes(`資料來源：${customNotice}`) &&
      zhCustom.text.includes(`- [示範資料] ${customNotice}`) &&
      zhBlank.ok === true &&
      zhBlank.text.includes("資料來源：虛構示範資料 —") &&
      !zhBlank.text.includes("Data Source") &&
      enCustom.ok === true &&
      enCustom.text.includes(`Data Source: ${customNotice}`) &&
      enCustom.text.includes(`- [Sample Data] ${customNotice}`),
  );
}

// CL87-19 — Annual Leave display roll-up uses non-navigation label with exact output in both locales (Q87-02)
{
  const snap = makeUat001();
  const res = buildFinalPaymentResult(snap, { inputRevision: 1 });
  const enOut = formatPaymentSummary(res, snap, { locale: "en-HK" });
  const zhOut = formatPaymentSummary(res, snap, { locale: "zh-Hant-HK" });
  const enLines = enOut.ok ? enOut.text.split("\n") : [];
  const zhLines = zhOut.ok ? zhOut.text.split("\n") : [];
  const expectedEnRollup =
    "- Annual Leave (Display roll-up, not added again to total): HK$4,100.00";
  const expectedZhRollup =
    "- 年假薪酬（僅供顯示彙總，不重複計入總額）：HK$4,100.00";

  session.test(
    "CL87-19 - Annual Leave display roll-up uses a non-navigation label with exact EN/TC output",
    enOut.ok === true &&
      zhOut.ok === true &&
      enLines.includes(expectedEnRollup) &&
      zhLines.includes(expectedZhRollup) &&
      !enOut.text.includes("04. Annual Leave") &&
      !zhOut.text.includes("04. 年假薪酬") &&
      enOut.text.includes("Gross Final Payment: HK$37,600.00") &&
      zhOut.text.includes("離職應付款項總額（扣減前）：HK$37,600.00"),
  );
}

// CL87-20 — Probation status yes/no exact localized output in both locales (AUD-01)
{
  const expected = [
    { status: "yes", en: "Under Probation", zh: "試用期內" },
    { status: "no", en: "Not Under Probation", zh: "非試用期內" },
  ];
  const results = expected.map(({ status, en, zh }) => {
    const snap = makeUat001();
    snap.employment.probationStatus = status;
    const res = buildFinalPaymentResult(snap, { inputRevision: 1 });
    const enOut = formatPaymentSummary(res, snap, { locale: "en-HK" });
    const zhOut = formatPaymentSummary(res, snap, { locale: "zh-Hant-HK" });
    const enLines = enOut.ok ? enOut.text.split("\n") : [];
    const zhLines = zhOut.ok ? zhOut.text.split("\n") : [];
    return (
      enOut.ok === true &&
      zhOut.ok === true &&
      res.status === "completed" &&
      res.total.type === "grossFinalPayment" &&
      res.total.amount === 37600 &&
      enLines.includes(`- Probation Status: ${en}`) &&
      !enLines.includes("- Probation Status: —") &&
      zhLines.includes(`- 試用期狀態：${zh}`) &&
      !zhLines.includes("- 試用期狀態：—") &&
      enLines.includes("- Gross Final Payment: HK$37,600.00 (before applicable deductions)") &&
      zhLines.includes("- 離職應付款項總額（扣減前）：HK$37,600.00（扣減前金額）")
    );
  });

  session.test(
    "CL87-20 - Probation status yes and no render exact localized values in both locales",
    results.every(Boolean),
  );
}

// CL87-21 — Probation status unsure renders exact localized value with W012 review and eligibility (AUD-01)
{
  const snap = makeUat001();
  snap.employment.probationStatus = "unsure";
  const res = buildFinalPaymentResult(snap, { inputRevision: 1 });
  const enOut = formatPaymentSummary(res, snap, { locale: "en-HK" });
  const zhOut = formatPaymentSummary(res, snap, { locale: "zh-Hant-HK" });
  const enLines = enOut.ok ? enOut.text.split("\n") : [];
  const zhLines = zhOut.ok ? zhOut.text.split("\n") : [];

  session.test(
    "CL87-21 - Probation status unsure renders Unsure and 未能確定 with W012, Review Required and Copy eligibility",
    res.status === "reviewRequired" &&
      res.issues.some((issue) => issue.code === "W012") &&
      isCopyEligible(res).eligible === true &&
      enOut.ok === true &&
      zhOut.ok === true &&
      enLines.includes("- Probation Status: Unsure") &&
      !enLines.includes("- Probation Status: —") &&
      zhLines.includes("- 試用期狀態：未能確定") &&
      !zhLines.includes("- 試用期狀態：—") &&
      enLines.includes("- Calculation Status: Review Required") &&
      zhLines.includes("- 計算狀態：須人工覆核") &&
      enLines.includes("- [Entitlement Review · W012] Probation status requires verification.") &&
      zhLines.includes("- [權益覆核 · W012] 試用期狀態須要核實。"),
  );
}

// CL87-22 — Probation status unsure preserves payment amounts and Calculated Subtotal semantics (AUD-01)
// Deterministic synthetic fixture: UAT001 snapshot with probationStatus "unsure" and
// continuousContractStatus "yes". Expected leaf amounts: prior wages 1,000 + final salary
// 8,000 + Commission 1,500 + Bonus 2,000 = Calculated Subtotal HK$12,500.00; PILON and
// annual leave are held for review. The Stage 8.8.1 audit reported HK$10,500.00 using a
// separate fixture whose exact definition was not available for verification here; the
// discrepancy is treated as a fixture difference, not a calculation defect.
{
  const snap = makeUat001();
  snap.employment.probationStatus = "unsure";
  const res = buildFinalPaymentResult(snap, { inputRevision: 1 });
  const enOut = formatPaymentSummary(res, snap, { locale: "en-HK" });
  const zhOut = formatPaymentSummary(res, snap, { locale: "zh-Hant-HK" });
  const enLines = enOut.ok ? enOut.text.split("\n") : [];
  const zhLines = zhOut.ok ? zhOut.text.split("\n") : [];

  session.test(
    "CL87-22 - Probation status unsure keeps leaf amounts and Calculated Subtotal HK$12,500.00 semantics unchanged",
    res.total.type === "calculatedSubtotal" &&
      res.total.amount === 12500 &&
      enOut.ok === true &&
      zhOut.ok === true &&
      enLines.includes("- Prior Wages: HK$1,000.00 [Calculated]") &&
      enLines.includes("- Final Salary: HK$8,000.00 [Calculated]") &&
      enLines.includes("- Employer PILON: — [Review Required]") &&
      enLines.includes("- Statutory Annual Leave: — [Review Required]") &&
      enLines.includes("- Contractual Annual Leave: — [Review Required]") &&
      enLines.includes("- Commission: HK$1,500.00 [Calculated]") &&
      enLines.includes("- Bonus: HK$2,000.00 [Calculated]") &&
      enLines.includes("- Calculated Subtotal: HK$12,500.00 (incomplete — unresolved entitlements remain)") &&
      enLines.includes("- Other Payments (Display roll-up, not added again to total): HK$3,500.00") &&
      !enLines.some((line) => line.startsWith("- Gross Final Payment:")) &&
      zhLines.includes("- 前期未付工資：HK$1,000.00 [已計算]") &&
      zhLines.includes("- 最後工資期薪金：HK$8,000.00 [已計算]") &&
      zhLines.includes("- 僱主應付代通知金：— [須人工覆核]") &&
      zhLines.includes("- 法定年假：— [須人工覆核]") &&
      zhLines.includes("- 額外合約年假：— [須人工覆核]") &&
      zhLines.includes("- Commission：HK$1,500.00 [已計算]") &&
      zhLines.includes("- Bonus：HK$2,000.00 [已計算]") &&
      zhLines.includes("- 已計算小計：HK$12,500.00（未完整 — 尚有未解決的付款權益）") &&
      zhLines.includes("- 其他款項（僅供顯示彙總，不重複計入總額）：HK$3,500.00") &&
      !zhLines.some((line) => line.startsWith("- 離職應付款項總額（扣減前）：")) &&
      !enOut.text.includes("Employer PILON: HK$0.00") &&
      !zhOut.text.includes("僱主應付代通知金：HK$0.00"),
  );
}

// CL87-23 — Modified sample descriptors without caseId preserve caller text or use localized defaults (AUD-02)
{
  const snap = makeUat001();
  const res = buildFinalPaymentResult(snap, { inputRevision: 1 });
  const callerNotice = "Caller-provided synthetic notice — fictional data only.";
  const enCaller = formatPaymentSummary(res, snap, {
    locale: "en-HK",
    sampleData: { active: true, modified: true, notice: callerNotice },
  });
  const zhCaller = formatPaymentSummary(res, snap, {
    locale: "zh-Hant-HK",
    sampleData: { active: true, modified: true, notice: callerNotice },
  });
  const enBlank = formatPaymentSummary(res, snap, {
    locale: "en-HK",
    sampleData: { active: true, modified: true, notice: "   " },
  });
  const zhMissing = formatPaymentSummary(res, snap, {
    locale: "zh-Hant-HK",
    sampleData: { active: true, modified: true },
  });

  session.test(
    "CL87-23 - Modified sample descriptors without caseId preserve caller notice verbatim and localize missing defaults",
    enCaller.ok === true &&
      zhCaller.ok === true &&
      enCaller.text.includes(`Data Source: ${callerNotice}`) &&
      enCaller.text.includes(`- [Sample Data] ${callerNotice}`) &&
      zhCaller.text.includes(`資料來源：${callerNotice}`) &&
      zhCaller.text.includes(`- [示範資料] ${callerNotice}`) &&
      enBlank.ok === true &&
      enBlank.text.includes(
        "Data Source: Synthetic Sample Data — fictional employee data for demonstration and testing only; not a real payroll case.",
      ) &&
      zhMissing.ok === true &&
      zhMissing.text.includes(
        "資料來源：虛構示範資料 — 僅供示範及測試之虛構僱員資料；並非真實薪酬個案。",
      ),
  );
}

// CL87-24 — Normal UI-generated sample descriptors with caseId remain localized in both locales (AUD-02)
{
  const snap = makeUat001();
  const res = buildFinalPaymentResult(snap, { inputRevision: 1 });
  const loadedEn = formatPaymentSummary(res, snap, {
    locale: "en-HK",
    sampleData: { active: true, caseId: "UAT001", modified: false },
  });
  const modifiedEn = formatPaymentSummary(res, snap, {
    locale: "en-HK",
    sampleData: { active: true, caseId: "UAT001", modified: true },
  });
  const modifiedZh = formatPaymentSummary(res, snap, {
    locale: "zh-Hant-HK",
    sampleData: { active: true, caseId: "UAT001", modified: true },
  });
  const loadedZh = formatPaymentSummary(res, snap, {
    locale: "zh-Hant-HK",
    sampleData: { active: true, caseId: "UAT001", modified: false },
  });

  session.test(
    "CL87-24 - System-generated loaded and modified sample notices stay localized in both locales",
    loadedEn.ok === true &&
      loadedEn.text.includes(
        "Data Source: Synthetic Sample Data (UAT001) — fictional employee data for demonstration and testing only; not a real payroll case.",
      ) &&
      loadedEn.text.includes(
        "- [Sample Data] Synthetic Sample Data (UAT001) — fictional employee data for demonstration and testing only; not a real payroll case.",
      ) &&
      modifiedEn.ok === true &&
      modifiedEn.text.includes(
        "Data Source: Synthetic Sample Data (UAT001 — modified) — fictional employee data for demonstration and testing only; not a real payroll case.",
      ) &&
      loadedZh.ok === true &&
      loadedZh.text.includes(
        "資料來源：虛構示範資料（UAT001）— 僅供示範及測試之虛構僱員資料；並非真實薪酬個案。",
      ) &&
      modifiedZh.ok === true &&
      modifiedZh.text.includes(
        "資料來源：虛構示範資料（UAT001 — 已修改）— 僅供示範及測試之虛構僱員資料；並非真實薪酬個案。",
      ) &&
      modifiedZh.text.includes(
        "- [示範資料] 虛構示範資料（UAT001 — 已修改）— 僅供示範及測試之虛構僱員資料；並非真實薪酬個案。",
      ),
  );
}

session.finish();
