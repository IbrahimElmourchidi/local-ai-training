/* modifier-builder — M04 "Try it": tick what code OUTSIDE your library may do
   with your class, and get the class modifier(s) that allow exactly that.
   Rules from https://dart.dev/language/class-modifiers (checked with
   dart analyze, Dart 3.14.0). Inside its own library a class can always be
   extended and implemented; `abstract` blocks construction everywhere. */
Widgets.register("modifier-builder", function (el) {
  var esc = Core.esc;
  var ROWS = {
    // key: construct, extend, implement
    "111": ["class", "No restrictions. Anyone can create it, extend it and implement it."],
    "110": ["base class", "Others can create and extend it, but not implement it. Subclasses must be <code>base</code>, <code>final</code> or <code>sealed</code> too, so your implementation is always inherited."],
    "101": ["interface class", "Others can create it and implement its interface, but not extend it, so they can't inherit (and depend on) your implementation."],
    "100": ["final class", "Others can create it, nothing more. The package's message and exception classes are like this: <code>final class _MsgToken</code>, <code>final class BitNetInitException</code>."],
    "011": ["abstract class", "Can't be created directly. Others extend or implement it."],
    "010": ["abstract base class", "Can't be created directly; others may only extend it."],
    "001": ["abstract interface class", "A pure interface: others may only implement it. That's <code>BitNetEngine</code> and <code>InferenceBackend</code> in the package."],
    "000": ["abstract final class", "Nobody outside can create, extend or implement it. Used for a holder of static members: the package's <code>abstract final class ModelCache</code>."]
  };
  el.innerHTML =
    '<fieldset class="mb-set"><legend>Code outside my library may…</legend>' +
    '<label><input type="checkbox" data-k="0" checked> create instances <code>MyClass()</code></label>' +
    '<label><input type="checkbox" data-k="1" checked> extend it <code>class X extends MyClass</code></label>' +
    '<label><input type="checkbox" data-k="2" checked> implement it <code>class X implements MyClass</code></label>' +
    '</fieldset>' +
    '<label class="mb-sealed"><input type="checkbox" data-sealed> I want a closed family of subtypes that a <code>switch</code> can check for completeness</label>' +
    '<div class="widget-out mb-out" aria-live="polite"></div>';
  var out = el.querySelector(".mb-out");
  function run() {
    var sealed = el.querySelector("[data-sealed]").checked;
    var boxes = el.querySelectorAll("[data-k]");
    Array.prototype.forEach.call(boxes, function (b) { b.disabled = sealed; });
    if (sealed) {
      out.innerHTML = '<p class="mb-answer"><code>sealed class MyClass</code></p><p>All direct subtypes must be in the same library, and it can\'t be created directly (sealed is implicitly abstract). In return, a <code>switch</code> over it must cover every subtype, or the analyzer reports an error. The package: <code>sealed class BitNetException</code>.</p>';
      return;
    }
    var key = Array.prototype.map.call(boxes, function (b) { return b.checked ? "1" : "0"; }).join("");
    var r = ROWS[key];
    out.innerHTML = '<p class="mb-answer"><code>' + esc(r[0]) + " MyClass</code></p><p>" + r[1] + "</p>";
  }
  el.addEventListener("change", run);
  run();
  return { render: function () {} };
});
