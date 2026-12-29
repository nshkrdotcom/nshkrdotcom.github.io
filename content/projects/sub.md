---
title: "Sub: native subprocesses for Elixir"
title_accent: "native subprocesses for Elixir"
short_title: "Sub"
seo_title: "Sub: Elixir subprocess management and recovery across VM restarts"
description: "Sub manages native processes tied to the BEAM by default, with optional recovery of the original process after a controller restart."
type: projects
eyebrow: "PROJECT GUIDE · PROCESS MANAGEMENT"
head_date: 2026-12-27
weight: 1
project_label: "PROCESS MANAGEMENT"
home_summary: "Run native processes under Elixir/OTP, keep them through VM restarts when needed, and extend execution to other hosts."
schema_type: "TechArticle"
show_toc: true
---

[Sub](https://github.com/nshkrdotcom/sub) starts with the ordinary case: an Elixir application needs to run an external program. When that BEAM goes away, the programs it started should go away with it. There should be no need for a second service to look for orphaned workers afterward.

Native processes lie outside the Erlang supervision tree. Sub uses a Rust executable, `subd`, to manage them through an Erlang port. The guardian controls the native process tree and its input and output, including interactive terminal sessions. It can stop the workload even when the Elixir application is no longer running. Linux and Windows are the initial platform targets.

## Keeping a process through a restart {#two-lifetimes}

Some programs need to outlive the application that started them. Consider a model server that takes several minutes to load its weights. Restarting the Elixir application need not mean loading the model again.

[SubInd](https://github.com/nshkrdotcom/sub/tree/main/apps/sub_ind), the Independent package, gives the native process a lifetime independent of the original VM. A new controller can find the surviving workload, regain control and read retained output. The work continues in the same process rather than in a newly launched copy.

Choose [Sub Direct](https://github.com/nshkrdotcom/sub/tree/main/apps/sub) for work tied to the VM. With SubInd the application saves a launch record before asking the guardian to start the program. If the acknowledgment disappears, a new controller can look up that launch. The [December article](/blog/did-the-process-die/) follows the missing reply.

For a program reading input from a pipe, the first question on reconnect is how many bytes it already accepted. Starting over at byte zero might send a command twice. The [recovery paper](/composition/recovery/#the-missing-launch-reply) considers what to do when the guardian has retained only part of the output.

## From one host to another {#a-guardian-can-report-what-it-owns}

A process need not run on the same machine as its Elixir controller. In the related [Snakepit and SnakeBridge development work](/projects/snake/), an authenticated native agent on the execution host runs the guest. That arrangement is useful when the machine running the application is not the one with the GPU, memory or foreign libraries it needs. A controller restart or disconnected network link need not entail replacing the guest.

There is an important limit here. A guardian can account for processes on its own host. If one of those programs submits work to an external service, the service has to provide a way to inspect or cancel its own job. Killing a local CLI does not necessarily stop the computation it requested. [What does Stop mean?](/blog/what-does-stop-mean/) examines this distinction.

## Sub beneath other libraries {#its-place-beneath-a-runtime}

The base Mix project works through a port and has no NIF companion dependency. An application can add recovery or use a higher-level runtime without having to adopt the rest of the NSHKR software stack. In the remote integration, Sub remains responsible for native process management; Snakepit and the application decide which work to send and what to do with its replies.

## Source and development {#read-the-code-with-the-evidence}

The [Sub repository](https://github.com/nshkrdotcom/sub) contains the Direct and Independent packages and the Rust guardian. The current implementation is in development, beginning with the port-based Linux and Windows targets. For the wider architecture, see [The Grand Composition](/composition/#where-the-pieces-would-meet) and [What is NSHKR now?](/blog/what-is-nshkr/#a-smaller-experiment).
