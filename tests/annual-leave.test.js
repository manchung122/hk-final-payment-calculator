import { calculateAnnualLeavePayment } from "../modules/annual-leave.js";

import { runTests } from "./test-utils.js";

const defaultAnnualLeaveInput = {
  accruedStatutoryDays: 3,
  proRataStatutoryDays: 2,
  statutoryDailyRate: 700,
  contractualLeaveDays: 1,
  contractualDailyRate: 600,
};

function runAnnualLeaveCalculation(input) {
  return calculateAnnualLeavePayment({
    ...defaultAnnualLeaveInput,
    ...input,
  });
}

function calculateStatutoryPayment(input) {
  return runAnnualLeaveCalculation(input).statutoryLeavePayment;
}

function calculateContractualPayment(input) {
  return runAnnualLeaveCalculation(input).contractualLeavePayment;
}

function calculateTotalPayment(input) {
  return runAnnualLeaveCalculation(input).totalAnnualLeavePayment;
}

const testCases = [
  {
    id: "AL001",
    calculate: calculateStatutoryPayment,
    input: {},
    expected: 3500,
  },
  {
    id: "AL002",
    calculate: calculateContractualPayment,
    input: {},
    expected: 600,
  },
  {
    id: "AL003",
    input: {},
    expected: 4100,
  },
  {
    id: "AL004",
    input: {
      proRataStatutoryDays: 0,
      contractualLeaveDays: 0,
    },
    expected: 2100,
  },
  {
    id: "AL005",
    input: {
      accruedStatutoryDays: 0,
      contractualLeaveDays: 0,
    },
    expected: 1400,
  },
  {
    id: "AL006",
    input: {
      accruedStatutoryDays: 0,
      proRataStatutoryDays: 0,
    },
    expected: 600,
  },
  {
    id: "AL007",
    input: {
      accruedStatutoryDays: 0,
      proRataStatutoryDays: 0,
      statutoryDailyRate: 0,
      contractualLeaveDays: 0,
      contractualDailyRate: 0,
    },
    expected: 0,
  },
  {
    id: "AL008",
    input: {
      accruedStatutoryDays: 2.5,
      proRataStatutoryDays: 0.25,
      contractualLeaveDays: 0,
    },
    expected: 1925,
  },
  {
    id: "AL009",
    input: {
      accruedStatutoryDays: 2,
      proRataStatutoryDays: 0,
      statutoryDailyRate: 690.125,
      contractualLeaveDays: 0,
    },
    expected: 1380.25,
  },
  {
    id: "AL010",
    input: {
      accruedStatutoryDays: 0.1,
      proRataStatutoryDays: 0.7,
      statutoryDailyRate: 100.00625,
      contractualLeaveDays: 0,
    },
    expected: 80.01,
  },
  {
    id: "AL011",
    input: {
      accruedStatutoryDays: 1,
      proRataStatutoryDays: 0,
      statutoryDailyRate: 0.005,
      contractualLeaveDays: 1,
      contractualDailyRate: 0.005,
    },
    expected: 0.02,
  },
  {
    id: "AL012",
    input: { accruedStatutoryDays: -1 },
    expectedError: RangeError,
  },
  {
    id: "AL013",
    input: { proRataStatutoryDays: -1 },
    expectedError: RangeError,
  },
  {
    id: "AL014",
    input: { contractualLeaveDays: -1 },
    expectedError: RangeError,
  },
  {
    id: "AL015",
    input: { statutoryDailyRate: -700 },
    expectedError: RangeError,
  },
  {
    id: "AL016",
    input: { statutoryDailyRate: "700" },
    expectedError: TypeError,
  },
  {
    id: "AL017",
    input: { statutoryDailyRate: undefined },
    expectedError: TypeError,
  },
  {
    id: "AL018",
    input: { statutoryDailyRate: 0 },
    expectedError: RangeError,
  },
  {
    id: "AL019",
    input: { contractualDailyRate: 0 },
    expectedError: RangeError,
  },
  {
    id: "AL020",
    input: {
      statutoryDailyRate: 100000000000000,
    },
    expectedError: RangeError,
  },
  {
    id: "AL021",
    input: {
      accruedStatutoryDays: 0,
      proRataStatutoryDays: 0,
      statutoryDailyRate: null,
      contractualLeaveDays: 0,
      contractualDailyRate: null,
    },
    expected: 0,
  },
  {
    id: "AL022",
    input: { contractualLeaveDays: 0, contractualDailyRate: null },
    expected: 3500,
  },
  {
    id: "AL023",
    input: { accruedStatutoryDays: null, proRataStatutoryDays: 0, statutoryDailyRate: null },
    expectedError: TypeError,
  },
  {
    id: "AL024",
    input: { contractualDailyRate: null },
    expectedError: TypeError,
  },
].map((testCase) => ({
  calculate: calculateTotalPayment,
  ...testCase,
}));

runTests(testCases);
