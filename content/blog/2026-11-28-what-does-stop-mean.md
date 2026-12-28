---
seo_title: "Cancellation and stopping in AI agent runtimes"
description: "What a Stop button must establish across subscriptions, child processes, shared transports, and late replies in Elixir agent runtimes."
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

## The unsubscribe problem

Here's the order I'd use to try to break it. Launch a command and subscribe to its output. Let the first few lines arrive. Unsubscribe and immediately subscribe again from the same process.

There might already be a line for the first subscription sitting in the process mailbox. In Elixir, once somebody's sent you a message, changing your mind about receiving it has very little influence on the mail. If all the message says is “output” followed by some bytes, it's quite reasonable for the new loop to print them.

Give each subscription its own reference and the loop can tell which conversation the bytes belong to. The lower transport already does this for callers that use references. I still have to find the callers taking the older route and see what they expect when they leave.

An exit message makes a much better test than a line of output. Print an old line twice and the screen looks odd. Accept an old exit as the end of the new job and the operator can start another one while the first is still writing.

## A place to leave the work

I went through the list again on the 26th. There's a temptation to count every package that can now carry a cancellation request as one more working Stop button. Follow a single click through the packages and you can end up counting the same button half a dozen times.

For the next run I want a witness at each end. On the screen, a particular turn stops taking input. At the far end, the owner of the program reports what happened to it. In between, the transport has to keep those two accounts attached to the same attempt through an unsubscribe, a reconnect and a late reply.

I'd also like another turn running beside it, doing something conspicuous once a second. If that one goes quiet when I click Stop, I've learned quite a bit about how I managed to stop the first one.

Four supporting libraries have had corrective releases. I've left the stopping work marked paused. I still need the tests that watch the far end.
