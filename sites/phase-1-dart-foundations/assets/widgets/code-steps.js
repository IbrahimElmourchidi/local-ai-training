/* code-steps — a general stepper stage: each step shows a version of a
   program and what the compiler or the program printed for it.
   state = { file: "bin/main.dart", code: "source text", hl: "3,5-7",
             out: "text", kind: "error" | "ok" | "run", label: "optional output title" }
   Every output shown in the pages that use this widget is real output
   (dart analyze / dart run, Dart 3.14.0), copied into the step. */
Widgets.register("code-steps", function (el) {
  el.innerHTML =
    '<div class="cs-wrap"><pre class="cs-code"><code></code></pre>' +
    '<div class="cs-out" aria-live="polite"><div class="cs-label"></div><pre class="cs-text"></pre></div></div>';
  var code = el.querySelector(".cs-code code"), file = el.querySelector(".cs-code"),
    out = el.querySelector(".cs-out"), label = el.querySelector(".cs-label"), text = el.querySelector(".cs-text");
  return {
    render: function (s) {
      code.textContent = s.code || "";
      if (Core.highlight) Core.highlight(code, s.lang || "dart", s.hl || "");
      file.setAttribute("data-name", s.file || "");
      out.className = "cs-out cs-" + (s.kind || "run");
      label.textContent = s.label || (s.kind === "error" ? "dart analyze" : s.kind === "ok" ? "dart analyze" : "dart run");
      text.textContent = s.out || "";
    }
  };
});
