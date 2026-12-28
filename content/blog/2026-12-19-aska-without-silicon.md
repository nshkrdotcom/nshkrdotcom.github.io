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

## Two boards

The next drawing puts the jobs on separate boards and gives a third piece of hardware the job of watching traffic between them. An FPGA might do for the guard. Now I have a physical link I can inspect and a fairly precise question about which traffic can get around it.

That still leaves the processor itself. A simulator can tell me that I forgot to specify an instruction. It can't tell me how much power a chip will draw executing it.

I've put the interpreter ahead of the hardware on the list. It's easier to revise a rule in software while I'm still working out the design.
