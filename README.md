# .NET Full Stack Class Tasks (Days 01 - 19)

This repository contains solutions for every class task from **Day 1 to Day 19** of the
`.NET Full Stack Classes` (Day 19 has two separate tasks). Reference material and the
original task descriptions live in `C:\.Net-Full-Stack-Classes` (`Tasks` folder and class
examples); nothing in that reference folder was modified.

Every day folder has its own `README.md` with the design, concept checklist, menu or
page overview, sample input/output and run instructions.

## Repository Layout

```text
.Net-tasks/
├── Day-01-HTML/                     # Task 1-4: HTML only (plus local assets/)
├── Day-02-CSS/                      # Task 1: text/color properties, Task 2: CSS selectors
├── Day-03-Portfolio/                # Responsive portfolio (index.html + style.css + images/)
├── Day-04-JavaScript-Fundamentals/  # index.html, script.js, GitHub profile README template
├── Day-05-User-Authentication/      # register.html, login.html, home.html, css/, js/
├── Day-06-User-Management/          # DummyJSON dashboard: index.html, css/, js/
├── Day-07-TypeScript-OOP/           # Inheritance + polymorphism (TypeScript)
├── Day-08-Online-Shopping/          # TypeScript OOP / generics project
├── Day-09-Employee-Management/      # TypeScript modules / decorators project
├── Day-10-student-app/              # Angular - setup & components
├── Day-11-student-management/       # Angular - routing & reusable components
├── Day-12-employee-management/      # Angular - protected routes & structural directives
├── Day-13-movie-booking-app/        # Angular - directives, pipes & Bootstrap
├── Day-14-tv-series-explorer/       # Angular - HttpClient, DI & custom pipes (TVmaze API)
├── Day-15-hospital-appointment/     # Angular - data binding & template-driven forms
├── Day-16-job-application-portal/   # Angular - reactive forms & custom validators
├── Day-17-BankingManagement/        # C# console - fundamentals, control flow, methods
├── Day-18-VehicleRentalSystem/      # C# console - methods, casting, constructors, OOP
├── Day-19-CourierManagementSystem/  # C# console - inheritance, interfaces, records, exceptions
├── Day-19-HttpResponseHandler/      # C# console - custom exceptions for HTTP status codes
├── .shared-angular/                 # Shared Angular 22 + Bootstrap 5 toolchain (gitignored)
├── .gitignore
└── README.md
```

## Task Index

| Day | Task | Folder | Main deliverables |
|-----|------|--------|-------------------|
| 1 | HTML Fundamentals - Lists & Formatting, Tables, Registration Form, Multimedia | `Day-01-HTML` | 4 HTML-only pages: `task-1-lists.html`, `task-2-table.html`, `task-3-registration-form.html`, `task-4-multimedia.html` (+ `assets/`) |
| 2 | CSS Text Properties & Colors; CSS Selectors | `Day-02-CSS` | `task-1-text-properties-colors.html` + `css/task-1.css`; `task-2-css-selectors.html` + `css/task-2.css` |
| 3 | Responsive Personal Portfolio | `Day-03-Portfolio` | `index.html`, `style.css`, `images/` (profile photo, patterns, 6 project previews) |
| 4 | JavaScript Fundamentals - Student Information Management | `Day-04-JavaScript-Fundamentals` | `index.html`, `script.js`, `style.css`, `PROFILE-README-TEMPLATE.md` (GitHub profile README), `README.md` |
| 5 | User Registration, Login & Home (DOM, events, storage) | `Day-05-User-Authentication` | `register.html`, `login.html`, `home.html`, `css/style.css`, `js/register.js`, `js/login.js`, `js/home.js` |
| 6 | User Management Dashboard (Fetch API + DummyJSON) | `Day-06-User-Management` | `index.html`, `css/style.css`, `js/script.js` |
| 7 | TypeScript Inheritance & Polymorphism | `Day-07-TypeScript-OOP` | `inheritance/*.ts` (single, multilevel, hierarchical, multiple, hybrid), `polymorphism/method-overriding.ts`, `tsconfig.json` |
| 8 | Online Shopping Management System (OOP, namespaces, generics) | `Day-08-Online-Shopping` | TypeScript project: `src/`, `tsconfig.json`, `package.json` |
| 9 | Employee Management (modules, types, decorators) | `Day-09-Employee-Management` | TypeScript project: `src/`, `tsconfig.json`, `package.json` |
| 10 | Angular Setup & Components - `student-app` | `Day-10-student-app` | Angular app with Header, Home and Footer components (Bootstrap CSS) |
| 11 | Angular Routing & Reusable Components - `student-management` | `Day-11-student-management` | Angular app: static, dynamic (`:id`) and query-parameter routing |
| 12 | Angular Protected Routes & Structural Directives - `employee-management` | `Day-12-employee-management` | Role-based Angular app with route guards and `*ngIf`/`*ngFor`/`ngSwitch`/`ngClass`/`ngStyle` |
| 13 | Angular Directives, Pipes & Bootstrap - `movie-booking-app` | `Day-13-movie-booking-app` | Angular + Bootstrap movie ticket booking app with built-in and custom pipes/directives |
| 14 | Angular HTTP Client, DI & Custom Pipes - `tv-series-explorer` | `Day-14-tv-series-explorer` | Angular app calling the TVmaze API |
| 15 | Angular Data Binding & Template-Driven Forms - `hospital-appointment` | `Day-15-hospital-appointment` | Angular hospital appointment booking app |
| 16 | Angular Reactive Forms & Custom Validators - `job-application-portal` | `Day-16-job-application-portal` | Angular job application portal with reactive forms and custom validators |
| 17 | C# Fundamentals, Control Flow & Methods - Banking Management | `Day-17-BankingManagement` | C# console app (menu 1-10 + concept demo 11), `sample-input.txt` |
| 18 | C# Methods, Casting, Constructors & OOP - Vehicle Rental System | `Day-18-VehicleRentalSystem` | C# console app (menu 1-11 + concept demo 12), `sample-input.txt` |
| 19 (Task 1) | C# Inheritance, Interfaces, Modern Types & Exceptions - Courier System | `Day-19-CourierManagementSystem` | C# console app (menu 1-12 + demo options 13-14), `sample-input.txt` |
| 19 (Task 2) | C# Custom Exceptions based on HTTP Status Codes | `Day-19-HttpResponseHandler` | C# console app handling 24 HTTP status codes with 26 custom exception classes, `sample-input.txt` |

## How to Run

### HTML / CSS / JavaScript tasks (Days 1-6)

Open the relevant `.html` file directly in a browser, or serve a folder locally:

```powershell
cd Day-03-Portfolio
# optional: python -m http.server 5500   -> http://localhost:5500/
```

- Day 6 needs an internet connection because it calls `https://dummyjson.com/users`.
- Day 4's `script.js` is pure console output: open `index.html` with DevTools open, or run
  `node script.js`.
- Day 5's three pages share browser storage, so open them through the same origin
  (all via `file://` or all via the local server). Flow: Register -> Login -> Home.

### TypeScript tasks (Days 7-9)

Each project has its own `tsconfig.json`, `package.json` and README.

```powershell
cd Day-08-Online-Shopping
cmd /c "tsc -p tsconfig.json"   # compiles src/ to dist/
node dist/main.js
```

Compiled output for all three days is already present in each `dist/` folder
(`dist/` is gitignored).

### Angular tasks (Days 10-16)

Every Angular project is a standard Angular CLI 22 workspace (Angular 22.3.x, Bootstrap 5.3.9
where required). In this working copy each app's `node_modules` is a junction to the shared
install in `.shared-angular/`, so the commands below work immediately:

```powershell
cd Day-14-tv-series-explorer
npm start            # dev server at http://localhost:4200
npm run build        # production build into dist/
npm test             # unit tests (if you want to run the generated specs)
```

On a fresh clone (where `node_modules` and `.shared-angular` are not committed), run
`npm install` once inside the app folder first.

### C# tasks (Days 17-19)

Requires the .NET SDK (.NET 10, target framework `net10.0`). No NuGet packages are used.

```powershell
cd Day-19-CourierManagementSystem
dotnet build
dotnet run
# or replay the scripted demo:
Get-Content .\sample-input.txt | dotnet run
```

## Verification Status

| Days | What was checked | Result |
|------|------------------|--------|
| 1 | All four pages are HTML-only (no CSS/JS), local asset references resolve, required elements present (4 list types, thead/tbody/tfoot/colgroup/rowspan/colspan, form controls, audio/video/iframe embeds) | Pass |
| 2 | Both pages link their external CSS; both stylesheets exist in `css/` | Pass |
| 3 | Only local files referenced; every class used in `index.html` (97) is styled in `style.css`; CSS braces balanced; all checklist concepts present | Pass |
| 4 | `node --check script.js`; `node script.js` runs to completion (exit 0, 513 console lines) and prints `ALL SECTIONS EXECUTED SUCCESSFULLY` | Pass |
| 5 | `node --check` for all three scripts; every `getElementById` target exists in its page (the one exception, `resetConfirmPanel`, is created by `home.js` itself); storage keys consistent | Pass (static checks; manual browser walkthrough recommended for UI) |
| 6 | `node --check js/script.js` | Syntax pass; live API behaviour needs a browser with internet access |
| 7-9 | `tsc -p tsconfig.json` compiles with exit code 0; compiled `dist/` JavaScript inspected and executed with Node (all exit 0) | Pass |
| 10-16 | `npm run build` completes and produces `dist/` for every app | Pass; some larger apps print initial-bundle size warnings (not errors) |
| 17 | `dotnet build`: 0 warnings, 0 errors; `sample-input.txt` piped run completes and ends with the goodbye message | Pass |
| 18 | `dotnet build`: 0 warnings, 0 errors; piped smoke test across every menu path, then clean replay of `sample-input.txt` | Pass; sample invoice matches the task example (Car, 3 days, 10% -> Rs. 5,310.00) |
| 19 Task 1 | `dotnet build`: 0 warnings, 0 errors; piped smoke test of all menu options including custom-exception re-entry, tracking, billing, status updates, cancellation, statistics and demo options | Pass |
| 19 Task 2 | `dotnet build`: 0 warnings, 0 errors; scripted run of all 24 supported HTTP codes plus an unsupported code | Pass; 4 success, 6 redirection, 9 client-error, 5 server-error, 1 unexpected |

## Notes / Assumptions

- **Day 4 GitHub profile README:** the task asks for a GitHub profile README on the
  student's GitHub profile. Since that is a personal GitHub action outside this repository,
  a complete ready-to-copy profile README is provided at
  `Day-04-JavaScript-Fundamentals/PROFILE-README-TEMPLATE.md` (and documented in that
  folder's README).
- **Extra concept-demo menu options:** Days 17, 18 and 19 (Courier) keep the required menu
  items unchanged (1-10, 1-11 and 1-12 respectively) and append additive demonstration
  options (Day 17: 11; Day 18: 12; Day 19 Courier: 13 and 14) so the mandatory concept
  checklist (type casting, parameter modifiers, overloading, records, tuples, `dynamic`,
  interfaces, exception filters, etc.) can be shown interactively. Each README lists them.
- **Day 19 HTTP Response Handler:** models 24 status codes (2xx, 3xx, 4xx, 5xx) with a
  base `HttpResponseException` hierarchy of 26 exception types; any other code falls back
  to the general handler.
- **Day 6 architecture:** the full user list is fetched once from
  `https://dummyjson.com/users?limit=0` and cached for statistics, department options and
  client-side search/filter/sort (age filters are strictly older than 30 / younger than
  30); plain browsing uses server-side pagination (`limit=10&skip=...`), and a request-ID
  guard prevents stale responses from overwriting newer results.
- **Day 3 portfolio:** uses the pre-existing profile photo and SVG artwork in
  `Day-03-Portfolio/images/`; content (name, projects, achievements) is sample portfolio
  content.
- **Scope:** Days 1-6 use only HTML, CSS and vanilla JavaScript; Days 7-9 use TypeScript;
  Days 10-16 use Angular (plus Bootstrap where the task asks for it); Days 17-19 are C#
  console applications. No backend, database or additional framework is used. Only Days 6
  and 14 call external APIs (DummyJSON and TVmaze), as their tasks require.
- **Repository state:** this working copy is not a git repository, so nothing has been
  committed or pushed. `.gitignore` already excludes `node_modules/`, `.shared-angular/`,
  `dist/`, `bin/`, `obj/`, `.angular/` and logs.
