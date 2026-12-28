---
title: "Weld: a package that can leave home"
title_accent: "leave home"
short_title: "Weld"
seo_title: "Weld: standalone Hex packages from Elixir monorepos"
description: "How Weld projects selected Mix applications into independent Hex artifacts, and why testing outside the source checkout matters."
type: projects
eyebrow: "PROJECT GUIDE · RELEASE ENGINEERING"
head_meta: "December 27, 2026"
weight: 3
project_label: "PACKAGE PROJECTION"
home_summary: "Turn selected Mix projects into standalone Hex packages, then test the detached artifact to expose dependencies and files borrowed from the development checkout."
schema_type: "TechArticle"
show_toc: true
---

Move a package to an empty directory and build it. A dependency that worked beside its sibling checkout may now be missing. A test may ask for a fixture that never entered the archive.

[Weld](https://github.com/nshkrdotcom/weld) works at this boundary between an Elixir development workspace and the artifact another person receives. It resolves selected Mix projects, checks application identities, and assembles a standalone package. The consumer uses ordinary Mix; Weld belongs to the author's build and release process.

[What went into the Hex package?](/blog/2026-03-22-monorepo-projection-and-otp-plumbing/) explains the original problem. Keeping related applications together makes development convenient. It also gives a build help that an installed dependency will never receive.

## A deliberate packing list

The workspace contains more than a package needs: neighboring applications, tests, documentation, native build inputs, and local state. A projection states which projects form the artifact and creates a separate copy that can be inspected and tested.

That separation makes an important failure visible. If a package compiles only because another checkout happens to be nearby, the release process should discover the dependency before publication. If two selected applications disagree about identity, the ambiguity should stop the build rather than escape into the consumer's project.

The [Weld documentation](https://github.com/nshkrdotcom/weld) describes planning, materialization, detached verification, and release bundles. Its configuration and command contract have changed between release families. Use the guides for the selected version instead of combining commands from an older example with a newer manifest.

## What an artifact check establishes

A passing checkout test says that the selected source worked in that checkout. A passing detached test adds evidence about what the package actually contains and what its declared dependencies provide.

It still has a scope. The operating system, toolchain, native assets, dependency versions, and tests selected for the run matter. A successful Elixir package check cannot establish a Windows terminal guarantee or a provider's cancellation behavior unless those paths were part of the recorded test.

The [lab's maintenance register](/lab/#project-tiers) keeps its featured Weld evidence tied to a revision, check, and observation time. That is more useful than a permanent claim that the project passes all tests. Consumers should be able to tell which artifact and conditions produced the result.

## A release tool cannot choose the architecture

Weld can make a collection of projects easier to package. The choice of which responsibilities deserve independent packages still needs an engineering reason.

[What is NSHKR now?](/blog/what-is-nshkr/#the-cost-of-a-box-on-the-diagram) describes the cost of a governed stack divided into many tiny Mix projects. Better build tooling made the arrangement more tolerable. It did not by itself establish that every boundary was useful.

[The Grand Composition](/composition/#the-first-demonstration-to-build) carries that lesson into its proposed integration trials. A package should install outside sibling checkouts, and the assembled application should declare the combinations it supports. Ordinary libraries should remain installable without the full application.

Weld helps make that independence testable. It has no reason to own a running agent, workflow, or process merely because it helped build the package containing one.

## Continue from here

Read the [repository](https://github.com/nshkrdotcom/weld) for the versioned release workflow and the [packing essay](/blog/2026-03-22-monorepo-projection-and-otp-plumbing/) for its motivation. [Blitz](https://github.com/nshkrdotcom/blitz) addresses the adjacent problem of running bounded sets of development commands and attributing their output. The [ecosystem map](/ecosystem/) places both among the lab's data and OTP tools.
