import {
  calculateOutstandingSalary,
  calculateProratedSalary,
} from "../modules/salary.js";

const defaultSalaryInput = {
  monthlyBasicSalary: 20000,
  isFullMonth: false,
  prorationDivisor: 30,
  payableDays: 15,
  salaryAlreadyPaid: 0,
};

const outstandingSalaryTests = [
  { id: "SAL001", input: 1500, expected: 1500 },
  { id: "SAL002", input: 1234.56, expected: 1234.56 },
  { id: "SAL003", input: 0, expected: 0 },
  { id: "SAL004", input: -500, expectedError: RangeError },
  { id: "SAL005", input: "1500", expectedError: TypeError },
  { id: "SAL006", input: NaN, expectedError: TypeError },
  { id: "SAL007", input: Infinity, expectedError: TypeError },
  { id: "SAL008", input: undefined, expectedError: TypeError },
];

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
    input: { prorationDivisor: 22, payableDays: 11 },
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
];

const NUMERIC_TOLERANCE = 0.00000001;

function areNumbersEqual(actual, expected) {
  return (
    Number.isFinite(actual) && Math.abs(actual - expected) < NUMERIC_TOLERANCE
  );
}

function runTest(calculate, testCase) {
  try {
    const actual = calculate(testCase.input);

    return {
      id: testCase.id,
      passed:
        !testCase.expectedError && areNumbersEqual(actual, testCase.expected),
      actual,
      expected: testCase.expectedError?.name ?? testCase.expected,
    };
  } catch (error) {
    return {
      id: testCase.id,
      passed:
        Boolean(testCase.expectedError) &&
        error instanceof testCase.expectedError,
      actual: error.name,
      expected: testCase.expectedError?.name ?? testCase.expected,
    };
  }
}

function runSalaryProration(input) {
  return calculateProratedSalary({
    ...defaultSalaryInput,
    ...input,
  });
}

const results = [
  ...outstandingSalaryTests.map((testCase) =>
    runTest(calculateOutstandingSalary, testCase),
  ),
  ...salaryProrationTests.map((testCase) =>
    runTest(runSalaryProration, testCase),
  ),
];

const passedCount = results.filter((result) => result.passed).length;

const output = results.map(
  (result) => `${result.id}: ${result.passed ? "PASS" : "FAIL"}`,
);

output.push(`\nTotal: ${passedCount}/${results.length} passed`);

document.getElementById("test-results").textContent = output.join("\n");

console.table(results);
