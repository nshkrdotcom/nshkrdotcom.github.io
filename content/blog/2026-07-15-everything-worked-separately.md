---
seo_title: "Persistence and integration failures in Elixir systems"
description: "Tracing stores, fixtures, and startup paths through an Elixir system to find why available persistence code does not establish recovery."
title: "Everything worked separately"
title_accent: "separately"
date: 2026-07-15
slug: everything-worked-separately
summary: "The July inventory turned up a production setting called :mickey_mouse."
eyebrow: Engineering
field_note: true
path_key: machine
reconstructed: "2026-12-27"
---

I found `:mickey_mouse` in the production defaults.

It's the name of a profile that keeps state in memory. Handy for a demonstration. A little hard to explain if somebody asks which database to back up.

I spent today tracing the route from the applications I want to run to the code that actually writes their records. If you start at the database end, things look pretty encouraging. Jido has a substantial Postgres store. Mezzanine has resources and migrations. OuterBrain can already keep a small but useful amount of context in Postgres.

Start at the other end and you can miss the database altogether.

## Following one write

Take a workflow that has to wait overnight for somebody to approve it. I'd like to shut the whole application down after dinner, start it again tomorrow and find the request still waiting.

A migration tells me there's a place to put it. A callback tells me how the workflow expects to put it there. In a few places the investigation ended at the callback. Elsewhere I found the write, followed the configuration back to the application and discovered the application would choose a different implementation.

That's how you get a directory full of persistence code and a short answer to the backup question.

## A tour from the top

I got a better sense of the size of the job by picking one verb in the interface. Take `stack.deploy`. Chassis can route it. Here's what the development setup lets me do with that verb.

I can get an inventory of machines from a fixture. I can assume I have permission to deploy. The provisioner can return without creating anything. When the time comes to discover the cluster, I can give the caller the very node it's running on.

Each of these shortcuts earns its keep in a test. I'd hate to have to rent a machine every time I changed the spelling of a field on a form. Put the shortcuts together, though, and you can go through an entire deployment in the comfort of a single process. Somewhere near the bottom of the window there ought to be a little sign telling you you're still in the simulator.

I went looking for the equivalent of that sign in the other applications. In Synapse the fixtures are a deliberate local default. With OuterBrain I had to read the startup code. There are Postgres repositories for things it needs after a restart. The host I was looking at never started them.

One consequence for the audit is that I need two columns beside every store. In one I can write the name of the module that implements it. In the other I need the line in the application startup path that selects it. If that second column is blank, writing another storage adapter is a fairly roundabout way to fix the problem.

## What I'd take to a second machine

I'd bring a clean database and a release built from the same checkout. Leave the fixtures behind. Before the application starts taking requests, ask it to show which store it picked for each job and which migrations ran. This ought to be a very dull page of output.

Then try the overnight approval. I'd give the request a number I can write down on paper. Once the interface says it's waiting, shut down the first machine. Boot the release on the second one and look for that number.

There's a trap even in a successful recovery. A workflow can remember what it was doing while the session that authorized it has disappeared. In the version I read today, a supervisor looks after Citadel's session state in memory. The supervisor can start a new process. Where will the new process get the old decision?

For that test I'd be happy to see the request come back with a little extra work for me. Ask me to sign in again. Show me what I approved and what still needs a decision. If all you have is the request, let it wait.

That's about as far as I can go by reading source. Today's inventory tells me which calls lead to a fixture and which applications start a database. I haven't pulled the plug on that pair of machines. I need a release I can take to the second one first.

The [nshkr workspace](https://github.com/nshkrdotcom/nshkr/commit/d71e80dbac640b5ad449a49794e70b3c9d71c6ff) starts here. I want one place where I can read which implementations a release will start, and in what order. If I leave the database out of the production configuration, I want to find out while I'm still standing there trying to boot it.
