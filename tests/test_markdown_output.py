#!/usr/bin/env python3
"""Verify Markdown (/index.md) outputs and SEO head tags across the built site."""

from pathlib import Path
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
        ("chronoledger/index.html", {"Organization", "SoftwareApplication", "BreadcrumbList"}),
        ("aska/index.html", {"Organization", "TechArticle", "BreadcrumbList"}),
    ]:
        html = (public / rel).read_text(encoding="utf-8")
        assert 'type="text/markdown"' in html or "type=text/markdown" in html, f"Missing markdown alternate link in {rel}"
        assert 'type="application/rss+xml"' in html or "type=application/rss+xml" in html, f"Missing RSS alternate link in {rel}"
        blocks = extract_jsonld_blocks(html)
        types = {b.get("@type") for b in blocks}
        assert expected_types.issubset(types), f"{rel}: expected {expected_types}, got {types}"
        if rel != "chronoledger/index.html":
            assert "SoftwareApplication" not in types, f"ChronoLedger schema leaked into {rel}"

    # Verify 404 has noindex
    html_404 = (public / "404.html").read_text(encoding="utf-8")
    assert "noindex" in html_404.lower(), "404.html must include noindex"

    print(f"Verified {len(md_files)} index.md outputs, valid JSON-LD, alternate links, and 0 guardrail leaks.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
