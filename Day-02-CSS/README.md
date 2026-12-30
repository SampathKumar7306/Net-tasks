# Day 02 – CSS Fundamentals (Text Properties, Colors & Selectors)

Plain HTML + external CSS. No JavaScript or frameworks are used.

## Files

```text
Day-02-CSS/
├── task-1-text-properties-colors.html   # Student Profile page
├── task-2-css-selectors.html            # Course Information page
├── css/
│   ├── task-1.css
│   └── task-2.css
└── README.md
```

## Task 1 – CSS Text Properties & Color Values

`task-1-text-properties-colors.html` is a **Student Profile** containing the student name,
about section, technical skills, courses table, color showcase and contact information.

Text properties demonstrated in `css/task-1.css`:

| Property | Where it is used |
|----------|------------------|
| `color` | body text, headings, links and swatches |
| `background-color` | page, header, cards, table headers and swatches |
| `font-family` | serif headings, sans-serif body, monospace code |
| `font-size` | fluid `clamp()` name, headings, body and captions |
| `font-weight` | bold labels/headings vs normal body text |
| `font-style` | italic tagline, quote, captions and intro text |
| `text-align` | centred header, left sections, justified about text |
| `text-decoration` | underlined section titles, dotted links, struck-through old fee |
| `text-transform` | uppercase labels, capitalised name, lowercase-free headings |
| `letter-spacing` | eyebrow text, section titles, table headers and swatches |
| `word-spacing` | tagline, quote and intro paragraph |
| `text-shadow` | student name and swatch labels |

Color notations demonstrated (one swatch each in the “Color Values Demonstrated” card):

- **Color name** – `teal`, `whitesmoke`, `midnightblue`, `white`, `darkslategray`
- **HEX** – `#7c3aed`, `#0f172a`, `#f59e0b`
- **RGB** – `rgb(14, 165, 233)`, `rgb(15, 23, 42)`
- **RGBA** – `rgba(239, 68, 68, 0.75)`, `rgba(226, 232, 240, 0.88)`
- **HSL** – `hsl(142, 72%, 29%)`, `hsl(38, 92%, 60%)`
- **HSLA** – `hsla(43, 96%, 56%, 0.85)`

## Task 2 – CSS Selectors

`task-2-css-selectors.html` is a **Course Information** page with a heading, course
descriptions, course list, student details table, registration inputs, buttons and links.
`css/task-2.css` demonstrates every required selector:

| # | Selector | Rule in `css/task-2.css` |
|---|----------|--------------------------|
| 1 | Universal `*` | `* { margin: 0; padding: 0; box-sizing: border-box; }` |
| 2 | Element `p` | `p { margin-bottom: 12px; }` (plus `body`, `a`, `h3`, …) |
| 3 | ID `#id` | `#course-overview`, `#courses`, `#students`, `#register` |
| 4 | Class `.class` | `.panel`, `.course-item`, `.btn`, `.badge`, … |
| 5 | Grouping `h1, h2` | `h1, h2 { font-family: Georgia, …; }` |
| 6 | Descendant `div p` | `div p { color: #0f766e; }` |
| 7 | Child `div > p` | `div > p { font-weight: 700; border-left: 4px solid #14b8a6; }` |
| 8 | Adjacent sibling `h2 + p` | `h2 + p { font-size: 1.06rem; font-weight: 500; }` |
| 9 | General sibling `h2 ~ p` | `h2 ~ p { color: #334155; line-height: 1.8; }` |
| 10 | Attribute `input[type="text"]` | `input[type="text"] { background-color: #f0fdfa; }` |
| 11 | `:hover` | nav links, course cards, buttons, table rows |
| 11 | `:focus` | nav links, inputs, selects, textareas, buttons |
| 11 | `:first-child` | first `.course-item` and first table row |
| 11 | `:last-child` | last `.course-item` and last table row |
| 11 | `:nth-child()` | `:nth-child(2)`, `:nth-child(3)` cards, `:nth-child(even)` rows |
| 12 | `::first-letter` | drop cap on `.course-description` |
| 12 | `::first-line` | small-caps first line of `.course-description` |
| 12 | `::before` | `▸` marker before every `.panel h2` |
| 12 | `::after` | star after `.subtitle`, badge on `.popular`, arrow on primary button |

## How to Run

Open either HTML file directly in any modern browser:

- `task-1-text-properties-colors.html`
- `task-2-css-selectors.html`

Both pages are responsive and link to each other through their navigation.
