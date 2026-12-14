/* pubspec-builder — M01 "Try it": tick platforms and how each is implemented,
   get the flutter: plugin: section. Not a simulation: it writes the keys
   Flutter reads. Key shapes copied from real pubspecs (Flutter 3.50.1
   templates, bitnet_flutter_ai @ b462203, path_provider_* and
   app_links_web on pub.dev): android needs package + pluginClass; web
   needs pluginClass + fileName; ffiPlugin: true and dartPluginClass need
   no native class. */
Widgets.register("pubspec-builder", function (el) {
  var esc = Core.esc;
  var PLATFORMS = ["android", "ios", "linux", "macos", "windows", "web"];
  var MODES = {
    native: "native class (pluginClass)",
    ffi: "C library only (ffiPlugin)",
    dart: "Dart class (dartPluginClass)"
  };
  var state = { name: "battery", org: "com.example", on: { android: "native", ios: "native" } };
  function pascal(n) { return n.split("_").map(function (w) { return w.charAt(0).toUpperCase() + w.slice(1); }).join(""); }
  el.innerHTML =
    '<div class="pb-top"><label>Package name <input type="text" data-k="name" value="battery" spellcheck="false" autocomplete="off"></label>' +
    '<label>Organisation <input type="text" data-k="org" value="com.example" spellcheck="false" autocomplete="off"></label></div>' +
    '<fieldset class="pb-set"><legend>Platforms and how each one is implemented</legend>' +
    PLATFORMS.map(function (p) {
      var sel = p === "web" ? '<span class="muted">Dart for the web (pluginClass + fileName)</span>' :
        '<select data-mode="' + p + '" aria-label="' + p + ' implementation">' +
        Object.keys(MODES).map(function (m) { return '<option value="' + m + '">' + MODES[m] + "</option>"; }).join("") + "</select>";
      return '<div class="pb-row"><label><input type="checkbox" data-p="' + p + '"' + (state.on[p] ? " checked" : "") + "> " + p + "</label>" + sel + "</div>";
    }).join("") + "</fieldset>" +
    '<div class="widget-out pb-out" aria-live="polite"></div>';
  var out = el.querySelector(".pb-out");
  function run() {
    var name = (el.querySelector('[data-k="name"]').value || "my_plugin").trim().toLowerCase().replace(/[^a-z0-9_]/g, "_");
    var org = (el.querySelector('[data-k="org"]').value || "com.example").trim();
    var cls = pascal(name) + "Plugin", lines = ["flutter:", "  plugin:", "    platforms:"], notes = [], any = false;
    PLATFORMS.forEach(function (p) {
      var box = el.querySelector('[data-p="' + p + '"]'), modeSel = el.querySelector('[data-mode="' + p + '"]');
      if (modeSel) modeSel.disabled = !box.checked;
      if (!box.checked) return;
      any = true;
      var mode = modeSel ? modeSel.value : "web";
      lines.push("      " + p + ":");
      if (mode === "web") {
        lines.push("        pluginClass: " + pascal(name) + "Web", '        fileName: ' + name + "_web.dart");
        notes.push("<strong>web</strong>: <code>fileName</code> is the Dart file in <code>lib/</code> that holds the class, which has a static <code>registerWith(Registrar)</code>.");
      } else if (mode === "native") {
        if (p === "android") lines.push("        package: " + org + "." + name);
        lines.push("        pluginClass: " + cls);
        if (p === "android") notes.push("<strong>android</strong>: <code>package</code> + <code>pluginClass</code> is the Kotlin/Java class Flutter creates in <code>GeneratedPluginRegistrant</code>.");
      } else if (mode === "ffi") {
        lines.push("        ffiPlugin: true");
        notes.push("<strong>" + p + "</strong>: no class is registered; the platform's build compiles and bundles your C code (the legacy FFI-plugin style, like <code>bitnet_flutter_ai</code> on Linux).");
      } else {
        lines.push("        dartPluginClass: " + pascal(name) + pascal(p));
        notes.push("<strong>" + p + "</strong>: Flutter calls <code>" + pascal(name) + pascal(p) + ".registerWith()</code> from the Dart registrant before <code>main</code>, as <code>path_provider_linux</code> does.");
      }
    });
    if (!any) { out.innerHTML = '<p>Tick at least one platform. A plugin with no platforms is just a package.</p>'; return; }
    out.innerHTML = '<pre class="pb-yaml"><code>' + esc(lines.join("\n")) + "</code></pre>" +
      "<ul>" + notes.filter(function (n, i, a) { return a.indexOf(n) === i; }).map(function (n) { return "<li>" + n + "</li>"; }).join("") + "</ul>";
    var code = out.querySelector("code"); if (Core.highlight) Core.highlight(code, "yaml", "");
  }
  el.addEventListener("input", run);
  el.addEventListener("change", run);
  Object.keys(state.on).forEach(function (p) { var s = el.querySelector('[data-mode="' + p + '"]'); if (s) s.value = state.on[p]; });
  run();
  return { render: function () {} };
});
