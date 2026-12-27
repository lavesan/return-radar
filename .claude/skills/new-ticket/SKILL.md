---
name: new-ticket
description: Draft a new feature ticket (problem statement, acceptance criteria, technical notes) from what's been discussed in the conversation, grounded in this project's real architecture and conventions. Use when the user runs /new-ticket, or asks to turn a discussion/idea into a ticket, task, or story.
argument-hint: [optional: feature name or one-line description]
allowed-tools: Read, Grep, Glob
---

Turn the feature described in `$ARGUMENTS` (or, if empty, whatever the conversation has been discussing) into a ticket.

## 1. Ground it in the real codebase first

Read `AGENTS.md` and whatever it links to (`docs/coding-conventions.md`, `docs/architecture.md`) before drafting anything. The ticket should name real modules, real file locations, and real patterns already in use — check `apps/web/src/modules/` and `apps/api/src/` for the closest existing feature to model this one on, rather than inventing folder names or conventions that don't match how the rest of the project is built. This is the main way this command avoids producing a ticket that reads well but describes work that doesn't fit the actual codebase.

## 2. Fill gaps with one question, not five

If the feature is underspecified in a way that would materially change the technical approach (e.g. "does this need its own Nest module or does it extend an existing one?"), ask — but only one question, and only if you genuinely can't make a reasonable call. Don't block on cosmetic ambiguity.

## 3. Ticket template

```markdown
# <Feature title>

## Problem / Motivation
<why this is being built, in a sentence or two>

## Proposed Solution
<what will exist when this is done, referencing real modules/files>

## Acceptance Criteria
- [ ] ...
- [ ] ...

## Technical Notes
- Frontend: <module(s) touched under apps/web/src/modules/, new hooks needed>
- Backend: <Nest module(s) touched, new Prisma models/migrations if any, new resolver/mutation names>
- Out of scope: <explicitly excluded so scope doesn't creep during implementation>
```

## 4. Where it goes

Always save a copy to `docs/tickets/<slug>.md` in the repo, regardless of anything else below — this is the durable record.

If a ticket tracker (Jira, Linear, GitHub Issues) or Notion is connected in this session, offer to create it there too, and show the user what you're about to create — creating it is a "send" action, so wait for a clear yes before actually filing it, don't file it just because the tool is available.
