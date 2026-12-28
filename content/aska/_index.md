---
title: "ASKA: Reimagining the Computer and the Internet"
display_title: "ASKA: Reimagining the <em>Computer and the Internet</em>"
eyebrow: "ASKA &middot; ARCHITECTURE"
head_meta: "Research architecture"
date: 2026-12-27
draft: false
description: "A program that can reach your disk, your keys, and the network is already treated as allowed to use them. ASKA is two years of work on a computer and a network where reach would no longer carry that permission."
categories:
  - technical
---

When you open a document, the viewer that draws it on the screen can usually see the rest of the disk, the keys in your home directory, and the network beyond the machine. Nobody sat down and granted those powers. The program received them because it is running as you, and on this kind of computer almost everything is reachable from almost everywhere.

The leak is so common that it has come to feel like a property of computers themselves. A browser tab inherits your network. A signed driver inherits the kernel. A purchasing agent that has been handed a tool named "payments" can spend whatever that tool can spend, including amounts and destinations nobody looked at. A packet arrives, and the machine treats the arrival as the beginning of a relationship. If a program can reach a thing, the machine already treats it as permitted to use that thing.

Years ago a short conversation with a cybersecurity thinker stayed with me. The modern internet is astonishing in its openness: it can connect almost anyone to almost anything, and any serious reimagining has to keep that vitality. From a security point of view, though, the internet and the personal computer share one inherited assumption. The world is flat. Addressability is treated as an invitation, and once a thing can be used, a compromise can travel with it.

The question that followed was what a secure internet and a secure computer would be like if they were designed from scratch, and what it would be like to live with them. ASKA is that question after two years of work: a picture of a computer and a network, and a specification of what they would have to enforce.

## One room, or many

Today's computer is one room. The disk, the keys, the camera, the network, and every program you open share the same floor, and most security work builds a thicker wall around the house. Once something gets inside, it can walk from the document to the keys to the network without meeting another door.

The other computer begins from a different arrangement. Work happens in a room that owns only what it was given. A document viewer can read the document it was handed. The tax folder lives in another room. Mail is another room's business. The keys are elsewhere, even if the viewer is running on the same machine.

If that viewer is hostile, it can wreck the room it was given. The next room keeps its own work.

```mermaid
flowchart LR
  subgraph Today["Today: one room"]
    direction TB
    t1["A document opens"]
    t2["The viewer can see the disk, the keys, and the network"]
    t3["A compromise can walk"]
    t1 --> t2 --> t3
  end

  subgraph Other["The other computer: rooms with doors"]
    direction TB
    a1["A document opens"]
    a2["The viewer owns only that document"]
    a3["A compromise stays in that room"]
    a1 --> a2 --> a3
  end
```

After a breach, the useful question is what the intruder could touch, and whether the rest of the person's life kept going.

## Life is not one clearance level

You do not live as one role. In the morning you are a private person; later you are a citizen dealing with a public office; later still you are buying something, signing something, or talking to a stranger who found you on the open network. Today's machines collapse those lives onto one desktop, one browser, and one flat connection, so a leak in any of them becomes a leak in all of them.

The other machine keeps those lives in different rooms, because they are different purposes. Private work has its own records. Civic life has duties and a legal basis that do not automatically open the private room. Commerce has counterparties, amounts, and contracts. The open unknown is allowed to remain unknown. Civic life does not outrank private life, and a purchase does not spill onto the public internet merely because both happened on the same day.

Moving something from one room to another takes two acts. The room that holds it has to release it, and the room that would receive it has to accept it. A send can succeed while the arrival still fails. A request can arrive without being welcomed.

```mermaid
flowchart LR
  privateRoom["Private work"] -->|"release"| door["A door that asks both sides"]
  door -->|"acceptance"| commerceRoom["Commerce"]
  stranger["A stranger"] --> encounter["An encounter room"]
  known["A conversation already underway"] --> knownRoom["Its own room"]
```

The open internet still has to let strangers arrive. On the other network a stranger lands in an encounter room with its own buffers and its own parser, so a flood of first contacts can make meeting someone new slow without starving the conversations already underway, and without rewriting the keys of a relationship that already exists.

The internet keeps its reach, and loses the old habit of treating that reach as trust.

## A mind that can propose, and a hand that cannot be stolen

You want help. You want a machine that can read a contract, draft a reply, prepare a payment, and notice an odd login. You do not want that help to become the person who can pay, publish, or unlock.

The other world keeps four acts apart that today's systems keep folding together. Something may propose, and something may watch. A person, or an institution with the right to decide, may say yes to a specific consequence: who, what, how much, for how long. Then the component that actually owns the effect may act, and only inside that yes.

A purchasing agent can retrieve admitted supplier quotes, check specifications, and prepare an equipment order inside a quarterly allocation. If the supplier then emails an invoice with a new bank account, that sentence in the invoice is information about a claimed destination. The payment owner still checks the enrolled account and the remaining budget, and a person or a second institutional role still has to accept the order where the institution requires a second approval. A tool that advertises itself as "payments" does not become the payment owner by wearing that name. A server that quietly turns a read into a write does not inherit yesterday's permission. Parallel copies of the same agent, and retries after a restart, share one budget.

```mermaid
flowchart LR
  mind["A mind proposes"] --> gap["A gap"]
  gap --> yes["A protected yes"]
  yes --> hand["A hand acts"]
  watch["A watcher sees"] -.-> gap
```

Security tools have become powerful because they can see everything, and that power is also the prize. If the watcher is compromised, the defender has handed over the house. In the other world a watcher can notice trouble and ask for a bounded response: freeze this room, stop this release, wake the person. It cannot install new code, confiscate unrelated work, or shut down rooms it was only meant to observe. Seeing the trouble does not make the watcher the ruler of the machine.

When something does happen, the record says what is actually known. A payment may have been attempted, executed, committed, disclosed, or delivered, and those are different facts. If the network breaks in the middle and nobody can yet say which of those is true, the record says uncertain, and it leaves the ending open until the evidence can close it.

## How the picture got stricter

The first public form of this dream was SecureSphere, in 2024. It asked what a secure internet might look like if designed from scratch: compartmented connections, hardware boundaries, trust that could change with context, and a network that did not treat the whole world as one room.

ASKA, in 2025, gave the isolated rooms and the separated channels their names, and imagined a machine built for a world of autonomous software. Some of that early ambition was too loose. Trust scores, automatic self-rewriting, and a few more exotic mechanisms failed the harder question of what, exactly, is being enforced, and by whom.

The later specification kept the dream and made it less willing to bluff. A name does not create a right, and neither does a route. A signature proves who signed, which is a different fact from whether the order was just. An observer does not become a root of power by noticing something. Revocation can stop future use; it cannot make another person forget what they were already shown.

A world of bounded reach still has limits. Software walls are weaker than physical walls, and shared hardware has to be admitted when it is shared. No architecture can promise that every institution is wise.

## You can start without a factory

The usual dismissal of a new computer is that it would need a custom chip, and a custom chip would need a factory.

Designing the machine and manufacturing a product are different stages. The first proofs are smaller than a tapeout. Borrow a small working processor, put a guard beside it, give two rooms their own memory, run hostile code in one room, and watch whether it can touch the other. Then put two machines on a network and require both a release and an acceptance before anything crosses.

That work can happen on an ordinary desk. A factory, if it ever matters, is a later way to make the machine smaller, and the first proofs do not wait on it.

## The specification

The public specification is the long form of this picture: named attackers, numbered requirements, and a clear list of what is still unknown. It is a research architecture, not a shipped computer and not manufactured silicon.

[Read the ASKA specification](https://github.com/nshkrdotcom/ASKA) · [Start with the system architecture](https://github.com/nshkrdotcom/ASKA/blob/main/01_system_architecture.md) · [Purpose and the separated rooms](https://github.com/nshkrdotcom/ASKA/blob/main/34_purpose_planes_and_network_roles.md) · [What can be built before custom silicon](https://github.com/nshkrdotcom/ASKA/blob/main/51_research_program_and_candidate_substrates.md)

## Returning to ASKA

The [original ASKA documents from October 2024](/blog/2024-10-31-aska-documents-release/) present the audacious first version, worthy of a William Gibson novel.

[How far can I take ASKA without making a chip?](/blog/aska-without-silicon/) revisits the design in December 2026.
