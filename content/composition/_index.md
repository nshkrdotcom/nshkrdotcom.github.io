---
title: "The Grand Composition"
title_accent: "Composition"
seo_title: "The Grand Composition: agentic and scientific computing on the BEAM"
description: "How much software could a programmer calling one Python function share with a lab running a distributed experiment? A proposal for agentic and scientific computing on the BEAM."
type: composition
eyebrow: "RESEARCH PROPOSAL"
date: 2026-12-27
lastmod: 2026-12-28
outputs: [HTML, Markdown]
schema_type: "TechArticle"
show_toc: true
entries_in_body: true
og_image: "/assets/og-composition.png"
og_image_alt: "The Grand Composition — NSHKR research proposal"
---

In November I made a list of the Elixir repositories I'd have to look through to change what happens when somebody presses Stop. There were thirty-four.

I expected to find the coding agents on the list. I'd spent a fair part of the year working on them. I also found an evolutionary optimizer, a library for building search indexes and a program that decides which small language model should get a question.

Consider the optimizer. Part of its job is to try several versions of a prompt and keep the ones that do well. If I stop an experiment halfway through the afternoon, I'd like to pick it up tomorrow. Somewhere in the middle of the list there's a candidate with half its scores in. Giving it a zero for every question it didn't get to answer could change the course of the search. Running the whole lot again could be expensive. A surprisingly large part of the answer depends on what a program several libraries away did when it closed a connection.

I had a fairly good idea how to fix individual instances of that problem. I was less sure how many times I ought to have to fix it.

Earlier in the year I'd tried designing much of the system in advance. I had plans for running agents across machines, keeping track of their work and limiting what they could do. I divided the work among projects and wrote down the interfaces. At the December count, one group of repositories involved in that effort contained about 314 Mix projects. Nearly half had two or fewer Elixir source files apiece.

I'd like another shot at the architecture. For the purposes of this investigation I'm willing to break every interface I wrote this year.

If I could start over, **how little would the libraries have to agree on for somebody else to put them together?**

*For the working examples, jump to [the interrupted write](#leave-room-for-an-unknown-result) or [the six technical papers](#follow-the-evidence).*

## I. The return trip {#build-for-the-round-trip}

Imagine an engineer comparing the answers two models gave to a dozen questions. She's written a scoring function in Python. Her application happens to be in Elixir. She'd like to call the function, read the answers that got low scores and change the test before she goes home.

The first design decision I'd make on her behalf is to leave her alone. If the function takes a pair of strings and returns a number, she ought to be able to use it without naming an experiment, registering a model or setting up a database.

Now give her a reason to keep going. One of the models has started to fail a class of questions it used to get right. A group at another site has examples that might explain the difference. They're willing to run her scorer. Their agreement with the people who supplied the examples prevents them from sending her the text.

The group needs to know which code she'd like them to run. She needs to know which model they used and how they counted questions that went unanswered. They might send her a table of aggregate scores. If she later corrects a bug in the scorer, both parties will want to know which rows in that table need another run.

Most accounts of scaling up a program end somewhere around here. I'm interested in what happens a week later when she has a new idea about question seven and opens her laptop again.

Can she take the scoring function out of the installation and run it on an example she's allowed to keep? Can she tell which version to use without access to a live service at the other site? If the entire lab has to come up before she can try changing a regular expression, I've made her a considerably worse programming environment.

![Four ways to run a scorer, from a local function to an authorized computation at another site.](/composition/plates/round-trip.svg)

*Plate I. A proposed test for the design. Take the scorer back out of the largest installation and run it locally. [Open the drawing](/composition/plates/round-trip.svg).*

My working hypothesis is that quite different kinds of software can agree on the identity of an operation, the limits under which it runs and the evidence it leaves behind. A small set of functions can help them interpret that evidence. Each participant would still decide how to do its own work.

A consequence I particularly like is that a great many useful libraries wouldn't need to adopt a single line of the common code. The application that decides to run a function elsewhere can supply the adapter. The author of the function has enough to do getting the score right.

## II. What fits together {#a-foundation-that-can-stay-small}

In the small, I can explain composition with two functions. One reads a document and returns some text. The other counts the words in a string. I can pass the result of the first to the second. Elixir even gives me a pleasant way to write it down.

```elixir
document
|> extract_text()
|> count_words()
```

There are already interesting ways to get this wrong. Does the first function leave in the running head on every page? Does the second count a hyphenated word twice? A successful call tells me very little about whether the two authors meant the same thing by a word count.

Now have the first function return a stream of pages. The second can start counting before the first has finished reading. This is useful for a long document. It also gives the two authors some new business to settle.

Suppose I only want the first hundred words. When the counter stops reading, who closes the file? If the pages come from a program connected to a pipe, what happens when that program tries to write page three? A program that sleeps forever on a full pipe can be hard to spot in a test that checks the first hundred words.

One of the [tests in Sub](https://github.com/nshkrdotcom/sub/blob/2e9f5be/apps/sub/test/conformance/command_stream_test.exs#L82) asks for even less. It pairs a command stream with an empty collection. The consumer can finish without demanding a single item from the command. That leaves very little opportunity for cleanup code that was expecting to run after the first item arrived.

I find it useful to keep a list of the different agreements hidden in that pair of functions.

| Where the programs meet | An agreement the types alone can miss |
| --- | --- |
| Value | Which parts of the page belong to the text? |
| Time | Can the consumer leave before the producer finishes? |
| Resource | Who closes the file, and when can the worker take another job? |
| Machine | Which pages can a replacement reader recover after a disconnect? |
| Organization | May an extract leave the site that holds the original? |
| Experiment | Did both runs count pages with extraction errors the same way? |
| Release | Can next year's reader still interpret last year's results? |

There's a considerable difference in the cost of changing each agreement. I can replace a counter in a few minutes. Changing the treatment of an unreadable page in a published experiment may mean going back to every result produced under the old rule. Losing the version of the rule can make a perfectly good table of measurements useless.

This is why I'd resist a single universal representation of work. A document reader has a good reason to distinguish a blank page from one it couldn't read. A process supervisor has no reason to know about either. What the supervisor can help establish is which attempt ran, how it ended and which output the reader actually received. The reader can use that information to explain a missing page.

A promising place to look for common machinery is a decision two independent programs have to make from the same facts. The harder test is finding a fact that would make them decide differently.

## III. A year of taking things apart {#what-the-existing-work-taught}

In March the design problem was quite modest. I wanted an agent to read a GitHub issue and put a link to it on a Notion page. I was also working on sessions for coding agents. Since a person could ask for the link in the middle of a session, I'd been making room in the integration software for quite a bit of machinery to keep that session alive.

[The two API calls](/blog/github-and-notion/) turned out to have very little use for it. GitHub needed a repository, an issue number and an account. Notion needed a destination and permission to write. The conversation might continue all afternoon. The permission to make the edit could expire in a minute.

That distinction survived several changes of architecture. By April I was looking at the point where Citadel hands work to Jido Integration. A [small Postgres test](/blog/brain-and-spine/) submits the same invocation twice and checks that the second call returns the original receipt. That lets the sender recover from a lost acknowledgment even if the command it asked for won't finish for another hour.

It's a particularly instructive test because you can read it, agree that it passes, and come away with the mistaken impression that the command can only run once. The test ends at the database that accepts the request. The command runs somewhere else.

![Existing paths for a reviewed change, a foreign function and a model request, with different ownership of work.](/composition/plates/paths.svg)

*Plate II. Three paths through the current projects. Each row follows a different caller. [Open the drawing](/composition/plates/paths.svg).*

By July I'd accumulated enough individually useful parts to try putting the larger application together. I could start at the database end of the checkout and find a substantial Postgres store in Jido, migrations in Mezzanine and repositories in OuterBrain for information that needed to survive a restart. Starting at the other end, with the settings the application actually used, I could miss the database altogether.

I wrote about the details in [Everything worked separately](/blog/everything-worked-separately/). The part I'd carry into a second attempt is the direction in which I read the code. It's quite easy to start with a well-tested implementation and find all the places that *could* use it. Starting with an installed application and following one request down to the record it wrote is a different exercise. I had been spending a lot more time on the first one.

The [NSHKR release workspace](https://github.com/nshkrdotcom/nshkr) came out of that effort. Some of the most useful changes were quite narrow. One tied the content a person reviewed to the work the application would admit. Another checked which operation was being resumed. Today I can point to a piece of application code that coordinates several projects for the purpose of changing one text file.

That file has been rather more helpful to me than some of the larger diagrams. A file has a location, some bytes and a history I can check independently of what an agent tells me it did.

By November I had the list of thirty-four repositories. In late December I published [eleven packages together](/composition/decomposition/#the-december-release) around a narrower piece of the stopping problem. The two numbers measure different things. One describes the extent of the investigation. The other describes a set of releases I could install together and check.

For a dedicated local connection, I could ask for evidence that the connection had closed. I still couldn't conclude that every descendant of the process had exited, that a provider had stopped its copy of the job or that the meter had stopped running.

That last qualification has consequences for the architecture. A library can give a precise, useful answer to a small question. Give the answer a sufficiently general name, say `stopped`, and the next library will quite reasonably use it to answer a much larger one.

## IV. Why I keep coming back to the BEAM {#why-the-beam}

A convenient thing about Erlang processes is that I can afford to give a small job a process of its own. I can give it a mailbox, monitor it from another process and arrange for someone to take an interest if it dies. In Elixir I can write down the interesting events as a handful of patterns and read through the cases together.

For the job of managing a few thousand conversations with independent lifetimes I like that arrangement very much. It lets me ask fairly precise questions about failure. If the person looking at a progress bar closes a browser tab, I can lose the process updating the bar and keep the job. If the owner of a one-use credential dies before sending a request, I may want to dispose of the credential straight away.

Those are choices I can express in the shape of a program. A supervisor helps me decide which pieces to start again and in what order. It takes a certain amount of experience with supervision to appreciate how little I sometimes want a restarted process to do.

Take a program sending a batch of letters to a printer. It dies after the printer accepts the first fifty. On restart it can find the original batch on disk. Getting the process back was easy. Getting it to start with letter fifty-one requires some cooperation from the printer.

The equivalent in the lab might be an inference service with an expensive queue. A monitor can tell the client it lost contact with a process on another node. The service could still be working its way through the queue. On a busy day the fastest way to double the load would be to start a fresh copy of every job whose owner had just received a disconnection notice.

I want to keep the parts of OTP that let me describe who is watching whom. I also want a record that outlives the watchers. For a local application that record might fit in a small database beside the project. For a service that can move between machines, the new owner needs a way to establish which decisions its predecessor can still make. That is a property of the place where those decisions take effect. An election among Elixir processes alone won't persuade a running native program to stop writing.

The language boundary introduces another choice. A short native operation on data already in the VM can be a good candidate for a native implemented function. With a large foreign library I often want a separate address space, an independent lifetime and a way to deal with a call that never comes back. A port and a native process buy me those options at the cost of moving data and managing a protocol.

I'd put the training loop where the people writing the numerical software want it. I have no desire to send every gradient through an Elixir mailbox. I do want to know which version of the training program ran, whether a checkpoint is usable and who can assign the devices to the next job. There is plenty of work for the BEAM on that side of the line.

The choice is open to measurement. If the cost of a round trip dominates the computation, move a larger unit of work into the guest. If the control messages alone saturate an owner, measure which decisions really need to be made there. The answer may be to let a site make considerably more of them locally.

## V. The anatomy of one write {#one-operation-several-facts}

Suppose the engineer with the two models asks a coding agent to add a regression case to her project. The agent proposes a small file containing question seven, the expected answer and a note explaining why the old answer was wrong. She approves it.

Here's a modest requirement. When she comes back tomorrow, the file she approved should be in the project she approved it for. If it isn't there, the application should be able to tell her how far it got.

There's a working example of the division of labor in [GovernedCodexEffect](https://github.com/nshkrdotcom/nshkr/blob/9382b56/apps/nshkr_runtime/lib/nshkr/runtime/governed_codex_effect.ex). The operation is deliberately narrow. It takes an accepted review from Synapse and arranges a Codex session for the creation or replacement of one relative text file. It's worth following because so much of what I once meant by an “agent platform” turns up in the course of that one write.

The application comes in through AppKit. Mezzanine keeps the durable record of the review and the work that follows it. Citadel decides whether the operation may proceed. Jido Integration supplies the managed account and credential lease. Agent Session Manager looks after a finite session with Codex. The NSHKR application selects the implementations and puts them in contact with one another.

The [tests for that module](https://github.com/nshkrdotcom/nshkr/blob/9382b56/apps/nshkr_runtime/test/nshkr/runtime/governed_codex_effect_test.exs) tell you something about the intended division that a diagram of imports won't. The caller can't supply an API key. A caller-selected account reference is an unknown field. The tests try the user's home directory as a workspace, a path that goes up a directory and a link that points outside the workspace. There's also a test that removes the reviewed content altogether.

The one about the account is my favorite. An account is such a natural thing to pass to an SDK. In this particular application someone else has already decided where the authority to use an account comes from. Adding that convenient option to the public call would introduce a second way to make the decision.

![A reviewed file passes from the application through workflow, grant and account selection to a finite agent session. The destination supplies separate evidence.](/composition/plates/review.svg)

*Plate III. The existing division of responsibilities, with the additional destination check I'd like to test. [Open the drawing](/composition/plates/review.svg).*

### What exactly did she approve? {#reviewed-work-and-recovery}

In the proposed experiment I'd record the workspace identity, relative destination, expected previous revision and exact new content together. If the agent corrects a spelling mistake after the review, the replacement text needs a fresh decision. If another writer has already changed the file, the reviewer ought to see the new comparison.

The interesting case is an edit that doesn't change the proposed text at all. Suppose the original file contained eight questions on Friday. On Monday it contains nine. Replacing it with the approved Friday version plus question seven could erase somebody else's weekend work. The proposed bytes match the review perfectly.

Checking the old revision on the way into the application leaves a race. The file can change again before the write. I'd like the component doing the actual replacement to enforce the condition. Where the destination offers a conditional update, use it. Where I control an exclusive workspace, I can arrange for a single writer and verify what that excludes. On an ordinary shared directory, an advisory lock buys very little against an editor that doesn't participate. I'd have to offer a weaker guarantee there, perhaps writing a separate candidate file for the user to inspect.

Those are requirements for a stronger experiment. The current tests I linked above include checks of inputs and a check of the source code used for the grant. They don't establish that every possible writer on a machine observes the same exclusion rule.

### Four different numbers

There will be a number for the review, a key for submitting the work, an identifier for the attempt to carry it out and probably a process ID. It took me a while to get comfortable having so many numbers for one file.

The review should survive a restart. The submission key should survive a lost acknowledgment. An authorized second try needs a new attempt ID so that a late result from the first try can't complete it. The operating system is free to give the process number to somebody else.

One practical test for whether two numbers ought to be the same is to write down the moment at which each can be forgotten. The process can have been gone for a year when somebody opens the review to see why the expected answer changed.

## VI. An agreement small enough to share {#common-machinery}

There's a short Elixir module in [Snakepit](https://github.com/nshkrdotcom/snakepit/blob/0aebd56/core/snakepit_core/lib/snakepit/core/attempt.ex) that I would use as a starting point. It has a function called `step`. Here's the dispatch case.

```elixir
def step(%__MODULE__{phase: :pending} = attempt, :dispatch),
  do: {%{attempt | phase: :possibly_dispatched}, [:dispatch]}
```

The two occurrences of `dispatch` have different jobs. The first is an event going into the function. The second appears in a list of things the caller should do. In between, the state of the attempt has changed to `:possibly_dispatched`. No bytes have left the machine in the course of evaluating that expression.

This makes a useful piece of software to put on the table between two projects. I can hand the same event history to a CLI implementer and to somebody writing a Python worker. They can compare decisions long before they have a common transport.

For the more general experiment I'd try an interface along these lines.

```elixir
@spec step(State.t(), Event.t(), Facts.t()) ::
  {:ok, State.t(), [Intent.t()]}
  | {:duplicate, Reference.t()}
  | {:error, Reason.t()}
```

The extra argument gives me a place to put facts someone outside the function has established. A sample of a clock, for instance, or the current generation of a worker. I can test what happens a millisecond before a lease expires without having to get the test runner to wake up at just the right moment.

There's a price for that convenience. Somebody has to vouch for the facts. I'd be very reluctant to let a remote client tell me the current time for the purpose of deciding whether its own lease has expired.

![A proposed decision function returns a new state and an intent. The owner commits the transition before performing I/O, then feeds observations back.](/composition/plates/reducer.svg)

*Plate IV. The rectangle in the middle can run in a test with no clock or database. The application supplies the rest. [Open the drawing](/composition/plates/reducer.svg).*

### Who gets to call the function?

Anybody. The interesting privilege is the right to commit the answer.

Suppose two processes read version 18 of the same pending attempt. Both evaluate the function and get an instruction to send. If they both act on the instruction, I've achieved a remarkably reproducible duplicate write.

On the durable path I'd let each offer its answer to the store on condition that the attempt was still at version 18 and the writer still held the current authority. One update should succeed. Only that writer gets to use the permission to send. The other has to read the new record. A caller recovering a copy of the record tomorrow may learn that sending was possible. It doesn't acquire another permission to send.

At a remote site there's a further qualification. The site receiving the work must honor the same rule or have its own way of recognizing the operation. A transaction in my database can't prevent an old controller with a valid credential from sending a command by some other route.

The [execution paper](/composition/execution/) goes through the program behind this example. The [protocol paper](/composition/protocols/) takes up the harder question of how much two implementations need to agree on when they don't share an Elixir module.

### Where I'd draw the package boundary

I would begin inside Execution Plane with a small collection of values, comparisons and transition functions. Give that code a test suite it can run without opening a socket. Let a second project try the same examples with its own implementation before deciding whether there's a library to extract.

I'd keep an especially close eye on the first request to add a registry. A function that takes a description of a worker and decides whether it can accept a job is useful in a test, in a scheduler and in an offline inspection of yesterday's decisions. A function that looks up the current worker in a named server has just lost two of those uses.

There are perfectly good reasons to have a registry. I want to be able to use its contents after it's gone.

## VII. Rebuilding the ecosystem {#where-the-pieces-would-meet}

There are two ways I could go about cleaning up the collection of libraries. One is to count how many times I've implemented something called a session, choose the best one and retire the others. The other is to find out how many different things I've called a session.

In OuterBrain I may want to remember the conversation that led to a proposed change. A provider can have a thread of its own. A native guardian can keep a process alive for a replacement controller. I can start a new provider thread in the middle of the same conversation, or start a new conversation with a model server that's been running since Tuesday.

I need a way to record the relationships. Giving all three the same lifetime would make a routine deployment a fairly exciting event for everybody with a conversation open.

![Proposed division between an ordinary library, shared decision rules, specialized owners and optional services.](/composition/plates/boundaries.svg)

*Plate V. Proposed dependency choices. An application can enter at any of the three points on the left. [Open the drawing](/composition/plates/boundaries.svg).*

### The foreign function {#language-bindings-and-process-custody}

One of the more useful corrections to this proposal arrived while I was writing it. I had been looking at how much of the work of binding a Python or Rust library could be automated. If the discovery tools could find more functions, I expected to get a great deal more use out of the existing machinery for turning those functions into Elixir calls.

An example with a compression library shows what's missing from that account. Creating a gzip encoder gives the program an object it can use later. Writing a chunk of input changes the encoder. Finishing the stream can consume the encoder and return the underlying writer. A function that returns a reference into the encoder presents a different problem again. Once the encoder goes away, what is the caller holding?

I could discover all four signatures quite accurately and still generate a terrible interface. An Elixir value is easy to copy and send to another process. If that value stands for an object in a Rust guest, sending a copy of the value doesn't create a second object. Somewhere I need an enforceable answer to whether the original is still available for use.

The December 28 changes to [SnakeBridge's compiler](https://github.com/nshkrdotcom/snakebridge/commit/7f26ade) give separate representations to what the discovery tool saw, what the approved operation means and how the implementation will carry it out. In the [next set of changes](https://github.com/nshkrdotcom/snakebridge/commit/764da88) the compiler tests include a gzip encoder, a mutable borrow, a consuming call and exclusions for borrowed returns. Special-purpose files for handling image pixels came out of the compiler and both guests.

I like a change where the deleted files help explain what the new design is for.

The discovery work also exposed a limitation on the other side of the call. [Snakepit's slots](https://github.com/nshkrdotcom/snakepit/commit/0aebd56) had to accommodate more kinds of values and the consumption of a resource. The compiler needs to know what the operation promises. The running endpoint needs to know whether this particular object is still available. Neither one can do the other's job simply by acquiring a more detailed type description.

These are changes on the development branches. The [guide to the two projects](/projects/snake/) explains what to try and where the published packages differ.

### The seventh SDK {#agent-providers-and-tool-calls}

I'd like to give the next person writing a coding agent SDK a fairly short assignment. Describe how to start the program, which features it offers, how to read its events and what an interruption means to this particular provider. Give me an example of something the provider does that none of the others do.

That last example deserves a prominent place in the test suite. A common interface can look wonderful on paper if you leave out the reasons people chose a provider in the first place.

Take a command that owns its standard input and output for the duration of one run. Now compare it with a client borrowing a turn on a server that handles several conversations. On the first route it may be reasonable to terminate the whole command. On the second I'd like to interrupt my turn without disconnecting the programmer at the next desk. I can share the rule about remembering the first decision. I need different implementations of the instruction to stop.

There should be a useful way to install an individual SDK and run a turn without installing Agent Session Manager. When I do add the manager, I want it to use the same turn implementation. It can keep a roster, choose providers and remember how to resume work. I'd test the arrangement by recording what the provider actually sees, first with the SDK alone and then with the manager in front of it. A second tool invocation on the managed path would be a particularly expensive discrepancy.

The seventh SDK is a proposed test of the architecture. The [decomposition paper](/composition/decomposition/) sets out what I'd count as a pass, including the number of other projects that had to change.

### A second look at ALTAR

In 2025 I worked on [ALTAR](https://github.com/nshkrdotcom/ALTAR), a way to describe tools and take them from local development to a distributed host. Looking at it again, the part I'd like first is a small piece of the original proposal. I'd like to be able to tell which revision of a tool an agent was offered.

Suppose two implementations advertise a function called `score_text`. One compares the strings byte for byte. The other normalizes Unicode first. For a question involving an accented name the two implementations can give different scores on text that looks identical on the screen. The argument and result types match perfectly.

I'd include the scoring rule in the versioned tool description. A provider adapter can translate that description into the form its model expects. The application keeps the original around. If the catalog changes between the proposal and the call, the application can check whether it can still supply the operation it offered.

ALTAR also has a local executor that looks up a function in a registry and invokes it. You can do that without storing any state in the executor. You can also use the function to send an email. The distinction between a stateless interface and a pure calculation matters a good deal when somebody proposes to retry it.

There may be enough in the existing connector and deployment software to do the work I once imagined for a separate distributed tool host. In that case I'd keep the tool vocabulary and the tests for negotiating a compatible implementation. I'd happily let the extra server go.

### The server somebody else started {#model-requests-and-shared-services}

My local inference software gives me a particularly clean example of a separation I'd keep. [Ollixir](https://github.com/nshkrdotcom/ollixir) can make a request to an Ollama server. A [service manager](https://github.com/nshkrdotcom/self_hosted_inference_core) can find out whether an instance is suitable for a job and arrange to use it. They have a little HTTP code in common.

If I install a client on a machine where a colleague has already loaded a large model, I'd like to borrow the server. At the end of the run I'll give up my place. My colleague would be justifiably annoyed if my cleanup routine unloaded the model.

On a different machine I might start a private server, load the weights myself and have every reason to reclaim the memory as soon as I'm finished. Same request, same response, different rights over the machine.

There's also a reason to record more than the URL. I can change the model behind an address without changing the address. If I want to compare today's answers with yesterday's, I'll need to know which model actually served each request. Where a service can't establish that, the experiment has a limitation worth putting in the report.

## VIII. Two copies of the same record {#leave-room-for-an-unknown-result}

I made a small [experiment you can run](/composition/crash-window.py). It takes a little liberty with question seven. Instead of replacing a file it appends a line to one, so that if it does the job twice we'll have an easy time counting.

There are three programs in the experiment. One keeps a SQLite database of work to do. A second opens the file, adds the line, flushes it and exits. The third arranges for the first program to die at an inconvenient moment. Only the third gets to look at both records.

I ran it once with the interruption just before starting the second program. I ran it again with the interruption just after that program had finished, before recording its success. Then I gave each replacement controller the original job.

| Where the controller died | Recovered state | Lines before restart | Lines after |
|---|---|---:|---:|
| Before starting the writer | possible | 0 | 0 |
| After the append | possible | 1 | 1 |
| After the append, with an unconditional retry | possible | 1 | 2 |

The failure I find most instructive is in the first row. I've gone to the trouble of keeping a durable record, starting another process and feeding it exactly the right job. The file is still missing.

I know a way to get that row right. That's how I got the third row.

Suppose I change the program to wait a minute before deciding what to do. It will have the same information in a minute. Or I could keep a much more detailed log. Somewhere I'll have a final entry before the append and a first entry afterward. I can move the interruption into the gap between those two entries.

I'd change the destination. For instance, in a store I control, I could insert the line and its unique operation number in one transaction. A second request with the same number and content could find the existing row. If I have to export the result as a text file, perhaps I can build the entire file afresh from those rows. This is a different storage arrangement, with a provision for answering the question that defeated the original program.

A few paragraphs ago we had an ordinary file and an editor free to change it at any time. Seeing the desired text there now might satisfy the engineer. It would be poor evidence for a claim about who put it there. She may want to close the task as “already in the desired state” and leave the history of the agent's attempt unresolved.

That distinction matters for billing, for auditing and for anyone thinking of undoing the operation. If somebody else wrote that line, my recovery program has no business taking it out again.

### What the supervisor can do

I'd happily let a supervisor restart the controller in both runs. There's useful work to do even if it can never establish the fate of that line. It can recover the queue, attend to other files and report the outstanding question. It can also find out whether a process it started still occupies a slot.

One of the less obvious costs of a timeout is the interval between telling the caller and getting the slot back. Suppose a machine has room for four workers. All four take too long and their callers give up. If I admit another four while the original processes are still winding down, I've doubled the load on a machine already having a bad afternoon.

I would keep a separate account of that interval. How many workers are we waiting to retire? How old is the oldest? At what point do we refuse new work? An installation with impressively short cancellation times might be accumulating a considerable inventory of half-dead processes.

The [recovery paper](/composition/recovery/) follows one of those processes through a change of controller, including the case where the original controller comes back.

## IX. The experiment at the other site {#from-two-sites-to-a-research-installation}

By now the engineer has a working scorer and a regression case. The other lab is willing to try both. For the first run I'd give the labs separate installations, separate accounts and no network route from either application into the other lab's database.

What goes across?

In one direction I'd send a proposal for a run. It names the scorer, the environment it requires, the input collection as the other lab knows it, the comparison to make and an upper bound on expenditure. It also says what results the engineer would like to take home. A site might be perfectly happy to return counts and quite unwilling to return the ten examples on which a model did worst.

The receiving site can decline. It can also offer to do less. I'd want an explicit agreement on that smaller experiment before it started. Quietly dropping the most expensive model would save money and leave us with a rather odd comparison.

![Two sites agree on a run and a return policy. Workers and restricted data stay within the second site.](/composition/plates/fleet.svg)

*Plate VI. A proposed exchange between labs. The site doing the work can keep operating within a previously agreed allowance while the link is down. [Open the drawing](/composition/plates/fleet.svg).*

Once the site accepts, it can arrange the work in batches, keep a frequently used model warm and try to put the scorer near the data. I don't see a reason for the first lab to know which GPU is free at the second one. I'd prefer that it be possible to change the answer several thousand times without sending a message across the country.

There is one choice I can't leave implicit. If the link goes down, can the second lab spend the rest of the allowance?

If the answer is yes, the first lab has to treat that amount as committed until the two settle up. Spending the same money at a third site in the meantime would make the limit fictitious. If the answer is no, we need a way to renew short grants and a plan for work in progress at expiry. A requirement for immediate revocation during a partition would rule out disconnected work altogether.

### Scientific work {#scientific-work}

For a first scientific application I'd go back to a comparison I can inspect by hand. Two models, twelve questions each. A worker disappears on question seven for the second model. Another worker sends the answer to question nine twice.

A scheduler might tell me it received twenty-four answers. That's the number I was expecting.

I need the list of pairs I meant to compare. Joining the results to that list will show me where I'm short. If I decide to report a paired comparison on the eleven complete pairs, I want the omission visible. In particular I'd like to know whether the question that disappeared had an unusually long prompt. A memory limit can select a sample just as effectively as a line of statistical code.

Now suppose I correct the scorer. If the second lab kept the original responses and has permission to use them again, it might be able to rescore both models without generating another token. That possibility is worth quite a bit of software design. I'd give the answers identities independent of the scores, and the scores identities independent of the table in the report.

The [scientific computing paper](/composition/scientific-computing/) works through the arithmetic and a larger example from the North Shore AI research. It also asks what would have to survive a restart during training. I expect most of that vocabulary to belong to the scientific libraries. A command runner would make a peculiar place to define a sampling policy.

### A calculation about the size of the ambition

At the far end of this line of thought I have in mind an installation with hundreds of thousands of accelerators. It's useful to put a number on it occasionally, if only to see which parts of my design I'd immediately regret.

Give each of 200,000 devices one kibibyte of status to send every second. A single collector would see about 195 MiB a second, or 17.7 decimal terabytes a day before indexing or replication. That's a fair amount of machinery to devote to finding out whether a job is still running.

Suppose instead that 200 groups each send a four-kibibyte summary every five seconds. The central rate falls to 160 KiB a second. I've thrown away information in the process. I can see a group falling behind. To find the device that started it I'll have to ask the group, and somebody there will have had to keep the detail long enough for me to ask.

These are invented traffic budgets. I haven't run either installation. The calculation gives me a design question I can investigate with two machines. After the connection comes back, can the coordinator find the missing decisions without asking for every sample it missed?

## X. Reasons to build less {#objections}

A perfectly reasonable way to run the twelve questions is a Python script and a directory. I would keep that implementation in the experiment. If I can't show what the more elaborate apparatus buys, the script wins.

There are harder comparisons to make once we need durable work. I'd try a workflow engine such as Temporal for the review and a Kubernetes job for the scorer. In that arrangement I'd want to know which of my proposed components I could delete. If the workflow already keeps the history and arranges retries, a second journal of the same workflow would give the operator two places to look for an explanation.

I'd still have to decide what a retry means to the program that appends a line. And I'd have to decide whether a running model server belongs to the job. Those questions survive a change of scheduler. They seem like good candidates for a library that can earn its keep in somebody else's installation.

Eventually I'd like to see how much of the management of a cluster I could do directly from Elixir. I'd start by taking responsibility for placing one kind of work on a fixed set of machines. I'd leave machine provisioning, network policy and storage to the existing installation. Before taking on any of those jobs I'd like to see an operator recover from a failure with my version and have an easier time of it. There's a long distance between making a placement decision and volunteering to look after a cluster.

### Why keep so many repositories?

I like having to install a package to use it. I find out fairly quickly whether I'm relying on a file from a neighboring project. A single checkout makes it wonderfully easy to fix both sides of an interface in the same afternoon. Someone installing one of the releases six months later may have only one of my fixes.

Separate repositories charge for that warning in release work. Eleven packages in December was a useful reminder. If two of them change together every time, have the same users and make the same promises, I'd put them together. Where a shared checkout makes development easier, [Weld](/projects/weld/) gives me a way to test the artifacts outside it.

I'd keep a record of the next few changes. For a new provider, how many repositories needed edits? Which releases had to be simultaneous? Could a user go back one version of the CLI without rolling back the application? A dependency diagram can look beautifully sparse while the answers are “seven,” “all of them” and “no.”

### The cost of keeping a promise

I can write a surprising amount of code on my own with the help of coding agents. I'm much less certain how many independent compatibility promises I can keep. Every optional combination somebody actually uses becomes a place where an old assumption can survive.

So I'd publish the combinations I exercise and the limits of each. A new implementation can start as a fixture in the repository that needs it. A project from last spring may contribute a test case and never have another release. I particularly want to keep the failures that made me start those projects. They're hard to reconstruct once the code that provoked them is gone.

## XI. What I'd build first {#the-first-demonstration-to-build}

I'd put two programs on a clean machine. One runs a command for a coding agent. The other keeps a Python interpreter alive for successive calls. Give them the same histories of interrupted work and see which decisions they can share.

### A small model to argue with {#a-small-model-to-argue-with}

The [Elixir model](/composition/attempt-model.exs) is a start. It tries all 5,040 orders of seven events for one attempt, repeats each history and tries twice more to send under a replacement controller. It checks, among other things, that the caller's first decision stands and that there's at most one instruction to send.

I took out the condition that prevents arming an attempt a second time. Two of the seven tests failed. With the condition restored all seven passed. The [experiment notes](/composition/experiments/) include both commands and the separate process experiment from chapter VIII.

There's a considerable gap between the two programs. The Elixir model can tell me which of two decisions is legal. The little Python program can tell me how many lines ended up on disk. I'd like to join them by having an independent observer count starts, writes and surviving processes while the real adapters handle the interruptions.

The first disagreement I'd look for concerns reuse. After a command exits, its dedicated process can go away. After a Python call finishes, I may have an object in that interpreter I'd very much like to keep. If the only way to make the same tests pass is to kill both processes, I've picked the wrong thing to share.

Only after that would I try the reviewed edit, then the two labs. At each stage I'd take the smallest program back out and run it on its own. The day the engineer needs an account at my lab to debug question seven on her laptop, I'll know exactly which change to undo.

### Further reading {#follow-the-evidence}

For the history of the project, [the NSHKR drawings](/nshkr/) follow the changes of plan through the year. [What does Stop mean?](/blog/what-does-stop-mean/) describes the investigation that brought the libraries together.

The six papers take up questions that can be tried separately.

1. [The execution model](/composition/execution/) follows a single attempt through a deadline.
2. [Protocols and common machinery](/composition/protocols/) specifies what two implementations would exchange.
3. [Failure and recovery](/composition/recovery/) considers the evidence a new controller can use.
4. [Decomposing the ecosystem](/composition/decomposition/) proposes a release and retirement plan.
5. [Scientific computing on the BEAM](/composition/scientific-computing/) works through a paired experiment.
6. [Experiments and evidence](/composition/experiments/) collects the runnable examples and the tests still to do.
