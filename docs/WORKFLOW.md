# Workflow — how every work session runs

The work is spread over many days and possibly several agents. This procedure
keeps every session resumable.

## 1. Start of session (≈5 min)

1. Read `HANDOVER.md` (current state, next steps, open questions).
2. Read the newest file in `logs/sessions/`.
3. Read `docs/ROADMAP.md` to see statuses.
4. Read `feedback/LESSONS.md` (rules from learner notes; mandatory).
5. Process learner notes: every file in `feedback/inbox/` (and any notes in
   the user's first message), following `feedback/README.md`. P1 notes are
   fixed before new work.
6. Pick the task: by default the first item under "Next steps" in the
   handover. Tell the user in one paragraph what you plan to do.
7. Create today's log file from the template in §5 (fill it in as you go, not
   only at the end).

## 2. Order of work (overall)

1. **Foundation (once):** build `shared/core.css` + `shared/core.js`, and a
   sample module page that uses every component. Approve the look with the
   user before building modules.
2. **Per site:** scaffold → `site-data.js` → home → learn index → modules in
   order → playground → glossary → cheat sheet → level quiz → capstone →
   resources → final QA.
3. Build **Phase 1 completely** before starting Phase 2. The user reads
   each module as it's finished and sends notes; notes are processed as they
   arrive (`feedback/README.md`).
4. **Phase gate** before every new phase: retro (`templates/phase-retro.md`
   → `feedback/retros/phase-N.md`), lessons folded into the guides and
   `shared/`, next curriculum revised, user says go.

## 3. Building one module

1. Read the module's entry in `curriculum/phase-N-*.md`, and check
   `feedback/LESSONS.md` for every `active` lesson that applies.
2. Read every package file listed under "Package anchors". Copy the exact
   excerpts you'll use into your notes, with paths.
3. Verify the facts you'll teach against official docs (see
   `docs/CONTENT_GUIDE.md` §4). Note the URLs.
4. Fill `templates/module-outline.md` (in the scratchpad is fine).
5. Write the HTML page from the outline, using shared components only. A new
   widget goes in `assets/widgets/`; it's added to `playground.html` too.
6. Add the module's glossary terms and search entries to `site-data.js`.
7. If the exercise can be run here (Dart, C, CMake on Linux), run the
   solution and note the result.
8. Run the checks (§4).
9. Set the module's status in `docs/ROADMAP.md`.

## 4. Checks (Definition of done)

A module (or page) is **done** only when all of these are true:

- [ ] Follows the page anatomy in `docs/SITE_SPEC.md` §4.
- [ ] Objectives from the curriculum are all covered.
- [ ] Package excerpts quoted exactly, with paths, from the file as it is now.
- [ ] Facts verified; sources listed in the session log; no unresolved
      `TODO verify` (or they're listed in the handover).
- [ ] Widget works and is labelled as a simulation where relevant.
- [ ] Every quiz option has an explanation.
- [ ] `python3 tools/check_links.py sites/<site>` reports no broken links.
- [ ] Opens via `file://` and via `python3 -m http.server`.
- [ ] No console errors (check in the browser DevTools).
- [ ] Light and dark themes both readable; layout fine at 375px width.
- [ ] Keyboard: can reach and operate every control; focus visible.
- [ ] Every `active` lesson in `feedback/LESSONS.md` applied (list the
      L-IDs in the session log).
- [ ] Notes panel present; every H2/H3 has an `id`.
- [ ] `docs/ROADMAP.md` updated.

Statuses used in the roadmap: `todo` → `outlined` → `drafted` (page exists,
checks not all passing) → `done` → `reviewed` (the user has read it and
approved it).

## 5. End of session (≈10 min, never skip)

1. Finish or roll back half-done edits, so every page that exists still opens.
2. Update statuses in `docs/ROADMAP.md`.
3. Complete today's session log:
   `logs/sessions/YYYY-MM-DD_NN_<short-topic>.md` (NN = session number of the
   day, 01, 02 …), using this template:

```markdown
# Session YYYY-MM-DD #NN — <topic>

- Agent/model:
- Goal:

## Done
- …

## Files changed
- …

## Sources checked
- <url> — what it confirmed

## Learner notes processed
- N-… — action, status

## Lessons applied
- L-…

## Problems / surprises
- …

## Not finished
- …

## Next
- …
```

4. Add one row to `logs/SESSION_LOG.md`.
5. Add any decisions to `docs/DECISIONS.md` (append only). Check that every
   note recorded this session has an action and a status in
   `feedback/NOTES.md`.
6. **Rewrite** `HANDOVER.md` so a fresh agent could continue with no other
   context: current state, exact next steps (first one concrete enough to
   start immediately), open notes, open questions, known issues.
7. Commit: `git add -A && git commit -m "<what changed>"` (no AI
   attribution). Push only if allowed (AGENTS.md rule 9).

## 6. Changing shared code

1. Edit `shared/core.css` / `shared/core.js`.
2. Run `tools/sync-shared.sh` (copies to every site that exists).
3. Open one page of every existing site to check nothing broke.
4. Log it, and add a decision entry if the change affects the spec.

## 7. When the reference package changes

If `git -C /media/hema/work/Utanium/packages/bitnet_flutter_ai log -1` shows a
newer commit than the snapshot in `AGENTS.md`:

1. Don't update everything at once. Note it in the handover.
2. When you touch a module, re-read its anchors; if an excerpt changed,
   update it and the page footer's commit.
3. Bigger changes (new modules needed) go into the curriculum file and the
   roadmap as `todo`.
