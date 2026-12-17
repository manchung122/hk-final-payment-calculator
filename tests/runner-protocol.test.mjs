import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { runProcess, verifyReport } from "./runner-utils.mjs";

const expectedIds = ["CASE01", "CASE02"];
const repoRoot = fileURLToPath(new URL("../", import.meta.url));

function goodEnvelope() {
  return {
    report: {
      version: 1,
      completed: true,
      results: expectedIds.map(id => ({ id, passed: true })),
      errors: [],
    },
    runtimeErrors: [],
  };
}

test("accepts a completed report containing each expected ID once", () => {
  const envelope = goodEnvelope();
  envelope.report.results.reverse();
  assert.deepEqual(verifyReport(envelope, expectedIds), { passed: 2, errors: [] });
});

test("rejects a missing result and legacy text", () => {
  for (const report of [null, "CASE01: PASS\nTotal: 1/1 passed"]) {
    const outcome = verifyReport({ report, runtimeErrors: [] }, expectedIds);
    assert.match(outcome.errors.join("\n"), /Missing or invalid structured test result/);
  }
});

test("rejects a report that has every ID but has not completed", () => {
  const envelope = goodEnvelope();
  envelope.report.completed = false;
  assert.match(verifyReport(envelope, expectedIds).errors.join("\n"), /did not complete/);
});

test("rejects missing IDs even when all recorded assertions passed", () => {
  const envelope = goodEnvelope();
  envelope.report.results.pop();
  const { errors } = verifyReport(envelope, expectedIds);
  assert.match(errors.join("\n"), /Expected 2 results, received 1/);
  assert.match(errors.join("\n"), /Missing test IDs: CASE02/);
});

test("rejects duplicates and substitutions even with the expected number of records", () => {
  for (const [id, diagnostic] of [
    ["CASE01", /Duplicate test ID: CASE01/],
    ["UNKNOWN", /Unexpected test ID: UNKNOWN/],
  ]) {
    const envelope = goodEnvelope();
    envelope.report.results[1].id = id;
    const { errors } = verifyReport(envelope, expectedIds);
    assert.match(errors.join("\n"), diagnostic);
    assert.match(errors.join("\n"), /Missing test IDs: CASE02/);
  }
});

test("rejects failed assertions and refuses conflicting summary fields", () => {
  const envelope = goodEnvelope();
  envelope.report.results[1].passed = false;
  assert.match(verifyReport(envelope, expectedIds).errors.join("\n"), /Failed test: CASE02/);

  envelope.report.passed = 2;
  assert.match(verifyReport(envelope, expectedIds).errors.join("\n"), /invalid structured test result/);
});

test("rejects invalid pass flags and preserves an error after completion", () => {
  const envelope = goodEnvelope();
  envelope.report.results[0].passed = "true";
  envelope.runtimeErrors.push("Unhandled rejection: Synthetic failure");
  const { errors } = verifyReport(envelope, expectedIds);
  assert.match(errors.join("\n"), /Invalid test result record/);
  assert.match(errors.join("\n"), /Unhandled rejection: Synthetic failure/);
});

test("isolated common.unsure mutation reports actionable production key diagnostics", () => {
  const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), "finalpay-mutation-"));
  try {
    fs.cpSync(repoRoot, tempRoot, {
      recursive: true,
      filter: (source) => {
        const relative = path.relative(repoRoot, source);
        return (
          relative !== ".git" &&
          !relative.startsWith(`.git${path.sep}`) &&
          relative !== "node_modules" &&
          !relative.startsWith(`node_modules${path.sep}`)
        );
      },
    });

    const formatterPath = path.join(tempRoot, "application", "summary-formatter.js");
    const original = fs.readFileSync(formatterPath, "utf8");
    const mutated = original.replace(
      '  unsure: "common.choice.unsure",',
      '  unsure: "common.unsure",',
    );
    assert.notEqual(mutated, original, "Expected the mutation fixture to restore common.unsure.");
    fs.writeFileSync(formatterPath, mutated);

    const result = spawnSync(process.execPath, ["tests/run-node-tests.mjs"], {
      cwd: tempRoot,
      encoding: "utf8",
      timeout: 60_000,
    });
    assert.equal(result.error, undefined);
    assert.notEqual(result.status, 0);
    const output = `${result.stdout}\n${result.stderr}`;
    assert.match(output, /tests\/i18n-key-integrity\.test\.js: 8\/9 \(FAIL\)/);
    assert.match(
      output,
      /application\/summary-formatter\.js:\d+:\d+ translation key "common\.unsure" is missing from en-HK dictionary\./,
    );
    assert.match(
      output,
      /application\/summary-formatter\.js:\d+:\d+ translation key "common\.unsure" is missing from zh-Hant-HK dictionary\./,
    );
    assert.match(output, /Failed test: KI88-01\./);
  } finally {
    fs.rmSync(tempRoot, { recursive: true, force: true, maxRetries: 3 });
  }
});

test("the parent stops a child that outlives the deadline", async () => {
  const { signal } = new AbortController();
  await Promise.all([false, true].map(ipc =>
    assert.rejects(
      runProcess(process.execPath, ["-e", "setInterval(() => {}, 60000)"], {
        timeoutMs: 250,
        signal,
        ipc,
      }),
      /Timed out after 250 ms/,
    ),
  ));
});
