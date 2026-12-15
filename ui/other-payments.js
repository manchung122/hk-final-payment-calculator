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
    ? `HR confirmed separate payments for matching rows ${matchingRows}.`
    : `Possible duplicate payments in rows ${matchingRows}. HR confirmation required.`;
}

export function initializeOtherPayments() {
  const container = document.getElementById("other-payment-items");

  const template = document.getElementById("other-payment-template");

  const addButton = document.getElementById("add-payment");

  const verification = document.getElementById("other-payments-verified");
  const duplicateVerification = document.getElementById("other-payments-duplicates-verified");

  function clearListVerification() {
    verification.checked = false;
    duplicateVerification.checked = false;
  }

  function invalidateEditedPayment(event) {
    if (event.target.matches(".payment-name, .payment-amount")) {
      const row = event.target.closest(".other-payment-row");
      row.querySelector(".payment-verified").checked = false;
      clearListVerification();
    }
  }

  function addPaymentRow() {
    const fragment = template.content.cloneNode(true);

    const row = fragment.querySelector(".other-payment-row");

    const removeButton = row.querySelector(".remove-payment");

    const nameInput = row.querySelector(".payment-name");

    removeButton.addEventListener("click", () => {
      row.remove();
      clearListVerification();
      addButton.focus();
    });

    container.appendChild(fragment);

    clearListVerification();

    nameInput.focus();
  }

  container.addEventListener("input", invalidateEditedPayment);

  container.addEventListener("change", invalidateEditedPayment);

  addButton.addEventListener("click", addPaymentRow);

  addButton.disabled = false;

  console.log("Other Payments UI initialized successfully.");
}
