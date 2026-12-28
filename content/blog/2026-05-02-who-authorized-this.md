---
title: "Who authorized this?"
title_accent: "authorized"
date: 2026-05-02
slug: who-authorized-this
summary: "Permission to read an incident log gets awkward when the next step is to publish it."
eyebrow: Design notebook
field_note: true
path_key: machine
reconstructed: "2026-12-27"
---

An operator asks an agent to investigate a failure. Say the agent finds a useful stack trace and proposes opening an issue upstream. A customer's email address is halfway down the trace.

At what point did the operator agree to publish it?

I've been going through the places an answer could hide. The agent has a session. The GitHub connector has an account. The account can open issues. All of that can be true on a day when the operator wants the trace kept in the room.

For this example I'd let [Mezzanine](https://github.com/nshkrdotcom/mezzanine) prepare the operation. Get the destination and the proposed text in front of the operator. [Citadel](https://github.com/nshkrdotcom/citadel) can then record a decision about that particular write. Jido Integration has the narrower job of letting the connector use the account long enough to make the call.

Try changing the destination after approval. Same text, same agent, same GitHub account. The switch from a private repository to a public one ought to send the request straight back.

## Filing

Today's directory of plans is called `nshkr`. I also have `nshkr_next`, `nshkr_after_next` and, as of this writing, `nshkr_after_after`.

I'm going to need a better way of telling which decision is current.
