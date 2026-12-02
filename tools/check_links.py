#!/usr/bin/env python3
"""Check local links and #anchors in static HTML sites.

Usage:
    python3 tools/check_links.py sites/phase-1-dart-foundations [more dirs...]
    python3 tools/check_links.py sites            # every site

Checks every href/src in every .html file:
  - relative file targets exist (folder links must point at a file,
    because file:// does not open a folder's index.html)
  - #fragments exist as an id="..." in the target page
External links (http:, https:, mailto:, data:, javascript:) are listed but not
fetched. Exit code 1 if anything is broken.
"""
import re
import sys
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit, unquote

EXTERNAL = ("http:", "https:", "mailto:", "data:", "javascript:", "tel:")


class Collector(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links, self.ids = [], set()

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if a.get("id"):
            self.ids.add(a["id"])
        if tag == "a" and a.get("name"):
            self.ids.add(a["name"])
        for key in ("href", "src"):
            if a.get(key) and not (tag == "link" and a.get("rel") == "preconnect"):
                self.links.append((key, a[key], self.getpos()[0]))


def parse(path, cache={}):
    if path not in cache:
        c = Collector()
        c.feed(path.read_text(encoding="utf-8", errors="replace"))
        cache[path] = c
    return cache[path]


def main(args):
    if not args:
        print(__doc__)
        return 2
    pages = []
    for a in args:
        p = Path(a)
        pages += [p] if p.is_file() else sorted(p.rglob("*.html"))
    broken, external = [], set()
    for page in pages:
        for key, url, line in parse(page).links:
            if url.startswith(EXTERNAL):
                external.add(url)
                continue
            if url.startswith("{{") or "${" in url:  # template placeholders
                continue
            parts = urlsplit(url)
            target = page if not parts.path else (page.parent / unquote(parts.path)).resolve()
            where = f"{page}:{line}"
            if not target.exists():
                broken.append(f"{where}: missing file -> {url}")
                continue
            if target.is_dir():
                broken.append(f"{where}: links to a folder (use .../index.html) -> {url}")
                continue
            if parts.fragment and target.suffix == ".html":
                if parts.fragment not in parse(target).ids:
                    broken.append(f"{where}: missing #{parts.fragment} in {target.name} -> {url}")
    print(f"checked {len(pages)} page(s); {len(external)} external link(s) not fetched")
    for b in broken:
        print("BROKEN", b)
    print("OK" if not broken else f"{len(broken)} broken link(s)")
    return 1 if broken else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
