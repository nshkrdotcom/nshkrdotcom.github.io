---
title: "Copper fill and the dummy rotor"
title_accent: "dummy rotor"
short_title: "Stator Winding & QA"
display_title: "Copper fill and the <em>dummy rotor</em>"
eyebrow: "01 · ELECTROMECHANICS"
head_meta: "BLDC Stators · Surge & Ke Verification"
description: "Winding small-batch brushless stators is a fixture problem; proving turn-to-turn insulation and back-EMF symmetry before varnish is where small shops get stuck."
weight: 1
date: 2027-01-01
draft: false
---

A naked brushless stator sitting on an ESD mat has an awkward property. Until a permanent-magnet rotor spins inside it, the copper cannot generate a millivolt of natural back-EMF. Yet if you wait until final motor assembly, after lacing the end-turns, dipping the core in varnish, and baking it, a single nicked enamel turn deep in slot four turns the entire laminated stack and hours of winding labor into scrap metal.

That gap explains a good portion of the domestic bottleneck in small-batch actuators for robotics and unmanned aircraft. Overseas factories amortize dedicated automated transfer lines across fifty thousand units. A domestic team that needs forty custom frameless torque stators with high slot fill factor can machine housings and buy magnet wire tomorrow morning, then stall for months because nobody nearby can wind small runs and hand back a verified electrical sheet for each serial number.

## Four checks before the oven

If I were qualifying a freshly wound three-phase stator before a drop of varnish touched it, four measurements would decide whether it moves down the table.

**Kelvin DC resistance ($R_m$).** An ordinary two-wire multimeter reads lead and clip resistance right alongside the copper. On a low-turn drone or actuator winding measuring tens of milliohms, two alligator clips can hide a missing parallel strand or a cold termination weld. Four-wire Kelvin clips paired with an ambient thermistor normalize $R_m$ to $20\,^\circ\text{C}$ so Phase A, Phase B, and Phase C have to agree within tight bounds.

**Phase inductance ($L$ at 1 kHz / 10 kHz).** Measuring inductance across each phase checks magnetic symmetry around the teeth. An extra turn on one tooth or an asymmetric termination path shows up here before it ever becomes torque ripple or acoustic whine under field-oriented control.

**Dielectric withstand (hipot) to the iron.** Applying $2 V_{\text{rated}} + 1000\,\text{V}$ between the copper phases and the laminated steel core catches torn slot liners or wire pressed over a sharp end-lamination burr.

**Impulse surge comparison.** Hipot only checks copper-to-iron; it says nothing about two adjacent turns of magnet wire whose enamel got scuffed against each other while packing the last strand into a tight slot. Two shorted turns barely shift total DC resistance, then roast themselves to ash under PWM eddy currents. Discharging a fast-rise-time voltage impulse into Phase A and overlaying its damped LC ringing trace against Phases B and C reveals inter-turn weakness immediately: a shorted turn shifts the resonant frequency and collapses the ring-down envelope.

## Spinning a master rotor

Even after insulation and LCR balance pass, an engineer building a joint actuator cares about the torque constant $K_t$. In SI units, torque constant ($\text{N}\cdot\text{m}/\text{A}$) and back-EMF constant $K_e$ ($\text{V}\cdot\text{s}/\text{rad}$) are numerically identical:

$$K_t = K_e$$

To read $K_e$ on an unvarnished stator without pressing it into a finished housing, the bench uses a reference-rotor jig: a concentric spindle carrying a calibrated master permanent-magnet rotor driven at fixed RPM by a small servo motor. Drop the test stator into a locating collet around that spinning master rotor, capture all three open-circuit phase waveforms simultaneously on the scope, and a script running under [Sub](/projects/sub/) and [Snakepit](/projects/snake/) computes zero-crossing symmetry, harmonic distortion, and RMS $K_e$ in two seconds.

## The part a schematic doesn't solve

The electrical math is clean. The nuisance on a small-batch bench is mechanical variety: a 28 mm drone outrunner stator and an 85 mm hollow-shaft robotics stator share neither mounting bore nor lead pitch. Building one modular winding arbor and a quick-change pogo-pin clamshell fixture, complete with a physical lid interlock so nobody has fingers near the copper when the surge capacitor fires, is the real first milestone on this corner of the table.
