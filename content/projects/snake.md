---
title: "SnakePit and SnakeBridge: across the language boundary"
title_accent: "language boundary"
short_title: "SnakePit & SnakeBridge"
seo_title: "SnakePit and SnakeBridge: Python runtimes for Elixir"
description: "The division between generated Elixir bindings, foreign-language execution, process custody, and recovery in SnakeBridge and SnakePit."
type: projects
eyebrow: "PROJECT GUIDE · POLYGLOT RUNTIMES"
head_meta: "December 27, 2026"
weight: 2
project_label: "PYTHON + ELIXIR"
home_summary: "Call Python from Elixir while keeping generated bindings, guest execution, and native process ownership distinct, with explicit outcomes when a call loses its controller."
schema_type: "TechArticle"
show_toc: true
---

An Elixir function can look ordinary while the work happens in another language and another process. The wrapper must describe the values correctly. The runtime must also know whether the call reached the guest, what came back, and whether that guest can accept more work.

[SnakeBridge](https://github.com/nshkrdotcom/snakebridge) and [SnakePit](https://github.com/nshkrdotcom/snakepit) divide those responsibilities. SnakeBridge's published project description centers on generating Elixir bindings for Python libraries at compile time, with typespecs and documentation. SnakePit supplies execution in external runtimes. The December design work extends the review of that boundary across Python and Rust guests, process lifetimes, and recovery.

## The binding and the call

A generated binding can make an API discoverable in Elixir and catch an unsupported argument before dispatch. It also has to preserve the meaning of the foreign API. A type's machine representation doesn't explain whether a value is borrowed, whether a callback may retain it, or which thread may use it.

The composition therefore proposes reviewing a finite set of exports against a particular dependency and environment. The binding would identify its operation, value conversions, size limits, error mapping, and object-lifetime rules. An unsupported ownership contract is a reason to leave an export out.

SnakePit sits at the execution boundary. It selects an eligible guest endpoint, admits a call under the route's constraints, and reports the knowledge available afterward. The [ecosystem map](/ecosystem/) describes the distinction among a completed call, a rejection, and an uncertain outcome when a boundary disappears during the effect.

A completed call can return a Python exception. That is still a matching result from the guest. Whether the operation partly changed external state is a separate question for the domain.

## Why a timeout needs more than a retry

Imagine a request that reaches the guest only halfway before the caller loses its connection. A timeout alone cannot establish whether the guest started the operation or whether the stream is still synchronized.

The proposed recovery contract retains the attempt identity and the progress actually observed. An endpoint whose state cannot be established stays out of service until the owner has enough evidence to reuse or replace it. Sending the remaining bytes to a fresh process would create a new interpretation of an old request.

Foreign-object handles make the same problem visible at a smaller scale. If a guest is replaced, its old objects no longer exist. A new object with the same numeric handle belongs to a different generation. A recovered controller must not mistake that coincidence for continuity.

These are proposed acceptance cases for the current integration work. They are not a claim that every published Snake package supports every recovery mode.

## Where Sub enters

[Sub and SubInd](/projects/sub/) provide native process custody on routes that select them. They answer physical questions about an acquired workload. SnakePit owns guest-call admission and the evidence required to make a worker eligible again. SnakeBridge owns the binding and foreign-value interpretation.

Keeping the three roles distinct allows the caller to identify the missing fact. A guardian's exit observation cannot invent a score the guest never returned. A valid score cannot establish that cleanup finished. An apparently compatible binding cannot authorize an operation the host has refused.

[The Grand Composition](/composition/) uses this path as one candidate consumer of shared, pure attempt rules. A second consumer would be a CLI adapter with a different lifetime. The common contract earns its place only if both preserve the distinctions their callers need.

## Sources and next steps

Use the [SnakeBridge source and guides](https://github.com/nshkrdotcom/snakebridge) for binding generation and the [SnakePit source and guides](https://github.com/nshkrdotcom/snakepit) for execution. The December design separates development source from documentation for earlier releases; select a compatible set of installed artifacts before carrying a claim from one to the other.

For the underlying failure question, read [Did the process actually die?](/blog/did-the-process-die/). For the wider map, use [Systems ecosystem and architecture](/ecosystem/). The [lab register](/lab/#project-tiers) retains the synchronized maintenance view alongside the full repository catalog.
