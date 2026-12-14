# AGENTS.md — Rules for any AI agent working in this folder

This file is the single source of truth for how agents (Claude Code, opencode,
Codex, Cursor, …) work in this project. `CLAUDE.md` imports it. If you change a
rule, change it here.

## 1. What this project is

Seven interactive learning websites, one per **phase**, that teach a junior
Flutter developer everything needed to build a package like
`bitnet_flutter_ai`: an on-device LLM plugin that uses Dart FFI, C/C++,
llama.cpp, Android/iOS/Linux native builds and a WebAssembly web target.

- **Learner (audience):** a junior Flutter developer who knows basic Flutter
  widgets and nothing else: no isolates, no platform channels, no C, no
  on-device AI. Every term is defined the first time it appears.
- **Teaching style:** "learn by doing, not reading". The concept comes from
  https://claude.nagdy.me/ (interactive modules, simulators, quizzes with
  explanations). We copy the **concept only**, never its name, branding, text
  or visual design. See `docs/SITE_SPEC.md`.
- **Real-world anchor:** every module connects to real code in the reference
  package (section 3). The learner should finish each module able to open the
  package and recognise what they just learned.

## 2. Folder map

| Path | What it holds |
|---|---|
| `AGENTS.md` | These rules (canonical). |
| `CLAUDE.md` | Imports AGENTS.md + Claude-specific notes. |
| `README.md` | Human overview of the project. |
| `HANDOVER.md` | **Current state + exact next steps.** Read first, rewrite last. |
| `docs/ROADMAP.md` | Status of every phase and module (the progress tracker). |
| `docs/SITE_SPEC.md` | Site architecture, page anatomy, widgets, design tokens. |
| `docs/CONTENT_GUIDE.md` | Writing style, accuracy and sourcing rules. |
| `docs/WORKFLOW.md` | Step-by-step session procedure + definition of done. |
| `docs/DECISIONS.md` | Append-only decision log (why things are the way they are). |
| `curriculum/phase-N-*.md` | Module-by-module syllabus for each phase site. |
| `templates/` | Outlines to copy when writing a new module. |
| `shared/` | Shared design system (CSS/JS core) — source of truth. |
| `sites/phase-N-*/` | One self-contained static website per phase. |
| `tools/` | Helper scripts (sync shared assets, link checker). |
| `reader_app/` | Offline Android reader (Flutter WebView around `sites/`, D-017). Build: `reader_app/tool/build_apk.sh`. |
| `logs/` | Session logs: `SESSION_LOG.md` index + `sessions/*.md`. |
| `feedback/` | **Learner notes**: `inbox/`, `NOTES.md` register, `LESSONS.md` rules, `retros/`. Procedure in `feedback/README.md`. |

## 3. The reference package (read-only)

- Path: `/media/hema/work/Utanium/packages/bitnet_flutter_ai`
- Snapshot the curricula were written against: version `0.3.0-beta.1`,
  commit `f18e6d7`. Each site's pages match the package **as it is on disk
  now**, committed or not, recorded in its `SITE.packageCommit` (Phase 1 and
  Phase 2: `0.4.0-beta.1` @ `b462203`, D-014, D-015). Check `git status` in the package, not only `git log`.
- **Never modify anything in that folder.** Only read it.
- When you quote its code in a lesson, read the file first, quote it exactly
  (trimmed with `// …` is fine), and give the package-relative path, e.g.
  `lib/src/engine/engine_native.dart`. If the code changed since the site's
  `SITE.packageCommit` (new commits or new uncommitted changes), re-check
  every quote and claim on that site, then update `SITE.packageCommit` (the
  footers show it) and the session log (with the checksum of the
  uncommitted changes, D-015).
- The package already has its own guide in
  `step_by_step_build_guides/` (a rebuild roadmap plus a small reference site).
  We may link to it as further reading; we don't copy it.

## 4. Hard rules

1. **Start of every session:** read `HANDOVER.md`, the newest file in
   `logs/sessions/`, `docs/ROADMAP.md` and `feedback/LESSONS.md`; process
   any files in `feedback/inbox/`. Then follow `docs/WORKFLOW.md`.
2. **End of every session:** update `docs/ROADMAP.md`, write a session log,
   add a row to `logs/SESSION_LOG.md`, and rewrite `HANDOVER.md`. A session
   that skips this has not finished.
3. **Sites are static and offline:** plain HTML + CSS + vanilla JS. No
   framework, no build step, no CDN, no external fonts, no trackers. Every
   page must work when opened with `file://` and when served by
   `python3 -m http.server`. Data (quiz questions, search index) is inlined or
   loaded from `.js` files, never fetched as JSON (fetch fails on file://).
4. **Each phase site is self-contained.** It may not link into another site's
   assets. Shared code lives in `shared/` and is copied into each site with
   `tools/sync-shared.sh`. Cross-site links (e.g. "continue to Phase 3") use
   relative paths (from a module page: `../../phase-3-native-interop/index.html`). `sites/index.html` is the hub listing all seven sites.
5. **Edit shared code in `shared/` only**, then run the sync script. Never
   hand-edit `sites/*/assets/core/`.
6. **Accuracy beats coverage.** Do not invent APIs, flags, version numbers
   or behaviour. Check facts against official documentation (see
   `docs/CONTENT_GUIDE.md` §Sources). If you can't verify something, leave it
   out or mark it `<!-- TODO verify: … -->` and list it in the handover.
7. **Simulators must be honest.** A browser can't run Dart, C or a real LLM.
   Widgets are simulations: label them as such, and keep their behaviour
   true to the real thing (a "stream" demo must behave like a Dart stream).
8. **No AI attribution** in commits, pages, footers or meta tags. The
   developer is the only author.
9. **Git:** the folder is a git repo, branch `main`, with two remotes:
   `origin` = github.com/Utanium-Programming-Corporation/localAI-tutorials
   and `personal` = github.com/IbrahimElmourchidi/local-ai-training
   (**public**; first published 2026-12-14 at the user's request). Commit at the end of every session with a clear message (no AI
   attribution, see rule 8). Push only if the user asked in this session or
   `HANDOVER.md` records a standing permission to push. Don't delete a
   module or a site without asking.
10. Keep `docs/DECISIONS.md` append-only. To reverse a decision, add a new
    entry that supersedes the old one.
11. **Learner notes come first.** When the user shares a note about any page,
    the design, the difficulty or the process (in chat or in
    `feedback/inbox/`), record it in `feedback/NOTES.md` **before doing
    anything else**, with their exact words, then classify, act and confirm
    as described in `feedback/README.md`. Never lose or paraphrase away a
    note.
12. **Phases are built one at a time.** Phase N+1 starts only after the
    phase gate in `feedback/README.md` passes (retro written, lessons
    applied, next curriculum revised, user says go). Lessons in
    `feedback/LESSONS.md` are mandatory for all new work.
13. **English only.** No Arabic or other translations (decision D-007).

## 5. Quality bar for a finished module

See `docs/WORKFLOW.md` §Definition of done. In short: matches the page
anatomy, has real package anchors, interactive widget works, quiz has
explanations for every option, links pass `tools/check_links.py`, works in
light/dark and on a narrow (mobile) screen, keyboard accessible.
