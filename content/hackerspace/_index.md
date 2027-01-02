---
title: "North Shore Hackerspace"
title_accent: "Hackerspace"
display_title: "North Shore <em>Hackerspace</em>"
eyebrow: "WORKSHOP · NORTH SHORE, OʻAHU"
head_meta: "Enterprise Zone · Six Hardware Studies"
description: "An electronics, electro-mechanical, and RF bench on Oʻahu's North Shore: one shared set of instruments inside Hawaiʻi's Enterprise Zone footprint, applied across six physical bottlenecks."
date: 2027-01-01
lastmod: 2027-01-01
draft: false
---

Leave bare copper out on Oʻahu's North Shore for a month with the louvers open and the air tells you what environment you are designing for. Salt mist finds unsealed SMA threads, humidity shifts high-impedance leakage paths across dirty FR-4, and any part you forgot to order takes two or three weeks by boat if it carries lithium or curing resin.

Those conditions make a poor excuse for staying strictly in software. Paired with rural industrial bay space inside Hawaiʻi's Enterprise Zone footprint, zoned and structured for light manufacturing, assembly, and technical repair rather than downtown office leases, they make a very good filter for physical engineering.

![A wooden electronics bench by open glass louver windows with an oscilloscope, copper stator, magnet wire, and notebook](/assets/hackerspace-bench.jpg)

## One table, four measurements

Most small hardware efforts stall because people tool up as if every domain needed its own laboratory. Look closer at the work and the instruments collapse into a surprisingly compact list. Whether you are checking phase balance across a freshly wound stator, watching a battery switch open into regenerative current, sweeping an antenna feedline for water ingress, or measuring 60 Hz rejection on a biopotential amplifier, you keep reaching for the same four capabilities.

<figure class="history-plate" style="margin: 2rem 0;">
<svg viewBox="0 0 680 232" role="img" aria-labelledby="bench-bus-title" style="width: 100%; height: auto;">
<title id="bench-bus-title">Linux custody host supervising programmable power, measurement instruments, and the physical fixture under test</title>
<defs>
<pattern id="bench-grid" width="12" height="12" patternUnits="userSpaceOnUse"><path d="M12 0H0V12" fill="none" stroke="currentColor" opacity=".14"/></pattern>
</defs>
<rect width="680" height="232" fill="url(#bench-grid)"/>
<path stroke="currentColor" fill="none" opacity=".55" d="M14 16h12m-6-6v12M654 216h12m-6-6v12"/>
<g transform="translate(26 32)">
  <rect width="184" height="168" fill="var(--bg)" stroke="currentColor" stroke-width="1.5"/>
  <text x="16" y="26" fill="var(--brass)" font-family="var(--font-mono)" font-size="10" letter-spacing="1">01 · CUSTODY HOST</text>
  <text x="16" y="52" fill="currentColor" font-size="13">Sub (Rust guardian)</text>
  <text x="16" y="74" fill="currentColor" opacity=".78" font-size="11.5">Elixir / OTP run script</text>
  <text x="16" y="96" fill="currentColor" opacity=".78" font-size="11.5">SCPI / USB-TMC / SPI</text>
  <line x1="16" y1="114" x2="168" y2="114" stroke="currentColor" opacity=".25"/>
  <text x="16" y="136" fill="currentColor" opacity=".75" font-family="var(--font-mono)" font-size="10.5">SHA-256 capture</text>
  <text x="16" y="154" fill="currentColor" opacity=".75" font-family="var(--font-mono)" font-size="10.5">Signed pass/fail log</text>
</g>
<path stroke="currentColor" fill="none" stroke-width="1.3" d="M210 78h42m-6-5 6 5-6 5M210 154h42m-6-5 6 5-6 5"/>
<g transform="translate(254 32)">
  <rect width="196" height="74" fill="var(--bg)" stroke="currentColor" stroke-width="1.5" stroke-dasharray="6 4"/>
  <text x="16" y="24" fill="var(--brass)" font-family="var(--font-mono)" font-size="10" letter-spacing="1">02 · EXCITATION &amp; ISOLATION</text>
  <text x="16" y="46" fill="currentColor" font-size="12.5">Isolation xfmr · Bench PSU</text>
  <text x="16" y="64" fill="currentColor" opacity=".78" font-size="11.5">Electronic DC load · Relays</text>
</g>
<g transform="translate(254 126)">
  <rect width="196" height="74" fill="var(--bg)" stroke="currentColor" stroke-width="1.5" stroke-dasharray="6 4"/>
  <text x="16" y="24" fill="var(--brass)" font-family="var(--font-mono)" font-size="10" letter-spacing="1">03 · OBSERVATION</text>
  <text x="16" y="46" fill="currentColor" font-size="12.5">4-ch Scope · LCR / m&#937;</text>
  <text x="16" y="64" fill="currentColor" opacity=".78" font-size="11.5">VNA · Logic · Thermal</text>
</g>
<path stroke="currentColor" fill="none" stroke-width="1.3" d="M450 69h38m-6-5 6 5-6 5M488 163h-38m6-5-6 5 6 5"/>
<g transform="translate(490 32)">
  <rect width="164" height="168" fill="var(--bg)" stroke="currentColor" stroke-width="1.5" stroke-dasharray="5 4"/>
  <text x="16" y="26" fill="var(--brass)" font-family="var(--font-mono)" font-size="10" letter-spacing="1">04 · FIXTURE</text>
  <text x="16" y="52" fill="currentColor" font-size="12">Wound stator &amp; jig</text>
  <text x="16" y="73" fill="currentColor" font-size="12">FOC bridge / BMS</text>
  <text x="16" y="94" fill="currentColor" font-size="12">Coax &amp; ridge antenna</text>
  <text x="16" y="115" fill="currentColor" font-size="12">Biopotential front-end</text>
  <text x="16" y="136" fill="currentColor" font-size="12">Legacy servo card</text>
  <text x="16" y="157" fill="currentColor" font-size="12">Sealed wire harness</text>
</g>
</svg>
<figcaption>Solid lines mark host custody and atomic-capture software (<a href="/projects/sub/"><code>sub</code></a>, <a href="/projects/snake/"><code>snakepit</code></a>, <a href="https://github.com/nshkrdotcom/med_ex"><code>med_ex</code></a>); broken boxes mark the bench instruments and test fixtures across the table.</figcaption>
</figure>

First is **four-wire resistance and complex impedance**: a Kelvin-clip LCR and milliohm bridge plus a high-potential insulation tester. Without four-wire Kelvin sensing, contact resistance in your own probe clips is larger than the phase imbalance between two motor windings or a cold crimp inside a circular connector.

Second is **time-domain transient capture**: a 200 MHz four-channel oscilloscope paired with differential high-voltage probes, a current clamp, and a sixteen-channel logic analyzer. Circuits rarely announce a polite error code when they die; high-side and low-side gates overlap for three hundred nanoseconds, or an aging regulator drops out for two milliseconds when a relay pulls in.

Third is **controlled energy and galvanic isolation**: an isolation transformer so a grounded scope clip never closes a mains loop through a vintage chassis, a programmable dual-rail DC supply that limits current during first bring-up, and a programmable electronic load / braking chopper that can sink energy without risking a live lithium pack.

Fourth is **RF reflection and rework**: a vector network analyzer for $S_{11}$ return-loss and time-domain cable fault location, alongside hot-air SMD rework, a stereo microscope, calibrated closed-barrel crimpers, and a mechanical winding arbor.

## Where the software earns its keep

Buying instruments gets readings onto small LCD screens. Connecting them over USB-TMC, SCPI, and SPI to the existing [NSHkr software stack](/ecosystem/) turns a one-off bench check into a durable record.

When a test script runs under [Sub](/projects/sub/) and [Snakepit](/projects/snake/), a crashed Python sweep or a hung serial port cannot leave a programmable load drawing twenty amps unattended; the Rust guardian owns the process lifecycle and trips the relay path down cleanly. Recovery rules tested in [Hold Ledger](https://github.com/nshkrdotcom/hold_ledger) apply directly when an instrument bus drops a reply mid-step. When raw analog waveforms stream through [MedEx](https://github.com/nshkrdotcom/med_ex) and [Med Fabric](https://github.com/nshkrdotcom/med_fabric), the bench commits an atomic, checksummed file before any post-processing touches the samples.

## How the bench is organized

Each of the six pages below isolates one physical failure mode, the fixture required to measure it honestly, and where domestic supply or local island repair hits friction. The intake is deliberately wide and the bench discipline is strict: share one set of precision instruments across all six domains, publish the raw captures and schematics in the open, and follow the empirical results wherever the sharpest work turns up.
