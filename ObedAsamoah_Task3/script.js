"use strict";

const form = document.querySelector("#converter-form");
const temperatureInput = document.querySelector("#temperature-input");
const unitSelect = document.querySelector("#unit-select");
const inputMessage = document.querySelector("#input-message");
const resultValues = document.querySelector("#result-values");
const resultStatus = document.querySelector("#result-status");

const unitDetails = {
  celsius: { name: "Celsius", symbol: "°C", absoluteZero: -273.15 },
  fahrenheit: { name: "Fahrenheit", symbol: "°F", absoluteZero: -459.67 },
  kelvin: { name: "Kelvin", symbol: "K", absoluteZero: 0 }
};

/** Validates the field before calculation so invalid entries never produce NaN. */
function validateInput() {
  const rawValue = temperatureInput.value.trim();

  if (rawValue === "") {
    return setInputError("Enter a temperature value before converting.");
  }

  // Number() excludes letters and unsupported symbols; validity catches malformed number input too.
  const numericValue = Number(rawValue);
  if (temperatureInput.validity.badInput || !Number.isFinite(numericValue)) {
    return setInputError("Please enter a real number, such as 25 or -10.5.");
  }

  clearInputError();
  return { valid: true, value: numericValue };
}

function setInputError(message) {
  inputMessage.textContent = message;
  temperatureInput.classList.add("input-invalid");
  temperatureInput.setAttribute("aria-invalid", "true");
  return { valid: false };
}

function clearInputError() {
  inputMessage.textContent = "";
  temperatureInput.classList.remove("input-invalid");
  temperatureInput.removeAttribute("aria-invalid");
}

/** Checks physical limits in the original unit before any result is displayed. */
function checkAbsoluteZero(value, unit) {
  return value < unitDetails[unit].absoluteZero;
}

/** Routes every conversion through Celsius for one consistent conversion path. */
function convertTemperature(value, inputUnit) {
  let celsius;

  switch (inputUnit) {
    case "fahrenheit":
      celsius = (value - 32) * 5 / 9;
      break;
    case "kelvin":
      celsius = value - 273.15;
      break;
    default:
      celsius = value;
  }

  return {
    celsius,
    fahrenheit: (celsius * 9 / 5) + 32,
    kelvin: celsius + 273.15
  };
}

function formatTemperature(value) {
  // Avoid rendering a confusing "-0.00" after rounding a tiny floating-point value.
  const rounded = Math.abs(value) < 0.005 ? 0 : value;
  return rounded.toFixed(2);
}

function displayResults(values) {
  resultStatus.textContent = "Conversion complete";
  resultValues.innerHTML = Object.entries(values).map(([unit, value]) => `
    <article class="result-card">
      <span class="result-label">${unitDetails[unit].name}</span>
      <strong class="result-number">${formatTemperature(value)} ${unitDetails[unit].symbol}</strong>
    </article>
  `).join("");
}

function displayAbsoluteZeroWarning(unit) {
  const details = unitDetails[unit];
  resultStatus.textContent = "Conversion unavailable";
  resultValues.innerHTML = `<p class="result-alert">Temperature cannot be below absolute zero (${formatTemperature(details.absoluteZero)}${details.symbol}).</p>`;
}

function handleConversion(event) {
  event.preventDefault();
  const validation = validateInput();
  if (!validation.valid) {
    resultStatus.textContent = "Fix the input to convert";
    resultValues.innerHTML = '<p class="empty-state">Enter a valid temperature to view converted values.</p>';
    return;
  }

  const selectedUnit = unitSelect.value;
  if (checkAbsoluteZero(validation.value, selectedUnit)) {
    displayAbsoluteZeroWarning(selectedUnit);
    return;
  }

  displayResults(convertTemperature(validation.value, selectedUnit));
}

function handleLiveValidation() {
  // Do not show an error before the user has started typing; validate immediately once they do.
  if (temperatureInput.value !== "") validateInput();
  else clearInputError();
}

form.addEventListener("submit", handleConversion);
temperatureInput.addEventListener("input", handleLiveValidation);
temperatureInput.addEventListener("blur", validateInput);
unitSelect.addEventListener("change", () => {
  if (temperatureInput.value.trim() !== "" && validateInput().valid) handleConversion(new Event("submit"));
});
