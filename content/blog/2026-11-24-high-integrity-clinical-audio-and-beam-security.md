---
eyebrow: Engineering
field_note: true
reconstructed: "2026-12-27"
path_key: proof
title: "High-Integrity Clinical Streams: Medical Audio and First-Party BEAM Security"
date: 2026-11-24
draft: false
tags: ["elixir", "webrtc", "healthcare", "security", "beam"]
description: "Why November pushed two demanding tracks at once: lossless clinical instrumentation and FHIR reporting (med_ex, med_fabric, medlum_lab) alongside reproducible post-macro BEAM security auditing (beam_audit)."
summary: "Notes from November 2026 on building fault-tolerant clinical audio and traceable FHIR medical AI prototypes (med_ex, med_fabric, medlum, medlum_lab) alongside reproducible BEAM security auditing in beam_audit."
---

Some domains refuse to let you hand-wave around partial failure. Healthcare instrumentation and first-party security auditing sit in that category for the exact same reason: silent corruption is worse than an obvious crash.

In November 2026, two separate threads in the lab converged around that rule: a suite of open-source clinical media and reporting prototypes ([`med_ex`](https://github.com/nshkrdotcom/med_ex), [`med_fabric`](https://github.com/nshkrdotcom/med_fabric), [`medlum`](https://github.com/nshkrdotcom/medlum), [`medlum_lab`](https://github.com/nshkrdotcom/medlum_lab)), and a reproducible BEAM security auditor ([`beam_audit`](https://github.com/nshkrdotcom/beam_audit)).

## Neither a dropped packet nor an unverified summary is the record

Clinical software mixes two unforgiving workloads: real-time signal acquisition from connected devices and structured clinical documentation.

- **`med_ex`** (Measurements, Events & Devices) explores an Elixir/OTP foundation for synchronized signal acquisition, WebRTC/Opus transport, auditable device control, and verifiable recording. When an examination stream drops or buffers under network jitter, the recording boundary has to record what was captured cleanly instead of pretending lossy audio was pristine.
- **`med_fabric`** extends that pure-functional core and OTP supervision model toward connected medical devices, Phoenix LiveView interfaces, clinical telemetry, and HL7 FHIR R4 record integration.
- **`medlum`** and **`medlum_lab`** tackle the AI boundary: multi-backend Docling PDF ingestion, structured clinical summaries with explicit citation provenance and confidence scoring, local medical NLP/LLM experimentation via Ollama, medical ontology grounding (SNOMED, ICD-10, RxNorm, LOINC), and synthetic EHR pipelines (Synthea).

The guiding invariant across all four experimental repositories is non-negotiable: **an LLM summary never silently becomes the clinical record**. Every extracted claim has to remain traceable to source passages and explicit provenance metadata, and every piece is labeled honestly as an open research and architecture prototype rather than a certified clinical product.

## Reproducible first-party security auditing on the BEAM

On the systems-analysis side of the bench, [`beam_audit`](https://github.com/nshkrdotcom/beam_audit) addresses a different gap: auditing real Elixir and BEAM repositories without drowning in noisy regex matches or losing track of what was actually inspected.

Elixir codebases rely heavily on macros, compile-time DSLs, and OTP supervision patterns. `beam_audit` combines:

1. Deterministic structural discovery across Mix projects and compiled artifacts.
2. Semantic analysis over existing BEAM tooling.
3. Scoped AI-assisted vulnerability adjudication paired with resumable evidence accounting so every finding links back to concrete code locations and verification steps.

## Same discipline, different domains

Whether you are capturing 48 kHz clinical audio over WebRTC, linking a structured clinical summary back to a source PDF page, or auditing a BEAM codebase for security bugs, the architecture converges on the same requirements: deterministic capture, explicit provenance, resumable evidence, and zero silent bluffing when something goes wrong.
