---
title: "The Grand Composition"
title_accent: "Composition"
seo_title: "The Grand Composition: software composition and recovery"
description: "A proposal for composing independent software libraries, with common interfaces for execution, process management, authorization, and failure recovery."
type: composition
eyebrow: "RESEARCH PROPOSAL"
head_meta: "27 December 2026"
date: 2026-12-27
outputs: [HTML, Markdown]
schema_type: "TechArticle"
show_toc: true
og_image: "/assets/og-composition.png"
og_image_alt: "The Grand Composition — NSHKR research proposal"
---

The Grand Composition proposes common interfaces for software execution, process management, authorization, and failure recovery. Libraries remain independently usable without requiring a shared runtime. Applications introduce additional services as their requirements change.

The proposal builds on existing NSHKR projects in Elixir, Rust, Python interoperability, and AI infrastructure.

## Design principles {#build-for-the-round-trip}

A library should retain its input and output contract when used in a larger system. An application that moves to a smaller installation must check which guarantees that installation supports. For example, a caller that requires recovery after restart must reject a route that stores its state only in memory.

The proposed common interfaces describe operations, their state, and allowed state transitions. Each library retains its own computation. The component that controls a resource decides when it can be released. An irreversible decision has one owner, and a claim about a physical effect requires an observation from the responsible component.

Applications should be able to replace runtimes without losing operation history. Runtimes should be able to replace process managers without changing the application protocol. Training libraries should not need to put tensors or optimizer state into a general execution protocol.

## Previous work {#what-the-existing-work-taught}

[Everything worked separately](/blog/everything-worked-separately/) records how the July startup configuration selected in-memory implementations and fixtures instead of database adapters on some paths. [What is NSHKR now?](/blog/what-is-nshkr/) describes later boot and recovery work, and the cost of splitting the application into many small packages.

The November [stopping investigation](/blog/what-does-stop-mean/) distinguishes stopping output delivery from stopping the process producing it. December's [Did the process actually die?](/blog/did-the-process-die/) distinguishes local connection closure, process termination, remote job completion, and final billing. The proposed interfaces need to report those outcomes separately.

## Common interfaces {#a-foundation-that-can-stay-small}

The design starts with **zero universal runtime dependencies**. An ordinary library retains its own input and output contract. An adapter may add versioned requests and receipts without starting a service. A runtime that owns live work adds correlation identifiers, cancellation, output limits, and terminal states. If it promises recovery after restart, it must also store accepted requests and reconcile unresolved effects. Cross-site work adds local authorization, delegated limits, and rules for loss of contact.

These requirements apply to the selected execution route, not every package. A durable workflow can call an in-memory library or a provider whose result may remain unknown, if the caller accepts those limitations.

The first shared library would implement a pure state transition function. It takes the prior state, an event, and observations, and returns the next state and commands for an external owner to perform. It does not read clocks, start processes, discover providers, or perform I/O. The owner validates inputs, commits state with a conditional write when required, and executes the commands.

## Operation states {#one-operation-several-facts}

A caller may time out before receiving a valid result. Both observations belong in the record. Neither establishes that the worker can accept another request.

| Question | Record and responsible owner |
| --- | --- |
| Was the request accepted? | The submission owner binds an idempotency key to one exact request. |
| Could the work have started? | The attempt owner records what it knows about dispatch. |
| What did the caller hear? | The attempt owner preserves its first terminal decision, including cancellation or timeout. |
| What happened to the work? | A matching executor or provider observation establishes a result, an error, or continued uncertainty. |
| Can the resource be reused? | Its owner checks the required cleanup evidence for that resource and generation. |
| What did it cost? | The accounting record distinguishes a reservation, partial usage, and a final charge. |

Identifiers correlate records but do not authorize actions. A provider's tool-call ID identifies a request; a process ID may be reused and is not a persistent job identifier.

An expired wait does not cancel work owned by another component. A retry has a new attempt identifier and consumes the remaining time and spending allowances.

## Failure recovery {#leave-room-for-an-unknown-result}

If a controller crashes after a destination accepts a write but before the reply arrives, the controller may not know whether the write occurred. The proposed protocol records that dispatch became possible before issuing external I/O. Once that state has been committed, recovery must check the destination, obtain another observation, or record the result as unknown. It must not repeat an irreversible write solely because no reply arrived.

A crash between recording dispatch and sending the request may delay work that never started. Retry rules must account for the operation: a pure calculation, a billable read, and a publication without duplicate protection have different costs and effects.

Resource cleanup has separate rules. Closing a local connection does not establish remote job termination. A cleanup report from an old worker cannot release its replacement. Cancelling one request on a shared model server must not stop other requests.

An unresolved attempt needs a responsible component, a time for its next check, and a rule for escalation. A timeout alone cannot establish successful cleanup.

## Component integration {#where-the-pieces-would-meet}

The [ecosystem map](/ecosystem/) describes existing projects. The following interfaces are proposed integrations, not a description of an already released system.

### Language bindings and process custody

[SnakeBridge](https://github.com/nshkrdotcom/snakebridge) supplies language bindings, [SnakePit](https://github.com/nshkrdotcom/snakepit) supplies external runtimes, and [Sub](https://github.com/nshkrdotcom/sub) supplies native process management on routes that use it.

In the proposed integration, the binding handles type conversion and foreign-object lifetimes. The endpoint handles call admission and worker reuse. The process guardian reports process observations. A Python exception is a valid call result but does not establish that a worker is safe to reuse. Replacing a guest invalidates its old object handles, even if the replacement issues the same numeric handle.

An integration test would execute one reviewed Python function and one reviewed Rust function from an independently installed client, then interrupt each call. See the [Snake guide](/projects/snake/) and [Sub guide](/projects/sub/).

### Agent providers and tool calls

A provider adapter describes how a turn begins and ends, its supported extensions, and what its interrupt can stop. Shared code may handle delivery limits and attempt rules while preserving provider-specific behavior.

The same adapter should support direct calls and managed sessions. A managed session adds provider selection and a parent operation record; it must not start a second agent loop or dispatch a tool twice.

[ALTAR](https://github.com/nshkrdotcom/ALTAR) studies tool descriptions and interfaces. Its proposed role is to provide a reviewed tool description and a pinned implementation. Discovery, authorization, and invocation remain separate. If the catalog changes after an agent proposes a call, the host must use the approved binding or resolve the request again.

### Reviewed work and recovery

In the proposed application, the product owns accepted content, Mezzanine manages workflows, OuterBrain supplies context, Citadel makes authorization decisions, Jido Integration manages connector accounts and intake, and AppKit displays their records. See the [December account of NSHKR](/blog/what-is-nshkr/).

Approval applies to particular content and a particular destination. Changing either requires new approval. If publication becomes uncertain, the workflow pauses dependent work while the connector checks the destination. A model response cannot approve its own publication.

### Model requests and shared services

A model client requests a completion or embedding. A service owner controls endpoint readiness and access. A client using an existing Ollama server does not need permission to shut down the service.

The proposed lease identifies the endpoint, service generation, and model revision. A model reload at the same URL invalidates assumptions about the previous model. Request cancellation, service drain, and final usage require separate observations.

### Scientific work

North Shore AI's data, training, evaluation, and interpretability libraries should remain independently usable. A larger installation would add immutable input references, recovery specific to each workload, and publication controls. Numerical loops and tensor movement remain with the numerical runtime. The [research index](/research/) lists the current programs.

[Two models and a minus sign](/blog/2026-08-19-mechanistic-interpretability-workbenches-and-honest-nulls/) records the examples, data split, sign convention, and negative result of a cross-model comparison. An execution system must preserve those records without treating missing scores as zero or duplicate completions as additional examples.

## Elixir specification {#a-small-model-to-argue-with}

The [Elixir attempt model](/composition/attempt-model.exs) describes a submission key and one accepted attempt using a dedicated resource. The program uses trusted test inputs for observations; it does not start processes, commit database records, or send network requests.

The specification includes seven tests. They cover acquisition after cancellation, a lost acknowledgment, a late result, an incorrect cleanup report, and conflicting terminal observations. One test examines all 5,040 orderings of seven selected events, replays each sequence, and then attempts to arm the operation twice more.

The assertions check that the first decision does not change, the possibility of dispatch is never reversed, release requires the correct resource observation, and each sequence emits at most one send intent. Some of the orderings are physically impossible; the test checks how the state transition function handles them.

Run the file with Elixir and its standard library:

```sh
elixir attempt-model.exs
```

The tests do not establish at-most-once physical execution, durable recovery, authentication, liveness, or process-tree cleanup. The model represents permission to release capacity as a predicate; a real resource manager would need to commit a separate release transition.

A subsequent test would run the same sequences through a guest adapter and a dedicated CLI adapter, checking that each preserves the relevant observations in its receipts.

## Proposed integration test {#the-first-demonstration-to-build}

Install a runner outside its development checkout. Have it append an identifiable record to a temporary file and send an acknowledgment. Give it a local durable store and permission for that operation only.

Stop the controller before admission, after admission, after the dispatch mark, after the append, and before the result reaches the display. Restart it with the same submission. Count actual process starts and file writes. Hide the destination from the runner until a separate reconciliation step.

The test must distinguish refusal from uncertain dispatch, preserve the original identity after restart, and avoid unauthorized repeats. File contents alone cannot distinguish two different launch histories, so the test must also record process starts.

After this trial, test the shared rules with a second consumer, such as a provider adapter or a publication workflow. The [Weld guide](/projects/weld/) and [What went into the Hex package?](/blog/2026-03-22-monorepo-projection-and-otp-plumbing/) describe why the runner must install without access to sibling checkouts.

## Distributed and research systems {#from-two-sites-to-a-research-installation}

Each site would retain its own authorization, resources, and recovery records. It could be a laptop or an existing cluster. Sites exchange resource offers and reservations with explicit limits, without requiring a global process table or forwarding every token through a central service.

During a partition, a site may continue only within its delegated limits and expiry. Operations that require immediate revocation must check authorization online and refuse new work when the check is unavailable. Offline work requires a maximum revocation delay and a budget that a replacement site cannot spend at the same time.

For a proposed distributed ML test, use a Python scorer, twelve examples, pinned model versions, a score definition, and rules for missing results. Disconnect one site at example seven, let it finish locally, and deliver its result twice after reconnection. Count each example once; record the cost of both attempts if two physical attempts ran.

For training, workers may write checkpoint shards independently, but one owner verifies the complete set before advancing the checkpoint pointer. If a shard is missing, the previous checkpoint remains selected. A successful training step does not authorize deployment of its weights.

These are proposed tests, not capacity measurements. Existing schedulers may supply the underlying resources.

## Related work {#follow-the-evidence}

- [The lab register](/lab/)
- [Systems ecosystem and architecture](/ecosystem/)
- [What is NSHKR now?](/blog/what-is-nshkr/)
- [Did the process actually die?](/blog/did-the-process-die/)
- [The ledger that could say no to everybody](/blog/2026-10-18-core-erlang-to-lean-4-and-mutation-reality/)
- [Earlier NSHKR drawings](/nshkr/)

*Source: THE GRAND COMPOSITION design documents, December 27, 2026. The proposed integrations and tests are not release claims.*
