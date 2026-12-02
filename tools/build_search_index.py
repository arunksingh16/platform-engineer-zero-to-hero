#!/usr/bin/env python3
"""Build search-index.json for the site's client-side search.

The site is static HTML with no build step, so the search index is generated
ahead of time and committed. Re-run this after adding or editing lessons:

    python3 tools/build_search_index.py          # rewrite search-index.json
    python3 tools/build_search_index.py --check  # exit 1 if it is out of date

Standard library only. Explorable diagrams (*/diagrams/*) are skipped: they are
embedded in lessons and their text is mostly labels.
"""
import json
import re
import sys
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "search-index.json"
SKIP_DIRS = {".git", "node_modules", "dist", ".archify", "diagrams", "tools"}
SKIP_FILES = {"search.html"}


class PageText(HTMLParser):
    """Collects title, description, headings and visible text from one page."""

    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.title = ""
        self.description = ""
        self.h1 = ""
        self.headings = []
        self.body = []
        self._stack = []
        self._skip = 0  # depth inside script/style/template/svg
        self._in_main = False
        self._heading = None
        self.redirect = False

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "meta" and a.get("name") == "description":
            self.description = (a.get("content") or "").strip()
        if tag == "meta" and (a.get("http-equiv") or "").lower() == "refresh":
            self.redirect = True
        if tag == "br" and self._heading is not None:
            self._heading[1] += " "
            return
        if tag in ("script", "style", "template", "svg", "noscript"):
            self._skip += 1
        if tag == "main":
            self._in_main = True
        if tag in ("h1", "h2", "h3"):
            self._heading = [tag, ""]
        self._stack.append(tag)

    def handle_endtag(self, tag):
        if tag in ("script", "style", "template", "svg", "noscript") and self._skip:
            self._skip -= 1
        if tag == "main":
            self._in_main = False
        if tag in ("h1", "h2", "h3") and self._heading:
            text = " ".join(self._heading[1].split())
            if self._heading[0] == "h1" and not self.h1:
                self.h1 = text
            elif text:
                self.headings.append(text)
            self._heading = None
        if self._stack and self._stack[-1] == tag:
            self._stack.pop()

    def handle_data(self, data):
        if self._stack and self._stack[-1] == "title":
            self.title += data
            return
        if self._skip:
            return
        if self._heading is not None:
            self._heading[1] += data
        # pages without <main> (rare) still get indexed from the whole body
        if self._in_main or "main" not in self._stack:
            self.body.append(data)


def course_folder_title(path):
    """Title from the nearest lessons.js, or None for pages outside a course."""
    for folder in [path.parent, *path.parent.parents]:
        lessons = folder / "lessons.js"
        if lessons.exists():
            match = re.search(r'title:\s*"([^"]+)"', lessons.read_text(encoding="utf-8"))
            if match:
                return match.group(1)
        if folder == ROOT:
            break
    return None


def split_title(title):
    """("Topic", "Course") from "Topic · Course" or "Topic | Course"."""
    for sep in ("·", "|", "—"):
        if sep in title:
            head, _, tail = title.rpartition(sep)
            return head.strip(), tail.strip()
    return title.strip(), ""


def build():
    pages = []
    for path in sorted(ROOT.rglob("*.html")):
        rel = path.relative_to(ROOT)
        if any(part in SKIP_DIRS for part in rel.parts) or rel.name in SKIP_FILES:
            continue
        parser = PageText()
        parser.feed(path.read_text(encoding="utf-8"))
        title = " ".join(parser.title.split())
        body = " ".join(" ".join(parser.body).split())
        if parser.redirect or (not title and not body):
            continue
        course = course_folder_title(path)
        topic, tail = split_title(title)
        pages.append({
            "u": rel.as_posix(),
            # lessons are named by their h1; site pages by their <title>, since their h1 is a slogan
            "t": (parser.h1 or topic) if course else topic,
            "c": course or tail or "The platform handbook",
            "d": parser.description,
            "h": parser.headings,
            "b": body,
        })
    return json.dumps(pages, ensure_ascii=False, separators=(",", ":")) + "\n"


def main():
    text = build()
    if "--check" in sys.argv:
        current = OUT.read_text(encoding="utf-8") if OUT.exists() else ""
        if current != text:
            print("search-index.json is out of date. Run: python3 tools/build_search_index.py")
            return 1
        print("search-index.json is up to date.")
        return 0
    OUT.write_text(text, encoding="utf-8")
    print(f"Wrote {OUT.relative_to(ROOT)}: {len(json.loads(text))} pages, {len(text) // 1024} KB")
    return 0


if __name__ == "__main__":
    sys.exit(main())
