# HANDOVER — read this first, rewrite it last

_Last updated: 2026-12-02, end of session 02 (feedback system, git)._

## Current state

- Planning is complete; **no website code exists yet**.
- Rules: `AGENTS.md` (canonical), `CLAUDE.md` (imports it).
- Specs: `docs/SITE_SPEC.md` (architecture, page anatomy, components, design
  tokens), `docs/CONTENT_GUIDE.md` (style + accuracy), `docs/WORKFLOW.md`
  (session procedure + definition of done).
- Syllabus: `curriculum/phase-1…7` (74 modules + 7 capstones).
- Progress: `docs/ROADMAP.md`, everything `todo`.
- Tools: `tools/sync-shared.sh` (needs `shared/core.*` to exist first),
  `tools/check_links.py` (ready).
- Site folders exist in `sites/` with a README each, no pages.
- **Learner feedback system** is set up: `feedback/README.md` (procedure),
  `feedback/NOTES.md` (register, empty), `feedback/LESSONS.md` (empty),
  `feedback/inbox/`, `feedback/retros/`, `templates/phase-retro.md`. The
  Notes panel (in-page note taking + Markdown export) is part of the shared
  design system to build next.
- Git: repo initialised, remote `origin` =
  https://github.com/Utanium-Programming-Corporation/localAI-tutorials
  (private), branch `main`, initial commit pushed.
- Scope right now: **only Phase 1** is built. The user reads it while it's
  built and sends notes. Phases 2–7 wait for the Phase 1 gate.

## Next steps (in order)

1. **Build the shared design system** in `shared/`:
   `core.css`, `core.js`, `page-skeleton.html`, `sample-module.html`, as
   described in `shared/README.md` and `docs/SITE_SPEC.md` §3–§7. The sample
   page should show every component (callouts, code with copy, tabs,
   stepper, quiz with explanations, glossary tooltip, exercise with hidden
   solution, prev/next, search, theme toggle, progress, **Notes panel with
   export**) with placeholder content and a dummy `window.SITE`. Test the
   Notes export: its Markdown must match the inbox format in
   `feedback/README.md`.
2. Show the sample page to the user (serve with `python3 -m http.server` from
   `shared/`) and **get design approval**. Record it in the roadmap and in
   `docs/DECISIONS.md`.
3. Scaffold `sites/phase-1-dart-foundations/` (folders, `assets/site.css`
   with accent `#4fa3ff`, `assets/site-data.js` with all 10 modules from the
   curriculum), run `tools/sync-shared.sh`, build `index.html` and
   `learn/index.html`.
4. Build Phase 1 modules in order, starting with `00-welcome`.
5. Build `sites/index.html` (hub of all seven sites) once Phase 1's home
   page exists.
6. Throughout: process learner notes as they arrive (`feedback/README.md`).
   When Phase 1 is done, run the phase gate. Don't start Phase 2 before the
   user says go.

## Open questions for the user

- **Push permission:** none standing yet. Push only when the user asks
  in the session (AGENTS.md rule 9). If the user grants standing
  permission, record it here.
- **Hosting:** keep local only, or publish later (GitHub Pages etc.)?
  Doesn't affect the build (static files).

## Open learner notes

None yet (see `feedback/NOTES.md`).

## Known issues / things to verify while writing

- Curriculum items marked "verify" (llama.cpp CMake option names, Android
  16 KB page-size flags, Emscripten flags, pub.dev size limit, current
  llama.cpp API names) must be checked against official docs when their
  module is written.
- Reference package snapshot: `0.3.0-beta.1` @ `f18e6d7`. Its working tree
  had an uncommitted change to `example/pubspec.lock` at setup time
  (irrelevant to content).
