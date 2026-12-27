---
name: summarize-1k
description: Summarize the assistant's previous message in at most 1,000 characters. Use when the user runs /summarize-1k.
disable-model-invocation: true
---

Summarize your own immediately preceding message in this conversation (not the user's message, not the whole conversation).

Hard limit: **1,000 characters, including spaces.** Before you answer, count it — if you're over, cut a secondary point or an example rather than truncating a sentence mid-way. Never end on a cut-off word or an unfinished thought; a shorter complete summary is better than a longer one that gets cut off.

Prioritize, in this order: decisions made, concrete numbers/file names/paths, action items, then everything else.
