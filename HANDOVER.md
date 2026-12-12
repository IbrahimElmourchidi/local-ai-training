# HANDOVER — read this first, rewrite it last

_Last updated: 2026-12-12, end of session 06 (Phase 1 follows the package's
uncommitted "Memory for long chats"; N-008, D-015)._

## Current state

- Planning is complete: rules in `AGENTS.md`, specs in `docs/`, 7 curricula,
  the roadmap, the feedback system and the git repo.
- **Shared design system** (D-010, D-011) is in `shared/`, with appendix
  support (D-013, `docs/SITE_SPEC.md` §4b).
- **Phase 1 site** (`sites/phase-1-dart-foundations/`):
  - All 10 modules are written, status `done (waiting for your review)`.
  - **Matches package `0.4.0-beta.1` @ `26ad440` + the uncommitted changes
    of 2026-12-12** (`SITE.packageCommit`, D-014, D-015). Checksum of those
    changes in the session 06 log. Session 06 re-checked every quote and
    claim and re-measured compaction, recall and facts with the real model.
  - **Appendix:** A1 `sdk-versions.html`, A2 `chat-history-at-scale.html`
    (both updated for 0.4.0), A3 `dart-without-flutter.html` (new, N-006).
  - Phase time: 480 min of modules (M06 went 40 → 45) + capstone ~3 h ≈ 11 h.
  - `glossary.html` has 51 terms, mirrored in `SITE.glossary`.
  - Still `soon` in `SITE.soon`: playground, cheatsheet, capstone,
    resources, level-quiz.
- **Hub** `sites/index.html`: Phase 1 is linked; phases 2–7 say "coming
  later".
- **Scope:** only Phase 1, until its gate passes.
- **Reference package:** the user applied the fixes from
  `package-work/HANDOVER-bitnet-session-fixes.md` (Parts A and C; Part B as a
  `bitnet_core.dart` entry file, not a separate package). The package stays
  read-only for this project's agents (AGENTS.md §3).
- **Preview:** `cd sites && python3 -m http.server 8000`, then
  http://localhost:8000/ and /phase-1-dart-foundations/index.html.
- **Git:** remote `origin` (private GitHub), branch `main`. Local commits
  only; **nothing has been pushed** (no standing push permission).

## Next steps (in order)

1. The user reviews M00–M09 and A1–A3 (the 0.4.0 changes are mostly in M00
   `#whole-chat`, M06 `#flutter-flag` + the widget, A2 and A3). Record every
   note in `feedback/NOTES.md` first (exact words), then fix. Set a module to
   `reviewed` when it's approved.
2. Side-topic questions become appendix entries (L-003).
3. If the package moves again (check `git status` too, not only
   `git log`: L-004): follow D-014/D-015 (mechanical quote check, claim
   re-read, re-measure, update `SITE.packageCommit`). The quote-check and
   headless-Chrome scripts are described in the session 06 log; rebuild
   them in the scratchpad. If the user commits the 2026-12-12 changes
   unchanged (same checksum), only `SITE.packageCommit` and the widget
   header comments need the new hash.
4. Build the site pages: playground (reuse the module widgets), cheat sheet,
   level quiz, resources, then the capstone ("Fake LLM engine"). Remove each
   key from `SITE.soon` when its page is built, and add the home page's
   "Explore" tiles (model: `shared/sample-home.html`).
5. Final QA for Phase 1, then the phase gate: retro, lessons, revised Phase 2
   curriculum, and the user says go.

## Open questions for the user

- **Push permission:** none standing. Push only when asked in the session.
- **Hosting:** local only, or publish later (GitHub Pages)?
- **Contrast in shared code (light theme):** string/number tokens on
  highlighted code lines measure 4.30 / 4.07:1, M03's timeline ✓ 4.39:1
  (target 4.5). Pre-existing, in `shared/core.css` and the M03 widget. Fixing
  means slightly darker syntax colours on highlighted lines; ask before
  changing the approved design (D-011).

## Open learner notes

- None. N-008 is applied (D-015, L-004).

## Known issues / things to verify while writing

- **Testing recipe:** headless Chrome via a small Node CDP script
  (`google-chrome` and Node 24 are present).
  - Enable `Emulation.setFocusEmulationEnabled`, or clipboard/focus tests
    fail.
  - Convert computed colours through a 1×1 canvas before computing
    contrast: the theme uses `color-mix()`, which a regex parser misreads.
  - The design lint hook can't resolve CSS variables; scoped ignores in
    `.impeccable/config.json` record the measurements.
- **Running the package's real-model tests:** `git archive HEAD` the
  package into the scratchpad, `flutter pub get`, then
  `BITNET_MODEL=~/.local/share/com.example.bitnet_flutter_ai_example/bitnet_flutter_ai/ggml-model-i2_s.gguf`
  and `LD_LIBRARY_PATH=<pkg>/native/build-linux:<pkg>/../bitnet.cpp/build-linux/3rdparty/llama.cpp/src:<pkg>/../bitnet.cpp/build-linux/3rdparty/llama.cpp/ggml/src`,
  `flutter test test/session_reuse_test.dart -r expanded` (and
  `session_restore_real_test.dart`). Don't run builds in parallel when
  timings matter.
- Never write `*/` inside a CSS comment (see `shared/README`).
- Running Wasm builds under Node needs `--experimental-wasm-exnref`.
- Curriculum items marked "verify" in later phases must be checked when their
  module is written (llama.cpp CMake options, Android 16 KB page size,
  Emscripten flags, pub.dev size limit, llama.cpp API names).
- **Stale anchors in unbuilt curricula** (fix at each phase's gate, D-014):
  Phase 3 M08 and Phase 6 cite the header's "ABI v2 notes" (now v4, with
  `bn_prompt_slot` / `bn_slot_*`); Phase 7 cites `version: 0.3.0-beta.1`
  and the 0.3.0 release commit. Phase 6 M04 (KV cache) and M08 (chat
  templates) should use the 0.4.0 slots, snapshots and the trailing-space
  story; Phase 2 M05 (storage) can use `ChatStore`.
- The package README says web "Requires COI headers", but
  `web/bitnet_worker.js` says a plain worker needs no COOP/COEP. Resolve in
  Phase 5 M06.
- **Found in the package** (read-only; pages say these plainly where
  relevant):
  - `platform_info_impl.dart` says `dart:io` would fail to compile on web,
    but only `dart:ffi` does;
  - `mocktail` is a dev dependency that no test imports;
  - `device_health.dart` still imports `flutter/foundation` only for
    `@immutable`;
  - the pubspec still depends on Flutter, so a standalone Dart SDK can't
    install the package (A3);
  - iOS xcframeworks aren't rebuilt for ABI v4 (`ios/WORK_LEFT.md`).
  - **Bug (uncommitted code, 2026-12-12):** between-turns compaction
    (`_maintain`) takes its budget from the session's `options`, not the
    turn's. With a 512-token context and default `maxNewTokens` 512 the
    budget is 0: every reply cuts the window to its last exchange, and
    `contextUsage` shows `/ 0 tokens`. Makes `session_reuse_test.dart`
    "eviction when full" fail. Pages don't depend on it (default 4,096
    context). Tell the user; the package is theirs to fix.
  - `ChatMessage`'s constructor is no longer `const` (breaking, not listed
    as breaking in the CHANGELOG).
  - The facts list can contain "I have no … mentioned." lines.
