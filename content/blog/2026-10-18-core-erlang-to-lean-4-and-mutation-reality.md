---
eyebrow: Engineering
field_note: true
reconstructed: "2026-12-27"
path_key: proof
title: "Core Erlang to Lean 4: Why Formal Proofs Still Need Mutation Controls"
date: 2026-10-18
draft: false
tags: ["elixir", "lean4", "formal-verification", "otp", "systems"]
description: "What we learned building hold_ledger, a working payment authorization ledger verified from Elixir through Core Erlang and Lean 4, and why cheap AI-generated proofs make specification fidelity more important, not less."
summary: "Exploring formal verification in Elixir with Lynx and Lean 4 through hold_ledger: AI lowers the cost of writing proof scripts, but only independent specs, property tests, and mutation controls keep the model honest."
---

Formal verification has historically been gated by proof-engineering labor. With modern coding agents able to iterate against a Lean 4 typechecker in seconds, the cost of producing compiling proof scripts drops sharply.

That change creates a new failure mode that is easy to miss if you celebrate the green checkmark too early: **AI makes proof syntax cheap, not specification fidelity**.

In October 2026, we built [`hold_ledger`](https://github.com/nshkrdotcom/hold_ledger) to test what formal verification actually looks like on a real, stateful Elixir/OTP system instead of a toy textbook function.

## The testbed: a payment authorization ledger

`hold_ledger` models a concrete domain where subtle state bugs cost real money: payment holds, captures, voids, idempotent retries, remaining-balance invariants, and crash recovery.

Using Elixir, Lynx (bridging Core Erlang semantics), and Lean 4, the repository provides runnable examples showing how to:

1. Express core ledger invariants formally in Lean 4 (no overdraft across holds and captures, conservation of balances, terminal state transitions that cannot resurrect expired holds).
2. Use coding agents to draft specifications, attempt proofs, and actively challenge whether a theorem statement is vacuous or weaker than intended.
3. Pair the formal model with an independent specification, StreamData-style property tests, and journaled OTP recovery in the actual Elixir runtime.

## Where proofs can still lie

Working through `hold_ledger` reinforced three practical rules that now show up across the rest of the lab:

- **A theorem is only as faithful as its abstraction boundary.** If the Lean model assumes atomic transitions while the Elixir process crashes between updating ETS and flushing a journal, the proof holds for a machine you are not running.
- **Mutation controls catch tautological specs.** If you intentionally break a balance check or double-capture guard in the implementation and your verification suite still passes, the specification missed the invariant.
- **Operational recovery still belongs to OTP.** Formal proofs clarify state-machine laws; supervised crash recovery, write-ahead journaling, and replayable tests prove the running node obeys them after a restart.

`hold_ledger` is an active open-source learning and verification prototype, not a turnkey compiler plugin. Its value is showing the full loop honestly: what a proof genuinely establishes, what sits outside the proof boundary, and how formal checks, property testing, and OTP durability reinforce one another.
