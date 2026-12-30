# Day 04 — JavaScript Fundamentals

## Student Information Management Application

A vanilla JavaScript application that demonstrates the fundamentals of the language — **tokens, variables, hoisting, data types and array built-in functions** — using student-related examples. The browser page (`index.html`) presents every concept clearly, while the external `script.js` prints the complete, commented, before/after output with `console.log()`.

> **No frameworks or libraries.** HTML5, CSS3 and plain JavaScript only.

---

## Project structure

```
Day-04-JavaScript-Fundamentals/
│
├── index.html                  # Presentation page (loads style.css and script.js)
├── style.css                   # Page styling (responsive, no frameworks)
├── script.js                   # All JavaScript concepts + console.log() output
├── PROFILE-README-TEMPLATE.md  # GitHub Profile README to copy to your GitHub profile repo (Requirement 6)
└── README.md                   # This file
```

---

## How to open and view the output

### Option 1 — Browser (recommended, this is the deliverable)

1. Open `index.html` in Chrome, Edge or Firefox (double-click it, or right-click → *Open with*).
2. Press **F12** (or **Ctrl + Shift + J**) to open Developer Tools and select the **Console** tab.
3. Refresh the page with **F5** so the complete output is visible from the top.

The page itself explains each concept (tokens, `var`/`let`/`const`, hoisting, data types and all 16 array methods). The actual JavaScript results are printed in the console, as required by the task.

> In browsers, arrays and objects are shown as expandable previews. In Node.js the same values are printed inline — the data is identical.

### Option 2 — Node.js (quick verification)

`script.js` does not use the DOM, so it can also be executed directly from a terminal:

```bash
cd Day-04-JavaScript-Fundamentals
node --check script.js   # syntax check
node script.js           # prints the full output of all 5 sections
```

---

## What each section demonstrates

| Section | Requirement | Where in `script.js` | Highlights |
| --- | --- | --- | --- |
| 1 | JavaScript Introduction & Tokens | `SECTION 1` | Identifiers, keywords, literals (number, string, template, boolean, null, array, object, BigInt), operators (arithmetic, assignment, comparison, logical, unary, ternary, string), separators, single-line and multi-line comments. |
| 2 | Variables | `SECTION 2` | `var` (function-scoped, redeclaration + reassignment), `let` (block-scoped, reassignment allowed, redeclaration → `SyntaxError`), `const` (no reassignment → `TypeError`, no redeclaration, must be initialised, object mutation is still allowed), comparison table. |
| 3 | Hoisting | `SECTION 3` | Separate functions for `var` (hoisted as `undefined`), `let` (TDZ → `ReferenceError` caught with `try…catch`) and `const` (TDZ → `ReferenceError` caught with `try…catch`), plus function-declaration hoisting as a bonus. |
| 4 | Data Types | `SECTION 4` | Number, String, Boolean, Undefined, Null, BigInt, Symbol and Object with student values and `typeof` output (including the `typeof null === "object"` quirk and `Array.isArray()`). |
| 5 | Arrays & built-in functions | `SECTION 5` | A frozen array of 10 student names; before/after output for all 16 methods; every mutating method runs on a copy so the original roster is verified unchanged at the end. |

### Array methods covered (with before/after output)

| Mutating (run on a copy) | Non-mutating / search | Iterating (callbacks) |
| --- | --- | --- |
| `push()` — add to end, returns new length | `slice()` — copy a portion `[start, end)` | `forEach()` — print the roll list |
| `pop()` — remove last, returns it | `indexOf()` — first index or `-1` | `map()` — build 10 student ID cards |
| `shift()` — remove first, returns it | `includes()` — exact match → `true`/`false` | `filter()` — names starting with “A”, names with ≥ 11 letters |
| `unshift()` — add to start, returns new length | `join()` — names into a string | `find()` — first match or `undefined` |
| `splice()` — remove 2 at index 3, insert 2 new names | `concat()` — merge with `newAdmissions` | |
| `reverse()` — reverse the order | | |
| `sort()` — A→Z, Z→A (comparator), numeric sort | | |

Each method is labelled in the console with its own heading, a short explanation, `Before`, the return value, and `After`.

### Why the script never stops early

Some behaviours cannot be written inline without breaking the whole file (for example, accessing a `let` before its declaration or redeclaring a `const`). The script handles this safely:

- `let` / `const` **TDZ access** happens inside separate functions and is wrapped in `try…catch`, so the `ReferenceError` is logged as a normal line.
- **Redeclaration** syntax errors are demonstrated with `new Function("…")`, which compiles the snippet separately and lets `try…catch` display the `SyntaxError`.
- `const` **reassignment** throws a `TypeError` and is also caught and logged.

Result: all five sections always run to completion and finish with `ALL SECTIONS EXECUTED SUCCESSFULLY`.

---

## Requirement 6 — GitHub Profile README

The task asks for a professional GitHub profile README on your GitHub profile. Your real GitHub profile cannot be changed from this project folder, so the complete, ready-to-copy profile README is provided here as:

**[`PROFILE-README-TEMPLATE.md`](./PROFILE-README-TEMPLATE.md)** — this is the file to copy to your GitHub **profile repository**.

### How to publish it (2 minutes)

1. On GitHub, create a **new public repository** named **exactly the same as your GitHub username** (for example `github.com/YOUR_GITHUB_USERNAME/YOUR_GITHUB_USERNAME`). GitHub shows a special notice that this repository is a “✨ special repository” — that is the profile README repo.
2. Add a file named `README.md` to that repository.
3. Copy the content of `PROFILE-README-TEMPLATE.md` (everything after the instruction comment at the top) into that `README.md`.
4. Replace the placeholders with your real details:

   | Placeholder | Replace with |
   | --- | --- |
   | `YOUR_GITHUB_USERNAME` | Your GitHub username (used in stats cards, links and badges) |
   | `YOUR_FULL_NAME` | Your full name (banner, typing text, About Me) |
   | `YOUR_JOB_TITLE` | e.g. `Full Stack Developer` / `Frontend Developer` |
   | `YOUR_LOCATION` | Your city / country |
   | `YOUR_LINKEDIN_USERNAME` | Your LinkedIn profile slug |
   | `YOUR_EMAIL@example.com` | Your professional email address |
   | `YOUR_PORTFOLIO_URL` | Your portfolio URL |
   | `YOUR_TWITTER_HANDLE`, `YOUR_INSTAGRAM_HANDLE` | Your social media handles |
   | `YOUR_REPO_1`, `YOUR_REPO_2`, `YOUR_REPO_3` | The actual repository names of the three highlighted projects |

5. Commit the file and open your GitHub profile — the README appears above your pinned repositories.

### Sections included in the profile README

| Requirement | Included in `PROFILE-README-TEMPLATE.md` |
| --- | --- |
| Professional introduction banner | Animated wave banner (capsule-render) + typing SVG + profile views / followers / stars badges |
| About Me | Introduction, technical interests, what I am learning, career goals, fun fact, plus a JavaScript-style `developer` object |
| Technical Skills | Grouped `shields.io` skill badges: Programming Languages, Frontend, Backend, Databases and Tools |
| GitHub Statistics | Stats card (total commits, repositories, stars, PRs, issues), most-used languages card, contribution activity graph |
| GitHub Streak | Streak stats card (current streak, longest streak, total contributions) |
| Repository Highlights | 3 repositories with pin cards, links, descriptions and tech stack — Student Information Management, User Authentication Application, User Management Dashboard |
| Connect with Me | LinkedIn, GitHub, email, portfolio, X/Twitter and Instagram badges + text links |
| Clean, mobile-friendly design | Centered badge layouts using `<div align="center">`, short sections, headings and icons |

> The statistics, streak, activity and pin cards are rendered by public community services (`github-readme-stats`, `streak-stats.demolab.com`, `github-readme-activity-graph`, `capsule-render`). They work automatically once `YOUR_GITHUB_USERNAME` is replaced with a real username; if a card is temporarily rate-limited, reload the page.

---

## Verification

Run from inside `Day-04-JavaScript-Fundamentals`:

```bash
node --check script.js
node script.js
```

| Check | Result |
| --- | --- |
| `node --check script.js` | ✅ Syntax OK (exit code 0) |
| `node script.js` | ✅ Runs all 5 sections without errors (exit code 0) and ends with `ALL SECTIONS EXECUTED SUCCESSFULLY` |
| Final array check | ✅ `originalStudents` still has 10 names in the original order after all 16 methods (`Unchanged after every operation -> true`) |
| Hoisting section | ✅ `var` prints `undefined` before declaration; `let` and `const` print caught `ReferenceError`s and continue |
| HTML ↔ JS links | ✅ `index.html` loads `style.css`, `script.js` and links to `README.md` / `PROFILE-README-TEMPLATE.md` |

### Sample output (excerpt from `node script.js`)

```text
SECTION 3 : HOISTING
[3.1] var hoisting:
  Value BEFORE the declaration line: undefined (no error, because var is hoisted as undefined)
  Value AFTER the declaration line : Aarav Sharma
[3.2] let hoisting (Temporal Dead Zone):
  Value BEFORE the declaration line -> ReferenceError: Cannot access 'hoistedStudentBranch' before initialization
  Value AFTER the declaration line : CSE
[3.3] const hoisting (Temporal Dead Zone):
  Value BEFORE the declaration line -> ReferenceError: Cannot access 'hoistedStudentId' before initialization
  Value AFTER the declaration line : STU-2026-101

--- filter() : keeps only the students who satisfy a condition (new array) ---
  Students whose name starts with 'A': [ 'Aarav Sharma', 'Ananya Iyer', 'Arjun Nair' ] | count: 3
  Students with at least 11 letters (excluding the space): [ 'Aarav Sharma', 'Vivaan Reddy', 'Ishita Verma' ] | count: 3

ALL SECTIONS EXECUTED SUCCESSFULLY
Tokens | Variables | Hoisting | Data Types | Array Methods
```

---

## Notes / limitations

- The application is deliberately console-driven, as required by the task (“Display outputs using `console.log()`”). The HTML page is the presentation/summary layer and does not duplicate the logic.
- `console.log` formatting of arrays/objects differs slightly between browsers (expandable previews) and Node.js (inline output); the values are the same.
- The profile README is a template with placeholders because the student's real GitHub account and personal details are not available inside this project. Copy it to the `USERNAME/USERNAME` repository and fill in the placeholders.
