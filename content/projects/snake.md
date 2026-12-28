---
title: "SnakePit and SnakeBridge: Python interoperability"
title_accent: "Python interoperability"
short_title: "SnakePit & SnakeBridge"
seo_title: "SnakePit and SnakeBridge: Python runtimes for Elixir"
description: "SnakeBridge generates Elixir bindings for Python libraries. SnakePit manages the workers that execute the calls."
type: projects
eyebrow: "PROJECT GUIDE · POLYGLOT RUNTIMES"
head_meta: "December 27, 2026"
weight: 2
project_label: "PYTHON + ELIXIR"
home_summary: "Call Python from Elixir with generated bindings and external worker runtimes."
schema_type: "TechArticle"
show_toc: true
---

[SnakeBridge](https://github.com/nshkrdotcom/snakebridge) generates Elixir bindings for Python libraries at compile time, including typespecs and documentation. [SnakePit](https://github.com/nshkrdotcom/snakepit) supplies external runtime execution. The December design also examines Rust guests, native process management, and recovery after interrupted calls.

## Binding generation and execution {#the-binding-and-the-call}

The proposed binding review covers a specified set of exports for each dependency version and environment. It identifies value conversions, size limits, error mapping, object lifetimes, borrowing rules, and thread restrictions. Exports with unsupported ownership requirements should be omitted.

SnakePit selects a guest endpoint, admits calls, and reports their outcomes. The [ecosystem map](/ecosystem/) describes completed calls, rejected calls, and calls whose outcome is unknown after a failure. A completed call may return a Python exception; the exception alone does not establish whether the operation modified external state.

## Call interruption and recovery {#why-a-timeout-needs-more-than-a-retry}

If a connection fails during a request, the caller may not know whether the guest started the operation or whether the message stream remains synchronized. The proposed recovery protocol preserves the attempt identifier and observed request progress. An endpoint stays out of service until its owner can establish that it is safe to reuse or replace. The remaining bytes of a partial request must not be sent to a new guest as if it were the original one.

Replacing a guest invalidates its foreign-object handles. A new object with the same numeric handle belongs to the replacement generation. These are proposed integration tests, not guarantees of every published package.

## Native process management {#where-sub-enters}

[Sub and SubInd](/projects/sub/) report native process observations on routes that use them. SnakePit manages call admission and worker reuse. SnakeBridge handles binding generation and foreign values. A process exit report does not establish a missing call result; a call result does not establish process cleanup.

[The Grand Composition](/composition/) proposes testing common attempt rules with both a guest adapter and a CLI adapter. Each retains its own execution and recovery requirements.

## Documentation {#sources-and-next-steps}

Read [SnakeBridge](https://github.com/nshkrdotcom/snakebridge) for binding generation and [SnakePit](https://github.com/nshkrdotcom/snakepit) for execution. Use documentation for the selected versions and check that the installed packages support the desired mode.

See [Did the process actually die?](/blog/did-the-process-die/) for process failure and recovery, the [ecosystem](/ecosystem/) for the architecture, and the [lab register](/lab/#project-tiers) for the synchronized maintenance status.
