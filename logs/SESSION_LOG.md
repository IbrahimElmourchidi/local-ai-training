# Session log index

One row per session, newest at the bottom. Details live in `logs/sessions/`.

| Date | # | Agent | Topic | Outcome | Detail |
|---|---|---|---|---|---|
| 2026-12-02 | 01 | Claude Code (Opus 5.5) | Project setup | Workspace, rules, 7 curricula, roadmap, tools created; no site pages yet | `sessions/2026-12-02_01_project-setup.md` |
| 2026-12-02 | 02 | Claude Code (Opus 5.5) | Feedback system, English only, git | Notes pipeline + phase gate added; repo created and pushed | `sessions/2026-12-02_02_feedback-and-git.md` |
| 2026-12-02 | 03 | Claude Code (Opus 5.5) | Shared design system + Phase 1 scaffold | core.css/core.js + samples built and browser-tested; design approved; Phase 1 scaffolded (home, learn index, site data); hub drafted; all 10 Phase 1 modules (M00–M09, 16 widgets) + glossary page written, each run-checked and committed | `sessions/2026-12-02_03_shared-design-system.md` |
| 2026-12-02 | 04 | Claude Code (Opus 5.5) | Learner notes, appendix, package handover | N-001–N-007 processed; BitNetSession history issue measured against the real model; package handover (session fixes, Dart-only split, SDK minimum); appendix system + A1 (SDK versions) and A2 (chat history at scale) | `sessions/2026-12-02_04_notes-appendix-package-handover.md` |
| 2026-12-03 | 05 | Claude Code (Opus 5.5) | Phase 1 follows package 0.4.0-beta.1 | Quotes and claims re-checked against `26ad440`; M00, M02, M06 (+ widget, dart.library.ui), M08, M09, A1, A2 updated with real-model measurements; A3 (using the package without Flutter, N-006) added; D-014 | `sessions/2026-12-03_05_package-0.4.0-update.md` |
| 2026-12-12 | 06 | Claude Code (Opus 5.5) | Phase 1 follows the package's uncommitted "Memory for long chats" | N-008 (match the newest code, committed or not): D-015, L-004; M00, M02, M09, A1, A2, A3 + package explorer updated; compaction/recall/facts re-measured; package bug found (between-turns compaction budget) | `sessions/2026-12-12_06_package-memory-update.md` |
| 2026-12-14 | 07 | Claude Code (Opus 5.5) | Phase 1 gate, Phase 2 start | Phase 1 reviewed (no notes) and moved to package `b462203` (quote check kept in `tools/`); retro, lessons folded, D-016; Phase 2 curriculum revised (plugin_ffi deprecated, Pigeon template); Phase 2 scaffolded; M00 written and browser-checked | `sessions/2026-12-14_07_phase-2-start.md` |
| 2026-12-14 | 08 | Claude Code (Opus 5.5) | Phase 2 modules M01–M08 (N-009) | M01–M08 written with real exercise runs (plugins built, downloader, hashing, tests), 4 new widgets (storage map, download simulator, SHA-256 avalanche, pubspec builder) + channel-flow; playground, cheat sheet, glossary (34 terms); real model hashed in 12.8 s; all checks pass | `sessions/2026-12-14_08_phase-2-modules.md` |
