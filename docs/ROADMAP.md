# Roadmap & progress tracker

Statuses: `todo` → `outlined` → `drafted` → `done` → `reviewed` (see `docs/WORKFLOW.md` §4).
Update this file at the end of every session.

## Overall

| Phase | Site | Modules | Learner time (est.) | Status |
|---|---|---|---|---|
| 1 | `sites/phase-1-dart-foundations` | 10 + capstone | ~8 h (480 min) + capstone ~3 h ≈ 11 h | modules reviewed, gate passed 2026-12-14 (D-016); matches package 0.4.0-beta.1 @ b462203; playground, cheat sheet, level quiz, resources, capstone deferred |
| 2 | `sites/phase-2-flutter-plugins` | 9 + capstone | ~6 h (370 min) + capstone ~3 h ≈ 9 h | in progress: M00–M08, playground, cheat sheet, glossary done 2026-12-14 (waiting for review); capstone, level quiz, resources todo; package 0.4.0-beta.1 @ b462203 |
| 3 | `sites/phase-3-native-interop` | 12 + capstone | ~11.5 h (685 min) + capstone ~4 h ≈ 15.5 h | todo |
| 4 | `sites/phase-4-native-builds` | 10 + capstone | ~10 h (585 min) + capstone ~4 h ≈ 14 h | todo |
| 5 | `sites/phase-5-web-wasm` | 9 + capstone | ~8 h (465 min) + capstone ~3 h ≈ 11 h | todo |
| 6 | `sites/phase-6-on-device-ai` | 13 + capstone | ~11 h (650 min) + capstone ~3 h ≈ 14 h | todo |
| 7 | `sites/phase-7-pro-release` | 11 + capstone | ~8 h (485 min) + capstone ~3 h ≈ 11 h | todo |

All seven phases: about 62 h of modules + about 23 h of capstones ≈ 85 h. Times are
the curricula's module minutes summed; they change as modules are written (L-001).

## Foundation (shared)

| Item | Status |
|---|---|
| `shared/core.css` (tokens, layout, components) | done (2026-12-02, browser-tested) |
| `shared/core.js` (sidebar, search, tabs, stepper, quiz, progress, theme, **notes panel + export**) | done (2026-12-02, browser-tested) |
| `shared/sample-module.html` (every component, used for design approval) + `sample-home.html`, `page-skeleton.html` | done |
| Design approved by user | done (2026-12-02, D-011) |
| `sites/index.html` hub linking all 7 sites | drafted (2026-12-02; phases 2–7 "coming later") |

## Phase 1 — Dart Foundations for Plugin Authors

Site: `sites/phase-1-dart-foundations` · curriculum: `curriculum/phase-1-dart-foundations.md`

| # | Module | File | Level | Min | Status |
|---|---|---|---|---|---|
| M00 | Welcome & the map of the package | `learn/00-welcome.html` | Beginner | 20 | reviewed (2026-12-14, no notes) |
| M01 | Futures & async/await | `learn/01-futures.html` | Beginner | 45 | reviewed (2026-12-14, no notes) |
| M02 | Streams | `learn/02-streams.html` | Beginner | 60 | reviewed (2026-12-14, no notes) |
| M03 | Isolates | `learn/03-isolates.html` | Intermediate | 75 | reviewed (2026-12-14, no notes) |
| M04 | Modern Dart types: class modifiers, records, patterns | `learn/04-modern-types.html` | Intermediate | 45 | reviewed (2026-12-14, no notes) |
| M05 | Bytes, UTF-8 and streaming text | `learn/05-bytes-utf8.html` | Intermediate | 50 | reviewed (2026-12-14, no notes) |
| M06 | One codebase, many platforms: conditional imports | `learn/06-conditional-imports.html` | Intermediate | 45 | reviewed (2026-12-14, no notes) |
| M07 | Errors and exceptions as part of your API | `learn/07-errors.html` | Beginner | 35 | reviewed (2026-12-14, no notes) |
| M08 | Designing a package API | `learn/08-api-design.html` | Intermediate | 45 | reviewed (2026-12-14, no notes) |
| M09 | Testing async Dart code | `learn/09-testing-basics.html` | Intermediate | 60 | reviewed (2026-12-14, no notes) |

| Site page | Status |
|---|---|
| scaffold + `assets/site-data.js` | done (2026-12-02) |
| `index.html` (home) | done (module list complete; links to playground and cheat sheet) |
| `learn/index.html` | done |
| `playground.html` | todo |
| `glossary.html` | drafted (grows with each module) |
| `appendix/` (side topics, D-013) | A1 SDK versions, A2 chat history at scale, A3 using the package without Flutter: reviewed (2026-12-14, no notes) |
| Package update to 0.4.0-beta.1 @ 26ad440 (D-014) | done 2026-12-03: M00, M02, M06 (+ widget), M08, M09, A1, A2 updated; A3 added; numbers re-measured with the real model |
| Package update to 26ad440 + uncommitted "Memory for long chats" (D-015, N-008) | done 2026-12-12: M00, M02, M09, A1, A2, A3, package explorer updated; compaction, recall and facts re-measured with the real model |
| Package committed as b462203 | done 2026-12-14: quote check (38 blocks) and claim check passed; `SITE.packageCommit` = b462203 |
| `cheatsheet.html` | todo (deferred, D-016) |
| `level-quiz.html` | todo (deferred, D-016) |
| `capstone.html` | todo (deferred, D-016) |
| `resources.html` | todo (deferred, D-016) |
| Final QA | todo (with the deferred pages) |
| **Phase gate**: retro `feedback/retros/phase-1.md`, lessons folded, next curriculum revised, user says go | passed 2026-12-14 (session 07) |

## Phase 2 — Flutter Plugin Development

Site: `sites/phase-2-flutter-plugins` · curriculum: `curriculum/phase-2-flutter-plugins.md` (revised at the Phase 1 gate, 2026-12-14)

| # | Module | File | Level | Min | Status |
|---|---|---|---|---|---|
| M00 | Packages, plugins and FFI packages | `learn/00-package-types.html` | Beginner | 30 | done (2026-12-14; waiting for your review) |
| M01 | pubspec.yaml for plugins | `learn/01-pubspec.html` | Beginner | 35 | done (2026-12-14; waiting for your review) |
| M02 | Platform channels | `learn/02-platform-channels.html` | Intermediate | 60 | done (2026-12-14; waiting for your review) |
| M03 | Type-safe channels with Pigeon | `learn/03-pigeon.html` | Intermediate | 30 | done (2026-12-14; waiting for your review) |
| M04 | Federated plugins & plugin_platform_interface | `learn/04-federated.html` | Intermediate | 40 | done (2026-12-14; waiting for your review) |
| M05 | Files and storage on every platform | `learn/05-storage.html` | Beginner | 40 | done (2026-12-14; waiting for your review) |
| M06 | Downloading large files reliably | `learn/06-downloads.html` | Intermediate | 60 | done (2026-12-14; waiting for your review) |
| M07 | Integrity: hashing with SHA-256 | `learn/07-hashing.html` | Beginner | 35 | done (2026-12-14; waiting for your review) |
| M08 | The example app and testing plugins | `learn/08-example-app.html` | Intermediate | 40 | done (2026-12-14; waiting for your review) |

| Site page | Status |
|---|---|
| scaffold + `assets/site-data.js` | done (2026-12-14) |
| `index.html` (home) | done (module list complete; links to playground and cheat sheet) |
| `learn/index.html` | done |
| `playground.html` | done (2026-12-14): template-chooser, pubspec-builder, storage-map, download-simulator, sha256-avalanche; links to the M02/M04 walkthroughs |
| `glossary.html` | done (34 terms, M00–M08) |
| `cheatsheet.html` | done (2026-12-14; one section per module) |
| `level-quiz.html` | todo |
| `capstone.html` | todo |
| `resources.html` | todo |
| Final QA | partly (2026-12-14: links, quotes, console, 375 px, both themes, widget scenarios); full pass after the capstone |
| **Phase gate**: retro `feedback/retros/phase-2.md`, lessons folded, next curriculum revised, user says go | todo |

## Phase 3 — Native Interop: C, C++, FFI, JNI and Objective-C

Site: `sites/phase-3-native-interop` · curriculum: `curriculum/phase-3-native-interop.md`

| # | Module | File | Level | Min | Status |
|---|---|---|---|---|---|
| M00 | Why native code? | `learn/00-why-native.html` | Beginner | 20 | todo |
| M01 | C crash course 1: types, functions, compiling | `learn/01-c-basics.html` | Beginner | 60 | done (2026-12-14; waiting for your review) |
| M02 | C crash course 2: pointers and memory | `learn/02-c-pointers.html` | Intermediate | 90 | done (2026-12-14; waiting for your review) |
| M03 | Structs, opaque handles and API shape in C | `learn/03-c-structs.html` | Intermediate | 45 | done (2026-12-14; waiting for your review) |
| M04 | C++ for C-and-Dart programmers | `learn/04-cpp-essentials.html` | Intermediate | 60 | done (2026-12-14; waiting for your review) |
| M05 | dart:ffi fundamentals | `learn/05-ffi-basics.html` | Intermediate | 60 | done (2026-12-14; waiting for your review) |
| M06 | Memory across the boundary | `learn/06-ffi-memory.html` | Advanced | 75 | done (2026-12-14; waiting for your review) |
| M07 | Structs, opaque types and ffigen | `learn/07-ffigen.html` | Intermediate | 50 | done (2026-12-14; waiting for your review) |
| M08 | Designing a C ABI | `learn/08-abi-design.html` | Advanced | 60 | done (2026-12-14; waiting for your review) |
| M09 | Threads, blocking calls and cancellation | `learn/09-ffi-threads.html` | Advanced | 60 | todo |
| M10 | Calling Android APIs with jni and jnigen | `learn/10-jni.html` | Advanced | 60 | todo |
| M11 | Apple APIs from Dart: objective_c and FFI | `learn/11-objc-interop.html` | Advanced | 45 | todo |

| Site page | Status |
|---|---|
| scaffold + `assets/site-data.js` | todo |
| `index.html` (home) | todo |
| `learn/index.html` | todo |
| `playground.html` | todo |
| `glossary.html` | todo |
| `cheatsheet.html` | todo |
| `level-quiz.html` | todo |
| `capstone.html` | todo |
| `resources.html` | todo |
| Final QA | todo |
| **Phase gate**: retro `feedback/retros/phase-3.md`, lessons folded, next curriculum revised, user says go | todo |

## Phase 4 — Building Native Code for Every Platform

Site: `sites/phase-4-native-builds` · curriculum: `curriculum/phase-4-native-builds.md`

| # | Module | File | Level | Min | Status |
|---|---|---|---|---|---|
| M00 | From source to binary: compiling and linking | `learn/00-compile-link.html` | Beginner | 50 | todo |
| M01 | CMake fundamentals | `learn/01-cmake.html` | Intermediate | 75 | done (2026-12-14; waiting for your review) |
| M02 | Depending on a large C++ project (llama.cpp / bitnet.cpp) | `learn/02-dependencies.html` | Advanced | 60 | done (2026-12-14; waiting for your review) |
| M03 | Cross-compilation and toolchains | `learn/03-cross-compile.html` | Intermediate | 45 | done (2026-12-14; waiting for your review) |
| M04 | Android NDK | `learn/04-android-ndk.html` | Advanced | 75 | done (2026-12-14; waiting for your review) |
| M05 | Apple platforms: frameworks, xcframeworks, CocoaPods, SwiftPM | `learn/05-apple-builds.html` | Advanced | 75 | done (2026-12-14; waiting for your review) |
| M06 | Linux and desktop plugins | `learn/06-linux-desktop.html` | Intermediate | 40 | done (2026-12-14; waiting for your review) |
| M07 | CPU performance: SIMD, flags and threads | `learn/07-cpu-performance.html` | Advanced | 60 | done (2026-12-14; waiting for your review) |
| M08 | Build scripts with Bash | `learn/08-build-scripts.html` | Beginner | 45 | done (2026-12-14; waiting for your review) |
| M09 | Debugging native crashes | `learn/09-native-debugging.html` | Advanced | 60 | todo |

| Site page | Status |
|---|---|
| scaffold + `assets/site-data.js` | todo |
| `index.html` (home) | todo |
| `learn/index.html` | todo |
| `playground.html` | todo |
| `glossary.html` | todo |
| `cheatsheet.html` | todo |
| `level-quiz.html` | todo |
| `capstone.html` | todo |
| `resources.html` | todo |
| Final QA | todo |
| **Phase gate**: retro `feedback/retros/phase-4.md`, lessons folded, next curriculum revised, user says go | todo |

## Phase 5 — The Web Target: JS Interop, WebAssembly and Workers

Site: `sites/phase-5-web-wasm` · curriculum: `curriculum/phase-5-web-wasm.md`

| # | Module | File | Level | Min | Status |
|---|---|---|---|---|---|
| M00 | How Flutter runs on the web | `learn/00-flutter-web.html` | Beginner | 40 | todo |
| M01 | JavaScript essentials for Dart developers | `learn/01-js-essentials.html` | Beginner | 50 | done (2026-12-14; waiting for your review) |
| M02 | dart:js_interop | `learn/02-js-interop.html` | Intermediate | 60 | done (2026-12-14; waiting for your review) |
| M03 | WebAssembly fundamentals | `learn/03-wasm-basics.html` | Intermediate | 50 | done (2026-12-14; waiting for your review) |
| M04 | Emscripten: C/C++ to the browser | `learn/04-emscripten.html` | Advanced | 75 | done (2026-12-14; waiting for your review) |
| M05 | Web Workers | `learn/05-web-workers.html` | Intermediate | 60 | done (2026-12-14; waiting for your review) |
| M06 | Cross-origin isolation, SharedArrayBuffer and the service-worker trick | `learn/06-coop-coep.html` | Advanced | 50 | done (2026-12-14; waiting for your review) |
| M07 | Storing big files in the browser | `learn/07-browser-storage.html` | Intermediate | 45 | done (2026-12-14; waiting for your review) |
| M08 | Shipping web support to package users | `learn/08-shipping-web.html` | Intermediate | 35 | done (2026-12-14; waiting for your review) |

| Site page | Status |
|---|---|
| scaffold + `assets/site-data.js` | todo |
| `index.html` (home) | todo |
| `learn/index.html` | todo |
| `playground.html` | todo |
| `glossary.html` | todo |
| `cheatsheet.html` | todo |
| `level-quiz.html` | todo |
| `capstone.html` | todo |
| `resources.html` | todo |
| Final QA | todo |
| **Phase gate**: retro `feedback/retros/phase-5.md`, lessons folded, next curriculum revised, user says go | todo |

## Phase 6 — On-Device AI: How LLMs Run on a Phone

Site: `sites/phase-6-on-device-ai` · curriculum: `curriculum/phase-6-on-device-ai.md`

| # | Module | File | Level | Min | Status |
|---|---|---|---|---|---|
| M00 | What a language model actually does | `learn/00-what-is-an-llm.html` | Beginner | 30 | todo |
| M01 | Tokens and tokenizers | `learn/01-tokenizers.html` | Beginner | 50 | done (2026-12-14; waiting for your review) |
| M02 | Transformers in one picture | `learn/02-transformers.html` | Intermediate | 50 | done (2026-12-14; waiting for your review) |
| M03 | The inference loop: prefill and decode | `learn/03-inference-loop.html` | Intermediate | 50 | done (2026-12-14; waiting for your review) |
| M04 | The KV cache and prefix reuse | `learn/04-kv-cache.html` | Intermediate | 50 | done (2026-12-14; waiting for your review) |
| M05 | Sampling: choosing the next token | `learn/05-sampling.html` | Intermediate | 60 | done (2026-12-14; waiting for your review) |
| M06 | Weights and quantization | `learn/06-quantization.html` | Intermediate | 60 | done (2026-12-14; waiting for your review) |
| M07 | GGUF and llama.cpp architecture | `learn/07-gguf-llamacpp.html` | Advanced | 60 | done (2026-12-14; waiting for your review) |
| M08 | Chat templates, roles and stop sequences | `learn/08-chat-templates.html` | Intermediate | 50 | done (2026-12-14; waiting for your review) |
| M09 | Structured output: JSON and grammars | `learn/09-structured-output.html` | Advanced | 50 | todo |
| M10 | RAG: answering from your own documents | `learn/10-rag.html` | Intermediate | 60 | todo |
| M11 | Living within device limits | `learn/11-device-limits.html` | Intermediate | 45 | todo |
| M12 | Quality, safety and responsibility on device | `learn/12-responsible-ai.html` | Beginner | 35 | todo |

| Site page | Status |
|---|---|
| scaffold + `assets/site-data.js` | todo |
| `index.html` (home) | todo |
| `learn/index.html` | todo |
| `playground.html` | todo |
| `glossary.html` | todo |
| `cheatsheet.html` | todo |
| `level-quiz.html` | todo |
| `capstone.html` | todo |
| `resources.html` | todo |
| Final QA | todo |
| **Phase gate**: retro `feedback/retros/phase-6.md`, lessons folded, next curriculum revised, user says go | todo |

## Phase 7 — Professional Quality, Release and Maintenance

Site: `sites/phase-7-pro-release` · curriculum: `curriculum/phase-7-pro-release.md`

| # | Module | File | Level | Min | Status |
|---|---|---|---|---|---|
| M00 | Static analysis, lints and formatting | `learn/00-lints.html` | Beginner | 35 | todo |
| M01 | A testing strategy for a native plugin | `learn/01-test-strategy.html` | Intermediate | 60 | done (2026-12-14; waiting for your review) |
| M02 | Fakes, mocks and platform fakes in depth | `learn/02-test-doubles.html` | Intermediate | 45 | done (2026-12-14; waiting for your review) |
| M03 | Logging and diagnostics | `learn/03-diagnostics.html` | Beginner | 30 | done (2026-12-14; waiting for your review) |
| M04 | Documentation that people use | `learn/04-docs.html` | Beginner | 40 | done (2026-12-14; waiting for your review) |
| M05 | Versioning and compatibility | `learn/05-versioning.html` | Intermediate | 40 | done (2026-12-14; waiting for your review) |
| M06 | Publishing to pub.dev | `learn/06-publishing.html` | Intermediate | 45 | done (2026-12-14; waiting for your review) |
| M07 | Git and GitHub for package maintainers | `learn/07-git.html` | Beginner | 45 | done (2026-12-14; waiting for your review) |
| M08 | CI/CD with GitHub Actions | `learn/08-ci.html` | Advanced | 60 | done (2026-12-14; waiting for your review) |
| M09 | Licensing and legal hygiene | `learn/09-licensing.html` | Beginner | 35 | todo |
| M10 | Performance, profiling and benchmarks | `learn/10-performance.html` | Advanced | 50 | todo |

| Site page | Status |
|---|---|
| scaffold + `assets/site-data.js` | todo |
| `index.html` (home) | todo |
| `learn/index.html` | todo |
| `playground.html` | todo |
| `glossary.html` | todo |
| `cheatsheet.html` | todo |
| `level-quiz.html` | todo |
| `capstone.html` | todo |
| `resources.html` | todo |
| Final QA | todo |
| **Phase gate**: retro `feedback/retros/phase-7.md`, lessons folded, next curriculum revised, user says go | todo |
