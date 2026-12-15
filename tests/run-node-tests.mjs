import { fileURLToPath } from "node:url";
import { readTimeout, runProcess, runSuites, runWithSignals } from "./runner-utils.mjs";
import { nodeSuites } from "./test-manifest.mjs";

const loader = new URL("./node-esm-loader.mjs", import.meta.url);
const worker = fileURLToPath(new URL("./node-test-worker.mjs", import.meta.url));

await runWithSignals(async (signal) => {
  const timeoutMs = readTimeout("FINALPAY_TEST_TIMEOUT_MS", 30_000);

  await runSuites(nodeSuites, "NODE", async (file) => {
    const suite = new URL(`../${file}`, import.meta.url);
    const { messages } = await runProcess(process.execPath, [
      "--no-warnings",
      "--unhandled-rejections=strict",
      "--experimental-loader",
      loader.href,
      worker,
      suite.href,
    ], { timeoutMs, signal, ipc: true });

    if (messages.length !== 1) {
      throw new Error(`Expected one structured result, received ${messages.length}.`);
    }
    return messages[0];
  }, signal);
});
