function runTest(testCase) {
  const expected = testCase.expectedError?.name ?? testCase.expected;

  try {
    const actual = testCase.calculate(testCase.input);

    return {
      id: testCase.id,
      passed: !testCase.expectedError && actual === testCase.expected,
      actual,
      expected,
    };
  } catch (error) {
    return {
      id: testCase.id,
      passed:
        Boolean(testCase.expectedError) &&
        error instanceof testCase.expectedError,
      actual: error.name,
      expected,
    };
  }
}

function findDuplicateTestIds(testCases) {
  const seen = new Set();
  const duplicates = new Set();

  for (const testCase of testCases) {
    if (seen.has(testCase.id)) {
      duplicates.add(testCase.id);
    }

    seen.add(testCase.id);
  }

  return [...duplicates];
}

export function runTests(testCases) {
  const outputElement = document.getElementById("test-results");

  const duplicateIds = findDuplicateTestIds(testCases);

  if (duplicateIds.length > 0) {
    const message = `Duplicate Test IDs: ${duplicateIds.join(", ")}`;

    outputElement.textContent = message;
    console.error(message);
    return;
  }

  const results = testCases.map(runTest);

  const passedCount = results.filter((result) => result.passed).length;

  const output = results.map(
    (result) => `${result.id}: ${result.passed ? "PASS" : "FAIL"}`,
  );

  output.push(`\nTotal: ${passedCount}/${results.length} passed`);

  outputElement.textContent = output.join("\n");

  console.table(results);
}
