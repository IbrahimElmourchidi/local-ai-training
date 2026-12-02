# Curriculum index

One file per phase. Each file lists the site's modules with objectives,
concepts, package anchors, interactive widgets, quiz focus and exercise.

| Phase | File | Modules | Est. time |
|---|---|---|---|
| 1 | `phase-1-dart-foundations.md` | 10 + capstone | ~8 h + 3 h |
| 2 | `phase-2-flutter-plugins.md` | 9 + capstone | ~7 h + 3 h |
| 3 | `phase-3-native-interop.md` | 12 + capstone | ~12 h + 4 h |
| 4 | `phase-4-native-builds.md` | 10 + capstone | ~10 h + 4 h |
| 5 | `phase-5-web-wasm.md` | 9 + capstone | ~8 h + 3 h |
| 6 | `phase-6-on-device-ai.md` | 13 + capstone | ~11 h + 3 h |
| 7 | `phase-7-pro-release.md` | 11 + capstone | ~8 h + 3 h |

## Suggested study order for the learner

```
Phase 1 ─▶ Phase 2 ─▶ Phase 3 ─▶ Phase 4 ─▶ Phase 5 ─▶ Phase 7
   └──────────▶ Phase 6 (can run in parallel from here)
```

Phase 6 (AI concepts) only needs Phase 1, so it can be studied alongside
Phases 3–5 for variety.

## Running projects across phases

- Phase 1 capstone: fake LLM engine (Dart only).
- Phase 2 capstone: model_downloader plugin.
- `tinytok` C library (decision D-006): Phase 3 (FFI bindings) → Phase 4
  (cross-platform builds) → Phase 5 (WASM) → Phase 7 (CI + publish dry-run).
- Phase 6 capstone: "Ask my notes" app on the real `bitnet_flutter_ai`.

## Changing the curriculum

Edit the phase file, then update the module table in `docs/ROADMAP.md`. If a
module is added, removed or renumbered after its page exists, rename the
page file and fix links (`tools/check_links.py`), and record the change in
`docs/DECISIONS.md`.
