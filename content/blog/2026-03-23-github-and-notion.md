---
title: "I just wanted my agents to use GitHub and Notion"
title_accent: "GitHub and Notion"
date: 2026-03-23
slug: github-and-notion
summary: "Two ordinary API calls have me crossing boxes off the Jido diagram."
eyebrow: Design notebook
field_note: true
path_key: machine
reconstructed: "2026-12-27"
---

Suppose I ask an agent to put a link to a GitHub issue on a Notion page. How long should the GitHub session stay open?

I can dispense with it altogether.

[github_ex](https://github.com/nshkrdotcom/github_ex) already knows how to make the HTTP request. Give it the repository and issue number and the right credentials. I get an issue back. The conversation that led to the request might last all afternoon. As far as GitHub is concerned, we're done.

I've spent much of March trying to make room in [Jido Integration](https://github.com/nshkrdotcom/jido_integration) for things that *do* stick around. A coding agent can wait for input while it's running. Its output arrives in pieces. Somebody has to keep track of which conversation to resume. I had a session kernel and a stream runtime in the drawings, and a fair bit of work lined up to accommodate both.

There's a useful division of labor here even though both libraries were generated with the same tool, Pristine. The Notion SDK can tell me how to append a block. It has no business deciding which of my workspaces the agent meant by “the project page.”

Try the request with two accounts connected. The issue lives in a private repository at work. The page with the right title happens to be in my personal workspace. Both calls can succeed.

I'd like to see the two account choices beside the operations before I let that run. In the connector I've got a catalog of the operations it offers. I can restrict the choice to a named connection and issue a short lease on the credentials. The agent doesn't need to keep a copy of the token in its conversation history. If I revoke the connection over lunch, resuming the conversation shouldn't quietly restore it.

## The second call

Now suppose Notion takes the edit and I lose the reply. When the agent wakes up, it still has the instruction to add a link. I'd rather it didn't add another one.

That's where I want to spend the effort on the connector. Record the attempt. Limit how long it can use the account. Give the next caller enough information to check the page before writing again.

I'm [leaving the long conversations](https://github.com/nshkrdotcom/jido_integration/commit/fcc91488e994f27508b9619ccbf0f620e64f8f53) to the runtimes that already have to manage them. The next time I draw the integration layer I get to rub out two boxes.
