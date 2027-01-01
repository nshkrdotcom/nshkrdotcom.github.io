---
title: "Vasweft: Blood framing and Erlang interop"
title_accent: "Blood framing and Erlang interop"
short_title: "Vasweft"
seo_title: "Vasweft: native Blood distributed framing and Erlang distribution interoperability"
description: "An early pre-alpha Blood experiment sharing bounded framing and simulated networking across a native peer and a hidden Erlang distribution endpoint."
type: projects
eyebrow: "PROJECT GUIDE · PRE-ALPHA · BLOOD"
head_date: 2026-12-31
weight: 4
project_label: "PRE-ALPHA · BLOOD + BEAM"
home_summary: "Early pre-alpha Blood experiment in bounded framing, deterministic simulation, and hidden-node Erlang interoperability."
schema_type: "TechArticle"
show_toc: true
---

[Vasweft](https://github.com/nshkrdotcom/vasweft) is an early pre-alpha experiment written in [Blood](https://blood-lang.org) 0.0.29. It puts a native framed peer and a hidden Erlang distribution endpoint on top of the same checked byte cursors and framing library, without running a BEAM.

Blood is pre-1.0 with no backward compatibility promise, known gaps in its ownership checker, and unaudited crypto and TLS. Vasweft is loopback-only, experimental, and unfit for production.

## Two protocols over one core {#two-protocols-one-core}

`packages/vasweft` handles checked byte cursors, bounded length-prefixed framing, and a small native peer protocol. It has no Erlang types and knows nothing about EPMD or External Term Format.

`packages/shunt` sits on top as the Erlang distribution adapter. It registers with EPMD, runs protocol-v6 cookie handshakes in both directions, scans ETF terms within fixed structural limits, and dispatches registered names through an application-supplied `RegisteredHandler`.

![Vasweft architecture: native Blood peers and Erlang/Elixir distribution share the Vasweft core and Blood standard library](/projects/vasweft-architecture.svg)

Both packages talk directly to Blood's `std.sys.Net` instead of wrapping it in a custom transport layer. Running `blood test` executes the real framing and protocol code under Blood's `std.sim.SimHost`, testing split and coalesced frames, network partitions and recovery, and strict replay of a jitter tape with no separate simulator networking stack.

## Talking to a stock BEAM {#talking-to-a-stock-beam}

The `echo` binary registers as an unpublished hidden node and accepts connections from stock Erlang/OTP 29. From an `iex` session with a disposable loopback cookie:

```elixir
node = :"shunt_echo@127.0.0.1"
:net_kernel.hidden_connect_node(node)
send({:echo, node}, {:shunt, :echo, self(), %{hello: [1, 2, 3]}})
```

The Blood binary checks the control envelope and ETF structure, preserves the payload bytes, and replies `{:shunt, :echo_reply, %{hello: [1, 2, 3]}}` to the caller PID. On the same connection, `:vasweft_info` accepts the bare atom `:describe` and replies `{:vasweft, :native, 1}` using the authenticated control sender, with no PID in the message.

The `probe` binary works in the other direction. It registers its hidden identity with EPMD, looks up an OTP peer through `PORT2`, finishes the handshake, and sends 1 to 32 sequential requests on one socket with a fresh synthetic PID per exchange under one total deadline. If the EPMD registration socket closes or errors, the watcher cancels and joins active workers or an in-flight outbound batch.

## Bounds and testing {#bounds-and-verification}

`recv_frame_exact` and `recv_frame_range` check frame lengths before allocating or reading the body, closing the socket immediately on an impossible handshake or reply size. The structural ETF scanner caps frames at 1 MiB, nesting depth at 64, container arity, and total work at 65,536 term dispatches per scan.

The repository tests that behavior in four places: 37 Blood unit and `SimHost` tests, two standalone Blood wire fixtures (`native-fixture` and `shunt-fixture`) that drive the compiled binaries over loopback with no dependency on Vasweft or Shunt, 88 independent Python socket and `hashlib` tests, and live bidirectional acceptance against stock Erlang/OTP 29.

## Limits {#limits-and-scope}

Everything is IPv4 loopback only with no TLS; MD5 appears only because Erlang distribution requires it. `echo` runs four fixed session workers with no application queue and executes handlers synchronously inside each worker. There are no Erlang processes, mailboxes, links, monitors, aliases, remote spawns, code loading, atom caches, or `GenServer.call`.

## Source and related reading {#source-and-related-reading}

The [Vasweft repository](https://github.com/nshkrdotcom/vasweft) holds the packages, runtime apps, Blood wire fixtures, and stock OTP acceptance script. See [A hidden node in Blood](/blog/vasweft-in-blood/), [Protocol boundaries](/composition/protocols/), and the [ecosystem map](/ecosystem/).
