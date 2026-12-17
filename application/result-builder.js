import { createDomainErrorDescriptor } from "../i18n/messages.js";
import {
  calculateContractualLeavePayment,
  calculateStatutoryLeavePayment,
} from "../modules/annual-leave.js";
import {
  getPilonAverageWagesReference,
  getStatutoryLeaveAverageWagesReference,
} from "../modules/date-utils.js";
import { fromCents, prorateMoney, toRoundedCents } from "../modules/money.js";
import { calculatePaymentInLieuOfNotice } from "../modules/notice.js";
import { calculateOtherPayments } from "../modules/other-payments.js";
import {
  calculateOutstandingSalary,
  calculateProratedSalary,
  SalaryOverpaymentError,
} from "../modules/salary.js";
import { validateWorkspace } from "./validation-coordinator.js";

const DEFAULT_CALCULATORS = Object.freeze({
  calculateOutstandingSalary,
  calculateProratedSalary,
  calculatePaymentInLieuOfNotice,
  calculateStatutoryLeavePayment,
  calculateContractualLeavePayment,
  calculateOtherPayments,
  prorateMoney,
});

const SYSTEM_PAYMENT_LABEL_KEYS = Object.freeze({
  priorWages: "details.priorWages",
  finalSalary: "details.finalSalary",
  employerPilon: "details.employerPilon",
  statutoryLeave: "summary.statutoryLeave",
  contractualLeave: "summary.contractualLeave",
});

// General scope notice (W005): informational only, distinct from unresolved Deduction Review.
export const MPF_SCOPE_NOTICE = Object.freeze({
  code: "W005",
  severity: "info",
  scope: "informational",
  itemId: null,
  field: null,
  messageKey: "notice.mpfScope",
  message:
    "MPF contributions are not calculated automatically. Verify applicable MPF obligations separately before net payment.",
});

const PAYMENT_DEADLINE_NOTICE = Object.freeze({
  code: null,
  severity: "info",
  scope: "informational",
  itemId: null,
  field: null,
  messageKey: "notice.paymentDeadline",
  message:
    "Gross amounts only (before deductions). Verify applicable statutory payment deadlines and legal eligibility independently.",
});

function formatAmount(amount) {
  return Number(amount).toFixed(2);
}

function getIssueCodes(issues) {
  return [...new Set(issues.map((issue) => issue.code).filter(Boolean))];
}

function classifyEmploymentGate(employmentIssues, specialCircumstancesIssues = []) {
  const hasError = employmentIssues.some((issue) => issue.severity === "error");
  const hasFundamentalReview = employmentIssues.some(
    (issue) =>
      issue.severity === "review" &&
      (issue.field === "employment-verified" ||
        issue.field === "termination-reason" ||
        issue.field === "employment-start" ||
        issue.field === "termination-date"),
  );
  const hasStatutoryStatusReview = employmentIssues.some(
    (issue) =>
      issue.severity === "review" &&
      (issue.field === "probation-status" || issue.field === "continuous-contract"),
  );
  // S6-M07: Conservative policy — when Special Termination Circumstances (W011)
  // are Yes, Unsure or unanswered, hold all payment items until scope is cleared.
  const hasSpecialCircumstancesHold = specialCircumstancesIssues.length > 0;

  return {
    hasError,
    hasFundamentalReview,
    hasStatutoryStatusReview,
    hasSpecialCircumstancesHold,
    specialCircumstancesIssues,
    // Stage 6.2.7: W012 alone (unsure probation or continuous contract) does not block
    // independently verified F001/F002 from contributing to Calculated Subtotal, while
    // F003/F004 remain conservatively held and W012 continues to prevent Completed status.
    blocksSalaryEntitlements:
      hasError || hasFundamentalReview || hasSpecialCircumstancesHold,
    blocksCoreEntitlements:
      hasError ||
      hasFundamentalReview ||
      hasStatutoryStatusReview ||
      hasSpecialCircumstancesHold,
    blocksOtherPayments:
      hasError || hasFundamentalReview || hasSpecialCircumstancesHold,
  };
}

function buildErrorOrReviewLine({
  id,
  itemId,
  group,
  label,
  labelKey = null,
  labelParams = null,
  rowIndex = null,
  status,
  issues,
  reason = null,
  reasonKey = null,
}) {
  return {
    id,
    itemId,
    group,
    label,
    ...(labelKey ? { labelKey } : {}),
    ...(labelParams ? { labelParams } : {}),
    ...(rowIndex !== null ? { rowIndex } : {}),
    status,
    amount: null,
    issueCodes: getIssueCodes(issues),
    issues,
    calculation: null,
    ...(reason ? { reason } : {}),
    ...(reasonKey ? { reasonKey } : {}),
  };
}

function buildNotApplicableLine({
  id,
  itemId,
  group,
  label,
  labelKey = null,
  labelParams = null,
  issues = [],
  reason,
  reasonKey = null,
}) {
  return {
    id,
    itemId,
    group,
    label,
    ...(labelKey ? { labelKey } : {}),
    ...(labelParams ? { labelParams } : {}),
    status: "notApplicable",
    amount: 0,
    issueCodes: getIssueCodes(issues),
    issues,
    calculation: null,
    reason,
    ...(reasonKey ? { reasonKey } : {}),
  };
}

function runCalculatorSafely({
  id,
  itemId,
  group,
  label,
  labelKey = null,
  labelParams = null,
  rowIndex = null,
  compute,
}) {
  try {
    const { amount, calculation } = compute();
    const rounded = fromCents(toRoundedCents(amount));
    return {
      line: {
        id,
        itemId,
        group,
        label,
        ...(labelKey ? { labelKey } : {}),
        ...(labelParams ? { labelParams } : {}),
        ...(rowIndex !== null ? { rowIndex } : {}),
        status: "calculated",
        amount: rounded,
        issueCodes: [],
        issues: [],
        calculation,
      },
      extraIssues: [],
      technicalError: false,
    };
  } catch (error) {
    if (error instanceof SalaryOverpaymentError) {
      const descriptor = createDomainErrorDescriptor(error, "domain.salary.overpayment");
      const issue = {
        item: "proratedSalary",
        itemId: "finalSalary",
        field: "salary-already-paid",
        severity: "review",
        scope: "entitlement",
        code: "W018",
        reason: "salaryOverpayment",
        errorCategory: "domain",
        messageKey: descriptor.messageKey,
        ...(descriptor.messageParams ? { messageParams: descriptor.messageParams } : {}),
        message: descriptor.message,
      };
      return {
        line: buildErrorOrReviewLine({
          id,
          itemId,
          group,
          label,
          labelKey,
          labelParams,
          rowIndex,
          status: "reviewRequired",
          issues: [issue],
          reason: "Final salary overpayment requires manual review; no automatic recovery.",
          reasonKey: "result.reason.overpayment",
        }),
        extraIssues: [issue],
        technicalError: false,
      };
    }

    if (error instanceof RangeError) {
      const descriptor = createDomainErrorDescriptor(error);
      const issue = {
        item: itemId,
        itemId,
        field: null,
        severity: "error",
        code: "ERR003",
        reason: "domainCalculationError",
        errorCategory: "domain",
        messageKey: descriptor.messageKey,
        ...(descriptor.messageParams ? { messageParams: descriptor.messageParams } : {}),
        message: descriptor.message,
      };
      return {
        line: buildErrorOrReviewLine({
          id,
          itemId,
          group,
          label,
          labelKey,
          labelParams,
          rowIndex,
          status: "error",
          issues: [issue],
        }),
        extraIssues: [issue],
        technicalError: false,
      };
    }

    const technicalLabelKey = rowIndex === null ? SYSTEM_PAYMENT_LABEL_KEYS[itemId] ?? null : null;
    const issue = {
      item: itemId,
      itemId,
      field: null,
      severity: "error",
      code: "ERR_TECHNICAL",
      reason: "technicalCalculationError",
      errorCategory: "technical",
      messageKey: "error.technical.calculationItemFailed",
      messageParams: technicalLabelKey ? { label, labelKey: technicalLabelKey } : { label },
      message: `Unexpected technical error while calculating ${label}.`,
    };
    return {
      line: buildErrorOrReviewLine({
        id,
        itemId,
        group,
        label,
        labelKey,
        labelParams,
        rowIndex,
        status: "error",
        issues: [issue],
      }),
      extraIssues: [issue],
      technicalError: true,
    };
  }
}

function buildPriorWagesPayment(lineValidation, employmentGate, employmentIssues, calc) {
  const meta = {
    id: "priorWages",
    itemId: "priorWages",
    group: "priorWages",
    label: "Prior Wages",
    labelKey: "details.priorWages",
  };
  if (lineValidation.status === "error") {
    return {
      line: buildErrorOrReviewLine({
        ...meta,
        status: "error",
        issues: employmentGate.blocksSalaryEntitlements
          ? [...lineValidation.issues, ...employmentIssues]
          : lineValidation.issues,
      }),
      extraIssues: [],
      technicalError: false,
    };
  }
  if (!lineValidation.calculationEligible || employmentGate.blocksSalaryEntitlements) {
    const issues = [
      ...lineValidation.issues,
      ...(employmentGate.blocksSalaryEntitlements ? employmentIssues : []),
      ...(employmentGate.hasSpecialCircumstancesHold ? employmentGate.specialCircumstancesIssues : []),
    ];
    return {
      line: buildErrorOrReviewLine({
        ...meta,
        status: employmentGate.hasError ? "error" : "reviewRequired",
        issues,
        reason: employmentGate.hasSpecialCircumstancesHold
          ? "Held for manual review while special termination circumstances (W011) remain unresolved."
          : null,
        reasonKey: employmentGate.hasSpecialCircumstancesHold
          ? "result.reason.specialCircumstancesHold"
          : null,
      }),
      extraIssues: [],
      technicalError: false,
    };
  }

  const { previousOutstandingWages } = lineValidation.calculationInput;
  return runCalculatorSafely({
    ...meta,
    compute() {
      const amount = calc.calculateOutstandingSalary(previousOutstandingWages);
      const formattedInput = formatAmount(previousOutstandingWages);
      const formattedAmount = formatAmount(amount);
      const stepText = `${formattedInput} = ${formattedAmount}`;
      return {
        amount,
        calculation: {
          formula: "Verified prior-period outstanding wages",
          formulaKey: "formula.priorWages",
          inputs: { previousOutstandingWages },
          steps: [stepText],
          stepDescriptors: [
            {
              messageKey: "step.priorWages",
              messageParams: { input: formattedInput, amount: formattedAmount },
              message: stepText,
            },
          ],
        },
      };
    },
  });
}

function buildFinalSalaryPayment(lineValidation, salary, employmentGate, employmentIssues, calc) {
  const meta = {
    id: "finalSalary",
    itemId: "finalSalary",
    group: "finalSalary",
    label: "Final Salary",
    labelKey: "details.finalSalary",
  };
  if (lineValidation.status === "error") {
    return {
      line: buildErrorOrReviewLine({
        ...meta,
        status: "error",
        issues: employmentGate.blocksSalaryEntitlements
          ? [...lineValidation.issues, ...employmentIssues]
          : lineValidation.issues,
      }),
      extraIssues: [],
      technicalError: false,
    };
  }
  if (!lineValidation.calculationEligible || employmentGate.blocksSalaryEntitlements) {
    const issues = [
      ...lineValidation.issues,
      ...(employmentGate.blocksSalaryEntitlements ? employmentIssues : []),
      ...(employmentGate.hasSpecialCircumstancesHold ? employmentGate.specialCircumstancesIssues : []),
    ];
    return {
      line: buildErrorOrReviewLine({
        ...meta,
        status: employmentGate.hasError ? "error" : "reviewRequired",
        issues,
        reason: employmentGate.hasSpecialCircumstancesHold
          ? "Held for manual review while special termination circumstances (W011) remain unresolved."
          : null,
        reasonKey: employmentGate.hasSpecialCircumstancesHold
          ? "result.reason.specialCircumstancesHold"
          : null,
      }),
      extraIssues: [],
      technicalError: false,
    };
  }

  const input = lineValidation.calculationInput;
  return runCalculatorSafely({
    ...meta,
    compute() {
      const amount = calc.calculateProratedSalary(input);
      if (input.isFullMonth) {
        const salaryText = formatAmount(input.monthlyBasicSalary);
        const paidText = formatAmount(input.salaryAlreadyPaid);
        const amountText = formatAmount(amount);
        const stepText = `${salaryText} − ${paidText} = ${amountText}`;
        return {
          amount,
          calculation: {
            formula: "Monthly basic salary − Salary already paid",
            formulaKey: "formula.finalSalaryFull",
            inputs: {
              monthlyBasicSalary: input.monthlyBasicSalary,
              isFullMonth: true,
              salaryAlreadyPaid: input.salaryAlreadyPaid,
            },
            steps: [stepText],
            stepDescriptors: [
              {
                messageKey: "step.finalSalaryFull",
                messageParams: { salary: salaryText, paid: paidText, amount: amountText },
                message: stepText,
              },
            ],
          },
        };
      }

      const entitlement = calc.prorateMoney(
        input.monthlyBasicSalary,
        input.payableDays,
        input.prorationDivisor,
      );
      const customBasis =
        salary.prorationMethod === "custom" && typeof salary.prorationBasis === "string"
          ? salary.prorationBasis.trim()
          : null;
      const salaryText = formatAmount(input.monthlyBasicSalary);
      const entitlementText = formatAmount(entitlement);
      const paidText = formatAmount(input.salaryAlreadyPaid);
      const amountText = formatAmount(amount);
      const step1 = `RoundHalfUp(${salaryText} × ${input.payableDays} ÷ ${input.prorationDivisor}) = ${entitlementText}`;
      const step2 = `${entitlementText} − ${paidText} = ${amountText}`;
      return {
        amount,
        calculation: {
          formula:
            "RoundHalfUp(Monthly basic salary × Payable days ÷ Proration divisor) − Salary already paid",
          formulaKey: "formula.finalSalaryPartial",
          inputs: {
            monthlyBasicSalary: input.monthlyBasicSalary,
            isFullMonth: false,
            prorationMethod: salary.prorationMethod,
            ...(customBasis ? { prorationBasis: customBasis } : {}),
            payableDays: input.payableDays,
            prorationDivisor: input.prorationDivisor,
            salaryAlreadyPaid: input.salaryAlreadyPaid,
          },
          steps: [step1, step2],
          stepDescriptors: [
            {
              messageKey: "step.finalSalaryProrateRound",
              messageParams: {
                salary: salaryText,
                days: input.payableDays,
                divisor: input.prorationDivisor,
                entitlement: entitlementText,
              },
              message: step1,
            },
            {
              messageKey: "step.finalSalarySubtractPaid",
              messageParams: {
                entitlement: entitlementText,
                paid: paidText,
                amount: amountText,
              },
              message: step2,
            },
          ],
        },
      };
    },
  });
}

function buildEmployerPilonPayment(lineValidation, notice, employmentGate, employmentIssues, calc) {
  const meta = {
    id: "employerPilon",
    itemId: "employerPilon",
    group: "employerPilon",
    label: "Employer PILON",
    labelKey: "details.employerPilon",
  };
  if (lineValidation.status === "error") {
    return {
      line: buildErrorOrReviewLine({ ...meta, status: "error", issues: lineValidation.issues }),
      extraIssues: [],
      technicalError: false,
    };
  }

  if (employmentGate.blocksCoreEntitlements) {
    const status = employmentGate.hasError ? "error" : "reviewRequired";
    return {
      line: buildErrorOrReviewLine({
        ...meta,
        status,
        issues: [
          ...lineValidation.issues,
          ...employmentIssues,
          ...employmentGate.specialCircumstancesIssues,
        ],
        reason: employmentGate.hasSpecialCircumstancesHold
          ? "Held for manual review while special termination circumstances (W011) remain unresolved."
          : "Employment qualification or verification must be resolved before PILON can be finalized.",
        reasonKey: employmentGate.hasSpecialCircumstancesHold
          ? "result.reason.specialCircumstancesHold"
          : "result.reason.pilonEmploymentUnresolved",
      }),
      extraIssues: [],
      technicalError: false,
    };
  }

  if (lineValidation.status === "notApplicable") {
    const isEmployee = notice.payingParty === "employee";
    const reason = isEmployee
      ? "Employee-payable PILON is flagged for deduction review and is not automatically deducted."
      : "No employer-payable PILON confirmed.";
    const reasonKey = isEmployee
      ? "result.reason.pilonEmployeeNotApplicable"
      : "result.reason.pilonNoneConfirmed";
    return {
      line: buildNotApplicableLine({ ...meta, issues: lineValidation.issues, reason, reasonKey }),
      extraIssues: [],
      technicalError: false,
    };
  }

  if (!lineValidation.calculationEligible) {
    return {
      line: buildErrorOrReviewLine({
        ...meta,
        status: "reviewRequired",
        issues: lineValidation.issues,
      }),
      extraIssues: [],
      technicalError: false,
    };
  }

  const input = lineValidation.calculationInput;
  return runCalculatorSafely({
    ...meta,
    compute() {
      const amount = calc.calculatePaymentInLieuOfNotice(input);
      const isMonthly = input.noticePeriodUnit === "months";
      const amountText = formatAmount(amount);
      const stepText = `${input.averageWages} × ${input.outstandingNoticePeriod} = ${amountText}`;
      return {
        amount,
        calculation: {
          formula: isMonthly
            ? "Average monthly wages × Outstanding notice months"
            : "Average daily wages × Normally payable days",
          formulaKey: isMonthly ? "formula.pilonMonthly" : "formula.pilonDaily",
          inputs: { ...input },
          steps: [stepText],
          stepDescriptors: [
            {
              messageKey: "step.pilonMultiply",
              messageParams: {
                wages: input.averageWages,
                quantity: input.outstandingNoticePeriod,
                amount: amountText,
              },
              message: stepText,
            },
          ],
        },
      };
    },
  });
}

function buildStatutoryLeavePayment(lineValidation, employmentGate, employmentIssues, calc) {
  const meta = {
    id: "statutoryLeave",
    itemId: "statutoryLeave",
    group: "annualLeave",
    label: "Statutory Annual Leave",
    labelKey: "summary.statutoryLeave",
  };
  if (lineValidation.status === "error") {
    return {
      line: buildErrorOrReviewLine({ ...meta, status: "error", issues: lineValidation.issues }),
      extraIssues: [],
      technicalError: false,
    };
  }

  if (employmentGate.blocksCoreEntitlements) {
    const status = employmentGate.hasError ? "error" : "reviewRequired";
    return {
      line: buildErrorOrReviewLine({
        ...meta,
        status,
        issues: [
          ...lineValidation.issues,
          ...employmentIssues,
          ...employmentGate.specialCircumstancesIssues,
        ],
        reason: employmentGate.hasSpecialCircumstancesHold
          ? "Held for manual review while special termination circumstances (W011) remain unresolved."
          : "Employment qualification or verification must be resolved before statutory annual leave can be finalized.",
        reasonKey: employmentGate.hasSpecialCircumstancesHold
          ? "result.reason.specialCircumstancesHold"
          : "result.reason.statutoryLeaveEmploymentUnresolved",
      }),
      extraIssues: [],
      technicalError: false,
    };
  }

  if (!lineValidation.calculationEligible) {
    return {
      line: buildErrorOrReviewLine({
        ...meta,
        status: "reviewRequired",
        issues: lineValidation.issues,
      }),
      extraIssues: [],
      technicalError: false,
    };
  }

  const input = lineValidation.calculationInput;
  return runCalculatorSafely({
    ...meta,
    compute() {
      const amount = calc.calculateStatutoryLeavePayment(input);
      const isZeroDays =
        input.accruedStatutoryDays === 0 && input.proRataStatutoryDays === 0;
      const amountText = formatAmount(amount);
      const stepText = isZeroDays
        ? "(0 + 0) days = 0.00 (daily rate not required for verified zero days)"
        : `(${input.accruedStatutoryDays} + ${input.proRataStatutoryDays}) × ${input.statutoryDailyRate} = ${amountText}`;
      return {
        amount,
        calculation: {
          formula: "(Accrued statutory days + Pro-rata statutory days) × Average daily wages",
          formulaKey: "formula.statutoryLeave",
          inputs: { ...input },
          steps: [stepText],
          stepDescriptors: [
            isZeroDays
              ? { messageKey: "step.statutoryLeaveZero", message: stepText }
              : {
                  messageKey: "step.statutoryLeaveCalc",
                  messageParams: {
                    accrued: input.accruedStatutoryDays,
                    proRata: input.proRataStatutoryDays,
                    rate: input.statutoryDailyRate,
                    amount: amountText,
                  },
                  message: stepText,
                },
          ],
        },
      };
    },
  });
}

function buildContractualLeavePayment(lineValidation, employmentGate, employmentIssues, calc) {
  const meta = {
    id: "contractualLeave",
    itemId: "contractualLeave",
    group: "annualLeave",
    label: "Contractual Annual Leave",
    labelKey: "summary.contractualLeave",
  };
  if (lineValidation.status === "error") {
    return {
      line: buildErrorOrReviewLine({ ...meta, status: "error", issues: lineValidation.issues }),
      extraIssues: [],
      technicalError: false,
    };
  }

  if (employmentGate.blocksCoreEntitlements) {
    const status = employmentGate.hasError ? "error" : "reviewRequired";
    return {
      line: buildErrorOrReviewLine({
        ...meta,
        status,
        issues: [
          ...lineValidation.issues,
          ...employmentIssues,
          ...employmentGate.specialCircumstancesIssues,
        ],
        reason: employmentGate.hasSpecialCircumstancesHold
          ? "Held for manual review while special termination circumstances (W011) remain unresolved."
          : "Employment qualification or verification must be resolved before contractual annual leave can be finalized.",
        reasonKey: employmentGate.hasSpecialCircumstancesHold
          ? "result.reason.specialCircumstancesHold"
          : "result.reason.contractualLeaveEmploymentUnresolved",
      }),
      extraIssues: [],
      technicalError: false,
    };
  }

  if (!lineValidation.calculationEligible) {
    return {
      line: buildErrorOrReviewLine({
        ...meta,
        status: "reviewRequired",
        issues: lineValidation.issues,
      }),
      extraIssues: [],
      technicalError: false,
    };
  }

  const input = lineValidation.calculationInput;
  return runCalculatorSafely({
    ...meta,
    compute() {
      const amount = calc.calculateContractualLeavePayment(input);
      const isZeroDays = input.contractualLeaveDays === 0;
      const amountText = formatAmount(amount);
      const stepText = isZeroDays
        ? "0 days = 0.00 (daily rate not required for verified zero days)"
        : `${input.contractualLeaveDays} × ${input.contractualDailyRate} = ${amountText}`;
      return {
        amount,
        calculation: {
          formula: "Additional contractual leave days × Contractual daily rate",
          formulaKey: "formula.contractualLeave",
          inputs: { ...input },
          steps: [stepText],
          stepDescriptors: [
            isZeroDays
              ? { messageKey: "step.contractualLeaveZero", message: stepText }
              : {
                  messageKey: "step.contractualLeaveCalc",
                  messageParams: {
                    days: input.contractualLeaveDays,
                    rate: input.contractualDailyRate,
                    amount: amountText,
                  },
                  message: stepText,
                },
          ],
        },
      };
    },
  });
}

function buildOtherPaymentLines(otherValidation, rawItems, employmentGate, employmentIssues, calc) {
  if (otherValidation.status === "error" && otherValidation.rows.length === 0) {
    return {
      lines: [
        buildErrorOrReviewLine({
          id: "otherPayments",
          itemId: "otherPayments",
          group: "otherPayments",
          label: "Other Payments",
          labelKey: "otherPayments.heading",
          status: "error",
          issues: otherValidation.issues,
        }),
      ],
      extraIssues: [],
      technicalError: false,
    };
  }

  if (otherValidation.rows.length === 0) {
    if (otherValidation.status === "notApplicable" && !employmentGate.blocksOtherPayments) {
      return {
        lines: [
          buildNotApplicableLine({
            id: "otherPayments",
            itemId: "otherPayments",
            group: "otherPayments",
            label: "Other Payments",
            labelKey: "otherPayments.heading",
            reason: "No other payments confirmed.",
            reasonKey: "result.reason.otherPaymentsNoneConfirmed",
          }),
        ],
        extraIssues: [],
        technicalError: false,
      };
    }

    return {
      lines: [
        buildErrorOrReviewLine({
          id: "otherPayments",
          itemId: "otherPayments",
          group: "otherPayments",
          label: "Other Payments",
          labelKey: "otherPayments.heading",
          status: employmentGate.hasError ? "error" : "reviewRequired",
          issues: employmentGate.blocksOtherPayments
            ? [
                ...otherValidation.issues,
                ...employmentIssues,
                ...employmentGate.specialCircumstancesIssues,
              ]
            : otherValidation.issues,
          reason: employmentGate.hasSpecialCircumstancesHold
            ? "Held for manual review while special termination circumstances (W011) remain unresolved."
            : null,
          reasonKey: employmentGate.hasSpecialCircumstancesHold
            ? "result.reason.specialCircumstancesHold"
            : null,
        }),
      ],
      extraIssues: [],
      technicalError: false,
    };
  }

  const lines = [];
  const extraIssues = [];
  let technicalError = false;

  for (const row of otherValidation.rows) {
    const rawRow = Array.isArray(rawItems) ? rawItems[row.rowIndex] : null;
    const rawName = typeof rawRow?.name === "string" ? rawRow.name.trim() : "";
    const meta = {
      id: `otherPayment:${row.rowIndex}`,
      itemId: "otherPayments",
      group: "otherPayments",
      rowIndex: row.rowIndex,
      label: rawName || `Other Payment #${row.rowIndex + 1}`,
      ...(rawName
        ? {}
        : {
            labelKey: "payment.otherFallbackLabel",
            labelParams: { index: row.rowIndex + 1 },
          }),
    };

    if (row.status === "error") {
      lines.push(buildErrorOrReviewLine({ ...meta, status: "error", issues: row.issues }));
      continue;
    }

    if (employmentGate.blocksOtherPayments) {
      lines.push(
        buildErrorOrReviewLine({
          ...meta,
          status: employmentGate.hasError ? "error" : "reviewRequired",
          issues: [
            ...row.issues,
            ...employmentIssues,
            ...employmentGate.specialCircumstancesIssues,
          ],
          reason: employmentGate.hasSpecialCircumstancesHold
            ? "Held for manual review while special termination circumstances (W011) remain unresolved."
            : "Employment verification or scope must be resolved before including other payments.",
          reasonKey: employmentGate.hasSpecialCircumstancesHold
            ? "result.reason.specialCircumstancesHold"
            : "result.reason.otherPaymentsEmploymentUnresolved",
        }),
      );
      continue;
    }

    if (!row.calculationEligible) {
      lines.push(
        buildErrorOrReviewLine({ ...meta, status: "reviewRequired", issues: row.issues }),
      );
      continue;
    }

    const input = row.calculationInput;
    const computed = runCalculatorSafely({
      ...meta,
      compute() {
        const result = calc.calculateOtherPayments([input]);
        const amount = result.totalOtherPayments;
        const inputText = formatAmount(input.amount);
        const amountText = formatAmount(amount);
        const stepText = `${input.name}: ${inputText} = ${amountText}`;
        return {
          amount,
          calculation: {
            formula: "Verified individual other payment amount",
            formulaKey: "formula.otherPayment",
            inputs: { name: input.name, amount: input.amount },
            steps: [stepText],
            stepDescriptors: [
              {
                messageKey: "step.otherPayment",
                messageParams: {
                  name: input.name,
                  input: inputText,
                  amount: amountText,
                },
                message: stepText,
              },
            ],
          },
        };
      },
    });
    lines.push(computed.line);
    extraIssues.push(...computed.extraIssues);
    technicalError = technicalError || computed.technicalError;
  }

  return { lines, extraIssues, technicalError };
}

function sumCalculatedLinesInCents(lines) {
  let totalCents = 0;
  for (const line of lines) {
    if (line.status !== "calculated") {
      continue;
    }
    const lineCents = toRoundedCents(line.amount);
    totalCents += lineCents;
    if (!Number.isSafeInteger(totalCents)) {
      throw new RangeError("Total payment exceeds the supported range.");
    }
  }
  return totalCents;
}

function buildPresentationGroups(payments, otherValidation) {
  const leaveLines = payments.filter((line) => line.group === "annualLeave");
  const calculatedLeave = leaveLines.filter((line) => line.status === "calculated");
  const annualLeaveAmount =
    calculatedLeave.length > 0
      ? fromCents(sumCalculatedLinesInCents(calculatedLeave))
      : null;

  const otherLines = payments.filter((line) => line.group === "otherPayments");
  const calculatedOther = otherLines.filter((line) => line.status === "calculated");
  const otherNotApplicable =
    otherLines.length === 1 && otherLines[0].status === "notApplicable";
  const otherAmount = otherNotApplicable
    ? 0
    : calculatedOther.length > 0
      ? fromCents(sumCalculatedLinesInCents(calculatedOther))
      : null;

  return {
    annualLeave: {
      presentationOnly: true,
      lineIds: leaveLines.map((line) => line.id),
      calculatedCount: calculatedLeave.length,
      totalCount: leaveLines.length,
      isComplete: leaveLines.length > 0 && calculatedLeave.length === leaveLines.length,
      amount: annualLeaveAmount,
    },
    otherPayments: {
      presentationOnly: true,
      lineIds: otherLines.map((line) => line.id),
      calculatedCount: calculatedOther.length,
      totalCount: otherLines.length,
      completenessVerified: otherValidation?.completenessVerified === true,
      isComplete:
        otherNotApplicable ||
        (otherValidation?.completenessVerified === true &&
          otherLines.length > 0 &&
          calculatedOther.length === otherLines.length),
      amount: otherAmount,
    },
  };
}

// Pure contract aggregator: sums only leaf Calculated lines (never group roll-ups).
export function aggregatePaymentResult({
  inputRevision,
  payments,
  issues,
  notices = [MPF_SCOPE_NOTICE, PAYMENT_DEADLINE_NOTICE],
  otherValidation = null,
  averageWagesReferences = null,
  technicalError = false,
}) {
  const allIssues = [...issues];
  const calculatedLines = payments.filter((line) => line.status === "calculated");
  const allNotApplicable =
    payments.length > 0 && payments.every((line) => line.status === "notApplicable");

  let summedAmount = null;
  let overflowError = false;
  if (calculatedLines.length > 0) {
    try {
      summedAmount = fromCents(sumCalculatedLinesInCents(calculatedLines));
    } catch (error) {
      overflowError = true;
      const isDomainRangeError = error instanceof RangeError;
      const descriptor = isDomainRangeError
        ? createDomainErrorDescriptor(error, "domain.finalPayment.exceedsRange")
        : {
            messageKey: "error.technical.unexpected",
            message: "An unexpected error occurred during calculation. No payment total is shown.",
          };
      allIssues.push({
        item: "finalPayment",
        itemId: null,
        field: null,
        severity: "error",
        code: isDomainRangeError ? "ERR003" : "ERR_TECHNICAL",
        reason: "aggregationOverflow",
        errorCategory: isDomainRangeError ? "domain" : "technical",
        messageKey: descriptor.messageKey,
        ...(descriptor.messageParams ? { messageParams: descriptor.messageParams } : {}),
        message: descriptor.message,
      });
    }
  }

  const hasBlockingError =
    technicalError ||
    overflowError ||
    allIssues.some((issue) => issue.severity === "error") ||
    payments.some((line) => line.status === "error");

  const hasEntitlementReview =
    allIssues.some(
      (issue) => issue.severity === "review" && issue.scope === "entitlement",
    ) || payments.some((line) => line.status === "reviewRequired");

  const hasDeductionReview = allIssues.some(
    (issue) => issue.severity === "review" && issue.scope === "deduction",
  );
  const hasPaymentReleaseReview = allIssues.some(
    (issue) => issue.severity === "review" && issue.scope === "paymentRelease",
  );

  let status;
  let total;
  let message;
  let messageKey;

  if (hasBlockingError) {
    status = "error";
    total = { type: null, label: null, labelKey: null, amount: null };
    messageKey = "result.headline.error";
    message = "Resolve validation or calculation errors before a payment total can be shown.";
  } else if (allNotApplicable) {
    status = "reviewRequired";
    total = { type: null, label: null, labelKey: null, amount: null };
    messageKey = "result.headline.allNotApplicable";
    message = "All payment items are Not Applicable. Re-verify applicability before completing.";
  } else if (hasEntitlementReview && calculatedLines.length === 0) {
    status = "reviewRequired";
    total = { type: null, label: null, labelKey: null, amount: null };
    messageKey = "result.headline.noCalculable";
    message = "No amount can be calculated yet.";
  } else if (hasEntitlementReview && calculatedLines.length > 0) {
    status = "reviewRequired";
    total = {
      type: "calculatedSubtotal",
      label: "Calculated Subtotal",
      labelKey: "summary.calculatedSubtotal",
      amount: summedAmount,
    };
    messageKey = "result.headline.subtotal";
    message =
      "Calculated Subtotal includes independently verified items only. Resolve remaining entitlement reviews for a complete Gross Final Payment.";
  } else if (calculatedLines.length > 0 && (hasDeductionReview || hasPaymentReleaseReview)) {
    status = "reviewRequired";
    total = {
      type: "grossFinalPayment",
      label: "Gross Final Payment",
      labelKey: "summary.grossFinalPayment",
      amount: summedAmount,
    };
    messageKey = "result.headline.grossWithReview";
    message =
      "Gross Final Payment before deductions. Complete deduction or payment release reviews before releasing funds.";
  } else if (calculatedLines.length > 0) {
    status = "completed";
    total = {
      type: "grossFinalPayment",
      label: "Gross Final Payment",
      labelKey: "summary.grossFinalPayment",
      amount: summedAmount,
    };
    messageKey = "result.headline.completed";
    message =
      "Gross Final Payment before applicable deductions. Verify statutory rules and payment deadlines independently.";
  } else {
    status = "reviewRequired";
    total = { type: null, label: null, labelKey: null, amount: null };
    messageKey = "result.headline.noCalculable";
    message = "No amount can be calculated yet.";
  }

  let groups = null;
  if (!hasBlockingError) {
    try {
      groups = buildPresentationGroups(payments, otherValidation);
    } catch {
      groups = null;
    }
  }

  return {
    inputRevision,
    isStale: false,
    hasTechnicalError: technicalError,
    currency: "HKD",
    status,
    messageKey,
    message,
    total,
    reviewScopes: {
      entitlement: hasEntitlementReview,
      deduction: hasDeductionReview,
      paymentRelease: hasPaymentReleaseReview,
    },
    payments,
    groups,
    averageWagesReferences,
    issues: allIssues,
    notices,
  };
}

export function buildFinalPaymentResult(
  data,
  { inputRevision, revisionTracker = null, calculators = null, autoAttach = true } = {},
) {
  const effectiveRevision =
    inputRevision !== undefined
      ? inputRevision
      : revisionTracker
        ? revisionTracker.getRevision()
        : 0;

  if (!Number.isSafeInteger(effectiveRevision) || effectiveRevision < 0) {
    return {
      inputRevision: null,
      isStale: false,
      hasTechnicalError: true,
      currency: "HKD",
      status: "error",
      messageKey: "result.headline.invalidRevision",
      message: "Invalid input revision.",
      total: { type: null, label: null, amount: null },
      reviewScopes: { entitlement: false, deduction: false, paymentRelease: false },
      payments: [],
      groups: null,
      averageWagesReferences: null,
      issues: [
        {
          item: null,
          itemId: null,
          field: null,
          severity: "error",
          code: "ERR_TECHNICAL",
          reason: "invalidInputRevision",
          errorCategory: "technical",
          messageKey: "error.technical.invalidRevision",
          message: "Input revision must be a non-negative safe integer.",
        },
      ],
      notices: [MPF_SCOPE_NOTICE, PAYMENT_DEADLINE_NOTICE],
    };
  }

  if (revisionTracker && !revisionTracker.isResultCurrent({ inputRevision: effectiveRevision })) {
    return {
      inputRevision: effectiveRevision,
      isStale: true,
      hasTechnicalError: false,
      currency: "HKD",
      status: "error",
      messageKey: "result.headline.staleRevision",
      message: "Input snapshot is stale. Recalculate from the latest inputs.",
      total: { type: null, label: null, amount: null },
      reviewScopes: { entitlement: false, deduction: false, paymentRelease: false },
      payments: [],
      groups: null,
      averageWagesReferences: null,
      issues: [
        {
          item: null,
          itemId: null,
          field: null,
          severity: "error",
          code: "ERR_STALE_REVISION",
          reason: "staleInputRevision",
          errorCategory: "revision",
          messageKey: "error.technical.staleRevision",
          message: "Submitted inputRevision does not match the current revision.",
        },
      ],
      notices: [MPF_SCOPE_NOTICE, PAYMENT_DEADLINE_NOTICE],
    };
  }

  const calc = calculators
    ? { ...DEFAULT_CALCULATORS, ...calculators }
    : DEFAULT_CALCULATORS;

  let workspace;
  try {
    workspace = validateWorkspace(data, { mode: "calculate" });
  } catch {
    return {
      inputRevision: effectiveRevision,
      isStale: false,
      hasTechnicalError: true,
      currency: "HKD",
      status: "error",
      messageKey: "result.headline.validationError",
      message: "Unexpected technical error while validating inputs.",
      total: { type: null, label: null, amount: null },
      reviewScopes: { entitlement: false, deduction: false, paymentRelease: false },
      payments: [],
      groups: null,
      averageWagesReferences: null,
      issues: [
        {
          item: null,
          itemId: null,
          field: null,
          severity: "error",
          code: "ERR_TECHNICAL",
          reason: "technicalValidationError",
          errorCategory: "technical",
          messageKey: "error.technical.validationFailed",
          message: "Unexpected technical error while validating inputs.",
        },
      ],
      notices: [MPF_SCOPE_NOTICE, PAYMENT_DEADLINE_NOTICE],
    };
  }

  const employmentIssues = workspace.sections.employment.issues;
  const specialCircumstancesIssues = workspace.issues.filter(
    (issue) => issue.severity === "review" && issue.code === "W011",
  );
  const employmentGate = classifyEmploymentGate(
    employmentIssues,
    specialCircumstancesIssues,
  );

  const priorWagesRes = buildPriorWagesPayment(
    workspace.payments.priorWages,
    employmentGate,
    employmentIssues,
    calc,
  );
  const finalSalaryRes = buildFinalSalaryPayment(
    workspace.payments.finalSalary,
    data.salary,
    employmentGate,
    employmentIssues,
    calc,
  );
  const employerPilonRes = buildEmployerPilonPayment(
    workspace.payments.employerPilon,
    data.notice,
    employmentGate,
    employmentIssues,
    calc,
  );
  const statutoryLeaveRes = buildStatutoryLeavePayment(
    workspace.payments.statutoryLeave,
    employmentGate,
    employmentIssues,
    calc,
  );

  // Stage 6.2.7: Attach pure date-only average wages reference info (never auto-computes AMW/ADW).
  const pilonReference = getPilonAverageWagesReference({
    startDate: data?.employment?.startDate,
    terminationDate: data?.employment?.terminationDate,
    payingParty: data?.notice?.payingParty,
    noticeGiven: data?.notice?.noticeGiven,
    noticeDate: data?.notice?.noticeDate,
  });
  const statutoryLeaveReference = getStatutoryLeaveAverageWagesReference({
    startDate: data?.employment?.startDate,
    terminationDate: data?.employment?.terminationDate,
    accruedStatutoryDays: data?.annualLeave?.accruedStatutoryDays,
    proRataStatutoryDays: data?.annualLeave?.proRataStatutoryDays,
    treatZeroDaysAsNotApplicable:
      statutoryLeaveRes.line.status === "calculated" &&
      data?.annualLeave?.accruedStatutoryDays === 0 &&
      data?.annualLeave?.proRataStatutoryDays === 0,
  });
  employerPilonRes.line.averageWagesReference = pilonReference;
  statutoryLeaveRes.line.averageWagesReference = statutoryLeaveReference;
  const averageWagesReferences = {
    employerPilon: pilonReference,
    statutoryLeave: statutoryLeaveReference,
  };
  const contractualLeaveRes = buildContractualLeavePayment(
    workspace.payments.contractualLeave,
    employmentGate,
    employmentIssues,
    calc,
  );
  const otherPaymentsRes = buildOtherPaymentLines(
    workspace.payments.otherPayments,
    data.otherPayments?.items,
    employmentGate,
    employmentIssues,
    calc,
  );

  const payments = [
    priorWagesRes.line,
    finalSalaryRes.line,
    employerPilonRes.line,
    statutoryLeaveRes.line,
    contractualLeaveRes.line,
    ...otherPaymentsRes.lines,
  ];

  const extraIssues = [
    ...priorWagesRes.extraIssues,
    ...finalSalaryRes.extraIssues,
    ...employerPilonRes.extraIssues,
    ...statutoryLeaveRes.extraIssues,
    ...contractualLeaveRes.extraIssues,
    ...otherPaymentsRes.extraIssues,
  ];

  const technicalError =
    priorWagesRes.technicalError ||
    finalSalaryRes.technicalError ||
    employerPilonRes.technicalError ||
    statutoryLeaveRes.technicalError ||
    contractualLeaveRes.technicalError ||
    otherPaymentsRes.technicalError;

  const result = aggregatePaymentResult({
    inputRevision: effectiveRevision,
    payments,
    issues: [...workspace.issues, ...extraIssues],
    notices: [MPF_SCOPE_NOTICE, PAYMENT_DEADLINE_NOTICE],
    otherValidation: workspace.payments.otherPayments,
    averageWagesReferences,
    technicalError,
  });

  if (revisionTracker && autoAttach) {
    revisionTracker.attachResult(result);
  }

  return result;
}
