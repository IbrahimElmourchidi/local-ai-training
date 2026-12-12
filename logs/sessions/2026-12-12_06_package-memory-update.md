# Session 06 — 2026-12-12 — Phase 1 follows the package's "Memory for long chats"

Agent: Claude Code (Opus 5.5). The user asked to update Phase 1 because the
package code had changed; first a plan only, then "ok, please update the
site". Nothing was pushed.

## The package change

No new commit: `HEAD` is still `26ad440` (0.4.0-beta.1). The working tree has
uncommitted changes in 9 files (`CHANGELOG.md`, `README.md`,
`bin/bitnet_chat.dart`, `example/lib/main.dart`, `example/pubspec.lock`,
`lib/src/session/bitnet_session.dart`, `test/extract_test.dart`,
`test/session_lifecycle_test.dart`, `test/support/fake_engine.dart`) and two
new tests (`test/session_memory_test.dart`,
`test/session_memory_real_test.dart`).

- SHA-256 of `git diff HEAD` followed by the two untracked test files:
  `4e107ff8c1670618d4061d261ce32494e4a7a3603397757ae0276371ed954e34`
  (D-015).
- CHANGELOG "Memory for long chats": compaction between turns
  (`compactAtFraction` 0.8), recall (`recallExchanges`, BM25 over the
  transcript), `ChatMessage.id` / `interrupted`, facts listed from the chat's
  warm cache in the user's words, `whenIdle()`, `attachEngine(…, prewarm:)`
  returning `bool`, CLI `--recall`, `--compact-at`, `/recalled`.

## Learner note

- **N-008** (process): "we should match the most recent version no matter
  the number of commits". Applied: D-015 (amends D-014), L-004, AGENTS.md §3.
  `SITE.packageCommit` = `26ad440 + uncommitted changes (2026-12-12)`.

## How the pages were checked

- **Quotes, mechanically.** New script (scratchpad `tools/quotecheck.py`):
  every line of every `<pre data-file>` block must exist in the current
  package file. Hits before fixing: M02 (`reply.write` → `f.reply.write`),
  M09 (FakeEngine gained `optionsSeen`). After: 38 blocks, all real-package
  lines found (the rest are the learner's own exercise files and the M00
  doc-comment quote).
- **Claims, by reading** the whole session diff, then grepping pages for
  changed APIs: M00 (when a block is dropped; the facts example), A2
  (summaries, memory, table), A3 (import graph), package explorer, A1.
- **Import graph** of `bitnet_core.dart` (plain Dart): 19 files (was 17; the
  session now imports `rag/bm25.dart` and `rag/knowledge_source.dart`),
  still only `dart:` libraries, `package:ffi`, `package:meta`.
- **A1 analyzer re-run** (copy, lowered `sdk`, `flutter pub get`,
  `dart analyze lib`, Dart 3.14.0): ^3.5 → 8 errors, ^3.7 → 6,
  ^3.8 and ^3.12 → 2, ^3.13 → 0. New: null-aware elements at
  `bitnet_session.dart` 1117 (plus follow-on "element type 'String?'") and
  1309 (`'id': ?_turnIds[t]`).
- **Real model** (BitNet 2B-4T, Linux, `flutter test` on a copy of
  `git ls-files -co --exclude-standard`, package `.so` files read in place):
  - `session_memory_real_test.dart` (all 3 passed):
    - facts, Sara: 4 facts in 8.4 s, PromptStats(320 tokens, 271 reused):
      "My name is Sara." / "I earn 4,200 dollars a month after tax." /
      "My rent is 1,300 dollars." / "I want to buy a car in two years.";
      answers from facts alone correct. Omar: 5 facts, 203 of 252 reused,
      "I live in Cairo with my wife and two kids." kept. The old fresh-prompt
      method this run kept Cairo too (CHANGELOG says it once lost it), and
      for Sara copied a question as a "fact".
    - compaction, 22 long messages: `compactAtFraction: null` → message 21
      first text after 39.5 s (2,216 tokens, 17 reused); default 0.8 →
      compacted after reply 16 in 40.0 s between turns, slowest first text
      6.0 s, message 17 reused 1,859 of 2,011. (CHANGELOG: 69.3 s / 8.8 s /
      1,978 of 2,130; times vary by machine.)
    - recall: with `recallExchanges: 2` "Your dog, Biscuit, is four years
      old."; with 0 "…I can't determine your dog's age."
  - `session_reuse_test.dart`: "chat prompt KV reuse" same as session 05
    (14–16 per message; 182 and 173 once per block; 14 after chat B).
    "summary of dropped turns keeps facts": with facts "Your name is Sara.",
    without "…I don't have the ability to provide your name." Facts now
    include junk lines "I have no specific financial goals mentioned." /
    "I have no decisions made about my finances."
    **"cache slots … eviction when full" FAILED** (`evictions` 0, line
    229); see "Found in the package".
  - Fake-engine suites (`session_memory_test`, `session_lifecycle_test`,
    `extract_test`): 43 passed.

## Found in the package (read-only, not changed)

- **Bug: between-turns compaction uses the session's options, not the
  turn's.** `_maintain` builds its budget from `options` (default
  `maxNewTokens` 512), while `chat(…, options:)` may pass another reply
  length. With a 512-token context the budget is 0, so every reply compacts
  the window to its last exchange and `contextUsage` reports `/ 0 tokens`.
  Reproduced with a fake engine (context 512, per-call `maxNewTokens: 40`,
  4 messages): history 2 entries with 0.8, 8 with `null`. This is why
  `session_reuse_test.dart` "eviction when full" now fails (prompts stay
  ~80 tokens, nothing overflows).
- `ChatMessage`'s constructor is no longer `const` (needed for the default
  id): breaking for callers who write `const ChatMessage(…)`; not listed
  under "Changed (breaking)", version not bumped.
- Facts can include "I have no … mentioned." lines (seen above).

## Pages changed

- **M00** `#whole-chat`: blocks are dropped right after a reply at 80%
  (`compactAtFraction`); facts example in the user's words; `id` and
  `interrupted` on transcript messages; one line on `recallExchanges` → A2;
  side-topic callout mentions recall; exercise test note re-checked.
- **M02:** `chat()` quote (`f.reply.write`); notices on `interrupted` and
  why the reply buffer lives on the session.
- **M09:** FakeEngine quote (+ `optionsSeen`, highlights recomputed);
  recorders notice.
- **A1:** analyzer table (8 / 6 / 2 / 0), new paragraph + quote on the
  session's null-aware elements; sources.
- **A2:** summaries (between turns; facts from the warm cache), recall
  paragraph + example, table, measurement box (compaction table, recall),
  sources.
- **A3:** 19 files; sources.
- Widgets: package explorer (session/, rag/), version headers.
- `site-data.js`: `packageCommit`, search text for M00 and A2.
- Footers reviewed 2026-12-12 on M00, M02, M09, A1, A2, A3.
- Process: N-008, D-015, L-004 (+ missing L-003 row in the lessons table),
  AGENTS.md §3, ROADMAP.

## Verification

- `tools/check_links.py`: 18 pages OK.
- Headless Chrome (CDP, scratchpad `tools/cdp.mjs`), M00, M02, M09, A1,
  A2, A3 × dark/light × 1280/375 px over http, M00 and A2 also over
  `file://`: no console errors, no horizontal page scroll, widgets render,
  footer shows the new package line. (M02's tab strip scrolls inside its own
  container at 375 px, as before.)
- Phase 1 time unchanged: 480 min of modules + capstone ~3 h ≈ 11 h.

## Sources used

- Package code and CHANGELOG/README in the working tree (above).
- No new external facts; A1's null-aware wording rests on the analyzer
  output and the already-cited https://dart.dev/language/collections.
