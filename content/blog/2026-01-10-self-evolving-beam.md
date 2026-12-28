---
title: "The self-evolving BEAM"
title_accent: "self-evolving"
date: 2026-01-10
slug: self-evolving-beam
summary: "An experiment in letting competing versions of a function earn their place in a running system."
eyebrow: Open question
field_note: true
reconstructed: "2026-12-27"
---

Here's a job I might let a program rewrite for itself. Take a stream of records and group them by customer. A version that does well with a million small accounts may be miserable on a day when half the records belong to one store.

The BEAM gives me an attractive place to try this. I can run competing implementations in separate processes, feed them copies of a workload and have a supervisor deal with the ones that fall over.

The design sketches a population of variants. Crucible would score the candidates. I'd keep a family tree so that when a particularly fast grandchild appeared I could find the change that made it fast.

## Keeping the experiment small

For the first generation I'd write two versions myself. One builds a map of lists as the records arrive. The other sorts the records by customer and walks the sorted result. They can share the code that reads the file and writes the groups. That gives me a small place to try changing the program without also changing the measurement.

There's a detail in the map version that's particularly inviting. Putting the next record at the front of a list is cheap in Elixir. If I want the records in their original order I have to reverse each list when I'm done. It's easy to miss that last pass in a benchmark, especially if all the sample accounts have one record apiece.

I'd put two purchases by the same customer in the first example, with a refund between them. A test that compares the total will let me process the refund first. A test that compares the actual sequence will catch me.

The more ambitious proposal lets a model suggest edits to the syntax tree of an Elixir function. For this job I'd begin with a much smaller choice. Let the program pick a grouping strategy and the size of the batches it reads. Keep the input fixed and draw the elapsed time against the most memory the process held at once. I expect to have several reasonable choices by the end of that exercise. A machine running the job overnight has different constraints from a busy application server.

## A candidate I'd expect to win

Throw away the largest customer.

It saves an awful lot of memory and improves the timing of nearly everything else. If the judge only measures throughput, the family tree is going to fill up with descendants of that program.

I'd start with a judge that compares every group against a slow implementation I trust. Give the candidates yesterday's traffic to practice on. Keep today's out of reach until the end. The winner gets to process another copy of the stream.

## Changing versions

The attraction of hot code loading is that I can keep the application up while I try a new implementation. The state of a half-finished job is another matter. A process halfway through building a map has very little to offer a new function expecting a sorted list.

I'd start a new worker on the next file and let the old one finish. Give each run a record of the code it used, the input and the score. If I have to roll back on Thursday I'd like to be able to find every file the Wednesday version touched. Switching the code back takes care of future work. It leaves the output directory just as it was.

It's also worth keeping a few of the losers. A program that does badly on a file sorted by date might have been the best one on the very same records sorted by account. I'd like to know that before I let a week of unusually tidy input decide which versions to throw away.
