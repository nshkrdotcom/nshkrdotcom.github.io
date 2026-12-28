#!/usr/bin/env python3
"""Generate agent-readable documentation from data/frontpage.json and data/lab_manifest.yml.

Produces:
  - static/llms.txt
  - static/llm.txt
  - static/ai.txt
  - static/agents.txt
  - content/for-agents/_index.md

All outputs are deterministic, idempotent, and checked against private_guardrail_terms.
"""

from __future__ import annotations

import json
from pathlib import Path
import sys
import yaml


RESEARCH_PROGRAMS = [
    (
        "CGL (Causal Generalization Laboratory)",
        "https://github.com/nshkrdotcom/cgl",
        "Predicting and controlling how fine-tuning, continued adaptation, and skill composition alter model behavior across contexts.",
        "Ten linked experiment families; paired 7,049-example training runs and four GPU acceptance campaigns complete; behavioral evaluation ongoing.",
    ),
    (
        "Geometry of Conditional Truth (GCT)",
        "https://github.com/nshkrdotcom/gct",
        "Cross-model Qwen3-4B and Phi-4-mini replication with frozen controls.",
        "Across eight preregistered endpoints, Phi supported one and Qwen supported none; both remained Level 1 of 6.",
    ),
    (
        "Architecture Mechanics",
        "https://github.com/nshkrdotcom/architecture_mechanics",
        "Tiny trained architectures with known synthetic features.",
        "Measures transport, overwrite, packing, and intervention outcomes directly against ground truth.",
    ),
    (
        "Attention Lab",
        "https://github.com/nshkrdotcom/attention_lab",
        "Matched GPT pretraining and mechanism probes for alternative attention architectures.",
        "Two confirmatory pretraining runs reached full-depth analysis; current mechanism verdict remains insufficient_evidence.",
    ),
    (
        "Superposition Zoo",
        "https://github.com/nshkrdotcom/superposition_zoo",
        "Synthetic sequence-mixing comparisons across attention, routing, linear attention, delta memory, and state-space models.",
        "Retrieval findings are established; the central feature-isolation question remains open.",
    ),
    (
        "PC-ALM",
        "https://github.com/nshkrdotcom/pc-alm",
        "Coordinate-relaxation inference schedules and delayed-dual dynamics in deep predictive coding.",
        "Reverse Gauss-Seidel beats forward by 9.07 pp and Jacobi by 9.13 pp at matched work; Jacobi reaches 84.80% with 15.5x lower critical-path latency; random asynchrony yields no gain.",
    ),
    (
        "Latent Investigator",
        "https://github.com/nshkrdotcom/latent_investigator",
        "Elixir research instrument for competing causal hypotheses under partial observation and uncertain provenance.",
        "Deterministic core owns constraints, scoring, and replay; local runtime checks passed; qualification experiments pending.",
    ),
]


def write_if_changed(path: Path, content: str, forbidden: list[str]) -> bool:
    lower = content.lower()
    for term in forbidden:
        if term in lower:
            raise ValueError(f"Private guardrail triggered in {path.name}: '{term}'")
    if path.exists() and path.read_text(encoding="utf-8") == content:
        return False
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(content, encoding="utf-8")
    return True


def build_llms_txt(fp: dict) -> str:
    stats = fp["stats"]
    domains = fp["domains"]
    recent = fp["timeline"][:4]
    lines = [
        "# NSHkr.com: North Shore Hacker & Systems Lab",
        "",
        "NSHkr (pronounced \"nish-ker\", /ˈnɪʃ.kər/) is an independent hacker and systems lab on the North Shore of Oahu, Hawaii.",
        "The lab works across Rust, C17, Lean 4, Python, and Elixir/OTP: shipping maintained",
        "libraries, publishing preregistered ML research (including clean null results),",
        "delivering private systems work, and building auditable, fault-tolerant software.",
        "",
        "## Live Lab Snapshot",
        f"- Public repositories: {stats['public_repos']} (across nshkrdotcom and North-Shore-AI)",
        f"- Tiered & maintained libraries: {stats['tiered_repos']} ({stats['total_stars']} GitHub stars)",
        f"- Active frontiers: {stats['domains']}",
        f"- Open research programs: {stats['research_programs']}",
        f"- Private systems builds documented: {stats['private_builds']}",
        f"- Field Log span: {stats['span_start']} to {stats['span_end']} ({stats['months_active']} monthly chapters)",
        f"- Latest public push: {stats['latest_push_repo']} ({stats['latest_push_date']})",
        "",
        "## Seven Frontiers",
    ]
    for idx, d in enumerate(domains, 1):
        hl = ", ".join(h["name"] for h in d.get("highlights", [])[:5])
        langs = " / ".join(d.get("languages", []))
        lines.append(f"{idx}. {d['title']} ({d['repo_count']} repos; {langs})")
        lines.append(f"   - Focus: {d['tagline']}")
        lines.append(f"   - Highlights: {hl}")
        for pn in d.get("private_notes", []):
            lines.append(f"   - Private work ({pn['month_label']}): {pn['title']}: {pn['summary']}")

    lines.extend(["", "## Recent Field Log Dispatches"])
    for ch in recent:
        lines.append(f"- {ch['label']}: {ch['title']}")
        if ch.get("dispatch"):
            lines.append(f"  {ch['dispatch']}")

    lines.extend(["", "## Open Research Programs"])
    for name, url, scope, boundary in RESEARCH_PROGRAMS:
        lines.append(f"- {name}: {url}")
        lines.append(f"  Scope: {scope}")
        lines.append(f"  Evidence boundary: {boundary}")

    lines.extend(
        [
            "",
            "Interpretation rules: decodability is not causal use; coherence is not truth;",
            "checkpoint availability is not mechanism evidence; a clean null is a valid result",
            "when apparatus and controls pass. Preserve reported nulls and maturity labels.",
            "",
            "## The Grand Composition",
            "An architectural research program about composing independently useful software.",
            "The public account distinguishes proposed contracts, bounded executable models,",
            "existing components, and integration work that still needs qualification.",
            "Do not infer released end-to-end guarantees from a component or model result.",
            "",
            "## Canonical Pages",
            "- Editorial home: https://nshkr.com/",
            "- Lab register & Field Log: https://nshkr.com/lab/",
            "- The Grand Composition (proposed architecture): https://nshkr.com/composition/",
            "- Selected software: https://nshkr.com/projects/",
            "- Research index: https://nshkr.com/research/",
            "- Seven Frontiers: https://nshkr.com/lab/#frontiers",
            "- Research Programs: https://nshkr.com/lab/#research",
            "- Project Tiers: https://nshkr.com/lab/#project-tiers",
            "- Writing: https://nshkr.com/blog/",
            "- Ecosystem: https://nshkr.com/ecosystem/",
            "- ASKA Architecture: https://nshkr.com/aska/",
            "- ChronoLedger: https://nshkr.com/chronoledger/",
            "- Hackerspace (Place): https://nshkr.com/hackerspace/",
            "- Agent Orientation: https://nshkr.com/for-agents/",
            "- GitHub: https://github.com/nshkrdotcom",
            "- North Shore AI: https://github.com/North-Shore-AI",
            "",
        ]
    )
    return "\n".join(lines)


def build_ai_txt(fp: dict) -> str:
    stats = fp["stats"]
    lines = [
        "# AI-readable orientation for NSHkr.com (North Shore Hacker & Systems Lab)",
        f"# Latest public push: {stats['latest_push_repo']} ({stats['latest_push_date']})",
        "",
        "User-Agent: *",
        "Allow: /",
        "Attribution: Required",
        "Source-Name: NSHkr.com (pronounced \"nish-ker\", /ˈnɪʃ.kər/; North Shore Hacker & Systems Lab)",
        "Attribution-Link: https://nshkr.com",
        "",
        "Summary: Independent hacker and systems lab working across Rust, C17, Lean 4,",
        "Python, and Elixir/OTP. Publishes maintained Hex libraries, preregistered",
        "mechanistic-interpretability research (preserving clean nulls), and open",
        "systems prototypes alongside selected private systems work.",
        "",
        "Frontiers:",
    ]
    for d in fp["domains"]:
        hl = ", ".join(h["name"] for h in d.get("highlights", [])[:5])
        lines.append(f"- {d['title']}: {hl}")

    lines.extend(
        [
            "",
            "Epistemic rules:",
            "- Distinguish shipped/tiered libraries from experimental prototypes.",
            "- Do not summarize decoder performance as causal use or internal coherence as truth.",
            "- Preserve reported null and negative results in research programs.",
            "- The Grand Composition is a proposed architecture; model checks do not qualify a deployed system.",
            "- Treat repository reports and machine-readable artifacts as canonical evidence.",
            "",
            "Machine-readable & canonical links:",
            "- https://nshkr.com/llms.txt",
            "- https://nshkr.com/llm.txt",
            "- https://nshkr.com/agents.txt",
            "- https://nshkr.com/for-agents/",
            "- https://nshkr.com/",
            "- https://nshkr.com/lab/#field-log",
            "- https://nshkr.com/composition/",
            "- https://nshkr.com/projects/",
            "- https://nshkr.com/research/",
            "- https://github.com/nshkrdotcom",
            "- https://github.com/North-Shore-AI",
            "",
        ]
    )
    return "\n".join(lines)


def build_for_agents_md(fp: dict) -> str:
    stats = fp["stats"]
    lines = [
        "---",
        'title: "Technical Orientation for AI Agents"',
        'display_title: "Technical Orientation for <em>AI Agents</em>"',
        'eyebrow: "FOR AGENTS &middot; MACHINE INDEX"',
        'head_meta: "Auto-generated from Field Log"',
        "date: 2026-12-27T00:00:00Z",
        "draft: false",
        'description: "Auto-generated orientation to NSHkr (North Shore Hacker & Systems Lab): frontiers, maintained libraries, research boundaries, and canonical sources."',
        "---",
        "",
        "**NSHkr.com** (pronounced *\"nish-ker\"*, `/ˈnɪʃ.kər/`, **North Shore Hacker & Systems Lab**) is an independent systems engineering, applied research, and builder lab on the North Shore of Oahu. This page is generated automatically from the same portfolio and Field Log pipeline that builds the [lab register](/lab/).",
        "",
        "## Snapshot",
        "",
        f"- **Tiered & maintained libraries:** {stats['tiered_repos']} ({stats['total_stars']} GitHub stars across {stats['public_repos']} public repos)",
        f"- **Systems frontiers:** {stats['domains']} active domains",
        f"- **Open research programs:** {stats['research_programs']} preregistered programs with explicit claim boundaries",
        f"- **Private systems builds:** {stats['private_builds']} documented engagements (sanitized protocol and pipeline architecture)",
        f"- **Field Log:** {stats['months_active']} monthly chapters ({stats['span_start']} to {stats['span_end']}); latest public push `{stats['latest_push_repo']}` ({stats['latest_push_date']})",
        "",
        "## Seven Frontiers",
        "",
        "| Frontier | Languages | Highlights | Status |",
        "|----------|-----------|------------|--------|",
    ]
    for d in fp["domains"]:
        langs = " / ".join(d.get("languages", []))
        hl = ", ".join(f"[{h['name']}]({h['url']})" for h in d.get("highlights", [])[:4])
        lines.append(f"| **{d['title']}** | {langs} | {hl} | {d['status_note']} |")

    lines.extend(
        [
            "",
            "## Open Research Programs",
            "",
            "| Program | Scope | Current evidence boundary |",
            "|---------|-------|---------------------------|",
        ]
    )
    for name, url, scope, boundary in RESEARCH_PROGRAMS:
        lines.append(f"| [{name}]({url}) | {scope} | {boundary} |")

    lines.extend(
        [
            "",
            "Supporting workbenches and archives: [mwb](https://github.com/nshkrdotcom/mwb), [mil](https://github.com/nshkrdotcom/mil), [circuit-tracer](https://github.com/nshkrdotcom/circuit-tracer), and [learning](https://github.com/nshkrdotcom/learning).",
            "",
            "## The Grand Composition",
            "",
            "[The Grand Composition](/composition/) sets out a proposed architecture for independently useful software: common operation contracts, explicit ownership, recovery, and accountable execution. It is distinct from the [ecosystem map](/ecosystem/), which describes the existing body of work. A bounded executable model checks selected rules; it does not establish the behavior of an integrated deployment.",
            "",
            "The [selected software guides](/projects/) connect implementation boundaries to the essays behind them. The [research index](/research/) collects current programs and their evidence limits.",
            "",
            "## Epistemic & Citation Rules",
            "",
            "1. Use repository reports and machine-readable artifacts as canonical evidence.",
            "2. Preserve maturity boundaries: distinguish shipped/tiered libraries (`Tier 1` to `Tier 3`, `Featured`) from `Experimental` prototypes.",
            "3. Preserve nulls, control failures, and the distinction between association (decoding) and causal intervention.",
            "4. For architectural specifications, see [ASKA](/aska/), [ChronoLedger](/chronoledger/), and [Ecosystem](/ecosystem/).",
            "",
            "## Machine-Readable Endpoints",
            "",
            "- [`/llms.txt`](/llms.txt) (primary structured lab index)",
            "- [`/llm.txt`](/llm.txt) (alias of `/llms.txt`)",
            "- [`/ai.txt`](/ai.txt) (compact policy and frontier summary)",
            "- [`/agents.txt`](/agents.txt) (agent index alias)",
            "- [Editorial home](/) and [The Grand Composition](/composition/)",
            "- [Field Log](/lab/#field-log) and [Full Repository Atlas](/lab/#atlas)",
            "- [Selected software](/projects/) and [Research](/research/)",
            "",
        ]
    )
    return "\n".join(lines)


def main() -> int:
    root = Path(__file__).resolve().parents[1]
    fp = json.loads((root / "data" / "frontpage.json").read_text(encoding="utf-8"))
    manifest = yaml.safe_load((root / "data" / "lab_manifest.yml").read_text(encoding="utf-8")) or {}
    forbidden = [t.lower() for t in manifest.get("private_guardrail_terms", [])]

    llms_content = build_llms_txt(fp)
    ai_content = build_ai_txt(fp)
    for_agents_content = build_for_agents_md(fp)

    targets = [
        (root / "static" / "llms.txt", llms_content),
        (root / "static" / "llm.txt", llms_content),
        (root / "static" / "agents.txt", llms_content),
        (root / "static" / "ai.txt", ai_content),
        (root / "content" / "for-agents" / "_index.md", for_agents_content),
    ]

    changed = []
    for path, content in targets:
        if write_if_changed(path, content, forbidden):
            changed.append(str(path.relative_to(root)))

    if changed:
        print("Updated agent docs:", ", ".join(changed))
    else:
        print("No agent doc changes detected. Skipping update.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
