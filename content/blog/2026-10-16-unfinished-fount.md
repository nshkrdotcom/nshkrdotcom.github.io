---
title: "How I designed my way out of finishing Fount"
title_accent: "finishing Fount"
date: 2026-10-16
slug: unfinished-fount
summary: "The first version could import a screenplay. The rewrite began with a question about which copy a writer had saved."
eyebrow: Design notebook
field_note: true
path_key: workshop
reconstructed: "2026-12-27"
---

The first version of [Fount](https://github.com/nshkrdotcom/fount) kept a copy of the screenplay I gave it. That made it possible to try a fairly drastic rewrite, compare the pages and throw the whole thing away. I could go on writing where I'd left off.

A lot of what I wanted from the program was in that last step. It's easy enough to get a model to write a scene. It takes a while to read five versions of one, decide the first was better after all and remember the small change you meant to make before you went down that road.

By October 3 I'd run a real script through the import, checked the cast and made sure the assessment persisted. The work that day included fixing the progress indicator in the browser. It used to go away a moment before the new page opened.

The short route from there would have been to spend some time writing in it. I started drawing up a replacement.

## Which draft did I save?

Here's a case I was trying to work through. A writer takes a script home on Friday, changes the last scene and saves it. Over the weekend somebody in the production office makes a correction to the copy on file. The writer comes in Monday and opens the project.

I'd like the writer to be able to answer a few questions without having to remember how Fount works. Will the new ending still be on the laptop? Did a copy make it to the server? Which ending will somebody get if they download the script this morning?

In the October plan the answers appear in the interface as separate entries.

| What the writer sees | What happened |
| --- | --- |
| Saved on this device | The editor wrote a local checkpoint. |
| Backed up to project | The project has a copy the writer can recover. |
| Accepted version | Someone with permission selected this revision for the project. |

It's perfectly reasonable for all three to have different times beside them. I might have saved the last line on a plane, backed up the rest of the scene before boarding and left the project on Friday's draft.

At first I thought the important part of that example was the conflict between the two edits. In a text editor you can put up a diff and let somebody sort it out. What I'd missed was how useful it would be to do absolutely nothing about the conflict for a while. The production office can get on with its correction. The writer can keep working on the ending. It may never come up for review.

That gave me a reason to keep an accepted revision small. I want to be able to retrieve the exact dialogue and scene order without starting the editor that produced them. I can keep the editor's working state beside the draft for the writer who wants to undo the last six changes.

## The file that comes back

Now give Friday's script to somebody who uses Final Draft. They send an FDX file back on Monday. That's a perfectly ordinary way to work and it takes away a convenience I'd been counting on. I have no record of the edits between the two files.

Take a scene set in a parked car. In the new draft the first half of the conversation takes place in a diner. The rest plays in the car on the way home. A note on the old scene says to lose the first line.

Where does the note go?

Matching the heading gets me to the car. Matching the line gets me to the diner. A reader might have meant that the scene takes too long to get started, in which case I'd want to ask them again now that it starts in a different place.

I can keep the note attached to Friday's pages and offer a couple of places it might belong in Monday's draft. That costs the writer a decision. I'd be inclined to leave it alone until the writer asks to bring the notes across. Even a very good guess about where a line went can make a mess of the margin on a new draft.

This is also why I'd keep the original FDX file intact. If a later version of the importer learns to read something I missed, I want another run at the file that came in. Running the improved importer on my own export would give it a fairly narrow education.

## A slate of scripts

The studio plans go back to September 30, while I was still working on the import. I wanted to see how much of the design would hold up if a producer used it to read a slate of scripts by different writers.

Suppose a producer wants a list of scripts that could be shot largely in one location. A useful answer would name the scripts, give a rough breakdown of the scenes and let the producer open the pages behind a doubtful count. Does the parking lot outside the diner count as another location? Depends a little on who's asking.

I can imagine using a model to group the various spellings of the diner. I'd want to see the headings it grouped together. Once I correct a grouping, I'd like the next report to use the correction. I shouldn't have to edit a writer's screenplay to make the location count come out right.

Then there's the question of who can see the report. A reader assigned to one script might have access to every page of it and no business knowing the titles of the other submissions. Even the total at the top of a search page can give something away.

That affects the order of the work. First determine which submissions the reader can use. Search those pages. Carry the same restrictions through to the extracts used to prepare an answer. If I build a report for the producer and leave it in a cache, I need to take some care about who can get that particular report back.

I'd been thinking of studio access as something I could add when I had a studio edition. By this point it had worked its way into the first query. That's when I started considering a rewrite in earnest.

## Eight versions of the plan

The first two versions proposed rebuilding Fount in place. In the third I started over with a blank project on paper. By the fifth I was trying to leave enough room for other writing applications to use the same library. I've just finished the eighth.

One decision I'd keep is that the writer can stay in an outside editor indefinitely. I can support the simple exchange of whole files without asking the editor vendor to send me a history of every keystroke. A closer integration could add checkpoints later.

It also gives me a way to cut down the first installation. The seven packages can run together on one machine. A writer should be able to turn off the model provider entirely and still import a supported file, mark up a scene, search the draft and export the result. That's a useful test of how well I've separated the screenplay from the things Fount thinks it knows about the screenplay. I shouldn't need an API key to get my own pages back.

I'd defer the part about studios running physically separate installations. I have plenty to check with two accounts on the same one.

The price of that decision is fairly easy to see in the plan. I now have two applications to try out. Each has a different idea of a good first day.

### At the writing desk

I'd start with the network off and no account. Write a page, undo a change, save it and start another paragraph. Force the editor closed in the middle of the paragraph. On reopening it, check exactly how much came back against the last save the editor acknowledged.

Then export the page, open it in another program and read it there. If the export loses a piece of formatting I'd like to find out before I send it. Finally connect to a project and back up the work. The accepted script should still be where it was when I sat down.

### At the production desk

I'd bring in a PDF and an FDX file. With a PDF I may be able to point to a page and a stretch of dialogue long before I can offer an editable screenplay. That's enough for a reader to cite a line in a report. I'd let them start there.

For this run I'd pick a script with an ambiguous character name, correct a mistaken identification and check what happens to the report. I'd also open the exported copy as the person who is meant to receive it. It's quite possible to produce a handsome report full of links that only work for the person who wrote it.

Those are the first two trials in the new plan. Neither has run. I have seven proposed packages for the replacement, a set of drawings and a much clearer idea of what a producer might do with the software.

When I go back to the working version, the part I'd most like to try is still the Friday afternoon edit. Write a different ending, close the laptop and see how long it takes me on Monday to get back into the scene.
