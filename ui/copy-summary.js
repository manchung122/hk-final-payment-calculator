import {
  formatPaymentSummary,
  isCopyEligible,
} from "../application/summary-formatter.js";

let copyAttemptId = 0;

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

  if (button) {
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
  version = "v0.7.0 Development",
  clipboard = typeof navigator !== "undefined" ? navigator.clipboard : null,
  root = document,
} = {}) {
  // Always re-verify eligibility on execution — never trust button.disabled alone.
  const formatted = formatPaymentSummary(result, snapshot, {
    version,
    revisionTracker,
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
    try {
      await clipboard.writeText(formatted.text);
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
