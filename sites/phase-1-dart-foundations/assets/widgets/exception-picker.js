/* exception-picker — M07 "Try it": a scenario is shown; the learner picks
   which of the package's exception classes it throws, then sees the answer,
   why, and what an app should do. Data comes from a <script type="application/json">
   inside the element: { classes: [names], scenarios: [{ s, answer, why, app }],
   groupLabel?, actTitle? }. Also used by M09 ("will this test pass?") with
   groupLabel/actTitle set. In M07 every answer is taken from the doc comments
   in lib/src/exceptions/bitnet_exception.dart (package 0.4.0-beta.1, unchanged since 0.3.0-beta.1); in M09
   every answer was recorded with dart test. */
Widgets.register("exception-picker", function (el) {
  var esc = Core.esc;
  var data = JSON.parse(el.querySelector('script[type="application/json"]').textContent);
  var i = 0, score = 0, answered = false;
  el.innerHTML =
    '<div class="ep-head"><span class="ep-count muted"></span><span class="ep-score muted"></span></div>' +
    '<div class="ep-scenario"></div>' +
    '<div class="ep-options" role="group" aria-label="' + esc(data.groupLabel || "Exception classes") + '"></div>' +
    '<div class="widget-out ep-out" aria-live="polite" hidden></div>' +
    '<div class="ep-nav"><button type="button" class="btn primary ep-next" hidden>Next scenario →</button></div>';
  var opts = el.querySelector(".ep-options"), out = el.querySelector(".ep-out"), next = el.querySelector(".ep-next");
  opts.innerHTML = data.classes.map(function (c) {
    return '<button type="button" class="btn small ep-opt" data-c="' + esc(c) + '">' + esc(c.replace(/^BitNet|Exception$/g, "")) + "</button>";
  }).join("");
  function show() {
    var sc = data.scenarios[i];
    answered = false;
    el.querySelector(".ep-count").textContent = "Scenario " + (i + 1) + " of " + data.scenarios.length;
    el.querySelector(".ep-score").textContent = "Score: " + score;
    el.querySelector(".ep-scenario").innerHTML = sc.s;
    Array.prototype.forEach.call(opts.children, function (b) { b.disabled = false; b.classList.remove("ep-right", "ep-wrong"); b.removeAttribute("aria-pressed"); });
    out.hidden = true; next.hidden = true;
  }
  opts.addEventListener("click", function (e) {
    var b = e.target.closest(".ep-opt"); if (!b || answered) return;
    answered = true;
    var sc = data.scenarios[i], ok = b.getAttribute("data-c") === sc.answer;
    if (ok) score++;
    Array.prototype.forEach.call(opts.children, function (x) {
      x.disabled = true;
      if (x.getAttribute("data-c") === sc.answer) x.classList.add("ep-right");
    });
    if (!ok) b.classList.add("ep-wrong");
    b.setAttribute("aria-pressed", "true");
    out.innerHTML = '<p><strong class="' + (ok ? "ep-yes" : "ep-no") + '">' + (ok ? "Right: " : "Not quite. It's ") + "</strong><code>" + esc(sc.answer) + "</code></p><p>" + sc.why + "</p>" + (sc.app ? "<p><strong>" + esc(data.actTitle || "What the app should do:") + "</strong> " + sc.app + "</p>" : "");
    out.hidden = false;
    el.querySelector(".ep-score").textContent = "Score: " + score;
    next.textContent = i < data.scenarios.length - 1 ? "Next scenario →" : "Start again ↺";
    next.hidden = false;
    next.focus();
  });
  next.addEventListener("click", function () {
    if (i < data.scenarios.length - 1) i++; else { i = 0; score = 0; }
    show();
    opts.children[0].focus();
  });
  show();
  return { render: function () {} };
});
