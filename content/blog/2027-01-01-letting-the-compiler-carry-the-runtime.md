---
seo_title: "Letting the compiler carry the runtime"
description: "Why half the code in a distributed runtime exists only to police the host language, and where Vasweft goes next across protocol subtraction and multi-day fault testing."
title: "Letting the compiler carry the runtime"
title_accent: "carry the runtime"
date: 2027-01-01
slug: letting-the-compiler-carry-the-runtime
summary: "Half the code in most distributed runtimes has nothing to do with network physics. It exists to police the host language. Here is where Vasweft goes next to cut that machinery out."
eyebrow: Design notebook
field_note: true
path_key: machine
---

Open a mature distributed system in Go, Rust, or C++ and start crossing out the lines that have nothing to do with network physics.

Networks drop packets, clocks drift, and a timed-out write cannot tell you whether the machine on the other end committed your bytes before the connection died. Those problems belong to the wire. No compiler will ever legislate them away.

A surprising share of the code wrapped around those problems exists for a duller reason. The host language could not stop a caller from sending work to a saturated peer without first checking capacity, or forgetting to retire an endpoint registration, or holding a mutex across a blocking socket write, or blindly replaying a request whose bytes already left the box. Because the compiler could not rule those mistakes out up front, the runtime has to carry handle registries, background reapers, defensive lock wrappers, and parallel mock transports to police them at run time.

[Vasweft](https://github.com/nshkrdotcom/vasweft) started [yesterday](/blog/vasweft-in-blood/) with a small question in [Blood](https://blood-lang.org): how small can the shared framing core stay when a compiled native binary sits in a conversation with a stock Elixir node without running a BEAM? Pushing that experiment past loopback into generation-fenced services, hop-by-hop relative deadlines, kernel-pressured slow-reader shedding, bounded topology journals, and live OTP worker federation made a larger architectural target clear.

## Below the programming model

Most distributed frameworks ask you to adopt an entire religion on day one. Pick Erlang and every problem is an actor with a mailbox. Pick an RPC stack in the Finagle or Tower lineage and every problem is a request-response function governed by a temporal convention (`poll_ready` before `call`) that the type checker cannot enforce across concurrent callers. Pick a consensus engine and you inherit its private event loop and storage assumptions.

The layer worth building in Blood sits one step underneath those models, closer to the problem earlier protocol toolkits like Horus, Ensemble, and Kompics tried to solve: a small set of substrate primitives from which distributed programming models themselves get composed.

A high-fanout service pipeline, a deterministic Raft-style state machine with zero I/O inside its transitions, and an OTP-style supervision tree with links, monitors, and Erlang distribution ought to be three consumers of the same lower-level contracts rather than three separate worlds. If a native service needs bounded admission, frame transport, and deadline propagation without mailboxes, it should compile only those pieces. When an application wants BEAM semantics beside native Blood workers, that projection should sit cleanly on top of the same foundation rather than dictating how everything beneath it runs.

## Trading runtime machinery for type laws

Blood puts three mechanisms in the compiler and standard library that rarely live together in one systems language: linear values, explicit algebraic effects with package-level capability manifests, and a deterministic simulation host. Each of those lets you delete runtime code rather than merely reorganizing it.

Start with lifetimes and capacity. In a conventional library, registering a named service returns a handle backed by weak references or cleanup callbacks in case the owner forgets to unregister on an error path. When a registration returns a linear lease instead, forgetting to retire it is a compile error. The same principle applies to backpressure. Replacing a two-step readiness check with an owned linear capacity reservation means a caller physically cannot dispatch without holding an admitted slot, and an unused slot cannot vanish silently when a scope aborts.

Or take failure honesty. Collapsing "queue full" and "socket died after send" into a single timeout forces callers to guess whether retrying will duplicate a side effect. Threading that distinction through the types, separating rejection before admission from uncertainty after bytes hit the wire, keeps retry authority tied to actual execution evidence from a local worker all the way out to an Elixir caller receiving an atom over Shunt.

Effects change how the pieces wire together. In Vasweft today, a local supervised worker package declares scheduler capability and zero network capability in its manifest; the compiler guarantees that core logic cannot quietly open a socket. Transports sit outside and consume a `Remote` effect, while catalog disclosure is a separate effect where opting out means observation is not offered rather than lying with an empty list. Projecting the exact same typed worker across native TCP and stock Erlang distribution needs no dependency-injection container and no shadow dispatch table. Providing the effect handler is the composition root.

## The Horus trap and the narrow waist

History offers a blunt warning to anyone enchanted by composable layers. Thirty years ago, Horus and Ensemble demonstrated that slicing network protocols into dozens of tiny dynamic micro-layers carries a steep tax: per-layer framing overhead, subtle state bugs between adjacent layers, and hand-rolled fast paths that eventually punch right back through the abstractions. Composability does not automatically buy simplicity.

You can already see early versions of that friction inside Vasweft's own tree after its first sprint of growth. Roughly four thousand lines of library code now span ten packages, unary request-response plumbing forces streaming and chunked workloads to impersonate repeated single calls, and raw file descriptors sit where an owned byte-stream and substream waist belongs. Adding more demo modes on top of those seams would move in the wrong direction. The real win is deleting a third of the scaffolding so a smaller set of contracts carries unary calls, long-lived streams, and process signals alike, while keeping a clear eye on physical constraints like carrier-thread ceilings under blocking I/O.

## Two tracks from here

The roadmap from this point runs on two fronts that keep each other honest.

One is surgical subtraction and design study: putting Vasweft's current contracts next to the systems that already paid tuition on these boundaries. That means reading Horus and Ensemble for where protocol layering goes wrong, Tower and Finagle for admission reservations and cross-hop load shedding, ERTS and Cloud Haskell for separating wire transport from process monitors and signal ordering, and FoundationDB alongside TigerBeetle for static resource bounds and deterministic simulation. Every mechanism under review faces one test: if Blood's linear ownership and effects can rule out the failure mode at compile time, the runtime bookkeeping around it gets cut.

The second track is sustained empirical punishment. Short integration suites prove point-in-time mechanics; multi-day runs under hostile network weather expose slow memory slopes, descriptor creep, retry phase-locking, and control-plane starvation when bulk data shares a pipe with health watches. While working toward full concurrent deterministic simulation upstream in Blood's `SimHost`, compiled Vasweft nodes and live Elixir peers can already be driven for days at a time behind fault-injecting proxies that blackhole half-open sockets, stall TCP receive windows to zero, skew latency asymmetrically across hops, and kill isolated worker processes mid-flight against an independent correctness oracle.

Vasweft remains pre-alpha, plaintext on its native wire, and pinned to a pre-1.0 Blood 0.0.30 toolchain whose ownership checks and cryptography are still maturing. Cutting the core down to a smaller waist while subjecting the live binaries to multi-day fault schedules is how an experiment turns into machinery you can trust under load.
