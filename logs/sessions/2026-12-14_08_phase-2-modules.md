# Session 2026-12-14 #08: Phase 2 M01–M08, playground, cheat sheet

- Agent/model: Claude Code (Opus 5.5)
- Goal: N-009, the user's request after M00: "thankes, please finish all
  phase 2 lessons not just the first one". Same day as session 07; the work
  continued after the session 07 commit (`e45b77f`).

## Done
- **N-009** recorded first (exact words), then applied.
- **M01 pubspec.yaml for plugins:** caret rules, the `flutter: plugin:` keys,
  path dependencies, lock files, package assets; pubspec-builder widget. Exercise run:
  adding platforms to a generated plugin (`flutter create --platforms` adds
  folders and prints "You need to update ./pubspec.yaml…"; it doesn't edit
  the pubspec); the Linux registrant after `pub get`.
- **M02 Platform channels:** channel-flow walkthrough with the real
  StandardMethodCodec bytes (call, success, error); codec types; threads and
  TaskQueue; `BackgroundIsolateBinaryMessenger`; EventChannel; why the
  package has no channels. Exercise: MethodChannel battery plugin, APK built.
- **M03 Pigeon:** walkthrough on the real generated code (pigeon 29.2.0 from
  the 3.50.1 template's `^29.0.1`; pub.dev newest 30.0.4); data classes;
  `channel-error` / `null-error`; `FlutterError` → `PlatformException`.
  APK built.
- **M04 Federated plugins:** three-package battery plugin (APK built, tests
  pass); token check errors (`implements`, `const Object()`),
  `MockPlatformInterfaceMixin`; path_provider as the real example.
- **M05 Storage:** path_provider getters per platform (from the
  implementations' source), backups (Android 25 MB, Apple exclusion key),
  storage-map widget, `p.join`, atomic writes; package card
  `cache_location_io.dart` + `chat_store_file.dart`.
- **M06 Downloads:** streaming, Range (206/200/416, wrong-offset 206), three
  failure modes, progress throttle, single flight; download-simulator widget
  (follows `ModelCache._download`); exercise downloader against a local
  server that drops the connection (with and without Range support).
- **M07 SHA-256:** avalanche widget (pure-JS SHA-256, checked against Node's
  crypto on 7 inputs including padding edges, and against SubtleCrypto in
  the browser); `sha256.bind` in `Isolate.run`; stamp; mismatch.
  **Measured:** the real model `ggml-model-i2_s.gguf` (1,187,801,280 bytes)
  hashes to the pinned `4221b252…2c2162` in 12,818 ms in a background isolate
  (AMD Ryzen 7 5700U, Dart 3.14.0).
- **M08 Example app and testing:** unit vs integration tests; the two real
  errors without a fake (binding not initialized; then
  `MissingPluginException … plugins.flutter.io/path_provider`); fakes,
  MockClient, `setMockMethodCallHandler`; integration tests in the package.
  Exercise `model_store` with 3 tests.
- **Site pages:** `playground.html`, `cheatsheet.html`; glossary 12 → 34
  terms; 35 new search entries; `soon` removed from M01–M08, playground and
  cheat sheet; home text and site README updated.

## Exercise outputs (all real, quoted in the pages)
- M05 `atomic.dart`: `{"theme": "light"}` / `[settings.json]`; `dart analyze`
  no issues.
- M06 `dl.dart` (Range server): 200 drop at 600000 → "ClientException:
  Connection closed while receiving data" → 206 `bytes 600000-1048575/1048576`
  → 1048576 bytes, sha256 `3617860390ce…a0c774d` (Python hashlib agrees).
  Without Range: second request → 200, same digest. http 1.7.0.
- M07 `hash.dart`: sha256("hello") `2cf24dba…938b9824` (= sha256sum),
  "hellp" `fdd7585e…08aa4ce7`; 50 MB file `624bbe3f…2b9bea8e` in 588 ms
  (= sha256sum). crypto 3.0.8.
- M08 `model_store`: "+3: All tests passed!", `flutter analyze` no issues.

## Files changed
- feedback/NOTES.md (N-009), docs/ROADMAP.md, HANDOVER.md,
  logs/SESSION_LOG.md, this log
- sites/phase-2-flutter-plugins/: learn/01…08 (new), playground.html,
  cheatsheet.html (new), glossary.html, index.html, README.md,
  assets/site-data.js, assets/site.css, assets/widgets/{pubspec-builder,
  channel-flow, storage-map, download-simulator, sha256-avalanche}.js (new)

## Sources checked
- Flutter 3.50.1 / Dart 3.14.0 on this machine; generated plugin projects,
  builds and tests in the scratchpad (outputs above and in the pages).
- SDK source: `flutter_test` (`TestDefaultBinaryMessengerBinding`,
  `setMockMethodCallHandler`), `test_api` (`markTestSkipped`), the
  StandardMessageCodec doc comment.
- Pub cache source: path_provider 2.1.6 (doc comments),
  path_provider_android 2.3.1 (`filesDir`, `getDir`, `cacheDir`),
  path_provider_foundation 2.6.0 (temp = `NSCachesDirectory`),
  path_provider_linux 2.2.2 (XDG paths), plugin_platform_interface 2.1.8.
- https://dart.dev/tools/pub/versioning, https://dart.dev/tools/pub/dependencies,
  https://dart.dev/tools/pub/private-files, https://dart.dev/tools/pub/pubspec
- https://docs.flutter.dev/packages-and-plugins/developing-packages,
  https://docs.flutter.dev/platform-integration/platform-channels,
  https://docs.flutter.dev/ui/assets/assets-and-images,
  https://docs.flutter.dev/testing/integration-tests
- https://pub.dev/packages/pigeon (README, version 30.0.4)
- https://developer.android.com/identity/data/autobackup (included and
  excluded directories, 25 MB, `onQuotaExceeded`)
- https://developer.apple.com/documentation/foundation/optimizing-your-app-s-data-for-icloud-backup,
  https://developer.apple.com/library/archive/documentation/FileManagement/Conceptual/FileSystemProgrammingGuide/FileSystemOverview/FileSystemOverview.html,
  https://developer.apple.com/library/archive/qa/qa1719/_index.html,
  https://developer.apple.com/documentation/foundation/urlresourcevalues/isexcludedfrombackup
- https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Range,
  https://developer.mozilla.org/en-US/docs/Web/HTTP/Status/206,
  https://developer.mozilla.org/en-US/docs/Web/HTTP/Status/416,
  https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Content-Range,
  https://developer.mozilla.org/en-US/docs/Web/API/SubtleCrypto/digest
- Package files read at `b462203`: pubspec.yaml, example/pubspec.yaml,
  lib/src/cache/{model_cache,cache_location_io,cache_location_web}.dart,
  lib/src/session/{chat_store_file,chat_store_default_flutter,chat_store_web}.dart,
  lib/src/model/bitnet_model_info.dart, lib/src/exceptions/bitnet_exception.dart,
  lib/src/device/device_inspector.dart, test/model_cache_test.dart,
  example/integration_test/{app_flow_test,on_device_test}.dart, the Android
  and iOS plugin classes. Package test copy: model cache tests "+13: All
  tests passed!".

## Learner notes processed
- N-009 (process, P2): applied.

## Lessons applied
- L-001 (phase time 370 min + capstone ≈ 9 h in ROADMAP and report),
  L-002 (soon tags: only capstone left in the top bar; preview URL 200),
  L-003 (no side topic needed), L-004 (package `git status`/`log` checked:
  unchanged).

## Checks
- `tools/quotecheck.py` on Phase 2: 26 package blocks, 0 missing lines
  (17 exercise blocks skipped). `tools/check_links.py`: OK (Phase 1 and 2).
- Headless Chrome, all new pages, `file://` and `http.server`, 1280 px dark
  and 375 px light: no console errors, no page overflow, every H2/H3 has an
  id, quizzes answer. Widget scenarios driven: download simulator (drop,
  resume 206, ignored Range 200, wrong offset, 503, kill before rename →
  416, already complete); SHA-256 (digests, 131 of 256 bits differ for
  hello/hellp, SubtleCrypto match); storage map (four platforms).
- Contrast unchanged from session 07 (links 6.0/10.2:1; sidebar number
  pre-existing).

## Problems / surprises
- `package:http` reports a dropped body as `ClientException` on the stream,
  not `HttpException`; the first downloader version missed it. Now taught.
- `flutter create --platforms` on an existing plugin doesn't edit the
  pubspec. Now taught in M01.
- path_provider_foundation's `getTemporaryDirectory()` returns Caches, not
  `tmp/`. In M05.
- The JS SHA-256 widget sees SubtleCrypto on `file://` too (Chrome treats it
  as a secure context); wording made neutral.

## Not finished
- Phase 2 capstone, level quiz, resources; Phase 2 gate.
- Phase 1 deferred pages (D-016).

## Next
- The user reviews Phase 2 M01–M08, playground and cheat sheet.
