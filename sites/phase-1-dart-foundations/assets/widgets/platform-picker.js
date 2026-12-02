/* platform-picker — M06 "Try it": pick a build target and see which side of
   each of the package's four conditional imports is compiled in.
   Facts (checked with Dart 3.14.0, `dart run` / `dart compile js` /
   `dart compile wasm`):
     VM (Android, iOS, Linux…): dart.library.js_interop=false, html=false, io=true
     dart2js:                     js_interop=true,  html=true,  io=false
     dart2wasm:                   js_interop=true,  html=false, io=false
   Importing dart:ffi fails to compile on both web compilers; dart2wasm says
   "'dart:ffi' can't be imported when compiling to Wasm". */
Widgets.register("platform-picker", function (el) {
  var esc = Core.esc;
  var TARGETS = [
    { id: "android", name: "Android", web: false },
    { id: "ios", name: "iOS", web: false },
    { id: "linux", name: "Linux", web: false },
    { id: "js", name: "Web (JavaScript)", web: true, html: true },
    { id: "wasm", name: "Web (WebAssembly)", web: true, html: false }
  ];
  var IMPORTS = [
    { from: "engine/bitnet_engine.dart", io: "engine_native.dart", ioUses: "dart:ffi, dart:isolate", web: "engine_web.dart", webUses: "dart:js_interop" },
    { from: "cache/model_cache.dart", io: "cache_location_io.dart", ioUses: "dart:io, path_provider", web: "cache_location_web.dart", webUses: "throws UnsupportedError" },
    { from: "device/device_inspector.dart", io: "device_inspector_impl.dart", ioUses: "dart:io, android/, apple/", web: "device_inspector_web.dart", webUses: "dart:js_interop" },
    { from: "device/device_profile.dart", io: "platform_info_impl.dart", ioUses: "dart:ffi, dart:io", web: "platform_info_web.dart", webUses: "dart:js_interop" }
  ];
  var target = "android", guard = "js_interop";
  el.innerHTML =
    '<div class="pp-controls">' +
    '<div><div class="pp-label" id="pp-t">Build target</div><div class="seg pp-seg" role="group" aria-labelledby="pp-t">' +
    TARGETS.map(function (t) { return '<button type="button" data-t="' + t.id + '">' + esc(t.name) + "</button>"; }).join("") + "</div></div>" +
    '<div><div class="pp-label" id="pp-g">Condition in the imports</div><div class="seg pp-seg" role="group" aria-labelledby="pp-g">' +
    '<button type="button" data-g="js_interop">dart.library.js_interop (the package)</button>' +
    '<button type="button" data-g="html">dart.library.html (old guard)</button></div></div>' +
    "</div>" +
    '<p class="pp-flags"></p>' +
    '<ul class="pp-list"></ul>' +
    '<div class="widget-out pp-out" aria-live="polite"></div>';
  var list = el.querySelector(".pp-list"), out = el.querySelector(".pp-out"), flags = el.querySelector(".pp-flags");

  function render() {
    var t = TARGETS.filter(function (x) { return x.id === target; })[0];
    var env = { js_interop: t.web, html: !!t.html, io: !t.web };
    var useWeb = env[guard];
    Array.prototype.forEach.call(el.querySelectorAll("[data-t]"), function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-t") === target); });
    Array.prototype.forEach.call(el.querySelectorAll("[data-g]"), function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-g") === guard); });
    flags.innerHTML = "On this target: " + ["js_interop", "html", "io"].map(function (k) {
      return "<code>dart.library." + k + "</code> = <strong>" + env[k] + "</strong>";
    }).join(", ");
    list.innerHTML = IMPORTS.map(function (im) {
      var keep = useWeb ? "web" : "io", drop = useWeb ? "io" : "web";
      return '<li><span class="pp-from">' + esc(im.from) + "</span>" +
        '<span class="pp-file pp-keep"><span class="sr-only">compiled in: </span>' + esc(im[keep]) + ' <span class="pp-uses">' + esc(im[keep + "Uses"]) + "</span></span>" +
        '<span class="pp-file pp-drop"><span class="sr-only">dropped: </span><s>' + esc(im[drop]) + "</s></span></li>";
    }).join("");
    var msg;
    if (t.web && !useWeb) {
      msg = '<p class="pp-bad"><strong>Build fails.</strong> <code>dart.library.html</code> is <code>false</code> under dart2wasm, so the native files are picked and <code>engine_native.dart</code> imports <code>dart:ffi</code>:</p>' +
        "<pre><code>Error: 'dart:ffi' can't be imported when compiling to Wasm.</code></pre>" +
        "<p>This is the bug the package's comment in <code>bitnet_engine.dart</code> warns about.</p>";
    } else if (t.web) {
      msg = '<p class="pp-good"><strong>Builds.</strong> Only the web files are compiled. Nothing that imports <code>dart:ffi</code> is reached, and the <code>ffi/</code>, <code>device/android/</code> and <code>device/apple/</code> folders are left out entirely.</p>' +
        (guard === "html" ? "<p>The old guard happens to work here, because dart2js still has <code>dart:html</code>. Try Web (WebAssembly).</p>" : "");
    } else {
      msg = '<p class="pp-good"><strong>Builds.</strong> The native files are compiled, and with them <code>ffi/</code>, <code>device/android/</code> and <code>device/apple/</code>. ' +
        "Android and Apple code are both compiled for every native target; inside <code>device_inspector_impl.dart</code> a <em>runtime</em> check, <code>Platform.isAndroid</code>, decides which one runs on " + esc(t.name) + ".</p>";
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
