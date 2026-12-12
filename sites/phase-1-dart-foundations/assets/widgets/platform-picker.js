/* platform-picker — M06 "Try it": pick a build target and see which file of
   each of the package's conditional imports is compiled in.
   Facts (checked with Dart 3.14.0 / Flutter 3.50.1 by printing
   bool.fromEnvironment('dart.library.…') in `dart run`, `flutter test`,
   `flutter test --platform chrome` and `flutter test --platform chrome --wasm`):
     plain Dart VM:          js_interop=false ui=false html=false io=true
     Flutter, native (VM):   js_interop=false ui=true  html=false io=true
     Flutter web, dart2js:   js_interop=true  ui=true  html=true  io=false
     Flutter web, dart2wasm: js_interop=true  ui=true  html=false io=false
   In a chain of `if (…)` clauses the first true one wins (tested: with the ui
   clause first, Flutter web picked the ui file).
   Importing dart:ffi fails on both web compilers: dart2js "Dart library
   'dart:ffi' is not available on this platform."; dart2wasm "'dart:ffi' can't
   be imported when compiling to Wasm".
   Imports are those of bitnet_flutter_ai 0.4.0-beta.1 @ 26ad440 + uncommitted changes of 2026-12-12. From
   lib/bitnet_core.dart (plain Dart) only the engine and chat-store imports
   are reached. */
Widgets.register("platform-picker", function (el) {
  var esc = Core.esc;
  var TARGETS = [
    { id: "android", name: "Android", env: { js_interop: false, ui: true, html: false, io: true } },
    { id: "ios", name: "iOS", env: { js_interop: false, ui: true, html: false, io: true } },
    { id: "linux", name: "Linux app", env: { js_interop: false, ui: true, html: false, io: true } },
    { id: "cli", name: "Plain Dart (dart run)", cli: true, env: { js_interop: false, ui: false, html: false, io: true } },
    { id: "js", name: "Web (JavaScript)", web: true, env: { js_interop: true, ui: true, html: true, io: false } },
    { id: "wasm", name: "Web (WebAssembly)", web: true, wasm: true, env: { js_interop: true, ui: true, html: false, io: false } }
  ];
  /* def: the default file; web: the file behind the web condition; ui: the
     file behind dart.library.ui (only in the three-way chains). ffi: the file
     reaches dart:ffi. core: reached from bitnet_core.dart. */
  var IMPORTS = [
    { from: "engine/bitnet_engine.dart", core: true,
      def: { f: "engine_factory_dart.dart", uses: "NativeEngine, reads a model file already on disk", ffi: true },
      web: { f: "engine_web.dart", uses: "dart:js_interop, a Web Worker" },
      ui: { f: "engine_factory_flutter.dart", uses: "NativeEngine + the app's model download and RAM check", ffi: true } },
    { from: "session/chat_store.dart", core: true,
      def: { f: "chat_store_default_dart.dart", uses: "dart:io, a folder in your home directory" },
      web: { f: "chat_store_default_web.dart", uses: "the browser's localStorage" },
      ui: { f: "chat_store_default_flutter.dart", uses: "path_provider, the app's own folders", ffi: true } },
    { from: "cache/model_cache.dart",
      def: { f: "cache_location_io.dart", uses: "dart:io, path_provider" },
      web: { f: "cache_location_web.dart", uses: "throws UnsupportedError" } },
    { from: "device/device_inspector.dart",
      def: { f: "device_inspector_impl.dart", uses: "dart:io, android/, apple/", ffi: true },
      web: { f: "device_inspector_web.dart", uses: "dart:js_interop" } },
    { from: "device/device_profile.dart",
      def: { f: "platform_info_impl.dart", uses: "dart:ffi, dart:io", ffi: true },
      web: { f: "platform_info_web.dart", uses: "dart:js_interop" } }
  ];
  var GUARDS = [
    { id: "pkg", label: "js_interop, then ui (the package)" },
    { id: "html", label: "dart.library.html (old web check)" },
    { id: "uifirst", label: "ui checked before js_interop" }
  ];
  var target = "android", guard = "pkg";
  el.innerHTML =
    '<div class="pp-controls">' +
    '<div><div class="pp-label" id="pp-t">Build target</div><div class="seg pp-seg" role="group" aria-labelledby="pp-t">' +
    TARGETS.map(function (t) { return '<button type="button" data-t="' + t.id + '">' + esc(t.name) + "</button>"; }).join("") + "</div></div>" +
    '<div><div class="pp-label" id="pp-g">Conditions in the imports</div><div class="seg pp-seg" role="group" aria-labelledby="pp-g">' +
    GUARDS.map(function (g) { return '<button type="button" data-g="' + g.id + '">' + esc(g.label) + "</button>"; }).join("") + "</div></div>" +
    "</div>" +
    '<p class="pp-flags"></p>' +
    '<ul class="pp-list"></ul>' +
    '<div class="widget-out pp-out" aria-live="polite"></div>';
  var list = el.querySelector(".pp-list"), out = el.querySelector(".pp-out"), flags = el.querySelector(".pp-flags");

  /* Walks the import's if-clauses in order; the first true one wins. */
  function pick(im, env) {
    var webFlag = guard === "html" ? "html" : "js_interop";
    var clauses = [{ flag: webFlag, side: "web" }];
    if (im.ui) {
      if (guard === "uifirst") clauses.unshift({ flag: "ui", side: "ui" });
      else clauses.push({ flag: "ui", side: "ui" });
    }
    for (var i = 0; i < clauses.length; i++) if (env[clauses[i].flag]) return clauses[i].side;
    return "def";
  }
  function fileSpan(cls, label, x) {
    return '<span class="pp-file ' + cls + '"><span class="sr-only">' + label + ": </span>" +
      (cls === "pp-drop" ? "<s>" + esc(x.f) + "</s>" : esc(x.f) + ' <span class="pp-uses">' + esc(x.uses) + "</span>") + "</span>";
  }
  function render() {
    var t = TARGETS.filter(function (x) { return x.id === target; })[0];
    var env = t.env, broken = [];
    Array.prototype.forEach.call(el.querySelectorAll("[data-t]"), function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-t") === target); });
    Array.prototype.forEach.call(el.querySelectorAll("[data-g]"), function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-g") === guard); });
    flags.innerHTML = "On this target: " + ["js_interop", "ui", "html", "io"].map(function (k) {
      return "<code>dart.library." + k + "</code> = <strong>" + env[k] + "</strong>";
    }).join(", ");
    list.innerHTML = IMPORTS.map(function (im) {
      if (t.cli && !im.core) {
        return '<li class="pp-skip"><span class="pp-from">' + esc(im.from) + "</span>" +
          '<span class="pp-file">not compiled: <code>bitnet_core.dart</code> never imports this file</span></li>';
      }
      var side = pick(im, env), keep = im[side];
      if (t.web && keep.ffi) broken.push(keep.f);
      var drops = ["def", "web", "ui"].filter(function (s) { return s !== side && im[s]; });
      return '<li><span class="pp-from">' + esc(im.from) + "</span>" + fileSpan("pp-keep", "compiled in", keep) +
        '<span class="pp-drops">' + drops.map(function (s) { return fileSpan("pp-drop", "dropped", im[s]); }).join("") + "</span></li>";
    }).join("");
    var msg;
    if (broken.length) {
      msg = '<p class="pp-bad"><strong>Build fails.</strong> ' +
        (guard === "html"
          ? "<code>dart.library.html</code> is <code>false</code> under dart2wasm, so the web condition never matches. "
          : "<code>dart.library.ui</code> is <code>true</code> on Flutter web too, and it is checked first, so the chain stops at the Flutter-native file. ") +
        "<code>" + esc(broken[0]) + "</code> leads to <code>dart:ffi</code>:</p>" +
        "<pre><code>" + (t.wasm ? "Error: 'dart:ffi' can't be imported when compiling to Wasm." : "Error: Dart library 'dart:ffi' is not available on this platform.") + "</code></pre>" +
        "<p>This is the mistake the comment in <code>bitnet_engine.dart</code> warns about" + (guard === "uifirst" ? ": \"It must come first: Flutter web also has dart:ui.\"" : ".") + "</p>";
    } else if (t.web) {
      msg = '<p class="pp-good"><strong>Builds.</strong> Only the web files are compiled. Nothing that imports <code>dart:ffi</code> is reached, and the <code>ffi/</code>, <code>device/android/</code> and <code>device/apple/</code> folders are left out entirely.</p>' +
        (guard === "html" ? "<p>The old check happens to work here, because dart2js still has <code>dart:html</code>. Try Web (WebAssembly).</p>" :
         guard === "pkg" ? "<p><code>dart.library.ui</code> is true here as well, but <code>js_interop</code> is checked first and wins. Try the third condition order.</p>" : "");
    } else if (t.cli) {
      msg = '<p class="pp-good"><strong>Runs with <code>dart run</code>.</strong> <code>dart.library.ui</code> is false, so both chains fall through to their default file: the engine reads a model file that is already on disk, and chats are saved under <code>~/.local/share/bitnet_flutter_ai/chat</code>. ' +
        "The model download and device files aren't reached, so nothing here imports Flutter. (The native library must still be on the loader path, for example <code>LD_LIBRARY_PATH</code> on Linux.)</p>" +
        (guard !== "pkg" ? "<p>The condition order makes no difference here: no web flag and no <code>ui</code> flag is true.</p>" : "");
    } else {
      msg = '<p class="pp-good"><strong>Builds.</strong> A Flutter app on ' + esc(t.name.replace(" app", "")) + " has <code>dart:ui</code>, so the engine gets the app's model download and RAM check, and chats are saved in the app's own folders. " +
        "Android and Apple code are both compiled for every native target; inside <code>device_inspector_impl.dart</code> a <em>runtime</em> check, <code>Platform.isAndroid</code>, decides which one runs.</p>";
    }
    out.innerHTML = msg;
  }
  el.addEventListener("click", function (e) {
    var b = e.target.closest("[data-t],[data-g]"); if (!b) return;
    if (b.hasAttribute("data-t")) target = b.getAttribute("data-t"); else guard = b.getAttribute("data-g");
    render();
  });
  render();
  return { render: function () {} };
});
