import { isValidDateString } from "../modules/date-utils.js";
import {
  fromCents,
  isExactNumberRepresentation,
  toRoundedCents,
} from "../modules/money.js";

export function isValidDate(value) {
  return isValidDateString(value);
}

export function isNonNegativeNumber(value) {
  return Number.isFinite(value) && value >= 0;
}

function matchesCurrencyInput(value, raw, cents) {
  if (raw === undefined) {
    return true;
  }

  // Check the original decimal as well as the Number, which may lose digits.
  const parts = /^[+-]?(\d*)(?:\.(\d*))?(?:e([+-]?\d+))?$/i.exec(raw);
  if (!parts || Number(raw) !== value) {
    return false;
  }

  const [, whole, fraction = "", exponent = "0"] = parts;
  const digits = whole + fraction;
  const scale = fraction.length - Number(exponent);
  if (!digits || scale > 2) {
    return false;
  }

  const coefficient = BigInt(digits);
  if (coefficient === 0n || cents === 0) {
    return coefficient === BigInt(cents);
  }
  return coefficient * 10n ** BigInt(2 - scale) === BigInt(cents);
}

export function createValidation({ mode = "entry" } = {}) {
  if (mode !== "entry" && mode !== "calculate") {
    throw new RangeError("Unsupported validation mode.");
  }

  const issues = [];

  function addIssue(item, field, severity, message, details = {}) {
    issues.push({ item, field, severity, message, ...details });
  }

  function addMissing(item, field, message, details = {}) {
    addIssue(item, field, mode === "calculate" ? "error" : "review", message, {
      code: "ERR002",
      ...details,
    });
  }

  function validateDate(item, field, value) {
    if (value == null) {
      addMissing(item, field, "Date has not been provided.", {
        messageKey: "validation.common.dateMissing",
      });
    } else if (!isValidDate(value)) {
      addIssue(item, field, "error", "Invalid date.", {
        code: "ERR001",
        messageKey: "validation.common.dateInvalid",
      });
    } else {
      return true;
    }
    return false;
  }

  function validateChoice(item, field, value, choices) {
    if (value == null) {
      addMissing(item, field, "Selection is required.", {
        messageKey: "validation.common.selectionRequired",
      });
    } else if (!choices.includes(value)) {
      addIssue(item, field, "error", "Unsupported selection.", {
        messageKey: "validation.common.selectionUnsupported",
      });
    } else {
      return true;
    }
    return false;
  }

  function validateNumber(item, field, value, code = "ERR003", raw = undefined) {
    if (value == null) {
      addMissing(item, field, "Value has not been provided.", {
        messageKey: "validation.common.valueMissing",
      });
    } else if (!isNonNegativeNumber(value)) {
      addIssue(item, field, "error", "Value must be a non-negative number.", {
        code,
        messageKey: "validation.common.valueNonNegative",
      });
    } else if (!isExactNumberRepresentation(value, raw)) {
      addIssue(
        item,
        field,
        "error",
        "Entered value exceeds the exact numeric precision supported by the calculator.",
        { code, messageKey: "validation.common.valuePrecisionExceeded" },
      );
    } else {
      return true;
    }
    return false;
  }

  function validateCurrency(item, field, value, raw) {
    if (!validateNumber(item, field, value)) {
      return null;
    }

    try {
      const cents = toRoundedCents(value);
      if (fromCents(cents) === value && matchesCurrencyInput(value, raw, cents)) {
        return cents;
      }
    } catch (error) {
      if (!(error instanceof RangeError)) {
        throw error;
      }
    }

    addIssue(
      item,
      field,
      "error",
      "Enter an amount within the supported range with at most two decimal places.",
      { code: "ERR003", messageKey: "validation.common.currencyInvalid" },
    );
    return null;
  }

  return { issues, addIssue, addMissing, validateDate, validateChoice, validateNumber, validateCurrency };
}

// A validated input is ready for a calculator. This result never computes a payment.
export function paymentValidationResult(issues, calculationInput, { notApplicable = false } = {}) {
  let status = "valid";
  if (issues.some(({ severity }) => severity === "error")) {
    status = "error";
  } else if (issues.some(({ severity, scope }) => severity === "review" && scope !== "deduction")) {
    status = "reviewRequired";
  } else if (notApplicable) {
    status = "notApplicable";
  }
  return { status, issues, calculationInput: status === "valid" ? calculationInput : null };
}
