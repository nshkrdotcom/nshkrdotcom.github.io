---
seo_title: "A room with an isolation transformer"
description: "Opening up the physical bench notes behind NSHkr: how one coastal instrument table connects process custody, atomic capture, and six hardware problems."
title: "A room with an isolation transformer"
title_accent: "isolation transformer"
date: 2027-01-01
slug: a-room-with-an-isolation-transformer
summary: "A laptop fits in a backpack and an isolation transformer doesn't. I am opening up the hardware half of the lab on the site across six physical bench studies."
eyebrow: Notebook
field_note: true
path_key: machine
---

The letters in `nshkr.com` (pronounced "nish-ker," `/ˈnɪʃ.kər/`) stand for North Shore Hackerspace. Up to now the public pages here have mostly shown the software half of the work (supervision trees, native process guardians, formal ledgers, and interpretability harnesses) while the hardware notebook stayed offline. I am opening that half of the lab up on the site.

When you only publish from a laptop, you show the problems where one machine can supply its own faults. You pull the plug on a worker process and check whether [Sub](/projects/sub/) and [Snakepit](/projects/snake/) still agree on who owns the child. You kill a WebRTC preview encoder mid-sentence and verify that [MedEx](https://github.com/nshkrdotcom/med_ex) and [Med Fabric](https://github.com/nshkrdotcom/med_fabric) finish committing their 48 kHz capture cleanly. You drop the reply from a simulated payment processor in [Hold Ledger](https://github.com/nshkrdotcom/hold_ledger) and force the recovery path to admit what it cannot know.

A simulator eventually runs out of faults it knows how to invent.

## Older habits

Software was never the whole trade for me, even when it paid the rent. I typed in my first code at six on a TI-99/4A from a computer programming magazine, then moved to an IBM PC/XT where getting a line across the screen meant writing the graphics routines myself in BASIC. Not long after that came a broken Tektronix oscilloscope whose horizontal sweep never quite locked, paired with a vacuum-tube HF transceiver where tracing the signal chain from the oscillator through the IF cans to the pi-network final taught me both stage gain and why you keep one hand off a live chassis.

In my late teens and twenties the work was physical before it was abstract. I diagnosed, repaired, and calibrated pro-audio analog hardware, spending hours in front of two-inch multitrack tape machines aligning head azimuth, setting bias and reference fluxivity against an MRL calibration tape, and tracking capstan speed drift down to dried-out aluminum electrolytics on a servo card. When I started BSEE coursework, the plan was robotics and signal hardware. Touring in a band and cutting a record pulled me sideways into the music business; when that chapter closed abruptly, it took nerve to walk away from old stages and rebuild a technical life from scratch.

Years later I helped start one of the early hackerspaces out here. Running a physical room on an island teaches you an economic lesson very quickly. When 2,500 miles of ocean sit between your table and the nearest parts distributor, a shared bench with a decent scope, hot-air rework and a drawer of passives changes what people attempt on a Tuesday afternoon. You stop throwing away machinery for want of a forty-cent part, and you stop treating hardware as sealed weather that arrives in a cardboard box from somewhere else.

## Six reasons to clear a table

I don't want to buy test gear just to have green traces glowing in the corner of a room. And I am skeptical of picking one narrow hardware product out of thin air before I've put probes on copper and found out where the real friction sits.

What I care about is one compact, well-chosen instrument bench in a rural North Shore industrial bay inside Hawaiʻi's Enterprise Zone. With an oscilloscope, LCR bridge, programmable DC supply and electronic load, vector network analyzer, stereo microscope, winding arbor, and a Linux host running [Sub](/projects/sub/) over the test relays, that single table can take on six concrete problems:

- [Winding small-batch brushless stators](/hackerspace/motor-winding/) and testing turn-to-turn insulation and back-EMF symmetry on a reference rotor before varnish locks in a hidden short.
- [Driving motor power stages and battery switches](/hackerspace/power-electronics/) into the regenerative-braking and precharge corners that burn MOSFETs when two boards disagree about shutting down.
- [Measuring VHF and 915 MHz links](/hackerspace/rf-resilient-comms/) where coastal ridges force knife-edge diffraction and trade-wind salt mist quietly ruins unsealed coax junctions.
- [Building isolated biopotential front-ends](/hackerspace/biosignal-instrumentation/) that keep 60 Hz room hum off microvolt leads without violating leakage limits, feeding real hardware signals into [MedEx](https://github.com/nshkrdotcom/med_ex).
- [Diagnosing and calibrating orphaned control hardware](/hackerspace/legacy-hardware-repair/) on shop, marine, farm and studio equipment, fixing and aligning the analog rails when the silicon is fine and capturing the bus for an open drop-in card when it isn't.
- [Lacing and sealing field harnesses](/hackerspace/rugged-harnesses/) against thermal-vacuum capillary wicking, where saltwater creeps three feet up the inside of pristine PVC insulation.

On paper those look like six separate shops. At the bench they ask for the exact same four measurements: small resistances, fast transients, complex impedance, and an honest record of what was on the wire when a limit tripped.

## Where the guardian meets the relay

Physical fixtures give the [custody and verification stack](/ecosystem/) the opponent it was designed for. A Python mock never arcs across a terminal block when a contactor opens late, and a browser microphone never tests whether your isolation barrier holds against 60 Hz room displacement currents.

The new [workshop section](/hackerspace/) lays out the shared bench architecture, the measurements that govern each of those six areas, and the traps worth instrumenting first. As fixtures come together on the table, those pages will carry the schematics, scope captures, bill-of-materials notes, and the occasional scorched resistor. Out here, if you order the wrong gauge of magnet wire or forget potting hardener, ocean freight gives you three quiet weeks to think about your drawing.
