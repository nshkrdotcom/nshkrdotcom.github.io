---
title: "What is NSHKR now?"
title_accent: "now"
date: 2026-12-23
slug: what-is-nshkr
summary: "In March I wanted a connector. In December I want a receipt I can check after the machine that did the work is gone."
eyebrow: Retrospective
field_note: true
path_key: machine
reconstructed: "2026-12-27"
---

I used the name NSHKR for enough different things this year that I ought to say which one you get when you clone [the repository](https://github.com/nshkrdotcom/nshkr).

You get an Elixir workspace. Look under `apps/nshkr_runtime` for the application that puts the pieces together. It chooses the stores, brings up the workflows and connects them to the accounts and processes that can do the work. The production configuration rules out the in-memory stand-ins I found in July.

The name on my drawings has had a much more adventurous year.

## Where the boxes went

In March I was working out how Jido could use an account. By April I had a brain and a spine. I'd given Citadel enough responsibility to remember a conversation and submit work on its behalf. Today I'd send you to Mezzanine to follow the workflow and to Citadel to find out who authorized a particular operation.

That last word took a while to earn its place. “Investigate this incident” might mean reading a log. Half an hour later an agent could be about to paste part of the log into a public issue. The person who asked for help ought to get a say in that second decision.

[Five drawings](/nshkr/) show how the responsibilities moved around.

## A receipt for one action

The proposal on my desk this week is called Warrant. Imagine giving an agent permission to post one comment in a particular repository. It hires another agent to write the comment. The second agent should be able to show where its permission came from, and it shouldn't pick up permission to close the issue along the way.

I'd like to take the record of that delegation to another machine and check it there. Then I'd like to match it to the process that made the request and to whatever GitHub told us.

There's a nasty gap in the middle. GitHub can save the comment while the reply gets lost. Even a beautiful signed account of sending the request leaves me looking at the issue to find out what happened.

<details><summary>December 27 · After the prior-art review</summary>
<p>The next day's reading took some wind out of the proposal. Macaroons and Biscuit already cover ways to narrow delegated rights. Tenuo comes particularly close to the language of warrants and receipts. The experiment I still want to run is to follow one operation through all these systems, interrupt it and see exactly which claims an independent reader can check. Warrant is a proposal. Cloning NSHKR won't give you that experiment.</p>
</details>
