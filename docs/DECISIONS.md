# Decision log (append-only)

Format: `D-NNN — date — title`, then Context / Decision / Consequences.
To reverse a decision, add a new entry that says "Supersedes D-NNN".

---

## D-001 — 2026-12-02 — Seven sites, one per phase

**Context:** The learning list for `bitnet_flutter_ai` has seven phases. The
user wants one website per phase, each in its own folder.
**Decision:** `sites/phase-N-<slug>/`, each fully self-contained.
**Consequences:** Shared code has to be copied into each site (D-003).

## D-002 — 2026-12-02 — Static HTML + vanilla JS, no build step

**Context:** The work spans many days and possibly different agents. The
sites must open offline from disk.
**Decision:** Plain HTML/CSS/JS. No framework, bundler, CDN or web fonts.
Data lives in `.js` files (`window.SITE`), because `fetch()` of JSON fails on
`file://`.
**Consequences:** Some duplication across pages (header/footer markup).
`core.js` generates the sidebar, search and prev/next from `site-data.js` to
keep it small.

## D-003 — 2026-12-02 — Shared design system copied, not linked

**Context:** Sites must be self-contained (D-001) but look identical.
**Decision:** The source of truth is `shared/`. `tools/sync-shared.sh` copies
it to `sites/*/assets/core/`. Never edit the copies.
**Consequences:** After a shared change, run the sync and re-check every site.

## D-004 — 2026-12-02 — Concept from claude.nagdy.me, own identity

**Context:** The user wants the learning concept of https://claude.nagdy.me/.
**Decision:** Reuse the structure (levelled modules, guided walkthrough,
try-it simulator, compare/details tabs, quizzes with explanations, level
quiz, cheat sheet, search, prev/next). Don't copy its name, text, branding or
visual design. Add code-specific cards: "In the real package", Exercise,
Common mistakes, Capstone.
**Consequences:** Design tokens in `docs/SITE_SPEC.md` §6 are original.

## D-005 — 2026-12-02 — Basic testing moved into Phase 1

**Context:** The original learning list put all testing in Phase 7.
**Decision:** Unit tests with `package:test`, fakes and stream/async
testing are taught in Phase 1 (module 9), so learners test from the start.
Phase 7 covers the full testing strategy: integration tests on devices,
native tests, CI and real-model tests.
**Consequences:** Phase 7's testing module builds on Phase 1 instead of
starting from zero.

## D-006 — 2026-12-02 — Mini "tinytok" library as the running capstone

**Context:** Exercises against the real 2B model are too slow and heavy for
learning native builds and interop.
**Decision:** Phases 3, 4, 5 and 7 share a small C library, `tinytok` (a toy
tokenizer that returns tokens and counts). Phase 3 binds it with FFI, Phase 4
builds it for Android/Linux(/iOS), Phase 5 compiles it to WASM, and Phase 7
puts it through CI and a publish dry-run.
**Consequences:** Each phase's capstone builds on the previous one, and each
capstone page links to the previous phase's solution.

## D-007 — 2026-12-02 — English only

**Context:** The reference site has an Arabic version; this was an open
question.
**Decision:** The user decided: no Arabic version. English only.
**Consequences:** No RTL or translation work. `docs/SITE_SPEC.md` §8 updated.

## D-008 — 2026-12-02 — Phase-by-phase with a learner feedback loop

**Context:** The user will read Phase 1 while it's built and share notes, and
wants each phase to be better than the one before.
**Decision:** Build one phase at a time. Notes are recorded in
`feedback/NOTES.md` (exact words, classified, acted on, closed), and general
lessons go into `feedback/LESSONS.md`, which is mandatory for new work. A
phase gate (retro + lessons folded + next curriculum revised + user's go)
separates phases. Every page gets a Notes panel that exports notes in the
inbox format.
**Consequences:** Phases 2–7 curricula may change after each retro. The
Notes panel is part of the shared design system.

## D-009 — 2026-12-02 — Git repository

**Context:** Multi-day, multi-agent work needs history and a backup.
**Decision:** The folder is a git repo; remote
`github.com/Utanium-Programming-Corporation/localAI-tutorials` (private),
branch `main`. Commit at the end of each session; push per AGENTS.md rule 9.
**Consequences:** Session commits are the undo history. Build scratch files
stay out (`.gitignore`).
