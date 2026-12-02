# Content guide

How to write modules, quizzes and examples so they teach well and are correct.

## 1. Who we write for

A junior Flutter developer who can build screens with widgets and
`setState`, has used `pub add`, and has never touched isolates, platform
channels, C, CMake or AI models. They are learning so they can **understand
and maintain** `bitnet_flutter_ai`, and later build packages like it.

Assume nothing beyond that. If a module needs a concept from an earlier
module, link to it under "Prerequisites".

## 2. Voice and style

- Plain English, short sentences, second person ("you"). Present tense.
- One idea per paragraph. If a paragraph needs a second idea, split it.
- Define each new term in the sentence where it first appears, then link it
  to the glossary. Example: "An **isolate** is a Dart worker with its own
  memory; it can't see your variables, so you send it messages."
- Concrete before abstract: show the small example, then name the concept.
- Explain *why* before *how*: what problem would you have without this?
- No filler ("simply", "just", "obviously", "it's easy"). Nothing is obvious
  to a beginner.
- No hype or marketing tone. No emojis in body text (icons on card headers
  are fine).
- Keep code examples short: under ~25 lines on the page. Longer code goes in
  an exercise solution.
- Use the same names across a phase (e.g. the running example is always a
  "token stream" in Phase 1).

## 3. Accuracy rules

1. Verify every API, flag, command and default value against an official
   source before you write it (§4). Write down the URLs in the session log.
2. Record versions. The curriculum targets Dart `3.14`, Flutter `3.50`
   (the package's minimums), and the package at commit `f18e6d7`. If you
   explain behaviour that changed between versions, say which version.
3. Package excerpts are quoted exactly from the file you just read. Never
   paraphrase code and present it as the package's.
4. Simulations must match reality. If you simplify (e.g. a toy tokenizer),
   say "simplified" on the widget and explain the difference in one line.
5. If you can't verify something, leave it out or mark
   `<!-- TODO verify: … -->` and list it in `HANDOVER.md`.
6. Numbers (tokens/s, model sizes, memory use) need a source or a shown
   calculation.

## 4. Sources (in order of preference)

- Dart: dart.dev (language tour, `dart:async`, `dart:isolate`, `dart:ffi`
  guides), api.dart.dev
- Flutter: docs.flutter.dev (plugin development, platform channels, FFI on
  Android/iOS/Linux, web), api.flutter.dev
- Packages: the package's pub.dev page and repository README (ffi, ffigen,
  jni, jnigen, objective_c, http, crypto, path_provider, mocktail)
- Native: cmake.org docs, developer.android.com/ndk, developer.apple.com
  (xcframeworks, SwiftPM), cppreference.com, gcc/clang manuals
- Web: developer.mozilla.org (MDN), emscripten.org, webassembly.org,
  web.dev
- AI: the llama.cpp repository (README, `include/llama.h`, `grammars/`),
  the GGUF spec in the ggml repo, the BitNet b1.58 papers (arXiv) and the
  microsoft/BitNet repository, Hugging Face docs (tokenizers, chat templates)
- Release: dart.dev/tools/pub (publishing, versioning), semver.org,
  keepachangelog.com, choosealicense.com, docs.github.com (Actions)

Blogs and Stack Overflow can give you ideas, but they don't count as
verification.

## 5. Module recipe

Copy `templates/module-outline.md`, fill it in under the module's heading in
the phase curriculum or in a scratch file, then build the HTML page from it.
Every module has:

- **Learning objectives**: 3–5, each starting with a verb the learner can
  show ("explain", "write", "spot", "choose").
- **Why this matters**: tie the topic to a concrete moment in the package.
- **Concept sections**: 2–5 H2s.
- **Guided walkthrough**: the hardest idea, animated step by step.
- **Try it yourself**: a simulator where the learner changes inputs.
- **In the real package**: 1–3 exact excerpts, each with "what to notice".
- **Common mistakes**: 3–5 items, each with the symptom the learner would
  see (error message, jank, crash, leak).
- **Exercise**: done on the learner's machine, with hints and a solution.
- **Quiz**: 4–7 questions (§6).
- **Key takeaways**: 3–5 bullets.

## 6. Quiz rules

- Test understanding, not recall of trivia. Prefer "what happens when…",
  "which line causes…", "which approach fits…".
- 3–4 options each. Wrong options are plausible beginner misconceptions.
- **Every option gets an explanation**, right ones included.
- Mix in at least one code-reading question per module.
- Quiz JSON shape (what `core.js` reads; text fields are HTML, so escape
  `<` as `&lt;`):

```json
{ "questions": [
  { "q": "What does <code>await for</code> do when the stream emits an error?",
    "code": "optional snippet (plain text)",
    "options": [
      { "t": "Throws it at the await for line", "ok": true,
        "why": "Errors are delivered to the loop and thrown there; wrap it in try/catch." },
      { "t": "Skips the error and continues",
        "why": "That's handleError's job; await for stops on the first error." }
    ] } ] }
```

## 7. Exercises

- Doable in 10–40 minutes on Linux (the learner's machine). If a task needs a
  Mac (iOS), offer a Linux alternative or mark it "Mac only".
- Give the exact commands to create the project and run it.
- Solutions are complete and runnable. Note the SDK version you tested with.
  If you didn't run it, write "untested" in the session log.

## 8. Diagrams

Inline SVG, drawn with the design tokens (use `currentColor` and CSS
variables so themes work). Keep labels as real text (searchable, accessible).
Common diagrams to reuse across phases: the package layer cake (Flutter UI →
Dart API → isolate → FFI → C bridge → llama.cpp → CPU), the event loop, and
the build pipeline.
