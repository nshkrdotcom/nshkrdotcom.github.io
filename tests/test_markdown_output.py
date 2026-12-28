#!/usr/bin/env python3
"""Verify Markdown (/index.md) outputs and SEO head tags across the built site."""

from pathlib import Path
from html.parser import HTMLParser
import json
import re
import sys
import yaml


def extract_jsonld_blocks(html: str) -> list[dict]:
    blocks = re.findall(
        r'<script[^>]+type=["\']application/ld\+json["\'][^>]*>(.*?)</script>',
        html,
        flags=re.S | re.I,
    )
    return [json.loads(b.strip()) for b in blocks]


def main() -> int:
    root = Path(__file__).resolve().parents[1]
    public = Path(sys.argv[1]) if len(sys.argv) > 1 else root / "public"
    manifest = yaml.safe_load((root / "data" / "lab_manifest.yml").read_text(encoding="utf-8")) or {}
    forbidden = [t.lower() for t in manifest.get("private_guardrail_terms", [])]

    required_md = [
        "index.md",
        "lab/index.md",
        "composition/index.md",
        "projects/index.md",
        "research/index.md",
        "blog/index.md",
        "blog/archive/index.md",
        "blog/series/index.md",
        "aska/index.md",
        "chronoledger/index.md",
        "colophon/index.md",
        "ecosystem/index.md",
        "for-agents/index.md",
        "hackerspace/index.md",
        "nshkr/index.md",
        "notebook/index.md",
    ]
    for rel in required_md:
        path = public / rel
        assert path.is_file(), f"Missing Markdown output: {rel}"
        text = path.read_text(encoding="utf-8")
        assert len(text.strip()) > 80, f"Markdown output too short: {rel}"
        assert "{{<" not in text and "{{%" not in text, f"Unexpanded shortcode in {rel}"

    # Verify every blog post has index.md and passes guardrail checks
    md_files = list(public.rglob("index.md"))
    assert len(md_files) >= 50, f"Expected >= 50 index.md files, found {len(md_files)}"
    for md_path in md_files:
        text = md_path.read_text(encoding="utf-8")
        lower = text.lower()
        for term in forbidden:
            assert term not in lower, f"Private guardrail leak in {md_path}: {term}"

    # Verify SEO head tags & JSON-LD validity on key HTML pages
    for rel, expected_types in [
        ("index.html", {"Organization", "WebSite"}),
        ("blog/index.html", {"Organization", "BreadcrumbList"}),
        ("lab/index.html", {"Organization", "BreadcrumbList"}),
        ("composition/index.html", {"Organization", "BreadcrumbList"}),
        ("chronoledger/index.html", {"Organization", "TechArticle", "BreadcrumbList"}),
        ("aska/index.html", {"Organization", "TechArticle", "BreadcrumbList"}),
    ]:
        html = (public / rel).read_text(encoding="utf-8")
        assert 'type="text/markdown"' in html or "type=text/markdown" in html, f"Missing markdown alternate link in {rel}"
        assert 'type="application/rss+xml"' in html or "type=application/rss+xml" in html, f"Missing RSS alternate link in {rel}"
        blocks = extract_jsonld_blocks(html)
        types = {b.get("@type") for b in blocks}
        assert expected_types.issubset(types), f"{rel}: expected {expected_types}, got {types}"
        assert "SoftwareApplication" not in types, f"Unqualified software-release schema in {rel}"

    # Source-event chronology must not masquerade as first-publication evidence.
    reconstructed_html = (public / "blog/did-the-process-die/index.html").read_text(encoding="utf-8")
    reconstructed_md = (public / "blog/did-the-process-die/index.md").read_text(encoding="utf-8")
    article = next(block for block in extract_jsonld_blocks(reconstructed_html) if block.get("@type") == "BlogPosting")
    assert "datePublished" not in article, "Reconstruction does not establish a publication date"
    assert article["dateCreated"] == "2026-12-27"
    assert article["temporalCoverage"] == "2026-12-26"
    assert "**Source date:** 2026-12-26" in reconstructed_md
    assert "**Written:** 2026-12-27" in reconstructed_md
    assert "article:published_time" not in reconstructed_html

    # All content pages are indexable. Only the 404 error page is excluded.
    class RobotsMeta(HTMLParser):
        def __init__(self):
            super().__init__()
            self.directives = []

        def handle_starttag(self, tag, attrs):
            a = dict(attrs)
            if tag == "meta" and a.get("name", "").lower() in {"robots", "googlebot", "bingbot"}:
                self.directives.append(a.get("content", "").lower())

    for page in public.rglob("*.html"):
        if page == public / "404.html":
            continue
        parser = RobotsMeta()
        parser.feed(page.read_text(encoding="utf-8"))
        assert not any("noindex" in directive for directive in parser.directives), str(page)

    fragment = RobotsMeta()
    fragment.feed((public / "sections/guardrail-2025-03-10/index.html").read_text(encoding="utf-8"))
    assert any("index" in directive.split(",") for directive in fragment.directives)
    parent_md = (public / "blog/2025-03-10-guardrail-security-framework/index.md").read_text(encoding="utf-8")
    assert "GUARDRAIL: Securing Model Context Protocol" in parent_md

    # Verify 404 has noindex
    html_404 = (public / "404.html").read_text(encoding="utf-8")
    assert "noindex" in html_404.lower(), "404.html must include noindex"

    print(f"Verified {len(md_files)} index.md outputs, valid JSON-LD, alternate links, and 0 guardrail leaks.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
