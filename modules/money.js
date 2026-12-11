import { validateNonNegativeNumber } from "./validation.js";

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
    throw new RangeError("Amount exceeds the supported precision.");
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
    throw new RangeError("Amount cannot be represented at cent precision.");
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
    throw new RangeError("Divisor must be greater than zero.");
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
