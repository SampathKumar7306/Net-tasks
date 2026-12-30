# Day 05 – User Registration, Login & Home Page (AuthFlow)

A three-page, framework-free JavaScript application that demonstrates **DOM manipulation,
DOM events, `localStorage` and `sessionStorage`**. Users register an account (saved in
`localStorage`), log in (which creates a session in `sessionStorage`) and land on a
protected home page that redirects unauthenticated visitors back to `login.html`.

## Files

```text
Day-05-User-Authentication/
├── register.html          # Registration form: Full Name, Username, Email, Password, Confirm Password
├── login.html             # Login form: Username, Password
├── home.html              # Protected dashboard: account details, session info, storage inspector
├── css/
│   └── style.css          # Shared responsive styling (no frameworks)
├── js/
│   ├── register.js        # Validation, password strength, localStorage save, redirect to login
│   ├── login.js           # Credential check against localStorage, sessionStorage session, redirect to home
│   └── home.js            # Access guard, renders user + session + storage views, logout / reset
└── README.md
```

## How to Run

Open `register.html` directly in a browser, or serve the folder (recommended so
`localStorage`/`sessionStorage` behave consistently):

```powershell
cd E:\.Net-tasks\Day-05-User-Authentication
# optional: python -m http.server 5500   (then visit http://localhost:5500/register.html)
```

Typical flow: **Register → auto-redirect to Login → Login → auto-redirect to Home → Logout**.

> Note: these pages share the same origin, so always open them through the same method
> (all via `file://` or all via the local server). Storage is per-origin; a registered
> account created under `http://localhost:5500` will not be visible under `file://`.
> This is a front-end classroom demo — credentials are stored in plain text in the
> browser's own storage and are not a production authentication mechanism.

## Storage Keys

| Key | Storage | Written by | Contents |
|-----|---------|-----------|----------|
| `registeredUser` | `localStorage` | `register.js` on successful registration | `{ fullName, username, email, password, registeredAt }` as JSON |
| `loggedInUser` | `sessionStorage` | `login.js` on successful login | `{ username, fullName, loginTime, sessionId }` — **password is never copied** |

## 1. Registration Page (`register.html` + `js/register.js`)

**Fields:** Full Name, Username, Email, Password, Confirm Password, Register button
(plus Reset, a "Fill sample details" helper, and show/hide-password toggles).

**Validation (live on `input`/`blur`, re-checked on submit):**

| Field | Rules |
|-------|-------|
| Full Name | required, at least 3 characters, letters/spaces/`.`/`'`/`-` only, at least two words |
| Username | required, 3–20 characters, starts with a letter, letters/digits/underscore only (`^[A-Za-z][A-Za-z0-9_]{2,19}$`) |
| Email | required, standard `name@domain.tld` pattern |
| Password | required, at least 8 characters, with lower-case, upper-case, digit and special character checks; an error list and a strength meter update as you type |
| Confirm Password | required and must exactly match the Password field |

**Other behaviour:**

- Only one account is kept in this demo: if an account already exists in `localStorage`,
  a notice shows the saved username and explains that registering again will replace it
  (the login page always checks against the latest saved account).
- Captures values with DOM selectors (`getElementById`), creates/removes dynamic error
  elements with `createElement`/`textContent`, and toggles classes for valid/invalid states.
- Inline handlers (`onsubmit="handleRegisterSubmit(event)"`) and property handlers
  (`oninput`, `onblur`, `onmouseover`, `onmouseout`, `onkeyup`) plus `addEventListener`
  are all demonstrated across the three pages.
- On success: `localStorage.setItem("registeredUser", JSON.stringify(newUser))`, a success
  message appears and the page navigates to `login.html?registered=1&username=…`.

## 2. Login Page (`login.html` + `js/login.js`)

- Reads the registered account with `localStorage.getItem("registeredUser")` and compares
  the entered username (trimmed, case-insensitive) and password (exact) against it.
- If no account exists, or credentials do not match, an accessible error message is
  displayed (the form is never submitted to a server).
- If a session already exists in `sessionStorage`, the visitor is automatically
  redirected to `home.html`.
- On valid credentials: `sessionStorage.setItem("loggedInUser", JSON.stringify(session))`
  and navigation to `home.html`. The session stores `username`, `fullName`, `loginTime`
  and a generated `sessionId` — never the password.
- Also demonstrates: pre-filling the username after registration (`?registered=1`),
  Caps Lock warning (`keyup` event), show/hide password, username existence hint,
  mouseover/mouseout button effects and form reset.
- Corrupt or unavailable storage is handled gracefully with `try/catch` and user-friendly
  messages.

## 3. Protected Home Page (`home.html` + `js/home.js`)

- **Access guard:** `sessionStorage.getItem("loggedInUser")` is checked on load. Without a
  session the page immediately calls `window.location.replace("login.html")`; the body
  starts hidden (`auth-pending`) so protected content never flashes.
- **Displays dynamic content:** greeting heading/subtitle, avatar initials, full name,
  username, email, registration date/time, login time and session ID — using
  `textContent`, `innerHTML` and `classList`.
- **Storage inspector:** two `<pre>` panels show the live `localStorage` and
  `sessionStorage` contents (with a Refresh button and a Reload-details-from-storage
  button), so you can see storage change as you use the app.
- **Logout** (`sessionStorage.removeItem("loggedInUser")`): ends the session, then
  returns to `login.html`; the registered account stays saved, so you can log in again.
- **Reset all local data:** creates a confirmation panel dynamically
  (`document.createElement`, `appendChild`, `removeChild`), then on confirm calls
  `localStorage.removeItem`, `localStorage.clear()`, `sessionStorage.removeItem` and
  `sessionStorage.clear()`, and redirects to `register.html`. `Escape` cancels the panel.
- **Events demonstrated:** click (`onclick` property and `addEventListener`), submit,
  input, blur, keyup, keydown (global `Escape`), mouseover/mouseout, plus the inline
  attribute way (`onclick="showStorageTip()"` on the storage tip button).
- Opening `home.html` directly without logging in redirects to `login.html`, satisfying
  "prevent users from accessing the home page without logging in".

## Task Requirements → Implementation

| Requirement (`day5-task.md`) | Implementation |
|------------------------------|----------------|
| Registration form with Full Name, Username, Email, Password, Confirm Password, Register button | `register.html` |
| Capture details with DOM selectors, validate fields, check password match | `register.js` (`getElementById`, pattern/length checks, `validateConfirmPassword`) |
| Store registered user in `localStorage` | `localStorage.setItem(STORAGE_KEY, JSON.stringify(newUser))` |
| Navigate to `login.html` after registration | `window.location.href = "login.html?registered=1&..."` |
| Success and error messages | Form message area + per-field inline messages |
| Login form with Username, Password, Login button | `login.html` |
| Validate against `localStorage`, navigate to `home.html` on success, error otherwise | `login.js` `handleLoginSubmit` |
| Prevent access to home without login | `home.js` `initHomePage` guard + `sessionStorage` session |
| Logout clears session and returns to login | `logoutUser()` in `home.js` |
| DOM manipulation, DOM events, `localStorage` and `sessionStorage` | `createElement`/`appendChild`/`remove`, inline + property + `addEventListener` events, both storages |

## Verification

- `node --check` passes for `js/register.js`, `js/login.js` and `js/home.js`.
- Every `getElementById(...)` target used by the scripts exists in its HTML page (the only
  runtime-created id, `resetConfirmPanel`, is created by `home.js` itself).
- Storage keys are consistent across all three scripts (`registeredUser`,
  `loggedInUser`).
