// Installed before page scripts, including in the app iframe served by the runner.
(() => {
  if (window === window.top) {
    const marker = document.createElement("script");
    marker.id = "finalpay-test-runner-result";
    marker.type = "application/json";
    document.head.appendChild(marker);

    let report = null;
    const runtimeErrors = [];

    function updateResult() {
      // Encode the payload so HTML serialization preserves every character.
      marker.textContent = encodeURIComponent(JSON.stringify({ report, runtimeErrors }));
    }

    window.reportFinalPayTests = (result) => {
      if (report !== null) {
        runtimeErrors.push("Test page published more than one result.");
      }
      report = result;
      updateResult();
    };

    window.recordFinalPayTestError = (message) => {
      runtimeErrors.push(message);
      updateResult();
    };

    updateResult();
  }

  window.addEventListener("error", (event) => {
    const resource = event.target?.src || event.target?.href;
    window.top.recordFinalPayTestError(
      event.message || `Resource failed to load: ${resource || "unknown resource"}`,
    );
  }, true);

  window.addEventListener("unhandledrejection", (event) => {
    window.top.recordFinalPayTestError(`Unhandled rejection: ${String(event.reason)}`);
  });
})();
