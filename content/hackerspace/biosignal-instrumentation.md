---
title: "Fifty-one kilohms of mismatch at sixty hertz"
title_accent: "sixty hertz"
short_title: "Biopotential Front-Ends"
display_title: "Fifty-one kilohms of mismatch at <em>sixty hertz</em>"
eyebrow: "04 · INSTRUMENTATION"
head_meta: "CMRR · IEC 60601 Leakage · MedEx"
description: "Why microvolt biopotential and precision sensor front-ends live in a tug-of-war between common-mode mains hum, electrode imbalance, and single-fault leakage limits."
weight: 4
date: 2027-01-01
draft: false
---

In [MedEx](https://github.com/nshkrdotcom/med_ex) and [Med Fabric](https://github.com/nshkrdotcom/med_fabric), I spent months making sure that once samples cross into software, nothing downstream can quietly corrupt the record. Browser audio bypasses DSP in a raw 48 kHz PCM16LE `AudioWorklet`, writes atomically with a SHA-256 digest, and isolates the live WebRTC preview so a codec crash leaves the clinical capture untouched.

All of that custody starts one step too late if the analog front-end handed you garbage on the wire.

Consider what happens before a 24-bit delta-sigma converter like an ADS1299 ever clocks a bit out over SPI. Room wiring couples 60 Hz displacement currents into any human body or wet environmental probe nearby. If two skin electrodes or sensor leads had identical contact impedance, a differential amplifier with high common-mode rejection would cancel that 60 Hz voltage cleanly. In reality, one contact is slightly drier or looser than the other. Standard biopotential bench verification models that asymmetry directly by placing a $51\,\text{k}\Omega$ resistor in parallel with $47\,\text{nF}$ in series with a single input lead, because impedance mismatch ($\Delta Z$) converts common-mode room hum straight into a differential error voltage right on top of a twenty-microvolt physiological signal:

$$V_{\text{diff}} \approx V_{\text{CM}} \cdot \frac{\Delta Z}{Z_{\text{in}}}$$

## The safety resistor that steals your loop gain

The classic analog answer is a Right-Leg Drive (bias) loop: sense the average common-mode voltage across the inputs, invert and amplify it, and feed it back to cancel $V_{\text{CM}}$ before it reaches the PGA.

Then patient-safety physics enters the schematic. Under IEC 60601 single-fault leakage limits, you cannot tie an op-amp output directly to a person with a low-value resistor; if an internal rail faults, patient auxiliary current must stay strictly bounded. Put a large current-limiting resistor ($100\,\text{k}\Omega$ and up) in series with that bias lead to satisfy fault safety, and you cut the feedback loop's gain while interacting with cable capacitance to erode phase margin, turning a hum-canceling loop into a 60 Hz ring or high-frequency instability.

You cannot debug that trade-off in a SPICE window alone, and you definitely cannot debug it plugged into a mains-grounded laptop USB port whose shield current ruins the isolation barrier you are trying to measure.

## What the analog bench has to prove

Moving [MedEx](https://github.com/nshkrdotcom/med_ex) off browser microphones and onto custom open-source sensor boards means proving the analog boundary first. Battery-backed or reinforced-isolated DC-DC stages have to be checked for stray barrier capacitance and switching ripple before an ADC ever mounts to the copper.

In front of the inputs sits a shielded passive test box switchable between balanced leads and the $51\,\text{k}\Omega \parallel 47\,\text{nF}$ mismatch network, driven by a floating 60 Hz common-mode source so CMRR ($20 \log_{10}$) gets recorded under worst-case asymmetry rather than datasheet-ideal shorted pins. From there, raw SPI frames stream off the isolated microcontroller straight into [MedEx](https://github.com/nshkrdotcom/med_ex), committing calibration sweeps and noise-floor FFTs alongside the exact board revision that produced them, following the same null-control discipline used in [CGL](https://github.com/nshkrdotcom/cgl) and [GCT](https://github.com/nshkrdotcom/gct).

Open-source lab and biosignal boards often publish KiCad files without publishing a single honest noise-floor or imbalance plot. The board is half the instrument; the signed calibration sweep is the other half.
