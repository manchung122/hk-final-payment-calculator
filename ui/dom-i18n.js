import {
  detectBrowserLocale,
  getLocale,
  hasTranslation,
  isSupportedLocale,
  setLocale,
  t,
} from "../i18n/index.js";
import { resolveOfficialLink } from "../i18n/official-links.js";

const INTERACTIVE_CHILD_SELECTOR = "input, select, textarea, button, a";

function applyTextBinding(element) {
  const key = element.dataset.i18n;
  if (!key || !hasTranslation(key)) {
    return;
  }

  // Never overwrite parent containers that hold nested interactive controls.
  if (element.querySelector(INTERACTIVE_CHILD_SELECTOR)) {
    return;
  }

  element.textContent = t(key);
}

function applyAttributeBinding(element, datasetProp, attributeName) {
  const key = element.dataset[datasetProp];
  if (!key || !hasTranslation(key)) {
    return;
  }
  element.setAttribute(attributeName, t(key));
}

function applyOfficialLinkBinding(element, locale) {
  const linkId = element.dataset.officialLink;
  if (!linkId) {
    return;
  }
  const resolved = resolveOfficialLink(linkId, locale);
  if (!resolved) {
    return;
  }
  element.setAttribute("href", resolved.href);
  element.setAttribute("target", "_blank");
  element.setAttribute("rel", "noopener noreferrer");
  element.textContent = resolved.label;
}

/**
 * Apply static translations to all data-i18n* elements within root without using innerHTML.
 * Preserves form values, nested interactive elements, and existing text if a key is missing.
 * Updates verified static HTTPS official links without opening, fetching, or preloading them.
 * @param {Document | Element | DocumentFragment} [root=document]
 */
export function applyStaticTranslations(root = document) {
  if (!root || typeof root.querySelectorAll !== "function") {
    return;
  }

  const activeLocale = getLocale();

  if (root.documentElement) {
    root.documentElement.lang = activeLocale;
  }

  root.querySelectorAll("[data-i18n]").forEach(applyTextBinding);
  root.querySelectorAll("[data-i18n-placeholder]").forEach((element) => {
    applyAttributeBinding(element, "i18nPlaceholder", "placeholder");
  });
  root.querySelectorAll("[data-i18n-aria-label]").forEach((element) => {
    applyAttributeBinding(element, "i18nAriaLabel", "aria-label");
  });
  root.querySelectorAll("[data-i18n-title]").forEach((element) => {
    applyAttributeBinding(element, "i18nTitle", "title");
  });
  root.querySelectorAll("[data-official-link]").forEach((element) => {
    applyOfficialLinkBinding(element, activeLocale);
  });
}

/**
 * Synchronize active-state attributes and classes on the header language switcher buttons.
 * @param {Document | Element} [root=document]
 */
export function syncLanguageSwitcherUI(root = document) {
  const activeLocale = getLocale();
  const buttons = root.querySelectorAll?.(".language-switcher [data-locale]") ?? [];
  buttons.forEach((button) => {
    const isActive = button.dataset.locale === activeLocale;
    button.classList.toggle("active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });
}

/**
 * Initialize browser locale detection, static DOM translation, and header switcher controls.
 * Does not reload the page, write to persistent storage, or dispatch form input/change events.
 * @param {{
 *   root?: Document,
 *   preferences?: unknown,
 *   isSwitchBlocked?: () => boolean,
 *   onLocaleChange?: (locale: "en-HK" | "zh-Hant-HK") => void,
 * }} [options]
 */
export function initializeLanguageSwitcher({
  root = document,
  preferences = undefined,
  isSwitchBlocked = () => false,
  onLocaleChange = null,
} = {}) {
  const detectedLocale = detectBrowserLocale(preferences);
  setLocale(detectedLocale);
  applyStaticTranslations(root);
  syncLanguageSwitcherUI(root);

  const buttons = root.querySelectorAll(".language-switcher [data-locale]");
  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      if (button.disabled || isSwitchBlocked()) {
        return;
      }

      const targetLocale = button.dataset.locale;
      if (!isSupportedLocale(targetLocale) || targetLocale === getLocale()) {
        return;
      }

      setLocale(targetLocale);
      applyStaticTranslations(root);
      syncLanguageSwitcherUI(root);
      onLocaleChange?.(targetLocale);
    });
  });

  return detectedLocale;
}
