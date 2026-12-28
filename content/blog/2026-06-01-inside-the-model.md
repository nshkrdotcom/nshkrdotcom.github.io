---
title: "Why I started looking inside the models"
title_accent: "inside the models"
date: 2026-06-01
slug: inside-the-model
summary: "A proposed experiment in passing a thought from one model to another has a fairly unforgiving bit of arithmetic."
eyebrow: Design notebook
field_note: true
path_key: model
reconstructed: "2026-12-27"
---

I've spent weeks asking what a program should let a model do. This morning's notes are full of matrices.

The change of subject came by way of Crucible. Once I could take a reading from a layer of a network I wanted to know whether anything downstream actually used the part I'd picked out. You can get a lovely plot out of something the model could do perfectly well without.

One experiment on the list goes a little further. Run the same examples through two networks. Stop each at a layer somewhere in the middle. Learn a translation from the numbers in the first network to the numbers the second one expects. Then let the back half of the second network finish the job.

The name for this experiment is model stitching.

## Where to cut

The example in the design uses a source layer 2,048 numbers wide and a destination 3,072 wide. Think of a row in a spreadsheet for every position I want to compare. On the left I have the first model's numbers. On the right I've pasted the second model's numbers for the same place in the same passage.

“Same place” needs some care. Imagine that one tokenizer splits a surname into three pieces and the other keeps it whole. By the end of the paragraph, row 80 on the left might be several words ahead of row 80 on the right. A very good translation of that spreadsheet would be quite a strange experimental result.

For a first test I'd take short passages and mark the ends of complete words where the two tokenizations line up. Record the offsets in the original text so I can go back to a row and read what both models had seen by then. Keep a few whole passages out of the fitting step.

The translation gets a limited number of directions to work with. Turn that number down and I can ask how much of the first model's state the second one needs to finish a particular task. Turn it up and the translator has room to memorize more peculiarities of the examples I gave it.

## Checking the matrix dimensions

The review of the design caught an extra transpose. The routine that factors the matrix already hands back the right-hand factor turned on its side. The proposed code turned it again.

I'd like the first test to use two layers of different widths. With square matrices the dimensions can look perfectly respectable while the calculation goes off in the wrong direction.

There's a smaller calculation I'd do by hand before loading either model. Make up three points on a sheet of graph paper. Shift the origin, turn the paper a quarter turn and write down the new coordinates. I know where a fourth point should land. It's an easy way to check which way the fitted map goes and whether I remembered to put the average back after centering the points.

I'd also run the back half of the destination model on its own saved activations. That should reproduce its ordinary answer. If simply taking the numbers out and putting them back changes the prediction, the next place to look is my instrumentation.

If the stitched pair does work, there's still the translation to account for. Give the translator enough freedom and it might learn the task itself. I'll want to know how well it does when I scramble the pairings.
