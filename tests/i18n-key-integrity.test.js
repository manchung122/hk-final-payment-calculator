import { enHK } from "../i18n/en-hk.js";
import { zhHantHK } from "../i18n/zh-hant-hk.js";
import { createTestSession } from "./test-utils.js";
import {
  DYNAMIC_REVIEW_SUFFIXES,
  extractKeyReferences,
  listProductionFiles,
  readProductionSources,
  scanTranslationKeys,
} from "./translation-key-scanner.mjs";

const session = createTestSession();

function placeholderNames(template) {
  return [...template.matchAll(/\{([a-zA-Z0-9_]+)\}/g)]
    .map((match) => match[1])
    .sort();
}

function hasReference(result, key, file) {
  return result.references.some(
    (reference) => reference.key === key && (!file || reference.file === file),
  );
}

const productionSources = readProductionSources();
const productionScan = scanTranslationKeys({
  sources: productionSources,
  enDictionary: enHK,
  zhDictionary: zhHantHK,
});

// KI88-01 — Every recognized production translation key exists in both dictionaries
{
  const firstError = productionScan.errors[0] ?? "";
  session.test(
    "KI88-01 - Every recognized production translation reference exists in both dictionaries",
    productionSources.length > 0 &&
      productionScan.errors.length === 0 &&
      productionScan.missing.length === 0 &&
      productionScan.dynamicMissing.length === 0 &&
      firstError === "" &&
      productionScan.references.length > 0,
  );
}

// KI88-02 — Dictionaries remain at 479 keys per locale with full key and placeholder parity (Stage 9.8.2.4.3 adds 5 mobile navigation keys)
{
  const enKeys = Object.keys(enHK).sort();
  const zhKeys = Object.keys(zhHantHK).sort();
  const onlyEn = enKeys.filter((key) => !Object.hasOwn(zhHantHK, key));
  const onlyZh = zhKeys.filter((key) => !Object.hasOwn(enHK, key));
  const placeholderMismatches = enKeys.filter(
    (key) =>
      Object.hasOwn(zhHantHK, key) &&
      placeholderNames(enHK[key]).join(",") !== placeholderNames(zhHantHK[key]).join(","),
  );

  session.test(
    "KI88-02 - Both dictionaries retain 479 keys with full key and interpolation placeholder parity",
    enKeys.length === 479 &&
      zhKeys.length === 479 &&
      onlyEn.length === 0 &&
      onlyZh.length === 0 &&
      placeholderMismatches.length === 0,
  );
}

// KI88-03 — All production reference categories are extracted from HTML and JavaScript
{
  const linkKeys = [
    "links.cap57b",
    "links.cap57c",
    "links.cap57d",
    "links.avgWagesCalc",
    "links.cap57i",
    "links.statutoryCalc",
    "links.mpfOffsetting",
    "links.mpfaEmployees",
    "links.irdObligations",
  ];
  const categoriesCovered =
    hasReference(productionScan, "app.pageTitle", "index.html") &&
    hasReference(productionScan, "salary.finalPayrollMonthPlaceholder", "index.html") &&
    hasReference(productionScan, "a11y.languageSwitcher", "index.html") &&
    hasReference(productionScan, "scope.error", "ui/result-renderer.js") &&
    hasReference(productionScan, "copySummary.title", "application/summary-formatter.js") &&
    hasReference(productionScan, "employment.probation.yes", "ui/result-renderer.js") &&
    hasReference(productionScan, "employment.probation.yes", "application/summary-formatter.js") &&
    hasReference(productionScan, "validation.common.dateMissing", "application/validation-helpers.js") &&
    hasReference(productionScan, "details.priorWages", "application/result-builder.js") &&
    hasReference(productionScan, "formula.priorWages", "application/result-builder.js") &&
    hasReference(productionScan, "result.reason.overpayment", "application/result-builder.js") &&
    hasReference(productionScan, "nav.tooltip.confirmed", "ui/verification.js") &&
    linkKeys.every((key) => hasReference(productionScan, key, "i18n/official-links.js"));

  const attributeSource = [
    {
      file: "index.html",
      content:
        '<div title="nav.tooltip.confirmed" data-i18n-title="nav.tooltip.error" ' +
        'data-i18n-placeholder="salary.finalPayrollMonthPlaceholder"></div>',
    },
  ];
  const attributeReferences = extractKeyReferences(attributeSource).references.map(
    (reference) => reference.key,
  );

  session.test(
    "KI88-03 - HTML attributes, direct calls, mappings, metadata and official link keys are all extracted",
    categoriesCovered &&
      linkKeys.length === 9 &&
      attributeReferences.includes("nav.tooltip.confirmed") &&
      attributeReferences.includes("nav.tooltip.error") &&
      attributeReferences.includes("salary.finalPayrollMonthPlaceholder"),
  );
}

// KI88-04 — Dynamic review-validation key prefixes expand to supported yes/confirm keys
{
  const expectedPrefixes = [
    "validation.review.deductions",
    "validation.review.endOfYear",
    "validation.review.longService",
    "validation.review.otherEntitlements",
    "validation.review.severance",
    "validation.review.specialCircumstances",
    "validation.review.taxClearance",
  ];
  const discoveredPrefixes = [
    ...new Set(productionScan.dynamicPrefixes.map((item) => item.prefix)),
  ].sort();
  const expectedDynamicKeys = expectedPrefixes.flatMap((prefix) =>
    DYNAMIC_REVIEW_SUFFIXES.map((suffix) => `${prefix}.${suffix}`),
  );
  const allDynamicKeysExist = expectedDynamicKeys.every(
    (key) => Object.hasOwn(enHK, key) && Object.hasOwn(zhHantHK, key),
  );
  const notOrphaned = expectedDynamicKeys.every(
    (key) => !productionScan.orphans.includes(key),
  );
  const dynamicKeysResolved = productionScan.dynamicReferences
    .map((item) => item.key)
    .filter((key, index, list) => list.indexOf(key) === index)
    .sort();

  session.test(
    "KI88-04 - Every review-validation prefix expands to supported yes/confirm keys in both dictionaries",
    discoveredPrefixes.length === expectedPrefixes.length &&
      discoveredPrefixes.join(",") === expectedPrefixes.join(",") &&
      allDynamicKeysExist &&
      notOrphaned &&
      dynamicKeysResolved.length === 14 &&
      dynamicKeysResolved.join(",") === [...expectedDynamicKeys].sort().join(","),
  );
}

// KI88-05 — Non-production files and non-key literals are excluded
{
  const productionFiles = listProductionFiles();
  const excludesDictionaries = !productionFiles.some(
    (file) => file === "i18n/en-hk.js" || file === "i18n/zh-hant-hk.js",
  );
  const excludesTestsDocsAndCss = !productionFiles.some(
    (file) =>
      file.startsWith("tests/") ||
      file.startsWith("docs/") ||
      file.endsWith(".css") ||
      file.endsWith(".md"),
  );
  const syntheticSource = [
    {
      file: "index.html",
      content:
        '<script src="app.js"></script>\n' +
        '<link rel="stylesheet" href="styles.css" />\n' +
        '<p data-i18n="app.subtitle">Subtitle</p>',
    },
    {
      file: "ui/synthetic.js",
      content: 'const version = "v1.0.0";\nconst selector = "#final-payment-form";\n',
    },
  ];
  const syntheticExtract = extractKeyReferences(syntheticSource);
  const extractedKeys = syntheticExtract.references.map((reference) => reference.key);

  session.test(
    "KI88-05 - Dictionary files, tests, docs, CSS and filename literals are not treated as key references",
    productionFiles.includes("index.html") &&
      productionFiles.includes("application/summary-formatter.js") &&
      productionFiles.includes("i18n/messages.js") &&
      excludesDictionaries &&
      excludesTestsDocsAndCss &&
      extractedKeys.length === 1 &&
      extractedKeys[0] === "app.subtitle" &&
      syntheticExtract.ignoredLiterals.some((item) => item.literal === "app.js") &&
      syntheticExtract.ignoredLiterals.some((item) => item.literal === "styles.css"),
  );
}

// KI88-06 — Negative test: an invalid mapping key such as common.unsure is detected with its location
{
  const badSource = [
    {
      file: "ui/probation-fixture.js",
      content: [
        "export const PROBATION_STATUS_KEYS = Object.freeze({",
        '  yes: "employment.probation.yes",',
        '  no: "employment.probation.no",',
        '  unsure: "common.unsure",',
        "});",
      ].join("\n"),
    },
  ];
  const result = scanTranslationKeys({
    sources: badSource,
    enDictionary: enHK,
    zhDictionary: zhHantHK,
  });
  const hasMissing = (locale) =>
    result.missing.some(
      (item) =>
        item.key === "common.unsure" &&
        item.file === "ui/probation-fixture.js" &&
        item.line === 4 &&
        item.locale === locale,
    );
  const hasMessage = (locale) =>
    result.errors.some(
      (message) =>
        message.includes('ui/probation-fixture.js:4:') &&
        message.includes('"common.unsure"') &&
        message.includes(locale),
    );

  session.test(
    "KI88-06 - Invalid mapping-object key common.unsure is reported with file, line and locale",
    result.missing.length === 2 &&
      hasMissing("en-HK") &&
      hasMissing("zh-Hant-HK") &&
      hasMessage("en-HK") &&
      hasMessage("zh-Hant-HK") &&
      !result.missing.some((item) => item.key === "employment.probation.yes"),
  );
}

// KI88-07 — Negative test: invalid HTML attribute and metadata keys, including one-locale-only keys
{
  const badSource = [
    {
      file: "index.html",
      content: '<p data-i18n="missing.attr"></p>',
    },
    {
      file: "application/validation.js",
      content: 'const issue = { messageKey: "validation.missingKey" };',
    },
    {
      file: "i18n/official-links.js",
      content: 'const link = { labelKey: "links.missingLabel" };',
    },
    {
      file: "ui/single-locale.js",
      content: 'const key = "sample.onlyEn";',
    },
  ];
  const result = scanTranslationKeys({
    sources: badSource,
    enDictionary: { ...enHK, "sample.onlyEn": "Only English" },
    zhDictionary: zhHantHK,
  });
  const missingAt = (file, line, key, locale) =>
    result.missing.some(
      (item) =>
        item.file === file &&
        item.line === line &&
        item.key === key &&
        item.locale === locale,
    );

  session.test(
    "KI88-07 - Invalid HTML attribute, structured metadata and single-locale keys report locations and affected locales",
    missingAt("index.html", 1, "missing.attr", "en-HK") &&
      missingAt("index.html", 1, "missing.attr", "zh-Hant-HK") &&
      missingAt("application/validation.js", 1, "validation.missingKey", "zh-Hant-HK") &&
      missingAt("i18n/official-links.js", 1, "links.missingLabel", "zh-Hant-HK") &&
      missingAt("ui/single-locale.js", 1, "sample.onlyEn", "zh-Hant-HK") &&
      !result.missing.some(
        (item) => item.key === "sample.onlyEn" && item.locale === "en-HK",
      ) &&
      result.errors.some(
        (message) =>
          message.includes('index.html:1:') && message.includes('"missing.attr"'),
      ),
  );
}

// KI88-08 — Negative test: documented dynamic prefixes report missing yes/confirm keys
{
  const zhWithoutConfirm = { ...zhHantHK };
  delete zhWithoutConfirm["validation.review.severance.confirm"];
  const dynamicSource = [
    {
      file: "application/review-validation.js",
      content: 'const row = ["severance", "validation.review.severance"];\nconst bad = "validation.review.unknown";',
    },
  ];
  const result = scanTranslationKeys({
    sources: dynamicSource,
    enDictionary: enHK,
    zhDictionary: zhWithoutConfirm,
  });
  const severanceMissing = result.dynamicMissing.some(
    (item) =>
      item.key === "validation.review.severance.confirm" &&
      item.suffix === "confirm" &&
      item.locale === "zh-Hant-HK" &&
      item.file === "application/review-validation.js" &&
      item.line === 1,
  );
  const unknownPrefixMissing = DYNAMIC_REVIEW_SUFFIXES.every((suffix) =>
    ["en-HK", "zh-Hant-HK"].every((locale) =>
      result.dynamicMissing.some(
        (item) =>
          item.key === `validation.review.unknown.${suffix}` &&
          item.locale === locale &&
          item.line === 2,
      ),
    ),
  );

  session.test(
    "KI88-08 - Missing dynamic yes/confirm keys and unknown dynamic prefixes are reported",
    severanceMissing &&
      unknownPrefixMissing &&
      !result.dynamicMissing.some(
        (item) => item.key === "validation.review.severance.yes",
      ) &&
      result.errors.some(
        (message) =>
          message.includes('application/review-validation.js:1:') &&
          message.includes('"validation.review.severance.confirm"') &&
          message.includes("dynamic translation key") &&
          message.includes('(pattern "validation.review.severance" + "confirm")') &&
          message.includes("zh-Hant-HK"),
      ),
  );
}

// KI88-09 — Potentially unused keys stay diagnostic; dynamic and defensive keys are not misreported
{
  const smallDictionaries = {
    en: {
      "employment.probation.yes": "Under Probation",
      "validation.review.sample.yes": "Yes",
      "validation.review.sample.confirm": "Confirm",
      "defensive.fallback": "Safe fallback",
      "unused.example": "Unused English",
    },
    zh: {
      "employment.probation.yes": "試用期內",
      "validation.review.sample.yes": "是",
      "validation.review.sample.confirm": "確認",
      "defensive.fallback": "安全後備",
      "unused.example": "未使用中文",
    },
  };
  const smallScan = scanTranslationKeys({
    sources: [
      {
        file: "ui/sample.js",
        content: [
          'const key = "employment.probation.yes";',
          'const reviewPrefix = "validation.review.sample";',
          'const defensiveFallback = { key: "defensive.fallback" };',
        ].join("\n"),
      },
    ],
    enDictionary: smallDictionaries.en,
    zhDictionary: smallDictionaries.zh,
  });
  const smallDynamicKeys = smallScan.dynamicReferences.map((item) => item.key);

  session.test(
    "KI88-09 - Potentially unused keys are diagnostic and dynamic/defensive keys are not misclassified",
    smallScan.errors.length === 0 &&
      smallScan.missing.length === 0 &&
      smallScan.dynamicMissing.length === 0 &&
      smallScan.orphans.length === 1 &&
      smallScan.orphans[0] === "unused.example" &&
      smallDynamicKeys.includes("validation.review.sample.yes") &&
      smallDynamicKeys.includes("validation.review.sample.confirm") &&
      !smallScan.orphans.includes("defensive.fallback") &&
      Array.isArray(productionScan.orphans) &&
      productionScan.dynamicReferences.length === 14 &&
      productionScan.dynamicReferences.every((item) => !productionScan.orphans.includes(item.key)) &&
      productionScan.ignoredLiterals.every((item) => typeof item.literal === "string"),
  );
}

// Report actionable production key diagnostics through the structured runner
// error channel so the parent runner displays key, locale, location and pattern details.
session.finish(...productionScan.errors);
