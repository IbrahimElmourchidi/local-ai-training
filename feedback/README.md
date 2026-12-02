# feedback/ — the learner's notes, and how they make each phase better

The user reads each site as a learner and shares notes. Every note is
recorded, acted on, and its lesson is carried into every later phase. Phase
N+1 must be better than Phase N because of these notes.

## Files

| File | What it is | Who writes |
|---|---|---|
| `inbox/` | Raw note files the user drops here (exported from the site's Notes panel, or written by hand). Processed at session start. | User |
| `NOTES.md` | **Every** note, one entry each, with the user's exact words, classification, action and status. | Agent |
| `LESSONS.md` | General rules distilled from notes ("always show the output of a code sample"). Apply to all future work. | Agent |
| `retros/phase-N.md` | Retrospective written when a phase is finished, before the next phase starts. | Agent, with the user |

## How notes arrive

1. **In chat:** the user types notes while reading ("in streams module the
   marble diagram is confusing…"). Any message that comments on site
   content, design, difficulty or the process is a note.
2. **From the site:** every page has a **Notes** panel (shared component,
   see `docs/SITE_SPEC.md` §5). It saves notes in the browser with the page
   and section they were written on, and an **Export** button copies them
   as Markdown in the inbox format below. The user pastes them into chat or
   saves them as `inbox/YYYY-MM-DD-<anything>.md`.
3. **By hand:** any Markdown file in `inbox/`.

Inbox format (what the site exports; hand-written files may be looser). A saved note can be edited in the panel; an
edited note is exported again with an `edited:` date, and replaces the
earlier version of the same note (same page and date) in `NOTES.md`. The site's
export starts with one `<!-- notes exported … -->` comment line, then the list:

```markdown
- page: learn/02-streams.html#broadcast
  module: p1-m02
  date: 2026-12-05
  selected: "a broadcast stream can have many listeners"   (optional)
  edited: 2026-12-06                                      (optional: the note was changed after it was saved)
  note: I didn't get why I'd need a broadcast stream here.
```

## Processing a note (the agent's procedure)

Do this **before any other work** in the session, and immediately when a
note arrives in chat.

1. **Record** it in `NOTES.md` with the next ID (`N-001`, `N-002`, …). Copy
   the user's words exactly. Don't summarise them away.
2. **Classify**:
   - **type:** `error` (wrong/broken) · `unclear` · `too-hard` · `too-easy` ·
     `too-long` · `missing` · `design` · `widget` · `idea` · `process`
   - **scope:** `local` (this page only) · `phase` (this whole site) ·
     `global` (all current and future phases)
   - **priority:** `P1` (wrong or blocking, fix now) · `P2` (fix this
     phase) · `P3` (nice to have)
3. **Act**:
   - `local` / `phase`: fix it now if quick, otherwise add it to "Next steps"
     in `HANDOVER.md`. Note the files changed.
   - `global`: also add or update a rule in `LESSONS.md` (`L-NNN`), and when
     the rule is stable, fold it into `docs/CONTENT_GUIDE.md` or
     `docs/SITE_SPEC.md` (note "from L-NNN" there).
   - If the note questions a decision, add an entry to `docs/DECISIONS.md`.
   - If the note asks a question about the topic, answer it in chat as
     well. A learner question usually means the page should answer it too.
4. **Confirm** to the user in one short line per note: ID, what you did, or
   when it'll be done. Example: "N-014 recorded: marble diagram gets labels;
   fixed in 02-streams.html."
5. **Close** the note (`status: applied`, with the date and files) once the
   fix is done and checked. Notes are never deleted. Rejected ones get
   `status: wontfix` and a reason the user agreed with.
6. Move processed inbox files to `inbox/processed/`.

## Phase gate (before starting the next phase)

A new phase may not start until:

1. Every `P1`/`P2` note for the finished phase is `applied` or explicitly
   deferred by the user.
2. `retros/phase-N.md` is written from `templates/phase-retro.md`: what
   worked, what didn't, numbers (notes by type), and the concrete changes
   for the next phase.
3. `LESSONS.md` has been reviewed: each rule is still true, and the rules
   are reflected in the guides.
4. The next phase's curriculum file has been revised with the lessons
   (record what changed in the retro).
5. The user has said to start the next phase.

## Measuring "better than the previous phase"

The retro counts notes per type and per 10 modules. A better phase has fewer
`error`/`unclear` notes. If a lesson keeps producing the same note type,
the rule isn't working: rewrite it.
