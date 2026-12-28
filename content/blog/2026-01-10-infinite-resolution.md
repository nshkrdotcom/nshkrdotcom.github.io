---
title: "Knowledge at infinite resolution"
title_accent: "infinite resolution"
date: 2026-01-10
slug: infinite-resolution
summary: "I want to zoom in on an arrow in an architecture drawing until I can see the line of code."
eyebrow: Design notebook
field_note: true
reconstructed: "2026-12-27"
---

Draw a line from the checkout service to the warehouse. Label it “reserves stock.”

Now double-click the line.

I'd like to see the request the checkout sends. Another click should take me to the function that builds it. From there I want to find the branch that runs when the warehouse takes too long to answer.

That's the small version of a rather grand proposal called the Context-Graph Knowledge Base. The notes use the phrase “infinite resolution” and then, with admirable practicality, number the levels from zero to seven.

The hard direction is back out. Suppose the timeout branch queues a retry. The drawing upstairs says every checkout reserves stock once. Somewhere between that line of code and the top of the diagram we lost a qualification.

I'd like the drawing to be able to show its work. Give the arrow a link to the calls that justify it and keep the revision of the code we read. Change one of those calls and the arrow acquires a small unpaid debt. Somebody has to go back and read it.
