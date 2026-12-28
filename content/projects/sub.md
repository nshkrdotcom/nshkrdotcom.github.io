---
title: "Sub and SubInd: native process management"
title_accent: "native process management"
short_title: "Sub & SubInd"
seo_title: "Sub and SubInd: native process management for Elixir/OTP"
description: "Sub ties native processes to an Elixir VM. SubInd lets a replacement controller reconnect to the original workload."
type: projects
eyebrow: "PROJECT GUIDE · PROCESS CUSTODY"
head_meta: "December 27, 2026"
weight: 1
project_label: "PROCESS OWNERSHIP"
home_summary: "Manage native processes from Elixir and recover control of independent workloads after controller failure."
schema_type: "TechArticle"
show_toc: true
---

[Sub](https://github.com/nshkrdotcom/sub) connects Elixir/OTP to native process guardians written in Rust. The documented scope includes binary input and output, terminals, backpressure, and control of an acquired process tree on Linux and Windows. The December 2026 register marks the project experimental; platform and execution-mode support must be checked against the selected release.

## Two lifetimes

[Sub's application](https://github.com/nshkrdotcom/sub/tree/main/apps/sub) ties a workload to the controlling Elixir VM. If the VM exits, the guardian is responsible for stopping the workload.

[SubInd](https://github.com/nshkrdotcom/sub/tree/main/apps/sub_ind) gives the guardian an independent lifetime. A replacement controller uses the saved launch record to locate and recover control of the original workload. Starting a new process with the same arguments is a different acquisition and may repeat external effects.

[Did the process actually die?](/blog/did-the-process-die/) examines both modes and recovery after failure between launch and acknowledgment.

## Process termination and remote work {#a-guardian-can-report-what-it-owns}

A guardian reports observations of the native workload it controls. Terminating a local CLI process does not establish termination of a remote job or final billing. Similarly, a failed command may already have modified a file.

The [November stopping investigation](/blog/what-does-stop-mean/) describes output delivery that stops before the underlying work ends, and late exit reports arriving after a new subscription begins.

An integration test should check:

- The acquisition identifier and generation associated with each observation.
- Whether the workload is dedicated, borrowed, or shared.
- Whether cleanup covers a connection, root process, or the required process tree.
- Whether a replacement controller recovers the original resource or reports an unknown outcome.

## Runtime integration {#its-place-beneath-a-runtime}

[SnakePit](/projects/snake/) manages foreign-language call admission and worker reuse. On routes using Sub, the guardian reports physical process observations to SnakePit. SnakePit decides whether the worker can accept a new call and whether foreign-object handles remain valid.

[The Grand Composition](/composition/#where-the-pieces-would-meet) proposes common attempt rules without making Sub depend on the agent or authorization stack.

## Documentation {#read-the-code-with-the-evidence}

Read the [Sub repository and its guides](https://github.com/nshkrdotcom/sub) for platform support and installation instructions. The [December process management essay](/blog/did-the-process-die/) describes the remaining questions about process-tree termination, remote jobs, and billing. [What is NSHKR now?](/blog/what-is-nshkr/#a-smaller-experiment) describes a proposed single-write recovery test.
