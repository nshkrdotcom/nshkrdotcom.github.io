---
title: "The Grand Composition"
title_accent: "Composition"
seo_title: "The Grand Composition: software composition and recovery"
description: "A plan for developing independent software libraries that work together in local applications, distributed systems, and large scientific computing installations."
type: composition
eyebrow: "RESEARCH PROPOSAL"
date: 2026-12-27
outputs: [HTML, Markdown]
schema_type: "TechArticle"
show_toc: true
og_image: "/assets/og-composition.png"
og_image_alt: "The Grand Composition — NSHKR research proposal"
---

NSHKR has accumulated libraries for native process management, Python and Rust interoperability, AI agents, inference, and distributed computing. North Shore AI has its own collection of software for training, evaluation, and model analysis. The Grand Composition is a plan to bring these projects together without sacrificing their usefulness as independent libraries.

I want to develop infrastructure that works for an ordinary Elixir application today and could eventually serve a research laboratory with hundreds of thousands of accelerators. Much of the work lies in establishing common rules for execution, cancellation, authorization, and recovery. The individual libraries can then concentrate on the problems they were built to solve.

## Design principles {#build-for-the-round-trip}

The first design constraint is that no running service should be a universal dependency. A library that transforms data should not require a process manager or database simply because another application distributes that work across machines. The application can provide those services when it needs them.

The interfaces between the libraries need to specify more than the arguments and return value of a function. Consider a program that asks an external service to perform a calculation. The service may have finished its work by the time the caller loses its connection. What the application can do next depends on whether the service can identify the original request, recover its result, and account for the resources it consumed.

If several execution systems can answer those questions in a common form, applications can change runtimes without discarding their records of earlier work. The details of process control, numerical computation, and provider protocols can remain in their respective libraries.

## Previous work {#what-the-existing-work-taught}

[Everything worked separately](/blog/everything-worked-separately/) describes a problem with the July startup configuration of NSHKR. Several paths selected in-memory implementations and test fixtures instead of the intended database adapters. The individual packages worked, but the application did not consistently use the implementations on which its persistence and recovery depended. [What is NSHKR now?](/blog/what-is-nshkr/) describes the subsequent work on startup and recovery, and the difficulties of maintaining so many interdependent packages.

Cancellation exposed another problem. In [What does Stop mean?](/blog/what-does-stop-mean/), stopping the delivery of output turns out to be a different operation from stopping its source. With a local CLI that submits work to a remote service, killing the CLI may leave the remote job running and accruing charges. [Did the process actually die?](/blog/did-the-process-die/) examines process termination and what a replacement controller can discover about work started by its predecessor.

## Common interfaces {#a-foundation-that-can-stay-small}

The common foundation would consist of data types and functions for describing requests, execution attempts, and their results. A library could adopt these types without starting a supervisor or connecting to a database. An application requiring persistence would provide storage; one running across machines would also provide transport, authentication, and a means of recovering work after a disconnection.

I would start with execution attempts in Execution Plane, before extracting a separate library. Its main function would accept the current state of an attempt and a new event, then return the updated state and any commands that the caller needs to carry out. The surrounding program would perform I/O and, where necessary, commit the transition to a database before acting on it. Keeping the transition rules separate from the I/O makes it possible to exercise failure cases without having to simulate an entire installation.

There is no reason for this library to discover providers, allocate devices, manage credentials, or represent the contents of a tensor. Those jobs require their own interfaces and implementations. A second implementation should be able to use the same tests without importing any of the surrounding infrastructure.

## Operation states {#one-operation-several-facts}

A single status field is insufficient to describe an execution attempt. A user may cancel a request after its worker has started. The user sees a cancellation, the worker later returns a result, and its process may still need to be cleaned up. The application needs to preserve all three facts.

| Question | Information to retain |
| --- | --- |
| Was the request accepted? | The exact request associated with its idempotency key. |
| Could execution have started? | Whether the request may have reached the executor. |
| What did the caller receive? | The first terminal decision, such as success, cancellation, or timeout. |
| What happened to the work? | The result reported by the executor or provider, if known. |
| Can the resource be reused? | Confirmation from its owner that the necessary cleanup has occurred. |
| What did it cost? | The reservation, usage reported so far, and final charge. |

Each attempt needs an identity that persists beyond the life of its controller. An operating-system PID or an Erlang reference cannot serve as that identity. A repeated submission with the same idempotency key and request should refer to the original work; an authorized retry of that work should have its own attempt record and use the time and budget still available.

## Failure recovery {#leave-room-for-an-unknown-result}

Suppose an application sends a request to write a file and crashes before it receives confirmation. On restart, it cannot tell from the absence of a reply whether the write occurred. The execution record must indicate that the request could have been sent. The application can then inspect the destination or recover a receipt from the executor. If neither is possible, it must retain the uncertainty rather than automatically issue the same write again.

Recording the possibility of dispatch before sending the request also introduces a failure case: the application may crash after recording it but before sending anything. Recovery has to account for both possibilities. The appropriate response depends on the operation. Repeating a pure function is usually harmless; repeating a payment or a publication may have lasting consequences.

The same problem arises when deciding whether to give a resource to another job. An acknowledgment from an old worker must not release its replacement, and closing a connection to a model server must not be confused with stopping a request on that server. The component responsible for the resource needs to retain enough information to inspect its state, perform cleanup, and schedule another check if it cannot resolve the situation immediately.

## Component integration {#where-the-pieces-would-meet}

The [systems ecosystem](/ecosystem/) describes the projects in more detail. Here is how they could work together.

### Language bindings and process custody

The development versions of [SnakeBridge](https://github.com/nshkrdotcom/snakebridge) and [Snakepit](https://github.com/nshkrdotcom/snakepit) bring Python and Rust libraries into Elixir through generated functions and persistent guest processes. [Sub](https://github.com/nshkrdotcom/sub) manages those native processes. By default a local guest follows the lifetime of its original BEAM; an independently managed guest can survive a controller restart. The work on remote clients extends the same arrangement to another host.

SnakeBridge needs to preserve the meaning and types of a foreign function call. Snakepit needs to report whether the call completed, was refused, or might have run without returning a result. Sub can report what happened to the native process. If a guest returns an error, that tells us something about the call but not necessarily whether the process is ready for another one. If the guest has been replaced, the caller must also discard handles to objects that belonged to the previous process.

The [Snakepit and SnakeBridge guide](/projects/snake/) and the [Sub guide](/projects/sub/) describe the current development work in more detail.

### Agent providers and tool calls

The agent SDKs could share execution code while retaining their provider-specific protocols. An adapter would describe what its interrupt can stop, how it receives results, and which extensions it supports. An application can then call the adapter directly or through a managed session. The session may select the provider and retain a record of the conversation, but the adapter must remain responsible for the provider-specific protocol. Starting a second agent loop would complicate both tool execution and recovery.

[ALTAR](https://github.com/nshkrdotcom/ALTAR) has a potential role in describing tools and resolving their implementations. In particular, a tool's description needs a version that can be associated with an approval. If its implementation changes between proposal and execution, the application must either use the approved version or ask for a new decision. Registering a tool or making it discoverable should not, by itself, give an agent permission to invoke it.

### Reviewed work and recovery

The NSHKR application already has several components concerned with the execution of agent-generated work. In the architecture described in [What is NSHKR now?](/blog/what-is-nshkr/), Mezzanine handles workflows, OuterBrain provides context, Citadel handles authorization, Jido Integration manages connector accounts and incoming requests, and AppKit provides the interface. The application itself owns the content that its users accept.

A reviewed file change provides a useful integration case. Approval needs to identify both the content and its destination, including the expected revision of the original file. If either changes, the application has to review the new operation. If the controller disappears during the write, the workflow needs to recover through the connector responsible for the destination. An agent cannot settle the question simply by generating another response saying that the write succeeded.

### Model requests and shared services

A local inference application may start its own model server or connect to one already running. When it shares a server with other applications, it needs a way to cancel its own requests without interrupting their work. The service owner remains responsible for starting and stopping the server, choosing which model it serves, and managing its capacity.

The proposed interface would identify the service instance and model revision that handled each request. This matters even for a server that never changes its URL: reloading a model or replacing its process can invalidate information retained by a client. The same interface could be used with local inference services and remote providers, with each adapter reporting the details its service can actually supply.

### Scientific work

North Shore AI’s data, training, evaluation, and interpretability libraries should work with the infrastructure while remaining independently installable. The [research programs](/research/) already illustrate several different kinds of computation that the system would need to support.

[Two models and a minus sign](/blog/2026-08-19-mechanistic-interpretability-workbenches-and-honest-nulls/) illustrates why an evaluation system needs records of the examples, data split, score definition, and model versions. Moving an evaluation to another machine should not change which examples it includes or how it interprets a missing result. If a failed worker repeats an example, the evaluation still needs to count that example once and account for the cost of both attempts.

## Testing the state machine {#a-small-model-to-argue-with}

The design documents include an Elixir program for testing the execution state machine. All seven ExUnit tests passed. One test ran the 5,040 possible orderings of seven events, replayed each sequence, and attempted dispatch again. The first terminal decision remained unchanged, the state retained the possibility of an earlier dispatch, and no sequence produced more than one send command. The test suite also rejected cleanup reports for the wrong resource. Changing the dispatch rule to allow a second send caused two tests to fail.

These tests exercise the state machine without running an external process. The more interesting problem is how the state machine behaves when real executors lose their connection to the application. A Snakepit guest and a dedicated CLI adapter would make good first test cases.

## The first integration {#the-first-demonstration-to-build}

I would begin with an application that installs its dependencies as packages and runs a small program that appends an identifiable entry to a file. The program would acknowledge the write, and the application would persist its execution records. Stopping the controller before and after the write would expose failures in the recovery protocol. Both the file contents and the number of actual process launches would show whether the application repeated the operation after restarting.

Once this works with one executor, I would try the same operation through another and compare their execution records. If the two adapters need different representations for an important event, that is a good reason to revisit the proposed interface before using it across the rest of the portfolio.

Independent installation is part of the experiment. The application should work without access to the development checkouts of its dependencies. [Weld](/projects/weld/) supports that kind of testing; see [What went into the Hex package?](/blog/2026-03-22-monorepo-projection-and-otp-plumbing/).

## Distributed and research systems {#from-two-sites-to-a-research-installation}

At the scale of a computing installation, the design needs to accommodate machines owned by different organizations, with different devices, data access rules, and scheduling policies. A site could offer a certain amount of capacity for a particular period. The coordinator would reserve it and submit work under the permissions agreed upon with that site. The site would retain control of its resources and record what it had accepted, even if the coordinator became unavailable.

Work may continue under a delegated allowance until that allowance expires, but a replacement site must not be able to spend the same allocation. Operations requiring an immediate authorization check would have to stop admitting new requests if they lost access to the authority. Computation that can finish locally would report its results and usage when communication resumes.

For scientific computing, I would start by distributing independent evaluations. The same evaluator could run on a laptop, a local server, or across several sites while retaining its definition of the dataset and score. Tightly coupled training workers would ordinarily stay within a suitable cluster. The training runtime would handle synchronization, while the general execution system would manage admission, placement, and recovery of the job.

Consider a distributed checkpoint. Each worker can write its own shard, but a training job needs a complete set of compatible shards before it can select a new recovery point. If a worker disappears before the checkpoint is complete, the job must retain the previous one. The training library understands the contents of that checkpoint; the infrastructure can manage its storage, publication, and retention without knowing how to interpret model weights or optimizer state.

I would use OTP for supervision, admission, and recovery without requiring every site to join a single Erlang cluster. Sites can exchange control messages through an authenticated protocol and keep their high-volume numerical data and logs close to the machines that produce them. Existing schedulers can run jobs through adapters during the early development of Chassis. Eventually I would like Chassis to take over that responsibility. The first step would be to manage one pool of machines, including resource isolation, placement, upgrades, and node recovery.

## Related work {#follow-the-evidence}

- [The lab register](/lab/)
- [Systems ecosystem and architecture](/ecosystem/)
- [What is NSHKR now?](/blog/what-is-nshkr/)
- [Did the process actually die?](/blog/did-the-process-die/)
- [The ledger that could say no to everybody](/blog/2026-10-18-core-erlang-to-lean-4-and-mutation-reality/)
- [Earlier NSHKR drawings](/nshkr/)

*Based on The Grand Composition design documents, December 27, 2026.*
