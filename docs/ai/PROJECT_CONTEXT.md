# KitFolio Project Context

> **KitFolio is a collection of small web tools to calculate, convert, create and check, all running in the browser.**
>
> **The tool comes first. Guide, FAQ, and background help users complete the task and understand the result.**
>
> **Prefer many small, focused utilities over a few complex applications.**

## Overview

KitFolio is a collection of small web tools to calculate, convert, create and check.

Brand message (2026-10-24):
> Find the tool. Get back to work. (필요한 도구를 찾아, 하던 일을 계속하세요.)

Core user: anyone who wants a result now, without installing software or starting a complicated workflow. The site is not targeted at a list of job titles; roles appear only as use cases inside individual tools.

Value: easy to find, short to use, result usable right away.

## Product Principles
- Browser-first
- No installation
- No login required
- Client-side processing whenever possible
- Fast and focused UX
- One tool = one clear problem

## Information Architecture
- Flat 1-depth URL structure
- Every tool has its own landing page
- Homepage acts as a discovery hub: search → topic category (1st-level chip) → action (2nd-level underlined tab)
- Individual tool pages are primary SEO landing pages
- 8 topic categories (one per tool): Docs & Images · QR Codes · Date & Time · Work Hours & Leave · Pay & Tax · Ads & Growth · Code & Web · Web Accessibility
- 7 action tags (1 primary + up to 2): calculate · convert · generate · edit · check · analyze · read
- Hub filter state is a query string (`/?cat=&action=`), never a path
- Classification is by the problem solved, never by job title or layout. Procedure: `/build-tool` Step 0.5; mapping: `docs/plans/taxonomy-recategorization.md`

### Playground (`/play/web`, 2026-12-24, Korean only)
Built-in UI playground: one page per element type (`/play/web/<slug>`), 12 live UI interactions each. Never show a channel name, episode number or video title. Every item carries its proper names, a copyable prompt, libraries and exceptions; there are no separate prompt pages. It is a documented exception to flat URLs and the three layouts, is not in the tool registry, uses Kitfolio color tokens only, and shows no ads. Source of truth: `app/lib/play/web/`; rules in `CLAUDE.md`.

## Design System
Only three layouts exist:
1. Card
2. IDE
3. Canvas

Avoid introducing additional layouts unless absolutely necessary. Layout is chosen by the work and is independent of category.

Buttons and links, including inline references, never use underlined text in any state. Use borderless ghost actions with hover feedback. Mark inline links with an arrow and stronger type. Preserve focus rings, active tab indicators and formatting inside user documents.

All tool cards share ToolIcon.tsx. Register each slug with an individual Phosphor SSR import, using the shared 26px duotone style. Check card spacing, wrapping and 1.5 or greater description line height on desktop and mobile.

Visual language (2026-11-27, tokens revised 2026-12-03 from the Toss DESIGN.md): Toss (TDS) style with navy (#0F1B45) text and headers, glacier (#69A5E3) controls with navy labels, and lemon (#F4E846) on at most two small highlights. Use glacier-700 for links on light surfaces. White pages with flat glacier-50 (#F0F6FC) cards with no border or shadow (16px radius), glacier-50 or white fields (52px, 14px radius), 48px buttons with a `scale(.96)` press, gray-track segmented controls. Type follows TDS t1 to t7 (30/26/22/20/17/15/13px) plus body 16 and body-small 14, 13px minimum; weight 700 only for the page h1, hub hero and main result number, 600 for headings and UI. Spacing has eight steps: 4/6/8/16/24/32 from TDS plus 48/64 for layout. Text colors are `--fg`, `--fg-body`, `--fg-muted` (gray-700, AA on white and gray-100); gray-400 to 600 are for icons, placeholders and disabled states only. Never import Toss hex values. Source of truth: CLAUDE.md, tokens in `app/globals.css`.

Work-area layout (2026-11-28): on desktop the preview/result sits on the left and the input on the right; on mobile the input is on top and the result below. DOM order is input-first; two-column containers are flipped on desktop only via the `direction: rtl` list at the end of `globals.css` (register new work containers there).

## Localization
Tool content is managed in `app/lib/content.ts`. Bilingual guide situations live in `app/lib/tool-guide-context.ts`, guide figures (numbered UI mockups with matching notes) in `app/lib/guide-figures/`, and control labels live in localized UI data.
Supported locales:
- ko
- en

Every new tool must provide both language sets.

## Usage guide figures
Each tool's usage guide is a redrawn slice of its work area with numbered markers and matching numbered notes (`GuideFigure`, data in `app/lib/guide-figures/`). Hard rule: whenever a tool page is created or changed (labels, inputs, tabs or modes, defaults, formulas, rates, results), update its ko/en figure in the same change with `/tool-guide`. Tests check that figures exist and are well formed, not that labels and values still match the screen, so reviewers check that. If a change to a component, `DICT`, engine or policy data leaves the figure untouched, say why in the commit message.

## Copy rules (2026-12-03)
- The h1 uses the words people search for ("사진 용량 줄이기" rather than "이미지 최적화"); slugs never change. Korea-specific tools start the EN name with `Korea ... Calculator`.
- Title: `[primary query] | [why this page]` (unique feature first, then on-device privacy where true, then a real basis year).
- Korean metadata follows Naver Search Advisor limits (2026-12-10): `<title>` 40 characters including the site name (`brandedTitle()` drops " | Kitfolio" when it would exceed 40), description 80 characters in 1~2 sentences, no word repeated within one field. Applies to tools, hub, legal pages, blog and prompts; checked by `seo-length.test.ts`. Do not re-title a page again before its search reports (1~3 weeks) come in.
- `aeo.what` is a one-sentence definition starting with the tool name; its first sentence is shown under the h1.
- Reassurance copy sits next to the sensitive input and speaks in user terms: "what you enter stays on this device". The shared `common.privacy` says exactly that; tool-specific lines add "and is not saved" only after the code is checked. Browser-saving tools (accessibility checklist, resume and portfolio builders) say "saved in this browser only". The `.privacy` text color meets AA.
- Korean text wraps at word boundaries site-wide (`word-break: keep-all` on `body`).
- The lunar converter uses a generated Korean lunar table (`npm run gen:lunar-table`): KASI-based data for 1901-2049, KST new-moon calculation for 2050-2100.
Details: CLAUDE.md "카피 기준" and `docs/plans/copy-rewrite-plan.md` section 3.

## Content Philosophy
The detail page follows Tool → Guide → FAQ → Background. Use `/build-tool` and the [detail page design](../plans/tool-page-content-design.md) to add both languages. Keep the on-page FAQ and FAQPage structured data aligned.

## Core Rule
Never optimize for content production. Always optimize for solving a real user problem.

## Related working skills
- `/build-tool`: end-to-end runbook for a new tool page
- `/tool-guide`: write or update a tool's guide figure (new tools and every change to an existing tool's screen)
- `/new-tool`: checklist + required structure for adding a tool
- `/product-review`: product-direction / scope review
- `/branding`: branding & tone guardrails
- `/seo`: SEO review checklist
- `/aeo`: AEO review checklist

The authoritative, detailed Korean spec lives in the root `CLAUDE.md`. This document is the concise English context for AI agents. There is no separate `AGENTS.md`: change `CLAUDE.md` first, then mirror the change here and in the affected skills.
