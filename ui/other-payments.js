import { t } from "../i18n/index.js";
import { applyStaticTranslations } from "./dom-i18n.js";

export function renderOtherPaymentsDuplicateReview(result) {
  const container = document.getElementById("other-payments-duplicate-review");
  const confirmation = document.getElementById("other-payments-duplicates-verified");
  const message = document.getElementById("other-payments-duplicate-message");
  const hasMatches = result.duplicateGroups.length > 0;
  container.hidden = !hasMatches;
  confirmation.disabled = !hasMatches;

  if (!hasMatches) {
    confirmation.checked = false;
    message.textContent = "";
    return;
  }

  const matchingRows = result.duplicateGroups.map(group =>
    group.map(index => index + 1).join(", "),
  ).join("; ");
  message.textContent = confirmation.checked
    ? t("otherPayments.duplicate.confirmed", { rows: matchingRows })
    : t("otherPayments.duplicate.pending", { rows: matchingRows });
}

export function updateOtherPaymentsControls() {
  const container = document.getElementById("other-payment-items");
  const overlapContainer = document.getElementById("other-payments-overlap-review");
  const overlapCheckbox = document.getElementById("other-payments-overlap-verified");
  const hasRows = container.querySelectorAll(".other-payment-row").length > 0;

  overlapContainer.hidden = !hasRows;
  overlapCheckbox.disabled = !hasRows;
  if (!hasRows) {
    overlapCheckbox.checked = false;
  }
}

export function clearOtherPayments() {
  const container = document.getElementById("other-payment-items");
  container.replaceChildren();
  updateOtherPaymentsControls();
  renderOtherPaymentsDuplicateReview({ duplicateGroups: [] });
}

export function addOtherPaymentRow({
  name = "",
  amount = "",
  verified = false,
  focus = true,
} = {}) {
  const container = document.getElementById("other-payment-items");
  const template = document.getElementById("other-payment-template");
  const addButton = document.getElementById("add-payment");

  const fragment = template.content.cloneNode(true);
  const row = fragment.querySelector(".other-payment-row");
  const removeButton = row.querySelector(".remove-payment");
  const nameInput = row.querySelector(".payment-name");
  const amountInput = row.querySelector(".payment-amount");
  const verifiedCheckbox = row.querySelector(".payment-verified");

  nameInput.value = name;
  amountInput.value = amount;
  verifiedCheckbox.checked = verified === true;
  applyStaticTranslations(row);

  removeButton.addEventListener("click", () => {
    row.remove();
    updateOtherPaymentsControls();
    addButton.focus();
  });

  container.appendChild(fragment);
  updateOtherPaymentsControls();

  if (focus) {
    nameInput.focus();
  }

  return row;
}

export function initializeOtherPayments() {
  const addButton = document.getElementById("add-payment");

  addButton.addEventListener("click", () => {
    addOtherPaymentRow({ focus: true });
  });

  addButton.disabled = false;

  updateOtherPaymentsControls();

  console.log("Other Payments UI initialized successfully.");
}
