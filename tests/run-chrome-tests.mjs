import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const thisFile = fileURLToPath(import.meta.url);
const repoRoot = path.resolve(path.dirname(thisFile), "..");

const TEST_PAGES = [
  "tests/money.test.html",
  "tests/salary.test.html",
  "tests/notice.test.html",
  "tests/annual-leave.test.html",
  "tests/other-payments.test.html",
  "tests/final-payment.test.html",
  "tests/input-validation.test.html",
  "tests/notice-leave-validation.test.html",
  "tests/other-review-validation.test.html",
  "tests/verification-dependencies.test.html",
  "tests/result-builder.test.html",
  "tests/summary-formatter.test.html",
  "tests/input-reader.test.html",
  "tests/calculate-rendering.test.html",
  "tests/reset-invalidation.test.html",
  "tests/copy-summary.test.html",
  "tests/form-controls.debug.html",
];

const CONTENT_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
};

function findChromeBinary() {
  if (process.env.CHROME_PATH) {
    if (fs.existsSync(process.env.CHROME_PATH)) {
      return process.env.CHROME_PATH;
    }
    throw new Error(`CHROME_PATH does not exist: ${process.env.CHROME_PATH}`);
  }

  const candidates = [
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Chromium.app/Contents/MacOS/Chromium",
    "/usr/bin/google-chrome",
    "/usr/bin/google-chrome-stable",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
  ];

  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      return candidate;
    }
  }

  for (const name of ["google-chrome", "chromium", "chromium-browser"]) {
    const check = spawnSync("which", [name], { encoding: "utf-8" });
    if (check.status === 0 && check.stdout.trim()) {
      return check.stdout.trim();
    }
  }

  throw new Error(
    "Google Chrome / Chromium binary not found. Set CHROME_PATH to your Chrome executable.",
  );
}

function decodeHtmlEntities(text) {
  return text
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

function createStaticServer(rootDir) {
  return http.createServer((req, res) => {
    const urlPath = (req.url || "/").split("?")[0].split("#")[0];
    const safePath = path.normalize(decodeURIComponent(urlPath)).replace(/^(\.\.[/\\])+/, "");
    const filePath = path.resolve(rootDir, safePath.replace(/^[/\\]/, ""));

    if (!filePath.startsWith(rootDir)) {
      res.writeHead(403);
      res.end("Forbidden");
      return;
    }

    fs.readFile(filePath, (error, content) => {
      if (error) {
        res.writeHead(404);
        res.end("Not Found");
        return;
      }
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { "Content-Type": CONTENT_TYPES[ext] || "application/octet-stream" });
      res.end(content);
    });
  });
}

function runChromeAsync(binary, args, timeoutMs = 30000) {
  return new Promise((resolve) => {
    const child = spawn(binary, args, { stdio: ["ignore", "pipe", "pipe"] });
    let stdout = "";
    let stderr = "";
    let timedOut = false;

    const timer = setTimeout(() => {
      timedOut = true;
      child.kill("SIGKILL");
    }, timeoutMs);

    child.stdout.on("data", (chunk) => {
      stdout += chunk.toString("utf-8");
    });
    child.stderr.on("data", (chunk) => {
      stderr += chunk.toString("utf-8");
    });
    child.on("close", (code) => {
      clearTimeout(timer);
      resolve({ status: timedOut ? 124 : code, stdout, stderr, timedOut });
    });
    child.on("error", (error) => {
      clearTimeout(timer);
      resolve({ status: 1, stdout, stderr: error.message, timedOut: false });
    });
  });
}

async function run() {
  const chromeBinary = findChromeBinary();
  const server = createStaticServer(repoRoot);

  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address();
  const profileDir = fs.mkdtempSync(path.join(os.tmpdir(), "finalpay-chrome-"));

  let totalPassed = 0;
  let totalCases = 0;
  let failedPages = 0;

  try {
    for (const page of TEST_PAGES) {
      const url = `http://127.0.0.1:${port}/${page}`;
      const result = await runChromeAsync(
        chromeBinary,
        [
          "--headless=new",
          "--disable-gpu",
          "--no-first-run",
          "--no-default-browser-check",
          `--user-data-dir=${profileDir}`,
          "--virtual-time-budget=5000",
          "--dump-dom",
          url,
        ],
        30000,
      );

      if (result.status !== 0) {
        console.error(`${page}: CHROME_ERROR (exit ${result.status})`);
        if (result.stderr) {
          console.error(result.stderr.slice(0, 400));
        }
        failedPages += 1;
        continue;
      }

      const preMatch = result.stdout.match(
        /<pre id="(?:test-results|results)">([\s\S]*?)<\/pre>/,
      );
      if (!preMatch) {
        console.error(`${page}: NO_RESULT_ELEMENT`);
        failedPages += 1;
        continue;
      }

      const text = decodeHtmlEntities(preMatch[1]).trim();
      const totalMatch = text.match(/Total:\s*(\d+)\/(\d+)\s*passed/);
      const hasDuplicates = text.includes("Duplicate Test IDs");

      let passed = 0;
      let total = 0;
      if (totalMatch) {
        passed = Number(totalMatch[1]);
        total = Number(totalMatch[2]);
      } else {
        passed = (text.match(/:\s*PASS\b/g) || []).length;
        const failed = (text.match(/:\s*FAIL\b/g) || []).length;
        total = passed + failed;
      }

      const pagePassed = !hasDuplicates && total > 0 && passed === total;
      totalPassed += passed;
      totalCases += total;
      console.log(`${page}: ${passed}/${total} (${pagePassed ? "PASS" : "FAIL"})`);

      if (!pagePassed) {
        failedPages += 1;
        for (const line of text.split("\n")) {
          if (line.includes("FAIL") || line.includes("ERROR") || line.includes("Duplicate")) {
            console.error(`  ${line}`);
          }
        }
      }
    }
  } finally {
    server.close();
    fs.rmSync(profileDir, { recursive: true, force: true });
  }

  console.log(
    `\nCHROME SUMMARY: ${totalPassed}/${totalCases} passed across ${TEST_PAGES.length} pages`,
  );

  if (failedPages > 0 || totalCases === 0 || totalPassed !== totalCases) {
    process.exit(1);
  }
}

run().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
