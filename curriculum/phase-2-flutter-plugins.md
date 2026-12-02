# Phase 2 — Flutter Plugin Development

- Site folder: `sites/phase-2-flutter-plugins` · accent `#2ec4b6`
- Prerequisite: Phase 1.
- Learner ends able to: create a plugin package, configure it per platform,
  talk to native code through channels (and know when not to), store and
  download large files reliably, and verify them.
- Total time: ~6 hours (370 min) + capstone (~3 h).

---

### M00 — Packages, plugins and FFI plugins · `00-package-types` · Beginner · 30
- **Objectives:** tell a Dart package, a Flutter package, a plugin and an FFI
  plugin apart; create each with `flutter create --template=…`; name the
  folders of a plugin.
- **Concepts:** templates `package`, `plugin`, `plugin_ffi`; the `example/`
  app; per-platform folders; how Flutter registers plugins
  (`GeneratedPluginRegistrant`, `dart_plugin_registrant`).
- **Package anchors:** root folder layout; `example/`; the generated
  registrants in `example/ios/Runner/GeneratedPluginRegistrant.m` and
  `example/linux/flutter/generated_plugin_registrant.h` (read-only, to see
  what Flutter generates).
- **>_ Try it:** template chooser: answer questions about your plugin, get the
  right template and the folder tree.
- **Quiz focus:** which template fits "call a C library" vs "call a Kotlin
  API".
- **Exercise:** generate a `plugin` and a `plugin_ffi` project; diff their
  trees.

### M01 — pubspec.yaml for plugins · `01-pubspec` · Beginner · 35
- **Objectives:** read every key of a plugin pubspec; set SDK constraints;
  configure `flutter: plugin: platforms:` (`package`, `pluginClass`,
  `ffiPlugin`); explain `pubspec.lock` in apps vs packages.
- **Concepts:** version constraints (`^`), dependency vs dev_dependency,
  `dependency_overrides`, path dependencies (the example app), assets and
  why package assets live under `packages/<name>/`.
- **Package anchors:** `pubspec.yaml` (incl. the long comment on why web JS
  files are *not* assets); `example/pubspec.yaml`.
- **>_ Try it:** pubspec builder: tick platforms and options, get valid YAML.
- **Quiz focus:** caret ranges; what `ffiPlugin: true` changes.
- **Exercise:** add Linux and Android to a plugin's pubspec and run
  `flutter pub get`.

### M02 — Platform channels · `02-platform-channels` · Intermediate · 60
- **Objectives:** call Kotlin/Swift from Dart with `MethodChannel`; stream
  native events with `EventChannel`; explain codecs and threading; explain why
  `bitnet_flutter_ai` avoids channels for inference.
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
  with hand-written channels.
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
  imports instead. Discuss: an unused dependency, and when a home-grown
  interface is enough.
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
  `lib/src/cache/model_cache.dart` (`.part` handling, delete flow).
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
  "Stream error during model download (will resume)", in-flight sharing).
- **▶ Walkthrough:** a download hits a network drop at 60%, then resumes with
  `Range: bytes=…`.
- **>_ Try it:** download simulator with sliders for speed and drop points;
  see the requests and responses.
- **Quiz focus:** what if the server ignores `Range` (returns 200).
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
