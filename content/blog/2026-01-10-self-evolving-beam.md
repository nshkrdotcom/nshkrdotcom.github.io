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

## A candidate I'd expect to win

Throw away the largest customer.

It saves an awful lot of memory and improves the timing of nearly everything else. If the judge only measures throughput, the family tree is going to fill up with descendants of that program.

I'd start with a judge that compares every group against a slow implementation I trust. Give the candidates yesterday's traffic to practice on. Keep today's out of reach until the end. The winner gets to process another copy of the stream.

For now I'd like to keep the judge out of the breeding pool.
