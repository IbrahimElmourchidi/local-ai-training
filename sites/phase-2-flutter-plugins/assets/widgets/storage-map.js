/* storage-map — M05 "Try it": pick a platform and what you are storing; get
   the directory to use, why, and what bitnet_flutter_ai does. A decision
   guide, not a simulation. Facts from: path_provider 2.1.6 doc comments;
   path_provider_android 2.3.1, _foundation 2.6.0, _linux 2.2.2 source;
   Android Auto Backup docs (25 MB per app; getCacheDir, getCodeCacheDir,
   getNoBackupFilesDir excluded); Apple File System Programming Guide
   (Documents and Application Support backed up; Caches not backed up and
   may be deleted when very low on disk space; NSURLIsExcludedFromBackupKey);
   the package's cache_location_io.dart and chat_store_default_flutter.dart
   at b462203. */
Widgets.register("storage-map", function (el) {
  var P = {
    android: {
      label: "Android",
      model: ["<code>Context.getNoBackupFilesDir()</code> + <code>/bitnet_flutter_ai</code>", "App-private, never in Auto Backup, not cleared by the system like a cache. path_provider has no getter for it, so the package asks Android directly through JNIgen.", "What the package does (<code>cache_location_io.dart</code>)."],
      chat: ["<code>getApplicationSupportDirectory()</code> (Android: <code>Context.getFilesDir()</code>) + <code>/bitnet_chat</code>", "Small and precious: it should survive and be backed up. Files from getFilesDir() are included in Auto Backup.", "What the package does (<code>chat_store_default_flutter.dart</code>)."],
      snapshot: ["<code>getNoBackupFilesDir()</code> + <code>/bitnet_chat</code>", "Hundreds of MB that can be rebuilt: keep it out of the 25 MB backup.", "What the package does."],
      export: ["Let the user pick (a share sheet or file picker), or <code>getExternalStorageDirectory()</code>", "A file the user wants to see belongs where the user can reach it, not in app-private storage.", "The package doesn't export files."],
      wrong: "Documents (<code>getDir(\"flutter\")</code>) or support for the model: both are in Auto Backup. Past 25 MB, Android doesn't back up the app's data at all. Cache for the model: \"Files in this directory may be cleared at any time.\""
    },
    ios: {
      label: "iOS",
      model: ["<code>getApplicationSupportDirectory()</code> + <code>/bitnet_flutter_ai</code>, flagged with <code>NSURLIsExcludedFromBackupKey</code>", "Application Support is backed up by default, so the folder is excluded. Apple: \"Any file that can be re-created or downloaded must be excluded from the backup.\"", "What the package does, through <code>package:objective_c</code>."],
      chat: ["<code>getApplicationSupportDirectory()</code> + <code>/bitnet_chat</code>", "App data the user shouldn't see, small, backed up by default.", "What the package does."],
      snapshot: ["Application Support + <code>/bitnet_chat_cache</code>, excluded from backup", "Large and rebuildable: excluded like the model.", "What the package does."],
      export: ["<code>getApplicationDocumentsDirectory()</code>", "Apple: Documents is for user-generated content, and it's backed up.", "The package doesn't export files."],
      wrong: "Documents for the model: backed up to iCloud, and meant for the user's own files. Caches (which <code>getTemporaryDirectory()</code> also returns on iOS): the system may delete it when very low on disk space, and a 1 GB re-download follows."
    },
    linux: {
      label: "Linux",
      model: ["<code>getApplicationSupportDirectory()</code> (<code>$XDG_DATA_HOME/&lt;app id&gt;</code>, usually <code>~/.local/share/&lt;app id&gt;</code>) + <code>/bitnet_flutter_ai</code>", "Per-app data the user doesn't manage by hand. On this machine the example app's model is in <code>~/.local/share/com.example.bitnet_flutter_ai_example/bitnet_flutter_ai/</code>.", "What the package does (the \"Elsewhere\" case)."],
      chat: ["<code>getApplicationSupportDirectory()</code> + <code>/bitnet_chat</code>", "Same folder family as the model; Linux has no OS backup service to worry about.", "What the package does; the snapshot goes in the same folder."],
      snapshot: ["The chat folder (Application Support)", "No backup quota to protect on Linux.", "What the package does."],
      export: ["<code>getApplicationDocumentsDirectory()</code> = the user's own <code>~/Documents</code>", "On Linux this is the XDG <code>DOCUMENTS</code> folder: shared with the user.", "The package doesn't export files."],
      wrong: "Documents for the model: on Linux it's the user's <code>~/Documents</code>. A 1 GB file the app manages would land in the user's own folder. <code>getTemporaryDirectory()</code> is <code>$TMPDIR</code> or <code>/tmp</code>, often cleared at reboot."
    },
    web: {
      label: "Web",
      model: ["The browser's Cache API (Phase 5)", "There is no file system and no path_provider on the web (path_provider lists no web platform). The package's web engine stores the model through the Cache API.", "<code>cache_location_web.dart</code>: <code>modelCacheDirectory()</code> throws <code>UnsupportedError</code>; ModelCache isn't used on the web."],
      chat: ["<code>localStorage</code> (<code>LocalStorageChatStore</code>)", "Small text that should survive a reload.", "What the package does."],
      snapshot: ["(none)", "The web engine has no KV snapshot store.", ""],
      export: ["A browser download", "The page offers the file; the user picks where it goes.", ""],
      wrong: "Anything that needs <code>dart:io</code> (<code>File</code>, <code>Directory</code>): it doesn't exist on the web (Phase 1 module 06)."
    }
  };
  var WHAT = { model: "a 1 GB model file", chat: "the chat history (small JSON)", snapshot: "a KV-cache snapshot (hundreds of MB, rebuildable)", export: "a file the user exports" };
  el.innerHTML =
    '<div class="sm2-controls"><div><div class="sm2-label" id="sm2-p">Platform</div><div class="seg sm2-seg" role="group" aria-labelledby="sm2-p">' +
    Object.keys(P).map(function (k, i) { return '<button type="button" aria-pressed="' + (i === 0) + '" data-p="' + k + '">' + P[k].label + "</button>"; }).join("") +
    '</div></div><label class="sm2-what"><span class="sm2-label">What you store</span><select data-w>' +
    Object.keys(WHAT).map(function (k) { return '<option value="' + k + '">' + WHAT[k] + "</option>"; }).join("") +
    "</select></label></div>" +
    '<div class="widget-out sm2-out" aria-live="polite"></div>';
  var plat = "android", out = el.querySelector(".sm2-out");
  function run() {
    var w = el.querySelector("[data-w]").value, d = P[plat], r = d[w];
    out.innerHTML = '<p class="sm2-dir">' + r[0] + "</p><p>" + r[1] + "</p>" +
      (r[2] ? '<p class="sm2-pkg"><strong>bitnet_flutter_ai:</strong> ' + r[2] + "</p>" : "") +
      (w === "model" ? '<p class="sm2-wrong"><strong>Not:</strong> ' + d.wrong + "</p>" : "");
  }
  el.addEventListener("click", function (e) {
    var b = e.target.closest("[data-p]"); if (!b) return;
    plat = b.getAttribute("data-p");
    Array.prototype.forEach.call(el.querySelectorAll("[data-p]"), function (x) { x.setAttribute("aria-pressed", String(x === b)); });
    run();
  });
  el.addEventListener("change", run);
  run();
  return { render: function () {} };
});
