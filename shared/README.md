# shared/ — the design system (source of truth)

Built in session 2026-12-02 #03. Design approved by the user (D-011).

| File | Contents |
|---|---|
| `core.css` | Design tokens (`docs/SITE_SPEC.md` §6), light/dark themes, layout (top bar, sidebar/drawer, content, right rail), every component in §5, home/index pieces (hero, pillars, tiles, module cards, progress bar) |
| `core.js` | Reads `window.SITE`; generates top bar, sidebar, breadcrumb, module badge + meta, "On this page" rail, prev/next, complete button, footer, module lists, progress summary; enhances code blocks (highlight, `data-hl`, file header, copy), tabs, steppers, quizzes, glossary tooltips; search palette (⌘K/Ctrl+K and `/`); theme toggle; **Notes panel** with Markdown export; `window.Widgets.register(name, mount)` |
| `page-skeleton.html` | Minimal page (landmarks, hooks, script order) to start any non-module page |
| `sample-module.html` | A module page using every component. **Copy source for new module pages** (path changes listed in its header comment) |
| `sample-home.html` | A phase home page (hero, pillars, grouped module cards, explore tiles) |
| `sample-site-data.js` | Dummy `window.SITE` for the samples |
| `sample-widgets.js` | Two demo widgets (`token-stream` stepper stage, `utf8-bytes` try-it) showing the widget API |

Only `core.css` and `core.js` are copied into sites (`tools/sync-shared.sh`).

## Preview

```bash
cd shared && python3 -m http.server 8000
# http://localhost:8000/sample-module.html  and  /sample-home.html
```
Also open `sample-module.html` directly (file://) once.

## How a page uses it (cheat sheet)

- `<body data-root="../" data-page="learn" data-module="02-streams">`
- Empty hooks that core.js fills: `<header data-topbar>`, `<nav data-sidebar>`,
  `<nav data-breadcrumb>`, `<p data-module-meta>` (authored extras such as
  prerequisites are kept), `<aside data-toc>`, `<div data-complete>`,
  `<nav data-prevnext>`, `<footer data-footer data-reviewed="YYYY-MM-DD">`,
  `<div data-module-list [data-group] [data-limit="3"]>`, `<div data-progress-summary>`.
- Head: the one-line theme script (prevents a flash), `<link rel="icon" href="data:,">`.
- Scripts at the end of `<body>`: `site-data.js`, `core/core.js`, then widgets.
- Cards: `<section class="card" data-kind="why|walkthrough|try|compare|package|mistakes|exercise|quiz|takeaways">`
  with an `h2[id]` that starts with `<span class="card-icon" aria-hidden="true">▶</span>`;
  add `<span class="sim-badge">Simulation</span>` on simulations.
- Code: `<pre data-lang="dart" data-file="lib/…" data-hl="3,5-7"><code>…</code></pre>`
  (escape `<`, `>` and `&`). Languages with highlighting: dart, c, cpp, js, bash/sh, yaml, cmake.
- Tabs: `<div class="tabs" data-tabs data-label="…"><div data-tab="Label">…</div>…</div>`
- Stepper: `<div data-stepper="widget-name" data-config='{}'><ol class="steps"><li data-state='{…}'>caption</li>…</ol></div>`
- Quiz: `<div data-quiz><script type="application/json">{"questions":[{"q","code"?,"options":[{"t","ok"?,"why"}]}]}</script></div>`
  (text fields are trusted HTML; every option needs `why`).
- Glossary term: `<a class="term" href="../glossary.html#term-isolate">isolate</a>`
- Lists: `ul.mistakes` (with `<span class="fix">`), `ul.takeaways`, `ol.notice`.
- Callouts: `<aside class="callout note|tip|warn"><span class="callout-title">…</span><p>…</p></aside>`

## Unbuilt pages

In `site-data.js`: `soon: true` on a module, or a page key (`playground`,
`cheatsheet`, `glossary`, `capstone`, `resources`, `level-quiz`) in
`SITE.soon`, renders it as "soon" and not linked. Remove it when the page exists.

## Storage keys

`ltai:theme`, `ltai:<slug>:progress` (`{done:{slug:date}, quiz:{slug:{last,best,total,date}}}`),
`ltai:<slug>:notes` (array of `{id,page,module,date,selected,note,exported}`).

## Rules

- Only edit here, then run `tools/sync-shared.sh`.
- No dependencies, no CDN, no web fonts. Must work on `file://`.
- Keep `core.js` framework-free and readable (it's also teaching material).
- Never write `*/` inside a CSS comment (e.g. a path like `sites/*/…`): it ends
  the comment and silently breaks the next rule. This happened once and
  removed every design token.
