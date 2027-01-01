#!/usr/bin/env python3
"""Build data/frontpage.json from data/repos.yml, data/portfolio.json, and data/lab_manifest.yml.

Keeps the NSHkr.com front page synchronized with public GitHub metadata while
layering curated domain narratives, activity-driven monthly field dispatches,
language overrides, and sanitized private systems milestones.
"""

from __future__ import annotations

import argparse
from collections import Counter, defaultdict
from datetime import datetime, timezone
import json
from pathlib import Path
import sys
from typing import Any

import yaml


MONTH_NAMES = [
    "",
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
]

MAX_ITEMS_PER_CHAPTER = 8


def format_month_label(ym: str) -> str:
    if len(ym) == 7 and ym[4] == "-":
        year = ym[:4]
        month = int(ym[5:7])
        if 1 <= month <= 12:
            return f"{MONTH_NAMES[month]} {year}"
    return ym


def status_for_repo(repo: dict[str, Any], domain_slug: str) -> tuple[str, str]:
    """Return (status_key, display_badge) using epistemically transparent, optimistic labels."""
    if repo.get("featured"):
        return ("shipped", "Featured · Hex")
    tier = repo.get("tier")
    if tier == 1:
        return ("shipped", "Tier 1 · Active")
    if tier == 2:
        return ("shipped", "Tier 2 · Regular")
    if tier == 3:
        return ("shipped", "Tier 3 · Library")
    if domain_slug == "mechinterp-safety" or repo.get("category") in {
        "nshkr-research",
        "nshkr-ml-research",
        "nshkr-ai-research",
    }:
        return ("research", "Research")
    if repo.get("experimental"):
        return ("experimental", "Experimental")
    return ("active", "Open Source")


def assign_domain(repo_id: str, repo: dict[str, Any], domains: list[dict[str, Any]]) -> str:
    rid = repo_id.lower()
    for d in domains:
        if rid in {r.lower() for r in d.get("match_repos", [])}:
            return d["slug"]
    cat = repo.get("category", "")
    for d in domains:
        if cat in set(d.get("match_categories", [])):
            return d["slug"]
    return "other"


def normalize_repo_card(
    repo_id: str,
    repo: dict[str, Any],
    domain_slug: str,
    domain_title: str,
    hex_map: dict[str, str],
    lang_overrides: dict[str, str],
    month_overrides: dict[str, str] | None = None,
    status_overrides: dict[str, dict[str, str]] | None = None,
) -> dict[str, Any]:
    key = repo_id.lower()
    status_key, badge = status_for_repo(repo, domain_slug)
    if status_overrides and key in status_overrides:
        override = status_overrides[key]
        status_key = override.get("status", status_key)
        badge = override.get("badge", badge)
    created = str(repo.get("created_at") or "")
    pushed = str(repo.get("pushed_at") or "")
    language = lang_overrides.get(key, repo.get("language", ""))
    default_month = created[:7] if len(created) >= 7 else "other"
    month = (month_overrides or {}).get(key, default_month)
    return {
        "kind": "repo",
        "id": repo_id,
        "name": repo["name"],
        "org": repo.get("org", "nshkrdotcom"),
        "url": repo["url"],
        "logo": repo.get("logo", ""),
        "description": (repo.get("description") or "").strip(),
        "language": language,
        "stars": int(repo.get("stars", 0) or 0),
        "tier": repo.get("tier"),
        "featured": bool(repo.get("featured", False)),
        "experimental": bool(repo.get("experimental", False)),
        "archived": bool(repo.get("archived", False)),
        "hex": hex_map.get(key, ""),
        "domain": domain_slug,
        "domain_title": domain_title,
        "status": status_key,
        "badge": badge,
        "created_at": created[:10] if created else "",
        "pushed_at": pushed[:10] if pushed else "",
        "month": month,
    }


def build_frontpage_data(
    repos_path: Path,
    portfolio_path: Path,
    manifest_path: Path,
) -> dict[str, Any]:
    repos_raw = yaml.safe_load(repos_path.read_text(encoding="utf-8")) or {}
    repos: dict[str, dict[str, Any]] = repos_raw.get("repos", {})
    portfolio = json.loads(portfolio_path.read_text(encoding="utf-8"))
    manifest = yaml.safe_load(manifest_path.read_text(encoding="utf-8")) or {}

    hex_map = {
        entry["repo"].lower(): entry.get("hex", "")
        for entry in portfolio.get("featured", [])
        if entry.get("repo") and entry.get("hex")
    }
    lang_overrides = {
        k.lower(): v for k, v in (manifest.get("language_overrides") or {}).items()
    }
    month_overrides = {
        k.lower(): str(v) for k, v in (manifest.get("month_overrides") or {}).items()
    }
    status_overrides = {
        k.lower(): v for k, v in (manifest.get("status_overrides") or {}).items()
    }

    domains_cfg: list[dict[str, Any]] = manifest.get("domains", [])
    domain_titles = {d["slug"]: d["title"] for d in domains_cfg}
    private_milestones: list[dict[str, Any]] = manifest.get("private_milestones", [])

    cards_by_id: dict[str, dict[str, Any]] = {}
    domain_repos: dict[str, list[dict[str, Any]]] = defaultdict(list)
    language_counts: Counter[str] = Counter()
    total_stars = 0
    latest_pushed_card: dict[str, Any] | None = None

    for repo_id, repo in repos.items():
        d_slug = assign_domain(repo_id, repo, domains_cfg)
        card = normalize_repo_card(
            repo_id,
            repo,
            d_slug,
            domain_titles.get(d_slug, "Systems"),
            hex_map,
            lang_overrides,
            month_overrides,
            status_overrides,
        )
        cards_by_id[repo_id.lower()] = card
        if d_slug != "other":
            domain_repos[d_slug].append(card)
        total_stars += card["stars"]
        if card["language"]:
            language_counts[card["language"]] += 1
        if card["pushed_at"]:
            if latest_pushed_card is None or card["pushed_at"] > latest_pushed_card["pushed_at"]:
                latest_pushed_card = card

    # Build enriched domains
    enriched_domains: list[dict[str, Any]] = []
    for d in domains_cfg:
        slug = d["slug"]
        matched = domain_repos.get(slug, [])
        highlights: list[dict[str, Any]] = []
        seen_hl: set[str] = set()
        for h_id in d.get("highlight_repos", []):
            key = h_id.lower()
            if key in cards_by_id and key not in seen_hl:
                highlights.append(cards_by_id[key])
                seen_hl.add(key)

        domain_langs = d.get("languages_override") or [
            lang
            for lang, _ in Counter(c["language"] for c in matched if c["language"]).most_common(4)
        ]
        domain_private = [
            {
                "kind": "private",
                "id": pm["id"],
                "title": pm["title"],
                "month": pm["month"],
                "month_label": pm.get("month_label") or format_month_label(pm["month"]),
                "language": pm.get("language", ""),
                "badge": pm.get("badge", "Private"),
                "summary": pm.get("summary", "").strip(),
                "domain": slug,
                "domain_title": d["title"],
                "status": "private",
            }
            for pm in private_milestones
            if pm.get("domain") == slug
        ]
        enriched_domains.append(
            {
                "slug": slug,
                "title": d["title"],
                "accent": d.get("accent", "sage"),
                "tagline": d.get("tagline", "").strip(),
                "status_note": d.get("status_note", "").strip(),
                "repo_count": len(matched),
                "total_stars": sum(c["stars"] for c in matched),
                "languages": domain_langs,
                "highlights": highlights,
                "private_notes": domain_private,
            }
        )

    # Build activity-driven reverse-chronological monthly stream
    chapters_cfg: dict[str, dict[str, Any]] = manifest.get("chapters", {})
    created_by_month: dict[str, list[dict[str, Any]]] = defaultdict(list)
    for card in cards_by_id.values():
        if card["month"] != "other":
            created_by_month[card["month"]].append(card)

    private_by_month: dict[str, list[dict[str, Any]]] = defaultdict(list)
    for pm in private_milestones:
        m = pm["month"]
        private_by_month[m].append(
            {
                "kind": "private",
                "id": pm["id"],
                "name": pm["title"],
                "org": "private",
                "url": "",
                "logo": "",
                "description": pm.get("summary", "").strip(),
                "language": pm.get("language", ""),
                "stars": 0,
                "tier": None,
                "featured": False,
                "experimental": False,
                "archived": False,
                "hex": "",
                "domain": pm.get("domain", "realtime-media-clinical"),
                "domain_title": domain_titles.get(pm.get("domain", ""), "Systems"),
                "status": "private",
                "badge": pm.get("badge", "Private"),
                "created_at": f"{m}-01",
                "pushed_at": f"{m}-01",
                "month": m,
            }
        )

    def sort_item_key(item: dict[str, Any]) -> tuple[Any, ...]:
        kind_rank = 0 if item["kind"] == "private" else 1
        featured_rank = 0 if item.get("featured") else 1
        tier_rank = item.get("tier") if item.get("tier") is not None else 9
        return (kind_rank, featured_rank, tier_rank, -item.get("stars", 0), item["name"].lower())

    all_months = sorted(
        set(created_by_month.keys()) | set(private_by_month.keys()) | set(chapters_cfg.keys()),
        reverse=True,
    )

    timeline: list[dict[str, Any]] = []
    for ym in all_months:
        chapter = chapters_cfg.get(ym, {})
        priv_items = list(private_by_month.get(ym, []))
        focus_ids = [r.lower() for r in chapter.get("focus_repos", [])]

        selected: list[dict[str, Any]] = []
        seen_ids: set[str] = set()

        # 1. Always include private milestones for this month first
        for item in priv_items:
            selected.append(item)
            seen_ids.add(item["id"])

        # 2. Include explicitly curated active/focus repos for this month (e.g. heavily pushed work)
        for fid in focus_ids:
            if fid in cards_by_id and fid not in seen_ids:
                selected.append(cards_by_id[fid])
                seen_ids.add(fid)

        # 3. Fill remaining slots with top repos created in this month
        month_created = sorted(created_by_month.get(ym, []), key=sort_item_key)
        for item in month_created:
            key = item["id"].lower()
            if key not in seen_ids:
                selected.append(item)
                seen_ids.add(key)

        total_in_month = len(selected)
        capped_items = selected[:MAX_ITEMS_PER_CHAPTER]
        extra_items = selected[MAX_ITEMS_PER_CHAPTER:]
        extra_count = len(extra_items)

        if not capped_items and not chapter:
            continue

        timeline.append(
            {
                "month": ym,
                "label": format_month_label(ym),
                "title": chapter.get("title", f"Field Notes · {format_month_label(ym)}").strip(),
                "dispatch": chapter.get("dispatch", "").strip(),
                "count": len(capped_items),
                "total_count": total_in_month,
                "extra_count": extra_count,
                "domains": sorted({i["domain"] for i in selected}),
                "statuses": sorted({i["status"] for i in selected}),
                "items": capped_items,
                "extra_items": extra_items,
            }
        )

    tiered_count = sum(1 for c in cards_by_id.values() if c["tier"] is not None or c["featured"])
    stats = {
        "public_repos": len(cards_by_id),
        "total_stars": total_stars,
        "tiered_repos": tiered_count,
        "private_builds": len(private_milestones),
        "research_programs": 7,
        "domains": len(enriched_domains),
        "languages": len(language_counts),
        "months_active": len(timeline),
        "span_start": timeline[-1]["label"] if timeline else "",
        "span_end": timeline[0]["label"] if timeline else "",
        "latest_push_repo": latest_pushed_card["name"] if latest_pushed_card else "",
        "latest_push_url": latest_pushed_card["url"] if latest_pushed_card else "",
        "latest_push_date": latest_pushed_card["pushed_at"] if latest_pushed_card else "",
    }

    output = {
        "generated_at": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "identity": manifest.get("identity", {}),
        "principles": manifest.get("principles", []),
        "stats": stats,
        "domains": enriched_domains,
        "timeline": timeline,
    }

    # Private guardrail check
    serialized = json.dumps(output, indent=2, ensure_ascii=False)
    lower_payload = serialized.lower()
    for term in manifest.get("private_guardrail_terms", []):
        if term.lower() in lower_payload:
            raise ValueError(f"Private guardrail triggered: forbidden term '{term}' found in generated output!")

    return output


def main() -> int:
    root = Path(__file__).resolve().parents[1]
    parser = argparse.ArgumentParser(description="Build Hugo frontpage data from repos.yml + lab_manifest.yml")
    parser.add_argument("--repos", type=Path, default=root / "data" / "repos.yml")
    parser.add_argument("--portfolio", type=Path, default=root / "data" / "portfolio.json")
    parser.add_argument("--manifest", type=Path, default=root / "data" / "lab_manifest.yml")
    parser.add_argument("--output", type=Path, default=root / "data" / "frontpage.json")
    args = parser.parse_args()

    data = build_frontpage_data(args.repos, args.portfolio, args.manifest)

    if args.output.exists():
        try:
            existing = json.loads(args.output.read_text(encoding="utf-8"))
            existing_cmp = {k: v for k, v in existing.items() if k != "generated_at"}
            new_cmp = {k: v for k, v in data.items() if k != "generated_at"}
            if existing_cmp == new_cmp:
                print(f"No frontpage changes detected in {args.output.relative_to(root)}. Skipping update.")
                return 0
        except Exception:
            pass

    tmp_path = args.output.with_suffix(".json.tmp")
    tmp_path.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    tmp_path.replace(args.output)

    stats = data["stats"]
    print(
        f"Built {args.output.relative_to(root)}: "
        f"{stats['public_repos']} public repos, {stats['domains']} domains, "
        f"{stats['months_active']} monthly chapters ({stats['span_start']} -> {stats['span_end']})."
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())
