import {
  detectBrowserLocale,
  getLocale,
  hasTranslation,
  isSupportedLocale,
  setLocale,
  t,
} from "../i18n/index.js";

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

/**
 * Apply static translations to all data-i18n* elements within root without using innerHTML.
 * Preserves form values, nested interactive elements, and existing text if a key is missing.
 * @param {Document | Element | DocumentFragment} [root=document]
 */
export function applyStaticTranslations(root = document) {
  if (!root || typeof root.querySelectorAll !== "function") {
    return;
  }

  if (root.documentElement) {
    root.documentElement.lang = getLocale();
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
