# Phase 1 — Dart Foundations for Plugin Authors

- Site folder: `sites/phase-1-dart-foundations` · accent `#4fa3ff`
- Learner starts with: basic Flutter widgets, `setState`, `pub add`.
- Learner ends able to: write async, stream-based, isolate-backed Dart code
  with a clean public API and tests, which is the shape of the package's
  `lib/` folder.
- Total time: ~8 hours + capstone (~3 h).
- Running example across the phase: a **fake token stream**, a function that
  yields words one by one with a delay, like an LLM.

Module format (all curriculum files): `slug · level · minutes`, then
Objectives, Concepts, Package anchors (paths relative to the package root),
Walkthrough (▶), Try it (>_), Compare/Details (if any), Quiz focus, Exercise.

---

### M00 — Welcome & the map of the package · `00-welcome` · Beginner · 20
- **Objectives:** install/check the Dart and Flutter SDKs; run a Dart console
  app; describe the package's layers from UI to CPU; navigate this site.
- **Concepts:** `dart create -t console`, `dart run`, `flutter doctor`; the
  layer cake (Flutter app → public Dart API → engine on an isolate → FFI → C
  bridge → llama.cpp → CPU, plus the web path through WASM); where each phase
  fits in that picture.
- **Package anchors:** `lib/bitnet_flutter_ai.dart` (public API surface),
  `lib/src/` folder tree, `example/lib/main.dart`.
- **▶ Walkthrough:** "Follow one prompt": click through the layers, each step
  highlights the folder and the phase that teaches it.
- **>_ Try it:** an interactive folder explorer of the package; click a folder
  to see what it does and which phase covers it.
- **Quiz focus:** which layer does X; why the layers are separated.
- **Exercise:** create a console app, print "hello", run it with `dart run`;
  open the package and find the file that defines `BitNetEngine`.

### M01 — Futures & async/await · `01-futures` · Beginner · 45
- **Objectives:** explain the event loop with the event and microtask queues;
  write `async` functions that return `Future`s; handle errors with
  try/catch around `await`; explain why `await` doesn't block the UI but heavy
  CPU work does.
- **Concepts:** single-threaded event loop; `Future`, `then` vs `await`;
  `Future.delayed`, `Future.wait`; unawaited futures and lost errors;
  `Completer` (used to bridge callbacks to futures); timeouts
  (`.timeout`).
- **Package anchors:** `lib/src/cache/model_cache.dart` (download and
  verify flows are `async`); look for `Completer` / in-flight download
  sharing near line ~52 ("must not both append to the same `.part`").
- **▶ Walkthrough:** event-loop visualizer: code on the left, call stack +
  microtask queue + event queue on the right, step by step; predict the print
  order.
- **>_ Try it:** "Predict the output" puzzles: reorder `print`,
  `scheduleMicrotask`, `Future.delayed`, `await`, then run the simulation.
- **Compare:** `then()` chains vs `async/await`.
- **Quiz focus:** print order; where an exception surfaces; a blocking loop
  inside `async`.
- **Exercise:** write `Future<String> fakeDownload(int mb)` with progress
  prints and a random failure; catch and retry once.

### M02 — Streams · `02-streams` · Beginner · 60
- **Objectives:** consume a stream with `await for` and `listen`; produce
  one with `async*`/`yield` and with `StreamController`; explain
  single-subscription vs broadcast; cancel a subscription and clean up in
  `onCancel`.
- **Concepts:** `Stream<T>`, `StreamSubscription` (pause/resume/cancel),
  `StreamController` (sync vs async, `onListen`/`onCancel`), transformers
  (`map`, `where`, `transform`), error events, done event; backpressure
  through pause; why token generation is modelled as a stream.
- **Package anchors:** `lib/src/engine/bitnet_engine.dart` (the
  `BitNetEngine` interface and its token stream),
  `lib/src/engine/generation_options.dart` (`TokenEvent`),
  `lib/src/session/bitnet_session.dart` (how the session consumes it).
- **▶ Walkthrough:** marble diagram, with tokens flowing; cancel mid-stream
  and watch `onCancel` fire.
- **>_ Try it:** stream playground: build a pipeline (source → map → where →
  take) and see emitted marbles.
- **Compare:** `async*` vs `StreamController`; single vs broadcast.
- **Quiz focus:** listening twice to a single-subscription stream; what
  `await for` does on error; who closes the controller.
- **Exercise:** `Stream<String> fakeLlm(String prompt)` that yields words with
  delays; a consumer that stops after 10 tokens and confirms the producer
  stopped.

### M03 — Isolates · `03-isolates` · Intermediate · 75
- **Objectives:** explain why CPU-heavy work causes jank (16 ms frame
  budget); use `Isolate.run` for one-off work; build a long-lived worker with
  `Isolate.spawn`, `SendPort`/`ReceivePort`; design a message protocol;
  shut a worker down cleanly.
- **Concepts:** isolate = separate memory + event loop; what can be sent
  between isolates (and the isolate-group rule that lets `Isolate.spawn`
  send more types); handshake pattern (worker sends back its `SendPort`);
  request IDs; error/exit ports; `compute` in Flutter; isolates on web
  (limitation: not real threads), covered again in Phase 5.
- **Package anchors:** `lib/src/cache/model_cache.dart` around
  `Isolate.run(() => _hashFile(path))` (the comment about capturing only a
  String); `lib/src/engine/engine_native.dart`: the `_Cmd*` / `_Msg*`
  classes, `_workerEntry`, `_InferenceWorker`, `_Request`.
- **▶ Walkthrough:** two timelines (UI isolate / worker isolate) with frames
  rendered as ticks; run a 2 s loop on the UI isolate (frames drop) and then on
  the worker (frames stay smooth).
- **>_ Try it:** message-protocol simulator: send `Init`, `Generate`,
  `Cancel` and watch the replies arrive with ids.
- **Compare:** `Isolate.run` vs `Isolate.spawn` vs `compute`.
- **Quiz focus:** closure capture pitfalls (capturing `this`); what happens
  to a pending request if the worker dies; why the FFI context must live on
  one isolate.
- **Exercise:** move `fakeLlm` into a worker isolate; stream tokens back to
  main; support cancel.

### M04 — Modern Dart types: class modifiers, records, patterns · `04-modern-types` · Intermediate · 45
- **Objectives:** read and use `sealed`, `final`, `interface`, `abstract
  final` classes; use records and destructuring; write exhaustive `switch`
  expressions over sealed types.
- **Concepts:** class modifiers and what each forbids; records `(SendPort,
  Factory)`; pattern matching; enums with fields; why message protocols use
  sealed/final classes.
- **Package anchors:** `lib/src/exceptions/bitnet_exception.dart`
  (`sealed class BitNetException`); `lib/src/engine/inference_backend.dart`
  (`abstract interface class`, `enum PromptStatus`, `final class NextToken`);
  `lib/src/model/bitnet_model_info.dart` (enums);
  `engine_native.dart` `_workerEntry((SendPort, InferenceBackendFactory) args)`.
- **>_ Try it:** "Which modifier?" builder: tick what you want to allow
  (extend / implement / construct), get the modifier.
- **Quiz focus:** compile errors caused by modifiers; exhaustiveness.
- **Exercise:** model the worker messages as a sealed hierarchy and handle
  them with a `switch` expression.

### M05 — Bytes, UTF-8 and streaming text · `05-bytes-utf8` · Intermediate · 50
- **Objectives:** explain bytes vs code units vs runes vs grapheme clusters;
  explain why a multibyte character can be split across two tokens; decode a
  chunked byte stream safely.
- **Concepts:** `Uint8List`, `utf8.encode/decode`, `Utf8Decoder` chunked
  conversion, `allowMalformed`, U+FFFD replacement char; emoji and Arabic
  as multibyte examples; `String.runes`, `characters` package.
- **Package anchors:** `lib/src/engine/bitnet_engine.dart`
  (`class Utf8StreamDecoder`); `test/utf8_stream_decoder_test.dart`.
- **▶ Walkthrough:** "🙂" → 4 bytes → split as token A (2 bytes) + token B
  (2 bytes) → naive decode shows `���` (three U+FFFD, measured with Dart
  3.14.0), buffered decode shows 🙂.
- **>_ Try it:** type any text, see bytes, drag split points, compare naive
  vs streaming decoding.
- **Quiz focus:** byte counts of characters; what the naive decoder prints.
- **Exercise:** write your own streaming UTF-8 decoder (or wrap
  `Utf8Decoder`) and test it with split emoji.

### M06 — One codebase, many platforms: conditional imports · `06-conditional-imports` · Intermediate · 45
- **Objectives:** write a conditional import/export with a stub; explain why
  `dart.library.js_interop` is preferred over `dart.library.html`; pick
  between compile-time selection and runtime checks (`kIsWeb`,
  `Platform.isAndroid`).
- **Concepts:** conditional imports; platform-specific implementations behind
  one interface; `dart:io` not available on web; tree shaking.
- **Package anchors:** `lib/src/cache/model_cache.dart` lines ~10–12 (import
  of `cache_location_io.dart` / `cache_location_web.dart`);
  `lib/src/device/device_inspector.dart`, `device_profile.dart`,
  `platform_info_impl.dart` / `platform_info_web.dart`. Since 0.4.0 also
  the three-way `dart.library.ui` chain in `lib/src/engine/bitnet_engine.dart`
  (`engine_factory_dart.dart` / `engine_web.dart` /
  `engine_factory_flutter.dart`) and `lib/src/session/chat_store.dart`
  (added 2026-12-03, D-014).
- **>_ Try it:** pick a target (Android / iOS / Linux app / plain Dart / Web),
  and the widget shows which files are compiled in and which are dropped;
  also with the old `html` check and with `ui` checked first.
- **Compare:** conditional import vs runtime `if (kIsWeb)`.
- **Quiz focus:** why a `dart:ffi` import breaks a web build (corrected
  2026-12-02: `dart:io` compiles on dart2js and dart2wasm; its calls throw
  `UnsupportedError` at runtime).
- **Exercise:** a `currentPlatformName()` function with io and web
  implementations; run it on Linux and in Chrome.

### M07 — Errors and exceptions as part of your API · `07-errors` · Beginner · 35
- **Objectives:** tell `Exception` from `Error`; design a sealed exception
  hierarchy; preserve stack traces; release resources with `finally`.
- **Concepts:** `throw`, `rethrow`, `on X catch (e, st)`,
  `Error.throwWithStackTrace`, errors in futures and streams, error
  messages that help the user act.
- **Package anchors:** `lib/src/exceptions/bitnet_exception.dart` (the full
  list: unsupported device/platform, library load, init, inference, hash
  mismatch, download, not loaded, isolate, prompt too long, extraction).
- **>_ Try it:** "Which exception?" scenarios (download cut, wrong hash, model
  not loaded) → choose the class → see the explanation.
- **Quiz focus:** catching too broadly; losing the stack trace across an
  isolate.
- **Exercise:** add a `FakeLlmException` hierarchy to your fake LLM.

### M08 — Designing a package API · `08-api-design` · Intermediate · 45
- **Objectives:** separate public API (`lib/`) from private code
  (`lib/src/`); control exports with `show`/`hide`; write immutable option
  classes with `copyWith`; write dartdoc comments; know which changes are
  breaking.
- **Concepts:** library structure, barrel files, `export … hide`,
  immutability, `const` constructors, named parameters with defaults,
  `@visibleForTesting`, deprecation (`@Deprecated`), what semver means for API
  changes (more in Phase 7).
- **Package anchors:** `lib/bitnet_flutter_ai.dart` (exports, `hide
  TurnStopDetector, Utf8StreamDecoder, kBitNetTurnStopMarkers`);
  `lib/src/engine/generation_options.dart` (`GenerationOptions`).
- **>_ Try it:** "Breaking or not?" sorter: drag API changes into buckets.
- **Quiz focus:** why hide internals; which change needs a major version.
- **Exercise:** turn your fake LLM into a package with a single public entry
  file and an options class.

### M09 — Testing async Dart code · `09-testing-basics` · Intermediate · 60
- **Objectives:** write unit tests with `package:test`; test futures and
  streams (`expectLater`, `emitsInOrder`, `emitsError`, `emitsDone`); replace
  a dependency with a fake behind an interface; use `mocktail` when a fake is
  overkill.
- **Concepts:** arrange/act/assert; `setUp`/`tearDown`; fakes vs mocks vs
  stubs; dependency injection through constructors; testing timeouts;
  `flutter test` vs `dart test`.
- **Package anchors:** `test/support/fake_engine.dart`;
  `test/session_test.dart`; `test/turn_stop_detector_test.dart`;
  `test/utf8_stream_decoder_test.dart`.
- **Compare:** fake vs mock (mocktail).
- **Quiz focus:** a test that passes but tests nothing (corrected
  2026-12-02: checking a `listen`-filled list right away; an unawaited
  `expectLater` still fails the test in package:test); choosing fake vs mock.
- **Exercise:** test your fake LLM: token order, cancel, error, UTF-8 split.

### Capstone — "Fake LLM engine"
A Dart package: `FakeLlmEngine` that runs in a worker isolate, streams tokens
with a UTF-8-safe decoder, supports cancel and dispose, throws a sealed
exception hierarchy, has an options class, conditional platform info, and a
test suite. Then compare its structure with `lib/src/engine/` in the package.

### Playground widgets (this site)
event-loop, stream-marbles, isolate-timeline, message-protocol, utf8-splitter,
platform-picker, modifier-builder. Also built while writing the modules:
layer-map, package-explorer, predict-output, stream-pipeline, code-steps,
exception-picker (also used in M09), semver-sorter.
