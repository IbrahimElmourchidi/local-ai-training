/* semver-sorter — M08 "Try it": each card is a change to a package at
   version 1.4.2. The learner sorts it into breaking (major), new feature
   (minor) or fix (patch) and gets the reason. Data from a
   <script type="application/json">: { from: "1.4.2", items: [{ t, a: "major"|"minor"|"patch", why }] }.
   The "why" texts quote real analyzer errors (Dart 3.14.0) where a change
   breaks code. */
Widgets.register("semver-sorter", function (el) {
  var esc = Core.esc;
  var data = JSON.parse(el.querySelector('script[type="application/json"]').textContent);
  var v = data.from.split(".").map(Number);
  var NEXT = { major: (v[0] + 1) + ".0.0", minor: v[0] + "." + (v[1] + 1) + ".0", patch: v[0] + "." + v[1] + "." + (v[2] + 1) };
  var LABEL = { major: "Breaking", minor: "New feature", patch: "Fix" };
  var score = 0, done = 0;
  el.innerHTML = '<p class="ss-head">Current version <code>' + esc(data.from) + '</code>. <span class="ss-score muted" aria-live="polite"></span> <button type="button" class="btn small ss-reset">↺ Start again</button></p>' +
    '<ol class="ss-list">' + data.items.map(function (it, i) {
      return '<li class="ss-item" data-i="' + i + '"><p class="ss-change">' + it.t + '</p><div class="ss-btns" role="group" aria-label="Kind of change">' +
        ["major", "minor", "patch"].map(function (k) {
          return '<button type="button" class="btn small" data-k="' + k + '">' + LABEL[k] + ' <span class="muted">→ ' + NEXT[k] + "</span></button>";
        }).join("") + '</div><div class="ss-why" hidden></div></li>';
    }).join("") + "</ol>";
  var scoreEl = el.querySelector(".ss-score");
  function upd() { scoreEl.textContent = done ? score + " of " + done + " right" : "Sort each change."; }
  el.addEventListener("click", function (e) {
    if (e.target.closest(".ss-reset")) {
      score = 0; done = 0;
      Array.prototype.forEach.call(el.querySelectorAll(".ss-item"), function (li) {
        li.classList.remove("ss-ok", "ss-no");
        li.querySelector(".ss-why").hidden = true;
        Array.prototype.forEach.call(li.querySelectorAll("[data-k]"), function (b) { b.disabled = false; b.classList.remove("ss-picked", "ss-right"); });
      });
      upd(); return;
    }
    var b = e.target.closest("[data-k]"); if (!b) return;
    var li = b.closest(".ss-item"), it = data.items[+li.getAttribute("data-i")], k = b.getAttribute("data-k");
    var ok = k === it.a;
    done++; if (ok) score++;
    li.classList.add(ok ? "ss-ok" : "ss-no");
    Array.prototype.forEach.call(li.querySelectorAll("[data-k]"), function (x) {
      x.disabled = true;
      if (x.getAttribute("data-k") === it.a) x.classList.add("ss-right");
    });
    b.classList.add("ss-picked");
    var w = li.querySelector(".ss-why");
    w.innerHTML = "<strong>" + (ok ? "Right" : "No") + ":</strong> " + LABEL[it.a].toLowerCase() + ", so <code>" + NEXT[it.a] + "</code>. " + it.why;
    w.hidden = false;
    w.setAttribute("tabindex", "-1");
    w.focus();
    upd();
  });
  upd();
  return { render: function () {} };
});
