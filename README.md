# Local AI Training — learn to build an on-device AI Flutter plugin

Seven interactive learning websites. Together they take a junior Flutter
developer from "I know basic widgets" to "I can build and publish a package
like `bitnet_flutter_ai`": a Flutter plugin that runs a 1.58-bit LLM locally on
Android, iOS, Linux and the Web.

Each site follows a learn-by-doing format: short modules, interactive
simulators, a guided walkthrough, a hands-on exercise and a quiz that explains
every answer. Each module ends by pointing at the real package code that uses
the concept.

## The seven phases

| # | Site folder | Topic |
|---|---|---|
| 1 | `sites/phase-1-dart-foundations` | Async Dart, streams, isolates, bytes/UTF-8, conditional imports, API design, testing basics |
| 2 | `sites/phase-2-flutter-plugins` | Plugin types, pubspec, platform channels, federated plugins, file storage, big downloads, hashing |
| 3 | `sites/phase-3-native-interop` | C and C++ for Dart devs, `dart:ffi`, memory, ffigen, C ABI design, threads, JNI, Objective-C interop |
| 4 | `sites/phase-4-native-builds` | Compiling and linking, CMake, cross-compiling, Android NDK, iOS xcframeworks, SIMD, build scripts, native debugging |
| 5 | `sites/phase-5-web-wasm` | Flutter web, JS interop, WebAssembly, Emscripten, Web Workers, COOP/COEP, browser storage |
| 6 | `sites/phase-6-on-device-ai` | Tokens, transformers, prefill/decode, KV cache, sampling, quantization, GGUF/llama.cpp, chat templates, grammars, RAG |
| 7 | `sites/phase-7-pro-release` | Lints, testing strategy, docs, versioning, pub.dev, Git, CI/CD, licensing, benchmarking |

The detailed syllabus for each phase is in `curriculum/`.

## Viewing a site

Open `sites/<phase>/index.html` in a browser, or serve it:

```bash
cd sites/phase-1-dart-foundations
python3 -m http.server 8000   # then open http://localhost:8000
```

## Working on the project (humans and AI agents)

Read `AGENTS.md`, then `HANDOVER.md`.
Progress is tracked in `docs/ROADMAP.md`; history is in `logs/`.

Repository: https://github.com/Utanium-Programming-Corporation/localAI-tutorials

## Giving feedback while you read

Use the **Notes** button on any page (or select text → ✎ Note), then
**Export** and paste into the chat with the agent, or save the file into
`feedback/inbox/`. You can also type notes straight into the chat. Every
note is recorded in `feedback/NOTES.md`, and general lessons in
`feedback/LESSONS.md` are applied to every later phase.
