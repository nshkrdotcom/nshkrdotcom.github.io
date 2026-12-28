---
title: "The brain and the spine"
title_accent: "the spine"
date: 2026-04-11
slug: brain-and-spine
summary: "A late reply can reach the right session after the wrong process has taken charge."
eyebrow: Design notebook
field_note: true
path_key: machine
reconstructed: "2026-12-27"
---

I want to lose a reply on purpose. The useful moment to pull the plug is just after Jido has agreed to do the work and just before Citadel hears back.

In this week's drawings I've called [Citadel](https://github.com/nshkrdotcom/citadel) the brain. It remembers what the person asked for and keeps a local list of work to send. The spine, Jido Integration, takes delivery. Eventually something further down the line will have to run the command.

Here's the bit of the drawing that bothers me.

    Citadel outbox  ─── submission_key ───▶  Jido intake
                    ◀── acceptance lost ×   recorded

Citadel still has the item on its list. It has a perfectly good local identifier for the entry, so it's tempting to send that along on the next try. But the local number belongs to the history of one conversation. I'd like to be able to reconstruct that history without changing the identity of a submission Jido has already accepted.

So the two sides will agree on a separate key. Send the same submission twice and the receiver should be able to find its first decision.

## A correction to my notes

I'd been worrying about two messages racing through the same Elixir server. The server handles one message at a time. I can stop worrying about that particular race.

Try a slower reply instead. While it's in flight, another process takes over the session. The old owner still has a perfectly good answer to a request it made earlier. It also has an old copy of the conversation.

When that answer comes back, I want the owner to show it still has the right to write.

*April 11, evening.* [Citadel has its bridge](https://github.com/nshkrdotcom/citadel/commit/0343249f4e6fa096180d06c740d142f633f3eab5). On the receiving side [Jido now has a ledger for submissions](https://github.com/nshkrdotcom/jido_integration/commit/64471ce95a0811f4609b7bea4b0d6a1032139fde). These are the two ends of the experiment.
