// Lightweight ESM loader so Node.js executes browser ES modules (.js)
// in this repository without requiring a package.json or third-party tools.
export async function load(url, context, nextLoad) {
  if (url.endsWith(".js")) {
    return nextLoad(url, { ...context, format: "module" });
  }
  return nextLoad(url, context);
}
