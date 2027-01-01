---
seo_title: "Vasweft: a hidden Erlang node and shared framing in Blood"
description: "A December 31 field note on Vasweft, an early pre-alpha Blood 0.0.29 experiment that shares bounded framing and simulated networking across a native peer and a hidden Erlang distribution endpoint."
title: "A hidden node in Blood"
title_accent: "in Blood"
date: 2026-12-31
slug: vasweft-in-blood
summary: "Stock OTP 29 sent an Elixir map to a compiled Blood binary and got it back, with no BEAM on the other side of the socket."
eyebrow: Engineering
field_note: true
path_key: machine
---

On December 31 I started a compiled [Blood](https://blood-lang.org) binary on loopback, pointed a stock Elixir 1.20.5 shell on OTP 29 at it, and sent a map:

```elixir
node = :"shunt_echo@127.0.0.1"
:net_kernel.hidden_connect_node(node)
send({:echo, node}, {:shunt, :echo, self(), %{hello: [1, 2, 3]}})
```

Back came `{:shunt, :echo_reply, %{hello: [1, 2, 3]}}`. On the same connection, sending `:describe` to `{:vasweft_info, node}` returned `{:vasweft, :native, 1}` with no PID inside the message. The Blood handler pulled the authenticated `REG_SEND` sender straight off the control envelope, something an ordinary OTP mailbox hides from Elixir code.

There's no BEAM behind `build/echo`. It's an early pre-alpha experiment called [Vasweft](https://github.com/nshkrdotcom/vasweft), written in Blood 0.0.29, speaking EPMD and protocol-v6 TCP handshakes.

## What stayed in the core

Earlier in the week I drew three layers on paper: an Erlang bridge, a general networking library underneath it, and a composable runtime kit beneath that. Writing the code knocked out most of the middle layer.

Blood's standard library already ships `std.sys.Net` with both live sockets and `std.sim.SimHost`. Putting my own transport wrapper in front of it would have duplicated what was already there. What the native peer and the Erlang adapter actually shared came down to checked byte cursors and length-prefixed framing.

So `packages/vasweft` knows nothing about Erlang. `apps/peer` runs a tiny framed request-reply protocol directly on top of it. `packages/shunt` sits beside `apps/peer` as the Erlang distribution adapter. It handles EPMD registration (`ALIVE2`) and lookup (`PORT2`), cookie challenges, structural ETF scanning, and a compile-time `RegisteredHandler` wired by `apps/echo`.

Because both paths use `std.sys.Net`, `blood test` runs the same framing and protocol code under `SimHost`. The simulator covers split and coalesced frames, a network partition followed by healing and a fresh connection, and strict replay of a jitter tape, with no separate simulated networking stack to maintain.

## Three things that broke along the way

Moving the outbound receive loop into a shared helper failed the Blood 0.0.29 type checker. In Blood, `while true` has unit type even when its body returns a value, so I rewrote the loop with `loop`. Giving `apps/peer` bounded batches tripped capability checking until the app manifest declared `.Scheduler`.

When I added `recv_frame_exact` and `recv_frame_range`, the reader could reject an impossible handshake header before allocating or reading the body. Every Blood test passed, and an independent Python socket test broke because it waited for a clean TCP `FIN`. Closing a socket with unread bytes sitting in the buffer can produce `RST` instead. I kept the early close and fixed the test.

A 1 MiB frame limit and a 64-level depth cap still let a wide, shallow term trigger tens of thousands of container visits. I threaded a 65,536-dispatch budget through the structural ETF scanner so one malformed message fails its own session instead of stalling the worker.

## What passed, and where it stops

At year-end, [Vasweft](https://github.com/nshkrdotcom/vasweft) passes 37 Blood unit and `SimHost` tests with zero lint findings, two standalone Blood wire fixtures (`native-fixture` with 20 cases and `shunt-fixture` with 21 cases) that don't depend on Vasweft or Shunt, 88 independent Python socket and `hashlib` wire tests, and live bidirectional runs against stock OTP 29. The live suite connects two OTP peers at once, runs sequential outbound requests from `build/probe` with a fresh synthetic PID per exchange, and kills its private EPMD daemon mid-session so both roles cancel and exit.

Everything runs on IPv4 loopback without TLS. MD5 is there only because Erlang distribution asks for it. The echo binary runs four fixed session workers with inline synchronous handlers; there are no Erlang processes, mailboxes, links, monitors, remote spawns, or code loading. Blood 0.0.29 has no compatibility promise before 1.0, its ownership checker still has known gaps, and its crypto and TLS code hasn't been audited. Don't put this anywhere near a real cluster.
