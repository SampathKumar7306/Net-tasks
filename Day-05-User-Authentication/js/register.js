/* ==========================================================================
   AuthFlow - Day 05 : User Authentication
   register.js  (used by register.html)
   --------------------------------------------------------------------------
   EVENT-HANDLING APPROACHES DEMONSTRATED IN THIS FILE
   1. Attribute way      : <form onsubmit="handleRegisterSubmit(event)"> and
                           <button onclick="fillSampleDetails()"> in register.html
   2. Property way       : fullNameInput.onblur, usernameInput.oninput,
                           emailInput.onblur, confirmPasswordInput.oninput / onblur,
                           registerBtn.onmouseover / onmouseout
   3. addEventListener() : input + keyup on the password, reset on the form,
                           click on the Show/Hide password buttons

   STORAGE
   localStorage.setItem("registeredUser", ...) saves the new account.
   localStorage.getItem("registeredUser") checks for an existing account.

   SECURITY NOTE: This is a frontend learning exercise. Passwords are stored
   in plain text inside localStorage on purpose so the login page can compare
   them. Real applications must hash passwords on a server.
   ========================================================================== */

"use strict";

/* --------------------------------------------------------------------------
   Constants & DOM selectors
   -------------------------------------------------------------------------- */
const STORAGE_KEY = "registeredUser";
const PASSWORD_MIN_LENGTH = 8;

// Element references (DOM selectors: getElementById / querySelectorAll)
const registerForm = document.getElementById("registerForm");
const fullNameInput = document.getElementById("fullName");
const usernameInput = document.getElementById("username");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const confirmPasswordInput = document.getElementById("confirmPassword");
const registerBtn = document.getElementById("registerBtn");
const formMessage = document.getElementById("formMessage");
const existingAccountNotice = document.getElementById("existingAccountNotice");
const capsWarning = document.getElementById("capsWarning");
const strengthMeter = document.getElementById("strengthMeter");
const strengthText = document.getElementById("strengthText");
const strengthSegments = strengthMeter.querySelectorAll(".strength-seg");
const toggleButtons = document.querySelectorAll(".toggle-password");

// The five validated inputs, in visual order
const formInputs = [fullNameInput, usernameInput, emailInput, passwordInput, confirmPasswordInput];

// Track which fields have been "touched" so errors appear at the right moment
const touchedFields = {
  fullName: false,
  username: false,
  email: false,
  password: false,
  confirmPassword: false
};

/* --------------------------------------------------------------------------
   Small helpers
   -------------------------------------------------------------------------- */

// Escape user/dynamic text before putting it inside innerHTML
function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

// Read the registered account from localStorage (returns null when missing/corrupt)
function readRegisteredUser() {
  const raw = localStorage.getItem(STORAGE_KEY); // localStorage.getItem()
  if (!raw) {
    return null;
  }
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch (error) {
    console.warn("Saved account in localStorage is not valid JSON:", error);
    return null;
  }
}

// Show a form-level message using innerHTML (only escaped / static content is used)
function showFormMessage(type, html) {
  formMessage.className = `alert alert-${type}`;
  formMessage.innerHTML = html;
  formMessage.hidden = false;
}

function hideFormMessage() {
  formMessage.hidden = true;
  formMessage.className = "alert";
  formMessage.innerHTML = "";
}

/* --------------------------------------------------------------------------
   Validation rules - each returns an error message, or "" when valid
   -------------------------------------------------------------------------- */
const NAME_PATTERN = /^[A-Za-z][A-Za-z .'-]*$/;
const USERNAME_PATTERN = /^[A-Za-z][A-Za-z0-9_]{2,19}$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/;

function validateFullName() {
  const value = fullNameInput.value.trim();
  if (!value) {
    return "Full name is required.";
  }
  if (value.length < 3) {
    return "Full name must be at least 3 characters long.";
  }
  if (!NAME_PATTERN.test(value)) {
    return "Full name can only contain letters, spaces, apostrophes, hyphens and dots.";
  }
  if (value.split(/\s+/).length < 2) {
    return "Please enter both your first name and last name.";
  }
  return "";
}

function validateUsername() {
  const value = usernameInput.value.trim();
  if (!value) {
    return "Username is required.";
  }
  if (value.length < 3) {
    return "Username must be at least 3 characters long.";
  }
  if (value.length > 20) {
    return "Username cannot be longer than 20 characters.";
  }
  if (!USERNAME_PATTERN.test(value)) {
    return "Username must start with a letter and use only letters, numbers and underscores (no spaces).";
  }
  return "";
}

function validateEmail() {
  const value = emailInput.value.trim();
  if (!value) {
    return "Email address is required.";
  }
  if (!EMAIL_PATTERN.test(value)) {
    return "Enter a valid email address, for example name@example.com.";
  }
  return "";
}

// Returns which password rules are satisfied (used by validation + strength meter)
function getPasswordChecks(value) {
  return {
    length: value.length >= PASSWORD_MIN_LENGTH,
    lower: /[a-z]/.test(value),
    upper: /[A-Z]/.test(value),
    number: /\d/.test(value),
    special: /[^A-Za-z0-9]/.test(value)
  };
}

function validatePassword() {
  const value = passwordInput.value;
  if (!value) {
    return "Password is required.";
  }
  const checks = getPasswordChecks(value);
  const missing = [];
  if (!checks.length) {
    missing.push(`at least ${PASSWORD_MIN_LENGTH} characters`);
  }
  if (!checks.lower) {
    missing.push("a lowercase letter");
  }
  if (!checks.upper) {
    missing.push("an uppercase letter");
  }
  if (!checks.number) {
    missing.push("a number");
  }
  if (!checks.special) {
    missing.push("a special character (for example @, #, $, !)");
  }
  return missing.length ? `Password needs ${missing.join(", ")}.` : "";
}

function validateConfirmPassword() {
  const value = confirmPasswordInput.value;
  if (!value) {
    return "Please confirm your password.";
  }
  if (value !== passwordInput.value) {
    return "Passwords do not match. Please re-type them.";
  }
  return "";
}

const fieldValidators = {
  fullName: validateFullName,
  username: validateUsername,
  email: validateEmail,
  password: validatePassword,
  confirmPassword: validateConfirmPassword
};

/* --------------------------------------------------------------------------
   DOM manipulation: create / remove error elements, toggle classes
   -------------------------------------------------------------------------- */

// Adds or removes the dynamic error <p class="field-msg"> for an input
function setFieldState(input, message, showSuccess = false) {
  const field = input.closest(".field"); // DOM selector: closest()

  // remember the original hint id once, so aria-describedby can be restored
  if (input.dataset.hintId === undefined) {
    input.dataset.hintId = input.getAttribute("aria-describedby") || "";
  }

  // REMOVE a previously created error element (DOM removal)
  const oldMessages = field.querySelectorAll(".field-msg");
  oldMessages.forEach((oldMessage) => oldMessage.remove());

  if (message) {
    // CREATE a new error element (DOM creation) and append it to the field
    const errorElement = document.createElement("p");
    errorElement.className = "field-msg error";
    errorElement.id = `${input.id}Error`;
    errorElement.setAttribute("role", "alert");
    errorElement.textContent = message;
    field.appendChild(errorElement);

    field.classList.add("invalid"); // dynamic style through CSS class
    field.classList.remove("valid");
    input.setAttribute("aria-invalid", "true");
    input.setAttribute("aria-describedby", errorElement.id);
  } else {
    field.classList.remove("invalid");
    field.classList.toggle("valid", showSuccess && input.value.trim() !== "");
    input.removeAttribute("aria-invalid");
    if (input.dataset.hintId) {
      input.setAttribute("aria-describedby", input.dataset.hintId);
    } else {
      input.removeAttribute("aria-describedby");
    }
  }
}

// Validate one input and update its UI
function validateField(input, options = {}) {
  const message = fieldValidators[input.id]();
  setFieldState(input, message, options.showSuccess === true);
  return message === "";
}

// Validate all inputs (used on submit and after filling sample details)
function validateAllFields() {
  let firstInvalid = null;
  formInputs.forEach((input) => {
    const isValid = validateField(input, { showSuccess: true });
    if (!isValid && !firstInvalid) {
      firstInvalid = input;
    }
  });
  return firstInvalid;
}

/* --------------------------------------------------------------------------
   Password strength meter (dynamic styles: colours set with element.style)
   -------------------------------------------------------------------------- */
function getPasswordStrength(value) {
  if (!value) {
    return { score: 0, label: "\u2014", color: "#cbd5e1" };
  }
  const checks = getPasswordChecks(value);
  const criteria = [
    checks.length,
    checks.lower && checks.upper,
    checks.number,
    checks.special
  ];
  let score = criteria.filter(Boolean).length;

  // A short password can never look strong, even with many character types
  if (value.length < PASSWORD_MIN_LENGTH) {
    score = Math.min(Math.max(score, 1), 1);
  }

  if (score <= 1) {
    return { score: 1, label: "Weak", color: "#ef4444" };
  }
  if (score === 2) {
    return { score: 2, label: "Fair", color: "#f59e0b" };
  }
  if (score === 3) {
    return { score: 3, label: "Good", color: "#0ea5e9" };
  }
  return { score: 4, label: "Strong", color: "#10b981" };
}

function updatePasswordStrength() {
  const { score, label, color } = getPasswordStrength(passwordInput.value);

  strengthSegments.forEach((segment, index) => {
    segment.style.background = index < score ? color : "#e2e8f0"; // dynamic inline style
  });
  strengthText.textContent = `Password strength: ${label}`;
  strengthText.style.color = score === 0 ? "#64748b" : color;
  strengthMeter.dataset.score = String(score);
  strengthMeter.setAttribute("aria-label", `Password strength: ${label}`);
}

/* --------------------------------------------------------------------------
   Event handlers
   -------------------------------------------------------------------------- */

// ATTRIBUTE WAY - called by onsubmit="handleRegisterSubmit(event)" in register.html
function handleRegisterSubmit(event) {
  event.preventDefault(); // stop the browser from reloading the page
  hideFormMessage();

  // From now on every field has been "touched", so all errors may be shown
  Object.keys(touchedFields).forEach((key) => {
    touchedFields[key] = true;
  });

  const firstInvalid = validateAllFields();

  if (firstInvalid) {
    showFormMessage(
      "error",
      "<strong>Please fix the highlighted fields.</strong> Check the messages under each input and try again."
    );
    firstInvalid.focus();
    firstInvalid.scrollIntoView({ behavior: "smooth", block: "center" });
    return;
  }

  // Read the input values and build the user object (no password in any message!)
  const newUser = {
    fullName: fullNameInput.value.trim().replace(/\s+/g, " "),
    username: usernameInput.value.trim(),
    email: emailInput.value.trim().toLowerCase(),
    password: passwordInput.value, // LEARNING DEMO ONLY - plain text in localStorage
    registeredAt: new Date().toISOString()
  };

  // Store the registered user details in localStorage
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newUser)); // localStorage.setItem()
  } catch (error) {
    console.error("Could not write to localStorage:", error);
    showFormMessage(
      "error",
      "<strong>Storage is not available.</strong> Your browser blocked localStorage, so the account could not be saved."
    );
    return;
  }

  // Success feedback (innerHTML) + button state change
  registerBtn.disabled = true;
  registerBtn.classList.add("is-loading");
  registerBtn.textContent = "Account created";
  showFormMessage(
    "success",
    `<strong>Registration successful!</strong> Welcome, ${escapeHtml(newUser.fullName)}. Your account is saved &mdash; redirecting you to the login page&hellip;`
  );

  // Navigate to login.html after a short delay so the message is readable
  window.setTimeout(() => {
    window.location.href = `login.html?registered=1&username=${encodeURIComponent(newUser.username)}`;
  }, 1000);
}

// ATTRIBUTE WAY - called by onclick="fillSampleDetails()" in register.html
function fillSampleDetails() {
  hideFormMessage();

  fullNameInput.value = "Aarav Sharma";
  usernameInput.value = "aarav_sharma";
  emailInput.value = "aarav.sharma@example.com";
  passwordInput.value = "Student@2026";
  confirmPasswordInput.value = "Student@2026";

  Object.keys(touchedFields).forEach((key) => {
    touchedFields[key] = true;
  });
  formInputs.forEach((input) => validateField(input, { showSuccess: true }));

  // Programmatic value changes do not fire input events, so refresh UI manually
  updatePasswordStrength();
  capsWarning.hidden = true;
  showFormMessage(
    "info",
    "<strong>Sample details filled in.</strong> Review the fields and press <em>Register</em> to create the account."
  );
  registerBtn.focus();
}

// PROPERTY WAY - live validation while typing (used after a field was touched)
function handleInputValidation(event) {
  const input = event.target;
  if (!touchedFields[input.id]) {
    return;
  }
  validateField(input, { showSuccess: true });

  // Changing the password may also fix / break the confirm password field
  if (input.id === "password" && confirmPasswordInput.value) {
    validateField(confirmPasswordInput, { showSuccess: true });
  }
}

// PROPERTY WAY - show an error as soon as the user leaves a field
function handleBlurValidation(event) {
  const input = event.target;
  touchedFields[input.id] = true;
  validateField(input, { showSuccess: true });
}

// PROPERTY WAY - username is validated live from the first keystroke
function handleUsernameInput() {
  touchedFields.username = true;
  validateField(usernameInput, { showSuccess: true });
}

// addEventListener - password input: strength meter + validation
function handlePasswordInput() {
  updatePasswordStrength();

  if (touchedFields.password) {
    validateField(passwordInput, { showSuccess: true });
  }
  if (touchedFields.confirmPassword && confirmPasswordInput.value) {
    validateField(confirmPasswordInput, { showSuccess: true });
  }
}

// addEventListener (keyup - KEYBOARD event) - show a Caps Lock warning
function handlePasswordKeyup(event) {
  const capsLockOn = Boolean(
    event.getModifierState && event.getModifierState("CapsLock")
  );
  capsWarning.hidden = !capsLockOn;
}

// addEventListener (click - MOUSE event) - Show / Hide password toggle
function handleTogglePassword(event) {
  const button = event.currentTarget;
  const targetInput = document.getElementById(button.dataset.target);
  if (!targetInput) {
    return;
  }
  const shouldShow = targetInput.type === "password";
  targetInput.type = shouldShow ? "text" : "password";
  button.textContent = shouldShow ? "Hide" : "Show";
  button.setAttribute("aria-label", shouldShow ? "Hide password" : "Show password");
  button.setAttribute("aria-pressed", String(shouldShow));
  targetInput.focus();
}

// PROPERTY WAY (mouseover / mouseout - MOUSE events) - highlight the Register button
function handleRegisterMouseOver() {
  registerBtn.classList.add("is-hovered");
}

function handleRegisterMouseOut() {
  registerBtn.classList.remove("is-hovered");
}

// addEventListener (reset - FORM event) - clear everything cleanly
function handleFormReset() {
  // The "reset" event fires before the browser clears the inputs, so wait one tick
  window.setTimeout(() => {
    Object.keys(touchedFields).forEach((key) => {
      touchedFields[key] = false;
    });

    // Remove every dynamic error message and validation class
    formInputs.forEach((input) => setFieldState(input, "", false));

    hideFormMessage();
    updatePasswordStrength();
    capsWarning.hidden = true;

    registerBtn.disabled = false;
    registerBtn.classList.remove("is-loading", "is-hovered");
    registerBtn.textContent = "Register";

    // Put any visible password back to "password" and reset toggle labels
    toggleButtons.forEach((button) => {
      const targetInput = document.getElementById(button.dataset.target);
      if (targetInput) {
        targetInput.type = "password";
      }
      button.textContent = "Show";
      button.setAttribute("aria-label", "Show password");
      button.setAttribute("aria-pressed", "false");
    });

    fullNameInput.focus();
  }, 0);
}

/* --------------------------------------------------------------------------
   Page initialisation
   -------------------------------------------------------------------------- */
function initRegisterPage() {
  // Custom validation is used instead of the browser bubbles
  registerForm.noValidate = true;

  // If an account already exists in localStorage, tell the user (innerHTML)
  const existingUser = readRegisteredUser();
  if (existingUser) {
    existingAccountNotice.innerHTML =
      `<strong>An account already exists on this browser.</strong> Username: <code>${escapeHtml(existingUser.username || "unknown")}</code>. ` +
      "Registering again will replace the saved account. You can also go straight to the <a href=\"login.html\">login page</a>.";
    existingAccountNotice.hidden = false;
  }

  // Message after "Reset all local data" on the home page (register.html?reset=1)
  const params = new URLSearchParams(window.location.search);
  if (params.get("reset") === "1") {
    showFormMessage(
      "info",
      "<strong>All local data was cleared.</strong> Your saved account and session were removed. Register a new account below."
    );
  }

  // ----- PROPERTY WAY handlers -----
  fullNameInput.onblur = handleBlurValidation;           // form focus/blur event
  usernameInput.oninput = handleUsernameInput;           // keyboard / input event
  emailInput.onblur = handleBlurValidation;              // form focus/blur event
  confirmPasswordInput.oninput = handleInputValidation;  // input event
  confirmPasswordInput.onblur = handleBlurValidation;    // form focus/blur event

  // Mouse events on the Register button
  registerBtn.onmouseover = handleRegisterMouseOver;
  registerBtn.onmouseout = handleRegisterMouseOut;

  // ----- addEventListener handlers -----
  fullNameInput.addEventListener("input", handleInputValidation);
  passwordInput.addEventListener("input", handlePasswordInput);   // keyboard / input event
  passwordInput.addEventListener("keyup", handlePasswordKeyup);    // KEYBOARD event (Caps Lock)
  registerForm.addEventListener("reset", handleFormReset);         // FORM event
  toggleButtons.forEach((button) => {
    button.addEventListener("click", handleTogglePassword);        // CLICK event
  });

  // Initial UI state
  updatePasswordStrength();
}

initRegisterPage();
