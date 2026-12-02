# Site specification

Applies to all seven phase sites. Every site uses the same design system
(`shared/`) and the same page types. The only per-site visual difference is the
**phase accent colour**.

## 1. Concept (borrowed from claude.nagdy.me, concept only)

What we take from the reference site:

- Numbered **modules**, each with a level (Beginner / Intermediate / Advanced)
  and an estimated time, ordered from easy to hard.
- A home page with a hero, three "how you learn here" pillars, the first few
  modules as cards, and an "Explore" grid of tools.
- Lesson pages with a left sidebar of all modules, a breadcrumb, a header
  (number badge, title, one-line subtitle, level + time), short H2 sections,
  copy-ready code, and **interactive cards**: Guided walkthrough, Try it
  yourself, Compare tabs, Details tabs, and a quiz.
- Quizzes that show **why** each answer is right or wrong, not just the answer.
- A "Find your level" quiz that suggests where to start.
- Previous/next cards at the bottom of every module.
- A ⌘K / Ctrl+K search palette, a cheat sheet and a glossary.

What we do **not** take: its name, logo, wording, colours, layout code, or the
terminal-for-Claude simulator. Our design is our own (section 6).

What we add because our topic is code-heavy:

- **"In the real package"** card on every module: an exact excerpt from
  `bitnet_flutter_ai` with its file path, and a short "what to notice" list.
- **Exercise** card: something to do on the learner's own machine (Dart,
  Flutter, C, CMake), with a hidden, revealable solution.
- **Common mistakes** card.
- **Capstone project** page per phase: a small, real project that uses every
  module in the phase.
- **Progress tracking** in `localStorage` (module done / quiz score).

## 2. Folder layout of one site

```
sites/phase-N-<slug>/
├── index.html              Home
├── learn/
│   ├── index.html          All modules (grouped by level)
│   ├── 00-<slug>.html      Module pages, two-digit prefix = module number
│   └── 01-<slug>.html …
├── playground.html         All of this phase's simulators on one page
├── level-quiz.html         "Find your level"
├── cheatsheet.html         One-page reference
├── glossary.html           Terms, A–Z, with anchors (#term-isolate)
├── capstone.html           Phase project
├── resources.html          Official docs, books, videos (verified links)
├── appendix/
│   ├── index.html          All side topics (cards from SITE.appendix)
│   └── <slug>.html         One side topic per page (A1, A2 …)
├── assets/
│   ├── core/               COPIED from shared/ by tools/sync-shared.sh
│   │   ├── core.css
│   │   └── core.js
│   ├── site.css            Phase accent + phase-only styles
│   ├── site-data.js        Module list, search index, glossary (window.SITE)
│   └── widgets/            Phase-specific simulators (one file per widget)
└── README.md               Status of this site (which pages exist)
```

Why flat `learn/NN-slug.html` files rather than folders with `index.html`:
links keep working on `file://`, where a folder link doesn't open its
`index.html`.

## 3. Shared data contract: `assets/site-data.js`

```js
window.SITE = {
  phase: 1,
  slug: "phase-1-dart-foundations",
  title: "Dart Foundations for Plugin Authors",
  accent: "#4fa3ff",
  modules: [
    { n: 0, slug: "00-welcome", title: "Welcome & Setup",
      subtitle: "Tools, the map of the package, and how to use this site",
      level: "beginner", minutes: 20 },
    // …
  ],
  soon: ["playground", "capstone"],   // optional: page keys not built yet
  // a module not built yet gets  soon: true  (shown as "soon", not linked; D-011)
  glossary: [ { id: "isolate", term: "Isolate", def: "…" } ],
  search: [ { title: "Streams", url: "learn/02-streams.html#broadcast", text: "…" } ]
};
```

`core.js` builds the sidebar, the prev/next cards, the search palette and the
progress markers from `window.SITE`. Module pages don't hard-code the sidebar.
Every page sets `<body data-root="../">` (or `"./"`) so `core.js` can build
correct relative links from any depth.

## 4. Module page anatomy (in this order)

1. Skip link → `#main`.
2. Top bar: site name, nav (Learn · Playground · Cheat sheet · Glossary ·
   Capstone), search button (⌘K), theme toggle, "All phases" link.
3. Sidebar (generated): modules with level dots and ✓ for completed ones.
4. Breadcrumb: Home / Learn / Module title.
5. Header: number badge, H1, subtitle, level badge, minutes, "Prerequisites:"
   links.
6. **Why this matters**: two to four sentences linking the topic to the
   package.
7. Concept sections (H2). Short paragraphs, one idea each, a diagram or code
   block every few paragraphs. Glossary terms link to `glossary.html#term-…`.
8. **Guided walkthrough** card (▶): scripted, step-by-step animation the
   learner advances with Next/Prev or Run (an event loop stepping, memory
   boxes changing, a token being sampled).
9. **Try it yourself** card (>_): a free-input simulator.
10. **Compare** card (↔) or **Details** tabs (☰), when the topic has
    alternatives or per-platform differences.
11. **In the real package** card: exact excerpt + path + "what to notice".
12. **Common mistakes** card.
13. **Exercise** card: task, hints (collapsible), solution (collapsible).
14. **Check your understanding**: 4–7 multiple-choice questions, each option
    with an explanation, a progress bar and a final score saved to progress.
15. **Key takeaways**: 3–5 bullets.
16. "Mark module complete" button.
17. Previous / Next cards (generated) + "Report a problem" (opens a
    `mailto:`-free local note: shows the module id to copy).
18. Footer: phase name, package snapshot commit, "last reviewed" date.

## 4b. Appendix pages (side topics) — from L-003

A learner question that is worth answering but isn't needed to continue
(why a version number, how big systems do it, history, trade-offs) gets an
**appendix page**, not a long detour inside the module.

- File: `appendix/<slug>.html`, `data-page="appendix"`,
  `data-appendix="<slug>"`, `data-root="../"`. Listed in
  `SITE.appendix` (`id` "A1", `slug`, `title`, `summary`, `minutes`,
  `text` for search). core.js adds them to the sidebar (under "Appendix"),
  the breadcrumb, search and `appendix/index.html` (`data-appendix-list`).
- At the spot in the module: one short callout, nothing more:
  `<aside class="callout side"><span class="callout-title">Side topic
  (optional)</span><p><a href="../appendix/<slug>.html">A1 · Title</a>:
  one line on what it answers.</p></aside>`
- Page anatomy: h1 "A<n> · Title"; lead that says it's optional and links
  back to the exact spot it came from; the short answer first; sections
  with evidence (real output, quotes with sources); what it means for the
  learner's own package; Sources; a "← Back to …" link.
- Same accuracy rules as modules. No quiz required. Not counted in
  module progress or in the phase's learner time.

## 5. Shared components (`shared/core.css` + `shared/core.js`)

Each component is plain HTML with `data-` attributes that `core.js` enhances.
They must still read sensibly with JS disabled (content visible, buttons
hidden).

| Component | Markup hook | Behaviour |
|---|---|---|
| Callout | `<aside class="callout note/tip/warn">` | Static |
| Code block | `<pre data-lang="dart"><code>` | Copy button, language label, optional `data-file` path header, line highlight via `data-hl="3,5-7"` |
| Tabs (Compare / Details) | `<div class="tabs" data-tabs>` | ARIA tabs, keyboard arrows |
| Collapsible | `<details class="reveal">` | Native |
| Stepper (Guided walkthrough) | `<div data-stepper>` + `<ol>` of steps, each with `data-state` JSON | Prev/Next/Run, calls a widget's `render(state)` |
| Quiz | `<div data-quiz>` + `<script type="application/json">` | One question at a time, explanation per option, score saved |
| Glossary term | `<a class="term" href="…#term-x">` | Hover/focus tooltip from `SITE.glossary` |
| Search palette | generated | ⌘K / Ctrl+K / `/`, fuzzy match on `SITE.search` |
| Progress | generated | `localStorage["ltai:<slug>:progress"]` |
| Theme toggle | generated | `localStorage["ltai:theme"]`, respects `prefers-color-scheme` |
| Notes panel | generated (top-bar "Notes" button + floating "✎ Note" button on text selection) | Learner writes a note; the page URL, `#section` (nearest heading id), module id and selected text are captured automatically. Saved in `localStorage["ltai:<slug>:notes"]`. Panel lists notes for this page / whole site; **Export** copies all unexported notes as Markdown in the `feedback/README.md` inbox format and marks them exported; **Download .md** saves the same as a file for `feedback/inbox/`. Works offline. |

Phase widgets (simulators) live in `assets/widgets/<name>.js` and register
themselves: `window.Widgets.register("event-loop", mountFn)`. Markup:
`<div data-widget="event-loop" data-config='{…}'></div>`.

## 6. Design tokens (our own identity)

Dark theme is the default; light theme is fully supported.

```css
:root {                     /* dark */
  --bg: #0e1016;  --surface: #161922;  --surface-2: #1e2230;
  --border: #2a2f3e;  --text: #e7e9ef;  --muted: #9aa2b3;
  --code-bg: #0a0c11;  --ok: #3ccf91;  --bad: #ff6b6b;  --warn: #f2c14e;
  --accent: var(--phase-accent);
  --radius: 10px;  --content: 760px;  --sidebar: 270px;
  --font: system-ui, -apple-system, "Segoe UI", Roboto, "Noto Sans", sans-serif;
  --mono: ui-monospace, "JetBrains Mono", "Cascadia Code", Menlo, Consolas, monospace;
}
[data-theme="light"] {
  --bg: #fbfbfd;  --surface: #ffffff;  --surface-2: #f2f4f8;
  --border: #dde1ea;  --text: #1a1d26;  --muted: #5b6475;  --code-bg: #f4f6fa;
}
```

The full, contrast-checked token set (light `--ok/--bad/--warn`,
`--accent-ink` for accent-coloured text, `--on-accent`, syntax colours) lives
in `shared/core.css`; see decision D-010.

Phase accents (set as `--phase-accent` in each `site.css`):

| Phase | Accent | Why |
|---|---|---|
| 1 Dart | `#4fa3ff` | Dart blue |
| 2 Flutter plugins | `#2ec4b6` | Flutter teal |
| 3 Native interop | `#ff8c42` | "metal" orange |
| 4 Native builds | `#e0b13a` | construction amber |
| 5 Web/WASM | `#9b7bff` | violet |
| 6 On-device AI | `#ff5fa2` | pink |
| 7 Pro & release | `#3ccf91` | release green |

Check text-on-accent contrast (WCAG AA, 4.5:1) when you use an accent as a
background, and adjust only that pairing if it fails.

Layout: top bar 56px; sidebar `--sidebar` wide on ≥1024px, a drawer below
that; content column `--content`; an "On this page" right rail on ≥1280px.

## 7. Accessibility and quality

- Semantic HTML, one H1 per page, landmarks (`header`, `nav`, `main`,
  `footer`).
- Every interactive widget usable by keyboard; visible focus ring.
- Animations respect `prefers-reduced-motion`.
- Colour is never the only signal (quiz right/wrong also uses ✓/✗ and text).
- Images and diagrams: inline SVG with `<title>`, or a text alternative.
- Each page < ~300 KB including its JS; no images over 200 KB.

## 8. Language

English only (decision D-007). No translation or RTL work.

## 9. Feedback loop

Every page carries the Notes panel (§5), so the learner can leave notes
exactly where they are reading. Every heading (H2/H3) must have a stable
`id` so a note points at a section. The agent processes exported notes as
described in `feedback/README.md`.
