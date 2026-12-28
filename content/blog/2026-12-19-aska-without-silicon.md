---
title: "How far can I take ASKA without making a chip?"
title_accent: "without making a chip"
date: 2026-12-19
slug: aska-without-silicon
summary: "A second look at the secure computer I drew in 2024, this time with equipment I can put on a desk."
eyebrow: Design notebook
field_note: true
reconstructed: "2026-12-27"
---

I went back through [the ASKA material](/aska/) with a shopping question. How far down the list of experiments do I get before I have to order any hardware?

Quite a distance, if I'm careful about the claims I make for the results.

Take a program that's allowed to pass a result to one other program. I'd like to watch what happens when it tries a different destination. I can write an interpreter for the proposed instructions and keep a trace of each decision. I can give two virtual machines different jobs and see which messages get through. I can even change the rules between runs without having to find a soldering iron.

All of those experiments have a generous accomplice. The host running the simulation gets to see everything.

## A page in the lab book

I'd give the interpreter a very short program. Read a block from one input, count the nonzero bytes and send the count to an output. Put a second output next to it with a different owner. Run the program twice, changing only the destination.

For each run I'd keep the initial permissions, the instruction trace and a copy of both outputs. I want to be able to stop on the instruction where the two runs diverge. That makes it possible to disagree with a particular rule in the design. Somebody else could take the same initial state, implement the rule independently and tell me where we first got different answers.

There's an interesting third run. Start the count with permission to send, then withdraw permission while the program is still reading. Some designs would let the job finish under the original grant. Others would check again on the way out. I can implement both and look at what each one asks of the rest of the machine. For instance, if a write is already waiting in a queue, where does the decision take effect?

It's much easier to spot an ambiguity like that in a trace of twelve instructions than in a chapter about revocation.

## Two boards

The next drawing puts the jobs on separate boards and gives a third piece of hardware the job of watching traffic between them. An FPGA might do for the guard. Now I have a physical link I can inspect and a fairly precise question about which traffic can get around it.

I'd repeat the queue experiment on the boards with the receiver deliberately slow. A trace from the sender can tell me when it handed a word to the interface. An observation on the wire can tell me when the word left. If the two experiments disagree, I'd go back to the model and see whether I gave the interface a queue at all.

I'd publish the inputs with the observations. The part I'd most like somebody else to try is the interval between withdrawing the grant and seeing the last word arrive.

That still leaves the processor itself. A simulator can tell me that I forgot to specify an instruction. It can't tell me how much power a chip will draw executing it.

I've put the interpreter ahead of the hardware on the list. It's easier to revise a rule in software while I'm still working out the design.
