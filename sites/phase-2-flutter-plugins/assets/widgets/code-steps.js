/* code-steps — a general stepper stage: each step shows a file (or a program)
   and an optional output panel below it.
   state = { file: "path", code: "source text", lang: "dart", hl: "3,5-7",
             out: "text", kind: "error" | "ok" | "run", label: "output title" }
   Copied from Phase 1 (each site is self-contained). Every file and output
   shown is real: from the package at b462203 or from projects we generated
   with Flutter 3.50.1. */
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
      out.hidden = !s.out;
    }
  };
});
