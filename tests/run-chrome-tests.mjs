import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { readTimeout, runProcess, runSuites, runWithSignals } from "./runner-utils.mjs";
import { browserSuites } from "./test-manifest.mjs";

const repoRoot = fileURLToPath(new URL("../", import.meta.url));
const bootstrap = new URL("./browser-test-bootstrap.js", import.meta.url);

const CONTENT_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
};

function isExecutable(file) {
  try {
    fs.accessSync(file, fs.constants.X_OK);
    return fs.statSync(file).isFile();
  } catch {
    return false;
  }
}

function findChromeBinary() {
  if (process.env.CHROME_PATH) {
    const file = path.resolve(process.env.CHROME_PATH);
    if (isExecutable(file)) return file;
    throw new Error(`CHROME_PATH is missing or is not an executable file: ${file}`);
  }

  const names = ["google-chrome", "google-chrome-stable", "chromium", "chromium-browser", "chrome.exe"];
  const searchPath = (process.env.PATH ?? "").split(path.delimiter).filter(Boolean);
  const candidates = [
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Chromium.app/Contents/MacOS/Chromium",
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
    ...searchPath.flatMap(dir => names.map(name => path.join(dir, name))),
  ];

  const binary = candidates.find(isExecutable);
  if (binary) return binary;
  throw new Error("Chrome or Chromium executable not found. Set CHROME_PATH to its location.");
}

function injectBootstrap(html, source) {
  const script = `<script>${source}</script>`;
  const head = /<head\b[^>]*>/i.exec(html);
  const doctype = /^<!doctype[^>]*>/i.exec(html);
  const insertion = head ? head.index + head[0].length : (doctype?.[0].length ?? 0);

  return html.slice(0, insertion) + script + html.slice(insertion);
}

function createStaticServer(bootstrapSource, failedRequests) {
  return http.createServer((req, res) => {
    function fail(status) {
      failedRequests.push(`HTTP ${status} loading ${req.url}`);
      res.writeHead(status).end();
    }

    let urlPath;
    try {
      urlPath = decodeURIComponent(req.url.split("?")[0]);
    } catch {
      fail(400);
      return;
    }

    if (urlPath === "/favicon.ico") {
      res.writeHead(204).end();
      return;
    }

    const filePath = path.resolve(repoRoot, "." + urlPath);
    const relative = path.relative(repoRoot, filePath);
    if (relative === ".." || relative.startsWith(`..${path.sep}`) || path.isAbsolute(relative)) {
      fail(403);
      return;
    }

    fs.readFile(filePath, (error, content) => {
      if (error) {
        fail(404);
        return;
      }
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, {
        "Content-Type": CONTENT_TYPES[ext] || "application/octet-stream",
        "Cache-Control": "no-store",
      });
      res.end(ext === ".html" ? injectBootstrap(content.toString("utf8"), bootstrapSource) : content);
    });
  });
}

function readBrowserResult(dom) {
  const marker = /<script id="finalpay-test-runner-result" type="application\/json">([^<]*)<\/script>/g;
  const matches = [...dom.matchAll(marker)];
  if (matches.length !== 1) {
    throw new Error(`Expected one structured browser result, found ${matches.length}.`);
  }

  try {
    return JSON.parse(decodeURIComponent(matches[0][1]));
  } catch {
    throw new Error("Browser result contains invalid JSON or encoding.");
  }
}

await runWithSignals(async (signal) => {
  const chrome = findChromeBinary();
  const timeoutMs = readTimeout("FINALPAY_TEST_TIMEOUT_MS", 30_000);
  const virtualTimeMs = readTimeout("FINALPAY_CHROME_VIRTUAL_TIME_MS", 5_000);
  const failedRequests = [];
  const server = createStaticServer(fs.readFileSync(bootstrap, "utf8"), failedRequests);
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), "finalpay-chrome-"));

  try {
    await new Promise((resolve, reject) => {
      server.once("error", reject);
      server.listen(0, "127.0.0.1", resolve);
    });
    const { port } = server.address();

    await runSuites(browserSuites, "CHROME", async (file, suite) => {
      failedRequests.length = 0;
      const acceptLang = suite?.acceptLang ?? "en-HK";
      const { stdout } = await runProcess(chrome, [
        "--headless=new",
        `--accept-lang=${acceptLang}`,
        "--disable-gpu",
        "--no-first-run",
        "--no-default-browser-check",
        `--user-data-dir=${profile}`,
        `--virtual-time-budget=${virtualTimeMs}`,
        "--dump-dom",
        `http://127.0.0.1:${port}/${file}`,
      ], { timeoutMs, signal });

      if (failedRequests.length) throw new Error(failedRequests.join("\n"));
      return readBrowserResult(stdout);
    }, signal);
  } finally {
    try {
      if (server.listening) {
        await new Promise((resolve, reject) => {
          server.close(error => error ? reject(error) : resolve());
          server.closeAllConnections();
        });
      }
    } finally {
      fs.rmSync(profile, { recursive: true, force: true, maxRetries: 3 });
    }
  }
});
