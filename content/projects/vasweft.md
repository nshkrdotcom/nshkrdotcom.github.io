---
title: "Vasweft: Blood framing and Erlang interop"
title_accent: "Blood framing and Erlang interop"
short_title: "Vasweft"
seo_title: "Vasweft: native Blood distributed framing and Erlang distribution interoperability"
description: "An early pre-alpha Blood experiment toward runtimes you compile, starting with a binary that can talk to stock Erlang and Elixir without running a BEAM."
type: projects
eyebrow: "PROJECT GUIDE · PRE-ALPHA · BLOOD"
head_date: 2026-12-31
weight: 4
project_label: "PRE-ALPHA · BLOOD + BEAM"
home_summary: "An early Blood experiment toward runtimes you compile, starting with a binary that can answer stock Elixir."
schema_type: "TechArticle"
show_toc: true
---

[Vasweft](https://github.com/nshkrdotcom/vasweft) is an early pre-alpha experiment in [Blood](https://blood-lang.org) 0.0.29. The longer hope is a set of pieces you could compile into the runtime a program actually needs. The work so far is smaller. A Blood binary can register as a hidden Erlang node and answer a stock OTP peer. A native Blood peer can use the same framing without speaking Erlang at all.

Blood is pre-1.0, with no backward compatibility promise, known gaps in its ownership checker, and unaudited crypto and TLS. Vasweft is loopback-only and unfit for production. The binary speaks enough of Erlang distribution to answer a peer. It does not interpret BEAM code, and it does not provide Erlang processes or supervision. [I'd like to compile the runtime](/blog/vasweft-in-blood/) is the note on the larger idea.

## Trying the hidden node {#talking-to-a-stock-beam}

The `echo` binary registers with a local EPMD as an unpublished node. From an `iex` session with a disposable loopback cookie:

```elixir
node = :"shunt_echo@127.0.0.1"
:net_kernel.hidden_connect_node(node)
send({:echo, node}, {:shunt, :echo, self(), %{hello: [1, 2, 3]}})
```

The Blood binary checks the handshake and the term, then replies `{:shunt, :echo_reply, %{hello: [1, 2, 3]}}` to the caller. The `probe` binary works the other way: it looks up an OTP peer, finishes the handshake, and sends a short sequence of requests on one socket.

## What the two paths share {#two-protocols-one-core}

The native peer and the Erlang adapter both need to read a length, refuse an impossible frame, and keep going when TCP splits or joins the bytes. That work lives in the core package. The core knows nothing about EPMD or External Term Format. Shunt sits on top of that core for the Erlang side.

![Vasweft architecture: native Blood peers, stock Erlang or Elixir nodes, and the runtime demo share the Vasweft core and Blood standard library](/projects/vasweft-architecture.svg)

Both paths talk directly to Blood's `std.sys.Net`. Running `blood test` executes the same framing code under `std.sim.SimHost`, including split frames, a network partition, and replay of a recorded jitter tape.

The repository also includes a small runtime demo. Two named counters run in one process. One of them can crash, a replacement can start, and a sibling can keep its own count. That demo is a way to try names and generations. It does not recover if the operating-system process dies.

## Limits {#limits-and-scope}

Everything is IPv4 loopback only, with no TLS. MD5 appears because Erlang distribution requires it. The echo binary runs four fixed session workers. There are no Erlang processes, mailboxes, links, monitors, remote spawns, or `GenServer.call`.

## Source and related reading {#source-and-related-reading}

The [Vasweft repository](https://github.com/nshkrdotcom/vasweft) holds the packages, the runtime apps, and the acceptance scripts. See [I'd like to compile the runtime](/blog/vasweft-in-blood/), [Protocol boundaries](/composition/protocols/), and the [ecosystem map](/ecosystem/).
