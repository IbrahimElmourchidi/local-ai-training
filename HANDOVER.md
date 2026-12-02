# HANDOVER — read this first, rewrite it last

_Last updated: 2026-12-02, end of session 03 (shared design system)._

## Current state

- Planning complete (rules `AGENTS.md`, specs in `docs/`, 7 curricula,
  roadmap, feedback system, git repo).
- **Shared design system built and browser-tested, waiting for design
  approval.** `shared/`: `core.css`, `core.js`, `sample-module.html` (every
  component), `sample-home.html`, `page-skeleton.html`, sample data and two
  demo widgets. Usage cheat sheet: `shared/README.md`. Implementation
  choices: `docs/DECISIONS.md` D-010.
- Preview: `cd shared && python3 -m http.server 8000`, then
  http://localhost:8000/sample-module.html and /sample-home.html.
- No site pages exist yet. Scope: **only Phase 1** until its gate passes.
- Git: remote `origin` (private GitHub), branch `main`. Session 03 committed
  locally; **not pushed** (no standing push permission).

## Next steps (in order)

1. **Design approval.** Ask the user to look at the samples (both themes,
   phone width, try the Notes panel: select text → ✎ Note → Copy for
   chat). Record every comment as a note (`feedback/NOTES.md`) and apply it
   in `shared/`. When approved: set "Design approved by user" to `done` in
   the roadmap and add a decision entry.
2. Scaffold `sites/phase-1-dart-foundations/`: copy `page-skeleton.html` →
   `index.html` (use `sample-home.html` as the model), create
   `assets/site.css` (`:root { --phase-accent: #4fa3ff; }`),
   `assets/site-data.js` with all 10 modules from
   `curriculum/phase-1-dart-foundations.md` (fields as in
   `shared/sample-site-data.js`, set `packageVersion`/`packageCommit`, no
   `hubUrl`), `learn/index.html` (`data-module-list data-group`), then run
   `tools/sync-shared.sh`.
3. Build Phase 1 modules in order, starting with `00-welcome`, by copying
   `shared/sample-module.html` (path changes listed in its header).
4. Build `sites/index.html` (hub of all seven sites) once Phase 1's home
   page exists.
5. Throughout: process learner notes as they arrive. Phase gate when
   Phase 1 is done.

## Open questions for the user

- **Design approval** (step 1).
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
- Reference package snapshot: `0.3.0-beta.1` @ `f18e6d7` (still current).
