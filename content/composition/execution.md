---
title: "The execution model"
title_accent: "execution model"
short_title: "The execution model"
description: "A deadline expires and a Python worker returns an answer. Which facts can change after the caller has gone home?"
date: 2026-12-28
eyebrow: "TECHNICAL PAPER · 01"
outputs: [HTML, Markdown]
schema_type: "TechArticle"
show_toc: true
---

At 10:00:03.000 the caller gets a timeout. Four milliseconds later the interpreter returns 42.

I can reproduce either half of this story with an ordinary test. Set a short deadline and assert the timeout. Give the interpreter a little longer and assert the answer. The question for an execution library is what to do when both assertions hold in the same run.

## A trace on paper

Here's a hand execution of the [small Elixir program](/composition/attempt-model.exs). The times are illustrative. The program takes events in the order supplied. It has no clock of its own.

| Time after start | Event | Instruction |
|---|---|---|
| 2 ms | Acquire worker generation 4 | None |
| 3 ms | Arm under controller 1 | Send once |
| 3,000 ms | Deadline | Dispose of generation 4 |
| 3,004 ms | Guest returns successfully | None |
| 3,021 ms | Guardian confirms retirement | None |

At three seconds I can close the caller's request. At three seconds and four milliseconds I can tell someone investigating the timeout that the guest finished. For another seventeen milliseconds I'm still paying for the worker.

In the program the relevant fields at the fourth line are

```elixir
%{decision: :timed_out, possible: true, terminal: :ok,
  resource: {:worker, 4}, clean: false}
```

`knowledge/1` now returns `:completed`. The caller's decision remains `:timed_out`. If the guest had raised a Python exception that reached us intact, the terminal value would be `:error` and we'd still know that the guest finished the call.

I used a dedicated worker here. The instruction to dispose of it would be quite wrong for a server borrowed from a colleague.

## A race the clock can't settle

Change the trace so the answer arrives first. The model closes the request with `:completed`. The later timeout produces no disposal instruction. The owner of this dedicated worker still needs to arrange its ordinary end of life. In this example I supply the retirement event myself. There's no implementation of that housekeeping in the model.

Now put the answer and the deadline in two different mailboxes. Sorting their wall times after the fact would give an appealingly precise history of a decision nobody made. For this example I'd appoint one owner to serialize the events and record the order it used. A service promising to reject every answer after an absolute deadline would need an additional clock check at that owner, even if delivery of the timer message were delayed.

There are real applications for both conventions. A UI may be happy to display whatever answer has arrived when it next gets a turn. A budget expiring at noon has rather different requirements. I'd put the convention in the service description.

## What changes hands on a restart

Suppose the record has revision 18 and the controller holds epoch 1. A proposed store operation for the first dispatch looks like this, with the attempt already admitted and its resource assigned.

```sql
UPDATE attempts
   SET possible = TRUE, revision = revision + 1
 WHERE id = :attempt AND revision = 18
   AND epoch = 1 AND decision = 'open'
   AND possible = FALSE AND resource IS NOT NULL
RETURNING revision;
```

Only the transaction that commits the returned revision may use this instruction. A failed commit or a lost commit reply leaves the caller without permission to send. Reading revision 19 on restart won't tell it whether the previous process already acted.

This sketch puts the epoch on the same row. If authority lives elsewhere, checking it in a separate read before the transaction would let a replacement take over in between. Either bring the check into the serialization point or give the destination a way to reject the stale writer. There's a further interval after a successful commit when an old process can still be holding the instruction. [Recovery](/composition/recovery/) takes up that case.

## An experiment with two owners

I'd give two independent adapters this trace and a second one in which the deadline arrives before acquisition. The second history occurs quite naturally with an asynchronous pool. A request waits in a queue, the user leaves and the pool finally hands over a worker.

The dedicated runner must return or retire the unused allocation. A multiplexed service might need only to release the reservation for one stream. Both should be able to show zero sends and account for the allocation. I'd check the pool's available capacity as well as the response. A program can get the response right indefinitely in a test that gives it a fresh pool every time.

If two adapters can agree on that test with different disposal code, I'd share the test first. There's time to decide where the function belongs after we've seen the third adapter.

[The Grand Composition · All six papers](/composition/#follow-the-evidence)
