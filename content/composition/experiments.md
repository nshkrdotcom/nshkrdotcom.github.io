---
title: "Experiments and evidence"
title_accent: "evidence"
short_title: "Experiments and evidence"
description: "Two small programs to run locally, the changes that make them fail and a proposed test with real workers."
date: 2026-12-28
eyebrow: "TECHNICAL PAPER · 06"
outputs: [HTML, Markdown]
schema_type: "TechArticle"
show_toc: true
---

I wanted a test that would fail if I made the obvious repair to a missing file. The [first program](/composition/crash-window.py) writes the missing line on a retry. It also writes a second copy in a run where the first copy was already there.

Both examples below use local processes and synthetic data. Save the linked files in an empty directory. The Python program uses the standard library, including SQLite. The Elixir program uses ExUnit. Neither needs an account or a running installation of NSHKR.

## A process dies between two writes

Run [crash-window.py](/composition/crash-window.py) with Python 3.9 or later, with assertions enabled.

```sh
python3 crash-window.py
```

Each row starts in a fresh temporary directory. The pair on the left is the controller's database state and the number of lines the independent observer counted in the destination. The pair on the right is the same measurement after restart.

```text
normal recover ('received', 1) -> ('received', 1)
before recover ('possible', 0) -> ('possible', 0)
after recover ('possible', 1) -> ('possible', 1)
after blind ('possible', 1) -> ('received', 2)
```

The controller inserts job 7 if absent. It changes `queued` to `possible` in a committed conditional update. Only a process that changed the row starts the writer in the ordinary path. The writer flushes a single line to disk. The controller can then mark the job `received`.

The two interruptions use `os._exit(71)` immediately before launching the writer or after the child has returned successfully. The observer waits for the controller to exit, opens the database and counts the lines. The replacement sees only the database when deciding whether to launch. The observer never tells it the count.

In the final trial I deliberately ignore the result of the conditional update. The test expects the resulting duplicate. A passing assertion in this row means the experiment reproduced the defect.

This setup has one controller at a time and one fixed job. There is no power failure, lost disk, competing sender or network. The child finishes before the second interruption. An interruption while the child is still writing would open a question about partial output that these four trials leave alone.

## Seven events in every order

Save [attempt-model.exs](/composition/attempt-model.exs) and run it directly.

```sh
elixir attempt-model.exs
```

I got seven passing tests. The last one permutes acquisition, arming, cancellation, timeout, a successful result, retirement and takeover. Seven factorial gives 5,040 orders. The test feeds each order through twice and then makes two more attempts to arm under the new epoch.

Some histories are intentionally absurd. A result can arrive before the model knows anything about the resource it names. In the example an unmatched event leaves the state alone. A real receiver would have to decide whether to retain it for later reconciliation or reject it with a reason. Losing every inconvenient message would make several safety properties quite easy to satisfy.

The test checks that the first caller decision stays put, that possible dispatch never reverts and that the program emits at most one send instruction. Other examples exercise conflicting replies and stale evidence. None counts an actual operating system write.

## Remove one condition

In a temporary copy, allow the model to arm even after dispatch has become possible.

```sh
sed 's/possible: false, resource: r/possible: _, resource: r/' \
  attempt-model.exs > repeat-arm.exs
elixir repeat-arm.exs
```

Two tests failed in my run. One history is short enough to follow directly. Acquire a worker, arm, save, replace the controller and arm again under the new epoch. The check on the epoch passes. The missing condition was the only thing telling the new controller that its predecessor might already have sent.

The [execution paper](/composition/execution/) walks through the owner and transaction needed to make that decision useful outside a test.

## The next experiment

I'd put a command line fixture and a persistent Python guest behind the same observer. Give the observer a private record of process starts, appends and exits. Deny both adapters access to that record. Interrupt each adapter at the following points.

| Cut | What I'd check independently |
|---|---|
| Before admission commits | No launch or write |
| After admission, before arming | One reservation, work still eligible |
| After arming, before send | Zero writes, no automatic resend |
| After append, before receipt | One write, no automatic resend |
| After receipt, before updating the view | Rebuilt view, still one write |
| During retirement | Capacity withheld until safe |
| After takeover | Stale command refused at destination |

I'd run a second request alongside each interrupted one and record its latency, whether it finished and whether any of its output was lost. Repeat with a bounded output buffer and a slow reader. Publish peak retained bytes and time to recover capacity alongside the write counts.

A runner that never starts anything could pass the two ambiguous cases. That's why I'd keep the ordinary successful run, check that admitted work makes progress and count how often the operator has to intervene. In the little file experiment the operator is already needed in row two.

[The Grand Composition · All six papers](/composition/#follow-the-evidence)
