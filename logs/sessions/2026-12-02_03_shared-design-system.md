# Session 2026-12-02 #03 — Shared design system

- Agent/model: Claude Code (Opus 5.5)
- Goal: build `shared/` (core.css, core.js, page skeleton, sample module page
  with every component, Notes panel with Markdown export) and serve it for
  design approval (HANDOVER next steps 1–2).

## Done
- `shared/core.css`: tokens (dark default + light), layout (sticky top bar,
  sidebar that becomes a drawer below 1024px, right rail ≥1280px), all
  components, home/index pieces, reduced motion, print.
- `shared/core.js`: generated chrome from `window.SITE`; code highlighting +
  `data-hl` + file header + copy (clipboard API with execCommand fallback);
  ARIA tabs with arrow keys; stepper driving a widget's `render(state)`
  (Back/Next/Play/Restart, "All steps as text"); quiz with per-option
  explanations, score saved to progress; glossary tooltips; search palette;
  theme toggle; progress + complete button; Notes panel (selection button
  "✎ Note", `n` key, top-bar button, "Report a problem" prefill, this page /
  all pages, delete, Copy for chat, Download .md, include-exported).
- `shared/sample-module.html` (every component; real package excerpt from
  `lib/src/engine/bitnet_engine.dart`, extension `BitNetEngineText`, read
  at `f18e6d7`), `sample-home.html`, `page-skeleton.html`,
  `sample-site-data.js`, `sample-widgets.js`; `shared/README.md` rewritten
  as a usage cheat sheet.
- Tested in headless Chrome (CDP script in the scratchpad), both `file://`
  and `python3 -m http.server`: no console errors; all components render
  and work; notes export matches the inbox format (multi-line notes
  indented, selected text quoted); contrast ≥4.5:1 for every measured text
  pair in both themes; no horizontal overflow at 375px; drawer opens and
  moves focus.
- D-010 added; SITE_SPEC §6 points to the final tokens; feedback/README
  mentions the export's header comment line.

## Files changed
- shared/core.css, core.js, page-skeleton.html, sample-module.html,
  sample-home.html, sample-site-data.js, sample-widgets.js, README.md
- docs/ROADMAP.md, docs/DECISIONS.md, docs/SITE_SPEC.md, feedback/README.md
- .gitignore (design hook cache), .impeccable/config.json (two scoped
  low-contrast ignores for the samples: the static scanner can't resolve CSS
  variables; real contrast was measured and passes)

## Sources checked
- No new facts taught (sample content is placeholder). Dart claims used in
  the sample (async* returns a Stream, body starts on listen, `map` returns
  a new stream) are standard; they must be verified against dart.dev when
  the real M02 is written.

## Learner notes processed
- none (inbox empty, no notes in chat)

## Lessons applied
- none active yet

## Problems / surprises
- A CSS header comment contained the path `sites/*/assets/core/`; its `*/`
  closed the comment and the leftover text swallowed the whole `:root`
  token rule (layout collapsed to one column). Fixed; rule added to
  shared/README.
- Headless Chrome needs focus emulation for clipboard writes and focus
  events; with it, copy and tooltips work.
- Design lint flagged side-bar accent borders (callouts, "Why this
  matters" card): replaced with a tinted full border + tinted background
  (type still shown by the title icon). Text contrast re-measured ≥12:1.
- Lowered-contrast tokens raised: light `--ok` → `#137a51`, `--syn-com` in
  both themes.

## Not finished
- Design approval by the user (waiting).

## Next
- Get design approval (or apply design notes), then scaffold Phase 1.
