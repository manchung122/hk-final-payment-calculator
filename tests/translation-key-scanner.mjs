import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const DEFAULT_REPO_ROOT = fileURLToPath(new URL("../", import.meta.url));

export const DICTIONARY_FILES = Object.freeze([
  "i18n/en-hk.js",
  "i18n/zh-hant-hk.js",
]);

const DICTIONARY_FILE_SET = new Set(DICTIONARY_FILES);
const SOURCE_DIRECTORIES = ["ui", "application", "modules", "i18n"];
const SOURCE_FILE_PATTERN = /\.(?:js|html)$/;
const QUOTED_KEY_LITERAL = /(["'`])([a-z][a-zA-Z0-9]*(?:\.[a-zA-Z0-9]+)+)\1/g;
const FILE_LIKE_LITERAL = /\.(?:js|mjs|cjs|html|css|json|md|txt)$/i;
const VERSION_LIKE_LITERAL = /^v?\d+(?:\.\d+)+$/i;

// Documented dynamic pattern in application/review-validation.js:
// messageKey = `${messageKeyPrefix}.${isConfirmedYes ? "yes" : "confirm"}`.
export const DYNAMIC_REVIEW_KEY_PATTERN = /^validation\.review\.[A-Za-z0-9]+$/;
export const DYNAMIC_REVIEW_SUFFIXES = Object.freeze(["yes", "confirm"]);

/**
 * List production HTML/JavaScript files to scan. Dictionary definitions,
 * tests, docs, styles and tooling are intentionally excluded.
 * @param {string} [repoRoot]
 * @returns {string[]}
 */
export function listProductionFiles(repoRoot = DEFAULT_REPO_ROOT) {
  const files = ["app.js", "index.html"];
  for (const directory of SOURCE_DIRECTORIES) {
    const entries = fs.readdirSync(path.join(repoRoot, directory), { withFileTypes: true });
    for (const entry of entries) {
      if (!entry.isFile() || !SOURCE_FILE_PATTERN.test(entry.name)) continue;
      const relativePath = `${directory}/${entry.name}`;
      if (DICTIONARY_FILE_SET.has(relativePath)) continue;
      files.push(relativePath);
    }
  }
  return files.sort();
}

/**
 * Read production sources for scanning.
 * @param {string} [repoRoot]
 * @returns {Array<{ file: string, content: string }>}
 */
export function readProductionSources(repoRoot = DEFAULT_REPO_ROOT) {
  return listProductionFiles(repoRoot).map((file) => ({
    file,
    content: fs.readFileSync(path.join(repoRoot, file), "utf8"),
  }));
}

/**
 * Extract quoted dotted key literals from production sources, including
 * HTML data-i18n* attributes, t()/tForLocale() calls, mapping objects and
 * structured messageKey/labelKey/formulaKey/reasonKey metadata.
 *
 * This is a deliberately small regex-based scanner, not a JavaScript parser.
 * It does not strip comments and only reads same-line quoted literals.
 * @param {Array<{ file: string, content: string }>} sources
 */
export function extractKeyReferences(sources) {
  const references = [];
  const dynamicPrefixes = [];
  const ignoredLiterals = [];

  for (const { file, content } of sources) {
    if (DICTIONARY_FILE_SET.has(file)) continue;
    const lines = content.split(/\r?\n/);
    lines.forEach((line, index) => {
      for (const match of line.matchAll(QUOTED_KEY_LITERAL)) {
        const key = match[2];
        const location = { file, line: index + 1, column: match.index + 2 };
        if (FILE_LIKE_LITERAL.test(key) || VERSION_LIKE_LITERAL.test(key)) {
          ignoredLiterals.push({ ...location, literal: key });
          continue;
        }
        if (DYNAMIC_REVIEW_KEY_PATTERN.test(key)) {
          dynamicPrefixes.push({ ...location, prefix: key });
          continue;
        }
        references.push({ ...location, key });
      }
    });
  }

  return { references, dynamicPrefixes, ignoredLiterals };
}

/**
 * Scan production-like sources against both dictionaries and report
 * missing key references, missing dynamic-pattern expansions, and
 * potentially unused dictionary keys (diagnostic only).
 * @param {{
 *   sources: Array<{ file: string, content: string }>,
 *   enDictionary: Record<string, string>,
 *   zhDictionary: Record<string, string>,
 * }} options
 */
export function scanTranslationKeys({ sources, enDictionary, zhDictionary }) {
  const { references, dynamicPrefixes, ignoredLiterals } = extractKeyReferences(sources);
  const dictionaries = [
    ["en-HK", enDictionary],
    ["zh-Hant-HK", zhDictionary],
  ];

  const missing = [];
  const dynamicReferences = [];
  const referencedKeys = new Set();
  const seenDynamicPrefixes = new Set();

  for (const reference of references) {
    referencedKeys.add(reference.key);
    for (const [locale, dictionary] of dictionaries) {
      if (!Object.hasOwn(dictionary, reference.key)) {
        missing.push({ ...reference, locale });
      }
    }
  }

  for (const { prefix, file, line, column } of dynamicPrefixes) {
    if (seenDynamicPrefixes.has(prefix)) continue;
    seenDynamicPrefixes.add(prefix);
    for (const suffix of DYNAMIC_REVIEW_SUFFIXES) {
      const key = `${prefix}.${suffix}`;
      referencedKeys.add(key);
      dynamicReferences.push({ key, prefix, suffix, file, line, column });
    }
  }

  const dynamicMissing = [];
  for (const reference of dynamicReferences) {
    for (const [locale, dictionary] of dictionaries) {
      if (!Object.hasOwn(dictionary, reference.key)) {
        dynamicMissing.push({ ...reference, locale });
      }
    }
  }

  const allDictionaryKeys = new Set([
    ...Object.keys(enDictionary),
    ...Object.keys(zhDictionary),
  ]);
  const orphans = [...allDictionaryKeys]
    .filter((key) => !referencedKeys.has(key))
    .sort();

  const errors = [
    ...missing.map(
      (item) =>
        `${item.file}:${item.line}:${item.column} translation key "${item.key}" is missing from ${item.locale} dictionary.`,
    ),
    ...dynamicMissing.map(
      (item) =>
        `${item.file}:${item.line}:${item.column} dynamic translation key "${item.key}" (pattern "${item.prefix}" + "${item.suffix}") is missing from ${item.locale} dictionary.`,
    ),
  ];

  return {
    references,
    dynamicPrefixes,
    dynamicReferences,
    ignoredLiterals,
    missing,
    dynamicMissing,
    orphans,
    errors,
  };
}
