# Session 04 — 2026-12-02 — Learner notes, the appendix, and the package handover

Agent: Claude Code (Opus 5.5). Covers all work after the session 03 wrap-up
commit `afbd437`. Nothing was pushed.

## What was done

### Learner notes N-001 – N-007

| Note | What it was about | Commit / result |
|---|---|---|
| N-001 | Phase learner time | `c72eb12`: the roadmap gives each phase's full learner time; L-001. |
| N-002 | Top-bar pages looked broken | `b9f1a58`: visible "soon" tags; L-002. |
| N-003 | Saved notes couldn't be edited | `a868546`: saved notes can be edited inline. |
| N-004 | Is the whole chat resent? | `a129b01`: M00 `#whole-chat` with the real prompts. |
| N-005 | How big AI services keep chat history | Answered in chat; now appendix **A2**. |
| N-006 | Why the package depends on Flutter | Answered in chat. Page deferred on purpose until the package split lands. |
| N-007 | Why Dart 3.14 / Flutter 3.50 | From the site export; also proposed an appendix. Now appendix **A1** plus a new appendix system. |

### BitNetSession investigation

The package stayed read-only throughout. All work was in the scratchpad.

- **Baseline test.** A `flutter test` harness ran a 10-turn chat, then a
  second session, against the real model (`ggml-model-i2_s.gguf`) and
  `native/build-linux/libbitnet_bridge.so`. It confirmed three problems:
  - dropping old turns breaks the cache on every turn after the 12-entry
    cap;
  - there is one cache per engine;
  - the previous reply is always prefilled again, because of the trailing
    space in `BITNETAssistant: ` (proved by token counts).
- **Dart-only test.** On a copy of the package, replacing `flutter/foundation`
  with `meta` left 5 analyzer errors, in 3 places: `path_provider`,
  `rootBundle` and `jni_flutter`. With those stubbed, a real two-turn chat ran
  with plain `dart run`.
- **Handover.** `package-work/HANDOVER-bitnet-session-fixes.md` is for a new
  session in the package folder:
  - Part A: the 4 session fixes, test strategy, baseline;
  - Part B: the Dart-only split;
  - Part C: the SDK minimum.

  The user decided the fixes are applied **in the package itself** (§0).

### Appendix system (D-013, SITE_SPEC §4b, L-003)

- **Shared code** (`shared/core.js` and `core.css`, then synced):
  - `SITE.appendix`;
  - an "Appendix" sidebar section;
  - the breadcrumb on appendix pages;
  - search entries (kind "Appendix");
  - `[data-appendix-list]` cards;
  - the `.callout.side` style.
- **Phase 1 pages:**
  - `appendix/index.html`;
  - A1 `appendix/sdk-versions.html`;
  - A2 `appendix/chat-history-at-scale.html`;
  - side-topic callouts in M00 `#setup` and `#whole-chat`.
- **Glossary:** 4 new terms (SDK constraint, Language version, KV cache,
  Embedding), added to both `glossary.html` and `SITE.glossary`. There are now
  51 terms.

## How A1's facts were checked

- `dart pub get` with `sdk: ^3.15.0`, and `flutter pub get` with
  `flutter: ">=3.51.0"`, on Dart 3.14.0 / Flutter 3.50.1. The real outputs
  are on the page.
- `dart analyze lib` on copies of the package with the minimum set to
  `^3.5.0`, `^3.7.0`, `^3.10.0` … `^3.13.0`. Results: 3, 2, 2, 2, 2 and 0
  errors.
- The SDK floors of the dependencies were read from their own
  `pubspec.yaml` in the pub cache.
- The old constraint and the MethodChannel code (Kotlin + Swift) were read
  from the package's git history (`9f1ef82`).

## Verification

- `tools/check_links.py sites`: 17 pages OK.
- Headless Chrome on appendix index, A1, A2, M00 and the glossary:
  - both themes and 375 px;
  - no console errors and no horizontal overflow;
  - every text node ≥ 4.5:1 (side callout 6.49 light, 7.32 dark);
  - sidebar, breadcrumb and search checked;
  - the appendix index also checked over `file://`.
- The design hook's low-contrast flags on A1/A2 are false positives: it can't
  resolve CSS variables. Scoped ignores with the measurements were added to
  `.impeccable/config.json`.

## Sources used

- https://dart.dev/language/versioning
- https://dart.dev/resources/language/evolution (Dart 3.7: wildcard variables)
- https://raw.githubusercontent.com/dart-lang/sdk/stable/CHANGELOG.md (3.13.0 formatter changes; 3.14.0 libraries and tools)
- https://dart.dev/tools/hooks (build hooks, Dart 3.10; for Part B)
- https://api-docs.deepseek.com/guides/multi_round_chat
- https://api-docs.deepseek.com/guides/kv_cache
- https://api-docs.deepseek.com/news/news0802
- https://docs.z.ai/guides/capabilities/cache
- https://docs.vllm.ai/en/latest/features/automatic_prefix_caching.html
- https://lmsys.org/blog/2024-01-17-sglang/
- https://arxiv.org/abs/2405.04434

## Open

- **N-006:** write the appendix entry after the package's Dart-only split.
- **The package fixes:** a separate session in the package folder, using the
  handover.
- **M00 `#whole-chat`** shows prompts as they are at `f18e6d7`, including the
  trailing space. Once the package fixes land, update the page and its footer
  commit (AGENTS.md §3).
