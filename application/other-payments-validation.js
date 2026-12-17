import { createValidation, paymentValidationResult } from "./validation-helpers.js";

const item = "otherPayments";

function validateRowFields(row, index, options) {
  const validation = createValidation(options);
  const { addIssue, addMissing, validateCurrency } = validation;
  let name = null;
  let cents = null;

  if (!row || typeof row !== "object" || Array.isArray(row)) {
    addIssue(item, "other-payment-items", "error", "Invalid payment row.", {
      messageKey: "validation.otherPayments.invalidRow",
    });
  } else {
    if (typeof row.name === "string") {
      name = row.name.trim() || null;
    }
    if (row.name == null || (typeof row.name === "string" && name === null)) {
      addMissing(item, "payment-name", "Payment description is required.", {
        messageKey: "validation.otherPayments.descriptionRequired",
      });
    } else if (name === null) {
      addIssue(item, "payment-name", "error", "Invalid payment description.", {
        messageKey: "validation.otherPayments.descriptionInvalid",
      });
    }
    cents = validateCurrency(item, "payment-amount", row.amount, row.amountText);
  }

  return { row, index, name, cents, validation };
}

function findDuplicateGroups(rows) {
  const groups = new Map();
  for (const { index, name, cents } of rows) {
    if (name === null || cents === null) {
      continue;
    }
    const normalizedName = name.replace(/[A-Z]/g, letter => letter.toLowerCase());
    const key = JSON.stringify([normalizedName, cents]);
    if (!groups.has(key)) {
      groups.set(key, []);
    }
    groups.get(key).push(index);
  }
  return [...groups.values()].filter(indices => indices.length > 1);
}

export function validateOtherPayments({ otherPayments }, options) {
  const { issues, addIssue } = createValidation(options);
  const { items, verified, duplicatesVerified } = otherPayments;

  if (!Array.isArray(items)) {
    addIssue(item, "other-payment-items", "error", "Invalid other payments list.", {
      messageKey: "validation.otherPayments.invalidList",
    });
    return {
      status: "error",
      issues,
      rows: [],
      duplicateGroups: [],
      completenessVerified: verified === true,
    };
  }

  if (items.length === 0) {
    if (verified !== true) {
      addIssue(
        item,
        "other-payments-verified",
        "review",
        "Confirm that no other supported gross payments are due (excluding SP/LSP, MPF offsetting, deductions and employee-payable PILON).",
        {
          code: "W013",
          scope: "entitlement",
          reason: "otherPaymentsCompletenessUnverified",
          messageKey: "validation.otherPayments.confirmNoneDue",
        },
      );
    }
    return {
      status: verified === true ? "notApplicable" : "reviewRequired",
      issues,
      rows: [],
      duplicateGroups: [],
      completenessVerified: verified === true,
    };
  }

  const checkedRows = Array.from(items, (row, index) => validateRowFields(row, index, options));
  const duplicateGroups = findDuplicateGroups(checkedRows);
  const pendingRows = new Set(duplicatesVerified === true ? [] : duplicateGroups.flat());

  // S6-H01: Every payment row must be independently verified to qualify for calculation.
  // Section completeness (`verified`) governs list completeness only and never substitutes
  // for per-row accuracy verification.
  const rows = checkedRows.map(({ row, index, name, validation }) => {
    if (pendingRows.has(index)) {
      validation.addIssue(item, "other-payments-duplicates-verified", "review",
        "HR must verify this matching payment as a separate entitlement.",
        {
          code: "W014",
          scope: "entitlement",
          reason: "duplicatePaymentCandidate",
          messageKey: "validation.otherPayments.duplicateReview",
        });
    } else if (validation.issues.length === 0 && row.verified !== true) {
      validation.addIssue(
        item,
        "payment-verified",
        "review",
        "Verify that this payment is within supported gross scope (not SP/LSP, MPF offsetting, a deduction, or employee-payable PILON) before including it.",
        { scope: "entitlement", messageKey: "validation.otherPayments.rowUnverified" },
      );
    }

    const rowIssues = validation.issues.map(issue => ({ ...issue, rowIndex: index }));
    issues.push(...rowIssues);
    return {
      rowIndex: index,
      ...paymentValidationResult(rowIssues, rowIssues.length === 0 ? { name, amount: row.amount } : null),
    };
  });

  // S6-M03: Shared Entry & Calculate cumulative cent overflow check across valid rows.
  let totalCents = 0;
  for (const { cents } of checkedRows) {
    if (cents === null) {
      continue;
    }
    totalCents += cents;
    if (!Number.isSafeInteger(totalCents)) {
      addIssue(
        item,
        "other-payment-items",
        "error",
        "Total other payments exceed the supported calculation range.",
        { code: "ERR003", messageKey: "validation.otherPayments.totalOverflow" },
      );
      break;
    }
  }

  // Section completeness is independent of per-row accuracy verification.
  // Individually verified rows keep their calculationInput for a future subtotal,
  // while the section stays in Entitlement Review until completeness is confirmed.
  if (verified !== true) {
    addIssue(
      item,
      "other-payments-verified",
      "review",
      "Confirm that all applicable supported gross other payments have been declared (excluding SP/LSP, MPF offsetting, deductions and employee-payable PILON).",
      {
        code: "W013",
        scope: "entitlement",
        reason: "otherPaymentsCompletenessUnverified",
        messageKey: "validation.otherPayments.confirmAllDeclared",
      },
    );
  }

  return {
    status: paymentValidationResult(issues, null).status,
    issues,
    rows,
    duplicateGroups,
    completenessVerified: verified === true,
  };
}
