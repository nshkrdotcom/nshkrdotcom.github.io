---
title: "Sub: native subprocesses for Elixir"
title_accent: "native subprocesses for Elixir"
short_title: "Sub"
seo_title: "Sub: Elixir subprocess management and recovery across VM restarts"
description: "Sub manages native processes tied to the BEAM by default, with optional crash-surviving custody and remote execution from one Mix application."
type: projects
eyebrow: "PROJECT GUIDE · PROCESS MANAGEMENT"
head_date: 2026-12-31
weight: 1
project_label: "PROCESS MANAGEMENT"
home_summary: "Run native processes under Elixir/OTP, keep them through VM restarts when needed, and extend execution to other hosts."
schema_type: "TechArticle"
show_toc: true
---

[Sub](https://github.com/nshkrdotcom/sub) starts with the ordinary case: an Elixir application needs to run an external program. When that BEAM goes away, the programs it started should go away with it. There should be no need for a second service to look for orphaned workers afterward.

Native processes lie outside the Erlang supervision tree. Sub runs them through native Rust guardians (`subd` for VM-bound work and `subd_ind` for crash-surviving work) over an Erlang port. The guardian owns the native process tree and its input and output, and can stop the workload even after the Elixir VM exits. Linux and Windows are the target platforms.

## Four modes in one Mix application {#two-lifetimes}

Some programs need to outlive the application that started them. Consider a model server that takes several minutes to load its weights. Restarting the Elixir application need not mean loading the model again.

Sub now puts all four execution modes in one public Mix application ([`apps/sub`](https://github.com/nshkrdotcom/sub/tree/main/apps/sub)), built on four internal core packages (`sub_core`, `sub_host`, `sub_agent`, and `sub_ind_core`) and eight private Rust crates. `Sub` runs local VM-bound processes (`subd`), and `SubInd.Local` keeps local processes alive across restarts (`subd_ind`). `SubRemote` and `SubIndRemote` provide the same two lifetimes on another machine over OTP `:ssl` through `SubAgent`.

With `SubInd`, the application saves a launch record before asking the guardian to start the program. If the acknowledgment disappears, a new controller can look up that launch and reclaim the surviving workload instead of starting a second copy. The [December article](/blog/did-the-process-die/) follows the missing reply.

For a program reading input from a pipe, the first question on reconnect is how many bytes it already accepted. Starting over at byte zero might send a command twice. The [recovery paper](/composition/recovery/#the-missing-launch-reply) considers what to do when the guardian has retained only part of the output.

## From one host to another {#a-guardian-can-report-what-it-owns}

A process need not run on the same machine as its Elixir controller. Controllers that only talk to remote agents can skip local Rust compilation and native binary bundling with `config :sub, native: :none`. Custody, interaction (managed, custody-only, or hybrid), and transport stay separate, so an application can keep Sub supervision over a worker without pushing its data traffic through a proxy it doesn't need.

There is an important limit here. A guardian can account for processes on its own host. If one of those programs submits work to an external service, the service has to provide a way to inspect or cancel its own job. Killing a local CLI does not necessarily stop the computation it requested. [What does Stop mean?](/blog/what-does-stop-mean/) examines this distinction.

## Sub beneath other libraries {#its-place-beneath-a-runtime}

Sub talks to its guardian over an Erlang port with no NIF dependency. An application can use local or crash-surviving custody on its own without adopting the rest of the NSHKR stack. Beneath [Snakepit and SnakeBridge](/projects/snake/), Sub supplies optional process custody while Snakepit and the host application decide what to dispatch and how to handle replies.

## Source and development status {#read-the-code-with-the-evidence}

The [Sub repository](https://github.com/nshkrdotcom/sub) holds the consolidated `apps/sub` application, internal cores, and Rust guardians. The `0.2.0` foundation revision on `main` is active development source and has not been qualified or published for release yet. Takeover, saturation, loss and uncertainty joins, and full Linux and signed Windows host qualification remain open.

For the wider architecture, see [The Grand Composition](/composition/#where-the-pieces-would-meet) and [What is NSHKR now?](/blog/what-is-nshkr/#a-smaller-experiment).
