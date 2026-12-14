/* channel-flow — stepper stage for M02: one MethodChannel call travelling
   from Dart to Kotlin and back. Three lanes: the Dart side (UI isolate), the
   bytes on the channel, and the Android side (platform thread).
   state = { at: "dart" | "wire" | "host", dart: "code", wire: "bytes",
             host: "code", note: "short caption" }
   The byte strings are real: StandardMethodCodec output captured with
   flutter test (Flutter 3.50.1). The Kotlin side is the M02 exercise
   solution (built with flutter build apk). Labelled as a walkthrough of
   real data; nothing here runs Kotlin. */
Widgets.register("channel-flow", function (el) {
  var LANES = [["dart", "Dart · UI isolate"], ["wire", "Channel · bytes"], ["host", "Kotlin · Android main thread"]];
  el.innerHTML = '<div class="cf-lanes">' + LANES.map(function (l) {
    return '<div class="cf-lane" data-lane="' + l[0] + '"><div class="cf-title">' + l[1] + '</div><pre class="cf-body"><code></code></pre></div>';
  }).join("") + '</div><p class="cf-note" aria-live="polite"></p>';
  var note = el.querySelector(".cf-note");
  return {
    render: function (s) {
      LANES.forEach(function (l) {
        var lane = el.querySelector('[data-lane="' + l[0] + '"]'), code = lane.querySelector("code");
        lane.classList.toggle("on", s.at === l[0]);
        code.textContent = s[l[0]] || "—";
        if (Core.highlight && l[0] !== "wire") Core.highlight(code, l[0] === "host" ? "kotlin" : "dart", "");
      });
      note.textContent = s.note || "";
    }
  };
});
