import { validateNonNegativeNumber } from "./validation.js";

function canonicalizeDecimalString(raw) {
  if (typeof raw !== "string") {
    return null;
  }
  const match = /^([+-]?)(\d*)(?:\.(\d*))?(?:e([+-]?\d+))?$/i.exec(raw);
  if (!match) {
    return null;
  }

  const [, sign, whole, fraction = "", exponentText = "0"] = match;
  const digits = whole + fraction;
  if (!digits) {
    return null;
  }

  const strippedLeading = digits.replace(/^0+/, "");
  if (!strippedLeading) {
    return { isZero: true, sign: "", significant: "0", exponent: 0 };
  }

  const exponent = Number(exponentText);
  if (!Number.isSafeInteger(exponent)) {
    return null;
  }

  const trailingZeros = strippedLeading.length - strippedLeading.replace(/0+$/, "").length;
  const significant = strippedLeading.slice(0, strippedLeading.length - trailingZeros);
  const scale = exponent - fraction.length + trailingZeros;

  return {
    isZero: false,
    sign: sign === "-" ? "-" : "",
    significant,
    exponent: scale,
  };
}

// Verifies that a raw decimal string converts to JS Number without rounding,
// truncation, or underflow to zero (S6-M01).
export function isExactNumberRepresentation(value, raw) {
  if (raw === undefined) {
    return true;
  }
  if (!Number.isFinite(value)) {
    return false;
  }

  const rawCanonical = canonicalizeDecimalString(raw);
  if (!rawCanonical) {
    return false;
  }

  if (rawCanonical.isZero) {
    return value === 0;
  }

  // Non-zero raw input that underflowed to zero (e.g. "1e-325") must be rejected.
  if (value === 0) {
    return false;
  }

  const valueCanonical = canonicalizeDecimalString(value.toString());
  if (!valueCanonical || valueCanonical.isZero) {
    return false;
  }

  return (
    rawCanonical.sign === valueCanonical.sign &&
    rawCanonical.significant === valueCanonical.significant &&
    rawCanonical.exponent === valueCanonical.exponent
  );
}

function toDecimalFraction(value) {
  validateNonNegativeNumber(value, "Value");

  const [coefficient, exponent = "0"] = value.toString().split("e");

  const [whole, fraction = ""] = coefficient.split(".");

  const digits = BigInt(whole + fraction);
  const shift = Number(exponent) - fraction.length;

  if (shift >= 0) {
    return {
      numerator: digits * 10n ** BigInt(shift),
      denominator: 1n,
    };
  }

  return {
    numerator: digits,
    denominator: 10n ** BigInt(-shift),
  };
}

function roundFractionToCents(numerator, denominator) {
  const scaled = numerator * 100n;

  let cents = scaled / denominator;

  if ((scaled % denominator) * 2n >= denominator) {
    cents += 1n;
  }

  if (cents > BigInt(Number.MAX_SAFE_INTEGER)) {
    const error = new RangeError("Amount exceeds the supported precision.");
    error.errorKey = "domain.money.exceedsPrecision";
    throw error;
  }

  return Number(cents);
}

export function toRoundedCents(amount) {
  const { numerator, denominator } = toDecimalFraction(amount);

  return roundFractionToCents(numerator, denominator);
}

export function fromCents(cents) {
  if (!Number.isSafeInteger(cents) || cents < 0) {
    throw new RangeError("Invalid cents amount.");
  }

  const amount = cents / 100;

  if (toRoundedCents(amount) !== cents) {
    const error = new RangeError("Amount cannot be represented at cent precision.");
    error.errorKey = "domain.money.centPrecisionOverflow";
    throw error;
  }

  return amount;
}

export function roundMoney(amount) {
  return fromCents(toRoundedCents(amount));
}

export function prorateMoney(amount, multiplier, divisor) {
  const a = toDecimalFraction(amount);
  const m = toDecimalFraction(multiplier);
  const d = toDecimalFraction(divisor);

  if (d.numerator === 0n) {
    const error = new RangeError("Divisor must be greater than zero.");
    error.errorKey = "domain.money.divisorPositive";
    throw error;
  }

  const numerator = a.numerator * m.numerator * d.denominator;

  const denominator = a.denominator * m.denominator * d.numerator;

  return fromCents(roundFractionToCents(numerator, denominator));
}

export function multiplyMoney(amount, multiplier) {
  return prorateMoney(amount, multiplier, 1);
}

export function multiplyMoneyBySum(amount, multipliers) {
  if (!Array.isArray(multipliers) || multipliers.length === 0) {
    throw new TypeError("Multipliers must be a non-empty array.");
  }

  const rate = toDecimalFraction(amount);

  let numerator = 0n;
  let denominator = 1n;

  for (const value of multipliers) {
    const fraction = toDecimalFraction(value);

    numerator =
      numerator * fraction.denominator + fraction.numerator * denominator;

    denominator *= fraction.denominator;
  }

  return fromCents(
    roundFractionToCents(
      rate.numerator * numerator,
      rate.denominator * denominator,
    ),
  );
}
