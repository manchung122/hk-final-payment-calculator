import { toRoundedCents, fromCents, roundMoney } from "../modules/money.js";

import { runTests } from "./test-utils.js";

const testCases = [
  {
    id: "MON001",
    calculate: toRoundedCents,
    input: 0,
    expected: 0,
  },
  {
    id: "MON002",
    calculate: toRoundedCents,
    input: 4830.875,
    expected: 483088,
  },
  {
    id: "MON003",
    calculate: toRoundedCents,
    input: 1.005,
    expected: 101,
  },
  {
    id: "MON004",
    calculate: toRoundedCents,
    input: 10.075,
    expected: 1008,
  },
  {
    id: "MON005",
    calculate: toRoundedCents,
    input: 1.0049,
    expected: 100,
  },
  {
    id: "MON006",
    calculate: toRoundedCents,
    input: 0.005,
    expected: 1,
  },
  {
    id: "MON007",
    calculate: toRoundedCents,
    input: 0.0000001,
    expected: 0,
  },
  {
    id: "MON008",
    calculate: toRoundedCents,
    input: -100,
    expectedError: RangeError,
  },
  {
    id: "MON009",
    calculate: toRoundedCents,
    input: "100",
    expectedError: TypeError,
  },
  {
    id: "MON010",
    calculate: toRoundedCents,
    input: NaN,
    expectedError: TypeError,
  },
  {
    id: "MON011",
    calculate: toRoundedCents,
    input: Infinity,
    expectedError: TypeError,
  },
  {
    id: "MON012",
    calculate: toRoundedCents,
    input: 100000000000000,
    expectedError: RangeError,
  },
  {
    id: "MON013",
    calculate: fromCents,
    input: 483088,
    expected: 4830.88,
  },
  {
    id: "MON014",
    calculate: fromCents,
    input: 0,
    expected: 0,
  },
  {
    id: "MON015",
    calculate: fromCents,
    input: -1,
    expectedError: RangeError,
  },
  {
    id: "MON016",
    calculate: fromCents,
    input: 1.5,
    expectedError: RangeError,
  },
  {
    id: "MON017",
    calculate: fromCents,
    input: Number.MAX_SAFE_INTEGER + 1,
    expectedError: RangeError,
  },
  {
    id: "MON018",
    calculate: fromCents,
    input: Number.MAX_SAFE_INTEGER,
    expectedError: RangeError,
  },
  {
    id: "MON019",
    calculate: roundMoney,
    input: 9677.41935,
    expected: 9677.42,
  },
  {
    id: "MON020",
    calculate: roundMoney,
    input: 1.005,
    expected: 1.01,
  },
];

runTests(testCases);
