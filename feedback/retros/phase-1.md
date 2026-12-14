# Phase 1 retrospective — Dart Foundations for Plugin Authors

- Date written: 2026-12-14 (session 07)
- Phase built over sessions: 01–06 (2026-12-01 to 2026-12-12)
- Modules: 10 · pages: 10 modules + home, learn index, glossary, 3 appendix
  pages (playground, cheat sheet, level quiz, resources and capstone are
  deferred, D-016)

## 1. Notes in numbers

| Type | Count | per 10 modules | Previous phase per 10 |
|---|---|---|---|
| error | 0 | 0 | — (first phase) |
| unclear | 1 (N-004) | 1 | — |
| too-hard / too-easy / too-long | 0 | 0 | — |
| missing | 3 (N-005, N-006, N-007) | 3 | — |
| design / widget | 2 (N-002, N-003) | 2 | — |
| idea / process | 2 (N-001, N-008); N-007 was also an idea | 2 | — |
| **Total** | **8** | **8** | — |

Priorities: P1 2 (N-002, N-008), P2 4, P3 2. All 8 are `applied`.

Open notes carried forward: none. The user reviewed M00–M09 and A1–A3 on
2026-12-14 and had no further notes.

## 2. What worked (keep doing)

- **Zero `error` notes.** Quoting the package exactly, with a mechanical
  quote check, and verifying facts against the official docs kept the
  content correct.
- **Learner questions became appendix pages** (A1–A3, D-013). Side topics
  were answered in depth without making the modules longer.
- **Real measurements** with the package's own real-model tests (A2, M00)
  instead of invented numbers.
- **Notes recorded first, in the user's words**, then acted on: nothing was
  lost, and each note produced a rule where it applied (L-001…L-004).

## 3. What didn't (stop or change)

- **Package drift cost two whole sessions** (05 and 06) of re-checking.
  Change: re-run the quote-check script at the start of every session
  where the package moved, so drift is caught early and the fix stays
  small. Keep the script in `tools/` so it isn't rebuilt each time (see
  §5).
- **Site pages came after the modules and are still unbuilt**
  (playground, cheat sheet, level quiz, resources, capstone). The N-002
  confusion came from showing them before they existed. Change for Phase 2:
  build the playground and the cheat sheet together with the modules
  (add each widget and its cheat-sheet lines when the module is done), so
  the phase doesn't end with a backlog.
- **One `unclear` note (N-004)** came from a one-line simplification ("turns
  chat history into one prompt string") that hid the real behaviour.
  Simplify only when the simple version is still true.

## 4. Lessons added or changed this phase

| Lesson | Change |
|---|---|
| L-001 | Added (N-001): state the full phase time. Still true; stays active (process rule, not a page rule). |
| L-002 | Added (N-002): unbuilt things look unbuilt; preview URLs must work. Still true; stays active. |
| L-003 | Added (N-007): side topics go to an appendix. Already folded into SITE_SPEC §4b and D-013. |
| L-004 | Added (N-008): match the newest package code, committed or not. Already folded into AGENTS.md §3 and D-015. |

## 5. Concrete changes for the next phase

- **Curriculum changes** (`curriculum/phase-2-flutter-plugins.md`; anchors
  re-checked against `b462203`):
  - M00: the iOS `GeneratedPluginRegistrant.m` is on disk but not in git
    (generated, ignored); anchor on the tracked Linux
    `generated_plugin_registrant.cc/.h` and show the iOS one only as
    "what Flutter generates".
  - M01: the pubspec declares plugin platforms for android, ios and linux
    only. Web works through conditional imports, not a `web:` plugin
    entry; say so.
  - M04: `plugin_platform_interface` is still a dependency, and nothing in
    `lib/` imports it (confirmed at `b462203`).
  - M05: add the 0.4.0 storage code: `ChatStore` with `FileChatStore`
    (write to a temp name, then rename, with the Windows delete-first
    case) and `LocalStorageChatStore` on web; `getApplicationSupportDirectory`
    in `chat_store_default_flutter.dart`, besides `cache_location_io.dart`.
  - M06: add the cases `model_cache.dart` handles now: 416 on resume (the
    `.part` is already complete), 200 (server ignored `Range`), and a 206
    at the wrong offset (drop the `.part`).
  - M00 (found while writing it, Flutter 3.50.1): `plugin_ffi` is
    deprecated in favour of `package_ffi` (build hooks); the module is now
    "Packages, plugins and FFI packages" and teaches both styles.
  - M02/M03: the `plugin` template now generates Pigeon code behind a
    platform interface instead of a hand-written `MethodChannel`.
  - All modules: side topics go to `appendix/` (L-003).
- **Spec / shared component changes:** none needed.
- **Process changes:**
  - Keep the quote checker in the repo (`tools/quotecheck.py`), run it at
    the start of every session where the package moved, and before calling
    a module done.
  - Build the playground and cheat-sheet entries with each module (see §3).

## 6. Learner's own verdict

> I have finished review phase 1 and didn't find any notes

## 7. Gate checklist

- [x] All P1/P2 notes applied or deferred by the user (all 8 applied)
- [x] LESSONS.md reviewed, rules folded into guides where stable (L-003,
      L-004 folded; L-001, L-002 stay active process rules)
- [x] Next phase curriculum revised (§5)
- [x] User said to start the next phase (2026-12-14: "lets work on chapter
      2 Flutter Plugin Development")
