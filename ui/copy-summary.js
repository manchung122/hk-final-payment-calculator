import {
  formatPaymentSummary,
  isCopyEligible,
} from "../application/summary-formatter.js";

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
  version = "v1.0.0 Portfolio Release",
  sampleData = null,
  clipboard = typeof navigator !== "undefined" ? navigator.clipboard : null,
  timeoutMs = DEFAULT_CLIPBOARD_TIMEOUT_MS,
  root = document,
} = {}) {
  // S6-M04: Reject overlapping copy requests while an async write is already in flight.
  if (copyInFlight) {
    return { copied: false, busy: true, fallback: false, reason: "copyInFlight" };
  }

  // Always re-verify eligibility on execution — never trust button.disabled alone.
  const formatted = formatPaymentSummary(result, snapshot, {
    version,
    revisionTracker,
    sampleData,
  });

  if (!formatted.ok) {
    clearCopyFeedback({ root });
    setCopyStatus(
      root,
      "Cannot copy summary: no current eligible calculation result.",
      "error",
    );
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
      "Copying payment summary… Form actions are temporarily paused.",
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
      setCopyStatus(root, "Payment summary copied to clipboard.", "completed");
      return { copied: true, fallback: false, text: formatted.text };
    } catch (error) {
      if (error?.name === "ClipboardTimeoutError") {
        // Advance attemptId so any late native clipboard settlement cannot alter later UI state.
        copyAttemptId += 1;
        if (
          !revisionTracker ||
          revisionTracker.isResultCurrent({ inputRevision: targetRevision })
        ) {
          showManualCopy(root, formatted.text, targetRevision);
          setCopyStatus(
            root,
            "Clipboard request timed out. Form actions have been restored. Copy manually below (an in-flight browser clipboard write cannot be cancelled once initiated).",
            "reviewRequired",
          );
        }
        return {
          copied: false,
          timedOut: true,
          fallback: true,
          errorName: "ClipboardTimeoutError",
          text: formatted.text,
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
      const message =
        error?.name === "NotAllowedError"
          ? "Clipboard permission denied. Copy the summary manually from the box below."
          : "Clipboard copy failed. Copy the summary manually from the box below.";
      setCopyStatus(root, message, "reviewRequired");
      return {
        copied: false,
        fallback: true,
        errorName: error?.name ?? "Error",
        text: formatted.text,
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
    "Clipboard API is unavailable. Select and copy the summary manually from the box below.",
    "reviewRequired",
  );
  return { copied: false, fallback: true, text: formatted.text };
}
