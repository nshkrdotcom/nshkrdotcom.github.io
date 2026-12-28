---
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

For a service I want to keep through a deployment I can use [SubInd](https://github.com/nshkrdotcom/sub/tree/main/apps/sub_ind). The guardian stays with the service. The next controller can use the saved launch record to find it again.

The most useful word in those two paragraphs is *owns*. It sets a limit on what I can claim.

## The bill

A CLI client sends a job to a provider. I cancel the turn and observe the dedicated connection close. Say I can even account for the local client all the way through its exit.

Somewhere else there's a machine I can't see. I'd need a job identifier from the provider and a way to ask what became of that exact attempt. If the connection went away before I got the identifier, I have a particularly poor excuse for submitting it again.

Then there's the invoice. A final usage figure could arrive late. The last token I saw on my screen tells me when I stopped receiving tokens.

I've left separate items open for the whole local process tree, the remote job and the point at which the meter stopped. The evidence I have for closing one connection buys me exactly one check mark.
