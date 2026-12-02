# HANDOVER — read this first, rewrite it last

_Last updated: 2026-12-02, end of session 03 (design system approved,
Phase 1 scaffolded)._

## Current state

- Planning complete (rules `AGENTS.md`, specs in `docs/`, 7 curricula,
  roadmap, feedback system, git repo).
- **Shared design system approved** by the user (D-010, D-011). `shared/`
  holds `core.css`, `core.js`, the samples and `page-skeleton.html`. Usage
  cheat sheet: `shared/README.md`.
- **Phase 1 scaffolded** (`sites/phase-1-dart-foundations/`): home
  `index.html`, `learn/index.html`, `assets/site.css`,
  `assets/site-data.js` (all 10 modules flagged `soon: true`; pages
  playground/cheatsheet/glossary/capstone/resources/level-quiz in
  `SITE.soon`), empty `assets/widgets/`, synced `assets/core/`.
- **Hub** `sites/index.html` drafted: self-contained, links Phase 1,
  phases 2–7 marked "coming later".
- No module pages exist yet. Scope: **only Phase 1** until its gate passes.
- Preview: `cd sites && python3 -m http.server 8000`, then
  http://localhost:8000/ (hub) and /phase-1-dart-foundations/index.html.
- Git: remote `origin` (private GitHub), branch `main`. Session 03
  committed locally; **not pushed** (no standing push permission).

## Next steps (in order)

1. Write `learn/00-welcome.html` by copying `shared/sample-module.html`
   (path changes listed in its header) and following
   `curriculum/phase-1-dart-foundations.md` M00 and `templates/`. Read the
   package files it quotes first. Then **remove its `soon: true`** in
   `assets/site-data.js`, add its glossary terms and search entries, run
   `tools/check_links.py`, test in the browser (both themes, 375px), and
   update the roadmap row.
2. Continue M01 → M09 in order, same procedure. Verify Dart facts against
   dart.dev / api.dart.dev and record URLs in the session log.
3. Then the site pages (playground, glossary, cheat sheet, level quiz,
   capstone, resources): remove each key from `SITE.soon` when built, and add
   the home page's "Explore" tiles (model: `shared/sample-home.html`).
4. Throughout: process learner notes as they arrive. Phase gate when
   Phase 1 is done.

## Open questions for the user

- **Push permission:** none standing. Push only when asked in the session.
- **Hosting:** local only, or publish later (GitHub Pages)? Doesn't affect
  the build.

## Open learner notes

None (see `feedback/NOTES.md`).

## Known issues / things to verify while writing

- Testing recipe: headless Chrome via a small Node CDP script (no
  install needed; `google-chrome` + Node 24 are present). Enable
  `Emulation.setFocusEmulationEnabled` or clipboard/focus tests fail.
  Measure contrast in the browser (canvas-normalised colours); the design
  lint hook can't resolve CSS variables.
- Never write `*/` inside a CSS comment (see shared/README).
- Curriculum items marked "verify" (llama.cpp CMake options, Android 16 KB
  page size flags, Emscripten flags, pub.dev size limit, llama.cpp API
  names) must be checked against official docs when their module is written.
- Sample-page Dart statements are placeholders; verify against dart.dev
  when writing the real M02.
- Reference package snapshot: `0.3.0-beta.1` @ `f18e6d7` (checked again
  2026-12-02, still current).
