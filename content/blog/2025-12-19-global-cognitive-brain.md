---
title: "The global cognitive brain"
title_accent: "cognitive brain"
date: 2025-12-19
slug: global-cognitive-brain
summary: "A communications plan for machines that would have a great deal to say to each other if I let them."
eyebrow: Design notebook
field_note: true
reconstructed: "2026-12-27"
---

There's a small absurdity in asking two machines to communicate in paragraphs. The first spends a good deal of effort turning its state into English. The second spends more effort turning the English back into numbers.

I'd like to find out how much of that trip we can skip.

The December plan calls a group of cooperating programs an organism. I've even given it DNA, by which I mean the rules the members have to share in order to understand each other. I may have got a little carried away with the biology.

Consider two machines watching different stretches of the same road. Most of the time the second one can get by with very little news from the first. A change in traffic might warrant a short signal. Once in a while somebody will need to go back to the observations that produced it.

## What fits in a signal

Say the first machine counts cars entering a tunnel and the second counts cars coming out. At a steady speed the second trace ought to look rather like the first one shifted a little to the right. I can send a count every second. I can also send a prediction for the next minute and follow up only when the count strays too far from the prediction.

For an empty road that second arrangement is hard to beat. It has the unfortunate property that an empty road sounds exactly like a broken transmitter.

So even on a very quiet morning I'm going to need an occasional message that says the counter is working. It can travel at a different rate from the traffic measurements. In the larger design there's a whole channel for these slower signals. A group can announce how busy it is, for instance, and its neighbors can hold off on sending it work that can wait.

The detail I'm curious about is where the savings come from. A program that knows roughly how long a car spends in a tunnel already has a head start. I'd give the ordinary counter that information too before comparing it with a program that had to learn the delay from examples.

## The first time it rains

When traffic slows down, cars that would normally have emerged by now are still in the tunnel. The receiver starts asking for corrections. For a while the compressed version might use more bandwidth than sending the counts.

I'd keep a record of that first wet morning. At the end of the day the two programs might have worked out a useful new signal for a change in speed. I'd like to be able to play the morning back through yesterday's version of the protocol as well as today's and see when the two begin to disagree.

An update to the vocabulary has a cost of its own. One end may be offline when the other learns something. I'd give each version a number and keep the previous one available while both ends try out the new one. The registry I called DNA in the drawings would have the fairly prosaic job of telling a returning machine which versions it can still use.

There's a question of what to keep locally. The tunnel exit needs a count. It can get by without the pictures that produced it. If I let the programs invent their own shorthand from the pictures, I'd have to check what else a receiver could recover from those signals. For a first run I'd give them the counts alone.

I'd start with the machines in one group. Let them develop a shorthand and measure how many bytes it saves on an actual job. Every so often replace one of the machines with a fresh one. Count how much history the newcomer has to read before the shorthand works again.

Then try the same thing with a group run by somebody else. That's where the notes acquire a [foreign policy](/blog/treaties/).
