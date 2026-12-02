# Handover: BitNetSession chat-history fixes + Dart-only support

_Written 2026-12-02 from a session in the tutorial project. All findings were
measured or read in `bitnet_flutter_ai` **0.3.0-beta.1 @ `f18e6d7`**, without
changing anything in the package._

You are starting in the package folder
`/media/hema/work/Utanium/packages/bitnet_flutter_ai`. This document gives you:

- the problem;
- how it was measured;
- the measured results;
- the planned fixes, each with a check that proves it works.

Part A covers the four chat-history problems. Part B covers making the package
usable from Dart-only apps.

## 0. Ground rules for this work

- **Where the fixes go (decided by the user, 2026-12-02):** apply them
  directly in this package, `/media/hema/work/Utanium/packages/bitnet_flutter_ai`.
  Not a copy, not a patch file.
- Work on a branch (suggested: `fix/session-history` for Part A,
  `feat/dart-only-core` for Part B) unless the user says otherwise. Don't
  push unless the user asks.
- **No AI attribution:** no `Co-Authored-By` lines, no "Generated with"
  footers. The developer is the only author.
- `example/pubspec.lock` already had uncommitted changes before this work
  started; they are not ours. Leave the file out of commits.
- After every change, run:
  - the existing tests: `flutter test`;
  - the measuring test in §A.3, then compare with the baseline in §A.4.
- Fix order: **3 → 1 → 4 → 2**, then Part B. Rerun the measurement after each
  fix so every step has before/after numbers.

---

# Part A — The four chat-history problems

## A.1 How chat works today

`BitNetSession.chat()` (`lib/src/session/bitnet_session.dart`, from line 113):

1. Adds the user message to `_history`.
2. Calls `_fitChatPrompt` (line 178). This:
   - calls `_trimToCap()` (line 197), which keeps at most `maxHistoryTurns`
     entries (default **12**, line 80; a question and its answer count as two);
   - formats the **whole** history plus the system prompt into one string
     with `_template.format(...)`;
   - counts its tokens, and while the prompt doesn't fit in
     `contextLength − reserve`, drops the oldest turn. `reserve` is
     `maxNewTokens`, or 256 when that is 0. The default `maxNewTokens` is 512
     and `contextLength` is 4096.
3. Streams `engine.generateTokens(prompt)`.
4. When the stream ends, `settle()` adds the reply as an assistant turn. The
   reply is first cleaned by `_sanitizeReply` (line 214), which cuts at the
   first stop marker and then calls `.trim()`.

So **every turn sends the whole conversation again**. This is normal: the
DeepSeek and GLM chat APIs work the same way. What keeps it cheap is the
native prefix cache:

- `bn_prompt` in `native/bn_core.inc` (lines ~272–288) tokenizes the new
  prompt and keeps the longest common token prefix with `bn->kv_tokens`. That
  is the previous prompt plus the tokens generated after it.
- It removes the rest with `bnapi::kv_seq_rm` and prefills only the new
  remainder.
- It always re-decodes at least the last prompt token.
- The reused count is exposed as `bn_last_prompt_reused` →
  `backend.lastPromptReused`. The engine isolate sends it in
  `_MsgDone(tokens, promptTokensReused)` (`lib/src/engine/engine_native.dart`
  lines 85, 214, 250) and logs it at line ~509 as
  `[bitnet:engine] req=N done tokens=G reused=R`.
- Web uses the same `bn_core.inc`: `tool/build_web.sh` compiles
  `native/bitnet_bridge.cc` together with `bitnet_bridge_wasm.cc`.

## A.2 The four problems

### Problem 1: dropping old turns breaks the cache every turn

Once the history reaches the cap, each new turn removes the oldest turn
(sometimes two, because `_dropLeadingAssistant` makes the history start on a
user turn). The start of the prompt changes, so the cached prefix is lost
right after the system prompt, and **the whole history is prefilled again on
every turn from then on**.

- With the default template, the system prompt is put inside the first
  `Human:` turn, but the text up to the end of the system prompt stays the
  same. That's why about 15 tokens are still reused (see the results).
- The same thing happens when `_fitChatPrompt` drops turns for the context
  budget.
- The measured cost grows with reply length. With the default
  `maxNewTokens = 512`, 12 entries can reach about 3,000 tokens prefilled on
  every message. On a phone that is many seconds per turn.

### Problem 2: one cache per engine, shared by everything

The native context has one KV sequence (`seq_id = 0` in `bnapi::decode` and
`kv_seq_rm`, `native/bitnet_bridge.cc` lines 98 and 102, and the same in
`prism_bridge.cc`). Several sessions on one engine are allowed; the class doc
gives "an extractor and an advisor chat" as an example. Whichever session ran
last owns the cache, so switching sessions means a full prefill.

**The same session's `summarize()`, `assist()` and `extract()` also replace
the chat's cache**, because they all call `engine.generateTokens` with a
different prompt. This matters for the summary idea in Problem 4.

### Problem 3: the previous reply is always prefilled again

The cause is a trailing space: the bitnetLabeled template ends the generation
cue with `BITNETAssistant: `.

- That final space is **a token on its own**.
- The model then generates `Start`. On the next turn the history contains
  `BITNETAssistant: Start…`, and the tokenizer joins the space and the word
  into the single token ` Start`.
- So the token sequence differs **at the last token of the previous prompt**,
  and everything after it is prefilled again: the whole previous reply plus
  the new question.
- That's why the measured reuse is always "previous prompt − 1" (29 of 30, 96
  of 97, 147 of 148…).

Proof, measured with `engine.countTokens(..., addBos: true)`:

| Text | Tokens |
|---|---|
| `Human: Hi<\|eot_id\|>BITNETAssistant: ` | 10 |
| `Human: Hi<\|eot_id\|>BITNETAssistant:` | 9 |
| `Human: Hi<\|eot_id\|>BITNETAssistant: Start` | 10 |
| `Human: Hi<\|eot_id\|>BITNETAssistant: Start` (written as `…:` + ` Start`) | 10 |

Adding `Start` after the space adds **no** token, so the space and the word
merged.

Other possible mismatches to look for once the space is fixed (not yet
measured):

- **Reply cleanup.** `_sanitizeReply` trims and cuts at stop markers. The
  templates also `.trim()` assistant content. Any whitespace the model
  generated at the start or end of a reply differs from the stored text.
- **`chatmlQwen3` (Bonsai).** The generation cue adds
  `<think>\n\n</think>\n\n`, but completed assistant turns are re-rendered
  **without** that block. Reuse will break at the start of every previous
  reply. The fix is to render past assistant turns with the same empty think
  block, if that matches what the model was trained on (check Qwen3's chat
  template).
- **`falconTagged` and `chatml`** end the cue with `\n`. Check whether that
  newline merges with the first generated token.

### Problem 4: dropped turns are simply lost

There is no summary or memory of turns removed by Problem 1, so the model
forgets them entirely. This is a missing feature, not a measurable bug.

## A.3 Test strategy

### Why `flutter test` and not `dart run`

The package depends on Flutter (Part B), so a plain Dart program can't import
it today. `flutter test` runs a test file on the Dart VM on Linux with no app,
window or device. `test/real_model_test.dart` already uses this pattern.

### What is already on this machine

- Linux native library: `native/build-linux/libbitnet_bridge.so`. Built
  2026-11-13, ABI v2; it exports `bn_last_prompt_reused`. It links against
  `../bitnet.cpp/stage/lib/libllama.so` and
  `../bitnet.cpp/build-linux/3rdparty/llama.cpp/ggml/src/libggml.so`.
  **Rebuild it after any native change** (Problem 2).
- Model (BitNet 2B-4T, i2_s):
  `~/.local/share/com.example.bitnet_flutter_ai_example/bitnet_flutter_ai/ggml-model-i2_s.gguf`
- Flutter 3.50.1 / Dart 3.14.0 (via fvm: `~/fvm/default/bin`).

### Command

```bash
P=/media/hema/work/Utanium/packages
BITNET_MODEL=$HOME/.local/share/com.example.bitnet_flutter_ai_example/bitnet_flutter_ai/ggml-model-i2_s.gguf \
LD_LIBRARY_PATH=$P/bitnet_flutter_ai/native/build-linux:$P/bitnet.cpp/stage/lib:$P/bitnet.cpp/build-linux/3rdparty/llama.cpp/ggml/src \
  flutter test test/session_reuse_test.dart -r expanded
```

### Measuring test (exact file that produced §A.4)

It was run from a separate project with a `path:` dependency on the package.
To keep it, save it as `test/session_reuse_test.dart` and add the same
`BITNET_MODEL` skip guard and `@Tags(['real-model'])` that
`real_model_test.dart` uses.

The test plays the same script every time:

- 10 turns of chat A, which goes past the 12-entry cap at turn 7;
- 1 turn of chat B on the same engine (Problem 2);
- 1 more turn of chat A.

Decoding is greedy (`temperature: 0`) and replies are capped at 48 tokens, so
runs repeat exactly. It reads the `reused=` value from `BitNetLog.sink`.

```dart
// Baseline: how much of each chat prompt is reused from the KV cache?
@TestOn('vm')
library;

import 'dart:io';

import 'package:bitnet_flutter_ai/bitnet_flutter_ai.dart';
import 'package:bitnet_flutter_ai/src/engine/engine_native.dart';
import 'package:bitnet_flutter_ai/src/ffi/native_library.dart';
import 'package:bitnet_flutter_ai/src/session/chat_templates.dart';
import 'package:flutter_test/flutter_test.dart';

const questions = [
  'How can I save more money each month?',
  'What should I track first?',
  'Is a spreadsheet good enough for that?',
  'How often should I review it?',
  'What is an emergency fund?',
  'How big should it be?',
  'Where should I keep it?',
  'Should I pay off debt first?',
  'What about credit card debt?',
  'Give me one tip for groceries.',
];

void main() {
  test('baseline reuse', () async {
    final modelPath = Platform.environment['BITNET_MODEL']!;
    final engine = NativeEngine.withBackend(
      BitNetCatalog.defaultModel,
      backendFactory: NativeLibrary.factory,
      resolveModelPath: (_, _) async => modelPath,
    );
    await engine.load();
    final done = <String>[];
    BitNetLog.enabled = true;
    BitNetLog.sink = (l) { if (l.contains(' done ')) done.add(l); };
    final tpl = chatTemplateFor(engine.model.chatTemplate);
    const opts = GenerationOptions(maxNewTokens: 48, temperature: 0);

    Future<void> turn(BitNetSession s, String label, String q) async {
      final sw = Stopwatch()..start();
      final reply = await s.chat(q, options: opts).join();
      final ms = sw.elapsedMilliseconds;
      final h = s.history;
      final sent = tpl.format(h.sublist(0, h.length - 1), s.systemPrompt);
      final promptTok = await engine.countTokens(sent, addBos: opts.addBos);
      final m = RegExp(r'tokens=(\d+) reused=(\d+)').firstMatch(done.last)!;
      final reused = int.parse(m[2]!);
      stdout.writeln('$label | history ${h.length.toString().padLeft(2)} | '
          'prompt ${promptTok.toString().padLeft(4)} tok | '
          'reused ${reused.toString().padLeft(4)} | '
          'new ${(promptTok - reused).toString().padLeft(4)} | '
          'gen ${m[1]!.padLeft(2)} | ${ms.toString().padLeft(5)} ms | '
          '${reply.replaceAll('\n', ' ').substring(0, reply.length.clamp(0, 50))}');
    }

    final a = BitNetSession(engine: engine,
        systemPrompt: 'You are a friendly finance assistant. Answer briefly.');
    for (var i = 0; i < questions.length; i++) {
      await turn(a, 'A t${(i + 1).toString().padLeft(2)}', questions[i]);
    }
    // Problem 2: a second session on the same engine, then back to A.
    final b = BitNetSession(engine: engine,
        systemPrompt: 'You are a cooking helper. Answer briefly.');
    await turn(b, 'B t01', 'How do I boil an egg?');
    await turn(a, 'A t11', 'Thanks. Any last advice?');
    await engine.dispose();
  }, timeout: const Timeout(Duration(minutes: 30)));
}
```

Two limits of this test:

- **"prompt" is rebuilt in the test.** It formats `history` minus the last
  reply. Once Problem 1 trims the history after a reply, that can differ
  slightly from the prompt that was actually sent; within the table it is
  accurate to a few tokens.
- **A cleaner way to get the exact number.** Have the engine log the prompt
  token count next to `reused=`. Better still, make `TokenEvent`, or a done
  event, expose `promptTokens` / `promptTokensReused`. Then the test, and
  apps, can read them without parsing log lines. This is worth adding as part
  of the fix.

## A.4 Baseline results (before any fix)

Linux x86_64 CPU, greedy decoding, `maxNewTokens: 48`, n_ctx 4096 (KV cache
300 MiB, f16). Total run time was about 59 s. Times are wall-clock per turn and
include generation.

| Turn | History | Prompt tok | Reused | New (prefilled) | Generated | Time |
|---|---|---|---|---|---|---|
| A t1 | 2 | 30 | 0 | 30 | 48 | 5165 ms |
| A t2 | 4 | 97 | 29 | 68 | 35 | 3099 ms |
| A t3 | 6 | 148 | 96 | 52 | 48 | 5587 ms |
| A t4 | 8 | 211 | 147 | 64 | 37 | 4184 ms |
| A t5 | 10 | 263 | 210 | 53 | 41 | 3243 ms |
| A t6 | 12 | 319 | 262 | 57 | 41 | 3762 ms |
| **A t7** | 12 | 304 | **15** | **289** | 39 | 5067 ms |
| A t8 | 12 | 309 | 15 | 294 | 48 | 7064 ms |
| A t9 | 12 | 311 | 15 | 296 | 48 | 5543 ms |
| A t10 | 12 | 321 | 15 | 306 | 32 | 5178 ms |
| **B t01** | 2 | 27 | 6 | 21 | 48 | 3372 ms |
| **A t11** | 12 | 311 | **6** | **305** | 30 | 6450 ms |

How to read it:

- **Turns 2–6 (Problem 3).** Reused = previous prompt − 1. The previous reply
  (35–48 tokens) is prefilled again every turn.
- **Turns 7–10 (Problem 1).** The cap is reached, so only the 15 tokens up to
  the system prompt are reused and the whole history is prefilled again on
  every turn.
- **B t01 → A t11 (Problem 2).** After chat B, chat A reuses only the 6 tokens
  `Human: You are a ` that both system prompts share.

## A.5 Planned fixes, in order

### Fix for Problem 3: make the stored history match the generated tokens

Dart only, small.

1. In `_formatBitnetLabeled` (`lib/src/session/chat_templates.dart`), end the
   generation cue with `BITNETAssistant:` (no trailing space). The model then
   generates ` Start` itself, and the next prompt's `BITNETAssistant: Start`
   tokenizes the same way.
   - Past assistant turns are rendered as `${content.trim()}<|eot_id|>` right
     after `BITNETAssistant: `, so the space still belongs to the reply text.
     Check the exact join.
   - Strip the leading space from the reply the user sees, or let
     `_sanitizeReply`'s `trim()` do it. Remember that streamed pieces are
     shown before sanitising: the first streamed piece will start with a
     space.
2. **Check output quality.** The template comments show this model is
   sensitive to its prompt format (the `<|eot_id|>` vs `\n\n` notes).
   - Run a fixed set of about 10 questions with and without the space,
     greedy, and compare the answers.
   - Check that the model still stops cleanly on `<|eot_id|>`.
   - If quality drops, the other option is native: pass the prompt to
     `bn_prompt` as text segments, or tokens, so a past reply is tokenized
     exactly as generated. That is a larger change.
3. Update the tests that expect the trailing space:
   - `test/chat_templates_test.dart` lines 30, 35, 52;
   - `test/session_test.dart` line 31.
4. Then look at the other mismatches listed under Problem 3 (reply cleanup,
   chatmlQwen3 think block, newline cues).

**Done when:** on turns 2–6, `reused` covers the previous prompt **and**
almost all of the previous reply. "New" should be about the size of the new
question plus template tags (roughly 15–25 tokens) instead of 52–68.

### Fix for Problem 1: drop history in blocks, not one turn at a time

Dart only, small.

- When the cap or the context budget is hit, drop a block of turns at once,
  for example down to about half of `maxHistoryTurns`. Keep whole
  user/assistant pairs and keep the window starting on a user turn.
- The cache then breaks **once per block** instead of on every turn.
- The same logic must apply in `_trimToCap` (called both in `settle()` and at
  the start of `_fitChatPrompt`) and in the budget loop in `_fitChatPrompt`.
- Consider making the low-water mark a constructor option.
- Respect the existing lifecycle tests in `test/session_test.dart`
  ("history is trimmed to maxHistoryTurns") and
  `test/session_lifecycle_test.dart` (odd `maxHistoryTurns`, never cutting
  mid-pair).
- **Later, optional, native:** llama.cpp "context shift". Remove the dropped
  turns' positions with `seq_rm` and shift the remaining positions with
  `seq_add`, so nothing is prefilled again. The bitnet.cpp fork has
  `llama_kv_cache_seq_rm` / `llama_kv_cache_seq_add`; the prism fork has
  `llama_memory_seq_rm` / `llama_memory_seq_add`. Both bridges (and web)
  would need it. Check how the prism bridge tracks positions ("positions
  continue from the KV state", `prism_bridge.cc` ~line 81).

**Done when:** in the 10-turn script, a full prefill happens only on the turn
where a block is dropped, and the other turns after the cap look like turns
2–6 (after Fix 3).

### Fix for Problem 4: keep a summary of dropped turns

Dart, medium.

- When a block is dropped (Fix 1), summarise it with the session's own
  `summarize()` and keep that text with the system prompt, for example
  `systemPrompt + "\n\nEarlier in this conversation: …"`. The next prompt then
  carries the memory.
- Costs to design around:
  - one extra generation per dropped block, and only then;
  - the summary changes the prompt prefix, which is fine because the block
    drop has already broken reuse at that point;
  - `summarize()` uses the same engine, so it replaces the chat's cache
    (Problem 2).
- Make it optional (for example `summarizeDroppedTurns: true`) and keep the
  summary short (`SummaryStyle.tldr` or bullets with a token cap).

**Done when:** after a block drop, a question about a fact from a dropped turn
is still answered correctly, and the extra cost appears only on block-drop
turns.

### Fix for Problem 2: one cache per session

Native, large.

Two options, both supported by the llama.cpp headers in the two forks:

- **Several sequences in one context.** Each session gets its own `seq_id`.
  - `n_seq_max` is a context parameter: bitnet.cpp
    `3rdparty/llama.cpp/include/llama.h` line 323, prism
    `include/llama.h` line 335.
  - The bridge hard-codes `seq_id 0` today.
  - All sequences share the `n_ctx` cells, so check how the forks split or
    share KV cells before you choose sizes.
- **Save and restore a session's cache** with `llama_state_seq_get_size` /
  `llama_state_seq_get_data` / `llama_state_seq_set_data`. They exist in both
  forks: bitnet.cpp `include/llama.h` lines 744–759, prism
  `include/llama.h` line 851. This copies memory (up to 300 MiB at full
  context) on every switch.

Either option needs:

- a C ABI change (bump `kBnAbiVersion` in `lib/src/ffi/native_library.dart`,
  regenerate the bindings);
- rebuilds for every platform (`tool/build_*.sh`, including web);
- `bn_core.inc` keeping one `kv_tokens` list per sequence.

A cheaper first step: let `extract` / `summarize` / `assist` take an option
that doesn't throw away the chat's cache, or document that mixing them with
`chat` on one engine costs a full prefill.

**Done when:** in the script, `A t11` reuses about as much as `A t10` would
have, despite `B t01` running in between.

---

# Part B — Making the package usable from Dart-only apps

## B.1 Why the package depends on Flutter today

`lib/` imports Flutter in six files:

| File | Import | Used for |
|---|---|---|
| `lib/src/device/device_health.dart` | `flutter/foundation.dart` | `@immutable` only |
| `lib/src/engine/generation_options.dart` | `flutter/foundation.dart` | `@immutable` only |
| `lib/src/model/bitnet_model_info.dart` | `flutter/foundation.dart` | `@immutable`, `@visibleForTesting` |
| `lib/src/session/json_shape.dart` | `flutter/foundation.dart` | `@immutable` only |
| `lib/src/engine/engine_native.dart` | `flutter/foundation.dart show visibleForTesting` | `@visibleForTesting` |
| `lib/src/rag/asset_knowledge_source.dart` | `flutter/services.dart show rootBundle` | reading Flutter assets |

The annotations are not Flutter code: `flutter/foundation.dart` re-exports
them from `package:meta` (`export 'package:meta/meta.dart' show … immutable,
… visibleForTesting …`). So **five of the six imports can simply become
`import 'package:meta/meta.dart';`**.

The Flutter-only dependencies in `pubspec.yaml`:

- `flutter` itself;
- `path_provider` (Flutter plugin);
- `jni_flutter`;
- the `flutter: plugin:` section that builds and bundles the native library
  per platform.

`plugin_platform_interface` is listed but not imported anywhere in `lib/`.

## B.2 What was tested (on a copy of the package, outside the package folder)

1. Copied `lib/` and wrote a pure-Dart pubspec: no `flutter`, `path_provider`
   or `jni_flutter`; `meta` added.
2. Changed the five `foundation` imports to `meta`.
3. `dart analyze lib` found **exactly 5 errors, in 3 places**:

   | File | Error | Why |
   |---|---|---|
   | `lib/src/cache/cache_location_io.dart` | `path_provider` missing; `getApplicationSupportDirectory` undefined | model cache folder |
   | `lib/src/device/android/android_device.dart` | `jni_flutter` missing; `androidApplicationContext` undefined | Android app context for device checks |
   | `lib/src/rag/asset_knowledge_source.dart` | `flutter/services.dart` missing | `rootBundle` |

4. Replaced them with stand-ins:
   - the cache folder taken from `BITNET_CACHE_DIR` or
     `~/.local/share/bitnet_dart`;
   - the Android context throwing `UnsupportedError`;
   - `AssetKnowledgeSource` removed from the exports.

   Analysis then reported **0 errors**.
5. **A real two-turn chat then ran with plain `dart run`** (no Flutter),
   through `NativeEngine` → isolate → FFI → the real model. Both answers were
   correct. The library was found through `LD_LIBRARY_PATH`, using the same
   three folders as in §A.3.

Conclusion: the Dart code is nearly Flutter-free already. **The real work is
delivering the native library** to an app that has no Flutter plugin build.

## B.3 Proposed structure: split into two packages

A package whose pubspec depends on `flutter` can't be used by a Dart-only
app, so the package must be split. This is the usual pattern; `sqlite3` with
`sqlite3_flutter_libs` works this way.

- **Core package, pure Dart** (name suggestion `bitnet_ai`; check that it's
  free on pub.dev):
  - engine (native + web);
  - `BitNetSession`, templates, `JsonShape`, RAG (minus assets);
  - FFI bindings, `ModelCache`, device inspector (minus the Android context).
  - The cache folder comes from a parameter, with a sensible default per OS.
  - The Android device checks take a context from outside.
- **`bitnet_flutter_ai`, Flutter:**
  - depends on the core and re-exports it, so existing apps don't change;
  - adds the `path_provider` cache folder, `AssetKnowledgeSource`
    (`rootBundle`), the `jni_flutter` Android context and the current plugin
    native builds.

### Native library delivery for Dart-only apps

Use build hooks (`hook/build.dart`); see https://dart.dev/tools/hooks, which
reflects Dart 3.14. Facts from that page:

- Build hooks were introduced in Dart 3.10.
- They run automatically on `dart run`, `dart build` and `dart test`.
- A hook can compile **or download** native assets. Its example
  `download_asset` bundles prebuilt downloaded libraries.
- Dart code binds with `@Native` and an asset ID
  (`package:<name>/<asset>`).

Not confirmed on that page; **verify before relying on these**:

- whether the feature is officially "stable";
- whether `DynamicLibrary.open` works for hook assets. The current bindings
  use `DynamicLibrary.open('libbitnet_bridge.so')` in
  `lib/src/ffi/native_library.dart`. Hooks may need ffigen to generate
  `@Native` bindings instead.
- how Flutter apps use the same hook.

Downloading prebuilt libraries per OS/arch from GitHub releases fits better
than compiling in the hook, because bitnet.cpp is a heavy CMake build.

### Suggested steps

1. In place, without splitting yet: switch the five annotations to `meta`.
   Move `path_provider`, `rootBundle` and `jni_flutter` behind small
   interfaces (a cache-folder provider, a text-asset loader, an Android
   context provider) that the Flutter side fills in. Run `flutter test`.
2. Split into the two packages, with `bitnet_flutter_ai` re-exporting
   everything. Keep the public API identical and update README / CHANGELOG.
3. **Tests.** All 15 test files import `flutter_test`, but none import
   `package:flutter/` directly. Core tests should move to `package:test` and
   run with `dart test`; check each for Flutter-binding use.
4. Add the build hook to the core package (download prebuilt per platform).
   Until then, document that a Dart-only app must put the library on its
   search path, as the test command in §A.3 does.
5. Web: `engine_web.dart` uses `dart:js_interop` and the JS glue/worker
   files. Check whether a Dart-only web app (dart2js/dart2wasm) can load them
   the same way.

**Done when:**

- a fresh `dart create` console app depending only on the core package can
  run a chat with `dart run`, with no `LD_LIBRARY_PATH` once the hook exists;
- the existing Flutter example app works unchanged.

**Order with Part A:** do Part A first. The session code moves to the core
package unchanged, so fixes made now carry over. After the split, the
measuring test in §A.3 can run with `dart test`.

---

# Part C (optional, ask the user first) — The SDK minimum

Measured in the tutorial project, 2026-12-02, with Dart 3.14.0 /
Flutter 3.50.1. Details and sources are in the Phase 1 site:
`sites/phase-1-dart-foundations/appendix/sdk-versions.html`.

- `pubspec.yaml` asks for `sdk: ^3.14.0`, `flutter: ">=3.50.0"`. It was
  `^3.5.0` / `>=3.24.0` in 0.2.0-beta.1.
- **Dependencies** (versions resolved today) need at most Dart 3.10 /
  Flutter 3.38:
  - `objective_c` 9.6.4, `path_provider` 2.1.6 and `ffigen` 23 need
    Dart 3.10;
  - `path_provider` 2.1.6 needs Flutter 3.38;
  - `jni` 1.2.1 / `jni_flutter` 1.1.0 need Flutter 3.35.6.
- **Code.** A copy with a lower `sdk` minimum, run through `dart analyze lib`:

  | Minimum | `lib/` errors |
  |---|---|
  | `^3.13.0` | 0 |
  | `^3.7.0` … `^3.12.0` | 2 |
  | `^3.5.0` | 3 |

  - The two errors are trailing commas in extension type representation
    clauses in the JNIgen output `lib/src/device/android/android_bindings.dart`
    (lines 4270 and 4486). `dart format` writes those commas only at language
    version 3.13 or higher.
  - The third error, below 3.7, is the wildcard `(_, _)` in
    `engine_native.dart:326`.
- **Tests** analyze cleanly at `^3.10.0` and above.
- Nothing 3.14-only is used. The Dart 3.14 changelog has no language
  changes, and none of its new APIs appear in `lib/`.

**Option:** lower the minimum to what is really needed, so more apps can use
the package:
- `^3.13.0` as is;
- or `^3.10.0` after formatting the generated bindings at a lower language
  version.

Only do this together with a CI job (or a manual run) of `flutter test` on
that older SDK: the analyzer check does not prove runtime behaviour. Flutter's
minimum would follow the dependencies (3.38). Note that the example app uses
the Flutter 3.50 Android toolchain (Gradle 9.5, AGP 9.3.1).
