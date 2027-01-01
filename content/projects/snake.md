---
title: "Snakepit and SnakeBridge: Python and Rust from Elixir"
title_accent: "Python and Rust from Elixir"
short_title: "Snakepit & SnakeBridge"
seo_title: "Snakepit and SnakeBridge: Python and Rust integration for Elixir"
description: "Generate Elixir bindings for Python and Rust libraries with SnakeBridge and run them in persistent local or remote processes through Snakepit."
type: projects
eyebrow: "PROJECT GUIDE · POLYGLOT RUNTIMES"
head_date: 2026-12-31
weight: 2
project_label: "ELIXIR + PYTHON + RUST"
home_summary: "Call Python and Rust libraries through generated Elixir functions and persistent guest processes."
schema_type: "TechArticle"
show_toc: true
---

[SnakeBridge](https://github.com/nshkrdotcom/snakebridge) brings Python and Rust libraries into Elixir applications without requiring application developers to write a bridge for every library. [Snakepit](https://github.com/nshkrdotcom/snakepit) runs the foreign code. A Python interpreter or a Rust executable can serve successive calls while the Elixir application goes about its own work.

Python and Rust use the same execution layer, whether the guest runs on the local machine or on another host. [Sub](/projects/sub/) can look after a guest the application launched. If the service is already running under somebody else's process, Snakepit can attach to it and leave that process alone.

## Generating an Elixir API {#the-binding-and-the-call}

A reviewed manifest picks the operations to expose from a library. SnakeBridge inspects the Python package or Rust crate and generates Elixir functions from that selection, along with the guest code needed to invoke them. For Python, the receiver comes from the descriptor, including static and class methods. For Rust, Cargo builds the generated dispatch code against the crate. Preparing the binding ahead of time leaves the running application free to concentrate on execution. A generated client needs only `snakebridge_runtime` and `snakepit_core`.

The repository contains two implementations of a Markdown renderer. One uses Python Markdown, the other uses the Rust crate `pulldown-cmark`. The application can use either library without writing its own serialization or transport code. Other examples cover JSON, gzip compression and image data.

A gzip encoder is a useful example of what the compiler needs to know. Writing a chunk borrows the encoder. Finishing the stream can consume it. If two Elixir processes hold copies of the same handle, a successful finish through one copy must invalidate the other. [The compiler examples](/composition/#language-bindings-and-process-custody) follow that requirement into the runtime.

Each client keeps its guest running between calls. An application that needs independent progress can start additional clients.

## When a call fails {#why-a-timeout-needs-more-than-a-retry}

Calling a foreign function involves a process boundary. A Python exception received by the caller is quite different from losing the connection before the reply arrives. The latter can leave an application unsure whether an operation took place, especially if the function writes to a file or database.

Snakepit distinguishes requests it refused before dispatch (`:rejected`), requests for which it received a terminal reply (`:completed`), and requests whose execution outcome remains `:unknown`. The generated bindings provide an outcome-returning form for callers that need this information. A completed reply can contain an error. An unknown outcome does not authorize an automatic retry. A timeout, a cancellation, or an acknowledged stop still leaves the far-end work unproven.

## Guests I own, and services I attach to {#where-sub-enters}

If I start the Python or Rust process myself, [Sub](/projects/sub/) can look after it, locally or on another host, tied to the BEAM or surviving a restart. If I attach to a service that is already running, Snakepit can talk to it. I do not acquire custody of that process, and I do not get the right to stop it.

The guest conversation uses guest protocol 4 over the PG3 codec. PG3 is the encoding. The protocol is what the two sides agree a call means. After a replacement host comes up, it can recover old custody in order to clean it up. It cannot adopt a dead application's session, recreate a lost reply, or make stale handles valid again.

[The execution model](/composition/execution/) works through a late reply and a change of controller.

## Source and development status {#sources-and-next-steps}

The [SnakeBridge](https://github.com/nshkrdotcom/snakebridge) and [Snakepit](https://github.com/nshkrdotcom/snakepit) repositories carry the coordinated `2.0.0` foundation source alongside [Sub](https://github.com/nshkrdotcom/sub). That tree is unreleased and still in qualification on Linux and signed Windows. Published Hex packages belong to earlier versions of the stack. Native target checks, Sub failure joins, saturation, two-host routes, and the blind FFI campaigns remain open.

Related reading: [Did the process actually die?](/blog/did-the-process-die/), the [ecosystem](/ecosystem/) and the [lab register](/lab/#project-tiers).
