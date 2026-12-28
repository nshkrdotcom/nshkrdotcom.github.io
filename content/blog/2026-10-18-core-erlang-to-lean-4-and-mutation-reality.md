---
seo_title: "Testing Elixir ledger properties with Lean 4"
description: "A payment-ledger mutation study using Core Erlang and Lean 4 to distinguish balance invariants, admission laws, and runtime recovery."
eyebrow: Engineering
field_note: true
reconstructed: "2026-12-27"
path_key: proof
draft: false
tags: ["elixir", "lean4", "formal-verification", "otp", "systems"]
title: "The ledger that could say no to everybody"
title_accent: "say no"
date: 2026-10-24
summary: "A one-character change in an Elixir payment ledger tests what the Lean proof promises."
---

Give the ledger 100 units and room for one hold. Ask it to reserve 100.

I expect a yes. I can prove quite a few reassuring things about a ledger that says no.

It never spends more than it has. Its balances add up. Run the request a second time and you get exactly the same answer. You could keep it in business for years without moving a penny.

## Mutant four

In [hold_ledger](https://github.com/nshkrdotcom/hold_ledger) I've kept a patch called [exact fit](https://github.com/nshkrdotcom/hold_ledger/tree/main/mutants/04_exact_fit). It makes the check for available funds strict. A request for 99 slips through. A request for the last hundred fails.

The patch changes the Elixir implementation alone. Leave the specification where it is. The law I need says that a request meeting both limits exactly must be admitted. For the example above, I expect to find hold 11 in the reserved state with all 100 units against it.

I'm using Lynx to work with Core Erlang and Lean 4 to check the laws. First the unchanged program has to pass. Otherwise a failure after applying the patch tells me very little about which change the proof caught.

## Mutant five

[The next patch](https://github.com/nshkrdotcom/hold_ledger/tree/main/mutants/05_always_reject) gives me the ledger in the opening paragraph. It turns down every eligible request. The example in its directory starts with 1,000 units available and room for three holds. Request 22 asks for 100. There's plenty of room in both columns.

Put the two examples side by side and you can see what a passing test is worth.

| Request | Original | Strict limit | Always refuse |
| --- | --- | --- | --- |
| 100 out of 1,000 | Admit | Admit | Refuse |
| 100 out of 100 | Admit | Refuse | Refuse |

The first example distinguishes a service that does some work from one that does none. It would let the strict check through. For a property test I'd deliberately generate amounts right at the available balance. Drawing the amount and the balance independently from a wide range is an expensive way to meet the equality case.

I keep the patches in separate directories so I can apply one at a time to a clean copy. If the exact-fit patch fails to compile, for instance, I have a broken patch. To credit a particular law with finding the error, I need the changed program to get far enough for that law to be checked.

And there's a limit to what I'm asking Lean to do here. The calculation takes a state and an event and gives me a new state. A running service still has to get that state onto disk.

There's another test I still want in Elixir. Kill the owner after it has answered yes, recover the ledger from its journal and ask for the balance. I want to see where those hundred units spent the night.
