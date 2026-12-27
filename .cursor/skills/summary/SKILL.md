---
name: summary
description: Summarize the assistant's previous message in this conversation, with no character limit. Use when the user runs /summary, or asks to "summarize that" or "summarize the last message" without specifying a length.
disable-model-invocation: true
---

Summarize your own immediately preceding message in this conversation — not the user's message, not the whole conversation, just your last response.

- Keep the decisions made, concrete numbers, file/path names, and any action items. Drop restating examples, code you already showed in full, and hedging/caveats unless one of them changes what the user should do next.
- A few sentences or a short bulleted list, whichever the content fits better — a list of steps summarizes as a list, an explanation summarizes as prose.
- If your last message was already short (a couple of sentences), say so instead of padding a summary that adds nothing.
