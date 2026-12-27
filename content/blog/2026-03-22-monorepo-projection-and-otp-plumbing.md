---
title: "Projecting Hex Packages from a Monorepo: weld, blitz, and cli_subprocess_core"
display_title: "Projecting Hex Packages: <em>weld, blitz, and subprocess plumbing</em>"
date: 2026-03-22
draft: false
tags: ["elixir", "hex", "monorepo", "devtools", "otp"]
description: "How we stopped fighting multi-package Elixir monorepo friction by separating internal workspace structure from published Hex artifacts, bounded parallel runners, and normalized CLI subprocess contracts."
summary: "Why running dozens of Elixir packages across one lab pushed us to build weld for deterministic Hex projection, blitz for bounded parallel workspace execution, and cli_subprocess_core for normalized subprocess plumbing."
---

Once an Elixir lab grows past a handful of interdependent packages, the friction shifts from writing code to keeping releases, workspace checks, and shared runtime layers honest.

You want the speed of developing across related packages in one workspace, without shipping tangled path dependencies, leaking internal test fixtures, or copying the same subprocess-handling boilerplate across six different agent SDKs.

In March 2026, three small tools crystallized out of that daily pressure: [`weld`](https://github.com/nshkrdotcom/weld), [`blitz`](https://github.com/nshkrdotcom/blitz), and [`cli_subprocess_core`](https://github.com/nshkrdotcom/cli_subprocess_core).

## Why monorepo publishing breaks on Hex

In a multi-app Mix repository, local path dependencies feel effortless until release day. At that point, subtle hazards show up immediately:

- Application identities or module namespaces drift between internal apps and the package users actually pull from Hex.
- Stale build artifacts, private fixtures, or workspace-only Mix configuration accidentally leak into the tarball.
- Verifying that the *projected* artifact actually compiles, passes tests, and builds docs cleanly in isolation is usually skipped because doing it by hand is tedious.

`weld` treats the published Hex package as a deterministic projection of selected Mix projects inside a monorepo. Instead of hoping a hand-edited `mix.exs` stays synchronized, `weld` audits application identities, assembles the target projects into one clean publishable package tree, and verifies the generated artifact end to end before anything goes to Hex.

## Bounded concurrency for workspace tasks

Running formatting, static checks, Dialyzer, and test suites sequentially across a multi-package workspace wastes time. Running everything in parallel without limits saturates CPU and turns compiler output into unreadable interleaved noise.

`blitz` is a deliberately small parallel command runner for Elixir and Mix workspaces. It executes isolated shell commands with bounded concurrency, prefixes every line cleanly by target, and aggregates structured failures at the end of a run so a single broken package does not get buried five hundred lines up in terminal scrollback.

## Stopping subprocess drift across agent SDKs

The third piece came directly from maintaining multiple coding-agent and CLI-backed Elixir SDKs (`claude_agent_sdk`, `codex_sdk`, `gemini_ex`, and newer CLI wrappers). Every provider CLI emits slightly different streaming JSON frames, exit conventions, cancellation rules, and environment expectations, yet every SDK needs the exact same underlying guarantees:

- Deterministic subprocess lifecycle management under OTP supervision.
- Normalized event and payload semantics instead of ad-hoc string parsing per provider.
- Explicit provider profile contracts and shared registry plumbing.

`cli_subprocess_core` pulls those contracts into one foundational runtime library so new provider integrations inherit consistent streaming, cancellation, and error behavior instead of reinventing them from scratch.

## Everyday tools compound

None of these three libraries is glamorous on its own. That is the point. Reliable monorepo projection (`weld`), predictable parallel workspace runs (`blitz`), and normalized subprocess contracts (`cli_subprocess_core`) remove the background tax that quietly slows down every research spike and library release that sits on top of them.
