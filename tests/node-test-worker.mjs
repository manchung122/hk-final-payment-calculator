// The parent owns the deadline, including loader startup and suite shutdown.
let report = null;

globalThis.reportFinalPayTests = (result) => {
  if (report !== null) {
    throw new Error("Test suite published more than one result.");
  }
  report = result;
};

await import(new URL(process.argv[2], import.meta.url));

// A suite can publish its result before a pending task throws. Send the result
// only after the module has loaded and Node has drained its event loop.
process.once("beforeExit", () => {
  process.send({ report, runtimeErrors: [] });
});
