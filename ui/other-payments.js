export function initializeOtherPayments() {
  const container = document.getElementById("other-payment-items");

  const template = document.getElementById("other-payment-template");

  const addButton = document.getElementById("add-payment");

  const verification = document.getElementById("other-payments-verified");

  function invalidateVerification() {
    verification.checked = false;
  }

  function addPaymentRow() {
    const fragment = template.content.cloneNode(true);

    const row = fragment.querySelector(".other-payment-row");

    const removeButton = row.querySelector(".remove-payment");

    const nameInput = row.querySelector(".payment-name");

    removeButton.addEventListener("click", () => {
      row.remove();
      invalidateVerification();
      addButton.focus();
    });

    container.appendChild(fragment);

    invalidateVerification();

    nameInput.focus();
  }

  container.addEventListener("input", invalidateVerification);

  container.addEventListener("change", invalidateVerification);

  addButton.addEventListener("click", addPaymentRow);

  addButton.disabled = false;

  console.log("Other Payments UI initialized successfully.");
}
