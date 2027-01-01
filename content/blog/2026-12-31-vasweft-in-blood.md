---
seo_title: "A Blood binary that can answer a stock Elixir node"
description: "A December 31 field note on Vasweft, an early pre-alpha Blood experiment that lets a compiled binary talk to stock OTP without running a BEAM."
title: "A hidden node in Blood"
title_accent: "in Blood"
date: 2026-12-31
slug: vasweft-in-blood
summary: "A stock Elixir shell can send a map to a Blood binary and get the same map back. There is no BEAM on the other side of the socket."
eyebrow: Engineering
field_note: true
path_key: machine
---

The [Vasweft](https://github.com/nshkrdotcom/vasweft) repository asks for a disposable cookie and a local EPMD. Start the compiled Blood binary, open a stock Elixir shell, and send this:

```elixir
node = :"shunt_echo@127.0.0.1"
:net_kernel.hidden_connect_node(node)
send({:echo, node}, {:shunt, :echo, self(), %{hello: [1, 2, 3]}})
```

The reply is `{:shunt, :echo_reply, %{hello: [1, 2, 3]}}`.

There's no BEAM behind that binary. Vasweft is an early pre-alpha experiment in [Blood](https://blood-lang.org) 0.0.29. The first instruction for it was to keep the interpreter out. Blood has no distribution of its own. It's a language. If a Blood program is going to sit across from Elixir, something still has to speak EPMD and the protocol-v6 handshake.

On the same connection you can send `:describe` to `{:vasweft_info, node}` and get `{:vasweft, :native, 1}` back. The message itself carries no PID. The handler takes the sender from the authenticated control envelope. An ordinary OTP mailbox would have kept that to itself.

## What Blood already had

The drawings from earlier in the week had three layers: an Erlang adapter, a general networking library, and a kit for composing runtimes. Blood's standard library already covered the middle one. `std.sys.Net` talks to live sockets, and `std.sim.SimHost` runs the same code against a simulated network. A transport wrapper of my own would have been a second copy of that. What the native peer and the Erlang adapter actually shared was smaller: checked byte cursors, and a length-prefixed frame.

So the core package knows nothing about Erlang. The native peer uses it directly. Shunt sits beside that peer and handles EPMD, cookies, and External Term Format. Because both paths use the standard library, the same framing tests can run under the simulator, including a split frame, a partition, and a replay of a jitter tape.

## A counter that can die

Later the same day the work moved on to names, crashes, and what a replacement worker is allowed to inherit.

`./build/runtime-demo` prints:

```
restarted counter: 5; sibling: 11
```

The first counter adds 2, then exits on a crash that was put there on purpose. `Add(99)` is still sitting in its mailbox. The supervisor joins the failed worker, throws the old mailbox away, and starts a fresh counter. The replacement adds 5 and stops. The sibling never left. It adds 7 and 4 and finishes at 11.

The old queued work is gone. A generation number on the name keeps a stale caller from talking to the replacement as if nothing happened. The demo recovers a crashed counter inside one process. If the operating system process dies, the count is gone.

There's a host mode too, where the counter can survive a clean disconnect and still be there for the next loopback connection. The state lives in that process. Restart the process and you start over.

## Where it stops

Everything here is IPv4 loopback, without TLS. MD5 shows up because Erlang distribution asks for it. The echo binary has four session workers and no Erlang processes, mailboxes, links, or remote spawns. Blood 0.0.29 has no compatibility promise before 1.0, and its ownership checker still has known gaps. Keep it on loopback.
