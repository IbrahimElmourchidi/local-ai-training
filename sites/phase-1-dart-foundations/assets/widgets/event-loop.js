/* event-loop — stepper stage for M01 (and reusable later).
   Shows a program, the call stack, the microtask queue, the event queue and
   the printed output.
   config = { code: ["line 1", "line 2", …] }
   state  = { line: 4 (1-based, 0 = none), stack: [], micro: [], events: [],
              out: [], note: "optional short label" }
   The steps themselves (in the page) were checked against a real run of the
   program with Dart 3.14.0. */
Widgets.register("event-loop", function (el, config) {
  var esc = Core.esc;
  var code = config.code || [];
  el.innerHTML =
    '<div class="el-grid">' +
    '<ol class="el-code" aria-label="Program">' + code.map(function (l) {
      return "<li><code>" + (esc(l) || " ") + "</code></li>";
    }).join("") + "</ol>" +
    '<div class="el-side">' +
    '<div class="el-box"><div class="el-label">Call stack</div><div class="el-val" data-p="stack"></div></div>' +
    '<div class="el-box"><div class="el-label">Microtask queue <span class="muted">(runs first)</span></div><div class="el-val" data-p="micro"></div></div>' +
    '<div class="el-box"><div class="el-label">Event queue <span class="muted">(timers, I/O)</span></div><div class="el-val" data-p="events"></div></div>' +
    '<div class="el-box"><div class="el-label">Output</div><div class="el-val el-out" data-p="out"></div></div>' +
    "</div></div>";
  function chips(list) {
    return list && list.length
      ? list.map(function (c) { return '<span class="chip">' + esc(c) + "</span>"; }).join("")
      : '<span class="muted">(empty)</span>';
  }
  return {
    render: function (s) {
      Array.prototype.forEach.call(el.querySelectorAll(".el-code li"), function (li, i) {
        li.classList.toggle("on", i + 1 === s.line);
      });
      el.querySelector('[data-p="stack"]').innerHTML = chips(s.stack);
      el.querySelector('[data-p="micro"]').innerHTML = chips(s.micro);
      el.querySelector('[data-p="events"]').innerHTML = chips(s.events);
      el.querySelector('[data-p="out"]').textContent = (s.out || []).join("\n") || "▌";
    }
  };
});
