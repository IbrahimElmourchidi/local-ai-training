/* stream-pipeline — M02 "Try it": build source → map → where → take and see
   the events after each step. The browser applies the same rules as Dart's
   Stream.map / where / take (each event passes through in order; take(n)
   sends done after n events and cancels the source). Timing is not shown. */
Widgets.register("stream-pipeline", function (el) {
  var esc = Core.esc;
  var SOURCES = {
    words: { label: "words of a reply", code: "fakeLlm('the model writes one word at a time for you')", items: "the model writes one word at a time for you".split(" ") },
    numbers: { label: "numbers 1–10", code: "Stream.fromIterable([1, 2, 3, 4, 5, 6, 7, 8, 9, 10])", items: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] }
  };
  var MAPS = {
    none: { label: "(no map)", code: null, f: null },
    upper: { label: "toUpperCase()", code: ".map((w) => '$w'.toUpperCase())", f: function (v) { return String(v).toUpperCase(); } },
    len: { label: "length", code: ".map((w) => '$w'.length)", f: function (v) { return String(v).length; } },
    times10: { label: "× 10", code: ".map((n) => n * 10)", f: function (v) { return typeof v === "number" ? v * 10 : NaN; }, num: true }
  };
  var WHERES = {
    none: { label: "(no where)", code: null, f: null },
    long: { label: "longer than 3 characters", code: ".where((x) => '$x'.length > 3)", f: function (v) { return String(v).length > 3; } },
    even: { label: "even numbers", code: ".where((x) => x is int && x.isEven)", f: function (v) { return typeof v === "number" && v % 2 === 0; } }
  };
  function sel(name, opts) {
    return '<label>' + name + ' <select data-s="' + name + '">' + Object.keys(opts).map(function (k) {
      return '<option value="' + k + '">' + esc(opts[k].label) + "</option>";
    }).join("") + "</select></label>";
  }
  el.innerHTML =
    '<div class="widget-row">' + sel("source", SOURCES) + sel("map", MAPS) + sel("where", WHERES) +
    '<label>take <select data-s="take"><option value="0">(no take)</option><option>1</option><option>2</option><option selected>3</option><option>5</option></select></label></div>' +
    '<pre class="sp-code"><code></code></pre>' +
    '<div class="sp-stages" aria-live="polite"></div>';
  var stages = el.querySelector(".sp-stages"), code = el.querySelector(".sp-code code");
  function v(name) { return el.querySelector('[data-s="' + name + '"]').value; }
  function line(label, items, note) {
    return '<div class="sp-stage"><div class="sp-label">' + label + '</div><div class="sp-line">' +
      items.map(function (x) { return '<span class="sm-m">● ' + esc(x) + "</span>"; }).join("") +
      '<span class="sm-done" title="done">|</span>' + (note ? ' <span class="muted sp-note">' + note + "</span>" : "") + "</div></div>";
  }
  function run() {
    var src = SOURCES[v("source")], m = MAPS[v("map")], w = WHERES[v("where")], n = +v("take");
    var items = src.items.slice(), html = line("source", items), dart = "final s = " + src.code;
    if (m.f) {
      items = items.map(m.f);
      dart += "\n    " + m.code;
      var bad = items.some(function (x) { return typeof x === "number" && isNaN(x); });
      if (bad) {
        html += '<div class="sp-stage"><div class="sp-label">map</div><div class="sp-line"><span class="sm-m sm-err">✗ type error</span> <span class="muted sp-note">In Dart this wouldn’t compile: you can’t multiply a String. Pick “numbers”.</span></div></div>';
        stages.innerHTML = html; code.textContent = dart + ";"; if (Core.highlight) Core.highlight(code, "dart"); return;
      }
      html += line("after map", items);
    }
    if (w.f) { items = items.filter(w.f); dart += "\n    " + w.code; html += line("after where", items); }
    if (n) {
      var took = items.slice(0, n);
      dart += "\n    .take(" + n + ")";
      html += line("after take(" + n + ")", took, items.length > n ? "done after " + n + " events; the source is cancelled" : "");
      items = took;
    }
    dart += ";\n// await s.toList() == [" + items.map(function (x) { return typeof x === "number" ? x : "'" + x + "'"; }).join(", ") + "]";
    stages.innerHTML = html;
    code.textContent = dart;
    if (Core.highlight) Core.highlight(code, "dart");
  }
  el.addEventListener("change", run);
  run();
  return { render: function () {} };
});
