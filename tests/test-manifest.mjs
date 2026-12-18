// Expected IDs are independent of the test source so missing assertions fail.
function ids(prefix, count, width = 2) {
  return Array.from({ length: count }, (_, index) =>
    prefix + String(index + 1).padStart(width, "0"),
  );
}

const sharedSuites = [
  ["money", ids("MON", 24, 3)],
  ["salary", ids("SAL", 34, 3)],
  ["notice", ids("PIL", 19, 3)],
  ["annual-leave", ids("AL", 24, 3)],
  ["other-payments", ids("OP", 20, 3)],
  ["final-payment", ids("FP", 24, 3)],
  ["input-validation", ids("AV", 53, 3)],
  ["notice-leave-validation", [...ids("NV", 26), ...ids("LV", 16)]],
  ["other-review-validation", [...ids("OV", 22), ...ids("RV", 8)]],
  ["verification-dependencies", ids("VD", 27)],
  ["result-builder", ids("RB", 41)],
  ["summary-formatter", ids("SF", 23)],
  ["i18n", ids("I18N", 25)],
  ["i18n-dynamic-messages", ids("DM85-", 24)],
  ["i18n-result-worksheet", ids("RW86-", 18)],
  ["i18n-copy-links", ids("CL87-", 24)],
];

// Node-only suites may use Node.js filesystem APIs and must not be registered as browser suites.
const nodeOnlySuites = [
  ["i18n-key-integrity", ids("KI88-", 9)],
  ["ux89-regressions", ids("UX89-", 11)],
  ["presentation-v1_2", ids("PR120-", 16)],
];

const formControlIds = ["full", "partial"].flatMap(period =>
  ["proration-method", "payable-days", "proration-divisor", "proration-verified"]
    .map(field => `FC-${period}-${field}`),
);

export const nodeSuites = [
  ...sharedSuites,
  ...nodeOnlySuites,
].map(([name, expectedIds]) => ({
  file: `tests/${name}.test.js`,
  expectedIds,
}));

export const browserSuites = [
  ...sharedSuites.map(([name, expectedIds]) => ({
    file: `tests/${name}.test.html`,
    expectedIds,
  })),
  { file: "tests/input-reader.test.html", expectedIds: ids("IR", 46, 3) },
  { file: "tests/calculate-rendering.test.html", expectedIds: ids("CR", 30) },
  { file: "tests/reset-invalidation.test.html", expectedIds: ids("RI", 16) },
  { file: "tests/copy-summary.test.html", expectedIds: ids("CS", 19) },
  { file: "tests/sample-data.test.html", expectedIds: ids("SD", 10) },
  { file: "tests/acceptance-e2e.test.html", expectedIds: ids("AT", 18) },
  { file: "tests/i18n-static-ui.test.html", expectedIds: ids("UI84-", 18) },
  { file: "tests/i18n-dynamic-ui.test.html", expectedIds: ids("DU85-", 12) },
  { file: "tests/i18n-result-worksheet-ui.test.html", expectedIds: ids("RWU86-", 12) },
  { file: "tests/i18n-copy-links-ui.test.html", expectedIds: ids("CLU87-", 15) },
  { file: "tests/i18n-cross-feature-ui.test.html", expectedIds: ids("X88-", 5) },
  { file: "tests/i18n-ux89-ui.test.html", expectedIds: ids("UX89B-", 7) },
  { file: "tests/i18n-locale-detection.test.html?case=en", acceptLang: "en-US", expectedIds: ["LD01"] },
  { file: "tests/i18n-locale-detection.test.html?case=zh", acceptLang: "zh-HK", expectedIds: ["LD02"] },
  { file: "tests/i18n-locale-detection.test.html?case=unsupported", acceptLang: "fr-FR,ja-JP", expectedIds: ["LD03"] },
  { file: "tests/form-controls.debug.html", expectedIds: formControlIds },
  { file: "tests/presentation-v1_2_ui.test.html", expectedIds: ids("PRUI-", 16) },
  { file: "tests/mobile-concept-a-ui.test.html", expectedIds: ids("MOBUI-", 9) },
];
