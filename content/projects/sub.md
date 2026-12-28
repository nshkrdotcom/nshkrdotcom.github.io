---
title: "Sub: who owns the process?"
title_accent: "the process"
short_title: "Sub & SubInd"
seo_title: "Sub and SubInd: native process custody for Elixir/OTP"
description: "How Sub and SubInd separate native process lifetimes, controller recovery, and cleanup evidence for Elixir/OTP applications."
type: projects
eyebrow: "PROJECT GUIDE · PROCESS CUSTODY"
head_meta: "December 27, 2026"
weight: 1
project_label: "PROCESS OWNERSHIP"
home_summary: "Give native processes an explicit lifetime, keep recovery tied to the original workload, and separate local cleanup from remote jobs and final charges."
schema_type: "TechArticle"
show_toc: true
---

A controller exits while its child still has a file open. For an interactive command, the right response may be to stop the child. For a service meant to survive a deployment, the next controller should find the original process and recover its output.

[Sub](https://github.com/nshkrdotcom/sub) makes that lifetime a deliberate choice. The project connects Elixir/OTP to native process guardians written in Rust. Its documented scope includes binary input and output, terminals, backpressure, and control of the acquired process tree on Linux and Windows. The December site record marks the work experimental; a capability listed for the project still needs evidence for the selected platform and mode.

## Two lifetimes

[Sub's application](https://github.com/nshkrdotcom/sub/tree/main/apps/sub) ties an owned workload to the controlling Elixir VM. If the VM disappears, the guardian is responsible for stopping that workload. This fits a command whose usefulness ends with its caller's installation.

[SubInd](https://github.com/nshkrdotcom/sub/tree/main/apps/sub_ind) gives the guardian an independent lifetime. A replacement controller uses a saved launch record to locate the original workload. Recovery has to re-establish control of that acquisition; launching a new child with the same arguments would create a different process and potentially repeat its effects.

[Did the process actually die?](/blog/did-the-process-die/) describes both paths and the uncomfortable interval between launch and acknowledgment. If the first controller disappears in that interval, the second should look for the original guardian before deciding what to do next.

## A guardian can report what it owns

Native custody gives the application a place to ask about physical work outside the BEAM. It doesn't make every descendant, external service, or business result interchangeable.

A CLI may send a job to a provider before it exits. Stopping that local client says nothing by itself about the provider's job or its invoice. A command may return an error after partly changing a file. A workflow must interpret the domain result and choose whether another attempt is permissible.

The [November stopping investigation](/blog/what-does-stop-mean/) makes this distinction concrete. A UI can stop accepting output before the far end has stopped writing. A late exit from one subscription can also arrive after another subscription begins. Correlation and evidence have to survive both boundaries.

For a consumer, the useful questions are precise:

- Which acquisition and generation does this observation describe?
- Was the workload dedicated, borrowed, or shared?
- Does the evidence cover a connection, a root process, or the required process-tree scope?
- Can the replacement controller recover the original resource, or must the outcome remain unresolved?

These questions belong in the integration's acceptance test. A generic “stopped” flag would conceal the answers.

## Its place beneath a runtime

[SnakePit](/projects/snake/) owns a different decision: whether a foreign-language call may run and what its outcome means. On a route using Sub, the guardian supplies physical observations to that runtime. The runtime still decides whether a worker can accept another call, whether a guest handle remains valid, and how to report an uncertain result.

[The Grand Composition](/composition/#where-the-pieces-would-meet) proposes sharing attempt rules across these owners while leaving physical control where it belongs. It explicitly avoids making Sub depend on the whole agent or governance stack. A native process library should remain useful to an application that has neither.

## Read the code with the evidence

Start with the [Sub repository and its guides](https://github.com/nshkrdotcom/sub), then the [December process-custody essay](/blog/did-the-process-die/). The essay distinguishes observed local closure from the open questions about a whole process tree, a remote job, and billing. [What is NSHKR now?](/blog/what-is-nshkr/#a-smaller-experiment) places Sub in a proposed single-write recovery experiment.

This guide describes the December 2026 design and source record. Follow the repository's current platform and installation guidance when selecting a release; the composition's broader recovery guarantees remain separate obligations to test.
