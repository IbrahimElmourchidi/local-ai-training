# Session 2026-12-02 #03 — Shared design system

- Agent/model: Claude Code (Opus 5.5)
- Goal (extended after approval: scaffold Phase 1 + hub): build `shared/` (core.css, core.js, page skeleton, sample module page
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

### After design approval (same session)
- User approved the design ("ok, design approved"). D-011.
- core.js/core.css: "coming soon" state: `soon: true` on a module or a key
  in `SITE.soon` renders it unlinked with a "soon" tag (sidebar, cards, top
  nav, prev/next); soon modules are left out of search. Sample data shows it.
- Phase 1 scaffolded: `index.html` (home), `learn/index.html`,
  `assets/site.css` (accent `#4fa3ff`), `assets/site-data.js` (10 modules,
  all `soon`; 6 page keys `soon`), `assets/widgets/` (empty), README;
  `tools/sync-shared.sh` run.
- `sites/index.html` hub: self-contained, phase 1 linked, 2–7 "coming later".
- Checked: `tools/check_links.py` OK; headless Chrome on file:// for hub,
  home, learn index: no console errors, no overflow at 375px, text
  contrast ≥5.4:1 in both themes (hub badge number darkened from 4.38).
- Package still at `0.3.0-beta.1` @ `f18e6d7`.

### Module 00 (same session, user asked "create module 00")
- `learn/00-welcome.html`: setup (versions, `flutter doctor`), first console
  app, the layer map, where each phase fits, how to use the site; package
  excerpts from `lib/bitnet_flutter_ai.dart` (doc comment quick start, lines
  15–32 exports) and `example/lib/main.dart` (lines 473–480, dedented);
  4 mistakes, 2-part exercise, 6-question quiz.
- Widgets: `assets/widgets/layer-map.js` (13-step "follow one prompt"
  stepper, native and web columns), `package-explorer.js` (18 folders →
  what they hold + which phase teaches them). Styles in `assets/site.css`.
- `glossary.html` (static, D-012) with 9 terms; `SITE.glossary` and 6
  search entries; M00 `soon` flag and the `glossary` soon key removed.
- Shared: `.glossary` styles in core.css (synced).
- CONTENT_GUIDE §6 quiz JSON example corrected to the shape core.js reads
  (`t`/`ok`, HTML text).
- Exercise run for real: `dart create -t console hello_dart`, `dart run`
  ("Hello world: 42!", then "hello"), `dart analyze` (unused-import warning,
  then "No issues found!"), wrong-folder error text captured; grep for
  `class BitNetEngine` → `lib/src/engine/bitnet_engine.dart:221`.
  Dart 3.14.0, Flutter 3.50.1, Linux. `flutter doctor --help` checked for `-v`.
- Checks: check_links OK (5 pages); headless Chrome file:// and http: no
  console errors, all 13 steps render, explorer works, every text node
  ≥4.5:1 in both themes, no overflow at 375px. Design-hook low-contrast
  flags on 00-welcome.html are the CSS-variable false positive; scoped
  ignore added with the measurement.

#### Sources checked (M00)
- https://dart.dev/tools/dart-create (templates, console is default)
- https://dart.dev/tools/dart-run (no-arg form runs bin/<package>.dart)
- https://docs.flutter.dev/reference/flutter-cli (`flutter doctor`)
- https://dart.dev/get-dart ("Flutter SDK … includes the full Dart SDK")
- https://github.com/microsoft/BitNet ("based on the llama.cpp framework")
- https://dart.dev/language/concurrency, https://dart.dev/language/isolates
  (own memory, own event loop, message passing)
- https://dart.dev/interop/c-interop (dart:ffi calls C on native platforms)
- Package files read at f18e6d7: lib/bitnet_flutter_ai.dart,
  lib/src/engine/{bitnet_engine,engine_native,engine_web,generation_options}.dart,
  lib/src/session/bitnet_session.dart, lib/src/exceptions/bitnet_exception.dart,
  lib/src/model/bitnet_model_info.dart, native/bitnet_bridge.h,
  native/CMakeLists.txt, web/bitnet_worker.js, README (Requirements,
  Architecture, Web, Prism), example/lib/main.dart.
- Noticed, not used: `web/bitnet_worker.js` says a plain worker needs no
  COOP/COEP headers, while the README's platform table says web "Requires
  COI headers". Check when writing Phase 5 M06.

### Modules 01–09 (same session; user chose "All Phase 1 modules")
- Written in order, one commit each: M01 Futures (`492410c`), M02 Streams
  (`5fb5ca1`), M03 Isolates (`ff7b989`), M04 Modern types (`407a385`),
  M05 Bytes/UTF-8 (`aec1115`), M06 Conditional imports (`6539c17`), M07
  Errors (`392faca`), M08 API design (`9669795`), M09 Testing (`162c94e`).
- Widgets (assets/widgets/): event-loop, predict-output (M01);
  stream-marbles, stream-pipeline (M02); isolate-timeline, message-protocol
  (M03); code-steps (generic stepper stage, M04/M06/M07/M08/M09),
  modifier-builder (M04); utf8-splitter (M05); platform-picker (M06);
  exception-picker (M07, made generic and reused in M09); semver-sorter (M08).
- Per module: package anchors read and quoted exactly at f18e6d7 (highlight
  lines checked by script); every example, walkthrough output and exercise
  run with Dart 3.14.0 (outputs pasted verbatim, long paths shortened to …);
  glossary (47 terms now, page + SITE.glossary) and search entries;
  check_links OK; headless Chrome on file:// in both themes and at 375px:
  no console errors, contrast ≥4.5:1, no overflow; widget logic checked by
  script against real Dart results; quiz answer positions balanced;
  screenshots reviewed; scoped design-hook ignores with measurements.
- Corrections found by running code (curriculum updated):
  - naive decode of a split 🙂 prints 3× U+FFFD, not 2;
  - `dart:io` compiles for the web (both compilers); only `dart:ffi` is a
    compile error. Calls into `dart:io`/`dart:isolate` throw at runtime;
  - an unawaited `expectLater` still fails the test in package:test; the
    real "passes but tests nothing" case is checking a listen-filled list
    immediately.
- For the package author (not changed, read-only): `platform_info_impl.dart`
  comment says `dart:io` "would fail to compile" on web; `mocktail` is a dev
  dependency that no test imports.

#### Sources checked (M01–M09)
##### M01 sources
- https://dart.dev/language/concurrency ("the event loop processes events in the order they're queued, one at a time")
- https://dart.dev/language/async ("executes only until it encounters its first await"; break in await for unsubscribes)
- https://api.dart.dev/stable/dart-async/scheduleMicrotask.html (microtasks before timers)
- https://api.dart.dev/stable/dart-async/Future/wait.html (eagerError false; first error)
- https://api.dart.dev/stable/dart-async/Future/timeout.html (TimeoutException)
- https://api.dart.dev/stable/dart-async/Completer-class.html, .../unawaited.html
- https://docs.flutter.dev/perf/ui-performance (~16 ms per frame at 60 fps)
- All print orders, error outputs, Future.wait timing, timeout, Completer example and the exercise were run with Dart 3.14.0.
- Package: lib/src/cache/model_cache.dart (ensureModel lines 46–63, cachedStatus 162–172), engine_native.dart (_pendingInit Completer ~401).
##### M02 sources
- https://dart.dev/libraries/async/using-streams ("the error is thrown by the loop statement")
- https://dart.dev/libraries/async/creating-streams (body starts on listen; after cancel "the yield instead acts as a return statement"; StreamController sync)
- https://dart.dev/language/async (break in await for unsubscribes)
- https://api.dart.dev/stable/dart-async/Stream-class.html (single-subscription: once; broadcast: any number)
- https://api.dart.dev/stable/dart-async/StreamController-class.html (onListen/onPause/onResume/onCancel, sync)
- Run with Dart 3.14.0: second listen → "Bad state: Stream has already been listened to."; await for error; break → finally; StreamController onListen/onCancel; pause backpressure; sync vs async controller; map/where/take results; exercise.
- Package: bitnet_engine.dart (BitNetEngineText), generation_options.dart (TokenEvent doc), bitnet_session.dart chat() lines 112–170 (trimmed).
##### M03 sources
- https://dart.dev/language/concurrency ("own memory and a single thread running an event loop"; "The Dart web platform, however, does not support isolates")
- https://dart.dev/language/isolates ("can't 'see' inside each others' memory")
- https://api.dart.dev/stable/dart-isolate/Isolate/run.html (since 2.19; closure may send unexpected state)
- https://api.dart.dev/stable/dart-isolate/SendPort/send.html (same-group messages "can contain any object" with listed exceptions)
- https://api.flutter.dev/flutter/foundation/compute.html (on web runs on the current event loop)
- https://docs.flutter.dev/perf/ui-performance (~16 ms per frame)
- Run with Dart 3.14.0: main-isolate vs Isolate.run timer ticks (0 vs 27); capturing `this` → "Illegal argument in isolate message: object is unsendable"; open ReceivePort keeps program alive (timeout exit 124) vs closed (exit 0); full worker exercise (analyze clean).
- Package: model_cache.dart _verifySha256 (Isolate.run), engine_native.dart message classes, _workerEntry, _InferenceWorker._onMessage, token loop (await Future.delayed(Duration.zero)), Isolate.spawn with onExit/onError, _onWorkerDied, request queue (_waiting/_tail: queued requests fail with BitNetNotLoadedException after worker death), native/bitnet_bridge.h single-thread note.
- Quiz answer positions rebalanced in M00–M03.
##### M04 sources
- https://dart.dev/language/class-modifiers (base/interface/final/sealed/abstract rules; sealed implicitly abstract; exhaustiveness)
- https://dart.dev/language/records (positional/named fields; structural typing; destructuring)
- https://dart.dev/language/patterns, https://dart.dev/language/branches (switch expressions, exhaustiveness)
- https://dart.dev/language/enums (enhanced enums: language 2.17+, const constructors)
- Run with Dart 3.14.0 (two-library test package): every modifier error message on the page; non_exhaustive_switch_expression message; wildcard hides missing case; records/patterns/enum outputs; exercise.
- Package: bitnet_exception.dart (sealed base, final subclasses), inference_backend.dart (abstract interface class, enum PromptStatus, final class NextToken), engine_native.dart _workerEntry record, chat_templates.dart _roleTag switch, model_cache.dart abstract final class ModelCache.

##### M05 Bytes, UTF-8 and streaming text
- https://api.dart.dev/dart-convert/Utf8Decoder-class.html (allowMalformed, chunked conversion)
- https://api.dart.dev/dart-core/String-class.html ("sequence of UTF-16 code units", runes)
- https://pub.dev/packages/characters (grapheme clusters)
- Local runs, Dart 3.14.0: byte/code-unit/rune/character counts; f0 9f 99 82; strict decode of "Hi " + f0 9f → FormatException: Unfinished UTF-8 octet sequence (at offset 5); naive allowMalformed per-piece results for 6 cut cases (match browser TextDecoder exactly); chunked Utf8Decoder "" → "Hi " → "Hi 🙂!"; exercise bin/split_decode.dart analyzed and run.
- Package: lib/src/engine/bitnet_engine.dart Utf8StreamDecoder (lines 114–171), test/utf8_stream_decoder_test.dart em-dash test. f18e6d7.

##### M06 Conditional imports
- Local builds, Dart 3.14.0 (dart run / dart compile js + node / dart compile wasm + node --experimental-wasm-exnref):
  - flags: VM js_interop=false html=false io=true; dart2js true/true/false; dart2wasm true/false/false
  - dart:io compiles on JS and Wasm; Platform calls throw "Unsupported operation: Platform._operatingSystem" / "_numberOfProcessors"
  - dart:isolate compiles on web; Isolate.run throws "Unsupported operation: new RawReceivePort" (JS) / "RawReceivePort" (Wasm)
  - dart:ffi: dart2js "Dart library 'dart:ffi' is not available on this platform."; dart2wasm adds "'dart:ffi' can't be imported when compiling to Wasm."
  - dart:js_interop on VM: "Dart library 'dart:js_interop' is not available on this platform."
  - conditional export exercise: linux / web; out.js has no "Platform"; multi-clause stub import works
  - mismatched web file: dart analyze "No issues found!", dart compile js "Method not found: 'currentPlatformName'."
  - kIsWeb-first runtime check works on JS; Platform-first throws
- Flutter 3.50.1 SDK: packages/flutter/lib/src/foundation/constants.dart:83 `const bool kIsWeb = bool.fromEnvironment('dart.library.js_interop');`
- Dart SDK lib/io/platform.dart: Platform.isAndroid has @pragma("vm:platform-const") (so the page does not claim both native branches end up in release binaries)
- Package (f18e6d7): bitnet_engine.dart import comment, device_profile.dart, platform_info_impl.dart, platform_info_web.dart, cache_location_io/web.dart (web file imports dart:io), device_inspector_impl.dart runtime Platform checks.
- Note for the package author (not changed): platform_info_impl.dart comment says dart:io "would fail to compile" on web; only dart:ffi does.

##### Doc check for M05–M09 (web-fetch agent, 2026-12-02; all pages HTTP 200)
- Utf8Decoder: "Throws a FormatException if the encoded input contains invalid UTF-8 byte sequences and allowMalformed is false (the default)." / "invalid byte sequences are converted into one or more Unicode replacement characters, U+FFFD." https://api.dart.dev/dart-convert/Utf8Decoder-class.html
- String: "A sequence of UTF-16 code units." ; "Dart uses the name 'rune' for an integer representing a Unicode code point." https://api.dart.dev/dart-core/String-class.html
- characters: "user-perceived characters, also known as Unicode (extended) grapheme clusters." https://pub.dev/packages/characters
- Exception: "It is intended to be caught, and it should contain useful data fields." https://api.dart.dev/dart-core/Exception-class.html
- Error: "An Error object represents a program failure that the programmer should have avoided." https://api.dart.dev/dart-core/Error-class.html
- Error.throwWithStackTrace (since 2.16): "Throws error with associated stack trace stackTrace." https://api.dart.dev/dart-core/Error/throwWithStackTrace.html
- rethrow / catch(e, s) / finally: https://dart.dev/language/error-handling
- lib/src: "you should never import from another package's lib/src directory." https://dart.dev/tools/pub/package-layout
- @visibleForTesting: "Annotation on a public declaration that should only be used in tests." https://api.flutter.dev/flutter/meta/visibleForTesting-constant.html
- Versioning: 0.x shift is "the Dart community convention"; "^2.3.5 means the range of all versions from 2.3.5 to 3.0.0, not including 3.0.0." https://dart.dev/tools/pub/versioning
- package:test README: "The test runner won't consider the test finished until the returned Future completes." (expectLater/emits* not in README; verified by local runs) https://pub.dev/packages/test
- mocktail: "without the need for manual mocks or code generation"; when(() => cat.sound()).thenReturn('meow'); verify(() => cat.sound()).called(1); https://pub.dev/packages/mocktail
- Effective Dart titles: "AVOID catches without on clauses", "DON'T explicitly catch Error or types that implement it", "DO use rethrow to rethrow a caught exception" https://dart.dev/effective-dart/usage

##### M07 Errors
- Doc facts: see "Doc check for M05–M09" (Exception, Error, throwWithStackTrace, error-handling, Effective Dart titles).
- Local runs, Dart 3.14.0: five walkthrough programs (catch-all hides RangeError; on-clause exposes it; fixed; rethrow+finally order; unawaited future → "main is done" then Unhandled exception; dart analyze no issues for all); throw e vs rethrow first frame; StackTrace sent through SendPort (Isolate.spawn, same group) arrives as _StackTrace with original frames; Isolate.run rethrows StateError with original first frame; exercise bin/fake_llm_errors.dart.
- Package (f18e6d7): bitnet_exception.dart (11 final subclasses), engine_native.dart _init (rethrow + wrap), _asBitNet, _MsgError (no stack trace), _onWorkerDied; model_cache.dart finally closing owned client, HTTP status throw; engine_web.dart BitNetWasm-not-defined message; native_library.dart ABI messages; bitnet_session.dart out.addError(e, st).

##### M08 API design
- Doc facts: package-layout, versioning (caret, 0.x community convention), visibleForTesting (see doc check above).
- Local runs, Dart 3.14.0 (dart create package + console app with path dependency, lints 6.1.0 recommended): undefined_function for hidden name; implementation_imports info (fires only for files in the app's lib/, not bin/); invalid_use_of_visible_for_testing_member warning; deprecated_member_use info with custom message; must_be_immutable warning; copyWith(stopAt: null) keeps old value; breaking-change checks: non_abstract_class_inherits_abstract_member (new interface method), invalid_override (new optional param vs subclass override), non_exhaustive_switch_expression (new enum value); exercise package analyzed and example run.
- Package (f18e6d7): lib/bitnet_flutter_ai.dart exports + hide; generation_options.dart (@immutable final class, presets, clearGrammar); CHANGELOG 0.3.0-beta.1 "Breaking changes (migration)" list; @visibleForTesting NativeEngine.withBackend and BitNetModelInfo.forTest; test/utf8_stream_decoder_test.dart imports src.

##### M09 Testing
- Doc facts: package:test README ("The test runner won't consider the test finished until the returned Future completes."), mocktail README (see doc check above).
- Local runs, Dart 3.14.0, test 1.25.x, mocktail 1.0.5: awaited/unawaited expectLater (unawaited still fails the test: OutstandingWork), expect with stream matcher, then-without-return (fails), listen-callback expect (fails, both events), emitsError, timeout message "TimeoutException after 0:00:01.000000: Test timed out after 1 seconds."; false pass with listen + loop over empty list; unawaited expectLater followed by side-effect check fails with []; sync throw without closure fails with "Bad state: not loaded"; mocktail when/thenAnswer/verify test passes; exercise test/fake_llm_test.dart "+4: All tests passed!".
- Flutter 3.50.1: flutter_test re-exports package:matcher/expect.dart (src/widget_tester.dart:43).
- Package (f18e6d7): test/support/fake_engine.dart, session_test.dart (throwsA with closure), session_lifecycle_test.dart (await expectLater … throwsA), engine_native_test.dart uses NativeEngine.withBackend; mocktail is in dev_dependencies but no test file imports it.
- Curriculum correction: the planned quiz focus "a test that passes but tests nothing (unawaited expectLater)" is false in package:test; the page uses the listen + empty-list false pass instead.

## Files changed
- shared/core.css, core.js, page-skeleton.html, sample-module.html,
  sample-home.html, sample-site-data.js, sample-widgets.js, README.md
- docs/ROADMAP.md, docs/DECISIONS.md, docs/SITE_SPEC.md, feedback/README.md
- .gitignore (design hook cache), .impeccable/config.json (two scoped
  low-contrast ignores for the samples: the static scanner can't resolve CSS
  variables; real contrast was measured and passes)

- sites/index.html; sites/phase-1-dart-foundations/: index.html,
  learn/index.html, learn/00–09 module pages, glossary.html, README.md,
  assets/site.css, assets/site-data.js, assets/widgets/*.js (16 widgets),
  assets/core/ (synced)
- curriculum/phase-1-dart-foundations.md (three facts corrected, widget
  list), docs/CONTENT_GUIDE.md §6, .impeccable/config.json (per-module
  scoped ignores with measurements)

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
- All 10 modules (M00–M09) are written and waiting for the user's review.
- Phase 1 site pages still `soon`: playground, cheat sheet, level quiz,
  capstone, resources. Home page "Explore" tiles not added yet.

## Next
- User reviews M00–M09 (notes → NOTES.md). Then build the site pages
  (playground first, reusing the module widgets), then the capstone.
