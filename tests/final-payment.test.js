import { calculateFinalPayment } from "../modules/final-payment.js";

import { runTests } from "./test-utils.js";

const defaultPayments = {
  outstandingSalary: 1000,
  proratedSalary: 8000,
  paymentInLieuOfNotice: 21000,
  annualLeavePayment: 4100,
  otherPayments: 3500,
};

const zeroPayments = {
  outstandingSalary: 0,
  proratedSalary: 0,
  paymentInLieuOfNotice: 0,
  annualLeavePayment: 0,
  otherPayments: 0,
};

const defaultInput = {
  payments: defaultPayments,
  hasUnresolvedEntitlements: false,
  hasPendingDeductions: false,
};

function runFinalPayment(input) {
  return calculateFinalPayment({
    ...defaultInput,
    ...input,
  });
}

function getTotal(input) {
  return runFinalPayment(input).totalAmount;
}

function getStatus(input) {
  return runFinalPayment(input).status;
}

function getTotalType(input) {
  return runFinalPayment(input).totalType;
}

function getWarningCount(input) {
  return runFinalPayment(input).warnings.length;
}

function getUnresolvedPaymentKey(input) {
  return runFinalPayment(input).unresolvedPaymentKeys[0];
}

function getAnnualLeaveAmount(input) {
  return runFinalPayment(input).paymentItems.find(
    (item) => item.key === "annualLeavePayment",
  ).amount;
}

const unresolvedAnnualLeave = {
  ...defaultPayments,
  annualLeavePayment: null,
};

const testCases = [
  {
    id: "FP001",
    input: {},
    expected: 37600,
  },
  {
    id: "FP002",
    input: { payments: zeroPayments },
    expected: 0,
  },
  {
    id: "FP003",
    input: {
      payments: {
        ...zeroPayments,
        outstandingSalary: 0.1,
        proratedSalary: 0.2,
      },
    },
    expected: 0.3,
  },
  {
    id: "FP004",
    input: {
      payments: {
        ...zeroPayments,
        outstandingSalary: 0.005,
        proratedSalary: 0.005,
      },
    },
    expected: 0.02,
  },
  {
    id: "FP005",
    calculate: getStatus,
    input: {},
    expected: "Completed",
  },
  {
    id: "FP006",
    calculate: getTotalType,
    input: {},
    expected: "Gross Final Payment",
  },
  {
    id: "FP007",
    calculate: getWarningCount,
    input: {},
    expected: 0,
  },
  {
    id: "FP008",
    input: {
      payments: unresolvedAnnualLeave,
    },
    expected: 33500,
  },
  {
    id: "FP009",
    calculate: getStatus,
    input: {
      payments: unresolvedAnnualLeave,
    },
    expected: "Review Required",
  },
  {
    id: "FP010",
    calculate: getTotalType,
    input: {
      payments: unresolvedAnnualLeave,
    },
    expected: "Calculated Subtotal",
  },
  {
    id: "FP011",
    calculate: getUnresolvedPaymentKey,
    input: {
      payments: unresolvedAnnualLeave,
    },
    expected: "annualLeavePayment",
  },
  {
    id: "FP012",
    calculate: getAnnualLeaveAmount,
    input: {
      payments: unresolvedAnnualLeave,
    },
    expected: null,
  },
  {
    id: "FP013",
    calculate: getTotalType,
    input: {
      hasUnresolvedEntitlements: true,
    },
    expected: "Calculated Subtotal",
  },
  {
    id: "FP014",
    calculate: getTotalType,
    input: {
      hasPendingDeductions: true,
    },
    expected: "Gross Final Payment",
  },
  {
    id: "FP015",
    calculate: getStatus,
    input: {
      hasPendingDeductions: true,
    },
    expected: "Review Required",
  },
  {
    id: "FP016",
    calculate: getWarningCount,
    input: {
      payments: unresolvedAnnualLeave,
      hasUnresolvedEntitlements: true,
      hasPendingDeductions: true,
    },
    expected: 3,
  },
  {
    id: "FP017",
    calculate: getStatus,
    input: {
      payments: {
        outstandingSalary: null,
        proratedSalary: null,
        paymentInLieuOfNotice: null,
        annualLeavePayment: null,
        otherPayments: null,
      },
    },
    expected: "Review Required",
  },
  {
    id: "FP018",
    input: {
      payments: {
        ...defaultPayments,
        outstandingSalary: -1000,
      },
    },
    expectedError: RangeError,
  },
  {
    id: "FP019",
    input: {
      payments: {
        ...defaultPayments,
        outstandingSalary: "1000",
      },
    },
    expectedError: TypeError,
  },
  {
    id: "FP020",
    input: {
      payments: {
        ...defaultPayments,
        annualLeavePayment: undefined,
      },
    },
    expectedError: TypeError,
  },
  {
    id: "FP021",
    input: {
      payments: null,
    },
    expectedError: TypeError,
  },
  {
    id: "FP022",
    input: {
      hasUnresolvedEntitlements: undefined,
    },
    expectedError: TypeError,
  },
  {
    id: "FP023",
    input: {
      payments: {
        ...defaultPayments,
        outstandingSalary: 100000000000000,
      },
    },
    expectedError: RangeError,
  },
  {
    id: "FP024",
    input: {
      payments: {
        ...zeroPayments,
        outstandingSalary: 50000000000000,
        proratedSalary: 50000000000000,
      },
    },
    expectedError: RangeError,
  },
].map((testCase) => ({
  calculate: getTotal,
  ...testCase,
}));

runTests(testCases);
