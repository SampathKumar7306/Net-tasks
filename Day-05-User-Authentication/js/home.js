/* ==========================================================================
   AuthFlow - Day 05 : User Authentication
   home.js  (used by home.html - the protected home page)
   --------------------------------------------------------------------------
   ACCESS GUARD
   The page starts with <body class="home-page auth-pending">, which hides the
   protected content with CSS. This script reads sessionStorage.getItem("loggedInUser"):
     - no session  -> window.location.replace("login.html"), nothing private is shown
     - valid session -> the "auth-pending" class is removed and the page is revealed

   EVENT-HANDLING APPROACHES DEMONSTRATED IN THIS FILE
   1. Attribute way      : <button onclick="showStorageTip()"> in home.html
   2. Property way       : logoutBtn.onclick, resetDataBtn.onmouseover / onmouseout,
                           logoutBtn.onmouseover / onmouseout
   3. addEventListener() : click on Logout / Reset / Refresh buttons, click on the
                           dynamically created confirm buttons, keydown (Escape)

   STORAGE METHODS USED HERE
   sessionStorage.getItem()     -> guard + session details
   localStorage.getItem()       -> registered account details
   sessionStorage.removeItem()  -> Logout (removes only the login session)
   localStorage.removeItem()    -> Reset: removes the saved account
   localStorage.clear()         -> Reset: wipes all local data
   sessionStorage.clear()       -> Reset: wipes all session data
   ========================================================================== */

"use strict";

/* --------------------------------------------------------------------------
   Constants & DOM selectors
   -------------------------------------------------------------------------- */
const HOME_USER_KEY = "registeredUser";
const HOME_SESSION_KEY = "loggedInUser";

const navAvatar = document.getElementById("navAvatar");
const navUserName = document.getElementById("navUserName");
const logoutBtn = document.getElementById("logoutBtn");

const welcomeEyebrow = document.getElementById("welcomeEyebrow");
const welcomeHeading = document.getElementById("welcomeHeading");
const welcomeSubtitle = document.getElementById("welcomeSubtitle");
const welcomeAvatar = document.getElementById("welcomeAvatar");

const detailFullName = document.getElementById("detailFullName");
const detailUsername = document.getElementById("detailUsername");
const detailEmail = document.getElementById("detailEmail");
const detailRegisteredAt = document.getElementById("detailRegisteredAt");
const refreshDetailsBtn = document.getElementById("refreshDetailsBtn");
const detailsRefreshedNote = document.getElementById("detailsRefreshedNote");

const sessionUser = document.getElementById("sessionUser");
const sessionLoginTime = document.getElementById("sessionLoginTime");
const sessionId = document.getElementById("sessionId");

const logoutActionBtn = document.getElementById("logoutActionBtn");
const resetDataBtn = document.getElementById("resetDataBtn");
const resetConfirmHost = document.getElementById("resetConfirmHost");

const refreshStorageBtn = document.getElementById("refreshStorageBtn");
const localStorageView = document.getElementById("localStorageView");
const sessionStorageView = document.getElementById("sessionStorageView");
const storageTipBtn = document.getElementById("storageTipBtn");
const storageTip = document.getElementById("storageTip");

// State filled after the access guard passes
let activeSession = null;
let registeredUser = null;

/* --------------------------------------------------------------------------
   Reading browser storage
   -------------------------------------------------------------------------- */
function readSession() {
  const raw = sessionStorage.getItem(HOME_SESSION_KEY); // sessionStorage.getItem()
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
  // A corrupted session must not keep the user "logged in"
  sessionStorage.removeItem(HOME_SESSION_KEY); // sessionStorage.removeItem()
  return null;
}

function readRegisteredUser() {
  const raw = localStorage.getItem(HOME_USER_KEY); // localStorage.getItem()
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

/* --------------------------------------------------------------------------
   Formatting helpers
   -------------------------------------------------------------------------- */
function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function formatDateTime(isoString, fallback) {
  if (!isoString) {
    return fallback || "\u2014";
  }
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return fallback || "\u2014";
  }
  try {
    return date.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
  } catch (error) {
    return date.toLocaleString();
  }
}

function getInitials(fullName) {
  const parts = String(fullName || "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) {
    return "?";
  }
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  const firstLetter = parts[0].charAt(0);
  const lastLetter = parts[parts.length - 1].charAt(0);
  return (firstLetter + lastLetter).toUpperCase();
}

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) {
    return "Good morning";
  }
  if (hour < 17) {
    return "Good afternoon";
  }
  return "Good evening";
}

/* --------------------------------------------------------------------------
   Rendering (textContent + innerHTML, dynamic content)
   -------------------------------------------------------------------------- */
function renderUserDetails() {
  const fullName = (registeredUser && registeredUser.fullName) || activeSession.fullName || activeSession.username;
  const username = (registeredUser && registeredUser.username) || activeSession.username;
  const email = (registeredUser && registeredUser.email) || activeSession.email || "Not available";
  const initials = getInitials(fullName);

  document.title = `${fullName} \u00b7 Home | AuthFlow`;

  // textContent is used for everything that comes from user input / storage
  navUserName.textContent = fullName;
  navAvatar.textContent = initials;
  welcomeAvatar.textContent = initials;
  welcomeEyebrow.textContent = `Login successful \u00b7 ${getGreeting()}`;
  welcomeHeading.textContent = `Welcome back, ${fullName}!`;

  // innerHTML is used for rich formatting - every dynamic value is escaped first
  welcomeSubtitle.innerHTML =
    `You are signed in as <strong>@${escapeHtml(username)}</strong> (${escapeHtml(email)}). ` +
    "This page is protected: opening <code>home.html</code> without an active session in <code>sessionStorage</code> " +
    "redirects straight back to the login page.";

  // Account details (localStorage)
  detailFullName.textContent = fullName;
  detailUsername.textContent = `@${username}`;
  detailEmail.textContent = email;
  detailRegisteredAt.textContent = registeredUser
    ? formatDateTime(registeredUser.registeredAt, "Saved account")
    : "Not available (account record missing)";

  // Session details (sessionStorage)
  sessionUser.textContent = `@${activeSession.username}`;
  sessionLoginTime.textContent = formatDateTime(activeSession.loginTime, "Just now");
  sessionId.textContent = activeSession.sessionId || "\u2014";
}

// Shows what is currently stored - the password is replaced by dots before display
function renderStorageInspector() {
  const localRaw = localStorage.getItem(HOME_USER_KEY); // localStorage.getItem()
  if (localRaw) {
    try {
      const safeCopy = Object.assign({}, JSON.parse(localRaw));
      safeCopy.password = "\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022 (hidden)";
      localStorageView.textContent =
        '// localStorage.getItem("registeredUser")\n' + JSON.stringify(safeCopy, null, 2);
    } catch (error) {
      localStorageView.textContent = '// localStorage.getItem("registeredUser")\n// Value is not valid JSON.';
    }
  } else {
    localStorageView.textContent =
      '// localStorage.getItem("registeredUser") -> null\n// No saved account was found in localStorage.';
  }

  const sessionRaw = sessionStorage.getItem(HOME_SESSION_KEY); // sessionStorage.getItem()
  if (sessionRaw) {
    try {
      sessionStorageView.textContent =
        '// sessionStorage.getItem("loggedInUser")\n' + JSON.stringify(JSON.parse(sessionRaw), null, 2);
    } catch (error) {
      sessionStorageView.textContent = '// sessionStorage.getItem("loggedInUser")\n// Value is not valid JSON.';
    }
  } else {
    sessionStorageView.textContent =
      '// sessionStorage.getItem("loggedInUser") -> null\n// No active login session was found.';
  }
}

/* --------------------------------------------------------------------------
   Logout - PROPERTY WAY (logoutBtn.onclick = logoutUser)
   -------------------------------------------------------------------------- */
function logoutUser() {
  // Remove ONLY the login session. The registered account stays in localStorage,
  // so the user can log in again on the login page.
  sessionStorage.removeItem(HOME_SESSION_KEY); // sessionStorage.removeItem()

  // Navigate back to the login page with a friendly message flag
  window.location.href = "login.html?loggedOut=1";
}

/* --------------------------------------------------------------------------
   Reset all local data - create / remove elements + storage methods
   -------------------------------------------------------------------------- */
function showResetConfirm() {
  // Never create a second panel if one is already open
  if (document.getElementById("resetConfirmPanel")) {
    return;
  }

  // CREATE the confirmation panel and its children with document.createElement()
  const panel = document.createElement("div");
  panel.className = "confirm-panel";
  panel.id = "resetConfirmPanel";
  panel.setAttribute("role", "alertdialog");
  panel.setAttribute("aria-labelledby", "resetConfirmTitle");
  panel.setAttribute("aria-describedby", "resetConfirmText");

  const title = document.createElement("p");
  title.className = "confirm-title";
  title.id = "resetConfirmTitle";
  title.textContent = "Delete the saved account and session?";

  const text = document.createElement("p");
  text.className = "confirm-text";
  text.id = "resetConfirmText";
  text.textContent =
    "This removes the registered account from localStorage and the login session from sessionStorage. " +
    "You will be taken to the registration page and will need to register again.";

  const actions = document.createElement("div");
  actions.className = "confirm-actions";

  const confirmBtn = document.createElement("button");
  confirmBtn.type = "button";
  confirmBtn.className = "btn btn-danger btn-sm";
  confirmBtn.id = "confirmResetBtn";
  confirmBtn.textContent = "Yes, reset everything";

  const cancelBtn = document.createElement("button");
  cancelBtn.type = "button";
  cancelBtn.className = "btn btn-ghost btn-sm";
  cancelBtn.id = "cancelResetBtn";
  cancelBtn.textContent = "Cancel";

  actions.appendChild(confirmBtn);
  actions.appendChild(cancelBtn);
  panel.appendChild(title);
  panel.appendChild(text);
  panel.appendChild(actions);

  // APPEND the panel to the page
  resetConfirmHost.appendChild(panel);

  // addEventListener (click) on the dynamically created buttons
  confirmBtn.addEventListener("click", confirmResetAllData);
  cancelBtn.addEventListener("click", hideResetConfirm);

  confirmBtn.focus();
}

// REMOVE the confirmation panel from the DOM when the user cancels
function hideResetConfirm() {
  const panel = document.getElementById("resetConfirmPanel");
  if (panel) {
    panel.remove();
    resetDataBtn.focus();
  }
}

function confirmResetAllData() {
  // 1. localStorage.removeItem(): delete the specific registration record
  localStorage.removeItem(HOME_USER_KEY);
  // 2. sessionStorage.removeItem(): end the active login session
  sessionStorage.removeItem(HOME_SESSION_KEY);
  // 3. localStorage.clear(): wipe anything else stored for this site
  localStorage.clear();
  // 4. sessionStorage.clear(): wipe anything else stored for this tab
  sessionStorage.clear();

  // Send the user to the registration page with an information message
  window.location.href = "register.html?reset=1";
}

/* --------------------------------------------------------------------------
   Refresh buttons
   -------------------------------------------------------------------------- */
function handleRefreshDetails() {
  // Re-read both storages and re-render the page
  const session = readSession();
  if (!session) {
    window.location.replace("login.html");
    return;
  }
  activeSession = session;
  registeredUser = readRegisteredUser();
  renderUserDetails();
  renderStorageInspector();

  detailsRefreshedNote.textContent = "Details reloaded from browser storage.";
  refreshDetailsBtn.disabled = true;
  refreshDetailsBtn.textContent = "Reloaded";
  window.setTimeout(() => {
    refreshDetailsBtn.disabled = false;
    refreshDetailsBtn.textContent = "Reload details from storage";
  }, 1400);
}

function handleRefreshStorage() {
  renderStorageInspector();

  refreshStorageBtn.disabled = true;
  refreshStorageBtn.textContent = "Refreshed";
  window.setTimeout(() => {
    refreshStorageBtn.disabled = false;
    refreshStorageBtn.textContent = "Refresh view";
  }, 1200);
}

/* --------------------------------------------------------------------------
   Storage tip - ATTRIBUTE WAY: onclick="showStorageTip()" in home.html
   -------------------------------------------------------------------------- */
function showStorageTip() {
  const isCurrentlyHidden = storageTip.hidden;

  if (isCurrentlyHidden) {
    // Static, trusted HTML explaining the difference (innerHTML)
    storageTip.innerHTML =
      "<strong>localStorage</strong> keeps data until it is explicitly removed or the browser data is cleared &mdash; used here for the registered account." +
      "<ul>" +
      "<li><code>setItem()</code> saves a key/value pair, <code>getItem()</code> reads it, <code>removeItem()</code> deletes one key and <code>clear()</code> deletes everything.</li>" +
      "<li><strong>sessionStorage</strong> keeps data only for the current tab and is cleared when the tab or browser closes &mdash; used here for the login session.</li>" +
      "<li>Both store strings only, which is why objects are converted with <code>JSON.stringify()</code> and restored with <code>JSON.parse()</code>.</li>" +
      "</ul>";
  }

  storageTip.hidden = !isCurrentlyHidden;
  storageTipBtn.setAttribute("aria-expanded", String(isCurrentlyHidden));
  storageTipBtn.textContent = isCurrentlyHidden
    ? "Hide the localStorage vs sessionStorage explanation"
    : "LocalStorage vs sessionStorage \u2014 what is the difference?";
}

/* --------------------------------------------------------------------------
   Keyboard event - Escape closes the reset confirmation panel
   -------------------------------------------------------------------------- */
function handleGlobalKeydown(event) {
  if (event.key === "Escape" && document.getElementById("resetConfirmPanel")) {
    hideResetConfirm();
  }
}

/* --------------------------------------------------------------------------
   Page initialisation + ACCESS GUARD
   -------------------------------------------------------------------------- */
function initHomePage() {
  // 1. ACCESS GUARD: is there an active login session in sessionStorage?
  activeSession = readSession(); // sessionStorage.getItem("loggedInUser")
  if (!activeSession) {
    // Not logged in -> redirect to login.html. Protected content never becomes visible.
    window.location.replace("login.html");
    return;
  }

  // 2. Load the registered account from localStorage (may be missing)
  registeredUser = readRegisteredUser();

  // 3. Reveal the protected page by removing the "auth-pending" class
  document.body.classList.remove("auth-pending");

  // 4. Fill the page with the stored details
  renderUserDetails();
  renderStorageInspector();

  // ----- PROPERTY WAY handlers -----
  logoutBtn.onclick = logoutUser; // CLICK event

  // MOUSE events (mouseover / mouseout) toggling a highlight class
  logoutBtn.onmouseover = function () {
    logoutBtn.classList.add("is-hovered");
  };
  logoutBtn.onmouseout = function () {
    logoutBtn.classList.remove("is-hovered");
  };
  resetDataBtn.onmouseover = function () {
    resetDataBtn.classList.add("is-hovered");
  };
  resetDataBtn.onmouseout = function () {
    resetDataBtn.classList.remove("is-hovered");
  };

  // ----- addEventListener handlers -----
  logoutActionBtn.addEventListener("click", logoutUser);            // CLICK event
  resetDataBtn.addEventListener("click", showResetConfirm);         // CLICK event
  refreshDetailsBtn.addEventListener("click", handleRefreshDetails); // CLICK event
  refreshStorageBtn.addEventListener("click", handleRefreshStorage); // CLICK event
  document.addEventListener("keydown", handleGlobalKeydown);        // KEYBOARD event
}

initHomePage();
