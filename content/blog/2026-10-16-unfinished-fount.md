---
title: "How I designed my way out of finishing Fount"
title_accent: "finishing Fount"
date: 2026-10-16
slug: unfinished-fount
summary: "Two weeks ago I was fixing the import spinner. Today the editor itself is optional."
eyebrow: Design notebook
field_note: true
path_key: workshop
reconstructed: "2026-12-27"
---

On October 3 I got [Fount](https://github.com/nshkrdotcom/fount) to keep the spinner on the screen until the browser had somewhere to go. The import could take long enough that it mattered. That day I also checked that a real import survived the trip to the database and that the cast turned up on the other side.

I could have gone on fixing things like that for quite a while. Instead I've been working out how to let a studio hire a freelance reader.

Give the reader one screenplay. Let them write coverage, the report a producer uses to decide whether to pursue it. Now put that screenplay on a slate with twelve others. The producer wants to search across the lot. The reader's contract still covers one.

## What the search box knows

Suppose the search results say “one more match in a restricted project.” We've given away something about a script the reader wasn't supposed to know existed. Hiding the link comes a little late.

I'd have to decide which pages a search could use before it ran. The same goes for a model answering questions about those pages. And I'd have to keep the writer's private experiments out of the copy the producer was paying somebody to read.

By September 30 I already had notes on studio IT and access rights. This week the directory names tell the rest of the story. Two plans say “rebuild in place.” The next two say “greenfield.” I'm up to revision eight.

## The editor goes outside

In the latest plan a writer can spend an entire career using somebody else's editor. They send a file. Fount keeps the original, records what it could read and lets an authorized person decide whether to accept the result as a new draft. Saving a file on a laptop has no power to replace the studio copy.

I want the first installation to enforce those rules even if everything runs on one machine. I've drawn seven packages for it. I haven't run this version once.

That's where I left the little writing program. The spinner works.
