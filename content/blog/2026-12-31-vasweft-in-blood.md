---
seo_title: "I'd like to compile the runtime"
description: "A December 31 note on Vasweft, a Blood experiment toward a runtime you compile, and the loopback spike that talks to stock Elixir."
title: "I'd like to compile the runtime"
title_accent: "compile the runtime"
date: 2026-12-31
slug: vasweft-in-blood
summary: "A straight port of the BEAM would be a good exercise. I want a program to compile only the runtime it needs."
eyebrow: Design notebook
field_note: true
path_key: machine
---

A faithful rewrite of the BEAM in [Blood](https://blood-lang.org) would be a good exercise. It would drag the new code through decades of awkward cases. I'd still rather not start there.

The thing I want is a runtime I can compile. A proxy might need networking, timers and a place to run the work. A database would want persistence and replication as well. An Elixir application already has a runtime, and a large world of programs that speak its distribution protocol. If Blood is going to be useful for that kind of work, I'd like those to be choices. The BEAM could be one of them.

Blood is interesting here because a distributed program spends its life waiting on things it doesn't control. The network drops a packet. The clock jumps. A write comes back and you still don't know whether the far side kept it. Blood can make those dependencies visible in the program. Its standard library can already run the same networking code against a live socket or a simulated one.

## Two programs that don't share a VM

There's already a lot of distributed software on Erlang and Elixir. I don't need to convert that world in order to try a different runtime beside it. I need a Blood program that can sit in the conversation.

That's the first experiment in [Vasweft](https://github.com/nshkrdotcom/vasweft). A compiled Blood binary registers as a hidden node. A stock Elixir shell can send it a map:

```elixir
node = :"shunt_echo@127.0.0.1"
:net_kernel.hidden_connect_node(node)
send({:echo, node}, {:shunt, :echo, self(), %{hello: [1, 2, 3]}})
```

The same map comes back. There's no interpreter behind the binary. It speaks enough of Erlang's distribution protocol to answer. It doesn't run BEAM code, and it doesn't pretend to be a process with a mailbox.

The same experiment also asks for a Blood program that can talk to another Blood program without borrowing Erlang's terms, and for a way to run that conversation against a simulated network. Those three cases are small on purpose. If they need a grand framework, the framework can wait.

## What the spike is for

Blood already had sockets and a simulator. The shared piece turned out to be smaller than the drawings from earlier in the week: a checked cursor, a length, a frame. Erlang's handshake, cookie and term format stayed in an adapter. The native peer never learned those words.

That's a useful result for the larger idea. The common part can stay small. Framing, and a way to run the same code when the network is only a simulation, is something to build on. A new protocol shouldn't have to drag a whole VM behind it.

I'd like a program to choose identity, delivery, isolation and recovery the way it now chooses a library. I'd like two unlike runtimes to cooperate without pretending a Blood task is an Erlang process. A durable workflow, a BEAM process and a native task do different things when a message goes missing. A framework that treated them as the same object would be lying.

What exists on December 31 is a pre-alpha experiment on loopback, written against Blood 0.0.29. The [repository](https://github.com/nshkrdotcom/vasweft) is the place to try the binary and read where it stops.
