#!/usr/bin/env python3
"""Verify frontpage data generation, NDA guardrails, and rendered Field Log."""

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
    built_html_path = Path(sys.argv[1]) if len(sys.argv) > 1 else root / "public" / "index.html"

    manifest = yaml.safe_load(manifest_path.read_text(encoding="utf-8"))
    forbidden = [t.lower() for t in manifest.get("nda_forbidden_terms", [])]

    generated = build_frontpage_data(repos_path, portfolio_path, manifest_path)
    tracked = json.loads(frontpage_path.read_text(encoding="utf-8"))

    # Verify structural integrity
    assert generated["stats"]["public_repos"] == tracked["stats"]["public_repos"] > 100
    assert len(tracked["domains"]) == 7
    months = [ch["month"] for ch in tracked["timeline"]]
    assert months == sorted(months, reverse=True), "Timeline chapters must be reverse-chronological"
    assert len(months) >= 12, f"Expected >= 12 monthly chapters, got {len(months)}"

    # Verify Private NDA milestone is included without leaking forbidden terms
    private_items = [
        item
        for ch in tracked["timeline"]
        for item in ch["items"]
        if item.get("kind") == "private"
    ]
    assert len(private_items) >= 2, "Expected at least 2 private systems milestones in timeline"

    # Strict NDA leak check across data/frontpage.json and built public/index.html
    fp_text = frontpage_path.read_text(encoding="utf-8").lower()
    html_text = built_html_path.read_text(encoding="utf-8")
    html_lower = html_text.lower()
    for term in forbidden:
        assert term not in fp_text, f"NDA leak in data/frontpage.json: {term}"
        assert term not in html_lower, f"NDA leak in {built_html_path}: {term}"
    assert "private · nda" not in fp_text and "private &middot; nda" not in html_lower

    # Verify key frontpage sections rendered in HTML
    for required_id in ['id="thesis"', 'id="frontiers"', 'id="field-log"', 'id="project-tiers"', 'id="research"', 'id="experimental"']:
        assert required_id in html_text, f"Missing section {required_id} in {built_html_path}"
    assert "North Shore Hacker &amp; Systems Lab" in html_text or "North Shore Hacker & Systems Lab" in html_text
    assert "Revisable-Future Real-Time Streaming Protocol" in html_text
    assert "AWS / Python Data Pipeline Evolution" in html_text

    print(
        f"Verified frontpage: {tracked['stats']['public_repos']} public repos, "
        f"{len(tracked['domains'])} frontiers, {len(months)} monthly chapters, "
        f"{len(private_items)} Private/NDA entries, 0 NDA leaks."
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
