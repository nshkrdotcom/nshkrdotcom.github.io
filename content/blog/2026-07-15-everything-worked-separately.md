---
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

The [nshkr workspace](https://github.com/nshkrdotcom/nshkr/commit/d71e80dbac640b5ad449a49794e70b3c9d71c6ff) starts here. I want one place where I can read which implementations a release will start, and in what order. If I leave the database out of the production configuration, I want to find out while I'm still standing there trying to boot it.
