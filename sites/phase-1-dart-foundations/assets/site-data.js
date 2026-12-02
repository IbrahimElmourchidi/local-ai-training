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
  soon: ["playground", "cheatsheet", "glossary", "capstone", "resources", "level-quiz"],
  modules: [
    { n: 0, slug: "00-welcome", title: "Welcome & the map of the package", subtitle: "Tools, the layers of the package, and how to use this site", level: "beginner", minutes: 20, soon: true },
    { n: 1, slug: "01-futures", title: "Futures & async/await", subtitle: "One thread, many waits: the event loop", level: "beginner", minutes: 45, soon: true },
    { n: 2, slug: "02-streams", title: "Streams", subtitle: "Values that arrive one by one, like tokens from a model", level: "beginner", minutes: 60, soon: true },
    { n: 3, slug: "03-isolates", title: "Isolates", subtitle: "Heavy work off the UI thread", level: "intermediate", minutes: 75, soon: true },
    { n: 4, slug: "04-modern-types", title: "Modern Dart types: class modifiers, records, patterns", subtitle: "Sealed results, tuples without classes, and exhaustive switches", level: "intermediate", minutes: 45, soon: true },
    { n: 5, slug: "05-bytes-utf8", title: "Bytes, UTF-8 and streaming text", subtitle: "Why a token can be half a character", level: "intermediate", minutes: 50, soon: true },
    { n: 6, slug: "06-conditional-imports", title: "One codebase, many platforms: conditional imports", subtitle: "One API, a native file and a web file, chosen at compile time", level: "intermediate", minutes: 40, soon: true },
    { n: 7, slug: "07-errors", title: "Errors and exceptions as part of your API", subtitle: "Exception vs Error, and failures callers can switch on", level: "beginner", minutes: 35, soon: true },
    { n: 8, slug: "08-api-design", title: "Designing a package API", subtitle: "What lib/ exports, what stays in lib/src/, and why", level: "intermediate", minutes: 45, soon: true },
    { n: 9, slug: "09-testing-basics", title: "Testing async Dart code", subtitle: "Tests for futures, streams and fakes, without a real model", level: "intermediate", minutes: 60, soon: true }
  ],
  glossary: [],
  search: []
};
