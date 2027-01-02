---
title: "Where the kinetic energy goes when the battery leaves"
title_accent: "when the battery leaves"
short_title: "Power Stages & BMS"
display_title: "Where the kinetic energy goes <em>when the battery leaves</em>"
eyebrow: "02 · POWER ELECTRONICS"
head_meta: "FOC Bridges · Regen Spikes · Precharge"
description: "An ESC braking a heavy rotor and a battery management system protecting a high cell can each obey their own rules and still blow the DC bus between them."
weight: 2
date: 2027-01-01
draft: false
---

Picture two boards wired across the same forty-eight-volt bus, each doing the exact job its author intended.

Downstream, a field-oriented motor controller commands negative torque to decelerate a spinning load. The motor becomes a generator and pushes current backward onto the DC link. Upstream, a battery management system notices one cell crossing its over-voltage threshold (perhaps nudged over the line by that very braking current) and opens its discharge MOSFETs to protect the pack.

In [software](/blog/did-the-process-die/), closing your end of a socket does not stop work already in flight on the far host. On a copper bus, opening the battery switch leaves the rotor's kinetic energy nowhere to go except the ESC's bulk input capacitors. Bus voltage climbs according to $\Delta E = \frac{1}{2} C (V_{\text{peak}}^2 - V_0^2)$, accompanied by an $L \frac{di}{dt}$ transient across the opening BMS switches. Four milliseconds later, whichever silicon along that rail has the lowest breakdown margin, whether the inverter half-bridge or the BMS FET bank, fails short.

Most off-the-shelf speed controllers and pack protectors arrive with glossy continuous-amp ratings and almost no public evidence of how they behave when their state machines collide.

## Three corners to probe without a live pack

Testing destructive corners on a charged lithium pack is an expensive way to make smoke. A bench setup lets you drive those exact transitions repeatedly at bounded energy.

### Gate dead-time under thermal drift

When the high-side and low-side MOSFETs of one inverter phase conduct at the same instant, the bridge places a near-zero-ohm short across the DC link. Firmware prevents shoot-through by inserting dead-time (typically 200 to 500 nanoseconds) between turning one switch off and turning its partner on. Bring the DC rail up at 18 V on a current-limited bench supply set to 1.5 A, hang isolated differential probes across both gates of Phase A, and watch the turn-off tail as the board warms up under load. If EMI on a poorly routed gate trace kicks a switch back toward threshold during its partner's turn-on edge, you want to see it at 1.5 A on a graticule rather than at 80 A in the field.

### Precharge timeout against a greedy controller

Connecting discharged low-ESR bulk capacitors directly to a battery welds contactors. A precharge path eases bus voltage up through a power resistor before closing the main switch, expecting a clean $RC$ exponential curve up past 90% of pack voltage. The trap appears when an ESC's logic regulator wakes up halfway up that ramp and begins drawing current, or when a downstream phase is already shorted. A poorly written BMS keeps the precharge resistor connected until it desolders itself from the PCB. Logging $V_{\text{cap}}(t)$ alongside a thermal camera trace immediately separates a disciplined timeout state machine from an optimistic timer.

### Tripping the bus during simulated regen

Instead of risking a battery during braking tests, a programmable DC source paired with an electronic load and a solid-state relay array can mimic an abrupt BMS disconnect while current is flowing backward onto the rail. Watching $V_{\text{bus}}$ with a single-shot trigger set five volts above nominal tells you whether an active brake-chopper resistor clamps the surge in time, or whether TVS diodes are being asked to swallow joules they were never sized for.

## Why host custody belongs on the power bench

Automating load sweeps and fault-injection schedules is where [Sub](/projects/sub/) steps directly off the whiteboard. If the script coordinating a thermal soak crashes or loses its USB serial handle mid-step, an orphaned electronic load or stuck relay cannot be left humming on its own. Running the bench sequencer under a native process guardian with a hardware watchdog relay means a dead controller drops excitation to zero before anything smells like hot epoxy.
