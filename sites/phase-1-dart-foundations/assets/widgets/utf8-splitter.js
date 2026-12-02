/* utf8-splitter — M05. Two uses:
   1) "Try it" (no stepper): type text, click between bytes to cut it into
      token pieces, and compare decoding each piece on its own with a
      streaming decoder that carries incomplete bytes over.
   2) Stepper stage: state = { text, cuts: [byte offsets], show: ["naive", "stream"],
      fed: number of pieces fed so far (stream view), note }
   The browser's TextDecoder is used for both: decoding each piece alone with
   replacement (like Dart's Utf8Decoder(allowMalformed: true)) and with
   {stream: true} (like Dart's chunked Utf8Decoder or the package's
   Utf8StreamDecoder). The page records that both give the same output as
   Dart 3.14.0 for its examples. */
Widgets.register("utf8-splitter", function (el, config) {
  var esc = Core.esc;
  var stage = !!config.stage;
  var cuts = (config.cuts || []).slice();
  el.innerHTML =
    (stage ? "" : '<div class="widget-row"><label for="us-in-' + (config.id || "x") + '">Text</label><input id="us-in-' + (config.id || "x") + '" type="text" autocomplete="off" spellcheck="false"></div>' +
      '<p class="us-help">Click a gap between two bytes to cut there (a token boundary). Click again to remove the cut.</p>') +
    '<div class="us-bytes" role="group" aria-label="Bytes and cuts"></div>' +
    '<div class="us-rows">' +
    '<div class="us-row" data-r="naive"><div class="us-label">Each piece decoded on its own</div><div class="us-val"></div></div>' +
    '<div class="us-row" data-r="stream"><div class="us-label">Streaming decoder (holds incomplete bytes back)</div><div class="us-val"></div></div>' +
    "</div>";
  var input = el.querySelector("input"), bytesBox = el.querySelector(".us-bytes");
  var text = config.text || config.initial || "Hi 🙂!";
  if (input) input.value = text;

  function enc(s) { return Array.from(new TextEncoder().encode(s)); }
  function pieces(bytes) {
    var ps = [], start = 0;
    cuts.slice().sort(function (a, b) { return a - b; }).forEach(function (c) { if (c > start && c < bytes.length) { ps.push(bytes.slice(start, c)); start = c; } });
    ps.push(bytes.slice(start));
    return ps;
  }
  function hex(b) { return b.toString(16).padStart(2, "0"); }
  function vis(s) { return s.replace(/�/g, "�"); }
  function render(st) {
    st = st || {};
    if (st.text != null) text = st.text;
    if (st.cuts) cuts = st.cuts.slice();
    var show = st.show || ["naive", "stream"];
    var bytes = enc(text), ps = pieces(bytes);
    // byte chips with cut gaps; colour = which piece
    var html = "", pi = 0, pos = 0;
    ps.forEach(function (p, i) {
      p.forEach(function (b, j) {
        html += '<span class="us-b us-p' + (i % 4) + '" title="piece ' + (i + 1) + '">' + hex(b) + "</span>";
        pos++;
        if (pos < bytes.length) {
          var isCut = j === p.length - 1;
          html += stage ? '<span class="us-gap' + (isCut ? " cut" : "") + '"></span>'
            : '<button type="button" class="us-gap' + (isCut ? " cut" : "") + '" data-at="' + pos + '" aria-label="' + (isCut ? "remove cut after byte " : "cut after byte ") + pos + '"></button>';
        }
      });
      pi++;
    });
    bytesBox.innerHTML = html + '<span class="us-count muted">' + bytes.length + " bytes, " + ps.length + " piece" + (ps.length > 1 ? "s" : "") + "</span>";
    // naive: each piece decoded alone
    var naive = ps.map(function (p) { return new TextDecoder("utf-8").decode(new Uint8Array(p)); });
    // streaming: one decoder, stream:true, carried state; show per-piece output
    var dec = new TextDecoder("utf-8"), fed = st.fed != null ? st.fed : ps.length, outs = [];
    for (var i = 0; i < Math.min(fed, ps.length); i++) outs.push(dec.decode(new Uint8Array(ps[i]), { stream: i < ps.length - 1 }));
    var nRow = el.querySelector('[data-r="naive"]'), sRow = el.querySelector('[data-r="stream"]');
    nRow.hidden = show.indexOf("naive") < 0; sRow.hidden = show.indexOf("stream") < 0;
    nRow.querySelector(".us-val").innerHTML = naive.map(function (t, i) {
      return '<span class="us-piece us-p' + (i % 4) + '">' + (esc(vis(t)) || '<span class="muted">(nothing)</span>') + "</span>";
    }).join("") + ' <span class="us-eq">= "' + esc(naive.join("")) + '"</span>';
    sRow.querySelector(".us-val").innerHTML = outs.map(function (t, i) {
      return '<span class="us-piece us-p' + (i % 4) + '">' + (esc(t) || '<span class="muted">(held back)</span>') + "</span>";
    }).join("") + (fed >= ps.length ? ' <span class="us-eq">= "' + esc(outs.join("")) + '"</span>' : "");
  }
  if (!stage) {
    input.addEventListener("input", function () { text = input.value; cuts = []; render(); });
    bytesBox.addEventListener("click", function (e) {
      var g = e.target.closest("[data-at]"); if (!g) return;
      var at = +g.getAttribute("data-at"), k = cuts.indexOf(at);
      if (k >= 0) cuts.splice(k, 1); else cuts.push(at);
      render();
    });
    render();
  }
  return { render: render };
});
