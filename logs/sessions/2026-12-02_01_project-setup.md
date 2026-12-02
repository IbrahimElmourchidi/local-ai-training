# Session 2026-12-02 #01 — Project setup

- Agent/model: Claude Code (Opus 5.5), started from the
  `bitnet_flutter_ai` package folder.
- Goal: set up a multi-day workspace for seven learning websites (one per
  phase of the learning list), modelled on the concept of
  https://claude.nagdy.me/.

## Background

In the same conversation, the user (author of `bitnet_flutter_ai`, built by
vibe coding) asked for the list of concepts and packages needed to build such
a package as a junior Flutter developer. The answer had seven phases: Dart
foundations, Flutter plugins, native interop, native builds, web/WASM,
on-device AI, professional release. These became the seven sites.

## Done

- Studied the reference site's concept (home, /learn, getting-started,
  slash-commands pages): levelled modules with minutes, sidebar +
  breadcrumb, Guided Tutorial / Try It Yourself / Compare / Details cards,
  quizzes that explain answers, "Find your level", cheat sheet, ⌘K search,
  prev/next, report-an-issue link. Colours/fonts were not visible (the fetch
  returned markdown), so the design is our own (D-004).
- Read the package to anchor the curriculum: confirmed paths for
  isolates (`engine_native.dart` `_Cmd*`/`_Msg*`, `model_cache.dart`
  `Isolate.run`), conditional imports, `Utf8StreamDecoder` /
  `TurnStopDetector` (in `bitnet_engine.dart`), `using((arena) …)` in
  `native_library.dart`, ffigen/jnigen configs, `@JS` + extension types in
  `engine_web.dart`, BM25, patches, podspec dead-strip comment,
  `abiFilters` in `android/build.gradle`.
- Findings worth teaching: the package has **no MethodChannel**;
  `plugin_platform_interface` is declared in pubspec but **not imported
  anywhere in lib/** (Phase 2 M04 discusses this).
- Created: AGENTS.md, CLAUDE.md, README.md, HANDOVER.md;
  docs/ROADMAP.md (generated from curricula: 74 modules), SITE_SPEC.md,
  CONTENT_GUIDE.md, WORKFLOW.md, DECISIONS.md (D-001…D-006);
  curriculum/README.md + 7 phase files; templates/module-outline.md;
  tools/sync-shared.sh, tools/check_links.py; shared/README.md;
  sites/phase-*/README.md (7 empty site folders); this log.

## Files changed

All files in `/home/hema/Desktop/localAITraining/` (new folder). Nothing in
the package was modified.

## Sources checked

- https://claude.nagdy.me/ , /learn , /learn/getting-started ,
  /learn/slash-commands: structure and teaching concept only.

## Problems / surprises

- No technical problems. Curriculum facts (flag names, 16 KB page-size
  guidance, Emscripten flags, pub size limit, llama.cpp function names) are
  marked "verify" in the curriculum and must be checked when each module is
  written.

## Not finished

- No HTML/CSS/JS written yet: shared design system and all sites are `todo`.
- Not a git repository yet (user's call).

## Next

See `HANDOVER.md`: build `shared/` + a sample module page, get design
approval, then scaffold Phase 1.
