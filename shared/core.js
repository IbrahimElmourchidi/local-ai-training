/* ==========================================================================
   core.js — shared behaviour for all phase sites. No framework, no build.
   Source of truth: shared/core.js (copied by tools/sync-shared.sh).
   Spec: docs/SITE_SPEC.md §3–§5 and feedback/README.md (notes format).

   Load order on every page (end of <body>):
     <script src="ROOT/assets/site-data.js"></script>   -> window.SITE
     <script src="ROOT/assets/core/core.js"></script>
     <script src="ROOT/assets/widgets/xyz.js"></script>  (optional)
   Everything is set up on DOMContentLoaded, so widget files loaded after
   core.js are registered before the page is enhanced.

   Page attributes on <body>:
     data-root="../"          path from this page to the site root
     data-page="learn"        top-nav item to mark (home|learn|playground|
                              cheatsheet|glossary|capstone|resources)
     data-module="02-streams" set on module pages only
     data-appendix="sdk-versions" set on appendix entry pages only
                              (with data-page="appendix")

   Sections
     1. Helpers and storage      8. Code blocks
     2. Theme                    9. Tabs
     3. Top bar + sidebar       10. Stepper + widgets
     4. Breadcrumb, module head 11. Quiz
     5. Table of contents       12. Glossary tooltips
     6. Progress, prev/next     13. Search palette
     7. Home / index helpers    14. Notes panel
   ========================================================================== */
(function () {
  "use strict";

  /* 1. Helpers and storage ------------------------------------------------ */
  var SITE = window.SITE || { phase: 0, slug: "site", title: "Site", modules: [], glossary: [], search: [] };
  SITE.modules = SITE.modules || [];
  SITE.glossary = SITE.glossary || [];
  SITE.search = SITE.search || [];
  SITE.appendix = SITE.appendix || [];

  var body = document.body;
  var ROOT = body.getAttribute("data-root") || "./";
  var MODULE = body.getAttribute("data-module") || "";
  var PAGE = body.getAttribute("data-page") || "";
  var APPENDIX = body.getAttribute("data-appendix") || "";
  document.documentElement.classList.add("js");

  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function el(tag, attrs, html) {
    var e = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      if (k === "class") e.className = attrs[k];
      else if (k === "text") e.textContent = attrs[k];
      else e.setAttribute(k, attrs[k]);
    });
    if (html != null) e.innerHTML = html;
    return e;
  }
  function pad2(n) { return (n < 10 ? "0" : "") + n; }
  function today() {
    var d = new Date();
    return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate());
  }
  function moduleBySlug(slug) {
    for (var i = 0; i < SITE.modules.length; i++) if (SITE.modules[i].slug === slug) return i;
    return -1;
  }
  function moduleUrl(m) { return ROOT + "learn/" + m.slug + ".html"; }
  /* Appendix entries: optional side topics, one page each (SITE.appendix). */
  function appendixUrl(a) { return ROOT + "appendix/" + a.slug + ".html"; }
  function appendixBySlug(slug) {
    for (var i = 0; i < SITE.appendix.length; i++) if (SITE.appendix[i].slug === slug) return i;
    return -1;
  }
  /* Unbuilt modules (soon: true in SITE.modules) and unbuilt pages (keys in
     SITE.soon) render as <a> without href: not a link, shown as "coming soon". */
  var SOON_ATTR = ' aria-disabled="true" title="Coming soon"';
  var SOON_TAG = '<span class="soon-tag">soon</span>';
  function modHref(m) { return m.soon ? SOON_ATTR : ' href="' + moduleUrl(m) + '"'; }
  function pageSoon(key) { return (SITE.soon || []).indexOf(key) >= 0; }
  function pageHref(key, path) { return pageSoon(key) ? SOON_ATTR : ' href="' + ROOT + path + '"'; }
  function levelLabel(l) { return l ? l.charAt(0).toUpperCase() + l.slice(1) : ""; }

  // localStorage can throw (privacy modes); fall back to memory.
  var memStore = {};
  var store = {
    get: function (key, fallback) {
      try {
        var v = window.localStorage.getItem(key);
        return v == null ? fallback : JSON.parse(v);
      } catch (e) { return key in memStore ? memStore[key] : fallback; }
    },
    set: function (key, value) {
      try { window.localStorage.setItem(key, JSON.stringify(value)); }
      catch (e) { memStore[key] = value; }
    }
  };
  var KEY_PROGRESS = "ltai:" + SITE.slug + ":progress";
  var KEY_NOTES = "ltai:" + SITE.slug + ":notes";
  var KEY_THEME = "ltai:theme";
  // The offline reader app (reader_app/) adds a JavaScript channel named
  // LtaiApp; in a normal browser it doesn't exist.
  var NATIVE = window.LtaiApp && typeof window.LtaiApp.postMessage === "function" ? window.LtaiApp : null;

  function copyText(text) {
    if (NATIVE) { // the reader app copies with the system clipboard
      NATIVE.postMessage(JSON.stringify({ type: "copy", text: text }));
      return Promise.resolve();
    }
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).catch(function () { return legacyCopy(text); });
    }
    return legacyCopy(text);
  }
  function legacyCopy(text) {
    return new Promise(function (resolve, reject) {
      var ta = el("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
      ta.remove();
      ok ? resolve() : reject(new Error("copy failed"));
    });
  }

  var toastEl, toastTimer;
  function toast(msg) {
    if (!toastEl) {
      toastEl = el("div", { class: "toast", role: "status", "aria-live": "polite", hidden: "" });
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.hidden = true; }, 2600);
  }

  /* 2. Theme ---------------------------------------------------------------
     The <head> of every page runs a one-line script that applies the saved
     theme before first paint (no flash). This adds the toggle. */
  function currentTheme() { return document.documentElement.getAttribute("data-theme") || "dark"; }
  function applyTheme(t) {
    document.documentElement.setAttribute("data-theme", t);
    $$("[data-theme-toggle]").forEach(function (b) {
      b.setAttribute("aria-label", t === "dark" ? "Switch to light theme" : "Switch to dark theme");
      b.textContent = t === "dark" ? "☀" : "☾";
    });
  }
  function initTheme() {
    if (!document.documentElement.getAttribute("data-theme")) {
      var saved = store.get(KEY_THEME, null);
      var prefersLight = window.matchMedia && matchMedia("(prefers-color-scheme: light)").matches;
      document.documentElement.setAttribute("data-theme", saved || (prefersLight ? "light" : "dark"));
    }
    applyTheme(currentTheme());
    document.addEventListener("click", function (e) {
      if (!e.target.closest("[data-theme-toggle]")) return;
      var t = currentTheme() === "dark" ? "light" : "dark";
      store.set(KEY_THEME, t);
      applyTheme(t);
    });
  }

  /* 3. Top bar + sidebar -------------------------------------------------- */
  var NAV = [
    ["learn", "Learn", "learn/index.html"],
    ["playground", "Playground", "playground.html"],
    ["cheatsheet", "Cheat sheet", "cheatsheet.html"],
    ["glossary", "Glossary", "glossary.html"],
    ["capstone", "Capstone", "capstone.html"]
  ];
  var isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);

  function initTopbar() {
    var bar = $("[data-topbar]");
    if (!bar) return;
    bar.classList.add("topbar");
    var hasSidebar = !!$("[data-sidebar]");
    var nav = NAV.map(function (n) {
      var cur = PAGE === n[0] ? ' aria-current="page"' : "";
      return "<a" + pageHref(n[0], n[2]) + cur + ">" + n[1] + (pageSoon(n[0]) ? SOON_TAG : "") + "</a>";
    }).join("");
    bar.innerHTML =
      (hasSidebar ? '<button class="btn ghost icon menu-btn" type="button" aria-label="Open menu" aria-expanded="false" data-menu-open>☰</button>' : "") +
      '<a class="brand" href="' + ROOT + 'index.html"><span class="brand-mark" aria-hidden="true">P' + esc(SITE.phase) +
      '</span><span class="brand-name">' + esc(SITE.title) + "</span></a>" +
      '<nav class="topnav" aria-label="Site">' + nav + "</nav>" +
      '<span class="spacer"></span>' +
      '<div class="topbar-actions">' +
      '<button class="btn" type="button" data-search-open aria-label="Search (' + (isMac ? "Command" : "Control") + ' K)">⌕<span class="label-wide"> Search</span><kbd class="label-wide">' + (isMac ? "⌘" : "Ctrl") + " K</kbd></button>" +
      '<button class="btn" type="button" data-notes-open aria-label="Notes">✎<span class="label-wide"> Notes</span><span class="count" data-notes-count hidden></span></button>' +
      '<button class="btn ghost icon" type="button" data-theme-toggle></button>' +
      '<a class="btn ghost label-wide" href="' + esc(SITE.hubUrl || ROOT + "../index.html") + '">All phases</a>' +
      "</div>";
  }

  function paintSidebar() {
    var side = $("[data-sidebar]");
    if (!side) return;
    var done = progress().done;
    var items = SITE.modules.map(function (m) {
      var cur = m.slug === MODULE ? ' aria-current="page"' : "";
      var mark = done[m.slug] ? '<span class="done-mark" aria-label="completed">✓</span>' : "";
      return "<li><a" + modHref(m) + cur + '><span class="num">' + pad2(m.n) +
        '</span><span class="t">' + esc(m.title) + '<span class="sr-only">, ' + levelLabel(m.level) + "</span></span>" + mark + (m.soon ? SOON_TAG : "") + "</a></li>";
    }).join("");
    var mobileNav = NAV.map(function (n) {
      return "<li><a" + pageHref(n[0], n[2]) + ">" + n[1] + (pageSoon(n[0]) ? SOON_TAG : "") + "</a></li>";
    }).join("");
    side.innerHTML =
      '<div class="drawer-close"><button class="btn ghost icon" type="button" aria-label="Close menu" data-menu-close>✕</button></div>' +
      '<div class="mobile-only"><h2>Site</h2><ul><li><a href="' + ROOT + 'index.html">Home</a></li>' + mobileNav +
      '<li><a href="' + esc(SITE.hubUrl || ROOT + "../index.html") + '">All phases</a></li></ul></div>' +
      "<h2>Modules</h2><ul>" + items + "</ul>" +
      (SITE.appendix.length ? '<h2><a class="sidebar-h" href="' + ROOT + 'appendix/index.html"' +
        (PAGE === "appendix" && !APPENDIX ? ' aria-current="page"' : "") + ">Appendix</a></h2><ul>" +
        SITE.appendix.map(function (a) {
          var cur = a.slug === APPENDIX ? ' aria-current="page"' : "";
          return '<li><a href="' + appendixUrl(a) + '"' + cur + '><span class="num">' + esc(a.id) +
            '</span><span class="t">' + esc(a.title) + "</span></a></li>";
        }).join("") + "</ul>" : "");

  }

  function initSidebar() {
    var side = $("[data-sidebar]");
    if (!side) return;
    var layout = side.closest(".layout");
    if (layout) layout.classList.add("has-sidebar");
    side.classList.add("sidebar");
    side.id = side.id || "sidebar";
    side.setAttribute("aria-label", "Modules");
    paintSidebar();
    var scrim = el("div", { class: "scrim", hidden: "" });
    document.body.appendChild(scrim);
    var opener = null;
    function open() {
      opener = document.activeElement;
      side.classList.add("open");
      scrim.hidden = false;
      $$("[data-menu-open]").forEach(function (b) { b.setAttribute("aria-expanded", "true"); });
      var first = $("a, button", side);
      if (first) first.focus();
    }
    function close() {
      if (!side.classList.contains("open")) return;
      side.classList.remove("open");
      scrim.hidden = true;
      $$("[data-menu-open]").forEach(function (b) { b.setAttribute("aria-expanded", "false"); });
      if (opener) opener.focus();
    }
    document.addEventListener("click", function (e) {
      if (e.target.closest("[data-menu-open]")) open();
      else if (e.target.closest("[data-menu-close]") || e.target === scrim) close();
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
    var cur = $('[aria-current="page"]', side);
    if (cur && cur.scrollIntoView && window.innerWidth >= 1024) cur.scrollIntoView({ block: "center" });
  }

  /* 4. Breadcrumb + module header ----------------------------------------- */
  function initBreadcrumb() {
    var bc = $("[data-breadcrumb]");
    if (!bc) return;
    bc.classList.add("breadcrumb");
    bc.setAttribute("aria-label", "Breadcrumb");
    var parts = ['<a href="' + ROOT + 'index.html">Home</a>'];
    var i = moduleBySlug(MODULE);
    var ai = appendixBySlug(APPENDIX);
    if (i >= 0) {
      parts.push('<a href="' + ROOT + 'learn/index.html">Learn</a>');
      parts.push('<span aria-current="page">' + esc(SITE.modules[i].title) + "</span>");
    } else if (ai >= 0) {
      parts.push('<a href="' + ROOT + 'appendix/index.html">Appendix</a>');
      parts.push('<span aria-current="page">' + esc(SITE.appendix[ai].id + " · " + SITE.appendix[ai].title) + "</span>");
    } else {
      var h1 = $("main h1");
      if (h1) parts.push('<span aria-current="page">' + esc(h1.textContent.trim()) + "</span>");
    }
    bc.innerHTML = "<ol>" + parts.map(function (p) { return "<li>" + p + "</li>"; }).join("") + "</ol>";
  }

  function initModuleHead() {
    var i = moduleBySlug(MODULE);
    if (i < 0) return;
    var m = SITE.modules[i];
    var head = $(".module-head");
    if (head && !$(".module-badge", head)) {
      head.insertBefore(el("span", { class: "module-badge", "aria-hidden": "true" }, "M" + pad2(m.n)), head.firstChild);
    }
    $$("[data-module-meta]").forEach(function (meta) {
      meta.classList.add("meta");
      var pre = meta.innerHTML; // authored extras such as prerequisites stay
      meta.innerHTML = '<span class="level level-' + esc(m.level) + '">' + levelLabel(m.level) + "</span>" +
        "<span>⏱ " + esc(m.minutes) + " min</span>" + pre;
    });
  }

  function initHeadingAnchors() {
    $$("main h2[id], main h3[id]").forEach(function (h) {
      if (h.closest(".notes-panel, .palette")) return;
      var a = el("a", { class: "h-anchor", href: "#" + h.id, "aria-label": "Link to this section" }, "#");
      h.appendChild(a);
    });
    $$("main h2:not([id]), main h3:not([id])").forEach(function (h) {
      if (!h.closest("[data-quiz]")) console.warn("[core] heading without id (notes can't point at it):", h.textContent.trim());
    });
  }

  /* 5. Table of contents (right rail) ------------------------------------- */
  function initToc() {
    var toc = $("[data-toc]");
    if (!toc) return;
    var hs = $$("main h2[id]").filter(function (h) { return !h.closest("[data-quiz]"); });
    if (hs.length < 2) { toc.remove(); return; }
    var layout = toc.closest(".layout");
    if (layout) layout.classList.add("has-toc");
    toc.classList.add("toc");
    toc.setAttribute("aria-label", "On this page");
    toc.innerHTML = "<h2>On this page</h2><ol>" + hs.map(function (h) {
      return '<li><a href="#' + h.id + '">' + esc(headingText(h)) + "</a></li>";
    }).join("") + "</ol>";
    if (!("IntersectionObserver" in window)) return;
    var links = {};
    $$("a", toc).forEach(function (a) { links[a.getAttribute("href").slice(1)] = a; });
    var visible = {};
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { visible[en.target.id] = en.isIntersecting; });
      var active = null;
      for (var i = 0; i < hs.length; i++) {
        if (visible[hs[i].id]) { active = hs[i].id; break; }
      }
      if (!active) return;
      $$("a.active", toc).forEach(function (a) { a.classList.remove("active"); });
      links[active].classList.add("active");
    }, { rootMargin: "-56px 0px -55% 0px" });
    hs.forEach(function (h) { io.observe(h); });
  }
  function headingText(h) {
    var c = h.cloneNode(true);
    $$(".h-anchor, .card-icon, .sim-badge", c).forEach(function (x) { x.remove(); });
    return c.textContent.trim();
  }

  /* 6. Progress, complete button, prev/next ------------------------------- */
  function progress() {
    var p = store.get(KEY_PROGRESS, null) || {};
    p.done = p.done || {};
    p.quiz = p.quiz || {};
    return p;
  }
  function saveProgress(p) { store.set(KEY_PROGRESS, p); }

  function initComplete() {
    $$("[data-complete]").forEach(function (box) {
      if (!MODULE) return;
      box.classList.add("complete-box");
      box.innerHTML = '<p>Finished the page and the quiz? Mark it so the sidebar shows your progress.</p><button class="btn primary" type="button"></button>';
      var btn = $("button", box);
      function paint() {
        var d = progress().done[MODULE];
        btn.textContent = d ? "✓ Completed — undo" : "Mark module complete";
        btn.classList.toggle("primary", !d);
        btn.classList.toggle("is-done", !!d);
        btn.setAttribute("aria-pressed", d ? "true" : "false");
      }
      btn.addEventListener("click", function () {
        var p = progress();
        if (p.done[MODULE]) delete p.done[MODULE]; else p.done[MODULE] = today();
        saveProgress(p);
        paint();
        paintSidebar();
        toast(p.done[MODULE] ? "Module marked complete" : "Marked as not complete");
      });
      paint();
    });
  }

  function initPrevNext() {
    var nav = $("[data-prevnext]");
    if (!nav) return;
    var i = moduleBySlug(MODULE);
    if (i < 0) return;
    nav.classList.add("prevnext");
    nav.setAttribute("aria-label", "Previous and next module");
    var prev = SITE.modules[i - 1], next = SITE.modules[i + 1];
    var html = "";
    if (prev) html += '<a class="prev"' + modHref(prev) + '><span class="dir">← Previous</span>' + esc(prev.title) + "</a>";
    if (next) html += '<a class="next"' + modHref(next) + '><span class="dir">Next →' + (next.soon ? " (coming soon)" : "") + "</span>" + esc(next.title) + "</a>";
    else html += '<a class="next"' + pageHref("capstone", "capstone.html") + '><span class="dir">Finish →' + (pageSoon("capstone") ? " (coming soon)" : "") + "</span>Capstone project</a>";
    nav.innerHTML = html;
    var report = el("p", { class: "report-row" },
      '<button class="btn small" type="button" data-report>Report a problem with this page</button>');
    nav.insertAdjacentElement("afterend", report);
  }

  /* 7. Home / index helpers ---------------------------------------------- */
  function moduleCard(m, done) {
    return '<li><a class="module-card"' + modHref(m) + ">" +
      '<span class="top"><span class="n">M' + pad2(m.n) + '</span><span class="level level-' + esc(m.level) + '">' + levelLabel(m.level) +
      "</span><span>" + esc(m.minutes) + " min</span>" + (m.soon ? SOON_TAG : "") + (done ? '<span class="done-mark" aria-label="completed">✓</span>' : "") + "</span>" +
      "<strong>" + esc(m.title) + '</strong><span class="sub">' + esc(m.subtitle || "") + "</span></a></li>";
  }
  function initModuleLists() {
    var done = progress().done;
    $$("[data-module-list]").forEach(function (box) {
      var limit = parseInt(box.getAttribute("data-limit") || "0", 10);
      var group = box.hasAttribute("data-group");
      var mods = limit ? SITE.modules.slice(0, limit) : SITE.modules;
      if (!group) {
        box.innerHTML = '<ul class="module-cards">' + mods.map(function (m) { return moduleCard(m, done[m.slug]); }).join("") + "</ul>";
        return;
      }
      box.innerHTML = ["beginner", "intermediate", "advanced"].map(function (lv) {
        var ms = mods.filter(function (m) { return m.level === lv; });
        if (!ms.length) return "";
        return '<h2 id="level-' + lv + '">' + levelLabel(lv) + '</h2><ul class="module-cards">' +
          ms.map(function (m) { return moduleCard(m, done[m.slug]); }).join("") + "</ul>";
      }).join("");
    });
    $$("[data-progress-summary]").forEach(function (box) {
      var n = SITE.modules.filter(function (m) { return done[m.slug]; }).length;
      var t = SITE.modules.length || 1;
      box.classList.add("progress-summary");
      box.innerHTML = '<span>' + n + " of " + SITE.modules.length + ' modules complete</span><span class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="' +
        SITE.modules.length + '" aria-valuenow="' + n + '" aria-label="Modules complete"><span style="width:' + Math.round(100 * n / t) + '%"></span></span>';
    });
  }

  /* Appendix index: <div data-appendix-list></div> lists every entry. */
  function initAppendixList() {
    $$("[data-appendix-list]").forEach(function (box) {
      box.innerHTML = '<ul class="module-cards">' + SITE.appendix.map(function (a) {
        return '<li><a class="module-card" href="' + appendixUrl(a) + '"><span class="top"><span class="n">' + esc(a.id) +
          "</span><span>" + esc(a.minutes) + " min</span></span><strong>" + esc(a.title) +
          '</strong><span class="sub">' + esc(a.summary || "") + "</span></a></li>";
      }).join("") + "</ul>";
    });
  }

  function initFooter() {
    $$("[data-footer]").forEach(function (f) {
      f.classList.add("site-footer");
      var reviewed = f.getAttribute("data-reviewed");
      f.innerHTML =
        "<p>Phase " + esc(SITE.phase) + " — " + esc(SITE.title) + "</p>" +
        (SITE.packageVersion ? "<p>Reference package: <code>bitnet_flutter_ai " + esc(SITE.packageVersion) + "</code> @ <code>" + esc(SITE.packageCommit || "?") + "</code></p>" : "") +
        (reviewed ? "<p>Last reviewed " + esc(reviewed) + "</p>" : "") + f.innerHTML;
    });
  }

  /* 8. Code blocks: highlight, line marks, file header, copy -------------- */
  var KW = {
    dart: "abstract as assert async await base break case catch class const continue covariant default deferred do dynamic else enum export extends extension external factory false final finally for Function get hide if implements import in interface is late library mixin new null on operator part required rethrow return sealed set show static super switch sync this throw true try typedef var void when while with yield",
    c: "auto break case char const continue default do double else enum extern float for goto if inline int long register restrict return short signed sizeof static struct switch typedef union unsigned void volatile while bool true false NULL nullptr uint8_t int8_t uint16_t int16_t uint32_t int32_t uint64_t int64_t size_t class namespace template typename public private protected virtual override new delete using std const_cast static_cast reinterpret_cast noexcept constexpr",
    js: "async await break case catch class const continue default delete do else export extends false finally for function if import in instanceof let new null of return static super switch this throw true try typeof undefined var void while yield",
    bash: "if then else elif fi for while do done case esac in function return export local set echo cd exit source",
    yaml: "true false null",
    cmake: "cmake_minimum_required project add_library add_executable target_link_libraries target_include_directories target_compile_definitions target_compile_options set if else endif option find_package add_subdirectory include message PUBLIC PRIVATE INTERFACE SHARED STATIC ON OFF"
  };
  KW.cpp = KW.c; KW.h = KW.c; KW.objc = KW.c; KW.kotlin = KW.js; KW.swift = KW.js; KW.sh = KW.bash; KW.shell = KW.bash;
  var KWSET = {};
  Object.keys(KW).forEach(function (k) {
    KWSET[k] = {};
    KW[k].split(" ").forEach(function (w) { KWSET[k][w] = 1; });
  });

  function tokenize(src, lang) {
    var hashComments = /^(bash|sh|shell|yaml|cmake|python|toml)$/.test(lang);
    var re = hashComments
      ? /(#[^\n]*)|("(?:[^"\\]|\\.)*"|'[^']*')|(\b\d+(?:\.\d+)?\b)|([A-Za-z_][\w-]*)|(\$\{?\w+\}?)/g
      : /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|("""[\s\S]*?"""|'''[\s\S]*?'''|"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|`(?:[^`\\]|\\.)*`)|(\b0x[\da-fA-F]+\b|\b\d+(?:\.\d+)?\b)|(@?[A-Za-z_$][\w$]*)/g;
    var kws = KWSET[lang] || {};
    var out = [], last = 0, m;
    while ((m = re.exec(src))) {
      if (m.index > last) out.push(["", src.slice(last, m.index)]);
      var t = m[0], cls = "";
      if (m[1]) cls = "com";
      else if (m[2]) cls = "str";
      else if (m[3]) cls = "num";
      else if (m[5]) cls = "type";
      else if (m[4]) {
        if (t.charAt(0) === "@") cls = "ann";
        else if (kws[t]) cls = "kw";
        else if (!hashComments && /^[A-Z]/.test(t)) cls = "type";
        else if (!hashComments && src.charAt(re.lastIndex) === "(") cls = "fn";
      }
      out.push([cls, t]);
      last = re.lastIndex;
    }
    if (last < src.length) out.push(["", src.slice(last)]);
    return out;
  }
  function parseRanges(spec) {
    var set = {};
    (spec || "").split(",").forEach(function (part) {
      var r = part.trim().split("-");
      var a = parseInt(r[0], 10), b = parseInt(r[1] || r[0], 10);
      if (!isNaN(a)) for (var i = a; i <= b; i++) set[i] = 1;
    });
    return set;
  }
  function renderCode(code, lang, hl) {
    var src = code.textContent.replace(/\n$/, "");
    var toks = lang && lang !== "text" && lang !== "plain" ? tokenize(src, lang) : [["", src]];
    var lines = [[]];
    toks.forEach(function (t) {
      t[1].split("\n").forEach(function (piece, i) {
        if (i > 0) lines.push([]);
        if (piece) lines[lines.length - 1].push(t[0] ? '<span class="tok-' + t[0] + '">' + esc(piece) + "</span>" : esc(piece));
      });
    });
    var marks = parseRanges(hl);
    code.innerHTML = lines.map(function (l, i) {
      return '<span class="line' + (marks[i + 1] ? " hl" : "") + '">' + l.join("") + "</span>";
    }).join("\n");
    return src;
  }

  function initCode() {
    $$("pre[data-lang], pre[data-file]").forEach(function (pre) {
      if (pre.closest(".code")) return;
      var code = $("code", pre) || pre;
      var lang = (pre.getAttribute("data-lang") || "").toLowerCase();
      var file = pre.getAttribute("data-file");
      var src = renderCode(code, lang, pre.getAttribute("data-hl"));
      var fig = el("div", { class: "code" });
      var head = el("div", { class: "code-head" });
      if (file) head.appendChild(el("span", { class: "code-file", text: file }));
      if (lang) head.appendChild(el("span", { class: "code-lang", text: lang }));
      var btn = el("button", { class: "btn small code-copy", type: "button", "aria-label": "Copy code" + (file ? " from " + file : "") }, "Copy");
      if (!lang) btn.style.marginLeft = "auto";
      btn.addEventListener("click", function () {
        copyText(src).then(function () {
          btn.textContent = "Copied ✓";
          setTimeout(function () { btn.textContent = "Copy"; }, 1500);
        }, function () { toast("Couldn't copy. Select the code and press " + (isMac ? "⌘" : "Ctrl") + "+C."); });
      });
      head.appendChild(btn);
      pre.parentNode.insertBefore(fig, pre);
      fig.appendChild(head);
      fig.appendChild(pre);
      if (pre.scrollWidth > pre.clientWidth) pre.setAttribute("tabindex", "0"); // scrollable regions must be focusable
    });
  }

  /* 9. Tabs (Compare / Details) ------------------------------------------ */
  var tabSeq = 0;
  function initTabs() {
    $$("[data-tabs]").forEach(function (box) {
      var panels = $$(":scope > [data-tab]", box);
      if (!panels.length) return;
      var list = el("div", { class: "tablist", role: "tablist" });
      if (box.getAttribute("data-label")) list.setAttribute("aria-label", box.getAttribute("data-label"));
      var tabs = panels.map(function (p, i) {
        var id = "tab-" + (++tabSeq);
        p.id = p.id || id + "-panel";
        p.setAttribute("role", "tabpanel");
        p.setAttribute("aria-labelledby", id);
        p.setAttribute("tabindex", "0");
        var t = el("button", { role: "tab", type: "button", id: id, "aria-controls": p.id, text: p.getAttribute("data-tab") });
        t.addEventListener("click", function () { select(i, false); });
        t.addEventListener("keydown", function (e) {
          var k = e.key, n = tabs.length, j = null;
          if (k === "ArrowRight") j = (i + 1) % n;
          else if (k === "ArrowLeft") j = (i - 1 + n) % n;
          else if (k === "Home") j = 0;
          else if (k === "End") j = n - 1;
          if (j != null) { e.preventDefault(); select(j, true); }
        });
        list.appendChild(t);
        return t;
      });
      function select(i, focus) {
        tabs.forEach(function (t, j) {
          var on = i === j;
          t.setAttribute("aria-selected", on ? "true" : "false");
          t.setAttribute("tabindex", on ? "0" : "-1");
          panels[j].hidden = !on;
        });
        if (focus) tabs[i].focus();
      }
      box.insertBefore(list, box.firstChild);
      box.classList.add("is-ready");
      select(0, false);
    });
  }

  /* 10. Widgets + stepper -------------------------------------------------
     A widget file calls:
       Widgets.register("name", function mount(el, config) {
         // build UI inside el …
         return { render: function (state) { … } };   // render is optional
       });
     Markup: <div data-widget="name" data-config='{"a":1}'></div>
     A stepper drives a widget through states:
       <div data-stepper="name" data-config='{…}'>
         <ol class="steps"><li data-state='{…}'>Caption of step 1</li>…</ol>
       </div> */
  var registry = {};
  var pending = [];
  var started = false;
  function parseJSON(s, where) {
    if (!s) return {};
    try { return JSON.parse(s); }
    catch (e) { console.error("[core] bad JSON in " + where + ":", e.message, s); return {}; }
  }
  window.Widgets = {
    register: function (name, mount) {
      registry[name] = mount;
      if (started) pending = pending.filter(function (job) {
        if (job.name !== name) return true;
        job.run();
        return false;
      });
    },
    has: function (name) { return !!registry[name]; }
  };
  function withWidget(name, run) {
    if (registry[name]) run();
    else pending.push({ name: name, run: run });
  }

  function initWidgets() {
    $$("[data-widget]").forEach(function (box) {
      var name = box.getAttribute("data-widget");
      box.classList.add("widget");
      withWidget(name, function () {
        try { registry[name](box, parseJSON(box.getAttribute("data-config"), "data-config of " + name)); }
        catch (e) { console.error("[core] widget " + name + " failed:", e); }
      });
    });
  }

  function initSteppers() {
    $$("[data-stepper]").forEach(function (box) {
      var steps = $$("ol.steps > li", box);
      if (!steps.length) return;
      var name = box.getAttribute("data-stepper");
      var states = steps.map(function (li, i) { return parseJSON(li.getAttribute("data-state"), "step " + (i + 1) + " of " + name); });
      box.classList.add("stepper");
      var stage = el("div", { class: "stepper-stage" });
      var caption = el("p", { class: "stepper-caption", "aria-live": "polite" });
      var controls = el("div", { class: "stepper-controls" },
        '<button class="btn" type="button" data-act="prev">← Back</button>' +
        '<button class="btn primary" type="button" data-act="next">Next →</button>' +
        '<button class="btn" type="button" data-act="run" aria-pressed="false">▶ Play</button>' +
        '<button class="btn ghost" type="button" data-act="reset">↺ Restart</button>' +
        '<span class="stepper-count"></span>' +
        '<span class="stepper-dots" aria-hidden="true">' + steps.map(function () { return "<span></span>"; }).join("") + "</span>");
      var all = el("details", { class: "reveal" }, "<summary>All steps as text</summary>");
      var ol = $("ol.steps", box);
      var copy = ol.cloneNode(true);
      copy.classList.remove("steps");
      all.appendChild(copy);
      box.insertBefore(stage, ol);
      box.insertBefore(caption, ol);
      box.insertBefore(controls, ol);
      box.appendChild(all);
      box.classList.add("is-ready");

      var widget = null, i = 0, timer = null;
      var btn = function (a) { return $('[data-act="' + a + '"]', controls); };
      function show(n) {
        i = Math.max(0, Math.min(steps.length - 1, n));
        caption.innerHTML = steps[i].innerHTML;
        $(".stepper-count", controls).textContent = "Step " + (i + 1) + " of " + steps.length;
        $$(".stepper-dots span", controls).forEach(function (d, j) { d.classList.toggle("on", j <= i); });
        btn("prev").disabled = i === 0;
        btn("next").disabled = i === steps.length - 1;
        if (widget && widget.render) widget.render(states[i], i);
        if (i === steps.length - 1) stop();
      }
      function stop() {
        clearInterval(timer); timer = null;
        btn("run").textContent = "▶ Play";
        btn("run").setAttribute("aria-pressed", "false");
      }
      controls.addEventListener("click", function (e) {
        var b = e.target.closest("[data-act]");
        if (!b) return;
        var a = b.getAttribute("data-act");
        if (a === "prev") { stop(); show(i - 1); }
        else if (a === "next") { stop(); show(i + 1); }
        else if (a === "reset") { stop(); show(0); }
        else if (a === "run") {
          if (timer) { stop(); return; }
          if (i === steps.length - 1) show(0);
          b.textContent = "❚❚ Pause";
          b.setAttribute("aria-pressed", "true");
          timer = setInterval(function () { show(i + 1); }, parseInt(box.getAttribute("data-interval") || "1600", 10));
        }
      });
      if (name) {
        stage.textContent = "Loading simulation…";
        withWidget(name, function () {
          stage.textContent = "";
          try { widget = registry[name](stage, parseJSON(box.getAttribute("data-config"), "data-config of " + name)) || null; }
          catch (e) { console.error("[core] widget " + name + " failed:", e); }
          show(i);
        });
      } else {
        stage.remove();
      }
      show(0);
    });
  }

  /* 11. Quiz ----------------------------------------------------------------
     <div data-quiz id="quiz-xyz">
       <script type="application/json">
         {"questions":[{"q":"…","code":"optional code","options":[
            {"t":"answer text","ok":true,"why":"why it is right"},
            {"t":"…","why":"why it is wrong"}]}]}
       </script>
     </div>
     Text fields may contain trusted inline HTML (we write them). */
  function initQuizzes() {
    $$("[data-quiz]").forEach(function (box, qi) {
      var src = $('script[type="application/json"]', box);
      var data = parseJSON(src && src.textContent, "quiz");
      var qs = data.questions || [];
      if (!qs.length) return;
      var key = MODULE || box.id || "quiz-" + qi;
      var state = { i: 0, score: 0, answered: false };
      var stage = el("div", { class: "quiz", "aria-live": "polite" });
      box.appendChild(stage);
      var LETTERS = "ABCDEFGH";

      function renderQ() {
        var q = qs[state.i];
        state.answered = false;
        stage.innerHTML =
          '<div class="quiz-progress"><span>Question ' + (state.i + 1) + " of " + qs.length + '</span><span class="bar"><span style="width:' +
          Math.round(100 * state.i / qs.length) + '%"></span></span><span>Score ' + state.score + "</span></div>" +
          '<p class="quiz-q">' + q.q + "</p>" +
          (q.code ? '<pre data-lang="' + esc(q.lang || "dart") + '"><code>' + esc(q.code) + "</code></pre>" : "") +
          '<ul class="quiz-options">' + q.options.map(function (o, j) {
            return '<li><button class="quiz-opt" type="button" data-j="' + j + '"><span class="key">' + LETTERS[j] +
              '</span><span class="body">' + o.t + "</span></button></li>";
          }).join("") + "</ul>" +
          '<p class="quiz-feedback" hidden></p>' +
          '<div class="quiz-nav"><button class="btn primary" type="button" data-next hidden>' +
          (state.i === qs.length - 1 ? "See result" : "Next question →") + "</button></div>";
        $$("pre[data-lang]", stage).forEach(function (pre) { renderCode($("code", pre), pre.getAttribute("data-lang")); });
      }
      function answer(j) {
        if (state.answered) return;
        state.answered = true;
        var q = qs[state.i];
        var right = !!q.options[j].ok;
        if (right) state.score++;
        $$(".quiz-opt", stage).forEach(function (b, k) {
          var o = q.options[k];
          b.disabled = true;
          var isPick = k === j;
          if (o.ok) b.classList.add("correct");
          else if (isPick) b.classList.add("wrong");
          var verdict = o.ok ? "✓ Correct." : isPick ? "✗ Not this one." : "";
          var body = $(".body", b);
          body.insertAdjacentHTML("beforeend", '<span class="why">' + (verdict ? '<span class="verdict">' + verdict + "</span>" : "") + (o.why || "") + "</span>");
          if (isPick) b.setAttribute("aria-label", "Your answer: " + b.textContent);
        });
        var fb = $(".quiz-feedback", stage);
        fb.hidden = false;
        fb.textContent = right ? "✓ Right. Read why the other options are wrong too." : "✗ Not quite. The correct answer is marked ✓; each option explains why.";
        var next = $("[data-next]", stage);
        next.hidden = false;
        next.focus();
      }
      function result() {
        var total = qs.length;
        var p = progress();
        var prev = p.quiz[key] || {};
        p.quiz[key] = { last: state.score, best: Math.max(state.score, prev.best || 0), total: total, date: today() };
        saveProgress(p);
        var pct = Math.round(100 * state.score / total);
        var msg = pct === 100 ? "Perfect. You're ready for the next module."
          : pct >= 70 ? "Good. Re-read the sections behind the ones you missed."
          : "Worth another pass: re-read the page, then try again.";
        stage.innerHTML = '<div class="quiz-result"><p class="muted">Your score</p><p class="quiz-score">' + state.score + " / " + total +
          "</p><p>" + msg + '</p><p class="muted">Best: ' + p.quiz[key].best + " / " + total +
          '</p><button class="btn" type="button" data-retry>↺ Try again</button></div>';
        $("[data-retry]", stage).focus();
      }
      stage.addEventListener("click", function (e) {
        var opt = e.target.closest(".quiz-opt");
        if (opt) return answer(parseInt(opt.getAttribute("data-j"), 10));
        if (e.target.closest("[data-next]")) {
          state.i++;
          if (state.i >= qs.length) result();
          else { renderQ(); var f = $(".quiz-opt", stage); if (f) f.focus(); }
        }
        if (e.target.closest("[data-retry]")) {
          state.i = 0; state.score = 0; renderQ();
          $(".quiz-opt", stage).focus();
        }
      });
      renderQ();
    });
  }

  /* 12. Glossary tooltips -------------------------------------------------- */
  function initGlossary() {
    var byId = {};
    SITE.glossary.forEach(function (g) { byId[g.id] = g; });
    var tip = el("div", { class: "tooltip", role: "tooltip", id: "glossary-tip", hidden: "" });
    document.body.appendChild(tip);
    var owner = null;
    function show(a) {
      var m = /#term-(.+)$/.exec(a.getAttribute("href") || "");
      var g = m && byId[m[1]];
      if (!g) return;
      owner = a;
      tip.innerHTML = "<strong>" + esc(g.term) + "</strong>" + esc(g.def);
      tip.hidden = false;
      a.setAttribute("aria-describedby", "glossary-tip");
      var r = a.getBoundingClientRect();
      var w = tip.offsetWidth, h = tip.offsetHeight;
      var left = Math.max(8, Math.min(window.scrollX + r.left, window.scrollX + document.documentElement.clientWidth - w - 8));
      var top = window.scrollY + r.bottom + 8;
      if (r.bottom + h + 16 > window.innerHeight) top = window.scrollY + r.top - h - 8;
      tip.style.left = left + "px";
      tip.style.top = top + "px";
    }
    function hide() {
      tip.hidden = true;
      if (owner) owner.removeAttribute("aria-describedby");
      owner = null;
    }
    document.addEventListener("mouseover", function (e) { var a = e.target.closest && e.target.closest("a.term"); if (a) show(a); });
    document.addEventListener("mouseout", function (e) { var a = e.target.closest && e.target.closest("a.term"); if (a) hide(); });
    document.addEventListener("focusin", function (e) { var a = e.target.closest && e.target.closest("a.term"); if (a) show(a); else hide(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") hide(); });
    window.addEventListener("scroll", function () { if (owner) show(owner); }, { passive: true }); // keep it next to its term
  }

  /* 13. Search palette ---------------------------------------------------- */
  var paletteOpen = null;
  function initSearch() {
    var items = [];
    SITE.modules.forEach(function (m) {
      if (m.soon) return;
      items.push({ kind: "Module", title: "M" + pad2(m.n) + " · " + m.title, url: "learn/" + m.slug + ".html", text: m.subtitle || "" });
    });
    SITE.appendix.forEach(function (a) {
      items.push({ kind: "Appendix", title: a.id + " · " + a.title, url: "appendix/" + a.slug + ".html", text: (a.summary || "") + " " + (a.text || "") });
    });
    SITE.search.forEach(function (s) { items.push({ kind: s.kind || "Section", title: s.title, url: s.url, text: s.text || "" }); });
    SITE.glossary.forEach(function (g) { items.push({ kind: "Glossary", title: g.term, url: "glossary.html#term-" + g.id, text: g.def }); });
    items.forEach(function (it) { it.t = it.title.toLowerCase(); it.x = it.text.toLowerCase(); });

    var back = el("div", { class: "palette-backdrop", hidden: "" });
    back.innerHTML =
      '<div class="palette" role="dialog" aria-modal="true" aria-label="Search this site">' +
      '<input type="search" placeholder="Search modules, sections, glossary…" aria-label="Search" role="combobox" aria-expanded="true" aria-controls="palette-list" aria-autocomplete="list">' +
      '<ul id="palette-list" role="listbox" aria-label="Results"></ul>' +
      '<div class="palette-foot"><span><kbd>↑</kbd><kbd>↓</kbd> move</span><span><kbd>Enter</kbd> open</span><span><kbd>Esc</kbd> close</span></div></div>';
    document.body.appendChild(back);
    var input = $("input", back), list = $("ul", back);
    var results = [], sel = 0, opener = null;

    function score(it, terms) {
      var s = 0;
      for (var i = 0; i < terms.length; i++) {
        var w = terms[i];
        var ti = it.t.indexOf(w);
        if (ti === 0) s += 6; else if (ti > 0) s += 4;
        else if (it.x.indexOf(w) >= 0) s += 1;
        else if (fuzzy(it.t, w)) s += 0.5;
        else return 0;
      }
      return s;
    }
    function fuzzy(hay, needle) {
      var j = 0;
      for (var i = 0; i < hay.length && j < needle.length; i++) if (hay[i] === needle[j]) j++;
      return j === needle.length && needle.length > 2;
    }
    function mark(text, terms) {
      var out = esc(text);
      terms.forEach(function (w) {
        if (w.length < 2) return;
        out = out.replace(new RegExp("(" + w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")", "ig"), "<mark>$1</mark>");
      });
      return out;
    }
    function run() {
      var q = input.value.trim().toLowerCase();
      var terms = q.split(/\s+/).filter(Boolean);
      results = !terms.length ? items.filter(function (it) { return it.kind === "Module"; })
        : items.map(function (it) { return { it: it, s: score(it, terms) }; })
          .filter(function (r) { return r.s > 0; })
          .sort(function (a, b) { return b.s - a.s; })
          .slice(0, 30).map(function (r) { return r.it; });
      sel = 0;
      list.innerHTML = results.length ? results.map(function (it, i) {
        return '<li role="option" id="pal-' + i + '" aria-selected="' + (i === 0) + '"><a href="' + esc(ROOT + it.url) + '" tabindex="-1"><span class="kind">' + esc(it.kind) +
          "</span>" + mark(it.title, terms) + (it.text ? '<span class="snip">' + mark(it.text, terms) + "</span>" : "") + "</a></li>";
      }).join("") : '<li class="empty">No results. Try a shorter word.</li>';
      input.setAttribute("aria-activedescendant", results.length ? "pal-0" : "");
    }
    function move(d) {
      if (!results.length) return;
      sel = (sel + d + results.length) % results.length;
      $$("li[role=option]", list).forEach(function (li, i) { li.setAttribute("aria-selected", i === sel ? "true" : "false"); });
      var cur = $("#pal-" + sel, list);
      input.setAttribute("aria-activedescendant", "pal-" + sel);
      if (cur) cur.scrollIntoView({ block: "nearest" });
    }
    function open() {
      opener = document.activeElement;
      back.hidden = false;
      input.value = "";
      run();
      input.focus();
    }
    function close() {
      back.hidden = true;
      if (opener && opener.focus) opener.focus();
    }
    paletteOpen = open;
    input.addEventListener("input", run);
    input.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown") { e.preventDefault(); move(1); }
      else if (e.key === "ArrowUp") { e.preventDefault(); move(-1); }
      else if (e.key === "Enter") { var a = $("#pal-" + sel + " a", list); if (a) { e.preventDefault(); a.click(); } }
      else if (e.key === "Escape") { e.preventDefault(); close(); }
      else if (e.key === "Tab") { e.preventDefault(); } // focus stays in the dialog
    });
    back.addEventListener("click", function (e) {
      if (e.target === back) close();
      if (e.target.closest("a")) back.hidden = true; // same-page anchors
    });
    document.addEventListener("click", function (e) { if (e.target.closest("[data-search-open]")) open(); });
    document.addEventListener("keydown", function (e) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); back.hidden ? open() : close(); return; }
      if (e.key === "/" && !isTyping(e.target) && back.hidden) { e.preventDefault(); open(); }
    });
  }
  function isTyping(t) {
    return t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
  }

  /* 14. Notes panel --------------------------------------------------------
     Notes are saved per site in localStorage["ltai:<slug>:notes"]:
       { id, page, module, date, selected, note, exported, edited? }
     A saved note can be edited in place (from N-003); editing an exported
     note marks it new again so the change gets exported too.
     page = path from the site root + "#section" (nearest heading id).
     Export format = feedback/README.md "Inbox format". */
  function pagePath() {
    var depth = (ROOT.match(/\.\.\//g) || []).length;
    var parts = decodeURIComponent(location.pathname).split("/").filter(Boolean);
    var path = parts.slice(-(depth + 1)).join("/");
    return path || "index.html";
  }
  function moduleId() {
    var phase = "p" + SITE.phase;
    var i = moduleBySlug(MODULE);
    if (i >= 0) return phase + "-m" + pad2(SITE.modules[i].n);
    return phase + "-" + (PAGE || pagePath().replace(/\.html$/, "").replace(/[^\w-]+/g, "-"));
  }
  function sectionAt(node) {
    // nearest heading (with id) at or above `node`; or above the viewport top
    var hs = $$("main h1[id], main h2[id], main h3[id]");
    if (!hs.length) return "";
    var best = "";
    if (node) {
      for (var i = 0; i < hs.length; i++) {
        var pos = hs[i].compareDocumentPosition(node);
        if (hs[i] === node || hs[i].contains(node) || pos & Node.DOCUMENT_POSITION_FOLLOWING) best = hs[i].id;
      }
      return best;
    }
    for (var j = 0; j < hs.length; j++) if (hs[j].getBoundingClientRect().top < 140) best = hs[j].id;
    return best || hs[0].id;
  }
  function loadNotes() { return store.get(KEY_NOTES, []) || []; }
  function saveNotes(list) { store.set(KEY_NOTES, list); }

  function toMarkdown(notes) {
    var head = "<!-- notes exported " + today() + " from Phase " + SITE.phase + " — " + SITE.title +
      ". Save in feedback/inbox/ or paste into chat. -->\n\n";
    return head + notes.map(function (n) {
      var lines = ["- page: " + n.page, "  module: " + n.module, "  date: " + n.date];
      if (n.selected) lines.push('  selected: "' + n.selected.replace(/\s+/g, " ").replace(/"/g, "'") + '"');
      var text = n.note.replace(/\r/g, "").split("\n");
      if (n.edited) lines.push("  edited: " + n.edited);
      lines.push("  note: " + text[0]);
      for (var i = 1; i < text.length; i++) lines.push("    " + text[i]);
      return lines.join("\n");
    }).join("\n\n") + "\n";
  }

  var notesApi = null;
  function initNotes() {
    var panel = el("aside", { class: "notes-panel", "aria-labelledby": "notes-title", hidden: "" });
    panel.innerHTML =
      '<div class="notes-head"><h2 id="notes-title">Your notes</h2><button class="btn ghost icon" type="button" aria-label="Close notes" data-notes-close>✕</button></div>' +
      '<div class="notes-body">' +
      '<form class="notes-form" novalidate>' +
      '<div class="notes-ctx"><div>On: <code data-ctx-page></code></div><div class="sel" data-ctx-sel hidden><span></span><button class="btn ghost small" type="button" aria-label="Don\'t attach the selected text" data-ctx-clear>✕</button></div></div>' +
      '<label class="sr-only" for="note-text">Your note</label>' +
      '<textarea id="note-text" placeholder="What was unclear, wrong, too easy, too long, or missing? Questions are notes too."></textarea>' +
      '<div class="row"><span><kbd>' + (isMac ? "⌘" : "Ctrl") + '</kbd>+<kbd>Enter</kbd> to save</span><button class="btn primary small" type="submit">Save note</button></div>' +
      "</form>" +
      '<div class="seg" role="group" aria-label="Which notes to list"><button type="button" aria-pressed="true" data-scope="page">This page</button><button type="button" aria-pressed="false" data-scope="all">All pages</button></div>' +
      '<ul class="notes-list" aria-live="polite"></ul>' +
      "</div>" +
      '<div class="notes-foot">' +
      '<div class="row"><button class="btn primary small" type="button" data-export>Copy for chat</button><button class="btn small" type="button" data-download>' + (NATIVE ? "Share…" : "Download .md") + '</button>' +
      '<label><input type="checkbox" data-include-old> include exported</label></div>' +
      '<p class="hint" data-export-hint></p>' +
      "</div>";
    document.body.appendChild(panel);

    var selBtn = el("button", { class: "btn primary small sel-note-btn", type: "button", hidden: "" }, "✎ Note");
    document.body.appendChild(selBtn);

    var ctx = { page: "", selected: "" };
    var scope = "page", opener = null, editing = null;
    var ta = $("textarea", panel);

    function refreshCount() {
      var n = loadNotes().filter(function (x) { return !x.exported; }).length;
      $$("[data-notes-count]").forEach(function (c) { c.textContent = n; c.hidden = !n; });
      var hint = $("[data-export-hint]", panel);
      hint.textContent = n ? n + " new note" + (n === 1 ? "" : "s") + " to export. Paste into chat, or save the file in feedback/inbox/."
        : "Nothing new to export.";
    }
    function renderList() {
      var here = pagePath();
      var notes = loadNotes().filter(function (n) { return scope === "all" || n.page.split("#")[0] === here; });
      var list = $(".notes-list", panel);
      if (!notes.length) {
        list.innerHTML = '<li class="muted">' + (scope === "all" ? "No notes yet on this site." : "No notes on this page yet.") + "</li>";
        return;
      }
      list.innerHTML = notes.slice().reverse().map(function (n) {
        return '<li><div class="n-meta"><a href="' + esc(ROOT + n.page) + '">' + esc(n.page) + '</a><span class="sp"></span>' +
          (n.exported ? '<span class="tag">exported</span>' : '<span class="tag new">new</span>') +
          '<button class="btn ghost small" type="button" data-edit="' + esc(n.id) + '" aria-label="Edit note">✎ Edit</button>' +
          '<button class="btn ghost small" type="button" data-del="' + esc(n.id) + '" aria-label="Delete note">✕</button></div>' +
          (n.selected ? '<div class="n-sel">“' + esc(n.selected) + "”</div>" : "") +
          (editing === n.id
            ? '<div class="n-edit"><label class="sr-only" for="note-edit-' + esc(n.id) + '">Edit note</label>' +
              '<textarea id="note-edit-' + esc(n.id) + '" data-edit-text>' + esc(n.note) + "</textarea>" +
              '<div class="row"><button class="btn ghost small" type="button" data-edit-cancel>Cancel</button>' +
              '<button class="btn primary small" type="button" data-edit-save="' + esc(n.id) + '">Save changes</button></div></div>'
            : '<div class="n-text">' + esc(n.note) + "</div>") +
          '<div class="n-meta">' + esc(n.date) + (n.edited ? " · edited " + esc(n.edited) : "") + "</div></li>";
      }).join("");
    }
    function setCtx(selected, node) {
      var sec = sectionAt(node);
      ctx.page = pagePath() + (sec ? "#" + sec : "");
      ctx.selected = (selected || "").trim().slice(0, 300);
      $("[data-ctx-page]", panel).textContent = ctx.page;
      var sel = $("[data-ctx-sel]", panel);
      sel.hidden = !ctx.selected;
      $("span", sel).textContent = ctx.selected ? "“" + ctx.selected + "”" : "";
    }
    function open(selected, node, prefill) {
      if (panel.hidden) opener = document.activeElement;
      setCtx(selected, node);
      if (prefill && !ta.value) ta.value = prefill;
      panel.hidden = false;
      selBtn.hidden = true;
      renderList();
      refreshCount();
      ta.focus();
    }
    function close() {
      panel.hidden = true;
      if (opener && opener.focus) opener.focus();
    }
    function save() {
      var text = ta.value.trim();
      if (!text) { ta.focus(); toast("Write something first."); return; }
      var notes = loadNotes();
      notes.push({
        id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
        page: ctx.page, module: moduleId(), date: today(),
        selected: ctx.selected, note: text, exported: false
      });
      saveNotes(notes);
      ta.value = "";
      setCtx("", null);
      renderList();
      refreshCount();
      toast("Note saved in this browser.");
    }
    function focusEditBtn(id) {
      var b = $('[data-edit="' + id + '"]', panel);
      if (b) b.focus();
    }
    function startEdit(id) {
      editing = id;
      renderList();
      var t = $("[data-edit-text]", panel);
      if (t) { t.focus(); t.setSelectionRange(t.value.length, t.value.length); }
    }
    function endEdit() {
      var id = editing;
      editing = null;
      renderList();
      focusEditBtn(id);
    }
    function saveEdit(id) {
      var t = $("[data-edit-text]", panel);
      var text = t ? t.value.trim() : "";
      if (!text) { if (t) t.focus(); toast("A note can't be empty. Use ✕ to delete it."); return; }
      var notes = loadNotes(), changed = false;
      notes.forEach(function (n) {
        if (n.id === id && n.note !== text) { n.note = text; n.edited = today(); n.exported = false; changed = true; }
      });
      if (changed) saveNotes(notes);
      editing = null;
      renderList();
      refreshCount();
      focusEditBtn(id);
      toast(changed ? "Note updated." : "No changes.");
    }
    function exportable() {
      var all = $("[data-include-old]", panel).checked;
      return loadNotes().filter(function (n) { return all || !n.exported; });
    }
    function markExported(ids) {
      var notes = loadNotes();
      notes.forEach(function (n) { if (ids[n.id]) n.exported = true; });
      saveNotes(notes);
      renderList();
      refreshCount();
    }
    function doExport(download) {
      var notes = exportable();
      if (!notes.length) { toast("No new notes to export. Tick “include exported” to export old ones."); return; }
      var md = toMarkdown(notes);
      var ids = {};
      notes.forEach(function (n) { ids[n.id] = 1; });
      if (download && NATIVE) {
        // Inside the offline reader app (reader_app/): a WebView can't save a
        // Blob download, so the app opens the system share sheet instead.
        NATIVE.postMessage(JSON.stringify({ type: "share", name: today() + "-" + SITE.slug + "-notes.md", text: md }));
        markExported(ids);
        toast("Sharing " + notes.length + " note" + (notes.length === 1 ? "" : "s") + ". Send them to yourself, then into feedback/inbox/.");
      } else if (download) {
        var a = el("a", { href: URL.createObjectURL(new Blob([md], { type: "text/markdown" })), download: today() + "-" + SITE.slug + "-notes.md" });
        document.body.appendChild(a);
        a.click();
        setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
        markExported(ids);
        toast("Downloaded " + notes.length + " note" + (notes.length === 1 ? "" : "s") + ". Move the file to feedback/inbox/.");
      } else {
        copyText(md).then(function () {
          markExported(ids);
          toast("Copied " + notes.length + " note" + (notes.length === 1 ? "" : "s") + ". Paste them into chat.");
        }, function () { toast("Couldn't copy. Use " + (NATIVE ? "Share…" : "Download .md") + " instead."); });
      }
    }

    $("form", panel).addEventListener("submit", function (e) { e.preventDefault(); save(); });
    ta.addEventListener("keydown", function (e) { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) { e.preventDefault(); save(); } });
    panel.addEventListener("click", function (e) {
      var t = e.target;
      if (t.closest("[data-notes-close]")) close();
      else if (t.closest("[data-ctx-clear]")) setCtx("", null);
      else if (t.closest("[data-export]")) doExport(false);
      else if (t.closest("[data-download]")) doExport(true);
      else if (t.closest("[data-scope]")) {
        scope = t.closest("[data-scope]").getAttribute("data-scope");
        $$("[data-scope]", panel).forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-scope") === scope ? "true" : "false"); });
        renderList();
      } else if (t.closest("[data-edit]")) {
        startEdit(t.closest("[data-edit]").getAttribute("data-edit"));
      } else if (t.closest("[data-edit-save]")) {
        saveEdit(t.closest("[data-edit-save]").getAttribute("data-edit-save"));
      } else if (t.closest("[data-edit-cancel]")) {
        endEdit();
      } else if (t.closest("[data-del]")) {
        var id = t.closest("[data-del]").getAttribute("data-del");
        if (!window.confirm("Delete this note?")) return;
        saveNotes(loadNotes().filter(function (n) { return n.id !== id; }));
        renderList();
        refreshCount();
      }
    });
    panel.addEventListener("keydown", function (e) {
      var et = e.target.closest && e.target.closest("[data-edit-text]");
      if (et && e.key === "Enter" && (e.metaKey || e.ctrlKey)) { e.preventDefault(); saveEdit(editing); return; }
      if (et && e.key === "Escape") { e.stopPropagation(); endEdit(); return; }
      if (e.key === "Escape") { e.stopPropagation(); close(); }
    });

    // Open from the top bar (uses the current selection, if any).
    document.addEventListener("click", function (e) {
      if (e.target.closest("[data-notes-open]")) {
        var s = window.getSelection();
        var text = s && !s.isCollapsed && inMain(s.anchorNode) ? s.toString() : "";
        open(text, text ? s.anchorNode : null);
      } else if (e.target.closest("[data-report]")) {
        open("", null, "Problem: ");
      }
    });
    // The floating "✎ Note" button appears next to selected text in <main>.
    function inMain(node) {
      var main = $("main");
      return main && node && main.contains(node) && !(node.parentElement || node).closest(".notes-panel");
    }
    var pendingSel = null;
    function onSelect() {
      var s = window.getSelection();
      if (!s || s.isCollapsed || !inMain(s.anchorNode) || s.toString().trim().length < 3) { selBtn.hidden = true; return; }
      var r = s.getRangeAt(0).getBoundingClientRect();
      pendingSel = { text: s.toString(), node: s.anchorNode };
      selBtn.hidden = false;
      var left = Math.min(window.scrollX + r.right - selBtn.offsetWidth, window.scrollX + document.documentElement.clientWidth - selBtn.offsetWidth - 8);
      selBtn.style.left = Math.max(8, left) + "px";
      // On touch screens the system's selection handles sit right under the
      // text, so the button goes a little lower.
      var gap = window.matchMedia && matchMedia("(pointer: coarse)").matches ? 30 : 6;
      selBtn.style.top = window.scrollY + r.bottom + gap + "px";
    }
    document.addEventListener("mouseup", function (e) { if (e.target !== selBtn) setTimeout(onSelect, 0); });
    // Touch selection (long-press, drag the handles) sends no mouseup: follow
    // selectionchange instead, once the selection has settled. Hiding waits a
    // moment so a tap on the button still reaches it.
    var selTimer;
    document.addEventListener("selectionchange", function () {
      clearTimeout(selTimer);
      selTimer = setTimeout(function () {
        var s = window.getSelection();
        if (s && !s.isCollapsed) onSelect();
        else selBtn.hidden = true;
      }, 350);
    });
    document.addEventListener("keyup", function (e) { if (e.shiftKey || e.key === "Shift") onSelect(); });
    selBtn.addEventListener("mousedown", function (e) { e.preventDefault(); }); // keep the selection
    selBtn.addEventListener("click", function () { if (pendingSel) open(pendingSel.text, pendingSel.node); });
    // Keyboard: "n" opens the panel (not while typing).
    document.addEventListener("keydown", function (e) {
      if (e.key === "n" && !e.metaKey && !e.ctrlKey && !e.altKey && !isTyping(e.target) && panel.hidden) {
        var s = window.getSelection();
        var text = s && !s.isCollapsed && inMain(s.anchorNode) ? s.toString() : "";
        e.preventDefault();
        open(text, text ? s.anchorNode : null);
      }
    });
    window.addEventListener("storage", function (e) { if (e.key === KEY_NOTES) { refreshCount(); if (!panel.hidden) renderList(); } });
    refreshCount();
    notesApi = { open: open, toMarkdown: toMarkdown };
  }

  /* Start ------------------------------------------------------------------ */
  function start() {
    initTheme();
    initTopbar();
    initSidebar();
    initBreadcrumb();
    initModuleHead();
    initCode();
    initTabs();
    initHeadingAnchors();
    initToc();
    initComplete();
    initPrevNext();
    initModuleLists();
    initAppendixList();
    initFooter();
    initGlossary();
    initSearch();
    initNotes();
    started = true;
    initWidgets();
    initSteppers();
    initQuizzes();
    applyTheme(currentTheme()); // paint the toggle that the top bar just created
  }
  // Small read-only API for widgets and for testing in the console.
  window.Core = {
    site: SITE, root: ROOT, module: MODULE, esc: esc, el: el, toast: toast, store: store,
    progress: progress, highlight: renderCode,
    notes: { load: loadNotes, markdown: function () { return toMarkdown(loadNotes()); }, open: function () { notesApi && notesApi.open(""); } },
    openSearch: function () { paletteOpen && paletteOpen(); }
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
