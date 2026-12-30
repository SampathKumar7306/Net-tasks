# City Care Hospital — Appointment Booking Application

An Angular 22 (standalone components) hospital appointment booking app built for the **Day 15 task: Angular Data Binding, Template-Driven Forms and Component Communication**.

The app uses **template-driven forms only** (`FormsModule`, `ngModel`, `ngForm`) — there are no reactive forms anywhere in the project. The UI is styled with **Bootstrap 5.3** and works on desktop, tablet and mobile.

> This is a front-end only demo: appointments are stored in an in-memory array in the parent component, so data resets when the page is refreshed. No backend or database is used.

---

## Features

- **Header** — Bootstrap navbar with the hospital name rendered via interpolation, `RouterLink` navigation (`Home`, `Appointments`, `Book Now`) and `RouterLinkActive` highlighting. The mobile menu is toggled with an Angular event binding.
- **Home (`/home`)** — hospital introduction via interpolation, hospital illustration via property binding (`[src]` / `[alt]`), key statistics, services cards, "Why Choose Us" section, and **Book Appointment** buttons that navigate to `/appointments` using `Router.navigate()` on click.
- **Appointments (`/appointments`)** — parent page that owns the `appointments` array and coordinates the form, list and summary:
  - Adds newly booked appointments with an auto-generated `id` and status `Confirmed` (newest first).
  - Cancels appointments by marking the matching record `Cancelled` (immutable array updates).
  - **Clear Appointment Form** and **Focus Patient Name** buttons call public child methods through `@ViewChild(AppointmentForm)`.
- **Appointment Form** — template-driven form with live validation feedback, dynamic doctor dropdown, live "Booking for: …" preview, success alert, and automatic reset after a valid submission.
- **Appointment List** — search by patient name and filter by department (both two-way bound with `[(ngModel)]`), "No Appointments Found" alert when nothing matches, and reusable appointment cards.
- **Appointment Card** — reusable presentational card showing all appointment details, a status badge coloured with `ngClass`, and a Cancel button disabled when the appointment is already cancelled.
- **Appointment Summary** — three Bootstrap cards showing Total, Confirmed and Cancelled counts that update automatically via getters whenever the input array changes.
- **Footer** — hospital contact details, quick links and dynamic copyright year; stays visible on every page along with the header.

---

## Form Validations (Appointment Form)

| Field | Control | Validation |
|---|---|---|
| Patient Name | `input[type=text]` | `required`, `minlength="3"` |
| Email | `input[type=email]` | `required`, `email` |
| Phone Number | `input[type=tel]` | `required`, `pattern="[0-9]{10}"` (exactly 10 digits) |
| Age | `input[type=number]` | `required`, `min="1"`, `max="120"` |
| Gender | radio buttons (`name="gender"`) | `required` (Male / Female / Other) |
| Department | `select` | `required` — General Medicine, Cardiology, Dermatology, Orthopedics, Neurology |
| Doctor Name | `select` | `required`; options depend on the selected department, and the doctor resets whenever the department changes |
| Appointment Date | `input[type=date]` | `required`, `[min]="today"` plus the custom `appNoPastDate` validator (rejects past dates with a `pastDate` error) |
| Appointment Time | `input[type=time]` | `required` |
| Reason for Visit | `textarea` | `required`, `minlength="10"` |
| Terms and Conditions | `input[type=checkbox]` | `required` (must be checked) |

Form UX details:

- Each field has its own template reference (`#patientName="ngModel"`, `#email="ngModel"`, etc.).
- Validation messages appear under a field only after it is touched (or after an invalid submit attempt), using Bootstrap `invalid-feedback` and `[class.is-invalid]`.
- The **Book Appointment** button is disabled through property binding while the form is invalid.
- A form-level warning/danger alert summarises how many fields still need attention.
- Live preview: `Booking for: {{ patientNameModel || '(patient name)' }}` updates while typing.
- On submit, the form emits an `AppointmentDraft` (no `id` or `status`) to the parent, shows a local success alert, and resets.
- **Reset Form** clears values, validation state, touched/dirty flags, and the department-dependent doctor list.

Doctors per department (static data in `src/app/models/appointment.model.ts`):

| Department | Doctors |
|---|---|
| General Medicine | Dr. Meera Nair, Dr. Rajesh Kumar, Dr. Sneha Patil |
| Cardiology | Dr. Arjun Mehta, Dr. Kavita Rao, Dr. Sameer Khan |
| Dermatology | Dr. Nisha Verma, Dr. Rohan Iyer, Dr. Ananya Singh |
| Orthopedics | Dr. Vikram Deshmukh, Dr. Harish Gupta, Dr. Devika Joshi |
| Neurology | Dr. Priya Menon, Dr. Karthik Subramanian, Dr. Neha Kapoor |

---

## Component Communication

```
App (header + router-outlet + footer)
└── Appointments (parent, /appointments)
    ├── AppointmentSummary   [appointments]  (@Input)
    ├── AppointmentForm      (booked)        (@Output<AppointmentDraft>)
    │                        accessed with @ViewChild → resetAppointmentForm(), focusPatientName()
    └── AppointmentList      [appointments]  (@Input), (cancelAppointment) (@Output<number>)
        └── AppointmentCard  [appointment]   (@Input), (cancel) (@Output<number>)
```

### Parent → Child (`@Input()`)

- `Appointments` passes the full array to `AppointmentSummary` via `[appointments]`.
- `Appointments` passes the full array to `AppointmentList` via `[appointments]`.
- `AppointmentList` passes each record to `AppointmentCard` via `[appointment]` (a required input: `@Input({ required: true })`).

### Child → Parent (`@Output()` + `EventEmitter`)

- `AppointmentForm` emits a validated draft through `@Output() booked` when the form is submitted.
- `AppointmentCard` emits the appointment id through `@Output() cancel` when its Cancel button is clicked.
- `AppointmentList` listens to `(cancel)` on each card and forwards the id through `@Output() cancelAppointment` to the parent.
- `Appointments` handles `(booked)` and `(cancelAppointment)` to add and cancel appointments.

### Accessing Child Methods (`@ViewChild`)

- `Appointments` holds `@ViewChild(AppointmentForm) appointmentForm` and calls:
  - `resetAppointmentForm()` from the **Clear Appointment Form** button.
  - `focusPatientName()` from the **Focus Patient Name** button (focuses the patient name input through a template reference + `ElementRef`).

---

## Data Binding Used

| Binding | Where |
|---|---|
| **Interpolation** `{{ }}` | Hospital name in header, home content, stats, live patient name preview, card details, summary counts, footer contact/copyright |
| **Property binding** `[ ]` | Home image `[src]` / `[alt]`, date `[min]="today"`, doctor select `[disabled]`, Cancel button `[disabled]`, submit button `[disabled]`, `[ngClass]` badge/card colours, `[class.is-invalid]`, `[routerLinkActiveOptions]` |
| **Event binding** `( )` | Home "Book Appointment" `(click)`, form `(ngSubmit)`, reset `(click)`, department `(ngModelChange)`, card `(click)`, header menu `(click)`, output listeners `(booked)`, `(cancel)`, `(cancelAppointment)`, alert dismiss |
| **Two-way binding** `[( )]` | Every form field with `[(ngModel)]`, list search input and department filter with `[(ngModel)]` |

---

## Bootstrap Features Used

Navbar (expandable/collapsible), container, responsive grid (`row`, `col-*`), form controls (`form-control`, `form-select`, `form-check-input`, `input-group`), cards, buttons and outline/disabled button states, badges (`text-bg-success`, `text-bg-danger`, pill badges), alerts (success, warning, danger, info, dismissible), dropdowns (`<select>`), radio buttons and checkboxes.

---

## Project Structure

```
src/
├── app/
│   ├── app.ts / app.html / app.css        # Shell: header + router-outlet + footer
│   ├── app.config.ts                      # Providers (router, global error listeners)
│   ├── app.routes.ts                      # '' → /home, /home, /appointments, ** → /home
│   ├── models/
│   │   └── appointment.model.ts           # Appointment, AppointmentDraft, departments, doctors
│   ├── utils/
│   │   └── date.utils.ts                  # toIsoDate() local YYYY-MM-DD helper
│   ├── directives/
│   │   └── no-past-date.directive.ts      # Template-driven validator (pastDate error)
│   ├── pages/
│   │   ├── home/                          # Home page
│   │   └── appointments/                  # Appointments parent page
│   └── components/
│       ├── header/                        # Header navbar
│       ├── footer/                        # Footer
│       ├── appointment-form/              # Template-driven form child
│       ├── appointment-list/              # Search/filter + card list child
│       ├── appointment-card/              # Reusable appointment card child
│       └── appointment-summary/           # Total / Confirmed / Cancelled child
├── styles.css                             # Global styles (Bootstrap is loaded via angular.json)
└── index.html
public/
└── images/
    └── hospital.svg                       # Hospital illustration used on the Home page
```

---

## How to Run

Prerequisites: Node.js and npm. Dependencies are already installed in this workspace (`node_modules`), and Bootstrap CSS is configured in `angular.json`.

```bash
# from the project folder (Day-15-hospital-appointment)
npm install        # only needed if node_modules is missing
npm start          # ng serve → http://localhost:4200/
```

Open `http://localhost:4200/` — you will be redirected to `/home`.

### Try the booking flow

1. Click **Book Appointment** on the home page (or **Appointments** in the navbar).
2. Leave fields empty / enter invalid values and blur them to see per-field messages; the submit button stays disabled until the whole form is valid.
3. Pick a **Department** — the **Doctor Name** dropdown fills with that department's doctors; change the department and the doctor is cleared.
4. Pick a past date to see the "cannot be in the past" message (the date picker's minimum is today).
5. Fill everything valid, accept the terms and click **Book Appointment** — the appointment appears in the list, the summary counts update, and the form resets.
6. Use the search box and department filter in the list, cancel an appointment (badge turns red and the Cancel button is disabled), and try **Clear Appointment Form** / **Focus Patient Name** in the page header.

### Production build

```bash
npm run build      # ng build → outputs to dist/hospital-appointment/browser
```

The production build completes with zero errors.

---

## Notes

- Angular 22.3.1, standalone components, `FormsModule` + `ngModel` only.
- `appNoPastDate` is a custom `Validator` directive registered with `NG_VALIDATORS`, so it composes with Angular's built-in `required` validator on the date input.
- Custom validator and helper live in `src/app/directives/` and `src/app/utils/`; all other logic is inside the components.
- No spec files are included, as permitted by the task.
