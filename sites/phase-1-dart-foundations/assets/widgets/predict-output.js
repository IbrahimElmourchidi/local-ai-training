/* predict-output — M01 "Try it": pick a program, click its print lines in the
   order you think they appear, then check against the REAL output.
   Not a simulation: every expected output below was recorded by running the
   program with Dart 3.14.0 (dart run).
   config = { puzzles: [ { title, code, lines: ["label", …] (shown order),
                           real: ["label", …] (actual order), why: "html" } ] } */
Widgets.register("predict-output", function (el, config) {
  var esc = Core.esc;
  var puzzles = config.puzzles || [];
  var cur = 0, picked = [];
  el.innerHTML =
    '<div class="widget-row po-tabs" role="group" aria-label="Choose a program">' +
    puzzles.map(function (p, i) {
      return '<button type="button" class="btn small" data-p="' + i + '" aria-pressed="false">' + esc(p.title) + "</button>";
    }).join("") + "</div>" +
    '<pre class="po-code"><code></code></pre>' +
    '<p class="po-help">Click the printed lines in the order you think they appear:</p>' +
    '<div class="widget-row po-choices"></div>' +
    '<div class="widget-row"><span class="po-label">Your order:</span> <span class="po-mine"></span></div>' +
    '<div class="widget-row"><button type="button" class="btn primary small" data-check>Check</button>' +
    '<button type="button" class="btn small" data-reset>Start again</button></div>' +
    '<div class="widget-out po-result" aria-live="polite" hidden></div>';
  var codeEl = el.querySelector(".po-code code"), choices = el.querySelector(".po-choices"),
    mine = el.querySelector(".po-mine"), result = el.querySelector(".po-result");

  function paint() {
    var p = puzzles[cur];
    choices.innerHTML = p.lines.map(function (l, i) {
      var used = picked.indexOf(i) >= 0;
      return '<button type="button" class="chip po-chip" data-i="' + i + '"' + (used ? " disabled" : "") + ">" + esc(l) + "</button>";
    }).join("");
    mine.innerHTML = picked.length
      ? picked.map(function (i, n) { return '<span class="chip">' + (n + 1) + ". " + esc(p.lines[i]) + "</span>"; }).join("")
      : '<span class="muted">(nothing yet)</span>';
  }
  function select(i) {
    cur = i; picked = [];
    var p = puzzles[i];
    Array.prototype.forEach.call(el.querySelectorAll("[data-p]"), function (b) {
      b.setAttribute("aria-pressed", String(+b.getAttribute("data-p") === i));
    });
    codeEl.textContent = p.code;
    if (Core.highlight) Core.highlight(codeEl, "dart");
    result.hidden = true;
    paint();
  }
  el.addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b || !el.contains(b)) return;
    if (b.hasAttribute("data-p")) select(+b.getAttribute("data-p"));
    else if (b.hasAttribute("data-i")) { picked.push(+b.getAttribute("data-i")); paint(); }
    else if (b.hasAttribute("data-reset")) select(cur);
    else if (b.hasAttribute("data-check")) {
      var p = puzzles[cur];
      var guess = picked.map(function (i) { return p.lines[i]; });
      var right = guess.length === p.real.length && guess.every(function (g, n) { return g === p.real[n]; });
      result.hidden = false;
      result.innerHTML =
        (guess.length < p.real.length ? "<p><strong>Pick every line first</strong> (" + guess.length + " of " + p.real.length + ").</p>" :
          right ? '<p><strong class="po-ok">✓ Correct.</strong></p>' : '<p><strong class="po-bad">✗ Not quite.</strong></p>') +
        (guess.length < p.real.length ? "" :
          '<p>Real output (Dart 3.14.0):</p><pre class="po-real">' + esc(p.real.join("\n")) + "</pre><p>" + p.why + "</p>");
    }
  });
  if (puzzles.length) select(0);
  return { render: function () {} };
});
