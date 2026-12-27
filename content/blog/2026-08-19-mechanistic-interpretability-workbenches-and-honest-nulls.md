---
title: "Mechanistic Interpretability Workbenches and Keeping Clean Nulls"
display_title: "Mechanistic Interpretability: <em>Workbenches and Clean Nulls</em>"
date: 2026-08-19
draft: false
tags: ["research", "mech-interp", "pytorch", "safety", "benchmarks"]
description: "Lessons from building local-first mechanistic interpretability tooling (mwb, mil) and running leakage-resistant cross-model experiments (gct, architecture_mechanics, superposition_zoo) where negative controls stay on the record."
summary: "How we built local-first interpretability workbenches and synthetic ground-truth harnesses across Python and PyTorch, and why keeping clean null results visible is essential to honest AI research."
---

Interpretability work fails in predictable ways long before any model weight is patched. Runs happen inside ad-hoc notebooks whose state is never captured, probes are evaluated on splits that quietly leak structure, and a suggestive linear decoder score gets narrated as a causal mechanism without an intervention to back it up.

Over the summer of 2026, our open research track focused on fixing the bench itself first, then running controlled experiments across open-weight models and synthetic architectures where negative results are recorded as plainly as positive ones.

## Building the bench: `mwb` and `mil`

Two local-first Python and PyTorch workbenches grew out of that push:

- [`mwb`](https://github.com/nshkrdotcom/mwb) (Mechanistic Workbench): a local-first workbench for IPython research with agent-readable state, artifact validation, evidence graphs, provenance, run ledgers, SAE and TransformerLens workflows, and claim-safe `MechanismCard` records.
- [`mil`](https://github.com/nshkrdotcom/mil): a focused companion for IPython capture, activation patching, SAE analysis, matched controls, and reproducible visual artifacts.

The central design constraint in `mwb` is simple: **a decoder metric is not a causal claim**. A `MechanismCard` cannot upgrade a correlational finding into a causal claim unless the recorded run ledger actually contains the intervention, the baseline control, and the artifact hash backing it.

## Ground-truth synthetic benchmarks vs natural-language probing

Natural-language prompts are notoriously messy when you want to ask how an architecture itself behaves. If a feature appears entangled in a pretrained language model, it is hard to separate data distribution artifacts from architectural inductive bias.

To isolate the architecture question directly, we built three controlled harnesses:

- [`superposition_zoo`](https://github.com/nshkrdotcom/superposition_zoo): studies how sequence-mixing architectures (softmax attention, linear attention, state-space models, delta-rule associative memory, and hybrids) causally shape superposition and feature isolation on synthetic ground-truth tasks.
- [`attention_lab`](https://github.com/nshkrdotcom/attention_lab): a controlled GPT pretraining and interpretability harness for testing alternative attention variants against matched baselines.
- [`architecture_mechanics`](https://github.com/nshkrdotcom/architecture_mechanics): tests how sequence-mixing choices shape transport, feature geometry, overwrite behavior, and causal legibility under controlled synthetic ground truth.

## Cross-model replication and honest nulls (`gct`)

Alongside the synthetic labs, [`gct`](https://github.com/nshkrdotcom/gct) ran leakage-resistant experiments testing contextual transport and latent-coordinate structure across open-weight models (`Qwen3-4B` and `Phi-4-mini`) with frozen controls and reproducible reports.

The most useful habit from this entire track is publishing clean nulls without burying them. When a preregistered intervention does not replicate across model families, or when a stronger matched control wipes out an apparent geometric signal, keeping that null result intact in the repository report saves everyone who follows from chasing ghosts.

Everything in this research frontier remains open, reproducible, and explicit about its evidence boundaries. You can browse the active research programs and their current claim boundaries in the [Research section](/#research) on the homepage.
