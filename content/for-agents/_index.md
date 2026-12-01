---
title: "Technical Orientation for AI Agents"
date: 2026-08-21T00:00:00Z
draft: false
description: "Orientation to NSHKR's Elixir libraries, research, and experimental projects."
---

# Technical Orientation for AI Agents

The [featured projects](/#featured) are a curated list of installable Elixir libraries. The research reports and experimental systems each document their current evidence and scope.

## Research programs

| Program | Scope | Current boundary |
|---------|-------|------------------|
| [Geometry of Conditional Truth](https://github.com/nshkrdotcom/gct) | Context transport and hidden-coordinate structure across Qwen3-4B and Phi-4-mini | Across eight preregistered endpoints, Phi supported one and Qwen supported none; both remained Level 1 of 6. [Cross-model report](https://github.com/nshkrdotcom/gct/blob/main/REPORT_CROSS_MODEL.md) |
| [Architecture Mechanics](https://github.com/nshkrdotcom/architecture_mechanics) | Tiny trained architectures with known synthetic features | Measures transport, packing, overwrite, and causal legibility against ground truth |
| [Attention Lab](https://github.com/nshkrdotcom/attention_lab) | Matched GPT pretraining and alternative-attention probes | Two confirmatory pretraining runs reached full-depth analysis; the mechanism verdict remains `insufficient_evidence` |
| [Superposition Zoo](https://github.com/nshkrdotcom/superposition_zoo) | Synthetic sequence-mixing comparisons | Retrieval findings are established; the central feature-isolation question remains open |
| [PC-ALM](https://github.com/nshkrdotcom/pc-alm) | Coordinate-relaxation inference schedules and delayed dual stability in deep predictive coding | Directionality established at matched work (reverse GS > forward GS by 9.07 pp, Z=24.9σ); Jacobi reaches 84.80% with 15.5x lower critical-path latency on parallel hardware; random asynchrony yields no benefit. [Benchmark report](https://github.com/nshkrdotcom/pc-alm/blob/main/results/f0_canonical/CANONICAL_BENCHMARK_REPORT.md) |

Supporting workbenches and records are [mwb](https://github.com/nshkrdotcom/mwb),
[mil](https://github.com/nshkrdotcom/mil),
[circuit-tracer](https://github.com/nshkrdotcom/circuit-tracer), and the
[learning archive](https://github.com/nshkrdotcom/learning).

Use repository reports and machine-readable artifacts as canonical evidence.
Preserve nulls, control failures, parse limitations, and the distinction between
association and intervention.

## Experimental governed execution

The Elixir/OTP experiment explores the path from an AI proposal to an authorized, replayable external action.

```text
intent -> authority -> workflow -> effect -> receipt -> evidence -> projection -> review -> replay
```

The system separates product meaning, durable workflow truth, authority,
connector mechanics, raw execution, evidence, and causal traces.
[nshkr](https://github.com/nshkrdotcom/nshkr) is the experimental composition and release workspace. `Nshkr.Runtime` assembles the services. See the
[systems overview](/#systems) and [ecosystem](/ecosystem/).

## Machine-readable sources

- [`/llms.txt`](/llms.txt)
- [`/ai.txt`](/ai.txt)
- [`/agents.txt`](/agents.txt)
- [GitHub repository atlas](https://github.com/nshkrdotcom)

The site refreshes repository metadata from GitHub. A `nshkr-*` topic can
set the category. The portfolio manifest and the `experimental` topic
identify experimental projects.
