# shared/ — the design system (source of truth)

Not built yet. This is the first build task (see `HANDOVER.md`).

Files to create:

| File | Contents |
|---|---|
| `core.css` | Design tokens (`docs/SITE_SPEC.md` §6), light/dark themes, layout (top bar, sidebar, content, right rail), and every component in §5 |
| `core.js` | Reads `window.SITE`; builds sidebar, breadcrumb helpers, prev/next, search palette (⌘K/Ctrl+K and `/`), tabs, stepper, quiz, glossary tooltips, copy buttons, progress (`localStorage`), theme toggle, **Notes panel** with Markdown export (`docs/SITE_SPEC.md` §5, `feedback/README.md`); `window.Widgets.register(name, mount)` |
| `sample-module.html` | One page using every component with placeholder content, for design approval and as the copy source for new module pages |
| `page-skeleton.html` | Minimal page with header/footer/landmarks to start any new page |

Rules:
- Only edit here, then run `tools/sync-shared.sh`.
- No dependencies, no CDN, no web fonts. Must work on `file://`.
- Keep `core.js` framework-free and readable (it's also teaching material).
