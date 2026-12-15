export function createTestSession(outputElement = globalThis.document?.getElementById("test-results")) {
  const results = [];
  const labels = [];
  let finished = false;

  function test(label, condition) {
    if (finished) {
      throw new Error("Cannot record a test after completion.");
    }
    const [id] = label.split(" - ", 1);
    results.push({ id, passed: Boolean(condition) });
    labels.push(label);
  }

  function finish(...errors) {
    if (finished) {
      throw new Error("Test session completed more than once.");
    }
    finished = true;

    const messages = errors.map(String);
    const report = { version: 1, completed: messages.length === 0, results, errors: messages };

    if (outputElement) {
      const lines = results.map(({ passed }, index) =>
        `${labels[index]}: ${passed ? "PASS" : "FAIL"}`,
      );
      const passedCount = results.filter(result => result.passed).length;
      lines.push(...messages, `\nTotal: ${passedCount}/${results.length} passed`);
      outputElement.textContent = lines.join("\n");
    }

    globalThis.reportFinalPayTests?.(report);
  }

  return { test, finish };
}

async function runTest(testCase) {
  try {
    const actual = await testCase.calculate(testCase.input);
    return !testCase.expectedError && actual === testCase.expected;
  } catch (error) {
    return Boolean(testCase.expectedError) && error instanceof testCase.expectedError;
  }
}

export async function runTests(testCases) {
  const session = createTestSession();
  for (const testCase of testCases) {
    session.test(testCase.id, await runTest(testCase));
  }
  session.finish();
}
