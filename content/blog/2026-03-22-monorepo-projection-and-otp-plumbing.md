---
seo_title: "Building Hex packages from Elixir monorepos"
description: "How Weld builds isolated package projections, Blitz runs checks across projects, and shared subprocess code exposes integration assumptions."
eyebrow: Engineering
field_note: true
reconstructed: "2026-12-27"
draft: false
tags: ["elixir", "hex", "monorepo", "devtools", "otp"]
title: "What went into the Hex package?"
title_accent: "Hex package"
date: 2026-03-26
summary: "A checkout has all sorts of ways to help a package compile. A customer gets the tarball."
---

Move the package to an empty directory. Now try building it.

This is a cheap way to discover how much help you were getting from the directory next door. A path dependency worked because another Mix project happened to live there. A test read a fixture from the root of the repository. Both files are right where I left them, several thousand miles from the person who just installed my library.

I like keeping related Elixir applications together. I can change a caller and its dependency in one sitting. I also like being able to install a library without inheriting its entire family.

## The packing list

[Weld](https://github.com/nshkrdotcom/weld) takes a selection of Mix projects and builds the package I intend to publish. It checks the application names and gives me a separate copy I can compile and test. I can build the docs there too. The copy is disposable, which saves me from trying to remember which edits to a release directory I ought to copy back.

Testing every project in its own directory leaves me with a lot of terminals. [Blitz](https://github.com/nshkrdotcom/blitz) runs a few commands at a time and puts the name of the target on each line. A lone “failed” used to send me scrolling upward in search of its parents.

The coding agent libraries have a related housekeeping problem. Each CLI speaks its own dialect, but every wrapper has to cope with a child process exiting halfway through a reply. I'm moving the common work into [cli_subprocess_core](https://github.com/nshkrdotcom/cli_subprocess_core). Now when I change how a child exits I can run the wrappers together and see who objects.
