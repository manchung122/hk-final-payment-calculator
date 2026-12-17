/* eslint-disable */
// Worksheet horizontal scroll hint.
// Shows the existing localized scroll hint whenever the payment worksheet
// table has material horizontal overflow inside its scroll container,
// at any viewport width. Pure geometry check (no layout guessing), so it
// stays accurate across locales, text sizes and container reflows.

const TABLE_CONTAINER_SELECTOR = ".table-container";
const TABLE_SELECTOR = ".payment-worksheet";
const HINT_SELECTOR = ".table-scroll-hint";
const VISIBLE_CLASS = "is-visible";

/**
 * Re-measure worksheet overflow and show/hide the localized scroll hint.
 * The hint is purely visual (kept aria-hidden) and does not affect focus,
 * keyboard scrolling, monetary values or accessibility attributes.
 * @param {{ root?: Document | Element }} [options]
 */
export function refreshWorksheetScrollHint({
  root = document,
} = {}) {
  if (!root || typeof root.querySelector !== "function") {
    return;
  }

  const container = root.querySelector(TABLE_CONTAINER_SELECTOR);
  const table = root.querySelector(TABLE_SELECTOR);
  const hint = root.querySelector(HINT_SELECTOR);

  if (!container || !table || !hint) {
    return;
  }

  const hasOverflow = table.scrollWidth > container.clientWidth;

  if (hasOverflow) {
    hint.classList.add(VISIBLE_CLASS);
  } else {
    hint.classList.remove(VISIBLE_CLASS);
  }
}
