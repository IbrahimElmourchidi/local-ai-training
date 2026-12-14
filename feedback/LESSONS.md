# Lessons learned (rules for all future work)

General rules distilled from learner notes. Read this file **before writing
any module**, and before starting each new phase. Each lesson links to the
notes that caused it. When a lesson becomes part of `docs/CONTENT_GUIDE.md` or
`docs/SITE_SPEC.md`, mark it `folded` and say where.

| ID | Rule (imperative) | From notes | Applies to | Status |
|---|---|---|---|---|
| L-001 | State the full phase time estimate in every report and keep it in the roadmap | N-001 | process | active |
| L-002 | Anything not built yet must look not-built wherever it appears; preview servers must serve what the instructions point to | N-002 | design, process | active |
| L-003 | Side topics go to an appendix page, not into the module | N-007 | content, design | folded (SITE_SPEC §4b) |
| L-004 | Match the newest package code on disk, committed or not | N-008 | process | folded (AGENTS §3) |

Status: `active` (apply it now) · `folded` (now in a guide: §ref) ·
`retired` (no longer true; say why).

### L-001 — State the full phase time estimate
- from: N-001
- why: the learner wants to plan how long a whole phase takes, not only each module.
- how to apply: when reporting on a phase's modules, give the total learner
  time (sum of module minutes from `site-data.js`/roadmap + capstone) next to
  the per-module times; keep the "Learner time" column in `docs/ROADMAP.md`
  in step when module minutes change.
- applies to: process
- status: active
- folded into: —

### L-002 — Unbuilt things must look unbuilt; preview links must work
- from: N-002
- why: top-bar items for unbuilt pages looked like normal links and did
  nothing, and a leftover server on port 8000 made the preview URL 404.
- how to apply: every place that names an unbuilt page or module (top bar,
  sidebar, cards, prev/next) shows a visible "soon" tag, not only a
  tooltip. Before giving the user a preview URL, request it and confirm a
  200; stop old preview servers when their review is over.
- applies to: design, process
- status: active
- folded into: —

### L-003 — Side topics go to an appendix page, not into the module
- from: N-007 (also fits N-004, N-005)
- why: the learner wants to check non-core questions ("why this version?")
  without being pulled off the main path, and wants them answered in depth.
- how to apply: when a module touches a question that isn't needed to
  continue, give it one `callout side` line that links to
  `appendix/<slug>.html`, and write the full answer there (SITE_SPEC §4b).
  Learner questions that are side topics become new appendix entries.
- applies to: content, design
- status: folded (Phase 1 gate, 2026-12-14); still applies to every module
- folded into: docs/SITE_SPEC.md §4b, D-013

### L-004 — Match the newest package code on disk, committed or not
- from: N-008
- why: the user keeps working in the package between sessions and doesn't
  always commit; the site should teach what the code does now.
- how to apply: at the start of a package update run `git status` and
  `git log` in the package. Update the site to the working tree; set
  `SITE.packageCommit` to `<HEAD> + uncommitted changes (<date>)` and log
  the checksum (D-015). Run measurements on a copy of the working tree.
- applies to: process
- status: folded (Phase 1 gate, 2026-12-14); still applies to every session
- folded into: AGENTS.md §3, D-015; check script `tools/quotecheck.py`

---

<!-- Lesson template

### L-000 — <rule in one line>
- from: N-000, N-000
- why: what the learner experienced
- how to apply: concrete checklist for writing a module
- applies to: content | design | widgets | quizzes | exercises | process
- status: active
- folded into: — (or docs/CONTENT_GUIDE.md §N)

-->
