/* download-simulator — M06 "Try it": a resumable download with a .part file.
   A simulation: nothing is downloaded. The client side follows the decisions
   in bitnet_flutter_ai's ModelCache._download (lib/src/cache/model_cache.dart
   at b462203): Range header from the .part length, 416 -> promote the .part,
   status other than 200/206 -> exception, 206 at the wrong offset -> delete
   the .part, 200 -> start again from byte 0, stream error or early end ->
   keep the .part, rename only when every byte is there. Server answers follow
   MDN (206 + Content-Range, 416 when the range starts at/after the end, a
   server without range support answers 200 with the full body). Sizes and the
   128 KB pieces match the session's Dart demo server (1,048,576 bytes). */
Widgets.register("download-simulator", function (el) {
  var TOTAL = 1048576, PIECE = 131072, NAME = "model.gguf";
  var MODES = {
    range: "supports Range (answers 206)",
    ignore: "ignores Range (always 200)",
    wrong: "buggy: 206 from the wrong offset",
    error: "down (503 Service Unavailable)"
  };
  el.innerHTML =
    '<p class="dl-sim-note">Simulation of the logic in <code>ModelCache._download</code>; nothing is really downloaded.</p>' +
    '<label class="dl-mode"><span class="sm2-label">The server</span><select data-mode>' +
    Object.keys(MODES).map(function (k) { return '<option value="' + k + '">' + MODES[k] + "</option>"; }).join("") +
    "</select></label>" +
    '<div class="dl-btns">' +
    '<button type="button" class="btn primary" data-a="start">Download / retry</button>' +
    '<button type="button" class="btn" data-a="drop" disabled>Drop the connection</button>' +
    '<button type="button" class="btn" data-a="kill" disabled>Kill the app</button>' +
    '<button type="button" class="btn ghost" data-a="reset">Delete files</button></div>' +
    '<div class="dl-disk" aria-live="polite"><div class="dl-bar" role="progressbar" aria-label="Bytes in the file on disk" aria-valuemin="0" aria-valuemax="' + TOTAL + '"><span></span></div><p class="dl-files"></p></div>' +
    '<label class="dl-slow"><input type="checkbox" data-slow> Pause between the last byte and the rename (time to kill the app there)</label>' +
    '<ol class="dl-log" aria-live="polite"></ol>';
  var q = function (s) { return el.querySelector(s); };
  var st = { part: null, model: false, running: false, start: 0, timer: null };
  var fmt = function (n) { return n.toLocaleString("en-US"); };

  function log(cls, html) {
    var li = document.createElement("li");
    li.className = "dl-" + cls;
    li.innerHTML = html;
    q(".dl-log").appendChild(li);
    var ol = q(".dl-log"); ol.scrollTop = ol.scrollHeight;
  }
  function draw() {
    var have = st.model ? TOTAL : (st.part || 0);
    var bar = q(".dl-bar");
    bar.firstChild.style.width = (100 * have / TOTAL) + "%";
    bar.setAttribute("aria-valuenow", have);
    bar.classList.toggle("done", st.model);
    q(".dl-files").innerHTML = st.model
      ? "On disk: <code>" + NAME + "</code>, " + fmt(TOTAL) + " bytes (complete: only finished files get this name)"
      : st.part !== null
        ? "On disk: <code>" + NAME + ".part</code>, " + fmt(st.part) + " of " + fmt(TOTAL) + " bytes"
        : "On disk: nothing yet";
    q('[data-a="start"]').disabled = st.running;
    q('[data-a="drop"]').disabled = !st.running;
    q('[data-a="kill"]').disabled = !st.running;
    q("[data-mode]").disabled = st.running;
  }
  function stop() { clearInterval(st.timer); st.running = false; }
  function fail(msg) {
    log("err", "<code>BitNetDownloadException</code>: " + msg);
    draw();
  }

  function start() {
    q(".dl-log").innerHTML = "";
    if (st.model) { log("ok", "<code>" + NAME + "</code> already exists: no request (the SHA-256 check comes next, module 07)."); return; }
    var mode = q("[data-mode]").value, have = st.part || 0;
    log("req", "→ <code>GET /" + NAME + "</code>" + (have > 0 ? "  <code>Range: bytes=" + have + "-</code>" : "  (no .part, so no Range header)"));
    if (mode === "error") {
      log("res", "← <code>503</code>");
      return fail("Unexpected HTTP status: 503. The .part (if any) is kept for the next try.");
    }
    if (have > 0 && have >= TOTAL && mode !== "ignore") {
      log("res", "← <code>416 Range Not Satisfiable</code>  <code>Content-Range: bytes */" + TOTAL + "</code>");
      log("ok", "416 on a resume: the .part already holds every byte. Rename <code>.part</code> → <code>" + NAME + "</code>.");
      st.part = null; st.model = true; draw(); return;
    }
    if (have > 0 && mode === "wrong") {
      log("res", "← <code>206</code>  <code>Content-Range: bytes 0-" + (TOTAL - 1) + "/" + TOTAL + "</code>");
      st.part = null;
      return fail("Server resumed at the wrong offset (bytes 0-" + (TOTAL - 1) + "/" + TOTAL + "); restarting. The .part is deleted so the bytes can't be spliced wrongly.");
    }
    if (have > 0 && mode === "range") {
      log("res", "← <code>206 Partial Content</code>  <code>Content-Range: bytes " + have + "-" + (TOTAL - 1) + "/" + TOTAL + "</code>");
      log("info", "Append to the .part (<code>FileMode.append</code>).");
      st.start = have;
    } else {
      log("res", "← <code>200 OK</code>  <code>Content-Length: " + TOTAL + "</code>");
      log("info", have > 0 ? "200 means the server ignored Range: overwrite the .part from byte 0 (<code>FileMode.write</code>)." : "Write a new .part (<code>FileMode.write</code>).");
      st.part = 0; st.start = 0;
    }
    st.running = true; draw();
    st.timer = setInterval(function tick() {
      if (st.part >= TOTAL) { // the pause before the rename has passed
        stop();
        log("ok", "Rename <code>" + NAME + ".part</code> → <code>" + NAME + "</code>.");
        st.part = null; st.model = true;
        draw(); return;
      }
      st.part = Math.min(TOTAL, st.part + PIECE);
      if (st.part >= TOTAL) {
        log("info", "Stream ended with " + fmt(TOTAL) + " of " + fmt(TOTAL) + " bytes.");
        if (!q("[data-slow]").checked) {
          stop();
          log("ok", "Rename <code>" + NAME + ".part</code> → <code>" + NAME + "</code>.");
          st.part = null; st.model = true;
        } else {
          clearInterval(st.timer);
          st.timer = setInterval(tick, 4000);
          log("info", "Closing the file… (4 s before the rename)");
        }
      }
      draw();
    }, 450);
  }

  el.addEventListener("click", function (e) {
    var b = e.target.closest("button[data-a]");
    if (!b) return;
    var a = b.getAttribute("data-a");
    if (a === "start") start();
    else if (a === "drop" && st.running) {
      stop();
      log("err", "The body stream reports <code>ClientException: Connection closed while receiving data</code>.");
      fail("Stream error during model download (will resume). The .part keeps " + fmt(st.part) + " bytes.");
    } else if (a === "kill" && st.running) {
      stop();
      log("err", "App killed. Nothing runs, nothing is cleaned up; the .part keeps " + fmt(st.part) + " bytes. Press “Download / retry” to start the app again.");
      draw();
    } else if (a === "reset") {
      stop(); st.part = null; st.model = false; q(".dl-log").innerHTML = ""; draw();
    }
  });
  draw();
});
