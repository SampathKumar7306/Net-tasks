# Day 06 – User Management Dashboard (Fetch API + DummyJSON)

A responsive **User Management Dashboard** built with plain HTML, CSS and vanilla JavaScript.
No frameworks, no libraries — only the Fetch API and DOM APIs.

## Files

```text
Day-06-User-Management/
├── index.html
├── css/
│   └── style.css
├── js/
│   └── script.js
└── README.md
```

## API Used

- **Base:** `https://dummyjson.com/users`
- **Page browsing (API pagination):** `https://dummyjson.com/users?limit=10&skip=0`
  - `limit=10` → 10 users per page
  - `skip=0, 10, 20, ...` → offset for the current page
- **Complete list (cached once):** `https://dummyjson.com/users?limit=0`

The complete list (208 users) is fetched once and cached so that statistics, search,
filters and sorting work across **all** users rather than only the 10 users of the current
page. When no search/filter/sort is active, page navigation calls the API with
`limit=10&skip=...` for every page. When search, filtering or sorting is active, the cached
list is filtered/sorted in the browser and paginated locally at 10 users per page.

## Features

### Required

| Requirement | Implementation |
|-------------|----------------|
| Fetch API data | `fetch()` + `async/await` in `fetchUsers()` / `loadAllUsers()` / `loadDashboard()`, `response.json()`, reads `data.users` |
| User details | Every card shows **ID, profile image, first name, last name, age, gender, email, phone, address, company name** (+ company department & job title) |
| DOM manipulation | Cards are created with `document.createElement()`, filled with `textContent`, appended via a `DocumentFragment`; `replaceChildren()` clears the container before every render |
| Search | Single search field matches **first name or last name** (case-insensitive, also supports full name); no-results message shown |
| Filters | Gender (Male / Female), Age (Above 30 / Below 30), Company Department (options generated from API data) |
| Sorting | First Name A–Z, First Name Z–A, Age Ascending, Age Descending |
| Pagination | 10 users per page, **Previous** / **Next** buttons, `Page X of Y` and `Showing A–B of N users`; Prev/Next disabled at the ends |
| Error handling | Loading spinner while fetching, `try/catch`, `response.ok` check, network-error message, Retry button, plus `try/catch` around `response.json()` |
| Event handling | `addEventListener()` for search (debounced 300 ms), filter/sort `change`, pagination clicks, refresh, retry, modal and keyboard events |
| Responsive UI | CSS Grid with breakpoints at 1180px, 1024px, 760px and 560px |

### Bonus

- **View Details** button on every card → accessible modal with complete user information
  (personal, contact, company and account/financial sections) with avatar, close button,
  backdrop click and `Escape` key support.
- **Refresh** button → re-fetches the latest data from the API and shows a toast confirmation.
- **Total users count** stat card.
- **Gender-wise count** stat cards (Male / Female, with percentage of total).
- **Department-wise count** panel with a count badge and proportional bar for each of the
  12 departments.
- Active filter chips (each removable) and a **Clear Filters** button.
- Empty state with a **Clear All Filters** action.

## Error Handling

- `fetch()` network failure → friendly "Could not connect to the DummyJSON API…" message.
- Non-2xx HTTP status → "The API responded with status 500 …" message.
- Invalid JSON → "The API returned an invalid JSON response." message.
- Missing `users` array → "Unexpected API response…" message.
- Errors never crash the page: the error banner with a **Try Again** button is shown,
  statistics stay safe and the app keeps working after retry.

## How to Run

Open `index.html` directly in a modern browser (Chrome, Edge, Firefox) with an internet
connection. Alternatively serve the folder locally:

```bash
cd Day-06-User-Management
npx serve .
# or
python -m http.server 5500
```

Then open `http://localhost:5500` (or the port shown).

## Quick Test Checklist

1. Page loads with a spinner, then shows 4 stat cards, 12 department chips, filter bar and
   10 user cards on **Page 1 of 21**.
2. Type `em` in search → matches Emily / Emma etc. by first name; type `son` → matches last
   names such as Johnson / Gibson.
3. Filter **Gender = Female**, **Age = Above 30**, **Department = Engineering** → results and
   `Showing …` count update; chips appear in the results header.
4. Sort by **First Name (Z–A)** and **Age (Descending)** → order updates across all users.
5. Use **Next / Previous** in default view → each click requests
   `https://dummyjson.com/users?limit=10&skip=…` and page number updates.
6. Click **View Details** → modal shows full profile; close with ×, Close, backdrop or `Esc`.
7. Click **Refresh** → data is re-fetched, toast confirms.
8. Disconnect the network and click **Refresh** → error banner + **Try Again** appears; the
   page does not break.
