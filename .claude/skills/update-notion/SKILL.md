---
name: update-notion
description: Update this project's Notion spec page(s) to match what's actually in the codebase, or what the user just described verbally. Use when the user runs /update-notion, or asks to "update the notion doc/spec", "sync notion", or similar.
allowed-tools: Read, Grep, Glob
---

Bring the relevant Notion spec page up to date with reality — either the current code, or what the user just told you changed.

## 1. Figure out what actually changed

- If the user described the change verbally in this conversation, that's your source of truth for *intent* — but still check the actual code for the specifics (exact field names, endpoint/mutation names, file paths) rather than restating the user's paraphrase, since specs drift from code exactly when someone writes down the gist instead of the actual names.
- If the user just said "update notion" with no detail, ask which feature/area, or infer it from the most recent substantial change in the conversation — don't guess broadly across the whole project.

## 2. Use the Notion connector if it's available

If a Notion connector is connected in this session, search for the existing spec page for this feature/area rather than assuming its title or location. Editing an external, shared document is a "modify" action: show the user the specific change you're about to make (which page, what's changing) and get a clear yes before writing it, even if the request to "update notion" sounded like standing permission — that covers the intent, not the exact diff.

Match the voice and structure already on the page — extend it, don't reformat it wholesale, so it still reads like one document written by one author.

## 3. If there's no Notion connector available

Don't drop the task — produce the update as ready-to-paste Markdown, and tell the user which page it belongs on (check `docs/notion-map.md` if this project keeps one mapping features to Notion pages) so they can paste it in themselves.

## 4. After updating

Mention what was changed and where (page name/link, or the pasted markdown) — don't just say "done".
