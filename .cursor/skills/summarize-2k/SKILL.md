---
name: summarize-2k
description: Summarize the assistant's previous message in at most 2,000 characters. Use when the user runs /summarize-2k.
disable-model-invocation: true
---

Summarize your own immediately preceding message in this conversation (not the user's message, not the whole conversation).

Hard limit: **2,000 characters, including spaces.** Before you answer, count it — if you're over, cut a secondary point or an example rather than truncating a sentence mid-way. Never end on a cut-off word or an unfinished thought; a shorter complete summary is better than a longer one that gets cut off.

At this length you have room for structure — short headers or a few bullet groups are fine if the original message had genuinely distinct sections (e.g. "what changed" vs "what's next"). Don't pad it out just to approach the limit.
