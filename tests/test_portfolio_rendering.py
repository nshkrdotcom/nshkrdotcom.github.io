#!/usr/bin/env python3
"""Check the featured order and experimental badges in a built homepage."""

from html.parser import HTMLParser
import json
from pathlib import Path
import sys


class PortfolioPage(HTMLParser):
    def __init__(self, html):
        super().__init__()
        self.sections = []
        self.in_featured = False
        self.featured = []
        self.experimental = []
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

    def handle_endtag(self, tag):
        if tag == "section":
            self.in_featured = False


root = Path(__file__).resolve().parents[1]
policy = json.loads((root / "data" / "portfolio.json").read_text())
repo_data = (root / "data" / "repos.yml").read_text()
page = PortfolioPage(Path(sys.argv[1]).read_text())

expected_featured = [f"https://github.com/{entry['repo']}" for entry in policy["featured"]]
assert page.featured == expected_featured, page.featured
assert page.sections == ["featured", "research", "experimental"], page.sections
expected_badges = repo_data.splitlines().count("    experimental: true")
assert len(set(page.experimental)) == len(page.experimental) == expected_badges, page.experimental
assert not set(page.featured) & set(page.experimental)
print(f"Verified {len(page.featured)} featured projects and {expected_badges} experimental badges.")
