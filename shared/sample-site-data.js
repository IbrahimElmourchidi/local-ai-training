/* Dummy window.SITE for the design samples in shared/. A real site has
   assets/site-data.js with the same shape (docs/SITE_SPEC.md §3). */
window.SITE = {
  phase: 1,
  slug: "design-sample",
  title: "Dart Foundations for Plugin Authors",
  accent: "#4fa3ff",
  packageVersion: "0.3.0-beta.1",
  packageCommit: "f18e6d7",
  hubUrl: "sample-home.html",
  soon: ["capstone"],   // page keys not built yet (shown as "soon", not linked)
  modules: [
    { n: 0, slug: "00-welcome", title: "Welcome & the map of the package", subtitle: "Tools, the layers of the package, and how to use this site", level: "beginner", minutes: 20 },
    { n: 1, slug: "01-futures", title: "Futures & async/await", subtitle: "One thread, many waits: the event loop", level: "beginner", minutes: 45 },
    { n: 2, slug: "02-streams", title: "Streams", subtitle: "Values that arrive one by one, like tokens from a model", level: "beginner", minutes: 60 },
    { n: 3, slug: "03-isolates", title: "Isolates", subtitle: "Heavy work off the UI thread", level: "intermediate", minutes: 75 },
    { n: 4, slug: "04-modern-types", title: "Modern Dart types", subtitle: "Class modifiers, records and patterns", level: "intermediate", minutes: 45 },
    { n: 5, slug: "05-bytes-utf8", title: "Bytes, UTF-8 and streaming text", subtitle: "Why a token can be half a character", level: "intermediate", minutes: 50 },
    { n: 6, slug: "06-advanced-demo", title: "An advanced module (level demo)", subtitle: "Shows the third level badge", level: "advanced", minutes: 60, soon: true }
  ],
  glossary: [
    { id: "stream", term: "Stream", def: "A sequence of asynchronous events: zero or more data events (or errors), then usually a 'done' event." },
    { id: "async-star", term: "async*", def: "Marks a function as an asynchronous generator. It returns a Stream; each yield adds a value to that stream." },
    { id: "future", term: "Future", def: "A single value (or error) that will be available later." }
  ],
  search: [
    { title: "Streams · await for vs listen", url: "sample-module.html#compare", text: "two ways to consume a stream" },
    { title: "Streams · Producing a stream with async*", url: "sample-module.html#producing", text: "async* yield generator" },
    { title: "Streams · In the real package", url: "sample-module.html#package", text: "BitNetEngineText generate map TokenEvent" }
  ]
};
