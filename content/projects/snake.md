---
title: "Snakepit and SnakeBridge: Python and Rust from Elixir"
title_accent: "Python and Rust from Elixir"
short_title: "Snakepit & SnakeBridge"
seo_title: "Snakepit and SnakeBridge: Python and Rust integration for Elixir"
description: "Generate Elixir bindings for Python and Rust libraries with SnakeBridge and run them in persistent local or remote processes through Snakepit."
type: projects
eyebrow: "PROJECT GUIDE · POLYGLOT RUNTIMES"
head_date: 2026-12-27
weight: 2
project_label: "ELIXIR + PYTHON + RUST"
home_summary: "Call Python and Rust libraries through generated Elixir functions and persistent guest processes."
schema_type: "TechArticle"
show_toc: true
---

[SnakeBridge](https://github.com/nshkrdotcom/snakebridge) brings Python and Rust libraries into Elixir applications without requiring application developers to write a bridge for every library. [Snakepit](https://github.com/nshkrdotcom/snakepit) runs the foreign code. A Python interpreter or a Rust executable can serve successive calls while the Elixir application goes about its own work.

The current development version redesigns the earlier Python-oriented system around persistent clients. Python and Rust use the same execution layer, whether a client runs its guest on the local machine or on another host.

## Generating an Elixir API {#the-binding-and-the-call}

A manifest selects the operations to expose from a library. SnakeBridge generates Elixir functions from that selection, along with the guest code needed to invoke them. For Rust, Cargo builds the generated dispatch code against the crate. Preparing the binding ahead of time leaves the running application free to concentrate on execution.

The repository contains two implementations of a Markdown renderer. One uses Python Markdown, the other uses the Rust crate `pulldown-cmark`. The application can use either library without writing its own serialization or transport code. Other examples cover JSON, gzip compression and image data.

A gzip encoder is a useful example of what the compiler needs to know. Writing a chunk borrows the encoder. Finishing the stream can consume it. If two Elixir processes hold copies of the same handle, a successful finish through one copy must invalidate the other. [The compiler examples](/composition/#language-bindings-and-process-custody) follow that requirement into the runtime.

Each client keeps its guest running between calls. The Direct execution path serves one call at a time; an application that needs independent progress can start additional clients.

## When a call fails {#why-a-timeout-needs-more-than-a-retry}

Calling a foreign function involves a process boundary. A Python exception received by the caller is quite different from losing the connection before the reply arrives. The latter can leave an application unsure whether an operation took place, especially if the function writes to a file or database.

Snakepit distinguishes requests it refused before dispatch (`:rejected`), requests for which it received a terminal reply (`:completed`), and requests whose execution outcome remains `:unknown`. The generated bindings provide an outcome-returning form for callers that need this information. A completed reply can contain an error; an unknown outcome does not authorize an automatic retry.

## Local and remote clients {#where-sub-enters}

[Sub](/projects/sub/) supplies the native process management beneath Snakepit. Ordinarily the guest lives and dies with its original BEAM. The development implementation also supports independent clients: a new controller can reclaim an existing guest after a restart, or the guest can run behind an authenticated native agent on another host. The generated Elixir API stays the same. Recovery of the guest does not recreate a lost reply or make stale object handles valid again.

The next stage is to expand the binding compiler's coverage of real libraries and extend the Direct execution path to managed pools and distributed execution. Moving the authority for dispatch to another machine is separate work from running the guest there. [The execution model](/composition/execution/) works through a late reply and a change of controller.

## Source and examples {#sources-and-next-steps}

The [SnakeBridge repository](https://github.com/nshkrdotcom/snakebridge) contains the runnable Python and Rust examples. The [Snakepit repository](https://github.com/nshkrdotcom/snakepit) describes the execution and recovery contracts. Both projects are in development; their published Hex packages belong to earlier versions of the architecture.

Related reading: [Did the process actually die?](/blog/did-the-process-die/), the [ecosystem](/ecosystem/) and the [lab register](/lab/#project-tiers).
