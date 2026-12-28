---
eyebrow: Engineering
field_note: true
reconstructed: "2026-12-27"
path_key: proof
draft: false
tags: ["elixir", "webrtc", "healthcare", "security", "beam"]
title: "Which copy did you hear?"
title_accent: "Which copy"
date: 2026-11-24
summary: "A live audio feed and a recording can disagree. An Elixir audit has its own version of the problem."
---

Imagine listening to a remote microphone when the network drops a packet. The player has a deadline. It can fill the gap and carry on. A minute later you may have a hard time pointing to the spot where it happened.

I'd like the recording software to have a much better memory for that spot than the listener does.

In [med_ex](https://github.com/nshkrdotcom/med_ex) I'm experimenting with keeping the captured samples separate from the WebRTC audio somebody hears live. With a 48 kHz source I can ask which samples I received and account for gaps. Playing back the output of the Opus decoder answers a different question.

[med_fabric](https://github.com/nshkrdotcom/med_fabric) takes that work toward a device interface and a FHIR record. In the document prototypes, [medlum](https://github.com/nshkrdotcom/medlum) and [medlum_lab](https://github.com/nshkrdotcom/medlum_lab), I'd like a reviewer to be able to go from a sentence in a generated report straight to the page it came from. These are experiments. A proposed summary still needs review.

## Back at the compiler

I also started [beam_audit](https://github.com/nshkrdotcom/beam_audit) this week. An Elixir macro can put a whole function into a module in exchange for one unassuming line of source. A reviewer looking for that function by name could read the file from top to bottom and miss it.

If compiled artifacts are available, I want the report to say which ones the tool examined. If all I gave it was source, I'd like to know that before I spend the afternoon trying to reproduce a finding in a different build.
