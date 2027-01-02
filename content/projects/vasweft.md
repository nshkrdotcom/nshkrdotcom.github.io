---
title: "Vasweft: building distributed runtimes in Blood"
title_accent: "distributed runtimes"
short_title: "Vasweft"
seo_title: "Vasweft: composing distributed runtimes in Blood"
description: "A database and an Erlang process have different ideas about what should survive a crash. How much of the runtime could they share?"
type: projects
eyebrow: "PROJECT GUIDE · DISTRIBUTED SYSTEMS"
head_date: 2027-01-01
weight: 4
project_label: "BLOOD · DISTRIBUTED RUNTIMES"
home_summary: "Choose how a distributed program runs, communicates and recovers. An experiment in Blood with a working connection to Erlang and Elixir."
schema_type: "TechArticle"
show_toc: true
---

I'd like to build a substantial part of the BEAM, the virtual machine behind Erlang and Elixir, in [Blood](https://blood-lang.org). I'd also like somebody writing a database in Blood, with no particular interest in Erlang, to get a good deal of that work for free.

In Erlang, a message addressed to a dead process has no business turning up in the mailbox of its replacement. In a replicated database, you went to considerable expense to make sure a write committed under the old leader *does* turn up on the new one.

Both systems have to tell an old machine from a new one at the same address. Neither can tell from a broken connection alone whether the old one is dead.

[Vasweft](https://github.com/nshkrdotcom/vasweft) is an experimental set of Blood libraries for building distributed runtimes. The interesting design work is figuring out where to cut. Cut too high and everybody gets my idea of how a distributed application ought to work. Cut too low and I've given you sockets.

## Who decides what happens next? {#runtime-designs}

In Rust I can take a channel from Tokio and leave its networking code on the shelf. In Elixir I can ask to be told when a process I didn't write dies. I want that much freedom to choose the parts and that much precision about how they behave together.

I'm judging the design against three programs I'd like to be able to build. Try taking a machine away from each of them.

{{< exhibit "vasweft-designs" >}}

Here's one place I've drawn the line. Vasweft's [native client](https://github.com/nshkrdotcom/vasweft/blob/bf4a3da/packages/vasweft-rpc/client.blood) knows when a request ran out of time in its own queue before it could send anything. If it loses the reply after a possible send, the caller can get [`Uncertain`](https://github.com/nshkrdotcom/vasweft/blob/bf4a3da/packages/vasweft-service/service.blood#L47-L60). The client knows about the socket. Only the application knows how to look up a payment.

I'd like a replication algorithm to be able to take a record of a disk write finishing or a peer replying, feed it into an ordinary function and decide what to do next. Then you could play a troublesome afternoon's worth of decisions back through that function without bringing up a cluster.

## What you can leave out {#two-protocols-one-core}

In the [meter example](https://github.com/nshkrdotcom/vasweft/blob/bf4a3da/examples/bindings/app/main.blood) you can replace a meter and keep its calibration. A job that tries to read the old meter gets a stale address error. The program has no permission to open a socket. The [batch dispatcher](https://github.com/nshkrdotcom/vasweft/blob/bf4a3da/examples/dispatch/app/main.blood) gives a worker a budget and one fresh start when it runs out. It has no need for a name registry.

I can take either program out of the repository, leave most of Vasweft behind and build it. Pick one of the six programs below to see which libraries it uses. Each links to its Blood manifest.

{{< exhibit "vasweft-packages" >}}

Blood already supplies the scheduler, tasks, channels and network I/O. Its effect system lets a library say what it needs from its host. For instance, the code that decides whether a report about a peer is still useful can run without a network. Asking the peer for an update over TCP is a separate choice.

## Who gets the last place in the queue? {#ownership}

When you register a service today, you get an address you can copy and hand around, and a lease you own. Retiring the lease closes that registration to new work. Calls already inside keep the resource they were given until they finish.

I'd like to try the same idea with capacity. Suppose two callers ask whether a service has room for one more request. Both can get an honest yes. Only one of them is going to fit.

What I'd like back from the service is the place itself. I could use it, hand it to another task or give it back. If Blood's ownership rules can catch me losing that place at compile time, I can start deleting the code that goes looking for it at run time.

## Where Erlang fits {#talking-to-a-stock-beam}

An Elixir application can already share a worker with a native Blood program. Neither client has to learn the other's protocol.

The [federated worker](https://github.com/nshkrdotcom/vasweft/tree/bf4a3da/apps/federated-worker) has two listeners. One speaks Vasweft's native protocol over TCP. The other speaks a subset of Erlang distribution through an adapter called Shunt. They share the same rules for admitting work to a single pool of workers in the Blood process.

![Blood and Elixir clients reach the same ledger and staging workers through native RPC and Shunt.](/projects/vasweft-architecture.svg)

You can shut down either listener and keep working through the other. You can also replace a worker and leave both listeners alone. In the [live exercise with a stock Elixir node](https://github.com/nshkrdotcom/vasweft/blob/bf4a3da/tests/live_federated.exs), replacing `ledger` gives it a fresh address and an empty store. A delete sent to its old address fails. Meanwhile `staging` keeps its address and its data.

That much works today. Building a runtime with Erlang's process isolation, links, monitors and rules for ordering signals is a considerably larger undertaking. Speaking the protocol gives me a way to work alongside the real thing in the meantime.

## The cost of sharing {#under-load}

One of the more tempting economies in a distributed program is to reuse a connection. Vasweft can watch a peer's list of services and send application work down the same socket. If a client stops reading, the server can close the session to keep its reply queue bounded. On a shared connection, there goes your view of the peer too.

The [socket tests](https://github.com/nshkrdotcom/vasweft/blob/bf4a3da/packages/vasweft-rpc/pressure_tests.blood) fill a real kernel send buffer. They distinguish a writer running out of time from a server running out of space for replies. I'd like to know what happens to the *rest of the system* after a few days of this.

I'd run a busy service with small interactive requests competing with bulk transfers while workers come and go. I'd give observation its own connection in one run and share it in another. How often does a healthy service disappear from routing because somebody else is slow to read? After a week of reconnects, how many extra threads and open files has the server accumulated?

There are useful limits to push on already. The [cluster example](https://github.com/nshkrdotcom/vasweft/tree/bf4a3da/apps/cluster-example) processes files in bounded batches and can deliver events between independently paced producers and consumers. Each trip across the network is still a separate request and reply. A long-lived, two-way stream with a receiver that controls the pace is one of the designs I'd put through that workload.

## Working with Vasweft {#limits-and-scope}

This is pre-alpha work on Blood 0.0.30. Native RPC uses plaintext and takes a peer's name on trust. Shunt's cookie handshake leaves traffic unencrypted. Keep both on loopback or an isolated, trusted development network.

### Source and related reading {#source-and-related-reading}

Start with the [four standalone examples](https://github.com/nshkrdotcom/vasweft/tree/bf4a3da/examples) or the [guide to building and running the applications](https://github.com/nshkrdotcom/vasweft/blob/bf4a3da/docs/guide.md). The [measurements](https://github.com/nshkrdotcom/vasweft/blob/bf4a3da/docs/measurements.md) cover short Linux loopback runs. The sustained experiments above are planned.

I wrote about the [original idea](/blog/vasweft-in-blood/) in December and [what I'd like the compiler to take over](/blog/letting-the-compiler-carry-the-runtime/) on January 1.
