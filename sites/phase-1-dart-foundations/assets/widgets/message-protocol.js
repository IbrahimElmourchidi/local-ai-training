/* message-protocol — M03 "Try it": drive a simulated inference worker with
   the same message names as lib/src/engine/engine_native.dart
   (_CmdInit, _CmdGenerate, _CmdCancel, _CmdDispose / _MsgReady, _MsgOk,
   _MsgToken, _MsgDone, _MsgDisposed). Simplified: no real model, fixed
   timings, cancel shown at message level only (the package also sets a
   native abort flag). As in the package, requests wait in a queue on the
   main isolate and _CmdGenerate is only sent when the previous one is done. */
Widgets.register("message-protocol", function (el) {
  var esc = Core.esc;
  var WORDS = "Isolates keep the model off the UI thread so frames stay smooth".split(" ");
  var state = "none", nextId = 1, active = null, queue = [], timer = null, logN = 0;
  el.innerHTML =
    '<div class="widget-row mp-buttons">' +
    '<button type="button" class="btn small" data-a="spawn">Spawn + init</button>' +
    '<button type="button" class="btn small" data-a="gen">Generate</button>' +
    '<button type="button" class="btn small" data-a="cancel">Cancel</button>' +
    '<button type="button" class="btn small" data-a="dispose">Dispose</button>' +
    '<button type="button" class="btn small" data-a="crash">Crash the worker</button>' +
    '<button type="button" class="btn small ghost" data-a="clear">Clear log</button></div>' +
    '<p class="mp-status" aria-live="polite"></p>' +
    '<div class="mp-head"><span>Main isolate</span><span>Worker isolate</span></div>' +
    '<ol class="mp-log" aria-label="Messages"></ol>';
  var log = el.querySelector(".mp-log"), status = el.querySelector(".mp-status");
  function add(dir, text, kind) {
    logN++;
    var li = document.createElement("li");
    li.className = "mp-" + dir + (kind ? " mp-" + kind : "");
    li.innerHTML = '<span class="mp-n">' + logN + "</span>" + (dir === "down" ? "→ " : dir === "up" ? "← " : "") + text;
    log.appendChild(li);
    log.scrollTop = log.scrollHeight;
  }
  function paint() {
    var s = { none: "No worker. Press Spawn + init.", starting: "Starting…", ready: "Worker ready, idle.", busy: "Generating request #" + (active && active.id) + (queue.length ? " · queued: " + queue.map(function (r) { return "#" + r.id; }).join(", ") : ""), dead: "Worker gone." }[state];
    status.textContent = s;
    el.querySelector('[data-a="spawn"]').disabled = !(state === "none" || state === "dead");
    ["gen", "dispose", "crash"].forEach(function (a) { el.querySelector('[data-a="' + a + '"]').disabled = !(state === "ready" || state === "busy"); });
    el.querySelector('[data-a="cancel"]').disabled = state !== "busy";
  }
  function later(ms, f) { timer = setTimeout(f, ms); }
  function startNext() {
    if (!queue.length) { active = null; state = "ready"; paint(); return; }
    active = queue.shift(); active.n = 0; state = "busy"; paint();
    add("down", "<code>_CmdGenerate(requestId: " + active.id + ", prompt, …, replyPort)</code>");
    tick();
  }
  function tick() {
    later(450, function () {
      if (!active) return;
      if (active.cancel || active.n >= WORDS.length) {
        add("up", "<code>_MsgDone(tokens: " + active.n + ")</code> for #" + active.id + (active.cancel ? " (stopped early)" : ""));
        startNext(); return;
      }
      add("up", "<code>_MsgToken('" + esc(WORDS[active.n]) + "')</code> for #" + active.id);
      active.n++; tick();
    });
  }
  el.addEventListener("click", function (e) {
    var b = e.target.closest("button[data-a]"); if (!b) return;
    var a = b.getAttribute("data-a");
    if (a === "clear") { log.innerHTML = ""; logN = 0; return; }
    if (a === "spawn") {
      state = "starting"; paint();
      add("note", "main: <code>Isolate.spawn(_workerEntry, (handshake.sendPort, factory))</code>");
      later(400, function () {
        add("up", "<code>_MsgReady(workerPort)</code> (handshake: where to send commands)");
        add("down", "<code>_CmdInit(modelPath, nCtx, …, replyPort)</code>");
        later(700, function () { add("up", "<code>_MsgOk()</code> (model loaded)"); state = "ready"; paint(); });
      });
    } else if (a === "gen") {
      var r = { id: nextId++ };
      queue.push(r);
      if (state === "busy") add("note", "main: request #" + r.id + " waits in the main isolate's queue (one generation at a time)");
      if (state === "ready") startNext(); else paint();
    } else if (a === "cancel" && active) {
      add("down", "<code>_CmdCancel(requestId: " + active.id + ")</code>");
      active.cancel = true;
    } else if (a === "dispose") {
      clearTimeout(timer);
      add("down", "<code>_CmdDispose(replyPort)</code>");
      later(300, function () {
        add("up", "<code>_MsgDisposed()</code> (native memory freed)");
        add("note", "worker closes its port; the isolate ends");
        if (active || queue.length) add("note", "unfinished requests are ended", "bad");
        active = null; queue = []; state = "dead"; paint();
      });
      state = "dead"; paint();
    } else if (a === "crash") {
      clearTimeout(timer);
      add("note", "worker crashes → <code>onExit</code> port fires", "bad");
      if (active) add("note", "request #" + active.id + " fails with <code>BitNetIsolateException</code>", "bad");
      queue.forEach(function (r) { add("note", "queued request #" + r.id + " fails with <code>BitNetNotLoadedException</code> when its turn comes", "bad"); });
      active = null; queue = []; state = "dead"; paint();
    }
  });
  paint();
  return { render: function () {} };
});
