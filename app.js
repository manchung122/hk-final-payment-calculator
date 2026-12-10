"use strict";

const testButton = document.getElementById("test-button");
const statusMessage = document.getElementById("status");

function runEnvironmentTest() {
  statusMessage.textContent = "Environment test passed!";
  statusMessage.classList.add("success");

  console.log("HTML, CSS and JavaScript are connected.");
}

testButton.addEventListener("click", runEnvironmentTest);
