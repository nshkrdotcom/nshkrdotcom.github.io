---
title: "Failure and recovery"
title_accent: "recovery"
short_title: "Failure and recovery"
description: "How a replacement controller can recover a process, settle an outstanding obligation and still know very little about a remote job."
date: 2026-12-28
eyebrow: "TECHNICAL PAPER · 03"
outputs: [HTML, Markdown]
schema_type: "TechArticle"
show_toc: true
---

A model server takes six minutes to load. The controller takes two seconds to restart. I'd like to keep the server.

The complication is that the old controller may have been slow. Once the new one has taken over, the old one wakes up with a perfectly reasonable instruction to shut the server down.

## Two counters

Give the server generation 4 and the controller epoch 12. When a replacement takes over, advance the controller to 13 and leave the server at 4. The distinction earns its keep almost immediately.

| Message | Treatment I'd require |
|---|---|
| Stop generation 4 under epoch 12 | Refuse the stale command |
| Read retained output under epoch 13 | Allow within the granted range |
| Authenticated report that generation 4 exited during epoch 12 | Record against generation 4 |
| Use that report to release generation 5 | Refuse |

The third row often gets lost in a design that discards everything from an earlier epoch. The old command and the old observation have very different consequences. I still want the guardian's account of what happened on its machine.

This is a proposed test for a deployment. For it to work, the guardian has to know about the change of authority before the new controller claims exclusive control. Incrementing an integer in the controller's database leaves the old connection quite usable.

## The missing launch reply

[SubInd](https://github.com/nshkrdotcom/sub/tree/main/apps/sub_ind) divides the record of a launch between the application and a native guardian. An application can save its intention before asking the guardian to start a process. On a missing reply, a replacement can look up the original launch.

Consider the answers it might get.

* **Still running.** Recover the session, inspect the accepted input offset and read the retained output. Sending the input again from byte zero may feed a second command to a live interpreter.
* **Exited.** Collect the final record. Find out how much of the output remains before offering to reconstruct a result.
* **Guardian unreachable.** Keep the launch unresolved. The network may be down while the machine is working normally.

I'd include a fourth case in the test. Let the guardian retain bytes 800 through 1,199 while the reader has recorded only the first 600 bytes. The reader has lost 200 bytes. A terminal window could display a gap and continue. A parser expecting one complete JSON document ought to decline.

For a short-lived command I usually want [Sub Direct](/projects/sub/) instead. Let the guardian stop its workload when the original VM disappears. The application can still have an unresolved question about the work that command submitted elsewhere.

## Whose job is it to stop?

A coding agent starts a command, which starts a client, which submits a batch job. The job service acknowledges receipt. Then the user cancels the turn.

I'd like the application to save the service's job reference as soon as it arrives. With it, an authorized client can inspect the job after the CLI exits. Without it, the application may be limited to looking up the original submission key, if the service supports that operation. A process tree with no survivors answers a different question.

For a borrowed server I'd go further and arrange a second user in the test. Keep that user's stream open throughout cancellation. Count any missing messages on the sibling stream. Killing the server would give the first user a wonderfully prompt cancellation.

## Bringing back Tuesday

An installation restores Tuesday's backup on Thursday morning. Wednesday's jobs have disappeared from the database. Some are still running at the second site. A restored counter could even issue an epoch those workers recognize.

I'd bring the restored installation up with dispatch disabled. Establish fresh authority with each live destination, reconcile outstanding reservations against the destination records and quarantine the ranges whose history is incomplete. A destination that can't distinguish the old authority has to stay isolated until someone can rule out the old writer.

I'd also time the exercise. How long did new work wait? How many records required inspection by hand? Which decisions became permanently unknowable when a remote retention period elapsed? Those numbers would tell me more about the price of recovery than the time it took to boot the VM.

[The Grand Composition · All six papers](/composition/#follow-the-evidence)
