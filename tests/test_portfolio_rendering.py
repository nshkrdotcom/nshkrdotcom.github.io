#!/usr/bin/env python3
"""Check the featured order and experimental badges in a built homepage."""

from html.parser import HTMLParser
import re
from collections import Counter
from pathlib import Path
import sys


class PortfolioPage(HTMLParser):
    def __init__(self, html):
        super().__init__()
        self.sections = []
        self.in_featured = False
        self.featured = []
        self.experimental = []
        self.atlas = []
        self.feed(html)

    def handle_starttag(self, tag, attributes):
        attrs = dict(attributes)
        if tag == "section" and "id" in attrs:
            self.sections.append(attrs["id"])
        if tag == "section" and attrs.get("id") == "featured":
            self.in_featured = True
        if tag != "a":
            return
        url = attrs.get("href", "")
        if self.in_featured and url.startswith("https://github.com/"):
            self.featured.append(url)
        if attrs.get("class") == "repo-chip":
            self.experimental.append(url)
        if attrs.get("class") == "atlas-repo":
            self.atlas.append(url.lower())

    def handle_endtag(self, tag):
        if tag == "section":
            self.in_featured = False


root = Path(__file__).resolve().parents[1]
repo_data = (root / "data" / "repos.yml").read_text()
page = PortfolioPage(Path(sys.argv[1]).read_text())
entries = re.split(r'^  "[^"]+/[^"]+":$', repo_data, flags=re.M)[1:]
expected_atlas = Counter()
featured = {}
for entry in entries:
    url = re.search(r'^    url: "([^"]+)"$', entry, re.M)[1]
    expected_atlas[url.lower()] += 1
    if "    featured: true" in entry.splitlines():
        featured[url] = int(re.search(r'^    stars: (\d+)$', entry, re.M)[1])
assert set(page.featured) == featured.keys(), page.featured
assert [featured[url] for url in page.featured] == sorted(featured.values(), reverse=True)
assert page.sections[-2:] == ["research", "experimental"], page.sections
actual_atlas = Counter(page.atlas)
assert actual_atlas == expected_atlas and all(n == 1 for n in actual_atlas.values()), (
    "missing", expected_atlas - actual_atlas, "extra or duplicate", actual_atlas - expected_atlas
)
expected_badges = repo_data.splitlines().count("    experimental: true")
assert len(set(page.experimental)) == len(page.experimental) == expected_badges, page.experimental
assert not set(page.featured) & set(page.experimental)
print(f"Verified {len(page.atlas)} atlas entries, {len(page.featured)} featured projects, and {expected_badges} experimental badges.")
