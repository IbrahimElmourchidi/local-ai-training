# Phase 2 — Flutter Plugin Development

- Site folder: `sites/phase-2-flutter-plugins` · accent `#2ec4b6`
- Prerequisite: Phase 1.
- Learner ends able to: create a plugin package, configure it per platform,
  talk to native code through channels (and know when not to), store and
  download large files reliably, and verify them.
- Total time: ~6 hours (370 min) + capstone (~3 h).
- Package anchors checked against `0.4.0-beta.1` @ `b462203` at the Phase 1
  gate (2026-12-14, `feedback/retros/phase-1.md` §5).
- Side topics that come up in a module get one `callout side` line and an
  appendix page (`appendix/<slug>.html`, L-003). Each module's widget goes
  into `playground.html` and its key lines into `cheatsheet.html` when the
  module is done, not at the end of the phase.

---

### M00 — Packages, plugins and FFI packages · `00-package-types` · Beginner · 30
- **Objectives:** tell a Dart package, a Flutter package, a plugin and an FFI
  package apart (and read a legacy FFI plugin); create each with
  `flutter create --template=…`; name the folders of a plugin.
- **Revised 2026-12-14 (Flutter 3.50.1):** `plugin_ffi` is deprecated
  ("Use package_ffi instead"); `package_ffi` uses a build hook
  (`hook/build.dart`), has no Flutter dependency, and `dart test` builds and
  runs its C code. Docs: recommended since Flutter 3.38. The package still
  uses the legacy `ffiPlugin: true` on Linux, so both are taught.
- **Concepts:** templates `package`, `plugin`, `package_ffi` (and the
  deprecated `plugin_ffi`); build hooks; the `example/`
  app; per-platform folders; how Flutter registers plugins
  (`GeneratedPluginRegistrant`, `dart_plugin_registrant`).
- **Package anchors:** root folder layout; `example/`; the generated
  registrants `example/linux/flutter/generated_plugin_registrant.cc/.h`
  (tracked in git). `example/ios/Runner/GeneratedPluginRegistrant.m` exists
  only on disk (generated, not committed): show it as "what Flutter
  generates", and explain why generated files are often not committed.
- **>_ Try it:** template chooser: answer questions about your plugin, get the
  right template and the folder tree.
- **Quiz focus:** which template fits "call a C library" vs "call a Kotlin
  API".
- **Exercise:** generate a `plugin` and a `package_ffi` project; diff their
  trees; run `dart test` in the FFI package.

### M01 — pubspec.yaml for plugins · `01-pubspec` · Beginner · 35
- **Objectives:** read every key of a plugin pubspec; set SDK constraints;
  configure `flutter: plugin: platforms:` (`package`, `pluginClass`,
  `ffiPlugin`); explain `pubspec.lock` in apps vs packages.
- **Concepts:** version constraints (`^`), dependency vs dev_dependency,
  `dependency_overrides`, path dependencies (the example app), assets and
  why package assets live under `packages/<name>/`.
- **Package anchors:** `pubspec.yaml` (incl. the long comment on why web JS
  files are *not* assets); `example/pubspec.yaml`. The plugin declares
  android, ios and linux only: web works through conditional imports
  (Phase 1 M06), not a `web:` plugin entry.
- **>_ Try it:** pubspec builder: tick platforms and options, get valid YAML.
- **Quiz focus:** caret ranges; what `ffiPlugin: true` changes.
- **Exercise:** add Linux and Android to a plugin's pubspec and run
  `flutter pub get`.

### M02 — Platform channels · `02-platform-channels` · Intermediate · 60
- **Objectives:** call Kotlin/Swift from Dart with `MethodChannel`; stream
  native events with `EventChannel`; explain codecs and threading; explain why
  `bitnet_flutter_ai` avoids channels for inference.
- **Revised 2026-12-14:** in Flutter 3.50.1 the `plugin` template no longer
  writes a hand-made `MethodChannel`: it generates a Pigeon API
  (`pigeon/messages.dart`, `lib/src/messages.g.dart`, `Messages.g.kt`,
  `Messages.g.swift`) behind a platform interface. Teach raw channels as the
  mechanism underneath (Pigeon uses `BasicMessageChannel`), and say that the
  template and the docs now recommend Pigeon for new code. Verify the
  `BasicMessageChannel` claim in the generated code when writing M02.
- **Concepts:** async message passing, `StandardMessageCodec` types,
  platform thread vs UI thread, background task queues, cost of serializing
  large data, errors (`PlatformException`).
- **Package anchors:** the package has **no MethodChannel**. Read the plugin
  classes `android/src/main/java/org/utanium/bitnet_flutter_ai/BitnetFlutterAiPlugin.java`
  and `ios/bitnet_flutter_ai/Sources/bitnet_flutter_ai/BitnetFlutterAiPlugin.swift`
  and discuss what they're for (registration and linking, not messaging).
- **▶ Walkthrough:** a call travelling Dart → codec → engine → Kotlin →
  result.
- **Compare:** channels vs FFI vs JNI/ObjC interop (sets up Phase 3).
- **Quiz focus:** which thread runs the handler; why streaming 30 tokens/s
  over a channel is worse than FFI on a worker isolate.
- **Exercise:** a `getBatteryLevel` plugin via MethodChannel on Android.

### M03 — Type-safe channels with Pigeon · `03-pigeon` · Intermediate · 30
- **Objectives:** define an API once and generate Dart/Kotlin/Swift; compare
  with hand-written channels; read the files the `plugin` template generates
  (it uses Pigeon by default in Flutter 3.50).
- **Concepts:** Pigeon schema file, generated host/flutter APIs.
- **Package anchors:** none (contrast topic); mention the package chose
  FFI/JNI instead.
- **Quiz focus:** when Pigeon is worth it.
- **Exercise:** redo `getBatteryLevel` with Pigeon.

### M04 — Federated plugins & plugin_platform_interface · `04-federated` · Intermediate · 40
- **Objectives:** explain the app-facing / platform-interface /
  implementation split; use `PlatformInterface` token verification;
  register a default implementation.
- **Concepts:** endorsed implementations, `implements:` in pubspec,
  `registerWith`, why federation helps third-party platforms.
- **Package anchors:** `pubspec.yaml` lists `plugin_platform_interface`, yet
  nothing in `lib/` imports it. The package uses its own interfaces
  (`InferenceBackend`, `BitNetEngine`, `DeviceInspector`) plus conditional
  imports instead (still true at `b462203`). Discuss: an unused dependency,
  and when a home-grown interface is enough.
- **Compare:** federated plugin vs single package with conditional imports.
- **Quiz focus:** what the token check prevents.
- **Exercise:** split your battery plugin into three packages.

### M05 — Files and storage on every platform · `05-storage` · Beginner · 40
- **Objectives:** choose the right directory with `path_provider`; build
  paths with `package:path`; handle disk-space and backup concerns for
  multi-GB files.
- **Concepts:** app support vs documents vs temp vs cache directories per
  OS; iOS backup exclusion; Android internal storage; atomic writes
  (write to `.part`, then rename); `package:path` joins.
- **Package anchors:** `lib/src/cache/cache_location_io.dart`,
  `lib/src/cache/cache_location_web.dart`,
  `lib/src/cache/model_cache.dart` (`.part` handling, delete flow); the
  0.4.0 chat storage: `lib/src/session/chat_store.dart` (`ChatStore`),
  `chat_store_file.dart` (`FileChatStore`: temp file then rename, delete
  first on Windows), `chat_store_web.dart` (`LocalStorageChatStore`),
  `chat_store_default_flutter.dart` (`getApplicationSupportDirectory`).
- **Details tabs:** Android / iOS / Linux / Web storage locations.
- **Quiz focus:** why not the documents folder for a 1 GB model; why
  rename is safer than writing in place.
- **Exercise:** save a file atomically and list the app directories on your
  device.

### M06 — Downloading large files reliably · `06-downloads` · Intermediate · 60
- **Objectives:** stream a download to disk with `http.StreamedResponse`;
  report progress; resume with HTTP `Range` requests; deduplicate concurrent
  downloads; handle timeouts and retries.
- **Concepts:** `http.Client.send`, `Content-Length`, `206 Partial
  Content`, `IOSink`, buffering, cancellation, retry with backoff.
- **Package anchors:** `lib/src/cache/model_cache.dart` (resume logic,
  "Stream error during model download (will resume)", in-flight sharing
  `_inFlight`, and the status cases: 416 on resume = `.part` already
  complete, 200 = server ignored `Range`, 206 at the wrong offset = drop the
  `.part`).
- **▶ Walkthrough:** a download hits a network drop at 60%, then resumes with
  `Range: bytes=…`.
- **>_ Try it:** download simulator with sliders for speed and drop points;
  see the requests and responses.
- **Quiz focus:** what if the server ignores `Range` (returns 200); what a
  416 on resume means.
- **Exercise:** a resumable downloader for a public test file with a progress
  bar in a Flutter app.

### M07 — Integrity: hashing with SHA-256 · `07-hashing` · Beginner · 35
- **Objectives:** explain what a hash proves; compute SHA-256 of a large file
  in chunks without blocking the UI; compare against an expected digest.
- **Concepts:** `package:crypto`, chunked conversion, hex digests, running
  in `Isolate.run` (Phase 1 M03), hash vs signature (what a hash does *not*
  prove).
- **Package anchors:** `model_cache.dart` (`_hashFile`, the verify flow),
  `BitNetHashMismatchException`; `test/model_cache_verify_test.dart`.
- **>_ Try it:** type text, see the SHA-256 change completely on one char
  (uses the browser's real SubtleCrypto).
- **Quiz focus:** why hash on a background isolate.
- **Exercise:** add verification to your downloader.

### M08 — The example app and testing plugins · `08-example-app` · Intermediate · 40
- **Objectives:** use `example/` as a test harness; write a test with a fake
  `path_provider`; run `integration_test` on a device.
- **Concepts:** `path_provider_platform_interface` fakes,
  `TestWidgetsFlutterBinding`, `integration_test` package.
- **Package anchors:** `test/model_cache_test.dart`,
  `example/integration_test/app_flow_test.dart`,
  `example/integration_test/on_device_test.dart`, `example/lib/main.dart`.
- **Quiz focus:** unit test vs integration test for downloading.
- **Exercise:** integration test for your downloader app.

### Capstone — "model_downloader" plugin
A plugin that downloads a large file with progress, resume, dedupe and
SHA-256 verification, stores it in the right directory per platform, and
reports battery level through a channel. Tested with fakes plus one
integration test. Compare with `lib/src/cache/` in the package.

### Playground widgets
template-chooser, pubspec-builder, channel-flow, download-simulator,
sha256-avalanche, storage-map.
