---
title: "The future is still editable"
title_accent: "still editable"
date: 2026-12-27
slug: editable-future
summary: "A listening experiment from July and August, when I was working on a private streaming prototype."
eyebrow: Retrospective
field_note: true
field_month: "2026-07"
---

Imagine a piece of audio playing in a browser. The player has the next ten seconds ready. You move a control and expect to hear the change right away.

Ten seconds is a lovely cushion until you want to change your mind.

I spent part of the summer working on a streaming prototype where the server could make a new version of sound it had already sent. I'll keep the application private. The timing problem is easier to explain with a made-up example anyway.

Say the playhead is at second 20. The server sends a replacement starting at second 22. If the new audio arrives at 21, the player has time to line up the samples and switch over. If it arrives at 23, a second of the old version has already gone out through the speakers.

You could cut straight into the replacement a second late. Depending on what changed, that might mean hearing the end of a sound whose beginning you missed. For some edits it's worth throwing out the queued future and filling the buffer again.

The curious part of working on this was having two perfectly good copies of the next few seconds on the same machine. The one thing the software couldn't do was take back a sample I'd already heard.
