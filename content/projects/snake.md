---
title: "Snakepit and SnakeBridge: Python and Rust from Elixir"
title_accent: "Python and Rust from Elixir"
short_title: "Snakepit & SnakeBridge"
seo_title: "Snakepit and SnakeBridge: generated Python and Rust bindings for Elixir"
description: "Generate Elixir bindings for Python packages and Rust crates with SnakeBridge, and run them in persistent local or remote guests through Snakepit."
type: projects
eyebrow: "PROJECT GUIDE · POLYGLOT RUNTIMES"
head_date: 2027-01-01
weight: 2
project_label: "ELIXIR + PYTHON + RUST"
home_summary: "Call Python and Rust libraries through generated Elixir functions and persistent guest processes."
schema_type: "TechArticle"
show_toc: true
---

Pick up the persistent Python model server from the end of the [Sub guide](/projects/sub/#evidence-from-the-lab). Sub keeps that process alive across BEAM restarts, captures its diagnostics, and cleans up its process tree when the lease ends. It knows nothing about Python functions, Rust types, object handles, or whether an interrupted call wrote to disk.

[SnakeBridge](https://github.com/nshkrdotcom/snakebridge) inspects a Python package or Rust crate at build time from a reviewed manifest and generates an Elixir module plus guest dispatch code. [Snakepit](https://github.com/nshkrdotcom/snakepit) runs the persistent conversation at run time, locally or remotely, over standard pipes, local IPC, or mutual TLS 1.3.

## One interface, two languages {#one-application-two-languages}

In [`examples/render.ex`](https://github.com/nshkrdotcom/snakebridge/blob/main/examples/render.ex), the same driver renders Markdown through Python `markdown` and Rust `pulldown-cmark`. Switching languages, hosts, or carriers changes the deployment profile while keeping the generated call shape fixed:

{{< exhibit "snake-compare" >}}

An application can also attach over mutual TLS to an external Python or Rust service it did not launch. Snakepit runs the same session rules without acquiring Sub custody or claiming permission to stop the remote process.

## Persistent values and handles {#scoped-handles}

Small values copy cleanly across PG3 frames. Libraries that hold mutable state across calls (compressors, decoded images, HTTP clients, compiled regular expressions) live inside explicit scopes (`open_scope/2` and `close_scope/1`).

Generated bindings distinguish operations that borrow a handle from operations that consume it. In [`examples/render.ex`](https://github.com/nshkrdotcom/snakebridge/blob/main/examples/render.ex), writing bytes to Rust's `flate2` gzip encoder borrows it, while finishing the stream consumes it and invalidates any remaining Elixir alias:

```elixir
{:ok, scope} = SnakeBridge.Runtime.open_scope(ctx, "media-rust")
scoped = %{ctx | scope: scope}

{:ok, level} = RustExamples.compression_new(scoped, 6)
{:ok, enc} = RustExamples.gz_encoder_new(scoped, %Bytes{data: <<>>}, level)
{:ok, nil} = RustExamples.gz_encoder_write_all(scoped, enc, %Bytes{data: payload})
{:ok, %Bytes{data: gz}} = RustExamples.gz_encoder_finish(scoped, enc)

%{status: :rejected, error: %{code: :stale_handle}} =
  RustExamples.gz_encoder_write_all_outcome(scoped, enc, %Bytes{data: <<>>})
```

Reclaiming an `Independent` OS process through Sub after a controller crash does not restore the old SDK session or revive its handles.

## Three answers to a failed call {#three-outcomes}

Every generated function has an `_outcome` form. Raising an exception inside Python `orjson` on bad JSON tells you execution completed cleanly. Losing the connection before a reply returns tells you delivery or execution may have happened, so Snakepit refuses to replay it behind your back:

{{< exhibit "snake-outcomes" >}}

## Streaming boundaries {#streaming-boundaries}

Sub already streams megabytes of process output under bounded backpressure. Above it, Snakepit currently runs one request-response call at a time per guest client, and SnakeBridge advances Python iterators item by item through `SnakeBridge.next/2`:

| Capability | Sub | Snakepit & SnakeBridge |
| --- | --- | --- |
| Incremental process stdio & backpressure | Implemented (`stream!/2`, `reduce/4`) | Uses Sub when managed `stdio` is selected |
| Recoverable output cursors across takeover | Implemented | Separate from application RPC |
| Direct local IPC and mutual TLS 1.3 | Custody-only & Hybrid modes | Implemented |
| Hybrid diagnostic capture | Granular selection supported | Adapter drains `stderr` internally; consumer API open |
| Foreign iterators | Not applicable | `SnakeBridge.next/2` implemented; Elixir `Enumerable`, batch pulls & Rust iterators open |
| Streaming tokens / progress within one call | Not applicable | Future protocol work |

## Evidence and source {#evidence-from-the-lab}

The coordinated `2.0.0` trees on `main` in [Snakepit](https://github.com/nshkrdotcom/snakepit) and [SnakeBridge](https://github.com/nshkrdotcom/snakebridge) are unreleased foundation source (published Hex packages belong to `1.x`). Development checks through **January 1, 2027** are recorded in [`qualification.md`](https://github.com/nshkrdotcom/docs/blob/main/snake-v2-architecture/qualification.md):

| Demonstration | Recorded result |
| --- | --- |
| Execution matrix across Linux and signed Windows | 48 Python and Rust runs across all 12 demonstrated Sub configurations, plus 20 direct cross-host mTLS cases |
| PG3 binary codec & three-way differential checks | 1,728 cases across Elixir, Python, and Rust with matching SHA-256 digests; 7 MiB frame rejected under 64 KiB RAM |
| Lost reply after recorded external effect | Settled as `:unknown`; replacement call completed leaving one recorded effect |
| Attached external mTLS services without Sub | Refused malformed spans on healthy sessions; failed finalizer preserved copied result and quarantined endpoint |
| Unexposed library discovery batches | Experimental: Python Batch 1 passed (`18/20` positives, `10/10` refusals, `0` hard failures); Batch 2 recorded Python `17/20` (`9/10` refusals, `1` hard failure) and Rust `14/20` (`8/10` refusals, `2` hard failures) |

Automatic binding discovery for unfamiliar packages remains experimental while two-batch qualification continues; the 48-combination execution runtime stands independently. See [Sub](/projects/sub/), [The execution model](/composition/execution/), and the [ecosystem map](/ecosystem/).
