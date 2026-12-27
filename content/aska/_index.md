---
title: "ASKA: Reimagining the Computer and the Internet"
date: 2026-12-27
draft: false
description: "What if we designed a computer and a network from scratch so that authority never leaks, life is separated by purpose, AI can propose without ruling, and every consequence leaves an honest receipt?"
categories:
  - technical
---

**What if a computer could only do what someone with the right to allow it had actually allowed, and what if the network itself refused to turn reachability into power?**

Years ago, a brief online exchange with a pioneering cybersecurity thinker planted a question that never went away: *almost every security failure in modern computing traces back to the same inherited assumption, a flat, globally addressable network bolted onto machines where running code inherits ambient authority.*

The modern internet is extraordinary in its reach, speed, and openness. Any serious reimagining has to keep that vitality. Yet from a security perspective, flatness has a brutal cost: a document parser inherits the user's disk, a browser tab inherits the user's network, a signed driver inherits the kernel, and an AI agent holding an API token inherits everything that token can touch, including consequences nobody ever asked for.

**ASKA** is a long-range architecture and research program built to answer a single dreamer's question: *if we stopped patching the ruins of ambient authority and designed the computer, the operating boundary, and the network together from first principles, what would it feel like to live inside that world?*

> **Honest scope:** ASKA is an open research architecture and evolving 52-chapter specification, not a shipped consumer product or fabricated silicon. Its goal is to turn a bold systems vision into testable invariants, real RTL simulations, and falsifiable boundaries.

[Explore the 52-chapter ASKA v6 specification on GitHub](https://github.com/nshkrdotcom/ASKA) · [Read System Architecture (Ch. 01)](https://github.com/nshkrdotcom/ASKA/blob/main/01_system_architecture.md)

## The Core Shift: From Thicker Walls to Bounded Reach

Today's security industry builds higher perimeter walls around a flat interior. Once a single parser, dependency, prompt injection, or compromised update crosses the wall, lateral movement is practically free.

ASKA starts from the opposite assumption: **assume components will be compromised.** Assume a parser is hostile, an AI planner is tricked, a kernel is buggy, an insider overreaches, or a monitoring tool is subverted. Then ask the only question that matters: *what can the compromised piece physically reach, and does legitimate life keep running undisturbed?*

```mermaid
flowchart TB
  subgraph Today["Today: Flat Ambient Authority"]
    direction TB
    t1["Compromised Parser, Browser Tab, or AI Agent"]
    t2["Shared OS Kernel &amp; Ambient Credentials"]
    t3["Entire Disk · All Network Peers · Signing Keys · Lateral Reach"]
    t1 --> t2 --> t3
  end

  subgraph Aska["ASKA: Compartmented Reach &amp; Explicit Grants"]
    direction TB
    a1["Scoped Execution Cell (IES)<br/>Private scratch compute &amp; memory only"]
    a2["Mandatory Hardware &amp; Protocol Guards<br/>Check live, non-expanding grant at the boundary"]
    a3["Separate Resource Owners<br/>Storage · Display · Network Release · Devices"]
    a1 -->|Request only| a2
    a2 -->|Only admitted effect| a3
  end
```

In ASKA, authority is never inherited from where code happens to run. Names, routes, prompts, pointers, and even cryptographic signatures do not create permission on their own. Permission is a specific, bounded, expiring **grant** checked by the component that actually owns the resource or external effect.

## A World Separated by Purpose, Not Clearance

In real life, you do not live inside one flat room. You act in distinct capacities: as a private person, a citizen, a customer or builder in commerce, and a visitor stepping into the open unknown. Today's computers collapse all of those roles onto one desktop, one browser, and one flat network interface.

ASKA turns those capacities into enforceable **Purpose Planes**, keeping them apart by default while allowing deliberate, two-sided crossings whenever real life requires them.

```mermaid
flowchart TB
  keystone["Keystone<br/>Protected human consent, trusted display &amp; key custody"]

  subgraph Planes["Purpose-Separated Realms (Not Clearance Levels)"]
    direction TB
    sanctum["Sanctum<br/>Private, family &amp; sensitive personal work"]
    polis["Polis<br/>Civic identity, public services &amp; legal process"]
    agora["Agora<br/>Commerce, contracts, employment &amp; payments"]
    wilder["Wilder<br/>Open internet, unknown peers &amp; untrusted content"]
  end

  steles["Steles<br/>Independent witness of admitted commitments &amp; notices"]

  keystone -. protected approval .-> Planes
  Planes -. two-sided release &amp; acceptance .-> Planes
  steles -. verifiable record without ruling .-> Planes
```

Notice what makes this different from military clearance levels: **Polis does not outrank Sanctum, and Agora does not automatically spill into Wilder.** Moving anything across a boundary requires an explicit release by the source *and* an independent acceptance by the destination. Even strangers arriving from the open network land in dedicated encounter resources so a flood from the outside can never starve trusted relationships.

## AI That Can Think Without Ruling, and Observers That Cannot Coup

Two pressures make this architecture urgent right now:

1. **Autonomous AI systems are becoming extraordinarily capable proposers.** You want an AI assistant to read documents, draft plans, synthesize code, and prepare transactions at machine speed. You do *not* want a prompt injection or model hallucination to silently hold signing authority over your life or infrastructure.
2. **Security tools themselves have become the ultimate attack surface.** Modern EDR agents and security monitors run with god-mode privileges across every machine they watch. If the watcher is compromised, the defender hands the attacker the keys to the kingdom.

ASKA separates **proposing**, **watching**, **approving**, and **acting** into distinct, non-expanding roles:

```mermaid
flowchart TB
  ai["AI Planner / Agent<br/>Proposes actions &amp; drafts plans (zero ambient authority)"]
  accord["Accord &amp; PACT<br/>Turns claims into bounded contracts &amp; checks conflicts"]
  consent["Keystone Consent<br/>Shows human the real consequence: who, what, how much, how long"]
  owner["Resource Owner<br/>Checks live grant, executes effect, emits honest receipt"]
  watch["Independent Observers &amp; Meta-Watchers<br/>Detect anomalies &amp; propose containment without gaining root power"]

  ai -->|Proposal| accord
  accord -->|Requires approval| consent
  consent -->|Bound approval| owner
  watch -. observes &amp; alerts .-> owner
  watch -. proposes bounded containment .-> accord
```

Every outcome produces a receipt naming the exact finality point established: attempted, executed, committed, disclosed, or delivered. When a network partitions or a boundary fails mid-effect, **uncertain** is recorded honestly as a first-class state rather than papered over with blind retries.

## How the Vision Evolved: From SecureSphere to ASKA v6

ASKA did not spring fully formed out of thin air. Watching the architecture evolve over two years shows how an initial intuition hardened into an engineering discipline:

| Era | Milestone | What Changed |
|-----|-----------|--------------|
| **Late 2024** | **SecureSphere** | The original spark: questioning the flat internet, imagining hardware-enforced micro-segmentation, compartmented connectivity, federated control layers, and adaptive context-aware trust. |
| **Mid 2025** | **ASKA v1** | Named the **Isolated Execution Stack (IES)** and **Multi-Channel Network (MCN)**, exploring hardware-rooted isolation and multi-channel defense for the age of autonomous AI. |
| **Oct - Nov 2026** | **ASKA v2 to v6** | Stripped away marketing claims, engaged deeply with decades of prior art (`M³`, `OctopOS`, `CHERIoT`, `seL4`, `Qubes OS`, `OpenTitan`), and wrote a 52-chapter specification with named attackers, non-expanding authority (`Accord`/`PACT`), purpose planes, `Keystone`, `Steles`, and explicit limits. |
| **Dec 2026** | **ASKA Without Tapeout** | The practical breakthrough: proving you do not need a billion-dollar semiconductor fab to build and test a new computer architecture. |

## From Vision to Bench: Building a New Computer Without a Fab

The easiest excuse to dismiss a clean-slate computer architecture is *"you would have to tape out custom silicon first."*

You do not. Designing a computer architecture and manufacturing a commercial chip are two different stages. As explored in our December 2026 hardware notes and ASKA v6 Chapters 48 and 51, an independent builder can test real confinement, revocation, and guarded effects on an ordinary workstation by borrowing a clean open processor (such as the synthesizable RV32 **Ibex** RISC-V core) and inventing the **enforcement boundary around it**:

```mermaid
flowchart TB
  s1["01 · Reference Semantics<br/>Rust state models &amp; TLA+ concurrency checks"]
  s2["02 · Guarded Mailbox in RTL<br/>Unmodified RV32 Ibex + SystemVerilog guard in Verilator"]
  s3["03 · Dual-IES Simulation<br/>Two isolated domains with private memory &amp; hostile firmware tests"]
  s4["04 · FPGA Guard Demonstrator<br/>Real reconfigurable silicon &amp; independent observation"]
  s5["05 · Networked Realms<br/>Two-sided release/acceptance across independent machines"]
  s6["06 · Custom Silicon (Optional)<br/>Industrialization step, never the admission price"]

  s1 --> s2 --> s3 --> s4 --> s5 --> s6
```

This path stands on the shoulders of remarkable systems research, including **M³** (per-tile Trusted Communication Units), **OctopOS** (hardware-delegated mailboxes and split trust), **CHERIoT** (capability-safe compartments), **seL4** (minimal verified kernels), **OpenTitan** (open roots of trust), and **Tendrils** (alternative computational substrates). ASKA borrows freely where mechanisms already exist and focuses its experiments on the exact combination nobody has yet put together end-to-end: owner-enforced effects, two-sided cross-realm admission, protected consent, and physically inspectable boundaries.

## What ASKA Refuses to Pretend

A serious vision earns trust by stating its boundaries plainly:

- **Revocation cannot erase memory.** Once data has been legitimately disclosed to another party, cryptography cannot make them forget it.
- **Signatures prove origin, not justice.** A valid signature proves who signed an order, not that an institution is wise or fair.
- **Software separation is not physical separation.** Wherever shared hardware weakens an isolation guarantee, the deployment must declare that shared dependency openly.
- **No magic AI defense.** Models can assist analysis and draft responses, but evidence alone never silently mutates authority.

## Dive Into the Specification

If you are thinking about clean-slate networking, capability hardware, OS confinement, or how humans stay sovereign alongside autonomous AI, the full 52-chapter specification is open on GitHub:

- **Core Architecture:** [System Architecture (Ch. 01)](https://github.com/nshkrdotcom/ASKA/blob/main/01_system_architecture.md) · [Threat Model (Ch. 02)](https://github.com/nshkrdotcom/ASKA/blob/main/02_requirements_and_threat_model.md) · [Authority Calculus & Non-Expansion (Ch. 06)](https://github.com/nshkrdotcom/ASKA/blob/main/06_authority_calculus_and_nonexpansion.md)
- **Silicon & Execution:** [IES & Cells (Ch. 09)](https://github.com/nshkrdotcom/ASKA/blob/main/09_ies_cells_resources_and_scheduling.md) · [Memory & Revocation (Ch. 12)](https://github.com/nshkrdotcom/ASKA/blob/main/12_memory_cache_and_revocation.md) · [Object Mailboxes (Ch. 15)](https://github.com/nshkrdotcom/ASKA/blob/main/15_object_mailboxes_and_handoff.md)
- **Authority, Consent & AI:** [Accord (Ch. 27)](https://github.com/nshkrdotcom/ASKA/blob/main/27_accord_system_and_machine_authorization.md) · [PACT Protocol (Ch. 28)](https://github.com/nshkrdotcom/ASKA/blob/main/28_authority_schemas_and_pact_protocol.md) · [Keystone Consent (Ch. 31)](https://github.com/nshkrdotcom/ASKA/blob/main/31_keystone_trusted_user_interaction.md) · [AI Agents & Effect Approval (Ch. 32)](https://github.com/nshkrdotcom/ASKA/blob/main/32_ai_environment_agents_and_effect_approval.md)
- **Purpose Networks & Realizations:** [Purpose Planes (Ch. 34)](https://github.com/nshkrdotcom/ASKA/blob/main/34_purpose_planes_and_network_roles.md) · [Dynamic Trust Gateways (Ch. 36)](https://github.com/nshkrdotcom/ASKA/blob/main/36_dynamic_trust_gateways_and_crossings.md) · [Reference Realizations (Ch. 48)](https://github.com/nshkrdotcom/ASKA/blob/main/48_reference_realizations_and_legacy_interoperability.md) · [Research Program (Ch. 51)](https://github.com/nshkrdotcom/ASKA/blob/main/51_research_program_and_candidate_substrates.md)
