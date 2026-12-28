---
seo_title: "Qwen and Phi: testing conditional-truth geometry"
description: "A cross-model experiment preserves an unexpected effect, related-example splits, and the boundary between a decodable signal and causal use."
eyebrow: Experiment
field_note: true
reconstructed: "2026-12-27"
path_key: model
draft: false
tags: ["research", "mech-interp", "pytorch", "safety", "benchmarks"]
title: "Two models and a minus sign"
title_accent: "a minus sign"
date: 2026-08-21
summary: "Qwen and Phi agreed on the direction of the first effect. I had predicted the other direction."
---

The first row of [the comparison](https://github.com/nshkrdotcom/gct/blob/main/REPORT_CROSS_MODEL.md) has two positive numbers. Qwen came in at 1.521 and Phi at 0.8897. Both intervals sit comfortably above zero.

I wish I'd written the subtraction the other way round. It would at least have taken me longer to see the problem.

The test compares how far an internal state moves when I change a nuisance detail with how far it moves when I change something that matters to the answer. I subtracted the second distance from the first. The theory needed a negative number.

Here are the intervals from the report. The sign convention is the same in both rows.

| Model | Nuisance displacement minus substantive displacement | 95% interval |
| --- | ---: | ---: |
| Qwen | 1.521 | 1.494 to 1.548 |
| Phi | 0.8897 | 0.8654 to 0.914 |

If the effect had come out very close to zero, I'd have wanted to know how small a difference the experiment could pick up. In this case the displacement I expected to be smaller was quite consistently the larger one. More examples drawn the same way might give me another decimal place on the size of the problem.

I can think of several ways to change the experiment. I could choose another layer or a different way to measure distance. I could also go through the examples and argue that some of the details I called nuisances matter to a model reading the prompt. That's a particularly interesting possibility. It would mean I was wrong about what I'd managed to hold constant.

I'd keep those examples for designing a follow-up. By the time I've read enough of them to settle on a new definition of a nuisance, I've had a good look at the answers.

## Keeping the examples together

The two runs used the same 12,600 examples drawn from 420 underlying worlds. That second count matters. If you train on one version of a little world and test on a close relative, the model can get credit for knowing the family. The split keeps relatives together.

This is the kind of bookkeeping I wanted from [mwb](https://github.com/nshkrdotcom/mwb) and [mil](https://github.com/nshkrdotcom/mil). When I go back to an experiment I want the examples and controls that made the figure, along with the claim I was willing to make before I saw it.

A later row, H5, gives me something to follow up. A decoder could recover a signal from Phi under that test. The result didn't carry over to Qwen. I can try changing the signal and watching what happens to the answer. For a smaller problem where I know in advance which features matter, I have [superposition_zoo](https://github.com/nshkrdotcom/superposition_zoo), [attention_lab](https://github.com/nshkrdotcom/attention_lab) and [architecture_mechanics](https://github.com/nshkrdotcom/architecture_mechanics).

The first row stays in the report.
