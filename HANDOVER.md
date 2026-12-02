# HANDOVER — read this first, rewrite it last

_Last updated: 2026-12-02, end of session 03 (design system approved,
Phase 1 scaffolded, M00 written)._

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
- **M00 written** (`learn/00-welcome.html`, widgets `layer-map` and
  `package-explorer`), waiting for the user's review. `glossary.html`
  exists (static, D-012; 9 terms). M01–M09 still `soon`.
- Scope: **only Phase 1** until its gate passes.
- Preview: `cd sites && python3 -m http.server 8000`, then
  http://localhost:8000/ (hub) and /phase-1-dart-foundations/index.html.
- Git: remote `origin` (private GitHub), branch `main`. Session 03
  committed locally; **not pushed** (no standing push permission).

## Next steps (in order)

1. Process the user's notes on M00 (if any), then set its roadmap status to
   `reviewed` when they approve it.
2. Write M01 → M09 in order. Procedure per module (as done for M00): copy
   `shared/sample-module.html` (path changes in its header; M00 is a real
   example), read the package files first, verify Dart facts on dart.dev /
   api.dart.dev, run the exercise with the local SDK (Dart 3.14.0 at
   `~/fvm/default/bin`), then **remove its `soon: true`**, add glossary terms
   to **both** `glossary.html` and `SITE.glossary` (D-012) and search
   entries, run `tools/check_links.py`, browser-test (both themes, 375px),
   update the roadmap.
3. Then the site pages (playground, cheat sheet, level quiz, capstone,
   resources): remove each key from `SITE.soon` when built, and add the home
   page's "Explore" tiles (model: `shared/sample-home.html`).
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
- Package README says web "Requires COI headers", but `web/bitnet_worker.js`
  says a plain worker needs no COOP/COEP. Resolve when writing Phase 5 M06.
- Reference package snapshot: `0.3.0-beta.1` @ `f18e6d7` (checked again
  2026-12-02, still current).
