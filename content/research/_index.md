---
title: "Research, with the record attached"
title_accent: "record attached"
short_title: "Research"
seo_title: "Research: model behavior and causal experiments"
description: "Seven research programs on model behavior, attention, superposition, predictive coding, and causal reasoning, with reports and explicit evidence limits."
type: research
eyebrow: "RESEARCH INDEX"
head_meta: "Evidence snapshot · December 27, 2026"
outputs: [HTML, Markdown]
show_toc: true
og_image: "/assets/og-research.png"
og_image_alt: "Research — NSHKR"
---

A probe can recover information from a model without showing that the model uses it. An experiment can run successfully while its hypothesis fails. The lab's research record keeps those distinctions beside the result.

These seven programs study how models represent information, how changes travel through them, and what an intervention can establish. The summaries follow the December 27, 2026 lab register. The linked repositories and reports retain the experiments, controls, and subsequent work; a completed run is not automatically a confirmed mechanism.

For the proposed systems work connecting experiments to recoverable execution, read [The Grand Composition](/composition/). For the broader software map, see [Systems ecosystem and architecture](/ecosystem/).

## Causal Generalization Laboratory

CGL asks how fine-tuning, continued adaptation, and skill composition change behavior outside the immediate training task. Its program connects paired model organisms, presentation controls, candidate mechanisms, causal interventions, prospective forecasts, and transfer across models.

The December register records both paired training runs of 7,049 examples and four GPU acceptance campaigns as complete. Behavioral evaluation and the wider scientific program continue. A completed training run establishes that the apparatus ran; it doesn't establish a general account of behavioral change.

Start with the [CGL repository](https://github.com/nshkrdotcom/cgl) and its [research plan](https://github.com/nshkrdotcom/cgl/blob/main/docs/RESEARCH_PLAN.md). The plan explicitly separates implementation, execution, valid measurement, and scientific confirmation.

## Geometry of Conditional Truth

GCT tests contextual transport and latent-coordinate structure using controlled synthetic examples and frozen analysis choices. The cross-model comparison covers Qwen3-4B and Phi-4-mini.

Across its eight preregistered endpoints, the recorded comparison supported one in Phi and none in Qwen; both remained at Level 1 on the program's six-level evidence ladder. That result belongs to the specified models, task, representations, and controls. It supplies no general geometry of truth.

Read the [cross-model report](https://github.com/nshkrdotcom/gct/blob/main/REPORT_CROSS_MODEL.md). [Two models and a minus sign](/blog/2026-08-19-mechanistic-interpretability-workbenches-and-honest-nulls/) explains one of its unwelcome results: nuisance changes moved the measured state farther than substantive changes, opposite to the predicted direction.

## Architecture Mechanics

Architecture Mechanics uses small trained models and synthetic features whose ground truth is known. It compares how sequence-mixing mechanisms transport information, pack features, overwrite state, and respond to interventions.

The useful constraint is that the experimenter can name the feature that should matter. A successful probe can then be compared with an intervention and its effect on the output. The [repository](https://github.com/nshkrdotcom/architecture_mechanics) is the starting point for the apparatus and recorded comparisons. Findings remain scoped to those trained models and synthetic tasks.

## Attention Lab

Attention Lab runs matched GPT pretraining experiments on alternative attention architectures. Its question is whether architectural changes produce mechanisms that are easier to separate, locate, or control causally.

Two confirmatory pretraining runs reached full-depth analysis in the December record. The mechanism verdict remained **insufficient evidence**. That distinction matters: reaching the analysis stage doesn't promote a candidate mechanism to a finding.

Use the [repository](https://github.com/nshkrdotcom/attention_lab) for the harness and [experiment status and technical notes](https://github.com/nshkrdotcom/attention_lab/blob/main/EXPERIMENT_STATUS_AND_TECHNICAL_NOTES.md) for the interpretation boundary. Cheap screening runs help choose experiments; they aren't substitutes for confirmatory evidence.

## Superposition Zoo

Superposition Zoo compares attention, routing, linear attention, delta memory, and state-space mixing on synthetic tasks with known answers. The wider question concerns how those mechanisms affect feature isolation under superposition.

The register records retrieval findings while leaving the central feature-isolation question open. Learning to retrieve an answer and exposing a distinct causal feature are different accomplishments. The [repository](https://github.com/nshkrdotcom/superposition_zoo) gives the orientation; its [experiment log](https://github.com/nshkrdotcom/superposition_zoo/blob/main/EXPERIMENT_LOG.md) preserves the dated runs, corrections, and limits.

## PC-ALM

PC-ALM studies coordinate-relaxation inference and delayed-dual dynamics in deep predictive coding. Its canonical benchmark compares update schedules while accounting for the amount of work performed.

The recorded reverse-order result isolates directional credit flow over Jacobi by 9.1 percentage points at matched work. Random asynchrony yields no gain. The positive and null comparisons belong together: a benefit from one order does not establish a benefit from arbitrary asynchronous updates.

Read the [canonical benchmark report](https://github.com/nshkrdotcom/pc-alm/blob/main/results/f0_canonical/CANONICAL_BENCHMARK_REPORT.md) for the setup, comparison, and scope, or begin with the [repository](https://github.com/nshkrdotcom/pc-alm).

## Latent Investigator

Latent Investigator is an Elixir instrument for examining competing causal hypotheses when observations are partial and provenance is uncertain. Models can propose and judge candidates; a deterministic core owns the constraints, scoring, and replay record.

The December register distinguishes passing local runtime checks from qualification experiments that remain pending. Working software for organizing an investigation does not establish that it outperforms an alternative reasoning method. The [repository](https://github.com/nshkrdotcom/latent_investigator) holds the implementation and benchmark work.

## Workbenches and a reading route

The research instruments [mwb](https://github.com/nshkrdotcom/mwb) and [mil](https://github.com/nshkrdotcom/mil) support local interpretability work and its records. The [learning archive](https://github.com/nshkrdotcom/learning) preserves earlier experiments. Their role is to keep an intervention close to the inputs, controls, and observations needed to interpret it.

Start with [Inside the Model](/blog/series/#model) for the existing reading path. Return to the [lab's research register](/lab/#research) for the compact overview alongside the field log and repository atlas. [The Grand Composition](/composition/#scientific-work) asks what an execution system must preserve when these experiments move between machines: input identity, missing results, duplicate attempts, and the authority to publish a conclusion.
