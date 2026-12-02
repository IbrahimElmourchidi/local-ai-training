# Phase 3 — Native Interop: C, C++, FFI, JNI and Objective-C

- Site folder: `sites/phase-3-native-interop` · accent `#ff8c42`
- Prerequisites: Phase 1 (isolates, bytes). Phase 2 helps.
- Learner ends able to: read and write simple C/C++, design a small C ABI,
  call it safely from Dart with `dart:ffi` and generated bindings, manage
  native memory, run native calls on a worker isolate with cancellation, and
  call Android and Apple system APIs without channels.
- This is the hardest phase for a Flutter developer. Modules are smaller and
  more numerous on purpose.
- Total time: ~12 hours + capstone (~4 h). Exercises run on Linux with
  `gcc`/`clang`.

---

### M00 — Why native code? · `00-why-native` · Beginner · 20
- **Objectives:** explain what native code gives you (speed, existing C
  libraries like llama.cpp) and what it costs (memory safety, builds per
  platform, crashes that kill the app).
- **Concepts:** managed (Dart, garbage-collected) vs unmanaged (C) memory;
  machine code per CPU architecture; the FFI boundary.
- **Package anchors:** `native/bitnet_bridge.h` header comment (the contract
  in plain words).
- **▶ Walkthrough:** a Dart string crossing into C and back.
- **Quiz focus:** what can crash the whole app vs throw an exception.

### M01 — C crash course 1: types, functions, compiling · `01-c-basics` · Beginner · 60
- **Objectives:** write, compile and run a C program; use fixed-width
  integer types; split code into `.h` and `.c`; read compiler errors.
- **Concepts:** `int32_t`, `int64_t`, `size_t`, `float`; functions and
  prototypes; `#include`, `#define`, include guards / `#pragma once`;
  `gcc -Wall -o app main.c`; return codes as errors.
- **Package anchors:** `native/bitnet_bridge.h` (`#pragma once`, `#include
  <stdint.h>`, `#define BN_ABI_VERSION 2`, `int32_t bn_abi_version(void)`);
  `native/smoke_test.c`.
- **>_ Try it:** "C to Dart type mapper": pick a C type, see its size and
  its `dart:ffi` type.
- **Exercise:** a `mathlib.h/.c` with `add` and `mean` plus a `main.c` test.

### M02 — C crash course 2: pointers and memory · `02-c-pointers` · Intermediate · 90
- **Objectives:** explain stack vs heap; use `malloc`/`free`; use pointers,
  arrays and pointer-to-pointer (out-parameters); spot leaks, use-after-free
  and double free.
- **Concepts:** addresses, `*` and `&`, `NULL`, arrays decay to pointers,
  `char*` null-terminated strings, `strlen`/`memcpy`, out-params like
  `char** out_err`, ownership conventions ("caller frees with X").
- **Package anchors:** `native/bitnet_bridge.h`: "Error strings written to
  out_err are malloc-allocated. The caller must release them with
  bn_free_string()", and "Passing NULL for out_err is valid".
- **▶ Walkthrough:** memory boxes: stack frame, heap block, pointer arrows;
  step through malloc → write → return via out-param → free.
- **>_ Try it:** memory visualizer: run small C snippets (simulated) and see
  leaks/dangling pointers flagged.
- **Quiz focus:** who frees; what happens after free; why `NULL` out_err is
  allowed.
- **Exercise:** `int parse(const char* in, char** out_err)`; run it under
  `valgrind` or `-fsanitize=address`.

### M03 — Structs, opaque handles and API shape in C · `03-c-structs` · Intermediate · 45
- **Objectives:** define and pass structs; hide implementation behind an
  opaque handle (`typedef struct X X;`); design init/use/free lifecycles.
- **Concepts:** struct layout and padding (why Dart must match it), opaque
  pointers, create/destroy pairs, config structs with defaults.
- **Package anchors:** `BnContext` (opaque) and `BnSamplingParams` (struct)
  in `native/bitnet_bridge.h`; `bn_init` / `bn_free`.
- **>_ Try it:** struct layout widget: reorder fields, see offsets and
  padding.
- **Exercise:** a `Counter*` opaque API: `counter_new`, `counter_add`,
  `counter_free`.

### M04 — C++ for C-and-Dart programmers · `04-cpp-essentials` · Intermediate · 60
- **Objectives:** read classes, references, `std::string`, `std::vector`,
  RAII and lambdas; explain name mangling and `extern "C"`; never let a C++
  exception cross the C boundary.
- **Concepts:** headers `#ifdef __cplusplus extern "C" {`, `try/catch` at
  every exported function, `new/delete` vs smart pointers, `const`.
- **Package anchors:** `native/bitnet_bridge.cc`, `native/bn_core.inc`
  (shared core), `native/prism_bridge.cc` (second backend, same ABI).
- **Compare:** C vs C++ for the bridge layer.
- **Quiz focus:** what `extern "C"` changes in the symbol table.
- **Exercise:** wrap a small C++ class behind a C API; check symbols with
  `nm -D`.

### M05 — dart:ffi fundamentals · `05-ffi-basics` · Intermediate · 60
- **Objectives:** load a library (`DynamicLibrary.open` / `.process`); look up
  and call a function with matching native and Dart signatures; map
  primitive types.
- **Concepts:** `NativeFunction<…>`, `lookupFunction`, `Int32`/`int`,
  `Pointer<T>`, `Void`, `Bool`, `@Native` annotations and native assets
  (newer alternative), library naming per platform (`.so`, `.dylib`,
  frameworks, `DynamicLibrary.process()` on iOS for static linking).
- **Package anchors:** `lib/src/ffi/native_library.dart` (loading +
  `bn_abi_version` check); `lib/src/device/apple/apple_device.dart`
  (`ffi.DynamicLibrary.process()`).
- **▶ Walkthrough:** a call to `bn_abi_version()`, from Dart through
  symbol lookup to C and back.
- **Compare:** `DynamicLibrary` + lookup vs `@Native` + native assets.
- **Exercise:** call your `mathlib` from a Dart console app.

### M06 — Memory across the boundary · `06-ffi-memory` · Advanced · 75
- **Objectives:** allocate native memory from Dart (`calloc`, `malloc`,
  `Arena`/`using`); convert strings (`toNativeUtf8`, `toDartString`); free
  memory that C allocated using C's own free function; avoid leaks on error
  paths.
- **Concepts:** allocators in `package:ffi`, `Pointer<Utf8>` vs
  `Pointer<Char>`, `.cast<>()`, out-params from Dart
  (`Pointer<Pointer<Char>>`), `NativeFinalizer` for objects the GC frees.
- **Package anchors:** `lib/src/ffi/native_library.dart`: the
  `using((arena) { … toNativeUtf8(allocator: arena) … })` blocks (~lines
  121–217) and how `out_err` strings are freed with `bn_free_string`.
- **▶ Walkthrough:** arena lifecycle: allocations made, exception thrown,
  arena still frees everything.
- **>_ Try it:** leak hunter: mini Dart snippets; mark where the memory is
  freed; the widget shows leaks.
- **Quiz focus:** freeing C-malloc'd memory with Dart's `calloc.free`
  (wrong allocator); using a pointer after the arena closed.
- **Exercise:** call `parse()` from M02 from Dart, handling `out_err`.

### M07 — Structs, opaque types and ffigen · `07-ffigen` · Intermediate · 50
- **Objectives:** map C structs to `final class X extends Struct`; use
  `Opaque`; generate bindings from a header with `ffigen`; configure
  includes/excludes.
- **Concepts:** `@Int32()` field annotations, `Struct.create`, `.ref`,
  `ffigen.yaml` (entry-points, functions include, compiler-opts), committing
  generated code, regenerating after header changes.
- **Package anchors:** `ffigen.yaml`; `lib/src/ffi/bindings.dart`
  (`BnContext extends ffi.Opaque`, `BnSamplingParams extends ffi.Struct`);
  the note that macros are mirrored by hand in `native_library.dart`.
- **Exercise:** generate bindings for your `Counter` API.

### M08 — Designing a C ABI · `08-abi-design` · Advanced · 60
- **Objectives:** design a minimal, stable C API over a large C++ engine;
  version it; define error and ownership conventions; control exported
  symbols.
- **Concepts:** ABI vs API; ABI version functions; why only C types; error
  codes + `out_err`; reentrancy rules ("one context, one thread"); symbol
  visibility (`-fvisibility=hidden`, export maps / `.map` files, Apple
  exported symbols lists).
- **Package anchors:** `native/bitnet_bridge.h` (whole file, incl. the
  ABI v2 notes); `native/bitnet_bridge.map`;
  `native/prism/prism_exports.map`, `prism_exports_apple.txt`;
  `native/test/abi_v2_smoke.c`.
- **>_ Try it:** API design review: pick between two header designs per
  scenario; explanations.
- **Quiz focus:** what breaks if Dart bindings and the library disagree on
  the ABI version.
- **Exercise:** add versioning and an export map to your `Counter` library.

### M09 — Threads, blocking calls and cancellation · `09-ffi-threads` · Advanced · 60
- **Objectives:** explain that a synchronous FFI call blocks its isolate;
  host a native context on one worker isolate; cancel long native work with a
  shared atomic flag; know when `NativeCallable` callbacks are needed.
- **Concepts:** native threads vs isolates, thread-safety statements in
  headers, atomic flags in native memory, `NativeCallable.listener` (async
  callbacks from any thread), `NativeCallable.isolateLocal`.
- **Package anchors:** `bn_set_abort_flag` in the header;
  `native_library.dart` (~line 138, `_kBnAborted`);
  `lib/src/engine/engine_native.dart` (`_CmdCancel`, worker owns the
  context); `test/session_lifecycle_test.dart`.
- **▶ Walkthrough:** prefill running in C on the worker; UI isolate sets the
  abort flag; C checks it between batches and returns `BN_ABORTED`.
- **Quiz focus:** why cancel can't be a normal message to a busy isolate.
- **Exercise:** a C function that loops for 10 s and checks a flag; cancel
  it from Dart.

### M10 — Calling Android APIs with jni and jnigen · `10-jni` · Advanced · 60
- **Objectives:** explain the JVM, JNI and the Android `Context`; generate
  Dart bindings for Java classes with `jnigen`; call them from Dart.
- **Concepts:** `JObject`, `JString`, local references and releasing them,
  `jnigen.yaml` (classes to bind), `jni_flutter` for the Android context,
  generated binding size.
- **Package anchors:** `jnigen.yaml`;
  `lib/src/device/android/android_device.dart`;
  `lib/src/device/android/android_bindings.dart` (generated; ~10k lines,
  discuss why).
- **Compare:** jnigen vs MethodChannel vs Pigeon.
- **Exercise:** read total RAM via `ActivityManager.MemoryInfo` with jnigen
  (Android device or emulator).

### M11 — Apple APIs from Dart: objective_c and FFI · `11-objc-interop` · Advanced · 45
- **Objectives:** call Apple system functions from Dart via FFI and the
  `objective_c` package; know when a Swift plugin class is still needed.
- **Concepts:** Objective-C runtime basics, `sysctl`-style C APIs vs
  Foundation classes (`NSProcessInfo`), `DynamicLibrary.process()`, ffigen
  for ObjC headers.
- **Package anchors:** `lib/src/device/apple/apple_device.dart`,
  `ios/bitnet_flutter_ai/Sources/bitnet_flutter_ai/BitnetFlutterAiPlugin.swift`.
- **Note:** needs a Mac for the exercise. Linux learners do a reading
  exercise.
- **Exercise:** (Mac) read physical memory and thermal state from Dart.

### Capstone — `tinytok` (part 1 of 4, see D-006)
A C library `tinytok`: an opaque context, `tt_init(vocab_path, &err)`,
`tt_tokenize(ctx, text, out_ids, cap)`, `tt_token_text(ctx, id)`,
`tt_free_string`, `tt_abi_version`, an export map and a C smoke test. Then
a Dart package that binds it with ffigen, runs it on a worker isolate, frees
memory correctly and cancels long jobs. Linux only in this phase.

### Playground widgets
type-mapper, memory-visualizer, struct-layout, arena-lifecycle,
leak-hunter, abi-review, abort-flag-timeline.
