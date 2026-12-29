---
title: "Scientific computing on the BEAM"
title_accent: "on the BEAM"
short_title: "Scientific computing on the BEAM"
description: "A paired comparison with a missing answer, a duplicate and a change of scorer. What should a research installation keep?"
date: 2026-12-28
eyebrow: "TECHNICAL PAPER · 05"
outputs: [HTML, Markdown]
schema_type: "TechArticle"
show_toc: true
---

Twenty-four responses came back for twenty-four requests. One question is missing.

In this invented example I sent twelve questions to each of two models. Model B returned question nine twice and never answered question seven. The duplicate has the same attempt ID and the same bytes. I can discard one copy for scoring. I'd keep the delivery record for whoever is looking after the queue.

## A result that changes with the denominator

Here are all the scores. Each position is a question, starting at one. A correct answer earns one point.

```text
A   1 1 0 1 1 0 1 1 0 1 1 0
B   1 0 1 1 1 0 ? 1 1 1 1 0
```

A scored eight out of twelve. B scored eight out of eleven observed answers. Restrict the comparison to the eleven questions both answered and A loses a point. B now leads by one. Assign a zero to the missing response and the models tie.

Which result do I want? If I'm measuring how often a user got a correct answer within ten seconds, a timeout may well count as a failure. If I'm studying the effect of changing a prompt on the answers the models produce, I'd like to know why one observation disappeared. I might have to repeat the experiment. I'd settle the rule before opening the score file.

For the complete pairs, B won on questions three and nine and lost on two. Eight pairs tied. Those three disagreements tell me where to start reading. They'd be hard to recover from two averages.

## What I'd store

Start with a manifest of expected observations. Each names a sample, condition, model revision and replicate. A replicate is a deliberate extra draw. A retry is another attempt to obtain a draw already in the plan.

Keep separate records of attempts, returned artifacts and accepted observations. A retry that incurred a second charge belongs in the cost calculation even when it contributes nothing to the sample size. If two attempts return different valid answers, a rule like “first durably accepted answer” needs an ordering the study can reconstruct. Choosing the better answer after scoring would introduce a particularly quiet bias.

A corrected scorer produces a new set of scores against the same response artifacts. A corrected prompt requires new responses for the affected conditions. A change to a plotting label should require neither. I'd like a research installation to be able to tell the difference before it rents a machine.

## An actual comparison

In [Geometry of Conditional Truth](https://github.com/nshkrdotcom/gct/blob/main/REPORT_CROSS_MODEL.md), Qwen and Phi shared 12,600 sample IDs in 420 groups. A group collects variants of the same underlying world. Keeping the group assignments matters when estimating uncertainty. Thirty variants of one world have a great deal in common.

One prediction concerned how far a representation moved after a nuisance change compared with a substantive change. The recorded statistic subtracts substantive displacement from nuisance displacement. The prediction wanted a negative value. The estimates were positive for both families, 1.521 for Qwen and 0.8897 for Phi.

Another test, H5, supported decoding a residual in Phi alone. The report preserves aggregate probe results for that endpoint. It lacks the per-row predictions required for the paired comparison used elsewhere. I can put the two estimates side by side. I can't recover the missing pairing by joining the sample manifests.

That's a design constraint I'd carry into the next study. Work backward from the proposed analysis to the intermediate artifacts it requires, then check that the site is allowed to retain them. If the predictions have to remain at the site, perhaps the paired calculation can run there too.

## During training

A training run gives the same problem a longer memory. Imagine restoring the weights at step 800 with the data reader at step 900. The job can look healthy for days while quietly skipping a hundred steps of examples.

For a resumable run I'd ask the training library to describe a consistent checkpoint. It may include optimizer moments, scheduler state, random generators, the sampler's position and the mapping of shards to workers. Publish the manifest only after every required part is available. Keep the previous complete manifest while the new one is being assembled.

I'd test the restoration by interrupting a small deterministic run between the last two shard writes. Restore and compare the next sample IDs and updates with an uninterrupted reference. For a nondeterministic kernel I'd document the numerical tolerance and still compare the sample identities exactly. A tolerance on the loss can't tell me which examples went missing.

## What belongs in Elixir

I'd use the BEAM for admitting a run, arranging work at the site, recording checkpoint publication and keeping track of which results still owe us an explanation. Leave tensor operations and communication among training ranks in the numerical runtime. A placement request might describe a group of devices that must become available together. An individual gradient update need never visit the scheduler.

The first North Shore AI library I'd try against that arrangement is a scorer with a plain function call. Run it against the twelve examples above in a fresh process, then against the saved responses from a managed run. Diff the per-question results. If the two disagree I'll want to debug the function with the same small file I started with.

[The Grand Composition · All six papers](/composition/#follow-the-evidence)
