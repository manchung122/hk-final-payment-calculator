import { calculatePaymentInLieuOfNotice } from "../modules/notice.js";

import { runTests } from "./test-utils.js";

const defaultNoticeInput = {
  noticePeriodUnit: "months",
  outstandingNoticePeriod: 1,
  averageWages: 21000,
};

function runNoticeCalculation(input) {
  return calculatePaymentInLieuOfNotice({
    ...defaultNoticeInput,
    ...input,
  });
}

const testCases = [
  {
    id: "PIL001",
    input: {},
    expected: 21000,
  },
  {
    id: "PIL002",
    input: { outstandingNoticePeriod: 2 },
    expected: 42000,
  },
  {
    id: "PIL003",
    input: {
      noticePeriodUnit: "days",
      outstandingNoticePeriod: 7,
      averageWages: 690,
    },
    expected: 4830,
  },
  {
    id: "PIL004",
    input: {
      noticePeriodUnit: "weeks",
      outstandingNoticePeriod: 5,
      averageWages: 690,
    },
    expected: 3450,
  },
  {
    id: "PIL005",
    input: {
      noticePeriodUnit: "days",
      outstandingNoticePeriod: 7,
      averageWages: 690.25,
    },
    expected: 4831.75,
  },
  {
    id: "PIL006",
    input: {
      noticePeriodUnit: "days",
      outstandingNoticePeriod: 0,
      averageWages: 690,
    },
    expected: 0,
  },
  {
    id: "PIL007",
    input: { outstandingNoticePeriod: 0 },
    expectedError: RangeError,
  },
  {
    id: "PIL008",
    input: { outstandingNoticePeriod: 0.5 },
    expectedError: RangeError,
  },
  {
    id: "PIL009",
    input: {
      noticePeriodUnit: "days",
      outstandingNoticePeriod: 1.5,
    },
    expectedError: RangeError,
  },
  {
    id: "PIL010",
    input: { noticePeriodUnit: "years" },
    expectedError: RangeError,
  },
  {
    id: "PIL011",
    input: { averageWages: -21000 },
    expectedError: RangeError,
  },
  {
    id: "PIL012",
    input: { outstandingNoticePeriod: -1 },
    expectedError: RangeError,
  },
  {
    id: "PIL013",
    input: { averageWages: "21000" },
    expectedError: TypeError,
  },
  {
    id: "PIL014",
    input: { averageWages: undefined },
    expectedError: TypeError,
  },
  {
    id: "PIL015",
    input: { averageWages: Infinity },
    expectedError: TypeError,
  },
  {
    id: "PIL016",
    input: {
      averageWages: Number.MAX_VALUE,
      outstandingNoticePeriod: 2,
    },
    expectedError: RangeError,
  },
  {
    id: "PIL017",
    input: {
      noticePeriodUnit: "days",
      outstandingNoticePeriod: 7,
      averageWages: 690.125,
    },
    expected: 4830.88,
  },
  {
    id: "PIL018",
    input: {
      averageWages: 100000000000000,
    },
    expectedError: RangeError,
  },
  {
    id: "PIL019",
    input: {
      noticePeriodUnit: "days",
      outstandingNoticePeriod: 25,
      averageWages: 690.001,
    },
    expected: 17250.03,
  },
].map((testCase) => ({
  ...testCase,
  calculate: runNoticeCalculation,
}));

runTests(testCases);
