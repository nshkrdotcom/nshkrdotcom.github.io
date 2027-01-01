---
title: "Sub: native subprocesses for Elixir"
title_accent: "native subprocesses for Elixir"
short_title: "Sub"
seo_title: "Sub: Elixir subprocess management and recovery across VM restarts"
description: "Sub manages native processes tied to the BEAM by default, with optional recovery of the original process after a controller restart."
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

Native processes lie outside the Erlang supervision tree. Sub uses Rust guardians, `subd` for work tied to the VM and `subd_ind` for work that can survive a restart, and talks to them through an Erlang port. The guardian owns the native process tree and its input and output. It can stop the workload even when the Elixir application is no longer running. Linux and Windows are the target platforms.

## Keeping a process through a restart {#two-lifetimes}

Some programs need to outlive the application that started them. Consider a model server that takes several minutes to load its weights. Restarting the Elixir application need not mean loading the model again.

Independent custody gives the native process a lifetime of its own. A new controller can find the surviving workload, regain control and read retained output. The work continues in the same process rather than in a newly launched copy.

The four modes now live in one Mix application, [`apps/sub`](https://github.com/nshkrdotcom/sub/tree/main/apps/sub). `Sub` keeps a local process tied to the VM. `SubInd.Local` keeps a local process through a restart. `SubRemote` and `SubIndRemote` do the same two jobs on another machine. With Independent custody the application saves a launch record before asking the guardian to start the program. If the acknowledgment disappears, a new controller can look up that launch. The [December article](/blog/did-the-process-die/) follows the missing reply.

For a program reading input from a pipe, the first question on reconnect is how many bytes it already accepted. Starting over at byte zero might send a command twice. The [recovery paper](/composition/recovery/#the-missing-launch-reply) considers what to do when the guardian has retained only part of the output.

## Who owns the conversation {#a-guardian-can-report-what-it-owns}

A process need not run on the same machine as its Elixir controller. The later December work also asked why the worker's own conversation should travel through the guardian.

A command that wants bounded pipes can still let Sub carry the bytes. A Python worker that already has its own protocol may prefer to keep that conversation. The guardian can still own the process, stop it, and account for it. Custody, the way the caller talks to the worker, and the route between machines can be chosen separately.

Controllers that only talk to a remote agent can skip the local Rust build with `config :sub, native: :none`. That arrangement is useful when the machine running the application is not the one with the GPU, memory or foreign libraries it needs.

There is an important limit here. A guardian can account for processes on its own host. If one of those programs submits work to an external service, the service has to provide a way to inspect or cancel its own job. Killing a local CLI does not necessarily stop the computation it requested. [What does Stop mean?](/blog/what-does-stop-mean/) examines this distinction.

## Sub beneath other libraries {#its-place-beneath-a-runtime}

Sub talks to its guardian over an Erlang port and has no NIF dependency. An application can use local or crash-surviving custody on its own without adopting the rest of the NSHKR stack. Beneath [Snakepit and SnakeBridge](/projects/snake/), Sub can look after a guest the application launched. Snakepit and the host application still decide what to dispatch and how to handle replies.

## Source and development status {#read-the-code-with-the-evidence}

The [Sub repository](https://github.com/nshkrdotcom/sub) holds the `apps/sub` application, the internal cores, and the Rust guardians. The `0.2.0` tree on `main` is unreleased foundation source. Takeover, saturation, loss and uncertainty, and full Linux and signed Windows qualification remain open.

For the wider architecture, see [The Grand Composition](/composition/#where-the-pieces-would-meet) and [What is NSHKR now?](/blog/what-is-nshkr/#a-smaller-experiment).
