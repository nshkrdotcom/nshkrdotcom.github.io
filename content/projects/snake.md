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

[SnakeBridge](https://github.com/nshkrdotcom/snakebridge) brings Python and Rust libraries into Elixir applications without asking developers to write a bridge by hand for each library. [Snakepit](https://github.com/nshkrdotcom/snakepit) runs the foreign code. A Python interpreter or a Rust executable can stay up across calls while the Elixir application goes about its own work.

In the current foundation revision, SnakeBridge handles library inspection and generated Elixir APIs, Snakepit owns call admission and the guest protocol (guest protocol 4 over the PG3 codec), and [Sub](/projects/sub/) supplies optional process custody when the application launches the guest itself.

## Generating an Elixir API {#the-binding-and-the-call}

A reviewed manifest picks the functions to expose from a library. SnakeBridge inspects the Python package (using descriptor-based receiver discovery) or Rust crate and generates an Elixir module alongside a table of approved operations. For Rust, Cargo builds the generated dispatch code against the crate. Authoring tools stay out of the call path; a generated client needs only `snakebridge_runtime` and `snakepit_core`.

The repository includes paired Python and Rust examples for Markdown (`markdown` and `pulldown-cmark`), JSON, bounded decompression, and PNG output, along with offline HTTP and Rust regex checks.

A gzip encoder is a useful example of what the compiler needs to track. Writing a chunk borrows the encoder. Finishing the stream can consume it. If two Elixir processes hold copies of the same handle, a successful finish through one copy must invalidate the other. [The compiler examples](/composition/#language-bindings-and-process-custody) follow that requirement into the runtime.

## When a call fails {#why-a-timeout-needs-more-than-a-retry}

Calling a foreign function crosses a process boundary. A Python exception coming back to the caller is quite different from losing the connection before a reply arrives. The latter can leave an application unsure whether a file write or database change already happened.

Snakepit splits its runtime across six packages (`snakepit_core`, `snakepit`, `snakepit_pool`, `snakepit_runtime`, `snakepit_sub`, and `snakepit_sub_ind`) and keeps one serial admission authority per client lane. It distinguishes requests refused before dispatch (`:rejected`), requests that received a correlated terminal reply (`:completed`), and requests whose outcome remains `:unknown`. A completed reply can still carry a foreign error; an unknown outcome never authorizes an automatic retry. A timeout, cancellation, replacement, or acknowledged stop does not prove the remote work stopped or rolled back.

## Owned guests, attached endpoints, and Sub {#where-sub-enters}

Snakepit separates owned guests (`Worker.Guest`) from attached endpoints (`Worker.Endpoint`). When an application launches its own Python or Rust process, [Sub](/projects/sub/) can look after that process locally or on another host, tied to the BEAM or surviving restarts. When an application connects to an independently operated PG3 service, the attached path talks to it without Sub custody or any right to stop its process.

Custody, interaction (managed, custody-only, or hybrid), and carrier (stdio, local IPC, or direct mTLS) can be chosen independently. Successor recovery is cleanup-only: a replacement host can recover old custody to clean it up, but it cannot adopt a dead application's SDK session, recreate a lost reply, or make stale handles valid again.

## Source and development status {#sources-and-next-steps}

The [SnakeBridge](https://github.com/nshkrdotcom/snakebridge) and [Snakepit](https://github.com/nshkrdotcom/snakepit) repositories carry the coordinated `2.0.0` foundation source alongside [Sub](https://github.com/nshkrdotcom/sub). That tree is active development source still under qualification on Linux and signed Windows, and has not been published. Existing Hex packages belong to earlier versions of the stack; native target checks, Sub failure joins, saturation, two-host routes, and blind FFI campaigns remain open.

Related reading: [Did the process actually die?](/blog/did-the-process-die/), [The execution model](/composition/execution/), the [ecosystem](/ecosystem/), and the [lab register](/lab/#project-tiers).
