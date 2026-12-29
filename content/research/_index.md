---
title: "Research"
display_title: "Research <em>programs</em>"
short_title: "Research"
seo_title: "Research: model behavior and causal experiments"
description: "Seven research programs on model behavior, attention, superposition, predictive coding, and causal reasoning."
type: research
eyebrow: "RESEARCH INDEX"
head_date: 2026-12-27
outputs: [HTML, Markdown]
show_toc: true
og_image: "/assets/og-research.png"
og_image_alt: "Research — NSHKR"
---

## Causal Generalization Laboratory

CGL studies how fine-tuning, continued adaptation, and skill composition affect behavior outside the training task. Its program uses paired model organisms, presentation controls, candidate mechanisms, causal interventions, predictions, and cross-model transfer tests.

The December register records completion of both paired training runs of 7,049 examples and four GPU acceptance campaigns. Behavioral evaluation continues. The training results do not yet establish a general mechanism for behavioral change.

See the [CGL repository](https://github.com/nshkrdotcom/cgl) and its [research plan](https://github.com/nshkrdotcom/cgl/blob/main/docs/RESEARCH_PLAN.md).

## Geometry of Conditional Truth

GCT tests contextual transport and latent-coordinate structure on controlled synthetic examples, with analysis choices fixed in advance. The cross-model comparison covers Qwen3-4B and Phi-4-mini.

Of eight preregistered endpoints, the recorded comparison supported one in Phi and none in Qwen. Both remained at Level 1 of 6 on the program's evidence scale. Nuisance changes moved the measured state farther than changes that affect the answer, opposite to the prediction.

See the [cross-model report](https://github.com/nshkrdotcom/gct/blob/main/REPORT_CROSS_MODEL.md) and [Two models and a minus sign](/blog/2026-08-19-mechanistic-interpretability-workbenches-and-honest-nulls/).

## Architecture Mechanics

Architecture Mechanics compares sequence-mixing mechanisms using small trained models and synthetic features with known ground truth. Its tests measure information transport, feature packing, state overwrite, and the effects of interventions on model output. The findings apply to the tested models and synthetic tasks.

See the [repository](https://github.com/nshkrdotcom/architecture_mechanics).

## Attention Lab

Attention Lab compares alternative attention architectures in matched GPT pretraining experiments. It tests whether architectural changes make mechanisms easier to isolate, locate, or control causally.

Two confirmatory pretraining runs reached full-depth analysis. The reported mechanism verdict remains **insufficient evidence**. Screening runs help select experiments but do not replace confirmatory tests.

See the [repository](https://github.com/nshkrdotcom/attention_lab) and [experiment status and technical notes](https://github.com/nshkrdotcom/attention_lab/blob/main/EXPERIMENT_STATUS_AND_TECHNICAL_NOTES.md).

## Superposition Zoo

Superposition Zoo compares attention, routing, linear attention, delta memory, and state-space mixing on synthetic tasks with known answers. It studies feature isolation under superposition.

The register records retrieval results. Whether the tested mechanisms isolate causal features remains an open question.

See the [repository](https://github.com/nshkrdotcom/superposition_zoo) and [experiment log](https://github.com/nshkrdotcom/superposition_zoo/blob/main/EXPERIMENT_LOG.md).

## PC-ALM

PC-ALM studies coordinate-relaxation inference schedules and delayed-dual dynamics in deep predictive coding. The canonical benchmark compares update schedules at matched work.

The reported reverse-order result exceeds Jacobi by 9.1 percentage points at matched work. Random asynchronous updates show no gain. The result applies to the benchmark and update schedules tested.

See the [canonical benchmark report](https://github.com/nshkrdotcom/pc-alm/blob/main/results/f0_canonical/CANONICAL_BENCHMARK_REPORT.md) and [repository](https://github.com/nshkrdotcom/pc-alm).

## Latent Investigator

Latent Investigator is an Elixir library for examining competing causal hypotheses under partial observation and uncertain provenance. Models can propose and assess candidates; deterministic code handles constraints, scoring, and replay records.

The December register reports passing local runtime checks. Comparative reasoning experiments remain pending.

See the [repository](https://github.com/nshkrdotcom/latent_investigator).

## Research tools and articles {#workbenches-and-a-reading-route}

- [mwb](https://github.com/nshkrdotcom/mwb) and [mil](https://github.com/nshkrdotcom/mil): local interpretability tools.
- [Learning archive](https://github.com/nshkrdotcom/learning): earlier experiments.
- [Inside the Model](/blog/series/#model): articles on model behavior and interpretability.
- [Research programs in the lab register](/lab/#research).
- [Systems ecosystem and architecture](/ecosystem/).
- [Scientific computing on the BEAM](/composition/scientific-computing/) works through a missing observation and a duplicate, then revisits the paired analysis in Geometry of Conditional Truth. [The Grand Composition](/composition/#scientific-work) places the experiment across two labs.
