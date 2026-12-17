import {
  FALLBACK_LOCALE,
  getLocale,
  hasTranslationForLocale,
  isSupportedLocale,
  tForLocale,
} from "./index.js";

/**
 * Verified static HTTPS official Hong Kong reference links (F019).
 * Both en-HK and zh-Hant-HK destinations were verified live on 2026-12-17.
 * Never appends query strings, form values, or personal data.
 */
export const OFFICIAL_REFERENCE_LINKS = Object.freeze({
  cap57b: Object.freeze({
    id: "cap57b",
    organisation: "Labour Department",
    labelKey: "links.cap57b",
    verifiedDate: "2026-12-17",
    urls: Object.freeze({
      "en-HK": "https://www.labour.gov.hk/eng/faq/cap57b_whole.htm",
      "zh-Hant-HK": "https://www.labour.gov.hk/tc/faq/cap57b_whole.htm",
    }),
  }),
  cap57c: Object.freeze({
    id: "cap57c",
    organisation: "Labour Department",
    labelKey: "links.cap57c",
    verifiedDate: "2026-12-17",
    urls: Object.freeze({
      "en-HK": "https://www.labour.gov.hk/eng/faq/cap57c_whole.htm",
      "zh-Hant-HK": "https://www.labour.gov.hk/tc/faq/cap57c_whole.htm",
    }),
  }),
  cap57d: Object.freeze({
    id: "cap57d",
    organisation: "Labour Department",
    labelKey: "links.cap57d",
    verifiedDate: "2026-12-17",
    urls: Object.freeze({
      "en-HK": "https://www.labour.gov.hk/eng/faq/cap57d_whole.htm",
      "zh-Hant-HK": "https://www.labour.gov.hk/tc/faq/cap57d_whole.htm",
    }),
  }),
  avgWagesCalc: Object.freeze({
    id: "avgWagesCalc",
    organisation: "Labour Department",
    labelKey: "links.avgWagesCalc",
    verifiedDate: "2026-12-17",
    urls: Object.freeze({
      "en-HK": "https://www.labour.gov.hk/eng/labour/avgMonthSalaryCalculator.htm",
      "zh-Hant-HK": "https://www.labour.gov.hk/tc/labour/avgMonthSalaryCalculator.htm",
    }),
  }),
  cap57i: Object.freeze({
    id: "cap57i",
    organisation: "Labour Department",
    labelKey: "links.cap57i",
    verifiedDate: "2026-12-17",
    urls: Object.freeze({
      "en-HK": "https://www.labour.gov.hk/eng/faq/cap57i_whole.htm",
      "zh-Hant-HK": "https://www.labour.gov.hk/tc/faq/cap57i_whole.htm",
    }),
  }),
  statutoryCalc: Object.freeze({
    id: "statutoryCalc",
    organisation: "Labour Department",
    labelKey: "links.statutoryCalc",
    verifiedDate: "2026-12-17",
    urls: Object.freeze({
      "en-HK":
        "https://www.labour.gov.hk/eng/labour/Statutory_Employment_Entitlements_Reference_Calculator.htm",
      "zh-Hant-HK":
        "https://www.labour.gov.hk/tc/labour/Statutory_Employment_Entitlements_Reference_Calculator.htm",
    }),
  }),
  mpfOffsetting: Object.freeze({
    id: "mpfOffsetting",
    organisation: "Labour Department",
    labelKey: "links.mpfOffsetting",
    verifiedDate: "2026-12-17",
    urls: Object.freeze({
      "en-HK": "https://www.op.labour.gov.hk/en/",
      "zh-Hant-HK": "https://www.op.labour.gov.hk/tc/",
    }),
  }),
  mpfaEmployees: Object.freeze({
    id: "mpfaEmployees",
    organisation: "Mandatory Provident Fund Schemes Authority (MPFA)",
    labelKey: "links.mpfaEmployees",
    verifiedDate: "2026-12-17",
    urls: Object.freeze({
      "en-HK": "https://www.mpfa.org.hk/en/mpf-system/mandatory-contributions/employees",
      "zh-Hant-HK": "https://www.mpfa.org.hk/tc/mpf-system/mandatory-contributions/employees",
    }),
  }),
  irdObligations: Object.freeze({
    id: "irdObligations",
    organisation: "Inland Revenue Department (IRD)",
    labelKey: "links.irdObligations",
    verifiedDate: "2026-12-17",
    urls: Object.freeze({
      "en-HK": "https://www.ird.gov.hk/eng/tax/ere_obl.htm",
      "zh-Hant-HK": "https://www.ird.gov.hk/chi/tax/ere_obl.htm",
    }),
  }),
});

function isSafeHttpsUrl(url) {
  if (typeof url !== "string" || url.length === 0) {
    return false;
  }
  if (url !== url.trim() || /[\s\u0000-\u001F\u007F]/.test(url)) {
    return false;
  }
  try {
    const parsed = new URL(url);
    return (
      parsed.protocol === "https:" &&
      parsed.hostname.length > 0 &&
      parsed.username === "" &&
      parsed.password === ""
    );
  } catch {
    return false;
  }
}

/**
 * Resolve a verified official reference link for the requested locale.
 * Falls back to the verified English URL with a localized English-only availability note
 * if a locale-specific destination is unavailable in the registry.
 * @param {string} id
 * @param {string} [locale]
 * @param {Record<string, object>} [registry=OFFICIAL_REFERENCE_LINKS]
 * @returns {{ id: string, href: string, label: string, isEnglishFallback: boolean } | null}
 */
export function resolveOfficialLink(
  id,
  locale = getLocale(),
  registry = OFFICIAL_REFERENCE_LINKS,
) {
  if (typeof id !== "string" || !registry || !Object.hasOwn(registry, id)) {
    return null;
  }

  const entry = registry[id];
  const targetLocale = isSupportedLocale(locale) ? locale : FALLBACK_LOCALE;
  const labelKey = entry?.labelKey;
  if (
    typeof labelKey !== "string" ||
    !hasTranslationForLocale(targetLocale, labelKey)
  ) {
    return null;
  }

  const localizedUrl = entry?.urls?.[targetLocale];
  const englishUrl = entry?.urls?.[FALLBACK_LOCALE];

  let href = null;
  let isEnglishFallback = false;

  if (isSafeHttpsUrl(localizedUrl)) {
    href = localizedUrl;
  } else if (isSafeHttpsUrl(englishUrl)) {
    href = englishUrl;
    isEnglishFallback = targetLocale !== FALLBACK_LOCALE;
  }

  if (!href) {
    return null;
  }

  const baseLabel = tForLocale(targetLocale, labelKey);
  const label = isEnglishFallback
    ? `${baseLabel}${tForLocale(targetLocale, "links.englishOnlyNote")}`
    : baseLabel;

  return {
    id: typeof entry.id === "string" && entry.id.length > 0 ? entry.id : id,
    href,
    label,
    isEnglishFallback,
  };
}
