from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit
import sys

ROOT = Path(__file__).resolve().parents[1]
ERRORS = []


class LocalReferenceChecker(HTMLParser):
    def __init__(self, html_file):
        super().__init__(convert_charrefs=True)
        self.html_file = html_file

    def handle_starttag(self, tag, attrs):
        values = dict(attrs)
        for attribute in ("src", "href"):
            value = values.get(attribute)
            if not value:
                continue
            value = value.strip()
            if value.startswith(("#", "//")):
                continue
            parsed = urlsplit(value)
            if parsed.scheme or not parsed.path:
                continue
            target = (self.html_file.parent / unquote(parsed.path)).resolve()
            if not target.is_file():
                ERRORS.append(
                    f"{self.html_file.relative_to(ROOT)}: "
                    f"missing {attribute} target {value!r}"
                )


def main():
    html_files = sorted(ROOT.rglob("*.html"))
    if not html_files:
        print("No HTML files found.")
        return 1

    for html_file in html_files:
        checker = LocalReferenceChecker(html_file)
        checker.feed(html_file.read_text(encoding="utf-8"))

    if ERRORS:
        print("\n".join(ERRORS))
        return 1

    print(f"Checked {len(html_files)} HTML files: local links and assets exist.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
