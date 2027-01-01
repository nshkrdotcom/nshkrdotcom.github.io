---
seo_title: "Subprocess custody and recovery in Elixir"
description: "How Sub and SubInd separate process ownership, controller recovery, remote jobs, and the evidence needed before retrying work."
title: "Did the process actually die?"
title_accent: "actually die"
date: 2026-12-26
slug: did-the-process-die
summary: "The answer depends on which end of the connection you watched."
eyebrow: Engineering
field_note: true
path_key: machine
reconstructed: "2026-12-27"
---

Start a long job and close the controller. I now have two programs for which the correct outcomes are exact opposites.

For a command tied to my current Elixir VM I use [Sub](https://github.com/nshkrdotcom/sub/tree/main/apps/sub). A native guardian watches the VM. If the VM goes away the guardian stops the workload it owns.

For a service I want to keep through a deployment I can use [SubInd](https://github.com/nshkrdotcom/sub/tree/main/apps/sub). The guardian stays with the service. The next controller can use the saved launch record to find it again.

The most useful word in those two paragraphs is *owns*. It sets a limit on what I can claim.

One detail of the independent version is worth the extra setup. The application saves a record of what it meant to launch. The guardian on the execution host keeps its own account of the launch. When a replacement controller turns up, it can bring the first record with it.

Think about the timing of a deployment. Start a worker, lose the controller just before it can report success, then start a fresh controller with the same assignment. The new one has a perfectly good reason to launch a worker. So did its predecessor.

I'd like the second controller to go looking for the guardian first. If it can attach, I get the original worker, including the work it did while nobody was watching. If I can't establish what happened to that worker, I'd sooner leave the assignment open than have two of them writing the same output file.

## The bill

A CLI client sends a job to a provider. I cancel the turn and observe the dedicated connection close. Say I can even account for the local client all the way through its exit.

Somewhere else there's a machine I can't see. I'd need a job identifier from the provider and a way to ask what became of that exact attempt. If the connection went away before I got the identifier, I have a particularly poor excuse for submitting it again.

Then there's the invoice. A final usage figure could arrive late. The last token I saw on my screen tells me when I stopped receiving tokens.

I've left separate items open for the whole local process tree, the remote job and the point at which the meter stopped. The evidence I have for closing one connection buys me exactly one check mark.

*Postscript (December 31, 2026): Independent custody now lives in the same Mix application as Sub, under [`apps/sub`](https://github.com/nshkrdotcom/sub/tree/main/apps/sub). The [Sub guide](/projects/sub/) describes the current layout.*
