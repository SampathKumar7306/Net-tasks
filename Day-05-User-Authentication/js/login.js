/* ==========================================================================
   AuthFlow - Day 05 : User Authentication
   login.js  (used by login.html)
   --------------------------------------------------------------------------
   EVENT-HANDLING APPROACHES DEMONSTRATED IN THIS FILE
   1. Attribute way      : <form onsubmit="handleLoginSubmit(event)"> in login.html
   2. Property way       : usernameInput.oninput, passwordInput.onblur,
                           loginBtn.onmouseover / onmouseout
   3. addEventListener() : input + keydown / keyup on the password (Caps Lock),
                           reset on the form, click on the Show/Hide button,
                           animationend on the login card

   STORAGE
   localStorage.getItem("registeredUser")  -> registered account to check against
   sessionStorage.setItem("loggedInUser")  -> login session after a successful login
   sessionStorage.getItem("loggedInUser")  -> if it exists, the user is already
                                              logged in and is sent to home.html

   SECURITY NOTE: frontend learning exercise only. Real authentication must be
   verified on a server with hashed passwords and secure sessions/tokens.
   ========================================================================== */

"use strict";

/* --------------------------------------------------------------------------
   Constants & DOM selectors
   -------------------------------------------------------------------------- */
const USER_STORAGE_KEY = "registeredUser";
const SESSION_STORAGE_KEY = "loggedInUser";

const loginCard = document.getElementById("authShell");
const loginForm = document.getElementById("loginForm");
const usernameInput = document.getElementById("username");
const passwordInput = document.getElementById("password");
const loginBtn = document.getElementById("loginBtn");
const formMessage = document.getElementById("formMessage");
const accountNotice = document.getElementById("accountNotice");
const usernameHint = document.getElementById("usernameHint");
const capsWarning = document.getElementById("capsWarning");
const toggleButtons = document.querySelectorAll(".toggle-password");

const loginInputs = [usernameInput, passwordInput];
const touchedFields = { username: false, password: false };

/* --------------------------------------------------------------------------
   Helpers
   -------------------------------------------------------------------------- */
function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

// Registered user saved in localStorage by register.js (null when absent/corrupt)
function readRegisteredUser() {
  const raw = localStorage.getItem(USER_STORAGE_KEY); // localStorage.getItem()
  if (!raw) {
    return null;
  }
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed.username === "string" ? parsed : null;
  } catch (error) {
    console.warn("Saved account in localStorage is not valid JSON:", error);
    return null;
  }
}

// Active login session in sessionStorage (null when not logged in / corrupt)
function readSession() {
  const raw = sessionStorage.getItem(SESSION_STORAGE_KEY); // sessionStorage.getItem()
  if (!raw) {
    return null;
  }
  try {
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed.username === "string") {
      return parsed;
    }
  } catch (error) {
    console.warn("Login session in sessionStorage is not valid JSON:", error);
  }
  // Corrupt session data is removed so it cannot block the login page
  sessionStorage.removeItem(SESSION_STORAGE_KEY); // sessionStorage.removeItem()
  return null;
}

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
   Validation + dynamic error elements (DOM creation / removal)
   -------------------------------------------------------------------------- */
function validateUsername() {
  if (!usernameInput.value.trim()) {
    return "Username is required.";
  }
  return "";
}

function validatePassword() {
  if (!passwordInput.value) {
    return "Password is required.";
  }
  return "";
}

const loginValidators = {
  username: validateUsername,
  password: validatePassword
};

function setFieldState(input, message, showSuccess = false) {
  const field = input.closest(".field");

  if (input.dataset.hintId === undefined) {
    input.dataset.hintId = input.getAttribute("aria-describedby") || "";
  }

  // REMOVE any error element created earlier
  field.querySelectorAll(".field-msg").forEach((oldMessage) => oldMessage.remove());

  if (message) {
    // CREATE a fresh error element and append it to the field
    const errorElement = document.createElement("p");
    errorElement.className = "field-msg error";
    errorElement.id = `${input.id}Error`;
    errorElement.setAttribute("role", "alert");
    errorElement.textContent = message;
    field.appendChild(errorElement);

    field.classList.add("invalid");
    field.classList.remove("valid");
    input.setAttribute("aria-invalid", "true");
    input.setAttribute("aria-describedby", errorElement.id);
  } else {
    field.classList.remove("invalid");
    field.classList.toggle("valid", showSuccess && input.value !== "");
    input.removeAttribute("aria-invalid");
    if (input.dataset.hintId) {
      input.setAttribute("aria-describedby", input.dataset.hintId);
    } else {
      input.removeAttribute("aria-describedby");
    }
  }
}

function validateField(input, options = {}) {
  const message = loginValidators[input.id]();
  setFieldState(input, message, options.showSuccess === true);
  return message === "";
}

/* --------------------------------------------------------------------------
   Live username hint (textContent + classList - property way oninput)
   -------------------------------------------------------------------------- */
function updateUsernameHint() {
  const value = usernameInput.value.trim();
  const storedUser = readRegisteredUser();

  usernameHint.classList.remove("hint-ok", "hint-warn");

  if (!value) {
    usernameHint.textContent = "Use the username you created during registration.";
    return;
  }

  if (!storedUser) {
    usernameHint.textContent = "No account is saved on this browser yet - please register first.";
    usernameHint.classList.add("hint-warn");
    return;
  }

  if (storedUser.username.toLowerCase() === value.toLowerCase()) {
    usernameHint.textContent = `\u2713 Username matches the account saved on this browser (${storedUser.fullName}).`;
    usernameHint.classList.add("hint-ok");
  } else {
    usernameHint.textContent = "This username does not match the account saved on this browser.";
    usernameHint.classList.add("hint-warn");
  }
}

/* --------------------------------------------------------------------------
   Event handlers
   -------------------------------------------------------------------------- */

// ATTRIBUTE WAY - called by onsubmit="handleLoginSubmit(event)" in login.html
function handleLoginSubmit(event) {
  event.preventDefault(); // stop the browser from reloading the page
  hideFormMessage();

  touchedFields.username = true;
  touchedFields.password = true;

  // 1. Required-field validation
  const usernameValid = validateField(usernameInput, { showSuccess: true });
  const passwordValid = validateField(passwordInput, { showSuccess: true });

  if (!usernameValid || !passwordValid) {
    showFormMessage(
      "error",
      "<strong>Please fill in both fields.</strong> Enter your username and password to log in."
    );
    (!usernameValid ? usernameInput : passwordInput).focus();
    return;
  }

  // 2. Retrieve the registered user from localStorage
  const storedUser = readRegisteredUser();
  if (!storedUser) {
    showFormMessage(
      "error",
      "<strong>No account found on this browser.</strong> Please <a href=\"register.html\">register first</a>, then come back to log in."
    );
    return;
  }

  // 3. Compare the entered credentials with the stored ones
  //    (usernames are compared case-insensitively, passwords are case-sensitive)
  const usernameEntered = usernameInput.value.trim();
  const passwordEntered = passwordInput.value;

  const usernameMatches = usernameEntered.toLowerCase() === storedUser.username.toLowerCase();
  const passwordMatches = passwordEntered === storedUser.password;

  if (!usernameMatches || !passwordMatches) {
    showFormMessage(
      "error",
      "<strong>Invalid username or password.</strong> Please check your details and try again. Remember that passwords are case-sensitive."
    );

    // Clear only the password, keep the username for another attempt
    passwordInput.value = "";
    passwordInput.type = "password";
    touchedFields.password = false;
    setFieldState(passwordInput, "", false);
    capsWarning.hidden = true;
    resetToggleButtons();

    // Replay the shake animation (dynamic style via classList)
    loginCard.classList.remove("shake");
    void loginCard.offsetWidth; // force reflow so the animation restarts
    loginCard.classList.add("shake");

    passwordInput.focus();
    return;
  }

  // 4. Credentials are valid -> create the login session in sessionStorage
  const session = {
    fullName: storedUser.fullName,
    username: storedUser.username,
    email: storedUser.email,
    loginTime: new Date().toISOString(),
    sessionId: `SES-${Date.now().toString(36).toUpperCase()}`
  };

  try {
    // The password is deliberately NOT copied into the session
    sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session)); // sessionStorage.setItem()
  } catch (error) {
    console.error("Could not write to sessionStorage:", error);
    showFormMessage(
      "error",
      "<strong>Session storage is not available.</strong> Your browser blocked sessionStorage, so you cannot log in."
    );
    return;
  }

  // 5. Success feedback + button state, then navigate to the home page
  loginBtn.disabled = true;
  loginBtn.classList.add("is-loading");
  loginBtn.textContent = "Signing in";
  showFormMessage(
    "success",
    `<strong>Login successful!</strong> Welcome back, ${escapeHtml(storedUser.fullName)}. Taking you to your home page&hellip;`
  );

  window.setTimeout(() => {
    window.location.href = "home.html";
  }, 800);
}

// PROPERTY WAY - username input: live validation + friendly hint
function handleUsernameInput() {
  touchedFields.username = true;
  validateField(usernameInput, { showSuccess: true });
  updateUsernameHint();
}

// PROPERTY WAY - password blur: required check when leaving the field
function handlePasswordBlur() {
  touchedFields.password = true;
  validateField(passwordInput, { showSuccess: true });
}

// PROPERTY WAY (mouseover / mouseout - MOUSE events) on the Login button
function handleLoginMouseOver() {
  loginBtn.classList.add("is-hovered");
}

function handleLoginMouseOut() {
  loginBtn.classList.remove("is-hovered");
}

// addEventListener - validate the password while typing (only after it was touched)
function handlePasswordInput() {
  if (touchedFields.password) {
    validateField(passwordInput, { showSuccess: true });
  }
}

// addEventListener (keydown / keyup - KEYBOARD events) - Caps Lock warning
function handlePasswordCapsLock(event) {
  if (typeof event.getModifierState !== "function") {
    return;
  }
  capsWarning.hidden = !event.getModifierState("CapsLock");
}

// Put every Show/Hide password button back to its default state
function resetToggleButtons() {
  toggleButtons.forEach((button) => {
    const targetInput = document.getElementById(button.dataset.target);
    if (targetInput) {
      targetInput.type = "password";
    }
    button.textContent = "Show";
    button.setAttribute("aria-label", "Show password");
    button.setAttribute("aria-pressed", "false");
  });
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

// addEventListener (reset - FORM event) - "Clear" button
function handleLoginReset() {
  // The "reset" event fires before the browser clears the inputs, so wait one tick
  window.setTimeout(() => {
    touchedFields.username = false;
    touchedFields.password = false;

    loginInputs.forEach((input) => setFieldState(input, "", false));
    hideFormMessage();
    capsWarning.hidden = true;
    resetToggleButtons();
    updateUsernameHint();

    usernameInput.focus();
  }, 0);
}

// addEventListener (animationend) - remove the shake class once the animation ends
function handleShakeEnd() {
  loginCard.classList.remove("shake");
}

/* --------------------------------------------------------------------------
   Page initialisation
   -------------------------------------------------------------------------- */
function initLoginPage() {
  loginForm.noValidate = true;

  // If a login session already exists, this user does not need the login form
  const activeSession = readSession();
  if (activeSession) {
    window.location.replace("home.html");
    return;
  }

  const storedUser = readRegisteredUser();
  const params = new URLSearchParams(window.location.search);
  const justRegistered = params.get("registered") === "1";
  const justLoggedOut = params.get("loggedOut") === "1";

  if (!storedUser) {
    // No account saved on this browser -> guide the user to registration
    accountNotice.innerHTML =
      "<strong>No registered account found on this browser.</strong> Create one first &mdash; it only takes a moment. " +
      "<a href=\"register.html\">Go to registration</a>";
    accountNotice.hidden = false;

    if (justLoggedOut) {
      showFormMessage(
        "info",
        "<strong>You have been logged out.</strong> Your login session was removed from sessionStorage. Log in again once an account exists."
      );
    }
  } else if (justRegistered) {
    // Arriving from register.html after a successful registration
    const suggestedUsername = params.get("username") || "";
    if (suggestedUsername) {
      usernameInput.value = suggestedUsername;
    }
    showFormMessage(
      "success",
      "<strong>Registration successful!</strong> Your account is saved in localStorage. " +
        (suggestedUsername
          ? `Log in with your password &mdash; the username <strong>${escapeHtml(suggestedUsername)}</strong> is already filled in.`
          : "Log in with your username and password.")
    );
  } else if (justLoggedOut) {
    showFormMessage(
      "info",
      "<strong>You have been logged out.</strong> Your login session was removed from sessionStorage. See you soon!"
    );
  } else {
    accountNotice.innerHTML =
      "<strong>A registered account was found on this browser.</strong> Enter your username and password to continue.";
    accountNotice.hidden = false;
  }

  // ----- PROPERTY WAY handlers -----
  usernameInput.oninput = handleUsernameInput;   // keyboard / input event
  passwordInput.onblur = handlePasswordBlur;     // form focus/blur event
  loginBtn.onmouseover = handleLoginMouseOver;   // mouse event
  loginBtn.onmouseout = handleLoginMouseOut;     // mouse event

  // ----- addEventListener handlers -----
  passwordInput.addEventListener("input", handlePasswordInput);          // input event
  passwordInput.addEventListener("keydown", handlePasswordCapsLock);     // KEYBOARD event
  passwordInput.addEventListener("keyup", handlePasswordCapsLock);       // KEYBOARD event
  loginForm.addEventListener("reset", handleLoginReset);                 // FORM event
  loginCard.addEventListener("animationend", handleShakeEnd);            // animation event
  toggleButtons.forEach((button) => {
    button.addEventListener("click", handleTogglePassword);              // CLICK event
  });

  // Initial UI state
  updateUsernameHint();
  if (usernameInput.value) {
    passwordInput.focus();
  } else {
    usernameInput.focus();
  }
}

initLoginPage();
