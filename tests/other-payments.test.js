import { calculateOtherPayments } from "../modules/other-payments.js";

import { runTests } from "./test-utils.js";

function calculateTotal(input) {
  return calculateOtherPayments(input).totalOtherPayments;
}

function getFirstPaymentName(input) {
  return calculateOtherPayments(input).paymentItems[0].name;
}

function getPaymentCount(input) {
  return calculateOtherPayments(input).paymentItems.length;
}

function getFirstPaymentAmount(input) {
  return calculateOtherPayments(input).paymentItems[0].amount;
}

const testCases = [
  {
    id: "OP001",
    input: [{ name: "Commission", amount: 2000 }],
    expected: 2000,
  },
  {
    id: "OP002",
    input: [
      { name: "Commission", amount: 2000 },
      { name: "Overtime", amount: 500 },
      { name: "Bonus", amount: 1000 },
    ],
    expected: 3500,
  },
  {
    id: "OP003",
    input: [],
    expected: 0,
  },
  {
    id: "OP004",
    input: [{ name: "Bonus", amount: 0 }],
    expected: 0,
  },
  {
    id: "OP005",
    input: [
      { name: "Payment A", amount: 100.15 },
      { name: "Payment B", amount: 200.2 },
    ],
    expected: 300.35,
  },
  {
    id: "OP006",
    input: [{ name: "Payment A", amount: 10.075 }],
    expected: 10.08,
  },
  {
    id: "OP007",
    input: [
      { name: "Payment A", amount: 0.005 },
      { name: "Payment B", amount: 0.005 },
    ],
    expected: 0.02,
  },
  {
    id: "OP008",
    calculate: getFirstPaymentName,
    input: [{ name: "  Commission  ", amount: 2000 }],
    expected: "Commission",
  },
  {
    id: "OP009",
    calculate: getPaymentCount,
    input: [
      { name: "Commission", amount: 2000 },
      { name: "Bonus", amount: 1000 },
    ],
    expected: 2,
  },
  {
    id: "OP010",
    calculate: getFirstPaymentAmount,
    input: [{ name: "Payment A", amount: 1.005 }],
    expected: 1.01,
  },
  {
    id: "OP011",
    input: [{ name: "Deduction", amount: -500 }],
    expectedError: RangeError,
  },
  {
    id: "OP012",
    input: [{ name: "Bonus", amount: "1000" }],
    expectedError: TypeError,
  },
  {
    id: "OP013",
    input: [{ name: "Bonus" }],
    expectedError: TypeError,
  },
  {
    id: "OP014",
    input: [{ name: "   ", amount: 1000 }],
    expectedError: TypeError,
  },
  {
    id: "OP015",
    input: [{ amount: 1000 }],
    expectedError: TypeError,
  },
  {
    id: "OP016",
    input: {
      name: "Bonus",
      amount: 1000,
    },
    expectedError: TypeError,
  },
  {
    id: "OP017",
    input: [null],
    expectedError: TypeError,
  },
  {
    id: "OP018",
    input: [
      {
        name: "Payment A",
        amount: 100000000000000,
      },
    ],
    expectedError: RangeError,
  },
  {
    id: "OP019",
    input: [
      {
        name: "Payment A",
        amount: 50000000000000,
      },
      {
        name: "Payment B",
        amount: 50000000000000,
      },
    ],
    expectedError: RangeError,
  },
  {
    id: "OP020",
    input: new Array(1),
    expectedError: TypeError,
  },
].map((testCase) => ({
  calculate: calculateTotal,
  ...testCase,
}));

runTests(testCases);
