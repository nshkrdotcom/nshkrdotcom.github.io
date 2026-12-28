---
title: "The brain and the spine"
title_accent: "the spine"
date: 2026-04-11
slug: brain-and-spine
summary: "How Citadel and Jido Integration use a submission key to keep a retry from queuing a second job."
eyebrow: Design notebook
field_note: true
path_key: machine
reconstructed: "2026-12-27"
---

The [Postgres test for Jido Integration](https://github.com/nshkrdotcom/jido_integration/blob/64471ce95a0811f4609b7bea4b0d6a1032139fde/core/store_postgres/test/jido/integration/v2/store_postgres/submission_ledger_test.exs) calls the same function twice with the same arguments. The part I care about is the last line.

```elixir
assert {:ok, acceptance} = SubmissionLedger.accept_submission(invocation, [])
assert acceptance.status == :accepted

assert {:ok, duplicate} = SubmissionLedger.accept_submission(invocation, [])
assert duplicate.status == :duplicate
assert duplicate.submission_receipt_ref == acceptance.submission_receipt_ref
```

Both calls give the caller a reference to the same receipt. That's useful if the database commits the first transaction and the connection drops before the application gets the result.

On the April diagrams I used *brain* for Citadel, where a session keeps track of the work it has requested, and *spine* for Jido Integration, where that work enters the execution system. There's a small database problem at the point where the two meet. Each side can commit a transaction independently.

## What happens on restart

Take a command that runs for an hour. Citadel puts the request in its outbox, a table of submissions it still needs to send. The following times are an example.

| Time | Event |
| --- | --- |
| 10:00 | Citadel writes the outbox entry. |
| 10:01 | Jido records the submission in Postgres. |
| 10:02 | The command starts. |
| 10:30 | Citadel restarts with the entry still pending. |

At 10:30 the most useful thing Citadel can do is send the submission again. The second call in the test gives it the receipt it needs to mark the outbox entry complete. The command still has half an hour to run.

I'd originally tied the lifetime of the outbox entry to the result of the command. That would keep every long job on the retry list for as long as it ran. Separating the submission record from the execution history lets the two tables answer different queries. I can check for unsent work without having to ask a remote machine which processes are still running.

## What goes into the key

Citadel already has an identifier for each outbox entry. That number is local to Citadel. A recovery routine ought to be able to rebuild the outbox from the session history without changing the key Jido looks up in Postgres.

The test fixture shows what goes into the shared identity. Along with the tenant and session, it names the request, the selected step and the target. It also includes the identifier of the decision that authorized the operation. This last field matters if I deliberately run the same command twice. A new approval can distinguish the second run even when the text of the shell command is identical.

The two applications also need to encode those fields the same way. Here's a small example of the sort of thing that can go wrong in Elixir.

```elixir
%{scope: nil}
%{"scope" => nil}
```

One map uses an atom for the key and the other uses a string. The proposed encoding gives both the same JSON representation, with an explicit null. An empty map encodes differently. An encoder that drops fields with nil values would erase that distinction.

I'd like to keep a set of fixtures in the shared contracts and check the bytes each application produces against the same files. A round trip through one application's encoder and decoder can pass even if the other application uses a different convention.

## The limit of the test

The [Citadel bridge](https://github.com/nshkrdotcom/citadel/commit/0343249f4e6fa096180d06c740d142f633f3eab5) converts the execution request into the structure the [Jido ledger](https://github.com/nshkrdotcom/jido_integration/commit/64471ce95a0811f4609b7bea4b0d6a1032139fde) accepts. The test at the top starts with that structure already built.

The next test I'd run would include the bridge and interrupt the connection just after the Postgres commit. After restarting Citadel I'd check the receipt in its outbox against the original row in Postgres. To count how many times the command actually ran, I'd have the command write a line to a file on the execution host and check that file separately.
