---
title: "Diffraction over wet basalt"
title_accent: "wet basalt"
short_title: "RF & Coastal Links"
display_title: "Diffraction over <em>wet basalt</em>"
eyebrow: "03 · RADIO & PROPAGATION"
head_meta: "VHF / 915 MHz · VNA S11 · Salt Fog"
description: "Volcanic ridges bend sub-gigahertz links by knife-edge diffraction, while airborne salt mist quietly ruins unsealed 50-ohm junctions twelve feet up the mast."
weight: 3
date: 2027-01-01
draft: false
---

Software engineers spoiled by fiber backhaul tend to treat connectivity as a boolean: either the socket opens or the network is down. Along a narrow coastal strip backed by steep volcanic ridges and served by a single two-lane road, radio links live in a slower, physical gray zone.

Take a sub-gigahertz link (915 MHz LoRa telemetry or 2-meter VHF) trying to clear an intervening ridge when commercial power and cellular backhaul drop during a storm. Microwave links die cleanly against rock. Lower frequencies have wide enough Fresnel zones that a sharp basalt crest acts as a **knife-edge diffractor**: part of the wavefront bends down into the shadow valley behind the ridge, buying a usable link budget if you did not waste six decibels of margin inside your own feedline first.

## What salt fog does to fifty ohms

Outdoors near breaking surf, radio hardware rarely fails inside the transceiver IC. It fails at the boundary between brass, plating, and wet air.

Airborne saline mist settles on SMA, TNC, and N-type junctions. Any unsealed thread or breathable braid lets moisture creep inside and form an electrolyte. Galvanic corrosion pits the contact surfaces, raises shield resistance, and shifts the local geometry away from $50\,\Omega$. The radio still boots. Software retries climb, packet error rates drift upward on rainy afternoons, and nothing in a JSON log tells you why.

Put a calibrated Vector Network Analyzer on the indoor end of that coax and sweep $S_{11}$ return loss across the band. A healthy matched antenna and feedline ought to sit comfortably below $-14\,\text{dB}$ (VSWR under $1.5:1$). When salt creeps into a bulkhead adapter, return loss degrades, and transforming that same VNA sweep from the frequency domain into the **time domain (TDR)** puts a sharp reflection spike at the exact electrical distance down the cable where water entered. You know whether to climb for the masthead pigtail or cut two inches off the window entry before loosening a single clamp.

## From tube finals to scripted sweeps

I first learned RF stage alignment on a vacuum-tube ham transceiver, neutralizing the final amplifier into a fifty-ohm dummy load and dipping plate current across the pi-network tank by hand. Today an inexpensive SDR paired with a bench VNA and a directional Yagi or patch antenna turns propagation and feedline health into repeatable records:

1. Baseline $S_{11}$ and time-domain fault profiles recorded on day one for every outdoor antenna and coax run, saved as reference traces so six months of slow coastal corrosion cannot hide as "normal noise."
2. Directional antenna builds (folded dipoles, 915 MHz Yagis, and weather-radomed patches) trimmed on an open range against the VNA rather than trusted to free-space calculator formulas that ignore wet foliage and mounting masts.
3. Low-draw solar-and-LiFePO4 repeater enclosures sized for five consecutive days of heavy trade-wind cloud cover, logging link SNR and battery voltage across real ridge paths.

A mesh node that only works across a dry parking lot is a toy. Testing links against wet volcanic rock and salt air is the whole point of putting an RF corner on the bench.
