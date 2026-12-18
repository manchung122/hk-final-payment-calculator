import { readFileSync } from "fs";
import { getBlockingIssues } from "../ui/result-renderer.js";
import { createTestSession } from "./test-utils.js";

const session = createTestSession();

const indexHtml = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const stylesCss = readFileSync(new URL("../styles.css", import.meta.url), "utf8");

function elementBlock(html, id) {
  const regex = new RegExp(`<button[^>]*?\\bid="${id}"[^>]*?>`, "i");
  const match = html.match(regex);
  return match ? match[0] : "";
}

function hasAttribute(html, id, attribute, expectedValue) {
  const block = elementBlock(html, id);
  const regex = new RegExp(
    `\\b${attribute}="(${expectedValue.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})"`,
  );
  return regex.test(block);
}

function attributePresent(html, id, attribute, value) {
  const block = elementBlock(html, id);
  const regex = new RegExp(
    `\\b${attribute}="${value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"`,
  );
  return regex.test(block);
}

function cssContainsRule(selector, property, value) {
  const escapedSelector = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const regex = new RegExp(
    `${escapedSelector}\\s*\\{[^}]*?${property}\\s*:\\s*${value}\\s*;`,
  );
  return regex.test(stylesCss);
}

function relativeLuminance(hex) {
  const channels = [1, 3, 5].map((index) => {
    const value = parseInt(hex.slice(index, index + 2), 16) / 255;
    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

function contrastRatio(foreground, background) {
  const lighter = Math.max(relativeLuminance(foreground), relativeLuminance(background));
  const darker = Math.min(relativeLuminance(foreground), relativeLuminance(background));
  return (lighter + 0.05) / (darker + 0.05);
}

// UX89-04 — Language button accessibility
session.test(
  "UX89-01 - #lang-en has lang=\"en-HK\"",
  hasAttribute(indexHtml, "lang-en", "lang", "en-HK"),
);

session.test(
  "UX89-02 - #lang-zh has lang=\"zh-Hant-HK\"",
  hasAttribute(indexHtml, "lang-zh", "lang", "zh-Hant-HK"),
);

session.test(
  "UX89-03 - #lang-en preserves type, data-locale and aria-pressed",
  attributePresent(indexHtml, "lang-en", "type", "button") &&
    attributePresent(indexHtml, "lang-en", "data-locale", "en-HK") &&
    attributePresent(indexHtml, "lang-en", "aria-pressed", "true"),
);

session.test(
  "UX89-04 - #lang-zh preserves type, data-locale and aria-pressed",
  attributePresent(indexHtml, "lang-zh", "type", "button") &&
    attributePresent(indexHtml, "lang-zh", "data-locale", "zh-Hant-HK") &&
    attributePresent(indexHtml, "lang-zh", "aria-pressed", "false"),
);

// UX89-02 — Colour contrast
// Stage 9.7 presentation update: replaced legacy #475569/#1d4ed8 colour
// assertions with the approved v1.2 light-theme palette and WCAG AA checks.
session.test(
  "UX89-05 - #total-type base text colour is approved #414751 with AA contrast",
  cssContainsRule("#total-type", "color", "#414751") &&
    contrastRatio("#414751", "#f2f3fb") >= 4.5,
);

session.test(
  "UX89-06 - .status-neutral text colour is approved #414751 with AA contrast",
  cssContainsRule(".status-neutral", "color", "#414751") &&
    contrastRatio("#414751", "#ffffff") >= 4.5 &&
    contrastRatio("#414751", "#f2f3fb") >= 4.5,
);

session.test(
  "UX89-07 - active sidebar navigation colour is approved #005396 with AA contrast",
  cssContainsRule(".sidebar nav a.active", "color", "#005396") &&
    contrastRatio("#005396", "#ebf3fc") >= 4.5,
);

session.test(
  "UX89-08 - footer paragraph text colour is approved #414751 with AA contrast",
  cssContainsRule(".app-footer p", "color", "#414751") &&
    contrastRatio("#414751", "#ffffff") >= 4.5,
);

// UX89-03 — Blocking error summary gating (W011/W012 never blocking)
session.test(
  "UX89-09 - blocking issues include error-severity ERR codes and exclude W011/W012",
  (() => {
    const result = {
      issues: [
        { code: "ERR001", severity: "error", field: "termination-date" },
        { code: "ERR004", severity: "error", field: null },
        { code: "W011", severity: "review", field: null },
        { code: "W012", severity: "review", field: null },
        { code: "W005", severity: "informational", field: null },
      ],
    };
    const codes = getBlockingIssues(result).map((issue) => issue.code);
    return (
      codes.includes("ERR001") &&
      codes.includes("ERR004") &&
      !codes.includes("W011") &&
      !codes.includes("W012") &&
      !codes.includes("W005") &&
      codes.length === 2
    );
  })(),
);

session.test(
  "UX89-10 - non-error result yields no blocking issues",
  (() => {
    const result = {
      status: "reviewRequired",
      issues: [
        { code: "W012", severity: "review", field: null },
        { code: "W005", severity: "informational", field: null },
      ],
    };
    return getBlockingIssues(result).length === 0;
  })(),
);

session.test(
  "UX89-11 - result without issues yields no blocking issues",
  () => getBlockingIssues({}).length === 0 && getBlockingIssues(null).length === 0,
);

session.finish();
