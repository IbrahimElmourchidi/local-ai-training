/* Phase 1 site data (docs/SITE_SPEC.md §3). core.js builds the sidebar,
   module lists, search and prev/next from this.
   - A module with soon: true is not built yet: shown as "soon", not linked.
     Remove the flag when its page exists.
   - soon: page keys not built yet (playground, cheatsheet, glossary,
     capstone, resources, level-quiz). Remove a key when its page exists.
   - glossary/search grow as modules are written. */
window.SITE = {
  phase: 1,
  slug: "phase-1-dart-foundations",
  title: "Dart Foundations for Plugin Authors",
  accent: "#4fa3ff",
  packageVersion: "0.3.0-beta.1",
  packageCommit: "f18e6d7",
  soon: ["playground", "cheatsheet", "capstone", "resources", "level-quiz"],
  modules: [
    { n: 0, slug: "00-welcome", title: "Welcome & the map of the package", subtitle: "Tools, the layers of the package, and how to use this site", level: "beginner", minutes: 20 },
    { n: 1, slug: "01-futures", title: "Futures & async/await", subtitle: "One thread, many waits: the event loop", level: "beginner", minutes: 45 },
    { n: 2, slug: "02-streams", title: "Streams", subtitle: "Values that arrive one by one, like tokens from a model", level: "beginner", minutes: 60 },
    { n: 3, slug: "03-isolates", title: "Isolates", subtitle: "Heavy work off the UI thread", level: "intermediate", minutes: 75, soon: true },
    { n: 4, slug: "04-modern-types", title: "Modern Dart types: class modifiers, records, patterns", subtitle: "Sealed results, tuples without classes, and exhaustive switches", level: "intermediate", minutes: 45, soon: true },
    { n: 5, slug: "05-bytes-utf8", title: "Bytes, UTF-8 and streaming text", subtitle: "Why a token can be half a character", level: "intermediate", minutes: 50, soon: true },
    { n: 6, slug: "06-conditional-imports", title: "One codebase, many platforms: conditional imports", subtitle: "One API, a native file and a web file, chosen at compile time", level: "intermediate", minutes: 40, soon: true },
    { n: 7, slug: "07-errors", title: "Errors and exceptions as part of your API", subtitle: "Exception vs Error, and failures callers can switch on", level: "beginner", minutes: 35, soon: true },
    { n: 8, slug: "08-api-design", title: "Designing a package API", subtitle: "What lib/ exports, what stays in lib/src/, and why", level: "intermediate", minutes: 45, soon: true },
    { n: 9, slug: "09-testing-basics", title: "Testing async Dart code", subtitle: "Tests for futures, streams and fakes, without a real model", level: "intermediate", minutes: 60, soon: true }
  ],
  /* Keep in step with glossary.html (same ids, same definitions). */
  glossary: [
    { id: "ffi", term: "dart:ffi", def: "The Dart library for calling C functions and using native memory from Dart. Available on native platforms (mobile, desktop, command line), not on the web." },
    { id: "isolate", term: "Isolate", def: "A Dart worker with its own memory and its own event loop. Isolates can't see each other's variables; they talk by sending messages." },
    { id: "llama-cpp", term: "llama.cpp", def: "An open-source C/C++ library that runs language models. Microsoft's bitnet.cpp, used by this package, is based on it." },
    { id: "package", term: "Package", def: "A folder of Dart code with a pubspec.yaml file. Apps and other packages depend on it and import its lib/ files." },
    { id: "plugin", term: "Plugin", def: "A package that also contains platform-specific code (for Android, iOS, Linux, the web …) next to its Dart code." },
    { id: "sdk", term: "SDK", def: "Software development kit: the tools you build with. The Flutter SDK includes the full Dart SDK." },
    { id: "stream", term: "Stream", def: "A sequence of values that arrive over time, one by one, usually followed by a done event." },
    { id: "token", term: "Token", def: "A small piece of text (a word, part of a word, or a symbol). A language model reads and produces text one token at a time." },
    { id: "wasm", term: "WebAssembly (WASM)", def: "A compact binary format that browsers run at near-native speed. C and C++ code can be compiled to it." },
    { id: "future", term: "Future", def: "An object for one value (or error) that will be available later. An async function returns one; await waits for it." },
    { id: "event-loop", term: "Event loop", def: "The loop that runs Dart code: it takes one piece of work from a queue (microtasks first, then events such as timers, I/O and taps), runs it to the end, then takes the next." },
    { id: "microtask", term: "Microtask", def: "A small job on the microtask queue. The event loop runs every waiting microtask before it takes the next event." },
    { id: "completer", term: "Completer", def: "A dart:async object that creates a Future you complete yourself later, with complete(value) or completeError(error). Used to turn callbacks into futures." },
    { id: "jank", term: "Jank", def: "Visible stutter in an app's UI, caused by frames that took too long to build (about 16 ms each at 60 frames per second)." },
    { id: "async-star", term: "async*", def: "Marks a function as an asynchronous generator. It returns a Stream; each yield adds one value. The body starts when the stream is listened to." },
    { id: "subscription", term: "StreamSubscription", def: "The handle returned by Stream.listen. Use it to pause, resume or cancel your listening." },
    { id: "stream-controller", term: "StreamController", def: "An object that makes a stream you feed by hand: add data or errors, then close() it. Its onListen and onCancel callbacks tell you when to start and stop work." },
    { id: "broadcast-stream", term: "Broadcast stream", def: "A stream that allows any number of listeners. Each listener only gets events added after it started listening." },
    { id: "backpressure", term: "Backpressure", def: "Letting a slow consumer slow down the producer, instead of piling up unread values. With Dart streams: pause the subscription; an async* producer waits at yield." }
  ],
  search: [
    { title: "M00 · Set up your tools", url: "learn/00-welcome.html#setup", text: "flutter --version dart --version flutter doctor -v install sdk" },
    { title: "M00 · Your first Dart program", url: "learn/00-welcome.html#first-program", text: "dart create -t console dart run bin lib test pubspec.yaml" },
    { title: "M00 · The map: from a tap to the CPU", url: "learn/00-welcome.html#layers", text: "layers session engine isolate ffi c bridge llama.cpp cpu web worker wasm" },
    { title: "M00 · Where each phase fits", url: "learn/00-welcome.html#phases", text: "phases overview course plan" },
    { title: "M00 · How to use this site", url: "learn/00-welcome.html#this-site", text: "notes progress search glossary simulation" },
    { title: "M00 · The package's public API file", url: "learn/00-welcome.html#package", text: "lib/bitnet_flutter_ai.dart export hide src" },
    { title: "M01 · The event loop", url: "learn/01-futures.html#event-loop", text: "single thread one at a time event loop" },
    { title: "M01 · async and await", url: "learn/01-futures.html#async-await", text: "async function returns future await runs until first await" },
    { title: "M01 · Microtask queue vs event queue", url: "learn/01-futures.html#queues", text: "scheduleMicrotask timer order print order" },
    { title: "M01 · Errors in async code", url: "learn/01-futures.html#errors", text: "try catch await unhandled exception unawaited" },
    { title: "M01 · Future.wait and timeout", url: "learn/01-futures.html#several", text: "Future.wait parallel timeout TimeoutException" },
    { title: "M01 · Completer", url: "learn/01-futures.html#completer", text: "Completer callback to future complete completeError" },
    { title: "M01 · Heavy work blocks the UI", url: "learn/01-futures.html#blocking", text: "jank frame 16 ms busy loop isolate" },
    { title: "M02 · await for and listen", url: "learn/02-streams.html#consume", text: "read consume stream await for listen onError onDone" },
    { title: "M02 · async* and yield", url: "learn/02-streams.html#produce", text: "generator async* yield body starts on listen" },
    { title: "M02 · Cancel a stream", url: "learn/02-streams.html#walkthrough", text: "cancel break subscription finally producer stops" },
    { title: "M02 · StreamController", url: "learn/02-streams.html#controller", text: "StreamController onListen onCancel close sync" },
    { title: "M02 · Single-subscription vs broadcast", url: "learn/02-streams.html#single-broadcast", text: "already been listened to broadcast asBroadcastStream" },
    { title: "M02 · Errors, pause, map, where, take", url: "learn/02-streams.html#errors-cancel", text: "error pause resume backpressure map where take transform" }
  ]
};
