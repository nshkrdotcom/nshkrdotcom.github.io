---
title: "Systems Ecosystem & Architecture"
display_title: "Systems Ecosystem &amp; <em>Architecture</em>"
eyebrow: "ECOSYSTEM &middot; ARCHITECTURE"
head_meta: "7 active frontiers"
description: "How the NSHkr and North Shore AI repositories connect across OS custody, agent runtimes, interpretability, formal verification, real-time media, native UI, and OTP tooling."
layout: "ecosystem"
---

For a tour of one operation, follow [a reviewed file change](/composition/#one-operation-several-facts) from the application to a coding agent. For the history, [the NSHKR drawings](/nshkr/) run from March to December. The [notebook](/notebook/) includes designs that stayed on paper.

The map above groups the projects by field. The examples below follow three questions through the software. Who can stop a running program? Which record survives a dropped connection? What evidence supports a research result? The repository map below lists the projects in each group.

## OS Custody & Polyglot FFI Boundary

A generated function can look like any other Elixir call. Behind it, [SnakeBridge](/projects/snake/) describes the foreign operation, Snakepit manages the call and [Sub](/projects/sub/) looks after the native process when the application launched the guest. Starting the guest and dispatching a call are separate events. The December foundation work on those three repositories is still in qualification. [Vasweft](/projects/vasweft/) is a Blood experiment toward runtimes you compile. Its first spike is a binary that can answer a stock Elixir node without running a BEAM.

```mermaid
sequenceDiagram
  participant App as Elixir application
  participant Pit as Snakepit
  participant Sub as Sub guardian
  participant Guest as Guest
  Pit->>Sub: Start a guest
  Sub->>Guest: Launch
  App->>Pit: Call via binding
  alt Refused before dispatch
    Pit-->>App: Rejected
  else Dispatch possible
    Pit->>Guest: Send request
    alt Terminal reply
      Guest-->>Pit: Value or guest error
      Pit-->>App: Completed
    else Lost reply
      Pit-->>App: Unknown
    end
  end
```

The drawing follows one call. A guardian can later establish that the guest exited while the caller still has no answer about a write the guest made. [Failure and recovery](/composition/recovery/) follows the records each side can keep.

## Real-Time Media & High-Integrity Streams

In clinical software, neither a lossy real-time media stream nor an unverified model summary can silently become the medical record. These prototypes separate live preview and document summarization from atomic capture, locked database commits, and cited provenance, alongside private protocol work on revisable-future real-time streaming across Elixir, C++, WASM, and WebAudio.

```mermaid
flowchart TB
  subgraph PlaneA["Plane A: Real-Time Clinical Media (med_ex + med_fabric)"]
    direction TB
    browser["Browser AudioWorklet<br/>48 kHz mono PCM16LE (DSP off)"]
    capture["MedEx.Capture<br/>Single-writer atomic SHA-256 WAV"]
    preview["MedEx.PreviewEncoder<br/>Fault-isolated Membrane Opus + ExWebRTC"]
    pg["PostgreSQL 18<br/>Locked acceptance + outbox tx"]
    fhir["HL7 FHIR R4 Server<br/>Conditional create + read-back"]

    browser -->|Binary WebSocket + credit backpressure| capture
    capture -->|Non-blocking tap| preview
    capture --> pg
    pg --> fhir
  end

  subgraph PlaneB["Plane B: Clinical Document AI (medlum + medlum_lab)"]
    direction TB
    pdf["Clinical PDFs"]
    docling["5-Backend Docling Engine<br/>Local CPU/GPU · Docker · Vast.ai SSE"]
    medlum_app["medlum (Phoenix LiveView)<br/>Gemini + CitationSanitizer + RBAC"]
    medlum_edge["medlum_lab (Edge OTP)<br/>medlum_llm · clinical_ner_ex · med_ontology_ex"]

    pdf --> docling
    docling --> medlum_app
    docling --> medlum_edge
  end
```

## Mechanistic Interpretability & North Shore AI Crucible

The lab pairs Python/PyTorch mechanistic interpretability programs (preserving preregistered controls and clean null results) with OTP-supervised training, evaluation, adversarial testing, and human-in-the-loop labeling libraries under `North-Shore-AI`.

```mermaid
flowchart TB
  subgraph Research["Preregistered Research Harnesses (Python / PyTorch)"]
    direction TB
    exp1["cgl (Causal Generalization Lab)<br/>gct (Geometry of Conditional Truth)"]
    exp2["pc-alm · architecture_mechanics<br/>attention_lab · superposition_zoo"]
    wb["mwb · mil · learning<br/>Local MI Workbenches &amp; Archives"]

    exp1 --> wb
    exp2 --> wb
  end

  subgraph Crucible["North Shore AI Crucible Stack (Elixir / OTP)"]
    direction TB
    utils["Foundational Utilities<br/>tiktoken_ex · embed_ex · hf_hub_ex · nx_penalties"]
    core["Core Framework &amp; IR<br/>crucible_framework · crucible_ir · crucible_bench"]
    train["Training &amp; HITL Evals<br/>tinkex · tinkex_cookbook · forge -> anvil -> ingot"]
    guard["Safety, Fairness &amp; Adversarial Gates<br/>LlmGuard · ExFairness · crucible_adversary · crucible_xai"]

    utils --> core
    core --> train
    train --> guard
  end

  Research -. empirical controls &amp; evals .-> Crucible
```

## Core Repository Map by Frontier

| # | Frontier | Primary Repositories | Role |
|---|----------|----------------------|------|
| `01` | **OS Custody & Polyglot Runtimes** | [sub](https://github.com/nshkrdotcom/sub), [snakepit](https://github.com/nshkrdotcom/snakepit), [snakebridge](https://github.com/nshkrdotcom/snakebridge), [vasweft](https://github.com/nshkrdotcom/vasweft), [execution_plane](https://github.com/nshkrdotcom/execution_plane), [cli_subprocess_core](https://github.com/nshkrdotcom/cli_subprocess_core) | Rust process guardians, supervised Python and Rust runtimes, binding generation, an early Blood experiment toward runtimes you compile, and OTP transport lanes. |
| `02` | **AI Agent SDKs & Orchestration** | [trinity_coordinator](https://github.com/nshkrdotcom/trinity_coordinator), [synapse](https://github.com/nshkrdotcom/synapse), [claude_agent_sdk](https://github.com/nshkrdotcom/claude_agent_sdk), [codex_sdk](https://github.com/nshkrdotcom/codex_sdk), [gemini_ex](https://github.com/nshkrdotcom/gemini_ex), [agent_session_manager](https://github.com/nshkrdotcom/agent_session_manager) | Idiomatic BEAM SDKs for coding agents and model providers, hidden-state routing, and multi-agent session orchestration. |
| `03` | **Mechanistic Interpretability & AI Safety** | [cgl](https://github.com/nshkrdotcom/cgl), [gct](https://github.com/nshkrdotcom/gct), [pc-alm](https://github.com/nshkrdotcom/pc-alm), [mwb](https://github.com/nshkrdotcom/mwb), [LlmGuard](https://github.com/North-Shore-AI/LlmGuard), [tinkex](https://github.com/North-Shore-AI/tinkex) | Preregistered ML experiments, causal generalization studies, LoRA training, and adversarial/fairness evaluation. |
| `04` | **Formal Verification & Static Analysis** | [hold_ledger](https://github.com/nshkrdotcom/hold_ledger), [beam_audit](https://github.com/nshkrdotcom/beam_audit), [tax](https://github.com/nshkrdotcom/tax), [elixir_scope](https://github.com/nshkrdotcom/elixir_scope), [beamcompass](https://github.com/nshkrdotcom/beamcompass), [ASKA](/aska/) | Core Erlang to Lean 4 proofs, post-macro BEAM security auditing, live OTP machinery inspection, and the [ASKA](/aska/) architecture specification. |
| `05` | **Real-Time Media & High-Integrity Streams** | [med_ex](https://github.com/nshkrdotcom/med_ex), [med_fabric](https://github.com/nshkrdotcom/med_fabric), [medlum](https://github.com/nshkrdotcom/medlum), [medlum_lab](https://github.com/nshkrdotcom/medlum_lab) | Lossless clinical audio capture, WebRTC/Opus preview, FHIR R4 export, traceable edge clinical NLP, and Private real-time streaming work. |
| `06` | **Personal Cognitive Systems & Native UI** | [jarvis](https://github.com/nshkrdotcom/jarvis), [menu-nook](https://github.com/nshkrdotcom/menu-nook), [fount](https://github.com/nshkrdotcom/fount), [omarchy-beam-deck](https://github.com/nshkrdotcom/omarchy-beam-deck), [switchyard](https://github.com/nshkrdotcom/switchyard) | Win32 C17 desktop capture, local cognitive workflows, structured creative canon, and Wayland/BEAM instruments. |
| `07` | **Monorepo, Data & OTP Tooling** | [weld](https://github.com/nshkrdotcom/weld), [blitz](https://github.com/nshkrdotcom/blitz), [flowstone](https://github.com/nshkrdotcom/flowstone), [supertester](https://github.com/nshkrdotcom/supertester), [json_remedy](https://github.com/nshkrdotcom/json_remedy), [pristine](https://github.com/nshkrdotcom/pristine) | Deterministic Hex monorepo packaging, bounded parallel runners, sleep-free OTP testing, asset-first data pipelines, and Private AWS/Python/Elixir pipeline work. |

## Organizing Rules

1. **Keep custody underneath governance.** Execution planes, FFI bridges, and Rust process guardians emit typed receipts and raw facts; domain layers decide policy and recovery above them (`sub`, `snakepit`, `execution_plane`).
2. **Ground proofs and summaries in actual records.** Formal Lean 4 models pair with mutation controls and journaled OTP recovery (`hold_ledger`), clinical records commit in single locked transactions (`med_fabric`), and ML experiments preserve raw controls and clean null results (`cgl`, `gct`, `pc-alm`).
3. **Keep maintained packages and experimental spikes separately marked.** Shipped Hex libraries live in [Project Tiers](/lab/#project-tiers); active prototypes and Private work are labeled plainly in the [Field Log](/lab/#field-log) and [Full Repository Atlas](/lab/#atlas).
