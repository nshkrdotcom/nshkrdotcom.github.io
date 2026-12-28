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

It's called stitching. I like the name because it leaves room for a bad fit.

## A small embarrassment on paper

The review of the design caught an extra transpose. The routine that factors the matrix already hands back the right-hand factor turned on its side. The proposed code turned it again.

I'd like the first test to use two layers of different widths. With square matrices the dimensions can look perfectly respectable while the calculation goes off in the wrong direction.

If the stitched pair does work, there's still the translation to account for. Give the translator enough freedom and it might learn the task itself. I'll want to know how well it does when I scramble the pairings.
