# HANDOVER — read this first, rewrite it last

_Last updated: 2026-12-02, end of session 04 (learner notes N-001–N-007,
appendix system, handover for the package fixes)._

## Current state

- Planning is complete: rules in `AGENTS.md`, specs in `docs/`, 7 curricula,
  the roadmap, the feedback system and the git repo.
- **Shared design system** (D-010, D-011) is in `shared/`. Since session 04
  it also supports **appendix pages** (D-013, `docs/SITE_SPEC.md` §4b):
  - `SITE.appendix`;
  - an "Appendix" section in the sidebar;
  - the breadcrumb on appendix pages;
  - search entries;
  - `[data-appendix-list]` cards;
  - the `.callout.side` pointer used in modules.
- **Phase 1 site** (`sites/phase-1-dart-foundations/`):
  - All 10 modules are written (`learn/00-welcome.html` …
    `learn/09-testing-basics.html`), with status `done (waiting for your
    review)` in the roadmap.
  - M00 now has `#whole-chat` (N-004) and two side-topic callouts.
  - **Appendix:**
    - `appendix/index.html`;
    - A1 `appendix/sdk-versions.html` ("Why the package needs Dart 3.14 and
      Flutter 3.50", N-007);
    - A2 `appendix/chat-history-at-scale.html` ("How big AI services keep a
      chat's history", N-005).
  - `glossary.html` has 51 terms, mirrored in `SITE.glossary`.
  - Still `soon` in `SITE.soon`: playground, cheatsheet, capstone,
    resources, level-quiz.
- **Hub** `sites/index.html`: Phase 1 is linked; phases 2–7 say "coming
  later".
- **Scope:** only Phase 1, until its gate passes.
- **Reference package work** (outside this project):
  - `package-work/HANDOVER-bitnet-session-fixes.md` is for a new Claude
    session in `/media/hema/work/Utanium/packages/bitnet_flutter_ai`:
    - Part A: 4 chat-history fixes, with a test harness and baseline numbers;
    - Part B: Dart-only split;
    - Part C: SDK minimum.
  - The user decided those fixes are applied **in the package itself**.
  - **This project's agents still treat the package as read-only** (AGENTS.md
    §3); the package session does the edits.
- **Preview:** `cd sites && python3 -m http.server 8000`, then
  http://localhost:8000/ (the hub) and /phase-1-dart-foundations/index.html.
- **Git:** remote `origin` (private GitHub), branch `main`. All work is in
  local commits; **nothing has been pushed** (no standing push permission).

## Next steps (in order)

1. The user reviews M00–M09 and the appendix (A1, A2). Record every note in
   `feedback/NOTES.md` first (exact words), then fix. Set a module to
   `reviewed` when it's approved.
2. When a learner question is a side topic, make it an appendix entry
   (L-003).
3. When the package fixes land (new commit, maybe a new version):
   - update the pages that show the changed behaviour, starting with M00
     `#whole-chat` (its prompts show the trailing space after
     `BITNETAssistant:`) and A2's "Measured on this package" box;
   - update `SITE.packageCommit` and footers;
   - write the N-006 appendix entry once the Dart-only split exists.
4. Build the site pages: playground (reuse the module widgets), cheat sheet,
   level quiz, resources, then the capstone ("Fake LLM engine", see the
   curriculum). Remove each key from `SITE.soon` when its page is built, and
   add the home page's "Explore" tiles (model: `shared/sample-home.html`).
5. Final QA for Phase 1, then the phase gate: retro, lessons, revised Phase 2
   curriculum, and the user says go.

## How a module or appendix page is built

1. Read the package files first and quote them exactly.
2. Run every example, walkthrough output and exercise with the local SDK
   (Dart 3.14.0 / Flutter 3.50.1 at `~/fvm/default/bin`), and paste the real
   output.
3. Check facts on official docs and list the sources in the session log.
4. Add glossary terms to both `glossary.html` and `SITE.glossary`.
5. Run `tools/check_links.py sites`.
6. Test in headless Chrome: both themes, 375px, console, contrast,
   `file://`.
7. Add a roadmap row, then commit.

## Open questions for the user

- **Push permission:** none standing. Push only when asked in the session.
- **Hosting:** local only, or publish later (GitHub Pages)? It doesn't affect
  the build.

## Open learner notes

- **N-006** (why the package depends on Flutter): deferred on purpose until
  the package's Dart-only split lands. See `feedback/NOTES.md`.

## Known issues / things to verify while writing

- **Testing recipe:** headless Chrome via a small Node CDP script (no install
  needed; `google-chrome` and Node 24 are present).
  - Enable `Emulation.setFocusEmulationEnabled`, or clipboard/focus tests
    fail.
  - Measure contrast in the browser. The design lint hook can't resolve CSS
    variables, so scoped ignores in `.impeccable/config.json` record the
    measurements.
- Never write `*/` inside a CSS comment (see `shared/README`).
- Running Wasm builds under Node needs `--experimental-wasm-exnref` (useful
  for Phase 5).
- Curriculum items marked "verify" in later phases must be checked when their
  module is written: llama.cpp CMake options, Android 16 KB page size flags,
  Emscripten flags, the pub.dev size limit, llama.cpp API names.
- The package README says web "Requires COI headers", but
  `web/bitnet_worker.js` says a plain worker needs no COOP/COEP. Resolve this
  when writing Phase 5 M06.
- **Found while writing Phase 1** (the package is read-only and was not
  changed). The pages say these plainly:
  - `platform_info_impl.dart` says `dart:io` would fail to compile on web,
    but only `dart:ffi` does;
  - `mocktail` is a dev dependency that no test imports.
- **Running the real model from Dart** (useful for Phase 6): `flutter test`
  with `BITNET_MODEL=~/.local/share/com.example.bitnet_flutter_ai_example/bitnet_flutter_ai/ggml-model-i2_s.gguf`
  and `LD_LIBRARY_PATH` set to the package's `native/build-linux` plus the
  bitnet.cpp lib folders. See the package handover §A.3.
- Reference package snapshot: `0.3.0-beta.1` @ `f18e6d7`.
