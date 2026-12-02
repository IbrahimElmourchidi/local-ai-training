# Learner notes register

Every note the user shares, newest at the bottom. Procedure:
`feedback/README.md`. Never delete entries; close them with a status.

Statuses: `open` → `in-progress` → `applied` | `deferred` (user agreed) |
`wontfix` (user agreed, reason given).

## Summary

| ID | Date | Where | Type | Scope | Prio | Status | Lesson |
|---|---|---|---|---|---|---|---|
| N-001 | 2026-12-02 | reports / roadmap | process | global | P2 | applied | L-001 |
| N-002 | 2026-12-02 | Phase 1 top bar (all pages) | design | global | P1 | applied | L-002 |
| N-003 | 2026-12-02 | Notes panel (all pages) | widget | global | P2 | applied | — |

### N-001 — Give the full phase time estimate
- date: 2026-12-02 · source: chat (after the M00–M09 report)
- where: end-of-work reports; `docs/ROADMAP.md` (process)
- user's words:
  > NEXT time add full phase time estimage
- type: process · scope: global · priority: P2
- action: Read as the learner's total time for a whole phase (sum of module
  minutes + capstone). Added a "Learner time" column to the ROADMAP overall
  table for all 7 phases (module sums from the curricula + capstone); every
  report that covers a phase's modules now states the phase total. Rule L-001.
- files: docs/ROADMAP.md, feedback/LESSONS.md
- lesson: L-001
- status: applied
- closed: 2026-12-02 (session 03)

### N-002 — Playground, cheat sheet, glossary, capstone "not working"
- date: 2026-12-02 · source: chat
- where: sites/phase-1-dart-foundations top bar (every page)
- user's words:
  > why playground and cheat sheet , glossary, capstone are not worknig?
- type: design · scope: global · priority: P1
- action: Two causes. (1) Playground, cheat sheet and capstone are not built
  yet: the top bar rendered them as normal-looking links with no href and no
  "soon" mark, so they looked broken. Top-bar items for unbuilt pages now show
  a visible "soon" tag, muted style and a "Coming soon" tooltip (shared/core.js
  + core.css, synced). (2) The glossary is built, but port 8000 was still
  served by the old design-sample server in `shared/` from the design review,
  so `cd sites && python3 -m http.server 8000` could not start and the URL I
  gave returned 404. Stopped it; port 8000 now serves `sites/`.
  Below 1440px the top bar drops the "Ctrl K" hint and tightens link
  padding to make room; at 1024px the site name is still shortened with "…".
- files: shared/core.js, shared/core.css, sites/phase-1-dart-foundations/assets/core/*
- lesson: L-002
- status: applied
- closed: 2026-12-02 (session 03)

### N-003 — Saved notes can't be edited
- date: 2026-12-02 · source: chat
- where: Notes panel (shared/core.js, every page)
- user's words:
  > when save a note I can't edit it
- type: widget · scope: global · priority: P2
- action: The panel only had delete. Each saved note now has "✎ Edit": the
  text opens in place with Cancel / Save changes (Ctrl/⌘+Enter saves, Esc
  cancels, an empty note is refused). An edited note shows "edited <date>";
  if it was already exported it becomes "new" again and exports with an
  `edited:` line (documented in feedback/README.md). Tested in headless
  Chrome: save, edit, keyboard, cancel, export, both themes, 375px.
- files: shared/core.js, shared/core.css, sites/phase-1-dart-foundations/assets/core/*, feedback/README.md
- lesson: —
- status: applied
- closed: 2026-12-02 (session 03)

---

<!-- Entry template — copy below this line for each note

### N-000 — <short title>
- date: YYYY-MM-DD · source: chat | inbox/<file> | site-export
- where: sites/phase-1-dart-foundations/learn/02-streams.html#broadcast (module p1-m02)
- user's words:
  > exact text of the note
- type: unclear · scope: local · priority: P2
- action: what will be / was changed, and why
- files: sites/…/learn/02-streams.html
- lesson: L-000 (if global) or —
- status: open
- closed: YYYY-MM-DD (session NN)

-->
