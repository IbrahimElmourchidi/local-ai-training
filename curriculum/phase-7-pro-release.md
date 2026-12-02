# Phase 7 — Professional Quality, Release and Maintenance

- Site folder: `sites/phase-7-pro-release` · accent `#3ccf91`
- Prerequisites: Phases 1–2. Native modules assume Phases 3–4.
- Learner ends able to: keep a native-heavy plugin healthy: lint, a test
  strategy across Dart/native/devices, docs, versioning, publishing to
  pub.dev, Git workflow, CI/CD, licensing and performance tracking.
- Total time: ~8 hours + capstone (~3 h).

---

### M00 — Static analysis, lints and formatting · `00-lints` · Beginner · 35
- **Objectives:** configure `analysis_options.yaml`; choose a lint set; use
  `dart analyze`, `dart format`, `dart fix`; exclude generated code.
- **Package anchors:** `analysis_options.yaml`; generated files
  (`lib/src/ffi/bindings.dart`, `android_bindings.dart`) and how to treat
  them.
- **>_ Try it:** lint explainer: pick a rule, see bad/good code.

### M01 — A testing strategy for a native plugin · `01-test-strategy` · Intermediate · 60
- **Objectives:** design a test pyramid across pure Dart, fakes for native
  backends, native C smoke tests, on-device integration tests, and gated
  real-model tests; decide what runs where (laptop, CI, device).
- **Concepts:** builds on Phase 1 M09; test tags, skipping heavy tests,
  test fixtures, flaky-test hygiene, coverage (`--coverage`, what it does and
  does not tell you).
- **Package anchors:** `test/` (the whole list: what each file covers);
  `test/support/fake_engine.dart`; `test/engine_native_test.dart`;
  `test/real_model_test.dart`; `native/test/abi_v2_smoke.c`,
  `native/test/i2s_kernel_test.c`; `example/integration_test/`.
- **▶ Walkthrough:** a bug introduced at each layer; which test catches it.
- **>_ Try it:** "which test would catch this?" sorter.

### M02 — Fakes, mocks and platform fakes in depth · `02-test-doubles` · Intermediate · 45
- **Objectives:** fake a platform interface (`path_provider`); use
  `mocktail` verification well; avoid over-mocking.
- **Package anchors:** `test/model_cache_test.dart`,
  `test/device_inspector_test.dart`, dev_dependency
  `path_provider_platform_interface`.

### M03 — Logging and diagnostics · `03-diagnostics` · Beginner · 30
- **Objectives:** add levelled, switchable logging to a package without
  spamming users; collect diagnostics users can paste into an issue.
- **Package anchors:** `lib/src/diagnostics/bitnet_log.dart`.

### M04 — Documentation that people use · `04-docs` · Beginner · 40
- **Objectives:** write a README (what, install, quick start, platform
  setup, limits); dartdoc comments that render on pub.dev; a working
  example app; a CHANGELOG (Keep a Changelog style); build docs for
  contributors.
- **Package anchors:** `README.md`, `CHANGELOG.md`, `BUILD_GUIDE.md`,
  `example/`, `step_by_step_build_guides/`.
- **>_ Try it:** README checklist scorer.

### M05 — Versioning and compatibility · `05-versioning` · Intermediate · 40
- **Objectives:** apply semver (including pre-1.0 and `-beta.N`
  pre-releases); decide when a change is breaking; deprecate before
  removing; version a native ABI separately from the Dart package; set SDK
  constraints responsibly.
- **Package anchors:** `pubspec.yaml` (`version: 0.3.0-beta.1`,
  `sdk: ^3.14.0`, `flutter: ">=3.50.0"`); `CHANGELOG.md`; `BN_ABI_VERSION`.
- **>_ Try it:** "next version number?" exercise from a list of changes.

### M06 — Publishing to pub.dev · `06-publishing` · Intermediate · 45
- **Objectives:** run `dart pub publish --dry-run`; use `.pubignore` to keep
  build output out; respect the package size limit with prebuilt binaries;
  understand pub points (pana) and verified publishers; add topics,
  screenshots and funding.
- **Package anchors:** `.pubignore`; `pubspec.yaml` (homepage, repository,
  issue_tracker, funding); prebuilt binaries in `android/src/main/jniLibs`
  and `ios/Frameworks`.
- **Quiz focus:** what happens if `native/build-*` folders get published.
- **Sources:** dart.dev/tools/pub/publishing (verify the current size limit).

### M07 — Git and GitHub for package maintainers · `07-git` · Beginner · 45
- **Objectives:** branch per change; write clear commit messages; tag
  releases; keep build artefacts out of git; handle large binaries (Git LFS
  or release assets); use issues/PR templates.
- **Package anchors:** `.gitignore`; git history (`git log --oneline`,
  release commits like "Release 0.3.0-beta.1 …").

### M08 — CI/CD with GitHub Actions · `08-ci` · Advanced · 60
- **Objectives:** run analyze + test on every push; build native libraries
  in a matrix (Linux/Android on Ubuntu, iOS on macOS runners); cache SDKs;
  publish from CI with automated publishing (OIDC).
- **Concepts:** workflows, jobs, matrices, artifacts, secrets vs OIDC,
  running integration tests on emulators (cost/time trade-offs).
- **>_ Try it:** workflow YAML builder.
- **Sources:** docs.github.com/actions; dart.dev automated publishing page.

### M09 — Licensing and legal hygiene · `09-licensing` · Beginner · 35
- **Objectives:** choose a license; check compatibility of bundled code
  (llama.cpp, bitnet.cpp) and model weights; ship third-party notices;
  understand that model licenses are separate from code licenses.
- **Package anchors:** `LICENSE`; dependencies in `native/`; model sources
  in `bitnet_model_info.dart`.
- Not legal advice. Say so on the page.

### M10 — Performance, profiling and benchmarks · `10-performance` · Advanced · 50
- **Objectives:** profile the Flutter side with DevTools (timeline, memory);
  benchmark tokens/s and TTFT reproducibly; detect regressions; report
  device-specific results honestly.
- **Package anchors:** `lib/src/device/`, `test/real_model_test.dart`,
  `example/integration_test/on_device_test.dart`.

### Capstone — `tinytok` (part 4 of 4)
Take the tinytok plugin from Phases 3–5 to release quality: lints clean, a
test pyramid, README + CHANGELOG + example, semver `0.1.0`, GitHub Actions
building native libraries and running tests, `.pubignore`, and a passing
`dart pub publish --dry-run`. (Real publishing is optional and the
learner's decision.)

### Playground widgets
lint-explainer, test-sorter, readme-scorer, version-bumper,
workflow-builder.
