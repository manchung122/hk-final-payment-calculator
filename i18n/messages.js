import { getInclusiveCalendarDays } from "../modules/date-utils.js";
import { enHK } from "./en-hk.js";
import { getLocale, hasTranslationForLocale, tForLocale } from "./index.js";

const integerFormatter = new Intl.NumberFormat("en-HK", {
  maximumFractionDigits: 0,
});

const PLACEHOLDER_PATTERN = /\{([a-zA-Z0-9_]+)\}/g;

function extractRequiredPlaceholders(key) {
  const template = Object.hasOwn(enHK, key) ? enHK[key] : "";
  const names = new Set();
  for (const match of template.matchAll(PLACEHOLDER_PATTERN)) {
    names.add(match[1]);
  }
  return [...names];
}

function isValidParamValue(value) {
  return value !== undefined && value !== null && !Number.isNaN(value);
}

function isTechnicalErrorDescriptor(descriptor) {
  return (
    descriptor?.errorCategory === "technical" ||
    descriptor?.code === "ERR_TECHNICAL"
  );
}

function resolveDescriptorParams(messageParams, locale) {
  if (!messageParams || typeof messageParams !== "object") {
    return messageParams;
  }

  // Q85-03: Localize application-controlled payment labels via canonical labelKey
  // while leaving user-entered Other Payments descriptions untouched.
  if (
    typeof messageParams.labelKey === "string" &&
    messageParams.labelKey.length > 0 &&
    hasTranslationForLocale(locale, messageParams.labelKey)
  ) {
    return {
      ...messageParams,
      label: tForLocale(locale, messageParams.labelKey),
    };
  }

  return messageParams;
}

function hasAllRequiredParams(key, params) {
  const required = extractRequiredPlaceholders(key);
  if (required.length === 0) {
    return true;
  }
  if (!params || typeof params !== "object") {
    return false;
  }
  return required.every(
    (name) => Object.hasOwn(params, name) && isValidParamValue(params[name]),
  );
}

/**
 * Resolve a structured message descriptor ({ messageKey, messageParams, message, code, errorCategory })
 * into the active locale:
 * - Q85-01: Never silently render an incomplete warning/validation message with "—" for missing params;
 *   prefer complete canonical message when available, while preserving 0 and literal user text.
 * - Q85-02: Technical errors never expose raw internal error.message even when messageKey is missing.
 * - Q85-03: Localizes application-controlled payment labels via messageParams.labelKey.
 * @param {{
 *   messageKey?: string,
 *   messageParams?: Record<string, unknown>,
 *   message?: string,
 *   code?: string | null,
 *   errorCategory?: string,
 * } | null | undefined} descriptor
 * @param {string} [fallbackText]
 * @param {string} [locale]
 * @returns {string}
 */
export function resolveLocalizedMessage(descriptor, fallbackText = "", locale = getLocale()) {
  const key = descriptor?.messageKey;
  const isTechnical = isTechnicalErrorDescriptor(descriptor);

  if (typeof key === "string" && key.length > 0 && hasTranslationForLocale(locale, key)) {
    const resolvedParams = resolveDescriptorParams(descriptor?.messageParams, locale);
    if (hasAllRequiredParams(key, resolvedParams)) {
      return tForLocale(locale, key, resolvedParams);
    }
  }

  // Q85-02: Never fall back to raw internal error.message on technical errors.
  if (isTechnical) {
    return tForLocale(locale, "error.technical.unexpected");
  }

  if (typeof descriptor?.message === "string" && descriptor.message.trim().length > 0) {
    return descriptor.message;
  }
  if (typeof fallbackText === "string" && fallbackText.trim().length > 0) {
    return fallbackText;
  }
  return tForLocale(locale, "error.technical.unexpected");
}

/**
 * Format the localized severity/scope + code prefix for a review warning, error, or info notice.
 * Preserves canonical codes (W001–W018, ERR001–ERR004, ERR_TECHNICAL, ERR_STALE_REVISION).
 * @param {{ severity?: string, scope?: string, code?: string | null }} issue
 * @param {string} [locale]
 * @returns {string}
 */
export function formatLocalizedIssuePrefix(issue, locale = getLocale()) {
  const scopeKey =
    issue?.severity === "error"
      ? "scope.error"
      : issue?.scope === "deduction"
        ? "scope.deduction"
        : issue?.scope === "paymentRelease"
          ? "scope.paymentRelease"
          : issue?.scope === "informational"
            ? "scope.informational"
            : "scope.entitlement";

  const severityLabel = resolveLocalizedMessage({ messageKey: scopeKey }, "Review", locale);
  return issue?.code ? `[${severityLabel} · ${issue.code}] ` : `[${severityLabel}] `;
}

/**
 * Format an issue or notice message in the target locale with missing-translation protection.
 * @param {{ messageKey?: string, messageParams?: Record<string, unknown>, message?: string }} issue
 * @param {string} [locale]
 * @returns {string}
 */
export function formatLocalizedIssueText(issue, locale = getLocale()) {
  return resolveLocalizedMessage(issue, "", locale);
}

/**
 * Format a domain Error caught from pure calculation modules into structured descriptor fields.
 * Never parses English error.message strings to infer meaning.
 * @param {unknown} error
 * @param {string} [defaultKey="domain.calculation.rangeError"]
 * @returns {{ messageKey: string, messageParams?: Record<string, unknown>, message: string }}
 */
export function createDomainErrorDescriptor(error, defaultKey = "domain.calculation.rangeError") {
  const canonicalMessage =
    error instanceof Error && error.message.trim().length > 0
      ? error.message
      : "Calculation value is outside the supported range.";
  const errorKey =
    error instanceof Error && typeof error.errorKey === "string" && error.errorKey.length > 0
      ? error.errorKey
      : defaultKey;
  const errorParams =
    error instanceof Error && error.errorParams && typeof error.errorParams === "object"
      ? error.errorParams
      : null;

  return {
    messageKey: errorKey,
    ...(errorParams ? { messageParams: errorParams } : {}),
    message: canonicalMessage,
  };
}

/**
 * Format informational-only inclusive calendar-day length of service in the active locale.
 * Pure date math remains in modules/date-utils.js.
 * @param {string | null | undefined} startDate
 * @param {string | null | undefined} endDate
 * @returns {string}
 */
export function formatLocalizedLengthOfService(startDate, endDate, locale = getLocale()) {
  const days = getInclusiveCalendarDays(startDate, endDate);
  if (days === null) {
    return "—";
  }

  const key = days === 1 ? "service.lengthSingular" : "service.lengthPlural";
  return tForLocale(locale, key, { days: integerFormatter.format(days) });
}

const REFERENCE_DATE_LABEL_KEYS = Object.freeze({
  noticeDate: "reference.dateLabel.noticeDate",
  terminationDateBr014: "reference.dateLabel.terminationBr014",
  terminationDateBr021: "reference.dateLabel.terminationBr021",
});

const REFERENCE_REASON_KEYS = Object.freeze({
  invalidReferenceDate: "reference.reason.invalidReferenceDate",
  missingStartDate: "reference.reason.missingStartDate",
  invalidStartDate: "reference.reason.invalidStartDate",
  referenceDateBeforeStartDate: "reference.reason.referenceDateBeforeStartDate",
  unsupportedYearRange: "reference.reason.unsupportedYearRange",
  noPrecedingCalendarMonthPeriod: "reference.reason.noPrecedingCalendarMonthPeriod",
  payingPartyUnconfirmed: "reference.reason.payingPartyUnconfirmed",
  invalidNoticeDate: "reference.reason.invalidNoticeDate",
  noticeDateAfterTerminationDate: "reference.reason.noticeDateAfterTerminationDate",
  noticeGivenUnconfirmed: "reference.reason.noticeGivenUnconfirmed",
  zeroStatutoryLeaveDays: "reference.reason.zeroStatutoryLeaveDays",
});

function resolveReferenceDateLabel(referenceInfo, locale) {
  const sourceKey =
    referenceInfo.referenceDateSource === "noticeDate"
      ? "noticeDate"
      : referenceInfo.ruleCode === "BR014"
        ? "terminationDateBr014"
        : referenceInfo.ruleCode === "BR021"
          ? "terminationDateBr021"
          : null;

  if (sourceKey && REFERENCE_DATE_LABEL_KEYS[sourceKey]) {
    return resolveLocalizedMessage(
      { messageKey: REFERENCE_DATE_LABEL_KEYS[sourceKey] },
      referenceInfo.referenceDateLabel ?? "",
      locale,
    );
  }
  return referenceInfo.referenceDateLabel ?? "";
}

function resolveReferenceReasonText(referenceInfo, locale) {
  if (referenceInfo.reason === "pilonNotApplicable") {
    const key =
      referenceInfo.payingParty === "employee"
        ? "reference.reason.pilonEmployee"
        : "reference.reason.pilonNone";
    return resolveLocalizedMessage({ messageKey: key }, referenceInfo.message, locale);
  }

  if (referenceInfo.reason === "invalidTerminationDate") {
    const key =
      referenceInfo.ruleCode === "BR014"
        ? "reference.reason.invalidTerminationDateBr014"
        : "reference.reason.invalidTerminationDateBr021";
    return resolveLocalizedMessage({ messageKey: key }, referenceInfo.message, locale);
  }

  const key = REFERENCE_REASON_KEYS[referenceInfo.reason];
  return resolveLocalizedMessage(
    { messageKey: key, message: referenceInfo.message },
    referenceInfo.message,
    locale,
  );
}

/**
 * Format pure structured average wages reference info (from modules/date-utils.js)
 * into the target locale without parsing English sentences.
 * @param {object | null | undefined} referenceInfo
 * @param {string} [locale]
 * @returns {string}
 */
export function formatLocalizedAverageWagesReference(referenceInfo, locale = getLocale()) {
  if (!referenceInfo) {
    return "";
  }

  const dateLabel = resolveReferenceDateLabel(referenceInfo, locale);

  if (referenceInfo.status === "available") {
    const scopeLabel = tForLocale(
      locale,
      referenceInfo.isShorterPeriod ? "reference.scope.shorter" : "reference.scope.full12",
    );
    const formatKey =
      referenceInfo.ruleCode === "BR014"
        ? "reference.format.availableBr014"
        : "reference.format.available";
    return tForLocale(locale, formatKey, {
      dateLabel,
      referenceDate: referenceInfo.referenceDate,
      periodStart: referenceInfo.periodStart,
      periodEnd: referenceInfo.periodEnd,
      scopeLabel,
    });
  }

  const reasonText = resolveReferenceReasonText(referenceInfo, locale);

  if (referenceInfo.status === "notApplicable") {
    return tForLocale(locale, "reference.format.notApplicable", { reasonText });
  }

  if (referenceInfo.referenceDate && dateLabel) {
    return tForLocale(locale, "reference.format.manualReviewWithDate", {
      dateLabel,
      referenceDate: referenceInfo.referenceDate,
      reasonText,
    });
  }

  return tForLocale(locale, "reference.format.manualReview", { reasonText });
}

/**
 * Resolve a payment line's display label from additive labelKey/labelParams,
 * preserving user-entered Other Payments names verbatim when no labelKey is set.
 * @param {{ labelKey?: string, labelParams?: Record<string, unknown>, label?: string } | null | undefined} line
 * @param {string} [locale]
 * @returns {string}
 */
export function resolvePaymentLineLabel(line, locale = getLocale()) {
  if (!line) {
    return "";
  }
  if (typeof line.labelKey === "string" && line.labelKey.length > 0) {
    return resolveLocalizedMessage(
      {
        messageKey: line.labelKey,
        messageParams: line.labelParams,
        message: line.label,
      },
      line.label ?? "",
      locale,
    );
  }
  return typeof line.label === "string" ? line.label : "";
}

/**
 * Resolve a calculation formula description with missing-translation protection.
 * @param {{ formulaKey?: string, formulaParams?: Record<string, unknown>, formula?: string } | null | undefined} calculation
 * @param {string} [locale]
 * @returns {string}
 */
export function resolveFormulaDescription(calculation, locale = getLocale()) {
  if (!calculation) {
    return "";
  }
  return resolveLocalizedMessage(
    {
      messageKey: calculation.formulaKey,
      messageParams: calculation.formulaParams,
      message: calculation.formula,
    },
    calculation.formula ?? "",
    locale,
  );
}

/**
 * Resolve structured calculation step descriptors into localized plain-text steps,
 * preserving the complete canonical calculation.steps array and falling back to
 * the corresponding canonical step whenever translation metadata is incomplete.
 * @param {{ stepDescriptors?: Array<object>, steps?: string[] } | null | undefined} calculation
 * @param {string} [locale]
 * @returns {string[]}
 */
export function resolveCalculationSteps(calculation, locale = getLocale()) {
  if (!calculation) {
    return [];
  }
  const hasCanonicalSteps = Array.isArray(calculation.steps);
  const canonicalSteps = hasCanonicalSteps ? calculation.steps : [];
  const descriptors = Array.isArray(calculation.stepDescriptors) ? calculation.stepDescriptors : [];

  if (descriptors.length === 0) {
    return canonicalSteps;
  }

  // Q87-04: When calculation.steps exists, its length and order are authoritative;
  // surplus presentation descriptors must never introduce additional calculation steps.
  const count = hasCanonicalSteps ? canonicalSteps.length : descriptors.length;
  const resolved = [];

  for (let i = 0; i < count; i += 1) {
    const step = descriptors[i];
    const canonicalStep =
      typeof canonicalSteps[i] === "string" && canonicalSteps[i].trim().length > 0
        ? canonicalSteps[i]
        : "";
    const key = step?.messageKey;

    if (typeof key === "string" && key.length > 0 && hasTranslationForLocale(locale, key)) {
      const resolvedParams = resolveDescriptorParams(step.messageParams, locale);
      if (hasAllRequiredParams(key, resolvedParams)) {
        resolved.push(tForLocale(locale, key, resolvedParams));
        continue;
      }
    }

    // Q86-01: Never silently omit a step or emit error.technical.unexpected when
    // step localization metadata is incomplete; fall back to the canonical step.
    if (canonicalStep) {
      resolved.push(canonicalStep);
    } else if (!hasCanonicalSteps && typeof step?.message === "string" && step.message.trim().length > 0) {
      resolved.push(step.message);
    }
  }

  return resolved;
}

/**
 * Resolve a line reason/note from additive reasonKey with safe canonical fallback.
 * @param {{ reasonKey?: string, reasonParams?: Record<string, unknown>, reason?: string | null } | null | undefined} line
 * @param {string} [defaultFallback=""]
 * @param {string} [locale]
 * @returns {string}
 */
export function resolveLineReason(line, defaultFallback = "", locale = getLocale()) {
  if (!line || (!line.reasonKey && !line.reason)) {
    return defaultFallback;
  }
  return resolveLocalizedMessage(
    {
      messageKey: line.reasonKey,
      messageParams: line.reasonParams,
      message: line.reason ?? defaultFallback,
    },
    defaultFallback,
    locale,
  );
}
