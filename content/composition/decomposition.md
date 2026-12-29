---
title: "Decomposing the ecosystem"
title_accent: "the ecosystem"
short_title: "Decomposing the ecosystem"
description: "Eleven packages shipped together in December. What would have to change to add another provider in one repository?"
date: 2026-12-28
eyebrow: "TECHNICAL PAPER · 04"
outputs: [HTML, Markdown]
schema_type: "TechArticle"
show_toc: true
---

One way to decide where a library ends is to try to release half of it.

I'd like to add a coding agent whose executable speaks a protocol none of the other agents use. An application should be able to start a turn, interrupt it and read the result. How many package maintainers have I just given work to?

## The December release

On December 26 I checked the public archives of eleven packages against the copies I'd reviewed. Here's the set, grouped by the work I was trying to follow through it.

| Part | Releases |
|---|---|
| Process and CLI support | [Execution Plane Process 0.4.0](https://hexdocs.pm/execution_plane_process/0.4.0/), [CLI Subprocess Core 0.13.0](https://hexdocs.pm/cli_subprocess_core/0.13.0/) |
| Coding agents | [Grok 0.6.0](https://hexdocs.pm/grok_cli_sdk/0.6.0/), [Claude 0.22.0](https://hexdocs.pm/claude_agent_sdk/0.22.0/), [Codex 0.24.0](https://hexdocs.pm/codex_sdk/0.24.0/), [Antigravity 0.7.0](https://hexdocs.pm/antigravity_cli_sdk/0.7.0/), [Amp 0.10.0](https://hexdocs.pm/amp_sdk/0.10.0/) |
| Sessions and requests | [Agent Session Manager 0.19.0](https://hexdocs.pm/agent_session_manager/0.19.0/), [Inference 0.7.0](https://hexdocs.pm/inference/0.7.0/), [Prompt Runner 0.15.0](https://hexdocs.pm/prompt_runner_sdk/0.15.0/), [Gemini Ex 0.20.0](https://hexdocs.pm/gemini_ex/0.20.0/) |

A fresh Mix consumer installed all eleven from Hex without overrides. Five agent SDK registrations passed. Gemini Ex exercised a different route. My first request failed authentication. After I configured the key, a unary request finished and I cancelled a streaming request on its first event. The receipts passed validation and the local workers were accounted for. I didn't establish when the remote service stopped charging.

That last detail is the sort of thing I want to keep in the release notes. Six months later it's very easy to read “cancellation passed” as a considerably more expensive promise.

## The seventh SDK

Count the five CLI examples and the native model client as six ways into the exercise. For the seventh I'd give the implementer a small executable with a private framing convention, a progress event and an interrupt that applies to one turn on a shared connection.

First install the new SDK by itself. Decode a partial frame, a malformed one and an unknown event. Preserve the provider's original error. Check that an application can use its unusual progress information without asking every other provider to grow the same feature.

Then register the adapter in an existing session manager. Run the same fixture directly and through the manager. Interrupt turn A while B continues. Compare the terminal events, the resources left open and the provider-specific information available to each caller.

My target is one new package plus registration in the consuming application. Zero releases of existing SDKs. Zero changes to the process guardian for a new message format. If the common interface can't express a turn-scoped interrupt, I'd record that failure and design an optional capability. A provider that can only stop the entire session should be able to say so.

## What I'd keep together

The following are proposed responsibilities for the rebuild. Several cross existing repository lines.

* **Sub and SubInd** own native lifetimes. A CLI can use them without acquiring a foreign language runtime.
* **SnakeBridge and Snakepit** divide binding generation from live object management. I'd test a generated client in an installation with no discovery tools available.
* **Execution Plane and CLI Subprocess Core** are where I'd try the first shared decisions and the first pipe adapter. A native HTTP client ought to be able to use the decisions without installing the pipe adapter.
* **Agent Session Manager and Prompt Runner** can offer different conveniences over one provider implementation. I'd remove a second turn loop if both are translating the same events and doing the same cleanup.
* **Ollixir and the inference service manager** can be installed separately. Keep the client useful to someone who will never have permission to start a server.

I'd treat the old agent frameworks as a collection of competing examples. Take one tool declaration from ALTAR, a conversation from OuterBrain and an approval from the NSHKR application. Ask which of them has to change when a CLI is replaced with an HTTP service. The tool's argument schema and the user's review should usually survive. A provider's thread reference may be worthless.

## A reason to retire a project

Suppose two agent frameworks both keep a conversation, select a tool and call an SDK. Replay the same interrupted tool call through each. If one retains a useful approval rule, move the rule and its failing example into the product that enforces it. If that leaves only a second copy of the SDK loop, I'd archive the framework with a migration example and a last known working dependency set.

I'd keep a separate project when it has an independent user and a failure the other libraries can't reasonably own. A native guardian that must keep working after every Elixir process has died has a particularly good case.

## Checking the cut

Build the packages in a shared workspace if convenient. Use [Weld](/projects/weld/) to qualify detached artifacts where the projects share a checkout. Install the resulting packages into an empty consumer, lock the versions and remove access to the original source trees. Repeat with yesterday's compatible session manager.

The useful record for the next release is a list of the versions exercised, the fixture revision, the failures and the repositories that had to change. I'd compare that list with December's before congratulating myself on having fewer boxes in a drawing.

[The Grand Composition · All six papers](/composition/#follow-the-evidence)
