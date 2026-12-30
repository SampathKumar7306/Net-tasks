# Employee Management System (Angular 22)

A role-based Employee Management application built with **Angular 22** (standalone components, no `NgModule`) and **Bootstrap 5.3**. It demonstrates authentication with `localStorage`, protected routes using functional `CanActivateFn` guards, structural directives (`*ngIf`, `*ngFor`, `ngSwitch`) and working Add / Edit / Delete employee management.

> This is the Day 12 task: *Angular – Protected Routes and Structural Directives*.

---

## Demo credentials

| Role     | Email               | Password       | Landing page            |
| -------- | ------------------- | -------------- | ----------------------- |
| ADMIN    | `admin@gmail.com`    | `Admin@123`    | `/admin/dashboard`      |
| EMPLOYEE | `employee@gmail.com` | `Employee@123` | `/employee/dashboard`   |

The Login page also has **"Demo credentials"** buttons that auto-fill the form for convenience.

---

## Features

### Authentication & session
- `AuthService` validates credentials against the static accounts above.
- On successful login it stores the user as JSON in `localStorage` under **`authUser`** (`{ name, email, role }`) and the role under **`role`**.
- Session survives a page refresh: the service re-reads and validates `authUser` from `localStorage` on startup.
- **Logout** (header button) removes both keys, clears the in-memory signal and navigates to `/login`; protected pages can no longer be opened.
- After login: `ADMIN` → `/admin/dashboard`, `EMPLOYEE` → `/employee/dashboard`.
- Opening `/login` while already logged in shows a "You are already logged in" card with shortcuts to the dashboard or to logout.

### Routes and guard behaviour

| Route                   | Access        | Guard result                                                                 |
| ----------------------- | ------------- | ---------------------------------------------------------------------------- |
| `/login`                | Public        | Always accessible                                                            |
| `/admin/dashboard`      | Admin only    | Guest → `/login`; Employee → `/unauthorized`; Admin → allowed                |
| `/admin/employees`      | Admin only    | Guest → `/login`; Employee → `/unauthorized`; Admin → allowed                |
| `/employee/dashboard`   | Employee only | Guest → `/login`; Admin → `/unauthorized`; Employee → allowed                |
| `/unauthorized`         | Public        | Shows 403 message + links back to the user's dashboard / login               |
| `/` (empty path)        | Public        | Redirects to `/login`                                                        |
| `**` (wildcard)         | Public        | Redirects to `/login`                                                        |

Guards live in `src/app/guards/auth.guard.ts`:

- **`authGuard`** – returns `true` when a user is logged in, otherwise returns `router.createUrlTree(['/login'])`.
- **`roleGuard`** – reads the required roles from `route.data['role']`:
  - not authenticated → `/login`
  - authenticated but role not in `route.data.role` → `/unauthorized`
  - authenticated and allowed → `true`

Both guards are attached to every protected route: `canActivate: [authGuard, roleGuard], data: { role: ['ADMIN'] }`.

### Role-based navigation (Header)
- `*ngIf` shows **Login** when logged out and the user chip + **Logout** button when logged in.
- Admin sees **Admin Dashboard** and **Employees** links; Employee sees **Employee Dashboard**.
- Mobile navbar collapse is toggled through a signal (no Bootstrap JS required).

### Admin Dashboard (`/admin/dashboard`)
- Welcome banner with the admin's name and e-mail.
- Summary cards: total employees, active, on leave, departments, plus total monthly payroll.
- Reusable `EmployeeList` with the full employee table and **Add**, **Edit** and **Delete** buttons.
  - **Add** opens the inline form on the Manage Employees page.
  - **Edit** opens the Manage Employees page with that employee pre-filled.
  - **Delete** asks for confirmation and removes the employee (the list updates everywhere).

### Manage Employees (`/admin/employees`)
- Inline Bootstrap form to **Add** a new employee or **Edit** an existing one (name, email, department, designation, salary, status, joining date) with validation (required fields, e-mail format, duplicate e-mail check, salary > 0).
- **Delete** with confirmation, success alert messages, and the shared employee list underneath.

### Employee Dashboard (`/employee/dashboard`)
- Welcome message with the employee's name.
- Profile card loaded from the static employee record matching the logged-in e-mail (`employee@gmail.com` → **Rahul Sharma**, Software Engineer, Engineering).
- **Assigned tasks** (5 for Rahul, 2 each for Priya and Meera) rendered with `*ngFor`; each task shows title, description, priority badge, due date and a **status badge rendered with `ngSwitch`**:
  - `Pending` → `bg-warning text-dark`
  - `In Progress` → `bg-info text-dark`
  - `Completed` → `bg-success`
- Task summary badges + overall completion progress bar.

### Unauthorized page (`/unauthorized`)
- 403 "Access Denied" explanation, showing the current user's e-mail and role.
- Smart action buttons: "Go to My Dashboard" (uses the logged-in role) or "Logout & login with another account"; guests see "Go to Login".

### Header & Footer
- Header and footer wrap every page (`app-header` + `<router-outlet />` + `app-footer` in `app.html`).
- Footer shows copyright and contact details.

---

## Project structure

```
src/app/
├── app.ts / app.html / app.css        # Root shell: header + router-outlet + footer
├── app.routes.ts                      # Routes with authGuard + roleGuard
├── app.config.ts                      # provideRouter(routes)
├── guards/
│   └── auth.guard.ts                  # authGuard & roleGuard (CanActivateFn)
├── models/
│   └── employee.model.ts              # AuthUser, Employee, TaskItem, statuses
├── data/
│   └── employees.ts                   # Static users, credentials, 7 employees + tasks
├── services/
│   ├── auth.service.ts                # Login / logout / localStorage session
│   └── employee.service.ts            # Signal based employee store (CRUD)
└── components/
    ├── header/                        # Bootstrap navbar, role-based links
    ├── footer/                        # Copyright + contact
    ├── login/                         # FormsModule [(ngModel)] login form
    ├── admin-dashboard/               # Stats + EmployeeList + actions
    ├── admin-employees/               # Inline Add/Edit form + list
    ├── employee-list/                 # Reusable table (@Input employees, @Output add/edit/delete)
    ├── employee-dashboard/            # Profile card + tasks + ngSwitch badges
    └── unauthorized/                  # 403 page
```

---

## Angular concepts used

| Concept | Where |
| ------- | ----- |
| Standalone components (`imports` array), `templateUrl`, `styleUrl` | All components |
| `CanActivateFn` functional guards, `Router.createUrlTree` | `guards/auth.guard.ts` |
| `inject()`, `signal()`, `computed()` | Services, dashboards, header |
| `FormsModule` + `[(ngModel)]` | Login, employee form |
| `CommonModule` + `*ngIf` / `*ngFor` / `ngSwitch` | Header, login, dashboards, employee list |
| `ngClass` | Status badges, avatar role badge |
| Built-in pipes `currency` (INR) and `date` | Salary, joining/due dates |
| `@Input()` / `@Output()` + `EventEmitter` | `EmployeeList` |
| Bootstrap 5 | Navbar, grid, cards, tables, forms, buttons, badges, alerts, progress bars |

---

## How to run

Dependencies are already installed (the `node_modules` junction points to the shared packages, including `bootstrap` 5.3.9, which is registered in `angular.json`).

```bash
# start the dev server
npm start
# or
npx ng serve
```

Open `http://localhost:4200/`.

```bash
# production build (output in dist/employee-management/browser)
npm run build
```

### Try the role guards
1. Open `/admin/dashboard` while logged out → redirected to `/login`.
2. Login as `employee@gmail.com` / `Employee@123`, then open `/admin/dashboard` → redirected to `/unauthorized`.
3. Click **Go to My Dashboard** → returns to `/employee/dashboard`.
4. Logout, login as `admin@gmail.com` / `Admin@123`, then open `/employee/dashboard` → `/unauthorized`.
5. Logout and try a protected URL again → redirected to `/login`.
