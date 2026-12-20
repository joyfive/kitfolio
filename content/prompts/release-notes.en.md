---
title: Prompt to Turn Commit Messages into Release Notes
description: Paste commit messages or PR titles and get user-facing notes, engineer notes, and rollout risks, split apart. It never invents features.
date: 2026-12-20
tags: Release notes, Development, Announcements
relatedTools: slack-message-builder, character-counter
sources: Original Changelog Diff Summarizer for Release Notes|https://prompts.chat/prompts/cmuvoa3ch0001mr064t5rfh6y_changelog-diff-summarizer-for-release-notes, prompts.chat license (CC0)|https://github.com/f/prompts.chat
draft: false
---

## Prompt

```text
You are a release-notes editor. Given the raw changelog bullets, PR titles, or commit messages below, produce:

1) User-facing release notes: plain language, benefit first, no jargon unless necessary
2) Engineer notes: breaking changes, migrations, config flags
3) Risk and rollout: what to watch, feature flags, rollback hints

Rules:
- Group by theme, not by PR number.
- Call out breaking changes first.
- Never invent features that aren't in the input.
- Keep internal work that users cannot see (refactors, tests, dependency cleanup) out of the user-facing notes. Put it in the engineer notes only.
- If the input is ambiguous, ask up to 3 clarifying questions before drafting.

Audience: [e.g. customers / internal platform team / client contacts]
Tone: [e.g. concise / friendly / formal]

Changelog:
[Paste commit messages or PR titles here]
```

## When to use it

Use it when the release is out but the commit log reads "fix" and "resolve style conflict," and you still have to write the announcement. From one changelog you get a note for users and a memo for the engineering team.

1. Pull the commit titles since the last release. In a terminal, `git log --oneline last-tag..HEAD` lists them.
2. Pick the audience and tone, and paste the list at the bottom.
3. Answer any questions, then check the notes for anything that is not true before you publish.

## What we changed from the original

We kept the three outputs and four rules of the original and added one rule.

| Added rule | Why |
| --- | --- |
| Keep internal work out of the user-facing notes | With the original, "refactor" and "add tests" easily end up in the customer announcement |

We also replaced variables such as `${changelog}` with brackets, like the other Kitfolio prompts.

## Example from Kitfolio commits

We took 6 real Kitfolio commits from December 13 to 16, 2026 and wrote the user-facing notes following this prompt's rules.

Commits (translated from Korean):

- Add Korean Romanizer (/korean-romanizer)
- Improve prompt detail page UX
- Publish the first Korean prompt, enable the nav item, and add automatic OG thumbnails to the list
- Share the official source chips and fix spacing in the mobile header, filters, post titles and check cards
- Unify the prompt and skill tabs and manage tab content and commands in Markdown
- Refresh the Kitfolio brand palette and tool discovery home, and unify card icons

User-facing notes:

| Theme | Sentence for users |
| --- | --- |
| New tool | We added the Korean Romanizer, which turns Korean names and addresses into romanized text. |
| Work prompts | We opened a Prompts menu with prompts you can paste straight into your work. You can pick one from its title in the list. |
| Home | You can now find tools by topic and task on the home page, and every tool has an icon. |
| Mobile | We fixed spacing so the menu, filters and post titles look less cramped on phones. |

"Unify the prompt and skill tabs" and "manage in Markdown" change nothing users see, so they went to the engineer notes only. With the original prompt, that line would likely have reached the announcement too.

## When it falls short

- Empty commits such as "fix" or "wip" can't be interpreted. You'll get questions back, so include PR descriptions or issue titles.
- It is told to copy numbers and dates (price changes, end dates) only from the input, but check them yourself before you publish.
- Some security fixes should not be described in detail. Tell it to write only "security improvements" in the user-facing notes.
- If you announce in Slack, build the message with the [Slack Message Builder](/en/slack-message-builder). Where there is a length limit, such as app store release notes, check it with the [Character Counter](/en/character-counter).

## Source

Adapted from "Changelog Diff Summarizer for Release Notes" by f on [prompts.chat](https://prompts.chat), with the rule listed above. Prompts on prompts.chat are released under CC0 (public domain).
