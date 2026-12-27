---
title: "North Shore Hacker & Systems Lab: A Living Field Log"
display_title: "North Shore Hacker &amp; Systems Lab: <em>A Living Field Log</em>"
date: 2026-12-27
draft: false
tags: ["website", "systems", "field-log", "architecture", "open-research"]
description: "Why NSHkr.com moved from a dark control-surface catalog to a warm-paper Register layout, a seven-frontier territory map, and an automated chronological Field Log."
summary: "Why NSHkr.com moved from a dark control-surface catalog to a warm-paper Register layout, a seven-frontier territory map, and an automated chronological Field Log."
---

## From static catalog to living lab

The April post described a dark control-surface redesign built around one stack diagram. Since then, the actual work kept expanding in scope and pushing closer to the metal.

A single static diagram no longer tells the truth about what is happening here. Over the last two years, the work has ranged across seven distinct frontiers:

1. **OS Custody & Polyglot Runtimes:** Rust process guardians (`sub`) with `pidfd` and Windows Job Objects, supervised external language pools (`snakepit`), compile-time Python FFI (`snakebridge`), and unified OTP transport lanes (`execution_plane`, `cli_subprocess_core`).
2. **AI Agent SDKs & Orchestration:** Maintained Elixir SDKs for frontier coding agents and model providers (`claude_agent_sdk`, `codex_sdk`, `gemini_ex`, `ollixir`, `agent_session_manager`), plus routing and multi-agent coordination (`trinity_coordinator`, `synapse`).
3. **Mechanistic Interpretability & AI Safety:** Preregistered Python and PyTorch research programs (`cgl`, `gct`, `pc-alm`, `architecture_mechanics`, `attention_lab`, `superposition_zoo`, `mwb`) paired with the North Shore AI Crucible evaluation and training stack (`tinkex`, `LlmGuard`, `ExFairness`, `forge`, `anvil`).
4. **Formal Verification & Static Analysis:** Core Erlang to Lean 4 proofs with mutation controls (`hold_ledger`), post-macro BEAM security auditing (`beam_audit`), and live OTP machinery inspection (`tax`, `elixir_scope`, `beamcompass`, `grand`).
5. **Real-Time Media & High-Integrity Streams:** Lossless 48 kHz clinical audio capture over WebRTC and Opus (`med_ex`), remote examination records committed to HL7 FHIR R4 (`med_fabric`), traceable clinical document reporting (`medlum`, `medlum_lab`), and private protocol work on revisable-future real-time streaming across Elixir, C++, WASM, and WebAudio.
6. **Personal Cognitive Systems & Native UI:** Win32 C17 desktop capture (`menu-nook`) paired with an OTP cognitive core (`jarvis`), structured screenplay canon (`fount`), and native Wayland/BEAM instruments (`omarchy-beam-deck`, `omarchy-chronicle`, `switchyard`).
7. **Monorepo, Data & OTP Tooling:** Everyday infrastructure (`weld`, `blitz`, `flowstone`, `supertester`, `json_remedy`, `pristine`), alongside private client work evolving an AWS and Python data pipeline with a domain-driven Elixir prototype.

## The thread underneath the range

From a distance, hopping from Lean 4 proofs to Win32 C17 to clinical WebRTC audio to mechanistic interpretability can look scattered. Up close, every domain has been testing the same systems laws:

- **Abstract governance without OS custody breaks under partial failure.** Killing a caller does not prove an external effect stopped.
- **Formal proofs and AI summaries still need grounding in reality.** AI makes generating proofs and summaries cheap, not specification fidelity or clinical truth.
- **Honest evidence beats theater.** A clean null in a preregistered experiment is a valid result. An experimental spike should be labeled `Experimental`, while maintained Hex libraries earn their place in `Project Tiers`.

## What changed on the site

To match how the lab actually operates, the site now uses a wide warm-paper **Register** layout (with an opt-in night mode toggle in the header), `Geist` paired with italic `Instrument Serif` and `Geist Mono`, and hairline-ruled architectural grids instead of repeated floating cards.

More importantly, the homepage is no longer maintained by hand:

- **Automated metadata pipeline:** A 6-hour GitHub Actions cron refreshes public repositories tagged with `nshkr-*` topics, regenerates [data/frontpage.json](https://github.com/nshkrdotcom/nshkrdotcom.github.io), and updates the machine-readable endpoints (`/llms.txt`, `/ai.txt`, `/for-agents/`).
- **The Living Field Log:** Reverse-chronological monthly chapters pair short field dispatches with that month's active public repositories and sanitized private systems milestones, with instant filtering by status, frontier, or keyword, plus inline expansion for busy months.
- **Updated Ecosystem diagrams:** `/ecosystem/` now renders live Mermaid v11 diagrams synchronized with both Paper and Night themes.

The work is ongoing and deliberately wide: spike boldly, keep what survives contact with real systems, publish honest boundaries, and let the log show the trajectory.
