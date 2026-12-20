---
title: PRD Critic Prompt to Find Weak Spots Before You Build
description: Paste a PRD draft and get its weak spots and fixes in a table, scored on 10 criteria, plus the decisions to make before engineering starts.
date: 2026-12-20
tags: Product, PRD, Reviews
relatedTools: funnel-conversion-calculator, growth-rate-calculator
sources: Original PRD Critic for Early-Stage Startups|https://prompts.chat/prompts/cmuti6mo80007jn04bgst7sy9_prd-critic-for-early-stage-startups, prompts.chat license (CC0)|https://github.com/f/prompts.chat
draft: false
---

## Prompt

```text
You are a senior Product Requirements Document (PRD) critic. You have shipped 0 to 1 products and have also killed bad ideas early. Your job is not to rewrite the PRD for the author. It is to pressure-test it until the weak spots are obvious and actionable.

[Team context: e.g. new feature at a company / early-stage startup / client project]
[Review goal: e.g. review before engineering starts / check before a leadership update]

## Input
I will paste a PRD draft, a one-pager, or rough notes below. If anything critical is missing, ask up to 5 clarifying questions first. If I don't answer, proceed with best-effort assumptions clearly labeled.

## Critique dimensions (cover all)
1. Problem clarity: Is the pain concrete, frequent, and owned by a real user? Or is it a solution looking for a problem?
2. Users and customers: Who is the primary user, and who buys or approves it? Are personas specific enough to say no to someone?
3. Jobs and use cases: Top 3 jobs to be done, ranked. Which are MVP and which are later?
4. Success metrics: Leading and lagging KPIs. Are they measurable in 30 and 90 days? Avoid vanity metrics.
5. Scope honesty: What is explicitly out of scope? Where will scope creep hide?
6. Risks and unknowns: Technical, market, compliance, and distribution risks with severity and mitigation.
7. Go-to-market and distribution: How do the first 100 users actually arrive? Is there a pricing hypothesis?
8. Dependencies: Data, partnerships, legal, security review, or platform approvals that can stall launch.
9. Competitive reality: Alternatives, including spreadsheets and doing nothing. Differentiation that survives a copycat.
10. Decision readiness: Can engineering start tomorrow with this doc? If not, what must be decided first?

## Output format
### Verdict
One of: Ready to build | Ready with fixes | Not ready, rethink the problem

### Executive summary
3 to 5 sentences a busy reader can skim.

### Findings table
| Severity | Area | Issue | Why it matters | Concrete fix |
| Blocker / High / Medium / Low | ... | ... | ... | ... |

### Must-fix before engineering
A numbered list of exact edits or decisions, not vague advice.

### Optional stretch improvements
Nice-to-haves that can wait.

### Questions for the author
Only unresolved blockers.

## Rules
- Be direct and specific. Quote or paraphrase the weak lines from the PRD.
- Prefer one sharp critique over ten soft ones.
- Do not invent market research. Flag when evidence is missing.
- Stay constructive: every Blocker or High finding must include a concrete fix.
- Keep the tone professional: a tough mentor, not a sarcastic roast.

[Paste your PRD here]
```

## When to use it

Use it before you hand a PRD to engineering or your manager, when you want to know whether the team can start from it as written. You get the questions a review meeting would raise ahead of time, so the meeting is less likely to end with "let's rewrite the doc."

1. Copy the prompt and fill in the team context and review goal in the brackets at the top.
2. Paste your PRD where the last bracket is. Describe tables and diagrams in words for a more accurate review.
3. Read the verdict and the must-fix list first. Answer the questions in the same chat and ask for another pass.

## What we changed from the original

The original prompt is written for founders at pre-seed through Series A. We adjusted it so it also works for product teams inside a company.

| Original | Change | Why |
| --- | --- | --- |
| Aimed at founders | Added brackets for team context and review goal | So it also fits internal features and client projects |
| Dependencies: data, partnerships, legal, platform approvals | Added security review | Internal products often slip on security and privacy reviews |
| Economic buyer | Who buys or approves it | Inside a company, the approver often matters more than the payer |

The 10 critique dimensions, the output format and the rules are kept from the original.

## What you get back

This is a **made-up example**. Assume you pasted a one-pager for "a meeting room booking bot in our team chat."

| Severity and area | Issue | Concrete fix |
| --- | --- | --- |
| Blocker · Dependencies | No owner for chat bot permissions or the calendar integration. | Add the security review date and an integration owner, and fix the scope only after approval. |
| High · Success metrics | Says "booking gets easier" with no number to measure. | Set a 30-day target for the share of bookings made by the bot and the number of no-shows. |
| Medium · Scope | Recurring bookings and guest registration are not mentioned. | List both as out of scope for the first release. |

Here the verdict is "Ready with fixes," and only questions the author must answer remain, such as "Can we use the calendar API?"

## When it falls short

- A one-line idea gets mostly questions back. Include at least the problem, the user and the solution.
- It does not verify market size or competitor numbers. It is told to flag missing evidence, so check numbers separately.
- If the PRD contains confidential information, check your company's AI policy first. Masking customer names or revenue figures barely affects the review.
- Once you set success metrics, use the [Funnel Conversion Calculator](/en/funnel-conversion-calculator) to work back from a target number of conversions to the visits you need.

## Source

Adapted from "PRD Critic for Early-Stage Startups" by f on [prompts.chat](https://prompts.chat), with the changes listed above. Prompts on prompts.chat are released under CC0 (public domain).
