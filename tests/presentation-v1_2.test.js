import { readFileSync } from "node:fs";
import { enHK } from "../i18n/en-hk.js";
import { zhHantHK } from "../i18n/zh-hant-hk.js";
import { createTestSession } from "./test-utils.js";

const session = createTestSession();

const indexHtml = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const stylesCss = readFileSync(new URL("../styles.css", import.meta.url), "utf8");
const appJs = readFileSync(new URL("../app.js", import.meta.url), "utf8");

function escapeRegExp(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function cssContainsRule(selector, property, value) {
  const regex = new RegExp(
    `${escapeRegExp(selector)}\\s*\\{[^}]*?${escapeRegExp(property)}\\s*:\\s*${escapeRegExp(value)}\\s*;`,
    "i",
  );
  return regex.test(stylesCss);
}

function buttonBlock(id) {
  const regex = new RegExp(`<button[^>]*?\\bid="${id}"[^>]*?>`, "i");
  const match = indexHtml.match(regex);
  return match ? match[0] : "";
}

function hasAttr(block, attribute, value) {
  const regex = new RegExp(`\\b${attribute}="${value}"`, "i");
  return regex.test(block);
}

function countMatches(text, regex) {
  return [...text.matchAll(regex)].length;
}

// PR120-01 — No external runtime dependencies, fonts, CDNs or icons
session.test(
  "PR120-01 - No external CDN, font, icon or runtime dependency is referenced",
  !/<script[^>]+src=["']https?:/i.test(indexHtml) &&
    !/<link[^>]+href=["']https?:/i.test(indexHtml) &&
    !/<img[^>]+src=["']https?:/i.test(indexHtml) &&
    !/<iframe/i.test(indexHtml) &&
    !/@import/i.test(stylesCss) &&
    !/url\(\s*['"]?https?:/i.test(stylesCss) &&
    !/cdn\.tailwindcss|fonts\.googleapis|fonts\.gstatic|Material Symbols|Red Hat Text|Instrument Sans|Red Hat Mono/i.test(
      `${indexHtml}\n${stylesCss}`,
    ) &&
    indexHtml.includes('<script type="module" src="app.js"></script>') &&
    indexHtml.includes('<link rel="stylesheet" href="styles.css" />'),
);

// PR120-02 — Approved light-theme palette tokens
{
  const tokens = {
    "--color-primary": "#005396",
    "--color-background": "#f5f6fa",
    "--color-surface": "#ffffff",
    "--color-surface-secondary": "#f2f3fb",
    "--color-border": "#d1d5df",
    "--color-input-border": "#717783",
    "--color-text": "#191c21",
    "--color-text-secondary": "#414751",
    "--color-success": "#107c10",
    "--color-warning": "#8a5100",
    "--color-error": "#ba1a1a",
    "--color-info-container": "#ebf3fc",
  };
  const mismatches = Object.entries(tokens).filter(([token, value]) => {
    const regex = new RegExp(`${token}\\s*:\\s*${value}\\s*;`, "i");
    return !regex.test(stylesCss);
  });
  session.test(
    "PR120-02 - Approved light-theme CSS Custom Properties are centrally defined",
    mismatches.length === 0,
  );
}

// PR120-03 — Typography scale and tabular numerals
session.test(
  "PR120-03 - Typography scale, system font stack and tabular numerals follow the design system",
  cssContainsRule("#gross-total", "font-size", "28px") &&
    cssContainsRule("#gross-total", "font-weight", "600") &&
    cssContainsRule(".form-section > h2", "font-size", "20px") &&
    cssContainsRule(".form-section > h2", "font-weight", "600") &&
    cssContainsRule(".summary-card h2", "font-size", "16px") &&
    cssContainsRule(".summary-card h2", "font-weight", "600") &&
    cssContainsRule(".form-field label", "font-size", "14px") &&
    cssContainsRule(".kpi-label", "font-size", "12px") &&
    cssContainsRule("#gross-total", "font-variant-numeric", "tabular-nums") &&
    cssContainsRule("dd", "font-variant-numeric", "tabular-nums") &&
    /--font-sans:\s*[^;]*(system|Segoe UI|PingFang|Microsoft JhengHei)/i.test(stylesCss) &&
    !/font-family:\s*["']?(Red Hat|Instrument|Noto Sans TC)/i.test(stylesCss),
);

// PR120-04 — Spacing, radii, motion and hidden-state rules
session.test(
  "PR120-04 - Spacing scale, radii, reduced-motion and [hidden] overrides are present",
  /--space-1:\s*4px;/.test(stylesCss) &&
    /--space-8:\s*32px;/.test(stylesCss) &&
    /--radius-xs:\s*4px;/.test(stylesCss) &&
    /--radius-xl:\s*12px;/.test(stylesCss) &&
    /@media\s*\(prefers-reduced-motion:\s*reduce\)/.test(stylesCss) &&
    /\[hidden\]\s*\{[^}]*display:\s*none\s*!important;/i.test(stylesCss),
);

// PR120-05 — Command bar preserves existing controls, attributes and release label
{
  const calculate = buttonBlock("calculate-payment");
  const loadSample = buttonBlock("load-sample-data");
  const reset = buttonBlock("reset-form");
  const headerMatch = indexHtml.match(/<header class="app-header">([\s\S]*?)<\/header>/);
  const header = headerMatch ? headerMatch[1] : "";
  const formMatch = indexHtml.match(
    /<form id="final-payment-form"[\s\S]*?<\/form>/,
  );
  const form = formMatch ? formMatch[0] : "";
  // Stage 9.9.1 release preparation: version label bumped to v1.2.0 across
  // index.html, i18n app.version, app.js versionLabel and these assertions.
  session.test(
    "PR120-05 - Command bar preserves button IDs, disabled state and language switcher contract",
    hasAttr(calculate, "type", "button") &&
      /\bdisabled\b/.test(calculate) &&
      hasAttr(loadSample, "type", "button") &&
      /\bdisabled\b/.test(loadSample) &&
      hasAttr(reset, "type", "button") &&
      /\bdisabled\b/.test(reset) &&
      header.includes('id="calculate-payment"') &&
      header.includes('id="load-sample-data"') &&
      header.includes('id="reset-form"') &&
      !form.includes('id="calculate-payment"') &&
      header.includes('id="language-switcher"') &&
      hasAttr(buttonBlock("lang-en"), "data-locale", "en-HK") &&
      hasAttr(buttonBlock("lang-en"), "aria-pressed", "true") &&
      hasAttr(buttonBlock("lang-zh"), "data-locale", "zh-Hant-HK") &&
      hasAttr(buttonBlock("lang-zh"), "aria-pressed", "false") &&
      enHK["app.version"] === "v1.2.0 Portfolio Release" &&
      zhHantHK["app.version"] === "v1.2.0 作品集版本" &&
      enHK["app.footerBrand"] === "FinalPay HK — v1.2.0 Portfolio Release" &&
      zhHantHK["app.footerBrand"] === "FinalPay HK — v1.2.0 作品集版本" &&
      !/v1\.1\.0/.test(indexHtml) &&
      indexHtml.includes("v1.2.0 Portfolio Release"),
  );
}

// PR120-06 — Single authoritative KPI ribbon elements and summary panel order
{
  const uniqueId = (id) => countMatches(indexHtml, new RegExp(`id="${id}"`, "g")) === 1;
  const ribbonIndex = indexHtml.indexOf('class="kpi-ribbon"');
  const layoutIndex = indexHtml.indexOf('class="app-layout"');
  const kpiIds = [
    "total-type",
    "gross-total",
    "calculation-status",
    "progress-label",
    "verification-progress",
    "progress-text",
  ];
  const summaryCards = [
    ...indexHtml.matchAll(/<section class="summary-card"[^>]*>([\s\S]*?)<\/section>/g),
  ];
  const warningsCard = indexHtml.match(/id="warnings-card"[\s\S]*?<h2[^>]*>([\s\S]*?)<\/h2>/);
  session.test(
    "PR120-06 - KPI ribbon uses single authoritative state elements and no hardcoded UAT001 total",
    kpiIds.every(uniqueId) &&
      /<section[\s\S]*?class="kpi-ribbon"[^>]*data-i18n-aria-label="summary\.heading"/.test(
        indexHtml,
      ) &&
      ribbonIndex > 0 &&
      ribbonIndex < layoutIndex &&
      indexHtml.includes('id="verification-progress"') &&
      /id="verification-progress"[\s\S]*?aria-labelledby="progress-label"/.test(indexHtml) &&
      summaryCards.length >= 4 &&
      summaryCards[1][0].includes('id="warnings-card"') &&
      summaryCards[2][0].includes("Calculation Details") &&
      !indexHtml.includes("37,600") &&
      !indexHtml.includes("HK$37,600.00") &&
      !indexHtml.includes("6 of 6"),
  );
}

// PR120-07 — Roll-up rows are visually distinguished from statutory/contractual components
session.test(
  "PR120-07 - Annual leave and other payment roll-ups are visually distinct from component lines",
  /<dt class="breakdown-component-label"[^>]*data-i18n="summary\.statutoryLeave"/.test(
    indexHtml,
  ) &&
    /<dt class="breakdown-component-label"[^>]*data-i18n="summary\.contractualLeave"/.test(
      indexHtml,
    ) &&
    /<dt class="breakdown-rollup-label"[^>]*data-i18n="summary\.annualLeaveRollup"/.test(
      indexHtml,
    ) &&
    /<dt class="breakdown-rollup-label"[^>]*data-i18n="summary\.otherPaymentsRollup"/.test(
      indexHtml,
    ) &&
    /<dd id="result-annual-leave" class="breakdown-rollup-value"/.test(indexHtml) &&
    /<dd id="result-other-payments" class="breakdown-rollup-value"/.test(indexHtml) &&
    cssContainsRule(".breakdown-rollup-label", "background", "var(--color-surface-secondary)") &&
    cssContainsRule(".breakdown-rollup-value", "border-top", "2px solid var(--color-border)"),
);

// PR120-08 — All nine official links preserved
{
  const officialSection = indexHtml.match(
    /<section[^>]*id="official-references"[\s\S]*?<\/section>/,
  );
  const sectionHtml = officialSection ? officialSection[0] : "";
  const links = [...sectionHtml.matchAll(/<a\b[^>]*data-official-link="([^"]+)"[^>]*>/g)];
  const expectedIds = [
    "cap57b",
    "cap57c",
    "cap57d",
    "avgWagesCalc",
    "cap57i",
    "statutoryCalc",
    "mpfOffsetting",
    "mpfaEmployees",
    "irdObligations",
  ];
  session.test(
    "PR120-08 - All nine official reference links remain static, safe and present",
    links.length === 9 &&
      expectedIds.every((id) => links.some((match) => match[1] === id)) &&
      links.every(
        (match) =>
          /target="_blank"/.test(match[0]) &&
          /rel="noopener noreferrer"/.test(match[0]) &&
          /href="https:\/\//.test(match[0]),
      ) &&
      indexHtml.includes('href="#official-references"'),
  );
}

// PR120-09 — Conditional fields, verification controls and section contracts preserved
{
  const sectionIds = [
    "employment",
    "salary",
    "notice",
    "annual-leave",
    "other-payments",
    "review",
    "final-summary",
  ];
  const disabledIds = [
    "proration-basis",
    "salary-overlap-verified",
    "notice-basis-verified",
    "leave-overlap-verified",
    "other-payments-overlap-verified",
    "other-payments-duplicates-verified",
    "add-payment",
  ];
  const verificationIds = [
    "employment-verified",
    "proration-verified",
    "salary-verified",
    "salary-overlap-verified",
    "notice-verified",
    "notice-basis-verified",
    "notice-wages-verified",
    "leave-entitlement-verified",
    "leave-wages-verified",
    "leave-overlap-verified",
    "contractual-leave-verified",
    "contractual-rate-verified",
    "other-payments-verified",
    "other-payments-overlap-verified",
    "other-payments-duplicates-verified",
  ];
  const workspaceMatch = indexHtml.match(/<main class="workspace">([\s\S]*?)<\/main>/);
  const workspace = workspaceMatch ? workspaceMatch[1] : "";
  session.test(
    "PR120-09 - Conditional fields, verification controls and workspace section contracts are preserved",
    sectionIds.every(
      (id) =>
        workspace.includes(`id="${id}"`) &&
        new RegExp(`<section class="form-section" id="${id}"`).test(workspace),
    ) &&
    verificationIds.every((id) => indexHtml.includes(`id="${id}"`)) &&
    disabledIds.every((id) => {
      const tag = indexHtml.match(new RegExp(`<[^>]*id="${id}"[^>]*>`));
      return Boolean(tag) && /\bdisabled\b/.test(tag[0]);
    }) &&
    indexHtml.includes('class="other-payment-template"') === false &&
    indexHtml.includes('id="other-payment-template"') &&
    indexHtml.includes('id="other-payment-items"') &&
    indexHtml.includes('class="table-container"') &&
    indexHtml.includes('class="table-scroll-hint"'),
  );
}

// PR120-10 — Static accessibility contracts
{
  const ids = [...indexHtml.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
  const duplicates = ids.filter((id, index) => ids.indexOf(id) !== index);
  const withoutTemplate = indexHtml.replace(
    /<template id="other-payment-template">[\s\S]*?<\/template>/,
    "",
  );
  const describedBy = [...withoutTemplate.matchAll(/aria-describedby="([^"]+)"/g)]
    .flatMap((match) => match[1].trim().split(/\s+/))
    .filter((id) => !ids.includes(id));
  const controls = [
    ...withoutTemplate.matchAll(/<(input|select|textarea)\b[^>]*>/g),
  ].filter((match) => !/type="checkbox"/.test(match[0]) || /id="/.test(match[0]));
  const unlabeled = controls.filter((match) => {
    const idMatch = match[0].match(/\bid="([^"]+)"/);
    const id = idMatch ? idMatch[1] : "";
    const before = withoutTemplate.slice(0, match.index);
    const wrappedInLabel = before.lastIndexOf("<label") > before.lastIndexOf("</label>");
    return (
      !wrappedInLabel &&
      !(id && withoutTemplate.includes(`for="${id}"`)) &&
      !/aria-label=/.test(match[0])
    );
  });
  session.test(
    "PR120-10 - No duplicate IDs, broken aria-describedby or unlabeled controls; guidance disclosures preserved",
    duplicates.length === 0 &&
      describedBy.length === 0 &&
      unlabeled.length === 0 &&
      countMatches(indexHtml, /<details class="hr-guidance">/g) === 5 &&
      /id="error-summary"[\s\S]*?role="alert"[\s\S]*?tabindex="-1"/.test(indexHtml) &&
      /id="error-summary"[\s\S]*?aria-labelledby="error-summary-heading"/.test(indexHtml),
  );
}

// PR120-11 — Responsive and motion media queries cover approved viewports
session.test(
  "PR120-11 - Responsive breakpoints cover desktop, tablet, mobile and compact KPI ribbon",
  /@media\s*\(max-width:\s*1280px\)/.test(stylesCss) &&
    /@media\s*\(max-width:\s*1080px\)/.test(stylesCss) &&
    /@media\s*\(max-width:\s*820px\)/.test(stylesCss) &&
    /@media\s*\(max-width:\s*760px\)/.test(stylesCss) &&
    /@media\s*\(max-width:\s*480px\)/.test(stylesCss) &&
    /@media\s*\(max-width:\s*820px\)[\s\S]*?\.kpi-ribbon\s*\{[^}]*grid-template-columns:\s*repeat\(2,\s*minmax\(0,\s*1fr\)\)/.test(
      stylesCss,
    ) &&
    /@media\s*\(max-width:\s*760px\)[\s\S]*?\.app-layout\s*\{[^}]*grid-template-columns:\s*minmax\(0,\s*1fr\)/.test(
      stylesCss,
    ) &&
    /@media\s*\(max-width:\s*760px\)[\s\S]*?\.command-actions\s*\{[^}]*width:\s*100%/.test(
      stylesCss,
    ),
);

// PR120-12 — New ribbon bindings use existing bilingual keys (no key drift)
{
  const boundKeys = [
    "summary.heading",
    "progress.label",
    "scope.informational",
    "notice.mpfScope",
    "summary.grossFinalPayment",
    "warnings.disclaimer",
    "links.heading",
    "links.summary",
    "worksheet.paymentBreakdown",
  ];
  session.test(
    "PR120-12 - Ribbon, sidebar and breakdown bindings use existing keys with en/zh parity",
    boundKeys.every(
        (key) =>
          indexHtml.includes(`data-i18n="${key}"`) ||
          indexHtml.includes(`data-i18n-aria-label="${key}"`),
      ) &&
      boundKeys.every(
        (key) =>
          Object.hasOwn(enHK, key) &&
          Object.hasOwn(zhHantHK, key) &&
          enHK[key].trim().length > 0 &&
          zhHantHK[key].trim().length > 0,
      ) &&
      Object.keys(enHK).length === 479 &&
      Object.keys(zhHantHK).length === 479,
  );
}

// PR120-13 — AUD120-01: blocking error summary remains visible outside the form
{
  const formMatch = indexHtml.match(/<form id="final-payment-form"[\s\S]*?<\/form>/);
  const form = formMatch ? formMatch[0] : "";
  const workspaceMatch = indexHtml.match(/<main class="workspace">([\s\S]*?)<\/main>/);
  const workspace = workspaceMatch ? workspaceMatch[1] : "";
  const errorSummaryIndex = workspace.indexOf('id="error-summary"');
  const formIndexInWorkspace = workspace.indexOf('id="final-payment-form"');
  const finalSummaryIndex = workspace.indexOf('id="final-summary"');
  session.test(
    "PR120-13 - AUD120-01 Error summary sits outside the hidden form before Final Worksheet",
    !form.includes('id="error-summary"') &&
      errorSummaryIndex > 0 &&
      errorSummaryIndex > formIndexInWorkspace &&
      errorSummaryIndex < finalSummaryIndex &&
      /<div\s+id="error-summary"[\s\S]*?role="alert"[\s\S]*?aria-labelledby="error-summary-heading"[\s\S]*?tabindex="-1"/.test(
        workspace,
      ) &&
      workspace.includes('id="error-summary-list"'),
  );
}

// PR120-14 — AUD120-03: polite live region restored on Payment Summary card only
{
  const ribbonMatch = indexHtml.match(/<section[\s\S]*?class="kpi-ribbon"[\s\S]*?<\/section>/);
  const ribbon = ribbonMatch ? ribbonMatch[0] : "";
  const summaryCardMatch = ribbon.match(
    /<div class="kpi-card kpi-summary-card"[^>]*>[\s\S]*?<\/div>\s*<\/div>/,
  );
  const summaryCard = summaryCardMatch ? summaryCardMatch[0] : "";
  const breakdownCardMatch = indexHtml.match(
    /<section class="summary-card"([^>]*)>\s*<h2 data-i18n="worksheet\.paymentBreakdown">/,
  );
  session.test(
    "PR120-14 - AUD120-03 KPI Payment Summary is the sole polite live region in the ribbon",
    /^<section[\s\S]*?class="kpi-ribbon"[^>]*>/.test(ribbon) &&
      !/^<section[^>]*aria-live=/.test(ribbon) &&
      summaryCard.includes('class="kpi-card kpi-summary-card" aria-live="polite"') &&
      summaryCard.includes('id="total-type"') &&
      summaryCard.includes('id="gross-total"') &&
      summaryCard.includes('id="calculation-status"') &&
      (ribbon.match(/aria-live=/g) ?? []).length === 1 &&
      breakdownCardMatch !== null &&
      !/aria-live=/.test(breakdownCardMatch[1]) &&
      indexHtml.includes('id="warnings-card" aria-live="polite"'),
  );
}

// PR120-15 — AUD120-04: worksheet status semantic colour specificity
session.test(
  "PR120-15 - AUD120-04 Worksheet status semantic colour rules override base colour",
  cssContainsRule("#worksheet-status", "color", "var(--color-text-secondary)") &&
    new RegExp(
      `#worksheet-status\\.status-completed\\s*\\{[^}]*?color\\s*:\\s*var\\(--color-success\\)\\s*;`,
      "i",
    ).test(stylesCss) &&
    new RegExp(
      `#worksheet-status\\.status-review\\s*\\{[^}]*?color\\s*:\\s*var\\(--color-warning\\)\\s*;`,
      "i",
    ).test(stylesCss) &&
    new RegExp(
      `#worksheet-status\\.status-error\\s*\\{[^}]*?color\\s*:\\s*var\\(--color-error\\)\\s*;`,
      "i",
    ).test(stylesCss),
);

// PR120-16 — AUD120-02: non-section hash fragments do not switch workspace section
session.test(
  "PR120-16 - AUD120-02 Hash navigation reveals non-section anchors without switching sections",
  /function getHashTargetId\(\)/.test(appJs) &&
    /validSectionIds\.has\(hashTargetId\)/.test(appJs) &&
    /getElementById\(hashTargetId\)/.test(appJs) &&
    /target\.scrollIntoView\(\{\s*block:\s*"nearest"\s*\}\)/.test(appJs) &&
    !/window\.addEventListener\("hashchange",\s*\(\)\s*=>\s*\{\s*showSection\(getCurrentSection\(\)\);/.test(
      appJs,
    ) &&
    indexHtml.includes('href="#official-references"'),
);

session.finish();
