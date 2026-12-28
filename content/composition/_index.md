---
title: "The Grand Composition"
title_accent: "Composition"
seo_title: "The Grand Composition: software composition and recovery"
description: "A research proposal for independently useful software, explicit execution ownership, and recoverable work, from a local function to a distributed lab."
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

Imagine a Python function that scores twelve model answers. You can read the inputs, run the function, and inspect every score. A Rust decoder helps prepare the examples. An agent proposes a change. You decide whether to accept it.

Now move that experiment to two sites. One site permits the scorer to read its examples but won't let the examples leave. The other offers spare machines for forty minutes. The agent can spend a hundred dollars investigating the regression. Publishing its proposed fix still requires your approval.

Halfway through, the controller disappears.

The replacement has to find the work already underway, keep the permissions attached to the right inputs, and account for the bill. Starting the experiment again might produce a second charge or publish a second comment. An empty response tells it very little.

**The Grand Composition is a proposal for keeping that account across independently useful pieces of software.** The example is hypothetical. The research begins with the lab's existing work on Elixir/OTP, native process ownership, language bindings, agents, and model evaluation. It asks what those components must agree on before a larger installation can safely depend on them.

## Build for the round trip

A small program should remain recognizable when it enters a larger system. Its calculation, input contract, and result should survive the move. Returning to a laptop should expose any guarantee the smaller installation cannot provide before the program starts.

That last part changes the design. Adding a database may let a workflow survive a restart. Removing the database cannot quietly leave the same promise on the label. A local caller may accept that its records disappear on exit. A caller that requires recovery must receive an explicit refusal when the selected route cannot supply it.

The proposed common foundation has a narrow job: describe a consequential operation and the rules for changing its record. The library that understands the work keeps the calculation. The component that controls a resource keeps the right to release it. Each irreversible decision has one place to commit, and every claim about a physical effect names its witness.

This preserves three useful freedoms. An application can replace its runtime while retaining an intelligible history. A runtime can replace its process owner without changing the meaning of a conversation. A research group can change its training stack while keeping tensors and optimizer state out of a general execution protocol.

## What the existing work taught

In July, [Everything worked separately](/blog/everything-worked-separately/) traced an application through storage interfaces to the implementations its startup configuration actually selected. Some paths ended in memory or fixtures. The presence of a database adapter did not establish that a release used it.

That entry is a dated source inspection. [What is NSHKR now?](/blog/what-is-nshkr/) records subsequent boot and recovery work, then examines the cost of a design spread across many small packages. The proposal keeps both parts of that history. An earlier failure remains useful evidence without becoming a permanent verdict on later code.

The November [stopping investigation](/blog/what-does-stop-mean/) found another boundary: a screen can stop receiving output while a child process still holds a file. December's [Did the process actually die?](/blog/did-the-process-die/) distinguishes a local connection, an owned workload, a provider's remote job, and its final bill. Each needs its own observation.

These are the practical reasons for the composition. More uniform wrappers alone won't answer them. The next integration must make the ownership and missing evidence visible in a running example.

## A foundation that can stay small

The design starts with **zero universal runtime dependencies**. A dataset reader, command parser, or scoring function needn't know the platform exists. Components take on more obligations only when their callers require them.

An ordinary library keeps its own input and output contract. An adapter can add a versioned request and receipt without starting a service. An owner of live work adds correlation, cancellation, bounded output, and explicit terminal behavior. An owner that promises recovery must also record admission durably and reconcile unresolved effects after restart. Cross-site work adds local enforcement, delegated limits, and a policy for lost contact.

These are capabilities of a particular route. They aren't a ladder every package must climb. A durable workflow can call an in-memory library. It can also call a provider whose result may remain unknown, provided that limitation is part of the accepted plan.

The first shared code would be a pure transition function. Give it the prior state, an event, and explicit facts. It returns the next state and descriptions of commands an owner may perform. It doesn't read a clock, start a process, discover a provider, or send the command itself.

The surrounding owner would validate those facts, win the conditional write to durable state when required, and then act. Keeping that division visible makes it possible to test the same rules inside two runtimes without introducing another always-running dispatcher between them.

## One operation, several facts

Suppose the scorer has reached a worker. Its caller times out, then receives a late result. The timeout remains part of the history. The result improves what the system knows. Neither fact establishes that the worker is ready for another tenant.

A useful receipt keeps these questions separate:

| Question | Record and responsible owner |
| --- | --- |
| Was the request accepted? | The submission owner binds an idempotency key to one exact request. |
| Could the work have started? | The attempt owner records what it knows about dispatch. |
| What did the caller hear? | The attempt owner preserves its first terminal decision, including cancellation or timeout. |
| What happened to the work? | A matching executor or provider observation establishes a result, an error, or continued uncertainty. |
| Can the resource be reused? | Its owner checks the required cleanup evidence for that resource and generation. |
| What did it cost? | The accounting record distinguishes a reservation, partial usage, and a final charge. |

An identifier helps attach these records to one another. It grants no permission by itself. A provider's tool-call ID identifies a turn's request; it cannot authorize publication. A process number identifies a particular observation; it cannot stand in for a durable job identity after that number has been reused.

The same care applies to time. Waiting for a result consumes an observer's time budget. Ending that wait does not cancel work owned by another participant. A retry gets a new attempt identity and consumes the remaining authorized budget; it doesn't reset the clock.

## Leave room for an unknown result

Consider a proposed publication. The destination saves the comment. The reply is lost before the controller records it. After restart, the local record may look exactly as it would if the request never reached the destination.

The proposed durable path records that dispatch became possible before performing external I/O. Once that mark exists, recovery cannot treat a missing reply as permission to repeat an irreversible write. It must query a cooperating destination, obtain an independent observation, or retain an unresolved result.

That choice can cost availability. A crash after the mark but before the send may leave work waiting even though nothing happened. The alternative is to risk doing the work twice. The repeat policy has to be chosen for the operation: recomputing a pure score, making a billable read, and publishing an unprotected comment have different consequences.

Cleanup proceeds under its own rules. Closing a local transport may settle a promise about that transport. It cannot settle an obligation to stop a remote job. An old worker's retirement notice cannot release a new worker that inherited the same slot. A cancelled request on a shared model server must leave its neighbors running.

Unresolved work therefore needs an owner, a next inspection time, and a disposition. Expiring a timer can send an item to review. It cannot turn missing evidence into a successful cleanup.

## Where the pieces would meet

The [ecosystem map](/ecosystem/) describes the existing body of work. The divisions below describe the proposed composition. They are candidates to test against real consumers, rather than a declaration that the entire arrangement already ships.

### Language bindings and process custody

[SnakeBridge](https://github.com/nshkrdotcom/snakebridge) supplies the language-binding side of the investigation; [SnakePit](https://github.com/nshkrdotcom/snakepit) supplies the guest-runtime side; [Sub](https://github.com/nshkrdotcom/sub) supplies native process ownership on routes that use it.

The proposed split leaves type conversion and foreign-object lifetimes with the binding, call admission and worker eligibility with the endpoint, and physical observations with the guardian. A Python exception is a domain result. It doesn't by itself show that a worker is safe to reuse. A guest replacement invalidates old object handles even when a new guest happens to issue the same number.

The decisive comparison would run one reviewed Python function and one reviewed Rust function from an independently installed client, then interrupt them at the boundary. Each supported mode needs its own evidence. The [Snake guide](/projects/snake/) explains the language boundary; the [Sub guide](/projects/sub/) follows process ownership beneath it.

### Agent providers and tool calls

A provider adapter should explain its own protocol: how a turn begins, what counts as a terminal event, which extensions it supports, and what its interrupt can actually stop. Common machinery can handle bounded delivery and attempt rules while preserving those differences.

The same provider should work for a direct caller and a managed session. Adding management should add selection policy and a parent record. It must not start a second agent loop or dispatch a tool twice.

[ALTAR](https://github.com/nshkrdotcom/ALTAR) offers an existing tool-vocabulary investigation. Its proposed role here is a reviewed description of a tool and a pinned implementation. Discovery, authorization, and invocation remain separate steps. If the catalog changes after a model proposes a call, the host must use the approved binding or resolve the request again.

### Reviewed work and recovery

The proposed application path gives the product its accepted content, Mezzanine its workflow, OuterBrain its context, Citadel its permission decision, and Jido Integration its connector account and intake. AppKit presents their records. The [December account of NSHKR](/blog/what-is-nshkr/) explains the history behind those boundaries.

A review approves particular content for a particular destination. Changing either requires a new decision. If publication becomes uncertain, the workflow pauses the dependent step while the connector checks the destination. A completed model response cannot approve its own publication.

### Model requests and shared services

A model client asks for a completion or embedding. A service owner decides whether an endpoint is ready and whether a particular caller may use it. Keeping those jobs separate allows a small client to use an existing Ollama server without acquiring the right to shut it down.

The proposed lease identifies the service generation and model revision as well as the endpoint. Reloading a different model at the same URL must invalidate assumptions made about the old one. Request cancellation, service drain, and final usage remain separate observations.

### Scientific work

North Shore AI's data, training, evaluation, and interpretability libraries should remain useful as ordinary libraries. The [research index](/research/) keeps the existing programs and their evidence limits together. A larger installation would add immutable input references, workload-specific recovery, and controlled publication of results. It should leave numerical loops and tensor movement close to their runtime.

[Two models and a minus sign](/blog/2026-08-19-mechanistic-interpretability-workbenches-and-honest-nulls/) shows why the bookkeeping matters. The comparison preserves the examples, split, sign convention, and unwelcome result. A general execution system must carry that record without turning a missing score into zero or counting a duplicate completion as another example.

## A small model to argue with

The accompanying [Elixir attempt model](/composition/attempt-model.exs) is a specification exercise. It models a scoped submission key and one admitted attempt on a dedicated resource. All witnesses are trusted fixture inputs. No process starts, no database commits, and no network request leaves the program.

Its seven tests include late acquisition after cancellation, a lost acknowledgment, a late result, a wrong cleanup witness, and conflicting terminal observations. One test enumerates all 5,040 permutations of seven selected events. It repeats each history and appends two more requests to arm the attempt.

The assertions check that the first decision stays fixed, dispatch possibility never reverses, release matches the modeled resource, and a history emits at most one send intent. Some permutations describe impossible physical histories; they still probe the reducer's response to unexpected input.

Run the file with Elixir and its standard library:

```sh
elixir attempt-model.exs
```

A passing run establishes only the assertions over those bounded histories. It doesn't establish at-most-once physical execution, durable recovery, authentication, liveness, or process-tree cleanup. Even capacity release is a predicate in this model; a real resource manager would need a separate committed transition.

A useful next test would translate the same histories through a guest adapter and a dedicated CLI adapter while retaining their original receipts. Any distinction lost in translation is evidence against the proposed common contract.

## The first demonstration to build

Start with a program that appends one identifiable record to a temporary file and sends an acknowledgment. Install the runner outside its development workspace. Give it a local durable store and an explicit, bounded permission to make the change.

Then stop the controller at each important boundary: before admission, after admission, after the dispatch mark, after the append, and before the result reaches the display. Restart it with the same submission. Count actual process starts as well as file writes. Keep the destination hidden from the runner until a separate reconciliation step.

A successful demonstration must distinguish a refusal from an uncertain dispatch, preserve the original identity through restart, and avoid an unapproved repeat. It must also expose cases that need an external witness. The same visible file contents can arise from two different launch histories; inspecting the file alone is insufficient.

Only after that trial should the shared rules earn a second consumer, a provider adapter, or a governed publication. The [Weld guide](/projects/weld/) follows the package boundary. Package-only installation matters throughout. [What went into the Hex package?](/blog/2026-03-22-monorepo-projection-and-otp-plumbing/) explains the difference between a working checkout and an artifact someone else can use.

## From two sites to a research installation

The first distributed boundary is a site with its own authority, resources, and recovery record. It can be a laptop or an existing cluster. A federation exchanges bounded offers and reservations; it needn't maintain one global process table or route every token through a central mailbox.

During a partition, a site may continue only within its delegated limits and expiry. Work requiring immediate revocation must check authorization online and stop accepting work when that check is unavailable. Offline work needs an explicit maximum revocation delay and a budget that cannot also be spent by a replacement site.

For an ML trial, use the same twelve examples, pinned model versions, score definition, and declared treatment of missing results. Disconnect one site at example seven, let it finish locally, and deliver its result twice after reconnection. The count must stay correct. If two physical attempts ran, the accounting must retain both costs.

Training adds another publication problem. Workers can write checkpoint shards independently, but one owner must verify a complete set before advancing the checkpoint pointer. Losing a shard leaves the previous checkpoint selected. A successful training step does not authorize deployment of its weights.

The ambition extends to much larger installations. No capacity result is claimed here. Existing schedulers can remain underneath the experiment; replacing one becomes useful only when a measured workload exposes a responsibility the current arrangement cannot meet.

## Follow the evidence

The next questions concern the size of the shared core, which observations providers can supply, and the cost of adding a second independent consumer. A repository earns a runtime responsibility when someone needs it to own a decision. Other useful contributions can remain a converter, a comparison, or a test that catches a bad assumption.

Continue through the existing work:

- [The lab register](/lab/) keeps the field log, research programs, maintenance tiers, and repository atlas together.
- [Systems ecosystem and architecture](/ecosystem/) maps the current components and their boundaries.
- [What is NSHKR now?](/blog/what-is-nshkr/) follows the application architecture and the smaller experiment proposed in December.
- [Did the process actually die?](/blog/did-the-process-die/) traces the limits of a stopping claim.
- [The ledger that could say no to everybody](/blog/2026-10-18-core-erlang-to-lean-4-and-mutation-reality/) uses deliberately broken implementations to ask what a proof catches.
- [Earlier NSHKR drawings](/nshkr/) preserve the designs that led here.

*Source note: this public proposal develops THE GRAND COMPOSITION design documents dated December 27, 2026. The linked essays retain their own dates and reconstruction notes. The executable companion is the design's bounded specification model. The proposed integrations and first demonstration above are work to be tested, not release claims.*
