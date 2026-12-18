import {
  formatPaymentSummary,
  isCopyEligible,
} from "../application/summary-formatter.js";
import {
  FALLBACK_LOCALE,
  getLocale,
  isSupportedLocale,
  tForLocale,
} from "../i18n/index.js";

const DEFAULT_CLIPBOARD_TIMEOUT_MS = 5000;

let copyAttemptId = 0;
let copyInFlight = false;

export function isCopyInFlight() {
  return copyInFlight;
}

function getEl(root, id) {
  return root.getElementById(id);
}

function setCopyStatus(root, text, status = null) {
  const statusEl = getEl(root, "copy-status");
  if (!statusEl) return;
  statusEl.textContent = text;
  statusEl.classList.remove("status-completed", "status-review", "status-error");
  if (status === "completed") statusEl.classList.add("status-completed");
  if (status === "reviewRequired") statusEl.classList.add("status-review");
  if (status === "error") statusEl.classList.add("status-error");
}

function showManualCopy(root, text, inputRevision) {
  const container = getEl(root, "manual-copy-container");
  const textarea = getEl(root, "manual-copy-text");
  if (!container || !textarea) return;
  textarea.value = text;
  container.hidden = false;
  container.dataset.copyRevision = String(inputRevision);
}

function hideManualCopy(root) {
  const container = getEl(root, "manual-copy-container");
  const textarea = getEl(root, "manual-copy-text");
  if (!container || !textarea) return;
  textarea.value = "";
  container.hidden = true;
  delete container.dataset.copyRevision;
}

function acquireCopyInteractionLock(root) {
  const form = getEl(root, "final-payment-form");
  const lockedElements = [];

  const candidateIds = [
    "copy-summary",
    "calculate-payment",
    "load-sample-data",
    "reset-form",
    "add-payment",
    "lang-en",
    "lang-zh",
  ];
  for (const id of candidateIds) {
    const el = getEl(root, id);
    if (el && !el.disabled) {
      el.disabled = true;
      lockedElements.push(el);
    }
  }

  if (form) {
    form.dataset.copyInFlight = "true";
    form.querySelectorAll("input, select, .remove-payment").forEach((el) => {
      if (!el.disabled) {
        el.disabled = true;
        lockedElements.push(el);
      }
    });
  }

  return { form, lockedElements };
}

function releaseCopyInteractionLock(lockState) {
  if (!lockState) return;
  for (const el of lockState.lockedElements) {
    el.disabled = false;
  }
  if (lockState.form) {
    delete lockState.form.dataset.copyInFlight;
  }
}

function writeClipboardWithTimeout(clipboard, text, timeoutMs) {
  let timerId = null;
  const timeoutPromise = new Promise((_, reject) => {
    timerId = setTimeout(() => {
      const error = new Error("Clipboard write timed out.");
      error.name = "ClipboardTimeoutError";
      reject(error);
    }, timeoutMs);
  });

  return Promise.race([
    Promise.resolve().then(() => clipboard.writeText(text)),
    timeoutPromise,
  ]).finally(() => {
    if (timerId !== null) {
      clearTimeout(timerId);
    }
  });
}

export function clearObsoleteCopyNotice({ root = document } = {}) {
  setCopyStatus(root, "");
  hideManualCopy(root);
}

export function clearCopyFeedback({ root = document } = {}) {
  copyAttemptId += 1;
  setCopyStatus(root, "");
  hideManualCopy(root);
  const button = getEl(root, "copy-summary");
  if (button) {
    button.disabled = true;
  }
}

export function syncCopyAvailability(
  result,
  { revisionTracker = null, root = document } = {},
) {
  const button = getEl(root, "copy-summary");
  const { eligible } = isCopyEligible(result, { revisionTracker });

  if (!eligible) {
    clearCopyFeedback({ root });
    return false;
  }

  if (button && !copyInFlight) {
    button.disabled = false;
  }
  // Clear previous feedback/fallback if a new revision was calculated.
  const container = getEl(root, "manual-copy-container");
  if (
    container &&
    container.dataset.copyRevision !== undefined &&
    Number(container.dataset.copyRevision) !== result.inputRevision
  ) {
    hideManualCopy(root);
    setCopyStatus(root, "");
  }
  return true;
}

export async function copyPaymentSummary({
  result,
  snapshot,
  revisionTracker = null,
  version = "v1.2.0 Portfolio Release",
  sampleData = null,
  locale = undefined,
  clipboard = typeof navigator !== "undefined" ? navigator.clipboard : null,
  timeoutMs = DEFAULT_CLIPBOARD_TIMEOUT_MS,
  root = document,
} = {}) {
  // S6-M04: Reject overlapping copy requests while an async write is already in flight.
  if (copyInFlight) {
    return { copied: false, busy: true, fallback: false, reason: "copyInFlight" };
  }

  // Bind locale at the start of the copy attempt so async feedback matches the summary text.
  // Omitted locale follows the active UI locale; an explicit unsupported locale falls back to en-HK.
  const targetLocale =
    locale === undefined
      ? getLocale()
      : isSupportedLocale(locale)
        ? locale
        : FALLBACK_LOCALE;

  // Always re-verify eligibility on execution — never trust button.disabled alone.
  const formatted = formatPaymentSummary(result, snapshot, {
    version,
    revisionTracker,
    sampleData,
    locale: targetLocale,
  });

  if (!formatted.ok) {
    clearCopyFeedback({ root });
    const statusKey =
      formatted.reason === "staleResult" || formatted.reason === "staleRevision"
        ? "clipboard.staleInvalidated"
        : "clipboard.noEligibleResult";
    setCopyStatus(root, tForLocale(targetLocale, statusKey), "error");
    return { copied: false, fallback: false, reason: formatted.reason };
  }

  const targetRevision = formatted.inputRevision;
  const attemptId = ++copyAttemptId;

  const isStillCurrent = () =>
    attemptId === copyAttemptId &&
    (!revisionTracker ||
      revisionTracker.isResultCurrent({ inputRevision: targetRevision }));

  if (clipboard && typeof clipboard.writeText === "function") {
    copyInFlight = true;
    const lockState = acquireCopyInteractionLock(root);
    setCopyStatus(
      root,
      tForLocale(targetLocale, "clipboard.inProgress"),
      "reviewRequired",
    );

    try {
      await writeClipboardWithTimeout(clipboard, formatted.text, timeoutMs);
      if (!isStillCurrent()) {
        return {
          copied: false,
          staleAfterAsync: true,
          fallback: false,
          reason: "staleRevision",
        };
      }
      hideManualCopy(root);
      setCopyStatus(root, tForLocale(targetLocale, "clipboard.copied"), "completed");
      return { copied: true, fallback: false, text: formatted.text, locale: targetLocale };
    } catch (error) {
      if (error?.name === "ClipboardTimeoutError") {
        // Q87-01: A timeout must not surface fallback/obsolete text if the attempt or
        // result revision was invalidated while the clipboard write was pending.
        const isCurrentAtTimeout = isStillCurrent();
        // Advance attemptId so any late native clipboard settlement cannot alter later UI state.
        copyAttemptId += 1;
        if (!isCurrentAtTimeout) {
          return {
            copied: false,
            staleAfterAsync: true,
            fallback: false,
            reason: "staleRevision",
          };
        }
        showManualCopy(root, formatted.text, targetRevision);
        setCopyStatus(
          root,
          tForLocale(targetLocale, "clipboard.timeout"),
          "reviewRequired",
        );
        return {
          copied: false,
          timedOut: true,
          fallback: true,
          errorName: "ClipboardTimeoutError",
          text: formatted.text,
          locale: targetLocale,
        };
      }

      if (!isStillCurrent()) {
        return {
          copied: false,
          staleAfterAsync: true,
          fallback: false,
          reason: "staleRevision",
        };
      }
      showManualCopy(root, formatted.text, targetRevision);
      const messageKey =
        error?.name === "NotAllowedError"
          ? "clipboard.permissionDenied"
          : "clipboard.failed";
      setCopyStatus(root, tForLocale(targetLocale, messageKey), "reviewRequired");
      return {
        copied: false,
        fallback: true,
        errorName: error?.name ?? "Error",
        text: formatted.text,
        locale: targetLocale,
      };
    } finally {
      copyInFlight = false;
      releaseCopyInteractionLock(lockState);
      if (revisionTracker) {
        const current = revisionTracker.getCurrentResult();
        const button = getEl(root, "copy-summary");
        if (button) {
          button.disabled = !isCopyEligible(current, { revisionTracker }).eligible;
        }
      }
    }
  }

  if (!isStillCurrent()) {
    return {
      copied: false,
      staleAfterAsync: true,
      fallback: false,
      reason: "staleRevision",
    };
  }
  showManualCopy(root, formatted.text, targetRevision);
  setCopyStatus(
    root,
    tForLocale(targetLocale, "clipboard.unavailable"),
    "reviewRequired",
  );
  return { copied: false, fallback: true, text: formatted.text, locale: targetLocale };
}
