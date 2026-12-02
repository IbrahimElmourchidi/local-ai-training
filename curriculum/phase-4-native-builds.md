# Phase 4 — Building Native Code for Every Platform

- Site folder: `sites/phase-4-native-builds` · accent `#e0b13a`
- Prerequisite: Phase 3.
- Learner ends able to: build a C/C++ library with CMake for Linux, Android
  (arm64-v8a, x86_64) and iOS (xcframework), bring in a big dependency like
  llama.cpp with patches, ship prebuilt binaries inside a plugin, script the
  builds, and debug native crashes.
- Mac note: iOS modules need macOS + Xcode. Linux learners still read the
  concepts and do the Android/Linux exercises.
- Total time: ~10 hours + capstone (~4 h).

---

### M00 — From source to binary: compiling and linking · `00-compile-link` · Beginner · 50
- **Objectives:** name the stages (preprocess, compile, assemble, link);
  tell object files, static libraries (`.a`) and shared libraries (`.so`,
  `.dylib`) apart; inspect symbols with `nm`, `objdump`, `readelf`, `ldd`.
- **Concepts:** translation units, undefined symbols, linker errors, symbol
  visibility (recap of Phase 3 M08), `-fPIC`, dynamic loading.
- **Package anchors:** `android/src/main/jniLibs/arm64-v8a/` (prebuilt
  `.so`), `ios/Frameworks/bitnet_bridge.xcframework/`.
- **▶ Walkthrough:** `main.c` + `lib.c` through each stage with the files it
  produces.
- **>_ Try it:** "Fix the linker error" puzzles.
- **Exercise:** build `tinytok` as a static and a shared library by hand;
  inspect both.

### M01 — CMake fundamentals · `01-cmake` · Intermediate · 75
- **Objectives:** write a `CMakeLists.txt` with targets; set include dirs,
  compile options and definitions per target; configure and build out of
  source; use options and build types.
- **Concepts:** `cmake -S . -B build`, `cmake --build`, `project`,
  `add_library(SHARED|STATIC)`, `target_*` commands (PRIVATE / PUBLIC /
  INTERFACE), `option()`, `CMAKE_BUILD_TYPE`, generators (Ninja/Make),
  cache variables.
- **Package anchors:** `native/CMakeLists.txt`; `native/prism/CMakeLists.txt`;
  `linux/CMakeLists.txt`.
- **>_ Try it:** CMake target graph: edit PRIVATE/PUBLIC and see which
  targets get the include path.
- **Exercise:** CMake build for `tinytok` + its smoke test (`ctest`).

### M02 — Depending on a large C++ project (llama.cpp / bitnet.cpp) · `02-dependencies` · Advanced · 60
- **Objectives:** pull in a dependency (git submodule, `FetchContent`, or
  `add_subdirectory`); pin versions; maintain local patches; turn off parts
  you don't need.
- **Concepts:** submodules, `git apply` patch series, upstream tracking,
  CMake options of llama.cpp (`LLAMA_*`/`GGML_*`, verify current names),
  license tracking.
- **Package anchors:** `native/patches/0001-i2s-portable-kernels.patch`,
  `0002-i2s-arm-scalar-and-fastpath-gate.patch`,
  `0003-i2s-gemm-no-stack-vla.patch`; `native/CMakeLists.txt` (how the engine
  is included); `BUILD_GUIDE.md`.
- **Quiz focus:** patch vs fork trade-offs.
- **Exercise:** vendor a small library (e.g. a JSON parser) with a patch.

### M03 — Cross-compilation and toolchains · `03-cross-compile` · Intermediate · 45
- **Objectives:** explain host vs target; read target triples; use a CMake
  toolchain file; know the CPU ABIs Flutter ships.
- **Concepts:** `aarch64-linux-android`, `x86_64`, `armv7` (dropped by the
  package: why), sysroots, `CMAKE_TOOLCHAIN_FILE`, emulator vs device ABIs.
- **>_ Try it:** "which binary runs where" matrix (device × ABI).
- **Quiz focus:** why an x86_64 `.so` won't load on a phone.

### M04 — Android NDK · `04-android-ndk` · Advanced · 75
- **Objectives:** build an Android `.so` with the NDK's CMake toolchain;
  choose an API level; package it with `jniLibs` or `externalNativeBuild`;
  strip and size-optimise; meet the 16 KB page-size requirement.
- **Concepts:** NDK versions, `ANDROID_ABI`, `ANDROID_PLATFORM`,
  `abiFilters`, `libc++_shared` vs static, Gradle native build vs prebuilt,
  APK/AAB size, 16 KB alignment (`-Wl,-z,max-page-size=16384`, verify
  current guidance).
- **Package anchors:** `android/build.gradle` (`abiFilters 'arm64-v8a',
  'x86_64'`, the comment on shipping prebuilt `jniLibs` instead of
  `externalNativeBuild`); `android/CMakeLists.txt`;
  `tool/build_android.sh`, `tool/build_android_prism.sh`.
- **Compare:** prebuilt jniLibs vs externalNativeBuild.
- **Exercise:** build `tinytok` for arm64-v8a and x86_64, load it in the
  emulator from a Flutter app.

### M05 — Apple platforms: frameworks, xcframeworks, CocoaPods, SwiftPM · `05-apple-builds` · Advanced · 75
- **Objectives:** build static libraries for device and simulator; bundle
  them in an xcframework; ship it via a podspec (`vendored_frameworks`) and
  via Swift Package Manager (binary target); stop the linker from
  dead-stripping your symbols.
- **Concepts:** SDKs (`iphoneos`, `iphonesimulator`), arm64 vs arm64-sim
  slices, `xcodebuild -create-xcframework`, `lipo`, static vs dynamic
  frameworks, dead stripping, `-force_load` and why the package avoided it,
  code signing basics.
- **Package anchors:** `tool/build_ios.sh`, `tool/build_ios_prism.sh`;
  `ios/bitnet_flutter_ai.podspec` (the comment at ~line 53 about
  dead-stripping); `ios/bitnet_flutter_ai/Package.swift`;
  `ios/bitnet_flutter_ai/Sources/bitnet_flutter_ai/bitnet_force_link.m`;
  `ios/Frameworks/bitnet_bridge.xcframework/`.
- **▶ Walkthrough:** why a symbol that only Dart calls (via
  `DynamicLibrary.process`) is invisible to the linker, and how the
  force-link file keeps it.
- **Exercise:** (Mac) build a `tinytok.xcframework` and use it from a plugin.

### M06 — Linux and desktop plugins · `06-linux-desktop` · Intermediate · 40
- **Objectives:** wire a native library into Flutter's Linux build; bundle
  the `.so`; set `rpath`; explain `ffiPlugin: true` on desktop.
- **Concepts:** Flutter's generated `linux/CMakeLists.txt`,
  `bundled_libraries`, `$ORIGIN` rpath, distro differences (glibc).
- **Package anchors:** `linux/CMakeLists.txt`; `tool/build_linux_prism.sh`;
  `example/linux/CMakeLists.txt`.
- **Exercise:** run your `tinytok` Flutter app on Linux desktop.

### M07 — CPU performance: SIMD, flags and threads · `07-cpu-performance` · Advanced · 60
- **Objectives:** explain SIMD (one instruction, many values); name NEON and
  AVX2; pick optimisation flags; explain how BitNet's ternary kernels get
  speed; measure, then optimise.
- **Concepts:** `-O2/-O3`, `-march`, LTO, auto-vectorisation, intrinsics,
  runtime CPU feature detection, thread count vs big.LITTLE cores, memory
  bandwidth as the real limit for LLM decode.
- **Package anchors:** `native/test/i2s_kernel_test.c`; the patch names
  (portable kernels, ARM scalar fast-path gate, no stack VLA).
- **▶ Walkthrough:** scalar vs 4-lane SIMD adding arrays, animated.
- **>_ Try it:** thread-count slider: simulated tokens/s on big/little cores
  (labelled as a model, with its formula shown).
- **Exercise:** benchmark a dot product at `-O0`, `-O2`, `-O3 -march=native`.

### M08 — Build scripts with Bash · `08-build-scripts` · Beginner · 45
- **Objectives:** write safe Bash scripts (`set -euo pipefail`), with
  arguments, functions and environment variables; make builds reproducible
  and explain them in a build guide.
- **Concepts:** shebang, quoting, `"$@"`, `trap`, checking tools exist,
  idempotence, logging, where outputs go.
- **Package anchors:** `tool/build_android.sh`, `tool/build_web.sh`,
  `BUILD_GUIDE.md`.
- **>_ Try it:** spot-the-bug in short scripts (unquoted vars, missing
  `set -e`).
- **Exercise:** `tool/build_all.sh` for tinytok (Linux + Android).

### M09 — Debugging native crashes · `09-native-debugging` · Advanced · 60
- **Objectives:** read an Android tombstone and symbolize it (`ndk-stack`,
  `llvm-addr2line`); use `gdb`/`lldb` on desktop; catch memory bugs with
  AddressSanitizer; add native logging.
- **Concepts:** SIGSEGV/SIGABRT, debug symbols vs stripped, `logcat`,
  sanitizers, core dumps, reproducing on desktop first.
- **Package anchors:** `native/smoke_test.c`, `native/prism_smoke.c` (test
  natively before Flutter); `lib/src/diagnostics/bitnet_log.dart`.
- **Exercise:** plant a use-after-free in tinytok, find it with ASan.

### Capstone — `tinytok` (part 2 of 4)
Build tinytok with CMake for Linux, Android arm64-v8a + x86_64 (and iOS
xcframework on a Mac) from one `tool/` script set; ship it in an FFI plugin
with prebuilt binaries; run the Phase 3 Dart package on each platform; write
a BUILD_GUIDE.md.

### Playground widgets
build-pipeline, linker-puzzles, cmake-target-graph, abi-matrix,
simd-lanes, thread-model, bash-bug-spotter.
