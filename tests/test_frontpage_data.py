#!/usr/bin/env python3
"""Verify generated lab data, private guardrails, CSS hidden rules, and rendered Field Log."""

from pathlib import Path
import json
import sys
import yaml

root = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(root / "scripts"))
from build_frontpage_data import build_frontpage_data  # noqa: E402


def main() -> int:
    repos_path = root / "data" / "repos.yml"
    portfolio_path = root / "data" / "portfolio.json"
    manifest_path = root / "data" / "lab_manifest.yml"
    frontpage_path = root / "data" / "frontpage.json"
    css_path = root / "static" / "css" / "theme.css"
    built_html_path = Path(sys.argv[1]) if len(sys.argv) > 1 else root / "public" / "lab" / "index.html"

    manifest = yaml.safe_load(manifest_path.read_text(encoding="utf-8"))
    forbidden = [t.lower() for t in manifest.get("private_guardrail_terms", [])]

    generated = build_frontpage_data(repos_path, portfolio_path, manifest_path)
    tracked = json.loads(frontpage_path.read_text(encoding="utf-8"))

    # Verify structural integrity
    assert generated["stats"]["public_repos"] == tracked["stats"]["public_repos"] > 100
    assert len(tracked["domains"]) == 7
    months = [ch["month"] for ch in tracked["timeline"]]
    assert months == sorted(months, reverse=True), "Timeline chapters must be reverse-chronological"
    assert len(months) >= 12, f"Expected >= 12 monthly chapters, got {len(months)}"

    # Verify January 2027 opens the timeline and December 2026 retains its actual monthly activity
    assert tracked["timeline"][0]["month"] == "2027-01"
    by_month = {ch["month"]: ch for ch in tracked["timeline"]}
    dec_2026 = by_month["2026-12"]
    assert dec_2026["month"] == "2026-12"
    dec_items = {it["name"]: it for it in dec_2026["items"]}
    for expected_name in ["vasweft", "snakepit", "snakebridge", "sub", "jarvis", "menu-nook", "tax"]:
        assert expected_name in dec_items, f"Expected {expected_name} in Dec 2026 chapter"
    assert dec_items["vasweft"]["language"] == "Blood"
    assert dec_items["vasweft"]["month"] == "2026-12"
    assert dec_items["vasweft"]["status"] == "experimental"
    assert dec_items["vasweft"]["badge"] == "Pre-Alpha · Blood"
    assert dec_items["menu-nook"]["language"] == "C17 / Elixir"
    assert dec_items["tax"]["language"] == "Elixir / Phoenix"
    assert dec_items["sub"]["language"] == "Elixir / Rust"

    # Verify both Private systems entries and placement
    private_items = [
        item
        for ch in tracked["timeline"]
        for item in ch["items"]
        if item.get("kind") == "private"
    ]
    assert len(private_items) >= 2, "Expected at least 2 private systems entries in timeline"
    by_private_id = {p["id"]: p for p in private_items}
    assert by_private_id["private-aws-python-pipeline-elixir-prototype"]["month"] == "2025-10"
    assert by_private_id["private-revisable-future-protocol"]["month"] == "2026-07"

    # Verify private guardrail terms never appear
    fp_text = frontpage_path.read_text(encoding="utf-8").lower()
    html_text = built_html_path.read_text(encoding="utf-8")
    html_lower = html_text.lower()
    for term in forbidden:
        assert term not in fp_text, f"Private guardrail leak in data/frontpage.json: {term}"
        assert term not in html_lower, f"Private guardrail leak in {built_html_path}: {term}"

    # Verify CSS [hidden] rule cannot be overridden by .log-chapter { display: grid }
    css_text = css_path.read_text(encoding="utf-8")
    assert ".log-chapter[hidden]" in css_text and "display: none !important;" in css_text, (
        "CSS must enforce display: none !important on [hidden] chapters/entries"
    )

    # The complete register lives at /lab/; its data file retains its established name.
    for required_id in ['id="thesis"', 'id="frontiers"', 'id="field-log"', 'id="project-tiers"', 'id="research"', 'id="experimental"']:
        assert required_id in html_text, f"Missing section {required_id} in {built_html_path}"
    assert "North Shore Hacker &amp; Systems Lab" in html_text or "North Shore Hacker & Systems Lab" in html_text
    assert "Revisable-Future Real-Time Streaming Protocol" in html_text
    assert "AWS / Python Data Pipeline Evolution" in html_text

    print(
        f"Verified lab register: {tracked['stats']['public_repos']} public repos, "
        f"{len(tracked['domains'])} frontiers, {len(months)} monthly chapters, "
        f"{len(private_items)} Private entries, CSS [hidden] enforced, 0 guardrail leaks."
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
