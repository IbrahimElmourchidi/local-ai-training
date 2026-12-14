/* Phase 2 site data (docs/SITE_SPEC.md §3). core.js builds the sidebar,
   module lists, search and prev/next from this.
   - A module with soon: true is not built yet: shown as "soon", not linked.
     Remove the flag when its page exists.
   - soon: page keys not built yet (playground, cheatsheet, glossary,
     capstone, resources, level-quiz). Remove a key when its page exists.
   - glossary/search grow as modules are written. */
window.SITE = {
  phase: 2,
  slug: "phase-2-flutter-plugins",
  title: "Flutter Plugin Development",
  accent: "#2ec4b6",
  packageVersion: "0.4.0-beta.1",
  packageCommit: "b462203",
  soon: ["playground", "cheatsheet", "capstone", "resources", "level-quiz"],
  modules: [
    { n: 0, slug: "00-package-types", title: "Packages, plugins and FFI packages", subtitle: "Which kind of package to create, and what Flutter generates for each", level: "beginner", minutes: 30 },
    { n: 1, slug: "01-pubspec", title: "pubspec.yaml for plugins", subtitle: "Every key of a plugin's pubspec, and what flutter: plugin: changes", level: "beginner", minutes: 35, soon: true },
    { n: 2, slug: "02-platform-channels", title: "Platform channels", subtitle: "Messages between Dart and Kotlin or Swift, and why the package avoids them", level: "intermediate", minutes: 60, soon: true },
    { n: 3, slug: "03-pigeon", title: "Type-safe channels with Pigeon", subtitle: "Define the API once, generate both sides", level: "intermediate", minutes: 30, soon: true },
    { n: 4, slug: "04-federated", title: "Federated plugins & plugin_platform_interface", subtitle: "App-facing package, platform interface, implementations", level: "intermediate", minutes: 40, soon: true },
    { n: 5, slug: "05-storage", title: "Files and storage on every platform", subtitle: "Where a 1 GB model belongs on Android, iOS, Linux and the web", level: "beginner", minutes: 40, soon: true },
    { n: 6, slug: "06-downloads", title: "Downloading large files reliably", subtitle: "Streaming to disk, progress, resume with Range, retries", level: "intermediate", minutes: 60, soon: true },
    { n: 7, slug: "07-hashing", title: "Integrity: hashing with SHA-256", subtitle: "Prove the file you downloaded is the file you wanted", level: "beginner", minutes: 35, soon: true },
    { n: 8, slug: "08-example-app", title: "The example app and testing plugins", subtitle: "example/ as a test harness, fakes, and integration tests", level: "intermediate", minutes: 40, soon: true }
  ],
  /* Appendix: optional side topics (docs/SITE_SPEC.md §4b). Empty until a
     module needs one. */
  appendix: [],
  /* Keep in step with glossary.html (same ids, same definitions). */
  glossary: [
    { id: "package", term: "Package", def: "A folder of Dart code with a pubspec.yaml file. Apps and other packages depend on it and import its lib/ files." },
    { id: "dart-package", term: "Dart package", def: "A package with only Dart code. If it imports Flutter it is a Flutter package and needs the Flutter SDK; otherwise any Dart program can use it." },
    { id: "plugin", term: "Plugin", def: "A Flutter package that also contains platform-specific code (Kotlin or Java for Android, Swift or Objective-C for iOS, C++ for Linux …) next to its Dart code, declared under flutter: plugin: in pubspec.yaml." },
    { id: "ffi-package", term: "FFI package", def: "A package that calls C code through dart:ffi and builds or downloads that code with a build hook (hook/build.dart). Created with flutter create --template=package_ffi; works without Flutter." },
    { id: "ffi-plugin", term: "FFI plugin (legacy)", def: "The older way to ship C code with a Flutter package: ffiPlugin: true in pubspec.yaml, and per-platform build files (CMakeLists.txt, podspec, Gradle) that compile it. Its template, plugin_ffi, is deprecated in favour of package_ffi." },
    { id: "ffi", term: "dart:ffi", def: "The Dart library for calling C functions and using native memory from Dart. Available on native platforms (mobile, desktop, command line), not on the web." },
    { id: "build-hook", term: "Build hook", def: "A Dart script at hook/build.dart that the Dart and Flutter tools run when building, to compile or download a package's native code (its native assets). Added in Dart 3.10." },
    { id: "native-asset", term: "Native asset", def: "Machine code a package ships with it, such as a C library, produced by a build hook and bundled into the app by the tools." },
    { id: "platform-channel", term: "Platform channel", def: "A named, asynchronous message line between Dart and the platform side of a plugin (Kotlin, Swift …). MethodChannel and EventChannel are platform channels." },
    { id: "pigeon", term: "Pigeon", def: "A code generator: you describe an API once in Dart, and it writes matching, type-safe channel code for Dart and each platform language." },
    { id: "plugin-registrant", term: "Plugin registrant", def: "A file Flutter generates in the app (GeneratedPluginRegistrant on Android and iOS, generated_plugin_registrant.cc on Linux, dart_plugin_registrant.dart for Dart) that registers every plugin the app depends on at start-up." },
    { id: "example-app", term: "Example app", def: "The small Flutter app in a plugin's example/ folder. It depends on the plugin by path, so you can run and test the plugin on a real device." }
  ],
  search: [
    { title: "M00 · Four kinds of package", url: "learn/00-package-types.html#kinds", text: "dart package flutter package plugin ffi package package_ffi plugin_ffi deprecated template" },
    { title: "M00 · Which template? (try it)", url: "learn/00-package-types.html#try", text: "flutter create --template package plugin package_ffi choose template chooser" },
    { title: "M00 · What each template generates", url: "learn/00-package-types.html#trees", text: "folder tree android ios linux example lib src hook build.dart pigeon messages.g.dart platform interface" },
    { title: "M00 · How Flutter registers plugins", url: "learn/00-package-types.html#registration", text: "GeneratedPluginRegistrant generated_plugin_registrant fl_register_plugins dart_plugin_registrant registerWith pluginClass" },
    { title: "M00 · The package's plugin classes", url: "learn/00-package-types.html#package", text: "BitnetFlutterAiPlugin registration shell jniLibs xcframework ffiPlugin no platform channel" },
    { title: "M00 · Plugin vs FFI package", url: "learn/00-package-types.html#compare", text: "compare plugin_ffi package_ffi build hooks cmake podspec gradle" }
  ]
};
