import {
  calculateOutstandingSalary,
  calculateProratedSalary,
  SalaryOverpaymentError,
} from "../modules/salary.js";

import { runTests } from "./test-utils.js";

const defaultSalaryInput = {
  monthlyBasicSalary: 20000,
  isFullMonth: false,
  prorationDivisor: 30,
  payableDays: 15,
  salaryAlreadyPaid: 0,
};

function runSalaryProration(input) {
  return calculateProratedSalary({
    ...defaultSalaryInput,
    ...input,
  });
}

const outstandingSalaryTests = [
  { id: "SAL001", input: 1500, expected: 1500 },
  { id: "SAL002", input: 1234.56, expected: 1234.56 },
  { id: "SAL003", input: 0, expected: 0 },
  { id: "SAL004", input: -500, expectedError: RangeError },
  { id: "SAL005", input: "1500", expectedError: TypeError },
  { id: "SAL006", input: NaN, expectedError: TypeError },
  { id: "SAL007", input: Infinity, expectedError: TypeError },
  { id: "SAL008", input: undefined, expectedError: TypeError },
  { id: "SAL030", input: 10.075, expected: 10.08 },
  {
    id: "SAL031",
    input: 100000000000000,
    expectedError: RangeError,
  },
].map((testCase) => ({
  ...testCase,
  calculate: calculateOutstandingSalary,
}));

const salaryProrationTests = [
  {
    id: "SAL009",
    input: { isFullMonth: true },
    expected: 20000,
  },
  {
    id: "SAL010",
    input: {},
    expected: 10000,
  },
  {
    id: "SAL011",
    input: { salaryAlreadyPaid: 2000 },
    expected: 8000,
  },
  {
    id: "SAL012",
    input: { prorationDivisor: 31 },
    expected: 9677.42,
  },
  {
    id: "SAL013",
    input: {
      prorationDivisor: 22,
      payableDays: 11,
    },
    expected: 10000,
  },
  {
    id: "SAL014",
    input: { payableDays: 0 },
    expected: 0,
  },
  {
    id: "SAL015",
    input: { salaryAlreadyPaid: 10000 },
    expected: 0,
  },
  {
    id: "SAL016",
    input: { prorationDivisor: 0 },
    expectedError: RangeError,
  },
  {
    id: "SAL017",
    input: { payableDays: 31 },
    expectedError: RangeError,
  },
  {
    id: "SAL018",
    input: { monthlyBasicSalary: -20000 },
    expectedError: RangeError,
  },
  {
    id: "SAL019",
    input: { salaryAlreadyPaid: 11000 },
    expectedError: RangeError,
  },
  {
    id: "SAL020",
    input: { monthlyBasicSalary: "20000" },
    expectedError: TypeError,
  },
  {
    id: "SAL021",
    input: { isFullMonth: undefined },
    expectedError: TypeError,
  },
  {
    id: "SAL022",
    input: { payableDays: -1 },
    expectedError: RangeError,
  },
  {
    id: "SAL023",
    input: { salaryAlreadyPaid: -1000 },
    expectedError: RangeError,
  },
  {
    id: "SAL024",
    input: { prorationDivisor: undefined },
    expectedError: TypeError,
  },
  {
    id: "SAL025",
    input: {
      prorationDivisor: 31,
      salaryAlreadyPaid: 9677.42,
    },
    expected: 0,
  },
  {
    id: "SAL026",
    input: {
      prorationDivisor: 31,
      salaryAlreadyPaid: 9677.43,
    },
    expectedError: RangeError,
  },
  {
    id: "SAL027",
    input: {
      monthlyBasicSalary: 20.15,
      prorationDivisor: 2,
      payableDays: 1,
    },
    expected: 10.08,
  },
  {
    id: "SAL028",
    input: {
      prorationDivisor: 31,
      salaryAlreadyPaid: 9677.41,
    },
    expected: 0.01,
  },
  {
    id: "SAL029",
    input: {
      monthlyBasicSalary: 10000.05,
      prorationDivisor: 30,
      payableDays: 5,
    },
    expected: 1666.68,
  },
  {
    id: "SAL032",
    input: { monthlyBasicSalary: 20.15, payableDays: 1, prorationDivisor: 2, salaryAlreadyPaid: 10.07 },
    expected: 0.01,
  },
  {
    id: "SAL033",
    input: { monthlyBasicSalary: 20.15, payableDays: 1, prorationDivisor: 2, salaryAlreadyPaid: 10.08 },
    expected: 0,
  },
  {
    id: "SAL034",
    input: { monthlyBasicSalary: 20.15, payableDays: 1, prorationDivisor: 2, salaryAlreadyPaid: 10.09 },
    expectedError: SalaryOverpaymentError,
  },
].map((testCase) => ({
  ...testCase,
  calculate: runSalaryProration,
}));

runTests([...outstandingSalaryTests, ...salaryProrationTests]);
