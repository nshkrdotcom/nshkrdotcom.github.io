---
title: "Protocols and common machinery"
title_accent: "common machinery"
short_title: "Protocols and common machinery"
description: "A proposed agreement between independently released programs, with examples of duplicates, incompatible changes and expired records."
date: 2026-12-28
eyebrow: "TECHNICAL PAPER · 02"
outputs: [HTML, Markdown]
schema_type: "TechArticle"
show_toc: true
---

An old client submits the same piece of work twice. The first time it spells the destination `cases/7.txt`. The second time it spells it `./cases/7.txt`. Would you accept the second submission as a duplicate?

On my laptop I'd expect the names to find the same file. I wouldn't want an account service, a scheduler and a release of a Windows client each doing its own approximation of that comparison. I'd give the operation a narrow grammar and reject the second spelling on entry.

This paper sketches a first agreement for the [reviewed write](/composition/#one-operation-several-facts). The field names are proposed here. They aren't a wire format supported by the current projects.

## A submission

```json
{
  "profile": "reviewed-file/1",
  "key": "review-81/write-1",
  "body": {
    "workspace": "cases-east",
    "path": "cases/7.txt",
    "previous": "rev-12",
    "content": "artifact-209",
    "approval": "approval-81"
  }
}
```

For the fixture, artifact references resolve to immutable bytes inside one installation. Limit paths to slash-separated ASCII components containing letters, digits, underscores, dots and hyphens. Reject empty components, single and double dots, absolute paths and repeated JSON keys. Refuse an unknown field in the body. Compare all five validated values exactly. The destination still has to enforce its own filesystem constraints, including aliases and links. The grammar alone gives no authority to write.

I left the tenant out. The receiver derives it from the authenticated relationship and looks up the caller's rights within that tenant. A client copying the example into a different account must never be able to retrieve the first account's review.

## What the receiver remembers

Use the tenant, operation family and submission key as a unique index. In one transaction, store the validated profile and body with the assigned effect ID and any reservation. Handle simultaneous inserts at the index. A losing writer reads the winning record under the same access checks.

| Second delivery in the same scope | Response |
|---|---|
| Identical values in another JSON field order | Original effect ID |
| Same key, new previous revision | Conflict |
| Same key, new artifact with identical text | Conflict under this profile |
| Different key, same body | New admission decision |
| Unrecognized required profile | Refuse before reserving |

The third row is deliberately conservative. It lets an implementer compare stable references without fetching a possibly restricted document. A later profile could use content identity if both parties have a way to establish it. I wouldn't silently change the rule for an old submission.

A duplicate lookup can tell the caller which effect it submitted. Permission to inspect the resulting file may have expired in the meantime. I'd apply the current read policy to the response and check execution authority again before acting on queued work.

## The record that costs money to forget

A receiving service offers to remember keys for thirty days. A laptop wakes from a six-week sleep and empties its outbox. A missing row now means either that the service never accepted the submission or that it accepted it and forgot.

One option is to issue a bounded submission namespace. The service closes it before collecting its keys and refuses new deliveries in a closed namespace. The laptop can then ask for reconciliation. An installation that promises indefinite replay will need a different retention budget.

This is a good reason to test an upgrade from an old backup. Restoring the key table to last Tuesday while leaving Wednesday's writes in place has much the same effect as forgetting the keys early.

## What two projects can share

I'd start with a directory of versioned input and expected output pairs. Include the original request, a second delivery, the trusted facts supplied by the test and the resulting admission and reservation counts. Run one implementation against the examples in Elixir and another through a separate process. Compare decisions and counts, allowing each implementation to allocate its own opaque IDs.

A trace ID helps locate a log entry. Changing it must leave these decisions alone. An extension that changes the effect, such as permission to overwrite an unexpected revision, warrants a different profile and fresh review. Putting both kinds of extension into a free-form metadata map would save a little work in the first release.

The most valuable compatibility run is the old receiver with the new sender. Offer it the overwrite extension. If it ignores the field and reports success, the protocol has failed even if every packet decoded correctly.

[The Grand Composition · All six papers](/composition/#follow-the-evidence)
