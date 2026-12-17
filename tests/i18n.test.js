import {
  FALLBACK_LOCALE,
  MISSING_TRANSLATION_FALLBACK,
  SUPPORTED_LOCALES,
  createI18n,
  detectBrowserLocale,
  getLocale,
  hasTranslationForLocale,
  isSupportedLocale,
  setLocale,
  t,
  tForLocale,
} from "../i18n/index.js";
import { enHK } from "../i18n/en-hk.js";
import { zhHantHK } from "../i18n/zh-hant-hk.js";
import { createTestSession } from "./test-utils.js";

const session = createTestSession();

function extractPlaceholderSet(template) {
  const names = new Set();
  for (const match of template.matchAll(/\{([a-zA-Z0-9_]+)\}/g)) {
    names.add(match[1]);
  }
  return [...names].sort();
}

function sameStringArray(a, b) {
  return a.length === b.length && a.every((value, index) => value === b[index]);
}

// I18N01 — English language variants map to en-HK
{
  const variants = ["en", "en-HK", "en-GB", "en-US", "en-AU", "en-CA", "en_US", "EN-hk"];
  session.test(
    "I18N01 - English language variants map to en-HK",
    variants.every(tag => detectBrowserLocale([tag]) === "en-HK") &&
      variants.every(tag => detectBrowserLocale(tag) === "en-HK"),
  );
}

// I18N02 — Chinese language variants map to zh-Hant-HK
{
  const variants = [
    "zh",
    "zh-HK",
    "zh-Hant",
    "zh-Hant-HK",
    "zh-TW",
    "zh-MO",
    "zh-CN",
    "zh-SG",
    "zh-Hans",
    "zh-Hans-CN",
    "zh_HK",
    "ZH-HANT-HK",
  ];
  session.test(
    "I18N02 - Chinese language variants map to zh-Hant-HK",
    variants.every(tag => detectBrowserLocale([tag]) === "zh-Hant-HK") &&
      variants.every(tag => detectBrowserLocale(tag) === "zh-Hant-HK"),
  );
}

// I18N03 — Ordered browser preferences select the first supported language
session.test(
  "I18N03 - Ordered browser preferences respect priority",
  detectBrowserLocale(["zh-HK", "en-US"]) === "zh-Hant-HK" &&
    detectBrowserLocale(["en-GB", "zh-HK"]) === "en-HK" &&
    detectBrowserLocale({ languages: ["zh-TW", "en-HK"], language: "en-US" }) === "zh-Hant-HK" &&
    detectBrowserLocale({ languages: ["en-AU", "zh-HK"], language: "zh-HK" }) === "en-HK",
);

// I18N04 — Unsupported language preferences fall through
session.test(
  "I18N04 - Unsupported languages fall through to first supported preference",
  detectBrowserLocale(["fr-FR", "ja-JP", "zh-TW", "en-US"]) === "zh-Hant-HK" &&
    detectBrowserLocale(["ko-KR", "de-DE", "en-GB", "zh-HK"]) === "en-HK" &&
    detectBrowserLocale(["es", "yue-HK", "zh-CN"]) === "zh-Hant-HK",
);

// I18N05 — Navigator-like object falls through from empty/unsupported languages to language
session.test(
  "I18N05 - Navigator-like object falls back from languages to language",
  detectBrowserLocale({ languages: [], language: "zh-HK" }) === "zh-Hant-HK" &&
    detectBrowserLocale({ languages: ["ja", "ko"], language: "zh-SG" }) === "zh-Hant-HK" &&
    detectBrowserLocale({ languages: undefined, language: "en-GB" }) === "en-HK",
);

// I18N06 — Unsupported-only preferences fall back to en-HK
session.test(
  "I18N06 - Unsupported preferences fall back to en-HK",
  FALLBACK_LOCALE === "en-HK" &&
    detectBrowserLocale(["fr-FR", "ja-JP", "ko-KR"]) === "en-HK" &&
    detectBrowserLocale({ languages: ["de"], language: "es-ES" }) === "en-HK" &&
    detectBrowserLocale("fr") === "en-HK",
);

// I18N07 — Empty, unavailable, malformed preferences and throwing getters fall back safely
{
  const throwingNavigator = {
    get languages() {
      throw new Error("Restricted languages getter");
    },
    get language() {
      throw new Error("Restricted language getter");
    },
  };
  session.test(
    "I18N07 - Empty, unavailable, malformed inputs fall back safely to en-HK",
    detectBrowserLocale([]) === "en-HK" &&
      detectBrowserLocale("") === "en-HK" &&
      detectBrowserLocale("   ") === "en-HK" &&
      detectBrowserLocale(null) === "en-HK" &&
      detectBrowserLocale({}) === "en-HK" &&
      detectBrowserLocale({ languages: [], language: "" }) === "en-HK" &&
      detectBrowserLocale([null, undefined, 42, "en-", "zh--HK", "zh-HK!"]) === "en-HK" &&
      detectBrowserLocale(throwingNavigator) === "en-HK",
  );
}

// I18N08 — No-argument detectBrowserLocale() returns a valid supported locale safely
{
  const detected = detectBrowserLocale();
  session.test(
    "I18N08 - Default detectBrowserLocale() safely returns a supported locale",
    SUPPORTED_LOCALES.includes(detected),
  );
}

// I18N09 — isSupportedLocale validates canonical locales only
session.test(
  "I18N09 - isSupportedLocale accepts canonical supported locales only",
  isSupportedLocale("en-HK") === true &&
    isSupportedLocale("zh-Hant-HK") === true &&
    isSupportedLocale("zh-HK") === false &&
    isSupportedLocale("en") === false &&
    isSupportedLocale("fr-FR") === false &&
    isSupportedLocale("") === false &&
    isSupportedLocale(null) === false &&
    isSupportedLocale(undefined) === false,
);

// I18N10 — Manual locale switching works bidirectionally in memory
{
  const initialSetEn = setLocale("en-HK");
  const afterEn = getLocale();
  const switchedZh = setLocale("zh-Hant-HK");
  const afterZh = getLocale();
  const switchedBackEn = setLocale("en-HK");
  const afterBackEn = getLocale();
  session.test(
    "I18N10 - Manual bidirectional locale switching updates in-memory state",
    initialSetEn === true &&
      afterEn === "en-HK" &&
      switchedZh === true &&
      afterZh === "zh-Hant-HK" &&
      switchedBackEn === true &&
      afterBackEn === "en-HK",
  );
}

// I18N11 — Unsupported locale values are rejected deterministically without corrupting state
{
  setLocale("zh-Hant-HK");
  const invalidValues = ["fr-FR", "zh-HK", "en", "en-hk", "", null, undefined, 123, {}];
  const allRejected = invalidValues.every(value => setLocale(value) === false);
  const preservedZh = getLocale() === "zh-Hant-HK";
  setLocale("en-HK");
  const rejectedOnEn = setLocale("ja-JP") === false && getLocale() === "en-HK";
  session.test(
    "I18N11 - Unsupported setLocale inputs return false and preserve active locale",
    allRejected && preservedZh && rejectedOnEn,
  );
}

// I18N12 — Translation lookup resolves common labels, statuses and approved glossary terms
{
  setLocale("en-HK");
  const enMatch =
    t("common.choice.yes") === "Yes" &&
    t("common.choice.unsure") === "Unsure" &&
    t("status.completed") === "Completed" &&
    t("status.reviewRequired") === "Review Required" &&
    t("summary.grossFinalPayment") === "Gross Final Payment" &&
    t("summary.calculatedSubtotal") === "Calculated Subtotal";

  setLocale("zh-Hant-HK");
  const zhMatch =
    t("common.choice.yes") === "是" &&
    t("common.choice.unsure") === "未能確定" &&
    t("status.completed") === "計算完成" &&
    t("status.reviewRequired") === "須人工覆核" &&
    t("summary.grossFinalPayment") === "離職應付款項總額（扣減前）" &&
    t("summary.calculatedSubtotal") === "已計算小計";

  session.test(
    "I18N12 - Translation lookup resolves labels and statuses in both locales",
    enMatch && zhMatch,
  );
}

// I18N13 — Fallback to en-HK dictionary when a key is missing in zh-Hant-HK
{
  const partialI18n = createI18n({
    initialLocale: "zh-Hant-HK",
    dictionaries: {
      "en-HK": {
        "demo.shared": "English Shared",
        "demo.fallbackOnly": "English Fallback ({count})",
      },
      "zh-Hant-HK": {
        "demo.shared": "中文共用",
      },
    },
  });
  session.test(
    "I18N13 - Missing key in zh-Hant-HK falls back to en-HK dictionary",
    partialI18n.t("demo.shared") === "中文共用" &&
      partialI18n.t("demo.fallbackOnly", { count: 2 }) === "English Fallback (2)",
  );
}

// I18N14 — Named placeholder interpolation in both locales
{
  setLocale("en-HK");
  const enInterpolated =
    t("progress.sectionsConfirmed", { confirmed: 4, total: 6 }) === "4 of 6 sections confirmed" &&
    t("otherPayments.duplicate.pending", { rows: "1, 2" }) ===
      "Possible duplicate payments in rows 1, 2. HR confirmation required." &&
    t("sample.banner.loaded", { caseId: "UAT001" }).includes("Synthetic Sample Data (UAT001)");

  setLocale("zh-Hant-HK");
  const zhInterpolated =
    t("progress.sectionsConfirmed", { confirmed: 4, total: 6 }) === "已確認 4 / 6 個部分" &&
    t("otherPayments.duplicate.pending", { rows: "1, 2" }) ===
      "第 1, 2 列可能存在重複付款項目，須由人力資源部確認。" &&
    t("sample.banner.loaded", { caseId: "UAT001" }).includes("虛構示範資料（UAT001）");

  session.test(
    "I18N14 - Named placeholder interpolation works across both locales",
    enInterpolated && zhInterpolated,
  );
}

// I18N15 — Zero values and empty strings are preserved accurately
{
  setLocale("en-HK");
  const enZero =
    t("progress.sectionsConfirmed", { confirmed: 0, total: 6 }) === "0 of 6 sections confirmed" &&
    t("progress.sectionsConfirmed", { confirmed: 0, total: 0 }) === "0 of 0 sections confirmed" &&
    t("sample.banner.loaded", { caseId: "" }).startsWith("Synthetic Sample Data ():");

  setLocale("zh-Hant-HK");
  const zhZero =
    t("progress.sectionsConfirmed", { confirmed: 0, total: 6 }) === "已確認 0 / 6 個部分" &&
    t("progress.sectionsConfirmed", { confirmed: 0, total: 0 }) === "已確認 0 / 0 個部分";

  session.test(
    "I18N15 - Numeric zero and empty string parameters are preserved",
    enZero && zhZero,
  );
}

// I18N16 — Missing, invalid, and prototype keys never expose raw translation keys
{
  setLocale("zh-Hant-HK");
  const unknownKey = "does.not.exist.anywhere";
  const missingResult = t(unknownKey);
  const prototypeResults = ["toString", "constructor", "__proto__", "valueOf"].map(k => t(k));
  const invalidResults = ["", null, undefined, 123].map(k => t(k));

  session.test(
    "I18N16 - Missing, invalid, and prototype keys return safe fallback without leaking keys",
    missingResult === MISSING_TRANSLATION_FALLBACK &&
      !missingResult.includes(unknownKey) &&
      prototypeResults.every(value => value === MISSING_TRANSLATION_FALLBACK) &&
      invalidResults.every(value => value === MISSING_TRANSLATION_FALLBACK),
  );
}

// I18N17 — Missing, nullish, NaN, non-object, and prototype params return deterministic fallback
{
  setLocale("en-HK");
  const missingTotal = t("progress.sectionsConfirmed", { confirmed: 3 });
  const nullParams = t("progress.sectionsConfirmed", null);
  const omittedParams = t("progress.sectionsConfirmed");
  const nanParam = t("progress.sectionsConfirmed", { confirmed: NaN, total: 6 });
  const protoI18n = createI18n({
    initialLocale: "en-HK",
    dictionaries: {
      "en-HK": { "demo.proto": "Value: {toString}" },
      "zh-Hant-HK": { "demo.proto": "數值：{toString}" },
    },
  });
  const protoParamResult = protoI18n.t("demo.proto", {});

  session.test(
    "I18N17 - Missing or invalid params resolve deterministically without exposing raw placeholders",
    missingTotal === `3 of ${MISSING_TRANSLATION_FALLBACK} sections confirmed` &&
      !missingTotal.includes("{total}") &&
      nullParams ===
        `${MISSING_TRANSLATION_FALLBACK} of ${MISSING_TRANSLATION_FALLBACK} sections confirmed` &&
      omittedParams ===
        `${MISSING_TRANSLATION_FALLBACK} of ${MISSING_TRANSLATION_FALLBACK} sections confirmed` &&
      nanParam === `${MISSING_TRANSLATION_FALLBACK} of 6 sections confirmed` &&
      protoParamResult === `Value: ${MISSING_TRANSLATION_FALLBACK}`,
  );
}

// I18N18 — Single-pass interpolation and non-execution of code-like parameter strings
{
  setLocale("en-HK");
  const nestedPlaceholder = t("progress.sectionsConfirmed", {
    confirmed: "{total}",
    total: 6,
  });
  const codeLike = t("sample.banner.loaded", { caseId: "${1+1}<script>alert(1)</script>" });

  session.test(
    "I18N18 - Single-pass interpolation does not re-interpolate or execute code-like text",
    nestedPlaceholder === "{total} of 6 sections confirmed" &&
      codeLike.includes("${1+1}<script>alert(1)</script>"),
  );
}

// I18N19 — t() does not mutate locale state or DOM
{
  setLocale("zh-Hant-HK");
  const beforeLocale = getLocale();
  const beforeTitle = globalThis.document?.title;
  const beforeLang = globalThis.document?.documentElement?.lang;
  const beforeBodyCount = globalThis.document?.body?.childNodes?.length;

  t("status.completed");
  t("nonexistent.key");
  t("progress.sectionsConfirmed", { confirmed: 0, total: 6 });

  session.test(
    "I18N19 - t() has no side effects on locale state or DOM",
    getLocale() === beforeLocale &&
      globalThis.document?.title === beforeTitle &&
      globalThis.document?.documentElement?.lang === beforeLang &&
      globalThis.document?.body?.childNodes?.length === beforeBodyCount,
  );
}

// I18N20 — Dictionary key parity between en-hk.js and zh-hant-hk.js
{
  const enKeys = Object.keys(enHK).sort();
  const zhKeys = Object.keys(zhHantHK).sort();
  const allNonEmptyStrings =
    enKeys.every(key => typeof enHK[key] === "string" && enHK[key].trim().length > 0) &&
    zhKeys.every(key => typeof zhHantHK[key] === "string" && zhHantHK[key].trim().length > 0);

  session.test(
    "I18N20 - Dictionary key parity, immutability, and non-empty string values",
    enKeys.length > 0 &&
      sameStringArray(enKeys, zhKeys) &&
      allNonEmptyStrings &&
      Object.isFrozen(enHK) &&
      Object.isFrozen(zhHantHK),
  );
}

// I18N21 — Interpolation parameter parity across every dictionary entry
{
  const keys = Object.keys(enHK);
  const allParamsMatch = keys.every(key =>
    sameStringArray(extractPlaceholderSet(enHK[key]), extractPlaceholderSet(zhHantHK[key])),
  );

  session.test(
    "I18N21 - Interpolation parameter parity matches across all dictionary entries",
    keys.length > 0 && allParamsMatch,
  );
}

// I18N22 — Dictionary key naming convention consistency
{
  const keyPattern = /^[a-z][a-zA-Z0-9]*(\.[a-z][a-zA-Z0-9]*)+$/;
  const keys = Object.keys(enHK);
  session.test(
    "I18N22 - Dictionary keys follow dot-separated camelCase namespace convention",
    keys.length > 0 && keys.every(key => keyPattern.test(key)),
  );
}

// I18N23 — No persistent storage writes (localStorage, sessionStorage, cookies)
{
  const beforeLocalLen = globalThis.localStorage?.length ?? 0;
  const beforeSessionLen = globalThis.sessionStorage?.length ?? 0;
  const beforeCookie = globalThis.document?.cookie ?? "";

  detectBrowserLocale(["zh-HK", "en-US"]);
  setLocale("zh-Hant-HK");
  t("status.completed");
  setLocale("en-HK");
  t("progress.sectionsConfirmed", { confirmed: 1, total: 6 });

  const afterLocalLen = globalThis.localStorage?.length ?? 0;
  const afterSessionLen = globalThis.sessionStorage?.length ?? 0;
  const afterCookie = globalThis.document?.cookie ?? "";

  session.test(
    "I18N23 - i18n operations perform zero persistent storage writes",
    beforeLocalLen === afterLocalLen &&
      beforeSessionLen === afterSessionLen &&
      beforeCookie === afterCookie,
  );
}

// I18N24 — No network requests invoked by i18n operations
{
  let networkCalls = 0;
  const originalFetch = globalThis.fetch;
  let fetchPatched = false;

  try {
    if (typeof originalFetch === "function") {
      globalThis.fetch = () => {
        networkCalls += 1;
        throw new Error("Unexpected network call");
      };
      fetchPatched = true;
    }

    detectBrowserLocale(["fr-FR", "zh-TW"]);
    setLocale("zh-Hant-HK");
    t("summary.grossFinalPayment");
    setLocale("en-HK");
    t("summary.calculatedSubtotal");
  } finally {
    if (fetchPatched) {
      globalThis.fetch = originalFetch;
    }
  }

  session.test(
    "I18N24 - i18n operations execute purely in memory with zero network calls",
    networkCalls === 0,
  );
}

// I18N25 — Explicit-locale lookup and availability checks are independent of active locale
{
  const beforeLocale = getLocale();
  setLocale("zh-Hant-HK");

  const zhActive = getLocale();
  const enLookupWhileZhActive = tForLocale("en-HK", "status.completed");
  const zhLookupWhileZhActive = tForLocale("zh-Hant-HK", "status.completed");
  const enAvailableWhileZhActive = hasTranslationForLocale("en-HK", "status.completed");
  const zhMissingKey = hasTranslationForLocale("zh-Hant-HK", "missing.explicit.locale");
  const unsupportedUsesFallback =
    hasTranslationForLocale("fr-FR", "status.completed") &&
    tForLocale("fr-FR", "status.completed") === enHK["status.completed"];
  const activeLocaleUnchanged = getLocale() === "zh-Hant-HK";

  const partialI18n = createI18n({
    initialLocale: "zh-Hant-HK",
    dictionaries: {
      "en-HK": {
        "demo.shared": "English Shared",
        "demo.fallbackOnly": "English Fallback ({count})",
      },
      "zh-Hant-HK": {
        "demo.shared": "中文共用",
      },
    },
  });
  const partialChecks =
    partialI18n.hasTranslationForLocale("en-HK", "demo.shared") === true &&
    partialI18n.hasTranslationForLocale("zh-Hant-HK", "demo.fallbackOnly") === true &&
    partialI18n.tForLocale("zh-Hant-HK", "demo.fallbackOnly", { count: 0 }) ===
      "English Fallback (0)" &&
    partialI18n.tForLocale("zh-Hant-HK", "demo.shared") === "中文共用" &&
    partialI18n.hasTranslationForLocale("zh-Hant-HK", "demo.missing") === false &&
    partialI18n.getLocale() === "zh-Hant-HK";

  setLocale(beforeLocale);

  session.test(
    "I18N25 - tForLocale and hasTranslationForLocale resolve explicit locales without mutating active locale",
    zhActive === "zh-Hant-HK" &&
      enLookupWhileZhActive === enHK["status.completed"] &&
      enLookupWhileZhActive !== zhLookupWhileZhActive &&
      zhLookupWhileZhActive === zhHantHK["status.completed"] &&
      enAvailableWhileZhActive === true &&
      zhMissingKey === false &&
      unsupportedUsesFallback === true &&
      activeLocaleUnchanged &&
      partialChecks &&
      getLocale() === beforeLocale,
  );
}

session.finish();
