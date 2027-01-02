---
title: "Three feet up the jacket"
title_accent: "up the jacket"
short_title: "Harnesses & Sealing"
display_title: "Three feet <em>up the jacket</em>"
eyebrow: "06 · INTERCONNECT & SEALING"
head_meta: "Capillary Wicking · Closed-Barrel Crimps · EMI"
description: "Why field robotics and coastal sensor cables rot from the inside out under intact insulation, and how small-batch harnesses get built and tested so they don't."
weight: 6
date: 2027-01-01
draft: false
---

Strip back perfectly clean PVC insulation three feet upstream from an outdoor sensor plug that has lived near the ocean for a year, and you will frequently find black, brittle copper oxide powder where bright strands ought to be. Technicians call it black wire disease. Nothing punctured the jacket three feet up the boom. The cable pumped the saltwater there itself.

Stranded copper wire inside a polymer jacket is a bundle of microscopic capillary tubes. When a robot actuator, solar junction box, or masthead radio warms up in the afternoon sun and then gets hit by a sudden rain squall or ocean spray, the air trapped inside the connector and wire cools and contracts. If the connector backshell is unsealed, that slight thermal vacuum draws humid, salty air straight between the copper strands. Every daily heating and cooling cycle ratchets moisture further up the line until contact resistance climbs, shielding fails, and intermittent sensor dropouts drive software engineers crazy chasing phantom firmware bugs.

## What distinguishes a harness from loose wires

Almost every small hardware team treats cabling as an afterthought to finish the night before a field test, soldering wires onto stiff board headers where vibration snaps them at the meniscus of the wicked solder, or squeezing open-barrel automotive tabs with pliers.

Building small-batch harnesses that survive vibration, motor PWM noise, and coastal air comes down to stopping three physical failure paths before the cable goes on a machine.

Pure bare copper oxidizes fast once trace moisture enters. Tinned marine- or aerospace-grade stranded wire mated into machined closed-barrel contacts (Deutsch DTM/DT or circular shells) with a calibrated four-indent crimper forms a cold-welded, gas-tight joint with no brittle solder meniscus to snap under vibration.

At the backshell, adhesive-lined dual-wall heat-shrink boots, proper gland compression, and selective polyurethane or silicone potting block the pressure differential that drives capillary wicking, while leaving enough service loop to re-terminate a plug at least once. Along the run itself, running an unshielded encoder or thermistor line parallel to three-phase BLDC motor leads couples fast $dV/dt$ edges straight into low-voltage inputs; concentric twisting and 360-degree shell termination keep switching noise out of sense lines without long pigtail drain wires acting as antennas.

## A two-second receipt before it leaves the bench

Nobody wants to discover a swapped pin or a pinched shield strand after threading a harness through an aluminum frame. A small benchtop continuity, Kelvin contact-resistance, and 500 V insulation-resistance fixture, mated to standard circular and Deutsch test receptacles and supervised by [Sub](/projects/sub/), lets a Linux host step across every pin pair, check shield isolation, and print a dated pass sheet before the cable goes out the door.
