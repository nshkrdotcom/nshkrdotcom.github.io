---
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

There's another test I still want in Elixir. Kill the owner after it has answered yes, recover the ledger from its journal and ask for the balance. I want to see where those hundred units spent the night.
