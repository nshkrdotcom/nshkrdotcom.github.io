"""Check the published navigation in either normal or minified Hugo output."""
from html.parser import HTMLParser
from pathlib import Path
import sys


class Page(HTMLParser):
    def __init__(self, url):
        super().__init__()
        self.ids = set()
        self.links = []
        self.notes = []
        self.plates = 0
        self.feed((root / url.lstrip("/") / "index.html").read_text())

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        self.ids.add(a.get("id"))
        classes = a.get("class", "").split()
        if "history-plate" in classes:
            self.plates += 1
        if tag == "a":
            self.links.append(a.get("href", ""))
            if "field-note" in classes:
                self.notes.append(a["href"])


if __name__ == "__main__":
    root = Path(sys.argv[1]) if len(sys.argv) > 1 else Path("public")
    register = Page("/lab/")
    series = Page("/blog/series/")
    archive = Page("/blog/archive/")
    plates = Page("/nshkr/")
    assert plates.plates == 5
    for key in ("machine", "workshop", "model", "proof"):
        assert key in series.ids and "/blog/series/#" + key in register.links
    assert len(register.notes) == len(set(register.notes)) >= 27
    for url in register.notes:
        assert url in archive.links, url
        post = Page(url)
        if url in series.links:
            assert any(h.startswith("/blog/series/#") for h in post.links), url
    for page in (series, archive, plates, Page("/notebook/"), *map(Page, register.notes)):
        for href in page.links:
            if href.startswith(("/blog/", "/notebook/", "/nshkr/")):
                url, _, anchor = href.partition("#")
                # Markdown alternatives are direct files, not HTML page routes.
                # Check that they exist without applying HTML anchor semantics.
                if url.endswith("/index.md"):
                    assert (root / url.lstrip("/")).is_file(), href
                    continue
                assert (root / url.lstrip("/") / "index.html").is_file(), href
                if anchor:
                    assert anchor in Page(url).ids, href
    print(f"Verified {len(register.notes)} monthly essays, four paths and five drawings.")
