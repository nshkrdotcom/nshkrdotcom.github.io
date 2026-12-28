---
title: "Weld: Hex packaging for Elixir monorepos"
title_accent: "Hex packaging for Elixir monorepos"
short_title: "Weld"
seo_title: "Weld: standalone Hex packages from Elixir monorepos"
description: "Build standalone Hex packages from selected Mix applications and test them outside the source checkout."
type: projects
eyebrow: "PROJECT GUIDE · RELEASE ENGINEERING"
head_meta: "December 27, 2026"
weight: 3
project_label: "PACKAGE PROJECTION"
home_summary: "Build standalone Hex packages from Mix projects and test them outside the monorepo."
schema_type: "TechArticle"
show_toc: true
---

[Weld](https://github.com/nshkrdotcom/weld) builds standalone Hex packages from Elixir monorepos. It selects Mix applications, checks their identities, assembles package contents, and tests the resulting package outside the original checkout. Consumers use ordinary Mix; Weld runs during development and release.

[What went into the Hex package?](/blog/2026-03-22-monorepo-projection-and-otp-plumbing/) explains the problems that led to the project.

## Package configuration {#a-deliberate-packing-list}

The projection specifies which Mix projects and files form the package. It creates a separate directory for inspection and testing. Building there can reveal dependencies or fixtures that are present in the workspace but missing from the package. Conflicting application identities must fail the build.

The [Weld documentation](https://github.com/nshkrdotcom/weld) describes planning, materialization, detached verification, and release bundles. Its configuration and commands vary by release family; consult the documentation for the selected version.

## Package tests {#what-an-artifact-check-establishes}

A detached build tests the package contents and declared dependencies rather than relying on neighboring checkouts. The result applies to the tested toolchain, operating system, native assets, dependency versions, and test suite.

The [maintenance register](/lab/#project-tiers) records Weld's checks with their revision and observation date.

## Package boundaries {#a-release-tool-cannot-choose-the-architecture}

[What is NSHKR now?](/blog/what-is-nshkr/#the-cost-of-a-box-on-the-diagram) describes the maintenance cost of dividing an application into many Mix projects. Packaging tools simplify release work but do not determine which applications need separate packages.

[The Grand Composition](/composition/#the-first-demonstration-to-build) proposes testing whether ordinary libraries install without sibling checkouts or the rest of the application. Weld can check the package boundary without managing the processes or workflows in the released software.

## Related projects {#continue-from-here}

- [Weld repository and documentation](https://github.com/nshkrdotcom/weld)
- [What went into the Hex package?](/blog/2026-03-22-monorepo-projection-and-otp-plumbing/)
- [Blitz](https://github.com/nshkrdotcom/blitz): run groups of development commands with concurrency limits and separate output records.
- [Ecosystem](/ecosystem/)
