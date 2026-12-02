/* isolate-timeline — stepper stage for M03: two lanes (UI isolate, worker
   isolate) over 0–200 ms, with the 12 frames the screen wants (one every
   ~16 ms at 60 frames per second) marked on time or late.
   state = { ui: [{ from, to, label, kind: "work" | "msg" }],
             worker: [ … same … ], frames: "OOOOLLLL…" (O on time, L late, . not yet),
             now: ms (cursor position, optional) }
   Frames marked O also get a short "build" block on the UI lane.
   Illustrative timings, not measurements. */
Widgets.register("isolate-timeline", function (el) {
  var esc = Core.esc, SPAN = 200;
  el.innerHTML =
    '<div class="it-wrap">' +
    '<div class="it-row"><span class="it-name">Frames</span><div class="it-lane it-frames" data-l="frames"></div></div>' +
    '<div class="it-row"><span class="it-name">UI isolate</span><div class="it-lane" data-l="ui"></div></div>' +
    '<div class="it-row"><span class="it-name">Worker isolate</span><div class="it-lane" data-l="worker"></div></div>' +
    '<div class="it-row"><span class="it-name"></span><div class="it-axis"><span>0 ms</span><span>100 ms</span><span>200 ms</span></div></div>' +
    '</div><p class="it-legend muted">Each frame box is one frame the screen needs. ✓ = drawn on time, ✗ = late (jank).</p>';
  function pct(ms) { return (100 * Math.max(0, Math.min(SPAN, ms)) / SPAN) + "%"; }
  function lane(name, segs, now) {
    var box = el.querySelector('[data-l="' + name + '"]');
    box.innerHTML = (segs || []).map(function (s) {
      return '<span class="it-seg it-' + (s.kind || "work") + '" style="left:' + pct(s.from) + ";width:calc(" + pct(s.to) + " - " + pct(s.from) + ')" title="' + esc(s.label || "") + '">' + esc(s.label || "") + "</span>";
    }).join("") + (now != null ? '<span class="it-now" style="left:' + pct(now) + '"></span>' : "");
  }
  return {
    render: function (s) {
      var f0 = (s.frames || "").split(""), ui = (s.ui || []).slice();
      // Each frame drawn on time shows as a short "build" block on the UI lane.
      f0.forEach(function (c, i) { if (c === "O") ui.push({ from: i * 16.67, to: i * 16.67 + 5, kind: "fb", label: "" }); });
      lane("ui", ui, s.now);
      lane("worker", s.worker, s.now);
      var f = (s.frames || "............").split("");
      el.querySelector('[data-l="frames"]').innerHTML = f.map(function (c, i) {
        var cls = c === "O" ? "ok" : c === "L" ? "late" : "wait";
        var sym = c === "O" ? "✓" : c === "L" ? "✗" : "";
        return '<span class="it-frame it-' + cls + '" style="left:' + pct(i * 16.67) + '" aria-label="frame ' + (i + 1) + (c === "O" ? " on time" : c === "L" ? " late" : "") + '">' + sym + "</span>";
      }).join("");
    }
  };
});
