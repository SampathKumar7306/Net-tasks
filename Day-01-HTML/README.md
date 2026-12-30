# Day 01 – HTML Fundamentals (Practice Tasks)

Four standalone, **HTML-only** pages covering lists and text formatting, tables, forms and
multimedia. No CSS and no JavaScript are used, as required by `day1-task.md`; headings are
centered with HTML attributes/tags (`align="center"`, `<center>`) and visual styling uses
only built-in presentational HTML (`<font>`, `bgcolor`, `border`, `cellpadding`, etc.).

## Files

```text
Day-01-HTML/
├── task-1-lists.html              # Task 1 – Lists & Text Formatting
├── task-2-table.html              # Task 2 – College Course Information Table
├── task-3-registration-form.html  # Task 3 – Student Registration Form
├── task-4-multimedia.html         # Task 4 – Multimedia & Embedded Content
├── README.md
└── assets/                        # Local images, audio and video used by the pages
    ├── Aaya Sher.mp3              # Audio track for song card 1
    ├── cover-aaya-sher.svg        # Song cover 1
    ├── cover-lofi.svg             # Song cover 2
    ├── cover-sunrise.svg          # Song cover 3
    ├── ecommerce-bg.mp4           # Local HTML5 video
    ├── india image.jpg            # Supporting image
    └── course-*.svg               # 7 course thumbnails shown inside table cells
```

## How to View

Open any `.html` file directly in a browser (double-click it), or serve the folder:

```powershell
cd E:\.Net-tasks\Day-01-HTML
# optional: python -m http.server 5500   (then visit http://localhost:5500/task-1-lists.html)
```

An internet connection is needed for the remote song previews, remote sample video,
YouTube embeds and the Google Map. All local assets work offline.

## Task 1 – Lists and Text Formatting (`task-1-lists.html`)

- `<h1 align="center">` heading plus a scrolling `<marquee>` announcement.
- A centered content panel built with HTML table attributes only (no CSS).
- **Ordered list** (`<ol>`): three ordered lists demonstrating the `type` attribute
  (`type="1"` numbers, `type="A"` uppercase letters, `type="I"` Roman numerals) — e.g. a
  daily study routine and subject rankings.
- **Unordered list** (`<ul>`): web technologies and other real-world collections.
- **Description list** (`<dl>`, `<dt>`, `<dd>`): full-stack course terms.
- **Nested list**: courses grouped by department with sub-lists inside list items.
- **Text formatting**: `<b>`/`<strong>`, `<i>`/`<em>`, `<u>`, `<mark>`, `<sub>`, `<sup>`,
  `<small>`, `<big>`, `<del>`, `<ins>`, `<s>`, `<code>`, `<kbd>`, `<abbr>`, `<blockquote>`,
  `<q>` and `<hr>` separators (plus presentational `<font>` attributes for colour/size).

## Task 2 – College Course Information Table (`task-2-table.html`)

A realistic **College Course Information Table** with 9 base columns and 7 courses:

- `<caption>` describing the table, `<thead>` with **two header rows** (11 `<th>` cells
  in total) using `rowspan` and `colspan`: first row holds Department (rowspan 2), Course
  Image (rowspan 2), "Course Details" (colspan 3), "Programme Schedule" (colspan 2),
  Fees (rowspan 2) and Enrolled Students (rowspan 2); the second row holds the five
  sub-column headings (Course Name, Course Code, Faculty, Duration, Mode).
- **Column grouping:** four `<colgroup>` blocks, each containing a `<col>` with `span`
  covering one logical group — Department + Image (2), Course Details (3), Programme
  Schedule (2), Fees + Enrolled (2) = 9 columns — with `width` and HTML `bgcolor`
  attributes highlighting the groups.
- `<tbody>` with **7 course rows** of meaningful data: Department, Course Image, Course
  Name, Course Code, Faculty, Duration, Mode, Fees (Rs./Year) and Enrolled Students.
- **Row merging:** the Department cell uses `rowspan` so each department is listed once
  for all of its courses.
- **Column merging:** the two-row header uses `colspan`; the footer uses `colspan` for
  labels and totals.
- **Images inside cells:** each course has its own SVG thumbnail from `assets/`
  (`course-cse.svg`, `course-aiml.svg`, `course-mca.svg`, `course-ece.svg`,
  `course-vlsi.svg`, `course-bba.svg`, `course-mba.svg`), sized with HTML `width`/`height`.
- `<tfoot>` with totals (total courses, total fees, total enrolled students) and a note
  row spanning all columns.

## Task 3 – Student Registration Form (`task-3-registration-form.html`)

A complete, accessible form (`method="post"`, `action="#"`) organized into four
`<fieldset>`/`<legend>` sections and labels tied to every control with `for`/`id`:

- **Text inputs:** Full Name, Username, Phone Number (`type="tel"`), Address (`<textarea>`).
- **Password:** Password and Confirm Password (`type="password"`).
- **Email:** Email Address (`type="email"`).
- **Date:** Date of Birth (`type="date"`).
- **Radio buttons:** Gender (Male / Female / Other) and preferred learning mode
  (Regular / Online), grouped with matching `name` attributes.
- **Checkboxes:** Technical Skills (HTML, CSS, JavaScript, Java, Python, C#), newsletter
  opt-in and a declaration/agreement checkbox.
- **Dropdowns:** State, Qualification and Course `<select>` menus with meaningful options.
- **Other controls and attributes:** a hidden field, submit and reset `<button>`s,
  `placeholder`, `name`, `value`, `id`, `required`, `minlength`/`maxlength`, `pattern`,
  `min`/`max` (date of birth), `autocomplete`, `selected`, `checked`, `disabled`
  examples where appropriate, `<small>` helper text, `<br>`, `<hr>` and a `<marquee>`
  welcome banner.
- The form heading and subtitle are centered with HTML formatting only (`align`,
  `<center>`, `<font>`), with **no CSS** anywhere on the page.

## Task 4 – Multimedia & Embedded Content (`task-4-multimedia.html`)

A single Multimedia Gallery page with a top navigation bar and four sections:

1. **Image & Audio (Songs)** – three song cards, each with cover image, title, artist and
   an `<audio controls>` element:
   - *Aaya Sher* – local `assets/Aaya Sher.mp3` with `assets/cover-aaya-sher.svg`
   - *Lofi Study Beat* – SoundHelix Song 1 (remote MP3) with `assets/cover-lofi.svg`
   - *Sunrise Vibes* – SoundHelix Song 2 (remote MP3) with `assets/cover-sunrise.svg`
2. **HTML Videos** – two `<video width="480" height="270" controls>` players with
   `<source type="video/mp4">`, `preload` (`metadata` / `none`) and fallback text:
   - *Video 1: E-commerce Promo Background* – local `assets/ecommerce-bg.mp4`
   - *Video 2: Big Buck Bunny (Sample Video)* – W3Schools `mov_bbb.mp4` (remote MP4)
3. **YouTube Videos** – two `<iframe>` embeds with descriptive `title`, `allowfullscreen`
   and `loading="lazy"` attributes (HTML & Web Development, CSS & Page Styling).
4. **Google Maps** – one embedded `<iframe>` map for the training location (the same
   class-reference Google Maps embed URL), with heading and caption text.

Each section is headed with HTML heading tags and presentational `<font>` attributes, and
in-page anchor links let you jump between sections. All external content is wrapped in
semantic page structure (`<header>`, `<main>`, `<section>`, `<footer>`).

## Requirements Checklist

| Requirement | Where |
|-------------|-------|
| Four separate HTML pages | `task-1-lists.html` … `task-4-multimedia.html` |
| No CSS used | No `<style>` blocks or `style=""` attributes; no `.css` files in this folder |
| Task 1: centered heading, 4 list types, formatting tags | `task-1-lists.html` |
| Task 2: thead/tbody/tfoot, rowspan/colspan, colgroup, images in cells | `task-2-table.html` |
| Task 3: all listed input types/controls, centered heading, no CSS | `task-3-registration-form.html` |
| Task 4: song cards with audio, HTML videos, YouTube iframes, Google Map iframe | `task-4-multimedia.html` |
