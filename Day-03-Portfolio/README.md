# Day 03 – Responsive Personal Portfolio

A single-page responsive portfolio for **Aditya Sharma** (final-year Computer Science
student / full-stack developer) built with semantic HTML5 and hand-written external CSS3.
No CSS frameworks, no JavaScript, no build step.

## Files

```text
Day-03-Portfolio/
├── index.html                       # Semantic page structure (header, 5 sections, footer)
├── style.css                        # External stylesheet - all layout, theming, animation
├── README.md
└── images/
    ├── profile.jpg                  # 800x1208 profile photograph
    ├── favicon.svg                  # SVG favicon
    ├── hero-pattern.svg             # Hero background pattern
    ├── award-pattern.svg            # Repeating pattern behind the achievements section
    ├── achievement-bg.svg           # Corner art inside each achievement card
    ├── project-campusconnect.svg    # Project preview 01
    ├── project-cinebook.svg         # Project preview 02
    ├── project-quizhub.svg          # Project preview 03
    ├── project-shopsphere.svg       # Project preview 04
    ├── project-taskflow.svg         # Project preview 05
    └── project-weatherlens.svg      # Project preview 06
```

## How to View

Open `index.html` in any modern browser, or serve the folder:

```powershell
cd E:\.Net-tasks\Day-03-Portfolio
# optional: python -m http.server 5500   (then visit http://localhost:5500/)
```

No installation, network access or CDN links are required — everything is local.

## Page Sections (matching `day3-task.md`)

| # | Section | Content | Key styling |
|---|---------|---------|-------------|
| 1 | **Header** | Name ("Aditya Sharma – Full-Stack Developer") + navigation (About, Skills, Projects, Achievements, Hire Me) | `position: sticky`, flexbox row with `justify-content: space-between`, background gradient + padding, `backdrop-filter` blur, hover lift on links |
| 2 | **Profile / Hero** | Portrait (`images/profile.jpg`), introduction, role line, call-to-action buttons, 4 quick stats | Layered background (wash + `hero-pattern.svg`, `background-attachment: fixed`), bordered card with `border-radius` + `box-shadow`, tilted photo card, animated gradient blobs and floating chips |
| 3 | **Skills** | **8 technical skills** (HTML5, CSS3, JavaScript, TypeScript, Angular, C#, SQL, Git) with icons and level badges; a horizontally scrollable "focus areas" strip | **CSS Grid** `repeat(4, 1fr)` with `row-gap`/`column-gap`, unique colour pairs per card, hover lift + skewed sheen, `overflow-x: auto` strip |
| 4 | **Projects** | **6 project cards** (CampusConnect, CineBook, QuizHub, ShopSphere, TaskFlow, WeatherLens) each with preview image, description, tech tags, role and GitHub link | **CSS Grid** 3 columns, margin/padding/border/box-shadow, `overflow: hidden` media frame, hover `translate(0, -8px) scale(1.012)`, image zoom, rotating number badge, gradient top bar |
| 5 | **Achievements** | **4 achievement cards** (hackathon finalist, HackerRank 5★, web-design top 10, NPTEL Elite) + a scrollable chronological milestone list | Patterned section background (`award-pattern.svg`), per-card `achievement-bg.svg` positioned bottom-right, serif titles, italic meta, `overflow-y: auto` milestone panel, hover translate + slight rotate |
| 6 | **Contact** | Email, phone, location, social links (GitHub, LinkedIn, X, Email) and an "Open to opportunities" card | Dark gradient background, flexbox `.contact-flex` (`flex-wrap`, `flex-grow`, `flex-shrink`, `align-items`), glassmorphism card, pill social links with hover skew + lift |
| — | **Footer** | Brand, caption and repeated anchor navigation | Flexbox wrap, dark background, hover underline |
| — | **Back-to-top** | Fixed circular arrow button | `position: fixed`, gradient background, hover `translateY(-4px) scale(1.08)` |

## CSS Concepts Checklist

Every concept listed under "CSS Concepts to Implement" in the task is used in `style.css`:

- **Text overflow** – `overflow: hidden` (hero, cards, profile frame), `overflow-x: auto`
  (`.focus-strip`), `overflow-y: auto` (`.milestone-list`), `overflow-wrap: anywhere`
  (contact values) and `white-space: nowrap` on chips.
- **Font properties** – `font-family` (system stack, monospace and serif accents),
  `font-size` (including `clamp()` for fluid headings), `font-weight` (400–800),
  `font-style` (`italic` on roles, notes and achievement meta).
- **Box model** – explicit `padding`, `border`, `margin`, and global
  `box-sizing: border-box` with documented `--radius-*`, `--shadow-*` tokens.
- **Border properties** – `border-style`, `border-color`, `border-width` and
  `border-radius` (pills, 12–28px cards, circles).
- **Box shadow** – three elevation tokens plus coloured glow shadows on buttons and
  icons; inset shadow on achievement icons.
- **Background properties** – `background-color`, `background-image` (gradients + SVG
  patterns), `background-position`, `background-repeat`, `background-attachment`
  (`fixed` on the hero, `scroll` on achievements, `no-repeat` elsewhere), `background-size`.
- **Display** – `block`, `inline`, `inline-block`, `inline-flex`, `flex`, `grid` and
  `none` (secondary brand label on phones; hidden items in print and reduced-motion rules).
- **Flexbox** – `flex-direction`, `flex-wrap`, `justify-content`, `align-items`,
  `flex-grow` (`flex: 1 1 auto`, `flex-grow: 1`) and `flex-shrink` (`flex-shrink: 0`).
- **Grid** – `grid-template-columns`, `grid-template-rows`, `column-gap`, `row-gap` on
  `.hero-grid`, `.skills-grid`, `.projects-grid` and `.achievements-grid`.
- **Transform** – `translate`/`translateY` (hover lifts, float animation), `scale`
  (buttons, image zoom, icons), `rotate` (brand mark, project badge, blobs) and `skewX`
  (hover states, sheen sweep).
- **Animations** – `@keyframes fadeUp` (hero entrance), `pulseDot` (availability dot),
  `floatChip` (floating technology chips), `drift` (gradient blobs); each animation is
  defined with `@keyframes` in section 9.
- **Position** – `static` (`.section-head`), `relative` (cards, hero, profile wrapper),
  `absolute` (blobs, chips, project badge, achievement year, accent bar), `fixed`
  (`.to-top`, hero background on desktop) and `sticky` (`.site-header`).
- **Responsive design** – `@media screen and (max-width: 1024px / 760px / 560px / 380px)`
  plus `prefers-reduced-motion` and `print` support.

## Responsive Behaviour

| Viewport | Layout |
|----------|--------|
| Desktop `> 1024px` | Two-column hero with profile card on the right; skills 4×2; projects 3 columns; achievements 4 columns; contact info + card side by side |
| Tablet `≤ 1024px` | Hero stacks (text then centered profile card); skills 2 columns; projects 2 columns; achievements 2 columns; contact card drops below the info block |
| Small tablet / large phone `≤ 760px` | Projects become one column; footer stacks; chips move inward |
| Phone `≤ 560px` | Navigation wraps to its own row; header brand role hidden; hero buttons full width; skills, projects and achievements single column; smaller paddings and type |
| Narrow phones `≤ 380px` | Smaller brand text, nav padding, profile card and floating chips |

## Accessibility & Quality Notes

- Semantic landmarks (`<header>`, `<main>`, `<section>`, `<aside>`, `<footer>`,
  `<nav>`, `<article>`, `<figure>`/`<figcaption>`) and a logical heading order.
- Every image has meaningful `alt` text; decorative blobs are `aria-hidden`.
- Visible `:focus-visible` outlines for keyboard users and `scroll-margin-top` so anchor
  targets are not hidden behind the sticky header.
- `prefers-reduced-motion: reduce` disables animations and smooth scrolling.
- All colours, spacings and shadows are defined once in `:root` custom properties.
- No external fonts, CDNs or frameworks — fully self-contained.

## Verification

- `index.html` links only local files: `style.css`, `images/favicon.svg`,
  `images/profile.jpg` and the six `images/project-*.svg` previews (all present).
- CSS brace balance checked (`{` = `}`); all **97** distinct classes used in `index.html`
  exist in `style.css`; every concept keyword in the checklist appears in the stylesheet.
