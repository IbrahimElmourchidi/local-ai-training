# Learner notes register

Every note the user shares, newest at the bottom. Procedure:
`feedback/README.md`. Never delete entries; close them with a status.

Statuses: `open` → `in-progress` → `applied` | `deferred` (user agreed) |
`wontfix` (user agreed, reason given).

## Summary

| ID | Date | Where | Type | Scope | Prio | Status | Lesson |
|---|---|---|---|---|---|---|---|
| N-001 | 2026-12-02 | reports / roadmap | process | global | P2 | applied | L-001 |
| N-002 | 2026-12-02 | Phase 1 top bar (all pages) | design | global | P1 | applied | L-002 |
| N-003 | 2026-12-02 | Notes panel (all pages) | widget | global | P2 | applied | — |
| N-004 | 2026-12-02 | learn/00-welcome.html#layers | unclear | local | P2 | applied | — |
| N-005 | 2026-12-02 | learn/00-welcome.html#whole-chat → appendix A2 | missing | local | P3 | applied | L-003 |
| N-006 | 2026-12-02 | package (why Flutter?) → appendix A3 | missing | local | P3 | applied | L-003 |
| N-007 | 2026-12-02 | learn/00-welcome.html#setup → appendix A1 | missing + idea | global | P2 | applied | L-003 |
| N-008 | 2026-12-12 | package updates (process) | process | global | P1 | applied | L-004 |
| N-009 | 2026-12-14 | Phase 2 (process) | process | local | P2 | applied | — |
| N-010 | 2026-12-14 | all sites (reading on a tablet) | idea + process | global | P2 | applied | — |

### N-001 — Give the full phase time estimate
- date: 2026-12-02 · source: chat (after the M00–M09 report)
- where: end-of-work reports; `docs/ROADMAP.md` (process)
- user's words:
  > NEXT time add full phase time estimage
- type: process · scope: global · priority: P2
- action: Read as the learner's total time for a whole phase (sum of module
  minutes + capstone). Added a "Learner time" column to the ROADMAP overall
  table for all 7 phases (module sums from the curricula + capstone); every
  report that covers a phase's modules now states the phase total. Rule L-001.
- files: docs/ROADMAP.md, feedback/LESSONS.md
- lesson: L-001
- status: applied
- closed: 2026-12-02 (session 03)

### N-002 — Playground, cheat sheet, glossary, capstone "not working"
- date: 2026-12-02 · source: chat
- where: sites/phase-1-dart-foundations top bar (every page)
- user's words:
  > why playground and cheat sheet , glossary, capstone are not worknig?
- type: design · scope: global · priority: P1
- action: Two causes. (1) Playground, cheat sheet and capstone are not built
  yet: the top bar rendered them as normal-looking links with no href and no
  "soon" mark, so they looked broken. Top-bar items for unbuilt pages now show
  a visible "soon" tag, muted style and a "Coming soon" tooltip (shared/core.js
  + core.css, synced). (2) The glossary is built, but port 8000 was still
  served by the old design-sample server in `shared/` from the design review,
  so `cd sites && python3 -m http.server 8000` could not start and the URL I
  gave returned 404. Stopped it; port 8000 now serves `sites/`.
  Below 1440px the top bar drops the "Ctrl K" hint and tightens link
  padding to make room; at 1024px the site name is still shortened with "…".
- files: shared/core.js, shared/core.css, sites/phase-1-dart-foundations/assets/core/*
- lesson: L-002
- status: applied
- closed: 2026-12-02 (session 03)

### N-003 — Saved notes can't be edited
- date: 2026-12-02 · source: chat
- where: Notes panel (shared/core.js, every page)
- user's words:
  > when save a note I can't edit it
- type: widget · scope: global · priority: P2
- action: The panel only had delete. Each saved note now has "✎ Edit": the
  text opens in place with Cancel / Save changes (Ctrl/⌘+Enter saves, Esc
  cancels, an empty note is refused). An edited note shows "edited <date>";
  if it was already exported it becomes "new" again and exports with an
  `edited:` line (documented in feedback/README.md). Tested in headless
  Chrome: save, edit, keyboard, cancel, export, both themes, 375px.
- files: shared/core.js, shared/core.css, sites/phase-1-dart-foundations/assets/core/*, feedback/README.md
- lesson: —
- status: applied
- closed: 2026-12-02 (session 03)

### N-004 — "turns chat history into one prompt string": is all history resent each time?
- date: 2026-12-02 · source: chat
- where: sites/phase-1-dart-foundations/learn/00-welcome.html#layers (module p1-m00)
- user's words:
  > I have a question:
  > learn/00-welcome.html#layers
  > “BitNetSession keeps the chat history and turns it into one prompt string in the format the model expects.”
  > what does this point means? so we send all the chat history with the new message every time? this felt ambigous
- type: unclear · scope: local · priority: P2
- answer (checked in the package @ f18e6d7): yes. `BitNetSession.chat()`
  adds the message to `_history` and rebuilds the whole prompt with
  `_template.format(_history, _systemPrompt)` every turn
  (`lib/src/session/bitnet_session.dart` `_fitChatPrompt`). Two things limit
  the cost: `bn_prompt` (`native/bn_core.inc`) keeps the longest common token
  prefix in the KV cache and only prefills the rest (web uses the same file
  via bitnet_bridge.cc); and history is capped at `maxHistoryTurns = 12`,
  dropping the oldest turns when the prompt wouldn't leave room for the reply.
- action: Rewrote the layer-2 bullet in plain words and added the section
  `#whole-chat` "Does the session send the whole chat every time?" with the
  two real prompts for a two-message chat (generated by running the package's
  `_formatBitnetLabeled` code with Dart 3.14.0; turn 1 is a prefix of turn 2),
  the new part highlighted, prefix reuse and the 12-entry cap. Search entry
  added. Tested: both themes, 375px, no console errors, links OK.
- files: sites/phase-1-dart-foundations/learn/00-welcome.html, assets/site.css, assets/site-data.js
- lesson: —
- status: applied
- closed: 2026-12-02 (session 03)


### N-005 — How do big AI services keep the chat history? Vectors?
- date: 2026-12-02 · source: chat
- where: follow-up to N-004 (learn/00-welcome.html#whole-chat, BitNetSession)
- user's words:
  > I think the frontier AI models are using somethig like vectors (I am not sure) to keep the history? what does big AI like glm, deepseek do to manage the session?
- type: missing · scope: local · priority: P3
- action: answered in chat (stateless chat APIs resend the full message list;
  server-side prefix/KV caching; the KV cache is the "vectors"; app-level
  memory via summaries or embedding search). Page change deferred: the user
  asked to pause tutorial edits and focus on the BitNetSession issue. Candidate
  home: a later phase module on KV cache / sessions.
- update 2026-12-02: tutorial edits resumed; answered as appendix entry A2
  `appendix/chat-history-at-scale.html` (stateless APIs, DeepSeek/Z.ai
  caching, vLLM/SGLang, MLA, summaries, embeddings, comparison with the
  package and the measured reuse), linked from M00 #whole-chat; glossary
  terms KV cache, Embedding. Sources verified (listed on the page).
- files: sites/phase-1-dart-foundations/appendix/chat-history-at-scale.html,
  learn/00-welcome.html, glossary.html, assets/site-data.js
- lesson: L-003
- status: applied
- closed: 2026-12-02 (session 04)


### N-006 — Why does the package depend on Flutter? Dart-only support?
- date: 2026-12-02 · source: chat
- where: reference package (BitNetSession issue work), not a page
- user's words:
  > ok, before plan the fix I want to understand why the package uses flutter_foundation? can we make the package avalable for dart only apps as well?
- type: missing · scope: local · priority: P3
- action: answered in chat after a test on a scratch copy (foundation is only
  used for @immutable/@visibleForTesting, which come from package:meta; real
  Flutter ties are path_provider, rootBundle, jni_flutter and the plugin's
  native build). Page change deferred (tutorial edits paused).
- update 2026-12-02: still deferred on purpose. The package is about to be
  split into a pure-Dart core + Flutter plugin (package-work handover, Part
  B); an appendix written now would be out of date. Write it (as an appendix
  entry) once that lands.
- update 2026-12-03: the package's 0.4.0-beta.1 (`26ad440`) added
  `lib/bitnet_core.dart` (a Flutter-free entry file) rather than a separate
  package. Tested: a plain Dart app installs and runs it with the Dart that
  ships in Flutter; a standalone Dart SDK refuses it ("requires the Flutter
  SDK"). Written up as appendix A3, linked from M00 and M08.
- files: sites/phase-1-dart-foundations/appendix/dart-without-flutter.html,
  learn/00-welcome.html#package, learn/08-api-design.html#package,
  learn/06-conditional-imports.html#flutter-flag
- lesson: L-003
- status: applied


### N-007 — Why Dart 3.14 / Flutter 3.50 minimum? Put side topics in an appendix
- date: 2026-12-02 · source: site-export (inbox/processed/2026-12-02-site-export.md)
- where: sites/phase-1-dart-foundations/learn/00-welcome.html#setup (module p1-m00)
- user's words:
  > selected: "Dart 3.14 and Flutter 3.50,"
  > why the package restrict using this at least version. what feature exist in this version doesn't exist in the previous versions. I think we should add an explanation for something like this in an appendix. then the reader can check it if he wanted without been deviated by not a core idea. and in the appendix we can discuss this not core idea in more details
- type: missing + idea · scope: global · priority: P2
- answer (checked): the package raised its minimum from Dart ^3.5 /
  Flutter >=3.24 (0.2.0-beta.1) to ^3.14 / >=3.50 in 0.3.0-beta.1, the
  release that moved device queries from a MethodChannel to JNIgen /
  objective_c and the example to Flutter 3.50's Android toolchain. Measured:
  dependencies need at most Dart 3.10 / Flutter 3.38; analyzing a copy with a
  lower minimum gives 0 errors at ^3.13 (2 trailing commas that dart format
  adds at language >=3.13 in JNIgen output below that; a wildcard `_`
  below 3.7). Nothing 3.14-only is used. 3.14 is the tested version.
- action: new appendix system (D-013, SITE_SPEC §4b, L-003): shared
  core.js/core.css (sidebar section, breadcrumb, search, index list,
  `callout side`), synced; `appendix/index.html`;
  `appendix/sdk-versions.html` (A1) with real pub/analyzer output and
  sources; side-topic callout in M00 #setup; glossary terms SDK constraint,
  Language version. Tested: both themes, 375px, file://, no console errors,
  contrast >=4.5:1, links OK.
- files: shared/core.js, shared/core.css, sites/phase-1-dart-foundations/
  appendix/*, learn/00-welcome.html, glossary.html, assets/site-data.js,
  docs/SITE_SPEC.md, docs/DECISIONS.md, feedback/LESSONS.md
- lesson: L-003
- status: applied
- closed: 2026-12-02 (session 04)

(The same export also carried the N-004 note, unchanged: already recorded and applied.)

### N-008 — Follow the newest package code, committed or not
- date: 2026-12-12 · source: chat (session 06, while updating Phase 1)
- where: process: how a site follows the reference package (D-014)
- user's words:
  > we should match the most recent version no matter the number of commits
- type: process · scope: global · priority: P1
- action: Read as: a site matches the package as it is on disk now, also
  when the newest work is not committed (here: uncommitted "Memory for long
  chats" on top of `26ad440`). New decision D-015 amends D-014: the site
  records the commit plus "working tree" and a checksum of the uncommitted
  changes; the footer shows it. Rule L-004. Phase 1 is updated to the
  current working tree in this session.
- files: docs/DECISIONS.md, feedback/LESSONS.md, AGENTS.md §3,
  sites/phase-1-dart-foundations/*
- lesson: L-004
- status: applied
- closed: 2026-12-12 (session 06)

---

### N-009 — Finish all of Phase 2, not one module per session
- date: 2026-12-14 · source: chat (session 07, after M00)
- where: process: how many modules a session builds
- user's words:
  > thankes, please finish all phase 2 lessons not just the first one
- type: process · scope: local · priority: P2
- action: Wrote M01–M08 in this session, in order, each to the definition of
  done (anchors read at b462203, facts checked against docs and SDK/package
  source, exercises run, widget, quiz with explanations, quote/link/browser
  checks). Also built the playground, the cheat sheet and the full glossary
  (34 terms). Capstone, level quiz and resources remain `soon`.
- files: sites/phase-2-flutter-plugins/learn/01…08, playground.html,
  cheatsheet.html, glossary.html, assets/{site-data.js,site.css,widgets/*},
  docs/ROADMAP.md
- lesson: —
- status: applied
- closed: 2026-12-14 (session 08)

---

### N-010 — Read and take notes on a tablet, offline
- date: 2026-12-14 · source: chat (session 09, after Phase 2 M01–M08)
- where: all sites; how the learner reads (process)
- user's words:
  > thanks, now I want to be able to read and take notes on my tablet without internet. can you build to me a flutter app / android app and give me the apk? (use a subfolder in the project folder)
- type: idea + process · scope: global · priority: P2
- action: Built `reader_app/` (Flutter, Android): bundles `sites/` and shows
  it in a WebView, offline (no INTERNET permission); notes kept in the
  WebView's localStorage, also across app updates. Shared core: the "✎ Note"
  button follows touch selection (selectionchange); in the app, Copy goes
  through the system clipboard and "Download .md" becomes "Share…". Tested
  on an Android 11 emulator (long-press → Note → panel, copy, share sheet,
  reopen on last page, web links → browser). D-017. APK:
  `reader_app/dist/localai-tutorials.apk` (rebuild: `tool/build_apk.sh`).
- files: reader_app/**, shared/core.js (+ synced copies), AGENTS.md,
  docs/DECISIONS.md
- lesson: —
- status: applied
- closed: 2026-12-14 (session 09)

<!-- Entry template — copy below this line for each note

### N-000 — <short title>
- date: YYYY-MM-DD · source: chat | inbox/<file> | site-export
- where: sites/phase-1-dart-foundations/learn/02-streams.html#broadcast (module p1-m02)
- user's words:
  > exact text of the note
- type: unclear · scope: local · priority: P2
- action: what will be / was changed, and why
- files: sites/…/learn/02-streams.html
- lesson: L-000 (if global) or —
- status: open
- closed: YYYY-MM-DD (session NN)

-->
