# Session 2026-12-02 #02 — Feedback system, English only, git

- Agent/model: Claude Code (Opus 5.5)
- Goal: apply the user's decisions: no Arabic; make the folder a git repo
  with the given GitHub remote; build only Phase 1 first and add a mechanism
  for the agent to capture the user's reading notes so every phase improves on
  the one before.

## User's words (decisions)

> no need for arabic version. yes, create a repo for the folder. […] I will
> create only the phase 1 site at the begining and while reading it I will
> share notes, I want the agent to take these notes and record them. so that
> the next phase is better thant the previous one and so on.

## Done

- D-007 English only; D-008 phase-by-phase with feedback loop; D-009 git.
- New `feedback/`: README (procedure: record → classify → act → confirm →
  close; phase gate; how improvement is measured), NOTES.md (register),
  LESSONS.md (rules), `inbox/` (+`processed/`), `retros/`.
- New `templates/phase-retro.md`.
- AGENTS.md: folder map, start-of-session rule reads LESSONS + processes
  inbox; git rule (commit each session, push only with permission); rules 11
  (notes first), 12 (one phase at a time, lessons mandatory), 13 (English).
- CLAUDE.md: how to treat notes in chat (IDs, one-line confirmations).
- SITE_SPEC: Notes panel component (in-page notes, auto context, Markdown
  export/download in inbox format); §8 English only; §9 feedback loop.
- WORKFLOW: notes processing at session start, lessons in definition of done,
  phase gate, commit step; log template gained "Learner notes processed" and
  "Lessons applied".
- ROADMAP: phase-gate row per phase; Notes panel in shared core.js item.
- `.gitignore`, `git init`, remote `origin`, initial commit, pushed to `main`.

## Learner notes processed
- none (system just created)

## Next
- See HANDOVER.md: build `shared/` including the Notes panel.
