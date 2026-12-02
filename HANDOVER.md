# HANDOVER — read this first, rewrite it last

_Last updated: 2026-12-02, end of session 03 (design approved, Phase 1
scaffolded, all ten Phase 1 modules written)._

## Current state

- Planning complete (rules `AGENTS.md`, specs in `docs/`, 7 curricula,
  roadmap, feedback system, git repo).
- **Shared design system approved** (D-010, D-011). `shared/` holds
  `core.css`, `core.js`, samples, `page-skeleton.html`; cheat sheet in
  `shared/README.md`.
- **Phase 1 site** (`sites/phase-1-dart-foundations/`):
  - All 10 modules written: `learn/00-welcome.html` … `learn/09-testing-basics.html`.
    Status `done (waiting for your review)` in the roadmap.
  - 16 widgets in `assets/widgets/` (list in the session log). Reusable
    ones: `code-steps` (stepper stage: code + real compiler/test output)
    and `exception-picker` (scenario → pick an answer; configurable labels).
  - `glossary.html` (static, D-012) with 47 terms, mirrored in
    `SITE.glossary`; search entries for every module.
  - Still `soon` in `SITE.soon`: playground, cheatsheet, capstone,
    resources, level-quiz. Home page has no "Explore" tiles yet.
- **Hub** `sites/index.html`: Phase 1 linked, phases 2–7 "coming later".
- Scope: **only Phase 1** until its gate passes.
- Preview: `cd sites && python3 -m http.server 8000`, then
  http://localhost:8000/ (hub) and /phase-1-dart-foundations/index.html.
- Git: remote `origin` (private GitHub), branch `main`. Every module is a
  local commit; **nothing pushed this session** (no standing push permission).

## Next steps (in order)

1. The user reviews M00–M09. Record every note in `feedback/NOTES.md`
   first (exact words), then fix; set a module to `reviewed` when approved.
2. Build the site pages: playground (reuse module widgets), cheat sheet,
   level quiz, resources, then the capstone ("Fake LLM engine",
   curriculum). Remove each key from `SITE.soon` when built and add the
   home page's "Explore" tiles (model: `shared/sample-home.html`).
3. Final QA for Phase 1, then the phase gate (retro, lessons, revise the
   Phase 2 curriculum, user says go).

## How a module was built (repeat for site pages)

Read the package files first and quote them exactly; run every example,
walkthrough output and exercise with the local SDK (Dart 3.14.0 /
Flutter 3.50.1 at `~/fvm/default/bin`); paste real output; check facts on
dart.dev / api.dart.dev (sources in the session log); add glossary terms
to both `glossary.html` and `SITE.glossary`; `tools/check_links.py sites`;
headless Chrome test (both themes, 375px, console, contrast); check quiz
answer positions; screenshot; roadmap row; commit.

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
  Measure contrast in the browser; the design lint hook can't resolve CSS
  variables (scoped ignores per page record the measurements).
- Never write `*/` inside a CSS comment (see shared/README).
- Running Wasm builds under Node needs `--experimental-wasm-exnref`
  (useful for Phase 5).
- Curriculum items marked "verify" in later phases (llama.cpp CMake
  options, Android 16 KB page size flags, Emscripten flags, pub.dev size
  limit, llama.cpp API names) must be checked when their module is written.
- Package README says web "Requires COI headers", but `web/bitnet_worker.js`
  says a plain worker needs no COOP/COEP. Resolve when writing Phase 5 M06.
- Found while writing Phase 1 (package is read-only, not changed):
  `platform_info_impl.dart` says `dart:io` would fail to compile on web
  (only `dart:ffi` does); `mocktail` is a dev dependency no test imports.
  Pages say this plainly.
- Reference package snapshot: `0.3.0-beta.1` @ `f18e6d7` (still current).
