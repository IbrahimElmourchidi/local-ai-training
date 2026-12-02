/* Two demo widgets for the design sample. Real widgets live in
   sites/<site>/assets/widgets/<name>.js and register the same way. */

/* token-stream: a stepper stage with three boxes (producer → stream → listener).
   state = { producer: "text", pipe: ["chip", …], screen: "text", active: "producer|pipe|screen" } */
Widgets.register("token-stream", function (el) {
  var esc = Core.esc;
  el.innerHTML =
    '<div class="ts-grid">' +
    '<div class="ts-box" data-part="producer"><div class="ts-label">Producer · <code>fakeTokens()</code> (async*)</div><div class="ts-val"></div></div>' +
    '<div class="ts-box" data-part="pipe"><div class="ts-label">Stream · events in flight</div><div class="ts-val"></div></div>' +
    '<div class="ts-box" data-part="screen"><div class="ts-label">Listener · <code>await for</code> in main()</div><div class="ts-val ts-screen"></div></div>' +
    "</div>";
  var css = document.getElementById("ts-css");
  if (!css) {
    css = document.createElement("style");
    css.id = "ts-css";
    css.textContent =
      ".ts-grid{display:grid;gap:.75rem;grid-template-columns:repeat(auto-fit,minmax(180px,1fr))}" +
      ".ts-box{border:1px solid var(--border);border-radius:var(--radius-sm);padding:.6rem .7rem;background:var(--surface);min-height:92px}" +
      ".ts-box.on{border-color:var(--accent);box-shadow:0 0 0 1px var(--accent) inset}" +
      ".ts-label{font-size:.75rem;color:var(--muted);margin-bottom:.4rem}" +
      ".ts-val{font:.9rem/1.5 var(--mono)}" +
      ".ts-screen{white-space:pre-wrap}";
    document.head.appendChild(css);
  }
  return {
    render: function (s) {
      ["producer", "pipe", "screen"].forEach(function (p) {
        el.querySelector('[data-part="' + p + '"]').classList.toggle("on", s.active === p);
      });
      el.querySelector('[data-part="producer"] .ts-val').textContent = s.producer || "";
      el.querySelector('[data-part="pipe"] .ts-val').innerHTML = (s.pipe || []).length
        ? s.pipe.map(function (c) { return '<span class="chip accent">' + esc(c) + "</span>"; }).join("")
        : '<span class="muted">(empty)</span>';
      el.querySelector('[data-part="screen"] .ts-val').textContent = s.screen || "▌";
    }
  };
});

/* utf8-bytes: free input → the UTF-8 bytes of the text (computed by the
   browser's TextEncoder, which produces the same bytes as Dart's utf8.encode
   for ordinary text). */
Widgets.register("utf8-bytes", function (el, config) {
  var esc = Core.esc;
  el.innerHTML =
    '<div class="widget-row"><label for="u8-in">Type any text</label>' +
    '<input id="u8-in" type="text" autocomplete="off" spellcheck="false"></div>' +
    '<div class="widget-out" aria-live="polite"></div>';
  var input = el.querySelector("input"), out = el.querySelector(".widget-out");
  input.value = config.initial || "héllo 👋";
  function run() {
    var html = "", total = 0;
    for (var ch of input.value) {
      var bytes = new TextEncoder().encode(ch);
      total += bytes.length;
      html += '<span class="chip' + (bytes.length > 1 ? " accent" : "") + '" title="' + bytes.length + ' byte(s)">' + esc(ch) + " → " +
        Array.from(bytes).map(function (b) { return b.toString(16).padStart(2, "0"); }).join(" ") + "</span>";
    }
    out.innerHTML = (html || '<span class="muted">(nothing typed)</span>') +
      '<div class="muted" style="margin-top:.5rem">' + [...input.value].length + " runes (code points) · " + total + " bytes</div>";
  }
  input.addEventListener("input", run);
  run();
});
