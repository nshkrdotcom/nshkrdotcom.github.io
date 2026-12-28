---
title: "A distributed system on one laptop"
title_accent: "one laptop"
date: 2026-05-24
slug: on-one-laptop
summary: "The first cluster fits on a desk. I can pull one node out of it without taking the test runner down."
eyebrow: Design notebook
field_note: true
path_key: machine
reconstructed: "2026-12-27"
---

One Erlang trick I particularly like is `:peer`. A test can start a second virtual machine, give it a name and talk to it. When things get interesting it can kill the second machine and carry on taking notes.

The little harness behind [StackLab](https://github.com/nshkrdotcom/stack_lab) already starts a local node and a peer. I'd like to make a miniature of the whole NSHKR system that way.

Take a workflow waiting for approval. Put its owner on one node and the executor on another. Let the two find each other, then disconnect them just as the owner hands over the work. From the first node's point of view the second has gone away. On the same laptop, a few inches down the terminal, I ought to be able to watch the executor carry on.

That's a convenient arrangement for catching a very expensive mistake. Start a replacement too soon and I might get to watch two copies do the job.

There’s a practical wrinkle in setting up the second VM. It has to find the same compiled modules as the first. The Citadel harness already copies the code paths across before it makes a remote call. I’d like to pull that machinery out where the next experiment can use it. Then I can keep the old round-trip example running against the new setup. If that example goes red, I’ll look at my cluster builder before I start taking the application apart.

The larger plan calls for separate releases that can run on different hosts. For now I'll use short names and the standard Erlang tools. `Node.monitor/2` can tell the test when the connection goes down. I'll need a separate witness over on the executor to tell me how far it got.
