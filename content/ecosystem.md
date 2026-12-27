---
title: "Systems Ecosystem & Architecture"
display_title: "Systems Ecosystem &amp; <em>Architecture</em>"
eyebrow: "ECOSYSTEM &middot; ARCHITECTURE"
head_meta: "7 active frontiers"
description: "How the NSHkr and North Shore AI repositories fit together across OS custody, agent runtimes, formal verification, clinical media, and mechanistic interpretability."
layout: "ecosystem"
---

This page maps how the **NSHkr (North Shore Hacker & Systems Lab)** and **North Shore AI** repositories connect across seven active frontiers. For live maintenance status and monthly progress, see the [Living Field Log](/#field-log), [Seven Frontiers](/#frontiers), [Project Tiers](/#project-tiers), and [Research Programs](/#research).

## Lab Architecture Overview

Across Rust, C17, Lean 4, Python, and Elixir/OTP, the lab converges on one recurring systems goal: building deterministic, auditable, crash-honest substrates around stochastic intelligence and demanding real-time workloads.

```mermaid
flowchart TB
  subgraph Metal["01 · OS Custody & Polyglot Runtimes"]
    sub["sub (Rust / Elixir)"]
    snakepit["snakepit (Process Pools)"]
    snakebridge["snakebridge (Compile-Time FFI)"]
    exec_plane["execution_plane & cli_subprocess_core"]
  end

  subgraph Agents["02 · Agent SDKs & Orchestration"]
    sdks["claude_agent_sdk · codex_sdk · gemini_ex · ollixir"]
    asm["agent_session_manager · inference"]
    trinity["trinity_coordinator · synapse"]
  end

  subgraph Verify["03 · Formal Verification & Static Analysis"]
    hold["hold_ledger (Core Erlang -> Lean 4)"]
    audit["beam_audit · elixir_scope · beamcompass"]
    tax["tax (Live OTP Machinery Workbench)"]
  end

  subgraph Safety["04 · MechInterp & North Shore AI Crucible"]
    mi["cgl · gct · pc-alm · architecture_mechanics · mwb"]
    crucible["crucible_framework · LlmGuard · ExFairness · tinkex"]
    hitl["forge · anvil · ingot (HITL Evals)"]
  end

  subgraph Media["05 · Clinical & Real-Time Media"]
    med["med_ex · med_fabric (WebRTC / Opus / FHIR R4)"]
    medlum["medlum · medlum_lab (Traceable Clinical AI)"]
  end

  subgraph Personal["06 · Cognitive Systems & Native UI"]
    jarvis["jarvis · menu-nook (Win32 C17 + OTP)"]
    fount["fount · omarchy-beam-deck · switchyard"]
  end

  subgraph Tooling["07 · Monorepo, Data & OTP Tooling"]
    tools["weld · blitz · supertester · flowstone · json_remedy · pristine"]
  end

  Metal --> Agents
  Metal --> Personal
  Metal --> Safety
  Verify -. audits & proves .-> Agents
  Verify -. inspects .-> Metal
  Safety -. safety gates & evals .-> Agents
  Tooling -. builds, tests & packages .-> Metal
  Tooling -. builds, tests & packages .-> Agents
  Tooling -. builds, tests & packages .-> Media
```

## OS Custody & Polyglot FFI Boundary

Abstract governance without real OS custody underneath breaks under partial failure. The lower runtime layer separates Elixir/OTP supervision from native Rust process guardians (`sub`) and pooled external runtimes (`snakepit`, `snakebridge`), returning honest three-valued outcomes (`completed`, `rejected`, or `unknown` when a boundary drops mid-effect).

```mermaid
sequenceDiagram
  autonumber
  participant Caller as Elixir / OTP Caller
  participant Plane as execution_plane / snakepit
  participant Guardian as sub (Rust Process Guardian)
  participant OS as Linux pidfd / Win32 Job Object

  Caller->>Plane: Dispatch typed call (timeout, budget, fence)
  Plane->>Guardian: Spawn or attach over framed binary IPC
  Guardian->>OS: Create isolated process tree & IO pipes
  OS-->>Guardian: Streamed stdout / stderr / exit status
  alt Normal completion
    Guardian-->>Plane: Verified exit receipt + retained output
    Plane-->>Caller: {:ok, completed_receipt}
  else Boundary crash or timeout
    Note over Guardian,OS: Surviving guardian retains output & enforces tree cleanup
    Plane-->>Caller: {:error, :unknown} (no silent auto-replay)
    Caller->>Guardian: Optional opt-in recovery / reconciliation
  end
```

## Clinical WebRTC & Traceable Medical AI

Two complementary healthcare planes built on Elixir/OTP, WebRTC, and edge-verifiable AI. Both enforce the same invariant: **neither lossy real-time media nor unverified LLM output silently becomes the clinical record.**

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

| Frontier | Primary Repositories | Role |
|----------|----------------------|------|
| **OS Custody & Polyglot Runtimes** | [sub](https://github.com/nshkrdotcom/sub), [snakepit](https://github.com/nshkrdotcom/snakepit), [snakebridge](https://github.com/nshkrdotcom/snakebridge), [execution_plane](https://github.com/nshkrdotcom/execution_plane), [cli_subprocess_core](https://github.com/nshkrdotcom/cli_subprocess_core) | Rust process guardians, supervised external language pools, compile-time Python FFI, and unified OTP transport lanes. |
| **AI Agent SDKs & Orchestration** | [trinity_coordinator](https://github.com/nshkrdotcom/trinity_coordinator), [synapse](https://github.com/nshkrdotcom/synapse), [claude_agent_sdk](https://github.com/nshkrdotcom/claude_agent_sdk), [codex_sdk](https://github.com/nshkrdotcom/codex_sdk), [gemini_ex](https://github.com/nshkrdotcom/gemini_ex), [agent_session_manager](https://github.com/nshkrdotcom/agent_session_manager) | Idiomatic BEAM SDKs for coding agents and model providers, hidden-state routing, and session orchestration. |
| **Mechanistic Interpretability & AI Safety** | [cgl](https://github.com/nshkrdotcom/cgl), [gct](https://github.com/nshkrdotcom/gct), [pc-alm](https://github.com/nshkrdotcom/pc-alm), [mwb](https://github.com/nshkrdotcom/mwb), [LlmGuard](https://github.com/North-Shore-AI/LlmGuard), [tinkex](https://github.com/North-Shore-AI/tinkex) | Preregistered ML experiments, causal generalization studies, LoRA training, and adversarial/fairness evaluation. |
| **Formal Verification & Static Analysis** | [hold_ledger](https://github.com/nshkrdotcom/hold_ledger), [beam_audit](https://github.com/nshkrdotcom/beam_audit), [tax](https://github.com/nshkrdotcom/tax), [elixir_scope](https://github.com/nshkrdotcom/elixir_scope), [beamcompass](https://github.com/nshkrdotcom/beamcompass), [grand](https://github.com/nshkrdotcom/grand) | Core Erlang to Lean 4 proofs, post-macro BEAM security auditing, and live OTP machinery inspection. |
| **Real-Time Media & Clinical Streams** | [med_ex](https://github.com/nshkrdotcom/med_ex), [med_fabric](https://github.com/nshkrdotcom/med_fabric), [medlum](https://github.com/nshkrdotcom/medlum), [medlum_lab](https://github.com/nshkrdotcom/medlum_lab) | Lossless clinical audio capture, WebRTC/Opus preview, FHIR R4 export, and traceable edge clinical NLP. |
| **Personal Cognitive Systems & Native UI** | [jarvis](https://github.com/nshkrdotcom/jarvis), [menu-nook](https://github.com/nshkrdotcom/menu-nook), [fount](https://github.com/nshkrdotcom/fount), [omarchy-beam-deck](https://github.com/nshkrdotcom/omarchy-beam-deck), [switchyard](https://github.com/nshkrdotcom/switchyard) | Win32 C17 desktop capture, local cognitive workflows, structured creative canon, and Wayland/BEAM instruments. |
| **Monorepo, Data & OTP Tooling** | [weld](https://github.com/nshkrdotcom/weld), [blitz](https://github.com/nshkrdotcom/blitz), [flowstone](https://github.com/nshkrdotcom/flowstone), [supertester](https://github.com/nshkrdotcom/supertester), [json_remedy](https://github.com/nshkrdotcom/json_remedy), [pristine](https://github.com/nshkrdotcom/pristine) | Deterministic Hex monorepo packaging, bounded parallel runners, sleep-free OTP testing, and asset-first data pipelines. |

## Organizing Principles

1. **Products own meaning; lower planes own mechanics.** Execution planes, FFI bridges, and process guardians emit typed receipts and raw facts without leaking domain logic downward.
2. **Evidence is executable.** Formal proofs pair with mutation controls (`hold_ledger`), clinical records commit in single locked transactions (`med_fabric`), and ML experiments preserve raw controls and clean null results (`cgl`, `gct`, `pc-alm`).
3. **Separate shipped from experimental.** Maintained Hex packages live in [Project Tiers](/#project-tiers); active frontier prototypes are plainly marked in the [Living Field Log](/#field-log) and [Full Repository Atlas](/#atlas).
