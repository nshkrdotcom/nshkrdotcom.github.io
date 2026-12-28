---
title: "What is NSHKR now?"
title_accent: "now"
date: 2026-12-23
slug: what-is-nshkr
summary: "In March I wanted a connector. In December I want a receipt I can check after the machine that did the work is gone."
eyebrow: Retrospective
field_note: true
path_key: machine
reconstructed: "2026-12-27"
---

I used the name NSHKR for enough different things this year that I ought to say which one you get when you clone [the repository](https://github.com/nshkrdotcom/nshkr).

You get an Elixir workspace. Look under `apps/nshkr_runtime` for the application that puts the pieces together. It chooses the stores, brings up the workflows and connects them to the accounts and processes that can do the work. The production configuration rules out the in-memory stand-ins I found in July.

The name on my drawings has had a much more adventurous year.

## Where the boxes went

In March I was working out how Jido could use an account. By April I had a brain and a spine. I'd given Citadel enough responsibility to remember a conversation and submit work on its behalf. Today I'd send you to Mezzanine to follow the workflow and to Citadel to find out who authorized a particular operation.

That last word took a while to earn its place. “Investigate this incident” might mean reading a log. Half an hour later an agent could be about to paste part of the log into a public issue. I cleared the agent to read the log. What goes public is my call.

There's an awkward interval between those two operations. Suppose I read the draft of the issue, strike out an email address and approve the rest. While the request sits in a queue, another run of the diagnostic command turns up a better stack trace. The agent helpfully substitutes it. Same issue, same repository, same operation, and we're back to publishing text I haven't read.

In July two changes went into the workspace on the same day. One [tied the reviewed content to the request to run Codex](https://github.com/nshkrdotcom/nshkr/commit/f18cf54dffab0f7d0e6665a694e348840d11cd3e). The other [checked the identity of the operation on resume](https://github.com/nshkrdotcom/nshkr/commit/e952dbe51ae1f08b6823af03857db5accde674af). You can get a fair idea of what was happening to the architecture from those two changes. I kept finding places where an ordinary feature, in this case the ability to pick up a job after a pause, could undo a decision I'd gone to some trouble to record.

If you follow that issue from the beginning, you'll find a use for quite a few of the projects. Jido Integration knows which account can reach the repository. OuterBrain supplies context that might help explain the trace. The workflow in Mezzanine can wait for a review. By the time Execution Plane gets a command, I'd like to be able to put my finger on the particular draft that went through Citadel.

That's a decent way to divide up the work on paper. I went considerably further with it in Mix.

## The cost of a box on the diagram

I counted projects again this week. Across the group of repositories that made up the governed stack, including Chassis and the NSHKR workspace, the December inventory came to about 314 Mix projects. In 148 of them the count of Elixir source files was two or fewer.

Some of those little packages make a good deal of sense to me. If I want to make an HTTP request from Elixir I shouldn't have to install the machinery for running a local subprocess. The dependencies alone give me a good reason to publish those separately.

I'm less persuaded by the packages that exist because I gave a concept a name in a document. I could turn a plan into a set of directories very quickly. With a coding agent working through a checklist I could also get an interface for each directory, tests for the interface and a remarkably consistent set of READMEs. Each package had a respectable answer to the question of what it did.

Then I'd want to see a job run.

One development setup called for ten neighboring checkouts, four Postgres databases, Vault, MinIO and Temporal. If you were wondering why the examples kept getting better while the application they were examples of moved so slowly, there's a good part of the explanation. I could run an example in the time it took to find out which versions of the neighbors I needed.

I built tools to make the arrangement tolerable. [Weld and Blitz](/blog/2026-03-22-monorepo-projection-and-otp-plumbing/) came in handy all over the place. I still use them. It's quite possible to spend a productive afternoon speeding up the tests for a collection of packages that you ought to have put back in one directory.

## July, looking back

The [July inventory](/blog/everything-worked-separately/) caught the application choosing memory when there were perfectly good database implementations available. Reading that entry now, I notice how much of it is written in the future tense. A few dates are worth adding to the record.

On July 20 the release got a fix for the production boot path. On the 28th the work reached recovery and loading memory on demand. The following day I [wired up the Synapse application](https://github.com/nshkrdotcom/nshkr/commit/06221865a97398fb191eb1caeb2080be28ad8582) to use the durable records. By mid-August the big push on features had largely stopped. Later commits in the workspace have a lot to do with managing dependencies.

There's a difference in how I can find out whether a change helped. If I break the way a CLI exits, I have several SDKs that can tell me about it before lunch. For much of the larger system the application exercising the design was another part of the same design. I could adjust both ends of an interface and finish the day with very little idea how much trouble I'd just caused for somebody trying to use it.

For the next attempt I'd like to start with a program I can run from a clean checkout while I'm still thinking about the change. I've been crossing things off the list of what it needs to start.

[Five drawings](/nshkr/) show how the responsibilities moved around.

## A receipt for one action

The proposal on my desk this week is called Warrant. Imagine giving an agent permission to post one comment in a particular repository. It hires another agent to write the comment. The second agent should be able to show where its permission came from, and it shouldn't pick up permission to close the issue along the way.

I'd like to take the record of that delegation to another machine and check it there. Then I'd like to match it to the process that made the request and to whatever GitHub told us.

There's a nasty gap in the middle. GitHub can save the comment while the reply gets lost. Even a beautiful signed account of sending the request leaves me looking at the issue to find out what happened.

## A smaller experiment

The first Warrant sketch had five systems in the demonstration. Today's version has one Mix project and a SQLite file. There's a native program in the picture, too. [Sub](https://github.com/nshkrdotcom/sub) can launch a real child process and keep track of it outside the Elixir VM. That gives me something I can interrupt at an inconvenient moment.

I'd use a command that appends one line to a file. The program issuing the command would get permission to make one such change. I could then do quite a bit of the checking with a text editor.

On the first run I expect a line in the file and an entry in SQLite accounting for the use of that permission. On the second run I expect to find out that the allowance is spent before the operating system starts a second copy of the program. The absence of a second line in the file wouldn't settle this. I'd also check the record of process launches. A second process that tried and failed to open the file would leave me with exactly the right number of lines for the wrong reason.

For the third run I'd issue a fresh allowance and use a version of the command that waits for a signal. Once the child starts, cut the connection to the controller. Now I can arrange to lose the connection on either side of the write and see whether the software can tell the cases apart.

Here's the vocabulary I've settled on for the experiment.

| Entry | Evidence I'd accept |
| --- | --- |
| `rejected` | The request stopped before dispatch. |
| `completed` | A result for this particular attempt came back from the executor. |
| `unknown` | The request went out and I can't establish the outcome. |

Even with a result in hand I might have some cleaning up to do. The command can finish and leave a worker behind with the file open. I want a separate place in the record for whether it's safe to use that working directory again.

The file is a convenience for the experiment. I can go over to the machine, open it and settle the question for myself. On the other end of a network I'd have to rely on what the service lets me look up. For a service that gives me no way to check, that last entry could be there for quite a while.

## What I'd send somebody else

I'd send a copy of the log and a signed checkpoint along with a small reader they could run without installing Elixir. The proposal calls for writing the reader in Rust. I'd like a second implementation of the rules for the same reason I like trying to unpack a library outside the repository where I built it. It's a good way of finding the things I took for granted.

One of those rules concerns the scope of the record. A perfectly consistent log can begin five minutes after the interesting event. I need to know which interval the checkpoint covers, who issued it and which actors were supposed to report to it. Even then, a process with another way of reaching GitHub could post a comment without going through my program at all.

That last possibility puts a fairly sharp limit on the demonstration. I can ask Sub what happened to a process it started. To make a claim about every use of an account I'd need to know where else the credentials could be used. The proposed verifier has no way to discover a token sitting on somebody else's laptop.

So that's where the name stands in December. The release workspace is there if you want to see how the applications fit together. The next piece I'd like to have running is small enough to put in a bug report, along with the file it changed.

<details><summary>December 27 · After the prior-art review</summary>
<p>The next day's reading took some wind out of the proposal. Macaroons and Biscuit already cover ways to narrow delegated rights. Tenuo comes particularly close to the language of warrants and receipts. The experiment I still want to run is to follow one operation through all these systems, interrupt it and see exactly which claims an independent reader can check. Warrant is a proposal. Cloning NSHKR won't give you that experiment.</p>
</details>
