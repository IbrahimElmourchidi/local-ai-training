# Phase 5 — The Web Target: JS Interop, WebAssembly and Workers

- Site folder: `sites/phase-5-web-wasm` · accent `#9b7bff`
- Prerequisites: Phases 1, 3 (C API), 4 (CMake basics).
- Learner ends able to: explain how Flutter web runs, call JavaScript from
  Dart with `dart:js_interop`, compile C/C++ to WebAssembly with Emscripten,
  run it in a Web Worker behind a promise-based API, store big files in the
  browser, and ship the setup to package users.
- This site can run **real** demos: the browser runs JS, WASM and Workers
  natively. Use real code wherever possible.
- Total time: ~8 hours + capstone (~3 h).

---

### M00 — How Flutter runs on the web · `00-flutter-web` · Beginner · 40
- **Objectives:** explain dart2js vs dart2wasm builds and the renderers;
  list what isn't available on web (`dart:io`, `dart:ffi`, real shared-memory
  isolates); explain how the package switches engines for web.
- **Concepts:** `flutter build web`, `--wasm`, the browser main thread,
  `kIsWeb`, conditional imports (Phase 1 M06).
- **Package anchors:** `lib/src/engine/engine_web.dart` (`class WebEngine
  implements BitNetEngine`); `lib/src/cache/cache_location_web.dart`.
- **Compare:** native engine path vs web engine path.
- **Quiz focus:** why `dart:ffi` can't be the web path.

### M01 — JavaScript essentials for Dart developers · `01-js-essentials` · Beginner · 50
- **Objectives:** read modern JS (let/const, arrow functions, objects,
  classes); use Promises and `async/await`; use browser DevTools (console,
  network, sources).
- **Concepts:** Promise ≈ Future, the browser event loop (same idea as
  Dart's), `globalThis`/`window`, script loading order, modules vs classic
  scripts.
- **Package anchors:** `web/bitnet_glue.js` (reads as plain JS).
- **>_ Try it:** live JS console sandbox (real, sandboxed iframe).
- **Exercise:** wrap a callback API in a Promise.

### M02 — dart:js_interop · `02-js-interop` · Intermediate · 60
- **Objectives:** declare JS functions with `@JS`; model JS objects with
  extension types; convert values (`toJS`, `toDart`, `JSPromise.toDart`);
  explain why `dart:html`/`package:js` were replaced.
- **Concepts:** `JSAny`, `JSObject`, `JSString`, `JSNumber`, extension types
  implementing `JSObject`, `package:web`, compatibility with dart2wasm.
- **Package anchors:** `lib/src/engine/engine_web.dart`: `import
  'dart:js_interop'`, `@JS('BitNetWasm.bn_init')`, `extension type
  _OkResult`, `_PromptResult`, `_NextResult`.
- **▶ Walkthrough:** a Dart call → `window.BitNetWasm.bn_init` → Promise →
  Future.
- **Exercise:** call a small JS function returning a Promise of an object
  and read its fields in Dart.

### M03 — WebAssembly fundamentals · `03-wasm-basics` · Intermediate · 50
- **Objectives:** explain what a WASM module is (compiled bytecode, linear
  memory, imports/exports); instantiate one from JS; pass numbers and
  strings across.
- **Concepts:** `WebAssembly.instantiateStreaming`, linear memory as one
  big `ArrayBuffer`, pointers are offsets, copying strings in and out,
  memory growth, `application/wasm` MIME type.
- **>_ Try it:** real tiny WASM module in the page: call `add`, view linear
  memory bytes as you write a string.
- **Quiz focus:** what a "pointer" means in WASM.

### M04 — Emscripten: C/C++ to the browser · `04-emscripten` · Advanced · 75
- **Objectives:** install emsdk; compile a C library with `emcc`/`emcmake`;
  export functions; call them via `ccall`/`cwrap` or embind; configure
  modularized builds, memory and the virtual file system.
- **Concepts:** `EXPORTED_FUNCTIONS`, `EXPORTED_RUNTIME_METHODS`,
  `MODULARIZE`, `ALLOW_MEMORY_GROWTH`, `MAXIMUM_MEMORY` (the 4 GB wasm32
  limit and what it means for a model), MEMFS vs loading bytes, `-O3`,
  SIMD128 (`-msimd128`), pthreads (and why they need cross-origin isolation).
  Verify every flag against emscripten.org before writing.
- **Package anchors:** `native/bitnet_bridge_wasm.cc`; `tool/build_web.sh`.
- **Exercise:** compile tinytok to WASM; call it from a plain HTML page.

### M05 — Web Workers · `05-web-workers` · Intermediate · 60
- **Objectives:** move heavy work off the main thread with a Worker; design
  an `{op, id}` request/response protocol over `postMessage`; transfer large
  buffers without copying; expose it as a Promise API.
- **Concepts:** worker scope, `importScripts` vs module workers, structured
  clone, transferable `ArrayBuffer`, error handling, termination. Compare
  with Phase 1 isolates (same pattern!).
- **Package anchors:** `web/bitnet_worker.js` (the `{ op, id, … }` protocol,
  `{ type: 'ready' }`); `web/bitnet_glue.js` (main-thread proxy exposing
  `window.BitNetWasm`).
- **▶ Walkthrough:** a request with id 7 travelling glue → worker → WASM →
  back, resolving promise 7.
- **>_ Try it:** **real demo**: run a 3 s busy loop on the main thread (the
  spinner freezes) and then in a worker (the spinner keeps going).
- **Exercise:** put your tinytok WASM in a worker with a glue file.

### M06 — Cross-origin isolation, SharedArrayBuffer and the service-worker trick · `06-coop-coep` · Advanced · 50
- **Objectives:** explain why `SharedArrayBuffer` (needed for WASM threads)
  requires COOP/COEP headers; set them on a server; explain the
  service-worker workaround for hosts that can't set headers, and its
  limits.
- **Concepts:** `Cross-Origin-Opener-Policy: same-origin`,
  `Cross-Origin-Embedder-Policy: require-corp` (or `credentialless`),
  `crossOriginIsolated`, Spectre background, service worker scope.
- **Package anchors:** `web/coi_service_worker.js`; the pubspec comment on
  why these files can't be Flutter assets (scope); `bitnet_worker.js` header
  ("A plain Web Worker … needs no COOP/COEP").
- **>_ Try it:** header checker: shows this page's `crossOriginIsolated`
  value, and explains it.
- **Quiz focus:** why a service worker under `assets/packages/...` can't
  control `index.html`.

### M07 — Storing big files in the browser · `07-browser-storage` · Intermediate · 45
- **Objectives:** choose between Cache API, IndexedDB and OPFS for a 1 GB
  model; check quota (`navigator.storage.estimate`); request persistence.
- **Concepts:** origin storage, eviction, `persist()`, streaming a download
  into storage, browser differences.
- **Package anchors:** `lib/src/cache/cache_location_web.dart`;
  `lib/src/device/device_inspector_web.dart`,
  `lib/src/device/platform_info_web.dart`.
- **>_ Try it:** real quota estimate for this browser + a store/read demo
  with a small file.

### M08 — Shipping web support to package users · `08-shipping-web` · Intermediate · 35
- **Objectives:** document the steps users must take (copy JS/WASM files
  to `web/`, script tags, headers); test with `flutter run -d chrome`; host
  with correct MIME types and caching.
- **Package anchors:** `README.md` "Web Setup" section; `pubspec.yaml`
  comment; `web/` folder.
- **Exercise:** write the "Web setup" section for your tinytok plugin.

### Capstone — `tinytok` (part 3 of 4)
Compile tinytok to WASM with Emscripten, run it in a Web Worker with a glue
file, call it from Flutter web through `dart:js_interop`, store its vocab
file with the Cache API, and document the setup.

### Playground widgets
js-sandbox, wasm-memory (real), worker-freeze-demo (real), worker-protocol,
coi-checker (real), storage-quota (real).
