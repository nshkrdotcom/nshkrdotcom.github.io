---
title: "Vasweft: Blood framing and Erlang interop"
title_accent: "Blood framing and Erlang interop"
short_title: "Vasweft"
seo_title: "Vasweft: native Blood distributed framing and Erlang distribution interoperability"
description: "An early pre-alpha Blood experiment that lets a compiled binary talk to stock Erlang and Elixir without running a BEAM."
type: projects
eyebrow: "PROJECT GUIDE · PRE-ALPHA · BLOOD"
head_date: 2026-12-31
weight: 4
project_label: "PRE-ALPHA · BLOOD + BEAM"
home_summary: "A Blood binary that can answer a stock Elixir node, share framing with a native peer, and stay on loopback."
schema_type: "TechArticle"
show_toc: true
---

[Vasweft](https://github.com/nshkrdotcom/vasweft) is an early pre-alpha experiment written in [Blood](https://blood-lang.org) 0.0.29. A compiled Blood binary can register as a hidden Erlang node and answer a stock OTP peer. The same framing code also serves a native Blood peer that never speaks Erlang at all.

Blood is pre-1.0, with no backward compatibility promise, known gaps in its ownership checker, and unaudited crypto and TLS. Vasweft is loopback-only and unfit for production. The binary speaks enough of Erlang distribution to answer a peer. It does not interpret BEAM code, and it does not provide Erlang processes or supervision.

## Trying the hidden node {#talking-to-a-stock-beam}

The `echo` binary registers with a local EPMD as an unpublished node. From an `iex` session with a disposable loopback cookie:

```elixir
node = :"shunt_echo@127.0.0.1"
:net_kernel.hidden_connect_node(node)
send({:echo, node}, {:shunt, :echo, self(), %{hello: [1, 2, 3]}})
```

The Blood binary checks the handshake and the term, then replies `{:shunt, :echo_reply, %{hello: [1, 2, 3]}}` to the caller. On the same connection, `:vasweft_info` accepts the bare atom `:describe` and replies `{:vasweft, :native, 1}`. That second message carries no PID. The handler uses the authenticated sender from the control envelope.

The `probe` binary works the other way. It registers its own hidden name, looks up an OTP peer, finishes the handshake, and sends a short sequence of requests on one socket. If the EPMD registration drops, the client cancels the work in flight and exits.

## What the two paths share {#two-protocols-one-core}

The native peer and the Erlang adapter both need to read a length, refuse an impossible frame, and keep going when TCP splits or joins the bytes. That work lives in the core package. The core knows nothing about EPMD or External Term Format.

Shunt sits on top of that core for the Erlang side. It registers and looks up names, runs the cookie handshake, and scans incoming terms within fixed limits. A frame can be at most 1 MiB. Nesting stops at 64 levels. One scan gets 65,536 term visits, so a wide, shallow message fails its own session instead of stalling the worker.

![Vasweft architecture: native Blood peers, stock Erlang or Elixir nodes, and the runtime demo share the Vasweft core and Blood standard library](/projects/vasweft-architecture.svg)

Both paths talk directly to Blood's `std.sys.Net`. Running `blood test` executes the same framing code under `std.sim.SimHost`, including split frames, a network partition, and replay of a recorded jitter tape.

## A local runtime demo {#runtime-demo}

`./build/runtime-demo` is a separate experiment on the same core. With no arguments it starts two named counters. The first one crashes on purpose, the supervisor starts a replacement, and the sibling keeps its own count:

```
restarted counter: 5; sibling: 11
```

The replacement does not inherit the dead worker's queued `Add(99)`. A generation number on the name lets a caller refuse a stale endpoint. The same demo can take caller-driven requests, accept one loopback connection, or keep a counter alive across clean disconnects of one host process. Restart that process and the count is gone. The demo does not recover from operating-system process loss, and it does not replay a call whose reply disappeared.

## Limits {#limits-and-scope}

Everything is IPv4 loopback only, with no TLS. MD5 appears because Erlang distribution requires it. The echo binary runs four fixed session workers and handles each request on that worker. There are no Erlang processes, mailboxes, links, monitors, remote spawns, or `GenServer.call`.

The repository keeps the Blood tests, the standalone wire fixtures, an independent Python socket suite, and a live OTP acceptance script. Those checks judge the experiment on loopback.

## Source and related reading {#source-and-related-reading}

The [Vasweft repository](https://github.com/nshkrdotcom/vasweft) holds the packages, the runtime apps, and the acceptance scripts. See [A hidden node in Blood](/blog/vasweft-in-blood/), [Protocol boundaries](/composition/protocols/), and the [ecosystem map](/ecosystem/).
