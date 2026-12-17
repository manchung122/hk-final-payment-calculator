import { spawn, spawnSync } from "node:child_process";

const isWindows = process.platform === "win32";

export function readTimeout(name, defaultMs) {
  const raw = process.env[name];
  if (raw === undefined) return defaultMs;

  const value = Number(raw);
  if (!/^\d+$/.test(raw) || value < 1 || value > 2_147_483_647) {
    throw new Error(`${name} must be a positive integer in milliseconds (up to 2147483647).`);
  }
  return value;
}

function terminateProcess(child) {
  if (!child.pid) return;

  if (isWindows) {
    const result = spawnSync("taskkill", ["/PID", String(child.pid), "/T", "/F"], {
      stdio: "ignore",
      timeout: 5000,
    });
    if (result.status !== 0) child.kill("SIGKILL");
    return;
  }

  try {
    process.kill(-child.pid, "SIGKILL");
  } catch (error) {
    if (error.code !== "ESRCH") throw error;
  }
}

export function runProcess(command, args, { timeoutMs, signal, ipc = false }) {
  signal.throwIfAborted();

  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      detached: !isWindows,
      windowsHide: true,
      stdio: ipc ? ["ignore", "pipe", "pipe", "ipc"] : ["ignore", "pipe", "pipe"],
    });
    let stdout = "";
    let stderr = "";
    let stopReason = null;
    let spawnError = null;
    const messages = [];

    function stop(reason) {
      if (stopReason) return;
      stopReason = reason;
      terminateProcess(child);
      child.stdout.destroy();
      child.stderr.destroy();
    }

    const timer = setTimeout(
      () => stop(new Error(`Timed out after ${timeoutMs} ms.`)),
      timeoutMs,
    );
    const abort = () => stop(signal.reason);
    signal.addEventListener("abort", abort, { once: true });

    child.stdout.setEncoding("utf8").on("data", chunk => { stdout += chunk; });
    child.stderr.setEncoding("utf8").on("data", chunk => { stderr += chunk; });
    child.on("message", message => messages.push(message));
    child.on("error", error => { spawnError = error; });
    child.on("close", (code, childSignal) => {
      clearTimeout(timer);
      signal.removeEventListener("abort", abort);
      const error = stopReason ?? spawnError;
      if (error) {
        reject(error);
      } else if (code !== 0) {
        const status = childSignal ? `signal ${childSignal}` : `exit ${code}`;
        reject(new Error(`Test process failed (${status}).\n${stderr.trim().slice(0, 1500)}`.trim()));
      } else {
        resolve({ stdout, messages });
      }
    });
  });
}

function hasFields(value, fields) {
  return value !== null && typeof value === "object" &&
    Object.keys(value).length === fields.length &&
    fields.every(field => Object.hasOwn(value, field));
}

export function verifyReport(envelope, expectedIds) {
  const errors = [];
  if (!hasFields(envelope, ["report", "runtimeErrors"]) ||
      !Array.isArray(envelope.runtimeErrors) ||
      !envelope.runtimeErrors.every(error => typeof error === "string")) {
    return { passed: 0, errors: ["Missing or invalid runner error log."] };
  }
  errors.push(...envelope.runtimeErrors);

  const { report } = envelope;
  if (!hasFields(report, ["version", "completed", "results", "errors"]) ||
      report.version !== 1 ||
      !Array.isArray(report.results) ||
      !Array.isArray(report.errors) ||
      !report.errors.every(error => typeof error === "string")) {
    return { passed: 0, errors: [...errors, "Missing or invalid structured test result."] };
  }
  errors.push(...report.errors);
  if (report.completed !== true) errors.push("Test suite did not complete.");

  // Counts come from the verified records and the manifest.
  const expected = new Set(expectedIds);
  const actual = new Map();
  if (report.results.length !== expectedIds.length) {
    errors.push(`Expected ${expectedIds.length} results, received ${report.results.length}.`);
  }

  for (const result of report.results) {
    if (!hasFields(result, ["id", "passed"]) ||
        typeof result.id !== "string" || typeof result.passed !== "boolean") {
      errors.push("Invalid test result record.");
      continue;
    }
    if (!expected.has(result.id)) errors.push(`Unexpected test ID: ${result.id}.`);
    if (actual.has(result.id)) errors.push(`Duplicate test ID: ${result.id}.`);
    if (!result.passed) errors.push(`Failed test: ${result.id}.`);
    actual.set(result.id, result.passed);
  }

  const missing = expectedIds.filter(id => !actual.has(id));
  if (missing.length) errors.push(`Missing test IDs: ${missing.join(", ")}.`);
  const passed = expectedIds.filter(id => actual.get(id) === true).length;

  return { passed, errors };
}

export async function runSuites(suites, name, execute, signal) {
  let passedTests = 0;
  let failedSuites = 0;
  const expectedTests = suites.reduce((total, suite) => total + suite.expectedIds.length, 0);

  for (const suite of suites) {
    const { file, expectedIds } = suite;
    signal.throwIfAborted();

    try {
      const outcome = verifyReport(await execute(file, suite), expectedIds);
      const succeeded = outcome.errors.length === 0;
      console.log(`${file}: ${outcome.passed}/${expectedIds.length} (${succeeded ? "PASS" : "FAIL"})`);
      if (succeeded) {
        passedTests += outcome.passed;
      } else {
        failedSuites += 1;
        for (const error of outcome.errors) console.error(`  ${error}`);
      }
    } catch (error) {
      signal.throwIfAborted();
      failedSuites += 1;
      console.error(`${file}: ERROR (${error.message})`);
    }
  }

  console.log(`\n${name} SUMMARY: ${passedTests}/${expectedTests} passed across ${suites.length} suites (${failedSuites} failed)`);
  if (failedSuites || expectedTests === 0) process.exitCode = 1;
}

export async function runWithSignals(main) {
  const controller = new AbortController();
  const interrupt = () => controller.abort(new Error("Test runner interrupted."));
  process.on("SIGINT", interrupt);
  process.on("SIGTERM", interrupt);

  try {
    await main(controller.signal);
    controller.signal.throwIfAborted();
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  } finally {
    process.off("SIGINT", interrupt);
    process.off("SIGTERM", interrupt);
  }
}
