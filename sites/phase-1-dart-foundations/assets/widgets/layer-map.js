/* layer-map — stepper stage for M00 "Follow one prompt".
   Draws the package's layers (app → session → engine → isolate → FFI →
   C bridge → llama.cpp → CPU, with the web path beside the native one) and
   highlights the layer named in the step's state.
   state = { on: "<layer id>", dir: "down" | "up", carry: "what travels at this step" }
   Layer facts come from the package README "Architecture" section and the
   files named here (bitnet_flutter_ai 0.4.0-beta.1 @ 26ad440 + uncommitted changes of 2026-12-12). */
Widgets.register("layer-map", function (el) {
  var esc = Core.esc;
  var LAYERS = [
    { id: "app", name: "Your Flutter app", where: "example/lib/main.dart", phase: "you know this" },
    { id: "session", name: "BitNetSession", where: "lib/src/session/", phase: "P1 · P6" },
    { id: "engine", name: "BitNetEngine (interface)", where: "lib/src/engine/bitnet_engine.dart", phase: "P1" },
    { id: "isolate", name: "NativeEngine on an inference isolate", where: "lib/src/engine/engine_native.dart", phase: "P1", side: "native" },
    { id: "ffi", name: "dart:ffi bindings", where: "lib/src/ffi/", phase: "P3", side: "native" },
    { id: "bridge", name: "C bridge (bn_* functions)", where: "native/bitnet_bridge.cc", phase: "P3 · P4", side: "native" },
    { id: "llama", name: "llama.cpp (bitnet.cpp build)", where: "built from source by native/CMakeLists.txt", phase: "P4 · P6", side: "native" },
    { id: "web", name: "Web path", where: "WebEngine → dart:js_interop → Web Worker → WebAssembly", phase: "P5", side: "web" },
    { id: "cpu", name: "CPU of the device", where: "no server, no network while generating", phase: "P4" }
  ];
  el.innerHTML =
    '<div class="lm-grid">' +
    LAYERS.map(function (l) {
      return '<div class="lm-layer lm-' + l.id + (l.side ? " lm-" + l.side : "") + '" data-layer="' + l.id + '">' +
        '<span class="lm-name">' + esc(l.name) + '</span>' +
        '<span class="lm-phase">' + esc(l.phase) + "</span>" +
        '<span class="lm-where">' + esc(l.where) + "</span>" +
        '<span class="lm-carry" aria-hidden="true"></span></div>';
    }).join("") +
    "</div>" +
    '<p class="lm-legend muted">P1–P7 = the phase that teaches this layer. On Android, iOS and Linux the left column runs; in a browser the web path replaces it.</p>';
  return {
    render: function (s) {
      Array.prototype.forEach.call(el.querySelectorAll(".lm-layer"), function (box) {
        var on = box.getAttribute("data-layer") === s.on;
        box.classList.toggle("on", on);
        box.querySelector(".lm-carry").textContent = on && s.carry ? (s.dir === "up" ? "↑ " : "↓ ") + s.carry : "";
      });
    }
  };
});
