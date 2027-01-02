---
title: "Sub: native subprocesses for Elixir"
title_accent: "native subprocesses for Elixir"
short_title: "Sub"
seo_title: "Sub: Elixir subprocess supervision, bounded streaming, and recovery across VM restarts"
description: "Run external commands, stream bounded output, keep long-lived native workers alive across BEAM restarts, and separate process custody from application protocols."
type: projects
eyebrow: "PROJECT GUIDE · PROCESS CUSTODY"
head_date: 2027-01-01
weight: 1
project_label: "PROCESS CUSTODY"
home_summary: "Run native processes under Elixir/OTP, keep them through VM restarts when needed, and extend execution to other hosts."
schema_type: "TechArticle"
show_toc: true
---

A model server takes three minutes to load its weights. Deploying a new version of an Elixir application shouldn't have to cost another three minutes.

[Sub](https://github.com/nshkrdotcom/sub) lets that server keep running when you want it to, and tears ordinary commands down when you don't. For a one-pass file pipeline tied to the current VM, `Sub.stream!/2` feeds 64 KiB chunks in and backpressures output without invoking a shell:

```elixir
Sub.stream!(["gzip", "-c"], input: File.stream!("input.txt", 65_536))
|> Stream.into(File.stream!("output.gz"))
|> Stream.run()
```

Native processes sit outside the Erlang supervision tree. Sub pairs an Elixir runtime with a small Rust guardian (`subd` for VM-bound work, `subd_ind` for crash-surviving work) using process groups on Linux and private Job Objects on Windows.

## Lifetime, placement, and interaction {#twelve-configurations}

Most wrappers bundle process lifetime, machine location, and standard pipes together. Sub treats them as separate choices inside one Mix application, [`apps/sub`](https://github.com/nshkrdotcom/sub/tree/main/apps/sub) (see [Choosing an execution mode](https://github.com/nshkrdotcom/sub/blob/main/apps/sub/guides/choosing-a-mode.md)):

- **Lifetime (`Direct` or `Independent`).** `Direct` initiates teardown when the calling BEAM exits or its remote lease expires. `Independent` leaves the guardian with the process so a new controller can reconnect within the session's lease and retention rules.
- **Placement (`Local` or `Remote`).** The same API runs over a local Erlang port or across mutual TLS 1.3 through `SubAgent`. Remote-only controllers skip local Rust builds with `config :sub, native: :none`.
- **Interaction (`Managed`, `Custody-only`, or `Hybrid`).** Standard pipes can flow through the guardian (`Managed`), stay closed so a service speaks its own socket protocol with zero guardian stream threads (`Custody-only`), or split the work so application traffic runs directly while the guardian captures `stderr` diagnostics (`Hybrid`).

{{< exhibit "sub-explorer" >}}

## Streaming and backpressure {#bounded-streaming}

When a child writes faster than the caller reads, `Sub.stream!/2` and `Sub.reduce/4` pause chunk acknowledgments instead of growing the BEAM heap. When a nonzero exit code is part of normal work, `Sub.reduce/4` returns the accumulated state alongside `root_exit` and `stderr`:

```elixir
{:ok, %{result: result, stdout: byte_count}} =
  Sub.reduce(["git", "log", "--oneline"], 0, fn chunk, bytes ->
    {:cont, bytes + byte_size(chunk)}
  end)
```

Control commands and managed data frames travel on separate lanes. Even when a slow reader fills the output window completely, liveness checks and cancellation still go through.

{{< exhibit "sub-faults" >}}

## Recovery limits {#recovery-and-limits}

Before launching an `Independent` workload, the application writes a durable launch record. If the connection drops before the start acknowledgment arrives, a replacement controller reconciles against that saved identity (and keeps reconciling while evidence is incomplete) rather than starting a second copy.

Two limits keep callers honest. First, initiating a stop, physical OS process exit, and confirmed containment cleanup are distinct events; Sub reports cleanup only after observing it. Second, reclaiming OS custody recovers the process and any retained output cursor, never higher-level application sessions or foreign memory handles, and killing a local CLI does not cancel work it already submitted to someone else's server ([Did the process actually die?](/blog/did-the-process-die/), [What does Stop mean?](/blog/what-does-stop-mean/)).

## Evidence and handoff {#evidence-from-the-lab}

The `0.2.0` tree on `main` is unreleased experimental source. Development checks through **January 1, 2027** on x86-64 Linux and development-signed Windows are recorded in [`qualification.md`](https://github.com/nshkrdotcom/docs/blob/main/snake-v2-architecture/qualification.md):

| Demonstration | Recorded result |
| --- | --- |
| Custody and interaction configurations | All 12 configurations demonstrated locally and remotely |
| Python and Rust across Linux and Windows | 48 combinations verified with process-group or Windows Job cleanup |
| Direct cross-host network follow-up | All 20 previously relayed Windows cases passed directly over mTLS 1.3 |
| Saturated 1,024-byte output window | Fresh native challenge and pong observed before cancellation; 8 MiB resumed cleanly |
| Controller crash during open TLS session | Stale authority refused; original Independent session ID and containment reclaimed |
| Deterministic reducer deadline (`Sub 4382d2f`) | Callback-barrier clock check confirmed worker exit and session cleanup on both hosts |

Return to that Python model server taking three minutes to load weights on a GPU machine. Sub gives it an `Independent · Remote · Hybrid` home: the guardian keeps it alive across BEAM deployments, captures diagnostics, and leaves its application socket independent. Generating an Elixir API for the library inside it is where [Snakepit and SnakeBridge](/projects/snake/) begin.
