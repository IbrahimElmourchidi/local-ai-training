# Session 2026-12-02 #03 — Shared design system

- Agent/model: Claude Code (Opus 5.5)
- Goal (extended after approval: scaffold Phase 1 + hub): build `shared/` (core.css, core.js, page skeleton, sample module page
  with every component, Notes panel with Markdown export) and serve it for
  design approval (HANDOVER next steps 1–2).

## Done
- `shared/core.css`: tokens (dark default + light), layout (sticky top bar,
  sidebar that becomes a drawer below 1024px, right rail ≥1280px), all
  components, home/index pieces, reduced motion, print.
- `shared/core.js`: generated chrome from `window.SITE`; code highlighting +
  `data-hl` + file header + copy (clipboard API with execCommand fallback);
  ARIA tabs with arrow keys; stepper driving a widget's `render(state)`
  (Back/Next/Play/Restart, "All steps as text"); quiz with per-option
  explanations, score saved to progress; glossary tooltips; search palette;
  theme toggle; progress + complete button; Notes panel (selection button
  "✎ Note", `n` key, top-bar button, "Report a problem" prefill, this page /
  all pages, delete, Copy for chat, Download .md, include-exported).
- `shared/sample-module.html` (every component; real package excerpt from
  `lib/src/engine/bitnet_engine.dart`, extension `BitNetEngineText`, read
  at `f18e6d7`), `sample-home.html`, `page-skeleton.html`,
  `sample-site-data.js`, `sample-widgets.js`; `shared/README.md` rewritten
  as a usage cheat sheet.
- Tested in headless Chrome (CDP script in the scratchpad), both `file://`
  and `python3 -m http.server`: no console errors; all components render
  and work; notes export matches the inbox format (multi-line notes
  indented, selected text quoted); contrast ≥4.5:1 for every measured text
  pair in both themes; no horizontal overflow at 375px; drawer opens and
  moves focus.
- D-010 added; SITE_SPEC §6 points to the final tokens; feedback/README
  mentions the export's header comment line.

### After design approval (same session)
- User approved the design ("ok, design approved"). D-011.
- core.js/core.css: "coming soon" state: `soon: true` on a module or a key
  in `SITE.soon` renders it unlinked with a "soon" tag (sidebar, cards, top
  nav, prev/next); soon modules are left out of search. Sample data shows it.
- Phase 1 scaffolded: `index.html` (home), `learn/index.html`,
  `assets/site.css` (accent `#4fa3ff`), `assets/site-data.js` (10 modules,
  all `soon`; 6 page keys `soon`), `assets/widgets/` (empty), README;
  `tools/sync-shared.sh` run.
- `sites/index.html` hub: self-contained, phase 1 linked, 2–7 "coming later".
- Checked: `tools/check_links.py` OK; headless Chrome on file:// for hub,
  home, learn index: no console errors, no overflow at 375px, text
  contrast ≥5.4:1 in both themes (hub badge number darkened from 4.38).
- Package still at `0.3.0-beta.1` @ `f18e6d7`.

### Module 00 (same session, user asked "create module 00")
- `learn/00-welcome.html`: setup (versions, `flutter doctor`), first console
  app, the layer map, where each phase fits, how to use the site; package
  excerpts from `lib/bitnet_flutter_ai.dart` (doc comment quick start, lines
  15–32 exports) and `example/lib/main.dart` (lines 473–480, dedented);
  4 mistakes, 2-part exercise, 6-question quiz.
- Widgets: `assets/widgets/layer-map.js` (13-step "follow one prompt"
  stepper, native and web columns), `package-explorer.js` (18 folders →
  what they hold + which phase teaches them). Styles in `assets/site.css`.
- `glossary.html` (static, D-012) with 9 terms; `SITE.glossary` and 6
  search entries; M00 `soon` flag and the `glossary` soon key removed.
- Shared: `.glossary` styles in core.css (synced).
- CONTENT_GUIDE §6 quiz JSON example corrected to the shape core.js reads
  (`t`/`ok`, HTML text).
- Exercise run for real: `dart create -t console hello_dart`, `dart run`
  ("Hello world: 42!", then "hello"), `dart analyze` (unused-import warning,
  then "No issues found!"), wrong-folder error text captured; grep for
  `class BitNetEngine` → `lib/src/engine/bitnet_engine.dart:221`.
  Dart 3.14.0, Flutter 3.50.1, Linux. `flutter doctor --help` checked for `-v`.
- Checks: check_links OK (5 pages); headless Chrome file:// and http: no
  console errors, all 13 steps render, explorer works, every text node
  ≥4.5:1 in both themes, no overflow at 375px. Design-hook low-contrast
  flags on 00-welcome.html are the CSS-variable false positive; scoped
  ignore added with the measurement.

#### Sources checked (M00)
- https://dart.dev/tools/dart-create (templates, console is default)
- https://dart.dev/tools/dart-run (no-arg form runs bin/<package>.dart)
- https://docs.flutter.dev/reference/flutter-cli (`flutter doctor`)
- https://dart.dev/get-dart ("Flutter SDK … includes the full Dart SDK")
- https://github.com/microsoft/BitNet ("based on the llama.cpp framework")
- https://dart.dev/language/concurrency, https://dart.dev/language/isolates
  (own memory, own event loop, message passing)
- https://dart.dev/interop/c-interop (dart:ffi calls C on native platforms)
- Package files read at f18e6d7: lib/bitnet_flutter_ai.dart,
  lib/src/engine/{bitnet_engine,engine_native,engine_web,generation_options}.dart,
  lib/src/session/bitnet_session.dart, lib/src/exceptions/bitnet_exception.dart,
  lib/src/model/bitnet_model_info.dart, native/bitnet_bridge.h,
  native/CMakeLists.txt, web/bitnet_worker.js, README (Requirements,
  Architecture, Web, Prism), example/lib/main.dart.
- Noticed, not used: `web/bitnet_worker.js` says a plain worker needs no
  COOP/COEP headers, while the README's platform table says web "Requires
  COI headers". Check when writing Phase 5 M06.

## Files changed
- shared/core.css, core.js, page-skeleton.html, sample-module.html,
  sample-home.html, sample-site-data.js, sample-widgets.js, README.md
- docs/ROADMAP.md, docs/DECISIONS.md, docs/SITE_SPEC.md, feedback/README.md
- .gitignore (design hook cache), .impeccable/config.json (two scoped
  low-contrast ignores for the samples: the static scanner can't resolve CSS
  variables; real contrast was measured and passes)

## Sources checked
- No new facts taught (sample content is placeholder). Dart claims used in
  the sample (async* returns a Stream, body starts on listen, `map` returns
  a new stream) are standard; they must be verified against dart.dev when
  the real M02 is written.

## Learner notes processed
- none (inbox empty, no notes in chat)

## Lessons applied
- none active yet

## Problems / surprises
- A CSS header comment contained the path `sites/*/assets/core/`; its `*/`
  closed the comment and the leftover text swallowed the whole `:root`
  token rule (layout collapsed to one column). Fixed; rule added to
  shared/README.
- Headless Chrome needs focus emulation for clipboard writes and focus
  events; with it, copy and tooltips work.
- Design lint flagged side-bar accent borders (callouts, "Why this
  matters" card): replaced with a tinted full border + tinted background
  (type still shown by the title icon). Text contrast re-measured ≥12:1.
- Lowered-contrast tokens raised: light `--ok` → `#137a51`, `--syn-com` in
  both themes.

## Not finished
- M00 waiting for the user's review; M01–M09 not written.

## Next
- User reviews M00 (notes → NOTES.md). Then M01 Futures & async/await.
