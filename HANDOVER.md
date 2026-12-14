# HANDOVER — read this first, rewrite it last

_Last updated: 2026-12-14, end of session 07 (Phase 1 gate passed; Phase 2
scaffolded and M00 written)._

## Current state

- **Phase 1** (`sites/phase-1-dart-foundations/`): M00–M09 and A1–A3
  `reviewed` (user, 2026-12-14, no notes). Gate passed (retro
  `feedback/retros/phase-1.md`, D-016). Matches package `0.4.0-beta.1` @
  `b462203`. **Deferred** (D-016, still tagged `soon`): playground, cheat
  sheet, level quiz, resources, capstone ("Fake LLM engine").
- **Phase 2** (`sites/phase-2-flutter-plugins/`, accent `#2ec4b6`):
  scaffolded (home, learn index, glossary with 12 terms, site-data). **M00
  "Packages, plugins and FFI packages"** is `done (waiting for your review)`.
  M01–M08 are `soon`. Phase time: 370 min of modules + capstone ~3 h ≈ 9 h
  (L-001). Curriculum revised at the gate: `plugin_ffi` is deprecated in
  Flutter 3.50.1 (use `package_ffi`, build hooks); the `plugin` template
  generates Pigeon code behind a platform interface (affects M02/M03).
- **Hub** `sites/index.html`: Phases 1 and 2 linked; 3–7 "coming later".
- **Reference package:** `b462203` ("Release 0.4.0-beta.1: memory for long
  chats"), clean working tree. Read-only (AGENTS.md §3).
- **Preview:** `cd sites && python3 -m http.server 8000`, then
  http://localhost:8000/phase-2-flutter-plugins/learn/00-package-types.html.
  (Session 07 left one running for the user's review; stop it when the
  review is done: L-002.)
- **Git:** remote `origin` (private GitHub), branch `main`. Local commits
  only; **nothing has been pushed** (no standing push permission).

## Next steps (in order)

1. The user reviews Phase 2 M00. Record every note in `feedback/NOTES.md`
   first (exact words), then fix.
2. Write Phase 2 **M01 pubspec.yaml for plugins** (curriculum entry revised).
   Read `pubspec.yaml` and `example/pubspec.yaml` at `b462203`; run the
   exercise (add linux/android to a generated plugin, `flutter pub get`) in
   the scratchpad; pubspec-builder widget. Per the retro: add the widget to
   `playground.html` and lines to `cheatsheet.html` as each module is done
   (start both pages when M01 is done, with template-chooser too).
3. Continue M02–M08 in order. M02: check in the generated plugin code which
   channel class Pigeon uses before claiming it.
4. Any time: Phase 1's deferred pages (D-016).
5. At every session start: `git -C <package> status` and `log -1`; if it
   moved, run `tools/quotecheck.py` on both sites (L-004, D-015).

## Open questions for the user

- **Push permission:** none standing. Push only when asked in the session.
- **Hosting:** local only, or publish later (GitHub Pages)?
- **Contrast in shared code (light theme):** string/number tokens on
  highlighted code lines measure 4.30 / 4.07:1, M03's timeline ✓ 4.39:1
  (target 4.5). Pre-existing, in `shared/core.css` and the M03 widget. Fixing
  means slightly darker syntax colours on highlighted lines; ask before
  changing the approved design (D-011).

## Open learner notes

- None.

## Known issues / things to verify while writing

- **Testing recipe:** headless Chrome via a small Node CDP script
  (`google-chrome` and Node 24 are present). Quotes: `python3
  tools/quotecheck.py sites/<site> <package path> <rev>`.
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
- Sidebar current-module number contrast measures 2.9:1 (light) in both
  sites; pre-existing design (D-011), not changed. Ask before changing.
- Flutter on this machine: 3.50.1 / Dart 3.14.0. Phase 2 facts were checked
  against it (session 07 log lists the docs pages).
- Running Wasm builds under Node needs `--experimental-wasm-exnref`.
- Curriculum items marked "verify" in later phases must be checked when their
  module is written (llama.cpp CMake options, Android 16 KB page size,
  Emscripten flags, pub.dev size limit, llama.cpp API names).
- **Stale anchors in unbuilt curricula** (fix at each phase's gate, D-014):
  Phase 3 M08 and Phase 6 cite the header's "ABI v2 notes" (now v4, with
  `bn_prompt_slot` / `bn_slot_*`); Phase 7 cites `version: 0.3.0-beta.1`
  and the 0.3.0 release commit. Phase 6 M04 (KV cache) and M08 (chat
  templates) should use the 0.4.0 slots, snapshots and the trailing-space
  story. (Phase 2's anchors were fixed at its gate, 2026-12-14.)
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
  - **Bug (still in `b462203`):** between-turns compaction
    (`_maintain`) takes its budget from the session's `options`, not the
    turn's. With a 512-token context and default `maxNewTokens` 512 the
    budget is 0: every reply cuts the window to its last exchange, and
    `contextUsage` shows `/ 0 tokens`. Makes `session_reuse_test.dart`
    "eviction when full" fail. Pages don't depend on it (default 4,096
    context). Tell the user; the package is theirs to fix.
  - `ChatMessage`'s constructor is no longer `const` (breaking, not listed
    as breaking in the CHANGELOG).
  - The facts list can contain "I have no … mentioned." lines.
