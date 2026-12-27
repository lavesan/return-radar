---
name: markdown
description: Output the answer as raw Markdown source inside a fenced code block, so it can be copied verbatim instead of rendering. Use whenever the user runs /markdown, or asks for "the raw markdown", "markdown output", "in a markdown code block", etc.
argument-hint: [the request to answer]
---

Answer the request below the same way you normally would, but deliver the final result as raw Markdown **source** wrapped in a single fenced code block (using four backticks or a `markdown` fence so any Markdown inside it doesn't break the outer block), so the user can copy it verbatim into a file rather than getting it rendered.

Request: $ARGUMENTS

Rules:
- If the request needs both an explanation and a markdown artifact, give the (short) explanation first, outside the code block, then the code block.
- Don't rewrite or shorten the content because it's going in a code block — it should be the same quality answer you'd otherwise give, just delivered as literal text.
- If the answer contains code blocks of its own (e.g. a markdown doc with an embedded ```bash``` example), use a fence with more backticks on the outside than anything nested inside, so it doesn't terminate early.
