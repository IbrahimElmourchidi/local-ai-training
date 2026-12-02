/* stream-marbles — stepper stage for M02: a producer, the stream drawn as a
   marble line, and the listener, plus a log of what ran.
   state = { producer: "text", sub: "not listening" | "active" | "paused" | "cancelled",
             marbles: [{ v: "one", k: "data" | "error" | "done" }], log: ["line", …],
             on: "producer" | "stream" | "listener" }
   The steps in the page follow a real run (Dart 3.14.0). */
Widgets.register("stream-marbles", function (el) {
  var esc = Core.esc;
  el.innerHTML =
    '<div class="sm-grid">' +
    '<div class="sm-box" data-part="producer"><div class="sm-label">Producer <code>fakeLlm()</code> (async*)</div><div class="sm-val" data-v="producer"></div></div>' +
    '<div class="sm-box" data-part="stream"><div class="sm-label">Stream: events so far <span class="muted">(● data · ✗ error · | done)</span></div><div class="sm-line" data-v="marbles"></div></div>' +
    '<div class="sm-box" data-part="listener"><div class="sm-label">Listener <code>await for</code> · subscription: <strong data-v="sub"></strong></div><div class="sm-val sm-log" data-v="log"></div></div>' +
    "</div>";
  function marble(m) {
    if (m.k === "done") return '<span class="sm-done" title="done">|</span>';
    if (m.k === "error") return '<span class="sm-m sm-err" title="error">✗ ' + esc(m.v) + "</span>";
    return '<span class="sm-m" title="data">● ' + esc(m.v) + "</span>";
  }
  return {
    render: function (s) {
      ["producer", "stream", "listener"].forEach(function (p) {
        el.querySelector('[data-part="' + p + '"]').classList.toggle("on", s.on === p);
      });
      el.querySelector('[data-v="producer"]').textContent = s.producer || "";
      el.querySelector('[data-v="sub"]').textContent = s.sub || "not listening";
      el.querySelector('[data-v="marbles"]').innerHTML = (s.marbles || []).length
        ? s.marbles.map(marble).join("") : '<span class="muted">(no events yet)</span>';
      el.querySelector('[data-v="log"]').textContent = (s.log || []).join("\n") || "▌";
    }
  };
});
