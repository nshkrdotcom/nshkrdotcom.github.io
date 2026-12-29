---
title: "Weld: Hex packaging for Elixir workspaces"
title_accent: "Hex packaging for Elixir workspaces"
short_title: "Weld"
seo_title: "Weld: build and verify Hex packages from Elixir monorepos"
description: "Weld compiles independent release artifacts from Elixir workspaces, verifies them outside the source checkout and prepares immutable release bundles."
type: projects
eyebrow: "PROJECT GUIDE · RELEASE ENGINEERING"
head_date: 2026-12-27
weight: 3
project_label: "BUILD AND RELEASE TOOLS"
home_summary: "Turn related Mix projects into independently installable packages and verify the exact artifacts before release."
schema_type: "TechArticle"
show_toc: true
---

[Weld](https://github.com/nshkrdotcom/weld) makes it possible to develop related Elixir applications in a single repository and publish them as independently installable packages. During development, several Mix projects can share a checkout and change together. The person installing a package from Hex should not need that checkout, its sibling projects or Weld itself.

The project grew out of a familiar problem with monorepos: tests pass because a file or dependency happens to exist in the workspace, then the package fails somewhere else. [What went into the Hex package?](/blog/2026-03-22-monorepo-projection-and-otp-plumbing/) describes the original problem. Weld has since grown into a compiler for release artifacts, with its own dependency analysis, verification and release preparation.

## Choosing what to publish {#a-deliberate-packing-list}

A manifest describes the Mix projects and other inputs that belong to each artifact. Weld examines the workspace and constructs the corresponding standalone project. It can retain selected projects as components, combine their sources into one application, or preserve the structure of an existing Mix project. The layout is a choice made by the library author, separate from the way the repository is arranged for development.

Linked development views let an author work against the projected layout without continually copying source files. Release preparation uses detached copies instead. The plan also accounts for changes in dependencies across Mix environments and native build inputs that must accompany the published code.

## Testing the package a consumer receives {#what-an-artifact-check-establishes}

A successful build inside the monorepo is only the first test. Weld checks the standalone project's dependencies, compares its tests with the source suites, compiles it and builds its documentation. It inspects the resulting Hex archive and exercises installation through ordinary Mix with signed registry metadata. The local registry option lets related packages that have not yet been published participate in this check without changing their dependency declarations.

Suppose a CLI adapter and its session manager both change on Monday. The workspace tests see both edits. A consumer updating just the adapter on Tuesday might still have Friday’s session manager. Qualifying that combination separately tells the author whether the advertised version range holds. [The December SDK releases](/composition/decomposition/#the-december-release) give a concrete example of the number of packages involved.

## From a package to a release {#a-release-tool-cannot-choose-the-architecture}

The 0.20 series gives a prepared release a fixed identity. Its bundle contains the verified project, documentation and, for Hex artifacts, the package and documentation archives. Staging, Git tracking and publication use that bundle rather than building another copy of the package.

That means the archive an author reviews is the archive intended for upload. Package publication and documentation publication are recorded separately, so a lost response does not prompt an unconditional second upload. The current public upload path is disabled pending authenticated adapter testing; release development exercises the protocol locally and against sandbox endpoints.

Weld also calculates release order from package dependencies and identifies affected artifacts between Git revisions. Together these features allow related libraries to share a repository without giving up separate releases.

## Source and related work {#continue-from-here}

The [Weld repository](https://github.com/nshkrdotcom/weld) documents the current manifest and CLI. Its [release process](https://github.com/nshkrdotcom/weld/blob/main/guides/release_process.md) explains isolated package consumption and release bundles. [Blitz](https://github.com/nshkrdotcom/blitz) handles concurrent development and verification commands across projects, including Weld's own test jobs.

See [The Grand Composition](/composition/#the-first-demonstration-to-build), the [ecosystem](/ecosystem/) and the [lab register](/lab/#project-tiers) for related work.
