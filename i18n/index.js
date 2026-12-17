import { enHK } from "./en-hk.js";
import { zhHantHK } from "./zh-hant-hk.js";

export const FALLBACK_LOCALE = "en-HK";
export const SUPPORTED_LOCALES = Object.freeze(["en-HK", "zh-Hant-HK"]);
export const MISSING_TRANSLATION_FALLBACK = "—";

const LOCALE_TAG_PATTERN = /^[a-z]{2,3}(?:[-_][a-z0-9]+)*$/i;
const PLACEHOLDER_PATTERN = /\{([a-zA-Z0-9_]+)\}/g;

const DEFAULT_DICTIONARIES = Object.freeze({
  "en-HK": enHK,
  "zh-Hant-HK": zhHantHK,
});

function matchSupportedLocale(tag) {
  if (typeof tag !== "string") {
    return null;
  }

  const trimmed = tag.trim();
  if (!trimmed || !LOCALE_TAG_PATTERN.test(trimmed)) {
    return null;
  }

  const primaryLanguage = trimmed.replace(/_/g, "-").toLowerCase().split("-")[0];
  if (primaryLanguage === "zh") {
    return "zh-Hant-HK";
  }
  if (primaryLanguage === "en") {
    return "en-HK";
  }
  return null;
}

function readNavigatorCandidates(source) {
  if (!source || typeof source !== "object") {
    return [];
  }

  const candidates = [];
  try {
    const languages = source.languages;
    if (languages && typeof languages[Symbol.iterator] === "function" && typeof languages !== "string") {
      for (const item of languages) {
        candidates.push(item);
      }
    }
  } catch {
    // Ignore restricted environment getters and fall through safely.
  }

  try {
    if (typeof source.language === "string") {
      candidates.push(source.language);
    }
  } catch {
    // Ignore restricted environment getters and fall through safely.
  }

  return candidates;
}

function extractLanguageCandidates(preferences) {
  if (preferences === undefined) {
    try {
      return readNavigatorCandidates(globalThis.navigator);
    } catch {
      return [];
    }
  }

  if (typeof preferences === "string") {
    return [preferences];
  }

  if (Array.isArray(preferences)) {
    return preferences;
  }

  if (preferences && typeof preferences === "object") {
    if (typeof preferences[Symbol.iterator] === "function") {
      return Array.from(preferences);
    }
    return readNavigatorCandidates(preferences);
  }

  return [];
}

/**
 * Check whether a value is one of the canonical supported locales.
 * @param {unknown} locale
 * @returns {boolean}
 */
export function isSupportedLocale(locale) {
  return typeof locale === "string" && SUPPORTED_LOCALES.includes(locale);
}

function normalizeLocale(locale) {
  return isSupportedLocale(locale) ? locale : FALLBACK_LOCALE;
}

/**
 * Detect the initial supported locale from ordered browser language preferences.
 * Accepts an optional preferences input (array, string, or navigator-like object)
 * so detection is deterministic and testable without browser globals.
 * @param {string | string[] | { languages?: Iterable<unknown>, language?: unknown } | null} [preferences]
 * @returns {"en-HK" | "zh-Hant-HK"}
 */
export function detectBrowserLocale(preferences) {
  const candidates = extractLanguageCandidates(preferences);
  for (const candidate of candidates) {
    const matched = matchSupportedLocale(candidate);
    if (matched) {
      return matched;
    }
  }
  return FALLBACK_LOCALE;
}

function resolveTemplate(dictionaries, locale, key) {
  if (typeof key !== "string" || key.length === 0) {
    return null;
  }

  const activeDictionary = dictionaries[locale];
  if (
    activeDictionary &&
    Object.hasOwn(activeDictionary, key) &&
    typeof activeDictionary[key] === "string"
  ) {
    return activeDictionary[key];
  }

  const fallbackDictionary = dictionaries[FALLBACK_LOCALE];
  if (
    fallbackDictionary &&
    Object.hasOwn(fallbackDictionary, key) &&
    typeof fallbackDictionary[key] === "string"
  ) {
    return fallbackDictionary[key];
  }

  return null;
}

function interpolateTemplate(template, params) {
  const hasParamsObject = params !== null && typeof params === "object";

  return template.replace(PLACEHOLDER_PATTERN, (_, name) => {
    if (!hasParamsObject || !Object.hasOwn(params, name)) {
      return MISSING_TRANSLATION_FALLBACK;
    }

    const value = params[name];
    if (value === undefined || value === null || Number.isNaN(value)) {
      return MISSING_TRANSLATION_FALLBACK;
    }

    return String(value);
  });
}

/**
 * Create an isolated in-memory i18n instance.
 * Useful for deterministic unit testing (including fallback dictionary coverage)
 * without mutating module state or touching persistent storage.
 * @param {{ dictionaries?: Record<string, Record<string, string>>, initialLocale?: string }} [options]
 * @returns {{ getLocale: () => string, setLocale: (locale: unknown) => boolean, hasTranslation: (key: string) => boolean, hasTranslationForLocale: (locale: string, key: string) => boolean, t: (key: string, params?: Record<string, unknown>) => string, tForLocale: (locale: string, key: string, params?: Record<string, unknown>) => string }}
 */
export function createI18n(options = {}) {
  const safeOptions = options && typeof options === "object" ? options : {};
  const dictionaries = safeOptions.dictionaries ?? DEFAULT_DICTIONARIES;
  let activeLocale = isSupportedLocale(safeOptions.initialLocale)
    ? safeOptions.initialLocale
    : detectBrowserLocale();

  function getLocale() {
    return activeLocale;
  }

  function setLocale(locale) {
    if (!isSupportedLocale(locale)) {
      return false;
    }
    activeLocale = locale;
    return true;
  }

  function hasTranslation(key) {
    return resolveTemplate(dictionaries, activeLocale, key) !== null;
  }

  function hasTranslationForLocale(locale, key) {
    return resolveTemplate(dictionaries, normalizeLocale(locale), key) !== null;
  }

  function t(key, params) {
    const template = resolveTemplate(dictionaries, activeLocale, key);
    if (template === null) {
      return MISSING_TRANSLATION_FALLBACK;
    }
    return interpolateTemplate(template, params);
  }

  function tForLocale(locale, key, params) {
    const template = resolveTemplate(dictionaries, normalizeLocale(locale), key);
    if (template === null) {
      return MISSING_TRANSLATION_FALLBACK;
    }
    return interpolateTemplate(template, params);
  }

  return Object.freeze({
    getLocale,
    setLocale,
    hasTranslation,
    hasTranslationForLocale,
    t,
    tForLocale,
  });
}

const defaultInstance = createI18n({ dictionaries: DEFAULT_DICTIONARIES });

/**
 * Get the currently active canonical locale stored in memory.
 * @returns {"en-HK" | "zh-Hant-HK"}
 */
export function getLocale() {
  return defaultInstance.getLocale();
}

/**
 * Set the active locale in memory for the current session only.
 * Unsupported or invalid values are rejected deterministically without mutating state.
 * @param {unknown} locale
 * @returns {boolean} True if applied; false if unsupported.
 */
export function setLocale(locale) {
  return defaultInstance.setLocale(locale);
}

/**
 * Check whether a translation key resolves in the active locale or en-HK fallback dictionary.
 * Prevents static DOM localization from replacing missing warnings or labels with a dash.
 * @param {string} key
 * @returns {boolean}
 */
export function hasTranslation(key) {
  return defaultInstance.hasTranslation(key);
}

/**
 * Check whether a translation key resolves for an explicit locale (with en-HK fallback)
 * without reading or mutating the active global locale.
 * @param {string} locale
 * @param {string} key
 * @returns {boolean}
 */
export function hasTranslationForLocale(locale, key) {
  return defaultInstance.hasTranslationForLocale(locale, key);
}

/**
 * Translate a key using the active locale, falling back to en-HK.
 * Performs single-pass named placeholder interpolation without evaluating code or touching the DOM.
 * Never exposes raw translation keys or raw placeholder names when missing.
 * @param {string} key
 * @param {Record<string, unknown>} [params]
 * @returns {string}
 */
export function t(key, params) {
  return defaultInstance.t(key, params);
}

/**
 * Translate a key deterministically for an explicit locale without mutating global locale state.
 * Falls back to en-HK for unsupported locales or missing keys in the target dictionary.
 * @param {string} locale
 * @param {string} key
 * @param {Record<string, unknown>} [params]
 * @returns {string}
 */
export function tForLocale(locale, key, params) {
  return defaultInstance.tForLocale(locale, key, params);
}
