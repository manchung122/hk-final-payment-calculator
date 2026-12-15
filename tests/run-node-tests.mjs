import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const thisFile = fileURLToPath(import.meta.url);
const testsDir = path.dirname(thisFile);
const repoRoot = path.resolve(testsDir, "..");

// Re-invoke once with the local ESM loader so `node tests/run-node-tests.mjs`
// works directly on Node.js 18+ with zero flags or external packages.
if (process.env.FINALPAY_NODE_LOADER_ACTIVE !== "1") {
  const loaderUrl = pathToFileURL(path.join(testsDir, "node-esm-loader.mjs")).href;
  const child = spawnSync(
    process.execPath,
    ["--no-warnings", "--experimental-loader", loaderUrl, thisFile],
    {
      stdio: "inherit",
      env: { ...process.env, FINALPAY_NODE_LOADER_ACTIVE: "1" },
    },
  );
  process.exit(child.status ?? 1);
}

const SUITES = [
  "tests/money.test.js",
  "tests/salary.test.js",
  "tests/notice.test.js",
  "tests/annual-leave.test.js",
  "tests/other-payments.test.js",
  "tests/final-payment.test.js",
  "tests/input-validation.test.js",
  "tests/notice-leave-validation.test.js",
  "tests/other-review-validation.test.js",
  "tests/verification-dependencies.test.js",
  "tests/result-builder.test.js",
  "tests/summary-formatter.test.js",
];

let lastOutput = "";
globalThis.document = {
  getElementById(id) {
    if (id === "test-results") {
      return {
        set textContent(value) {
          lastOutput = String(value);
        },
        get textContent() {
          return lastOutput;
        },
      };
    }
    return null;
  },
};

const originalTable = console.table;
console.table = () => {};

let totalPassed = 0;
let totalCases = 0;
let failedSuites = 0;

for (const suite of SUITES) {
  lastOutput = "";
  const suiteUrl = pathToFileURL(path.join(repoRoot, suite)).href;

  try {
    await import(suiteUrl);
  } catch (error) {
    console.error(`${suite}: ERROR (${error.message})`);
    failedSuites += 1;
    continue;
  }

  const match = lastOutput.match(/Total:\s*(\d+)\/(\d+)\s*passed/);
  const hasDuplicates = lastOutput.includes("Duplicate Test IDs");
  if (!match || hasDuplicates) {
    console.error(`${suite}: FAIL`);
    console.error(lastOutput);
    failedSuites += 1;
    continue;
  }

  const passed = Number(match[1]);
  const total = Number(match[2]);
  totalPassed += passed;
  totalCases += total;

  const suitePassed = total > 0 && passed === total;
  console.log(`${suite}: ${passed}/${total} (${suitePassed ? "PASS" : "FAIL"})`);

  if (!suitePassed) {
    failedSuites += 1;
    const failures = lastOutput
      .split("\n")
      .filter((line) => line.includes(": FAIL"));
    for (const line of failures) {
      console.error(`  ${line}`);
    }
  }
}

console.table = originalTable;
console.log(
  `\nNODE SUMMARY: ${totalPassed}/${totalCases} passed across ${SUITES.length} suites`,
);

if (failedSuites > 0 || totalCases === 0 || totalPassed !== totalCases) {
  process.exit(1);
}
