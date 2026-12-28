---
title: "What does Stop mean?"
title_accent: "Stop"
date: 2026-11-28
slug: what-does-stop-mean
summary: "The November checklist has 36 rows. I haven't signed off on one of them."
eyebrow: Engineering
field_note: true
path_key: machine
reconstructed: "2026-12-27"
---

I have a fairly elaborate spreadsheet's worth of ways to stop a program. Today's count is 34 repositories, 36 lines of work, seven underway. The column for accepted work is empty.

Take a command running through an agent in a terminal. Click Stop. The interface can immediately do something quite useful. It can stop accepting output for that turn.

Meanwhile the command has started a child process. The child has a file open. I'd like to know whether I can safely start another command on the same file.

## An annoying case for the test suite

Attach a second listener just as the command exits. If the first listener saw the exit and the late one waits forever, I have two different accounts of the same command. This is especially easy to miss when a test always subscribes before launch.

The next job on the transport is to check both orders and make sure the exit belongs to the right subscription. There's a shared channel further up the stack. Closing the whole thing to get rid of one turn would make for a satisfyingly short test and a very bad afternoon for somebody else.

Four supporting libraries have had corrective releases. I've left the stopping work marked paused. I still need the tests that watch the far end.
