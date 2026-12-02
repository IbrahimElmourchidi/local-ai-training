# CLAUDE.md

@AGENTS.md

## Claude Code specifics

- First action in a session: read `HANDOVER.md`, the newest file in
  `logs/sessions/`, `docs/ROADMAP.md` and `feedback/LESSONS.md`, and process
  `feedback/inbox/`. Then say in one short paragraph
  what you will do this session, and wait if the user wants something else.
- The reference package lives outside this folder
  (`/media/hema/work/Utanium/packages/bitnet_flutter_ai`). Read it with the
  Read/Bash tools; never edit it.
- To preview a site:
  `cd sites/<site> && python3 -m http.server 8000`, then open
  http://localhost:8000. Also open `index.html` directly once to confirm
  `file://` works.
- Before writing about Dart/Flutter/FFI/llama.cpp behaviour you are not
  certain of, check the official docs (use the web-fetch agent or WebSearch).
  Record the URLs you used in the session log.
- Use the scratchpad for temporary files. Everything the user keeps belongs in
  this folder.
- The user is the learner and reads each site while it's built. Treat any
  comment on content, design, difficulty or process as a **note**: record it
  in `feedback/NOTES.md` first (exact words), then classify, act and confirm
  in one line per note ("N-007 recorded: … fixed in …"). If several notes
  come in one message, give each its own ID. A question about the topic is
  also a note: answer it in chat, and record it as `missing`/`unclear` so
  the page gets improved.
- Git: never add Co-Authored-By lines, "Generated with" footers or any AI
  attribution (this is also in the user's global CLAUDE.md).
