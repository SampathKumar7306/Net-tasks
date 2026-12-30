# Student App (Angular Fundamentals)

A beginner-friendly Angular application created for the **Day 10 - Angular Fundamentals** practice task.
It demonstrates how to create components with the Angular CLI, integrate them into the root component and
style them with clean, responsive CSS.

The default Angular welcome page has been completely replaced with a custom **Header**, **Home** and **Footer** layout.

## Tech Stack

| Technology | Version |
| --- | --- |
| Angular | 22.3.x (standalone components, no `NgModule`) |
| TypeScript | 6.0.x |
| Bootstrap | 5.3.x (CSS only, loaded globally via `angular.json`) |
| Angular CLI | 22.3.x |

## Components

| Component | Selector | Files | Responsibility |
| --- | --- | --- | --- |
| **Header** | `app-header` | `src/app/components/header/` | Displays the application name ("Student App"), a graduation-cap logo, navigation links (Home, Features, Why Angular) and a link to the official Angular docs. |
| **Home** | `app-home` | `src/app/components/home/` | Displays the welcome message and a short introduction to Angular: a hero section with a code preview card, feature cards, "Why Angular?" highlights and a "next steps" callout. |
| **Footer** | `app-footer` | `src/app/components/footer/` | Displays copyright information (`(c) <current year> Student App`), quick links and the tech stack used. |

### How the components are integrated

The root component (`src/app/app.ts`) imports the three components and renders them in `src/app/app.html`:

```html
<div class="app-shell">
  <app-header></app-header>
  <main class="app-main">
    <app-home></app-home>
  </main>
  <app-footer></app-footer>
</div>
```

- `src/app/app.css` makes the shell a full-height flex column so the footer always sits at the bottom of the page.
- Header and Footer are separate components with their own encapsulated styles (`header.css`, `footer.css`).
- The Home component uses Angular's built-in control flow (`@for`) to render feature cards, highlights and checklists from arrays defined in `home.ts`.
- Routing is **not required** for this task, so navigation in the header uses simple in-page anchor links (`#home`, `#features`, `#why-angular`).

## Project Structure

```text
Day-10-student-app/
├── public/
│   └── favicon.ico
├── src/
│   ├── app/
│   │   ├── components/
│   │   │   ├── header/  header.ts | header.html | header.css
│   │   │   ├── home/    home.ts   | home.html   | home.css
│   │   │   └── footer/  footer.ts | footer.html | footer.css
│   │   ├── app.ts        (root component - imports Header, Home, Footer)
│   │   ├── app.html      (root template)
│   │   ├── app.css
│   │   ├── app.config.ts
│   │   └── app.routes.ts
│   ├── index.html        (page title: "Student App | Angular Fundamentals")
│   ├── main.ts           (bootstraps the standalone App component)
│   └── styles.css        (global styles and shared helpers)
├── angular.json
├── package.json
└── README.md
```

## Getting Started

### Prerequisites

- Node.js 20+ and npm (verified with Node.js 26.x and npm 11.x)
- Angular CLI 22.x (optional - the local CLI from `node_modules` is used by the npm scripts)

### Install dependencies (fresh clone only)

```bash
npm install
```

> This repository folder already has dependencies installed, so this step is only needed after a fresh clone.

### Run the development server

```bash
npm start
# or
ng serve
```

Open your browser at [http://localhost:4200/](http://localhost:4200/). The app reloads automatically whenever you change a source file.

### Build for production

```bash
npm run build
# or
ng build
```

The production bundle is written to `dist/student-app/` and should build with zero errors.

## What You Will See

1. **Header** - sticky gradient bar with the application name, navigation links and an Angular Docs button.
2. **Home** - a hero with a welcome message and code example, four feature cards (Components, Templates, Data Binding, Routing), a "Why Angular?" section and a callout with CLI commands.
3. **Footer** - copyright line, quick links and the list of technologies used.

The layout is responsive: cards stack on small screens, the header wraps neatly and typography scales with the viewport.
