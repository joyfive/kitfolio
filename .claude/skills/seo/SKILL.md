---
name: seo
description: SEO review checklist for KitFolio tool pages. Use when writing or reviewing page metadata, titles, descriptions, canonical/hreflang, internal links, or search-intent targeting. Each tool page targets one primary search intent; the homepage must not compete with tool pages.
---

# SEO Review

Each tool page should target **one** primary search intent.

## Checklist
- h1 (`name`) uses the words people search for; title = `[primary query] | [why this page]` (see CLAUDE.md "카피 기준")
- Unique title. KO: 40 chars or fewer including " | Kitfolio" (otherwise `brandedTitle()` drops the site name, so the registry title itself must be 40 or fewer), no word repeated
- Unique description. KO: 80 chars or fewer, 1~2 sentences, no word repeated (Naver Search Advisor). Count with `npm test` (`seo-length.test.ts`), not by eye
- Don't re-title a page again until its Search Console / Search Advisor reports (1~3 weeks) are in
- FAQ
- Related tools (internal links)
- Structured metadata (JSON-LD)
- OG metadata (unique per tool)
- Internal links
- Canonical URL
- `hreflang` (ko / en / x-default)
- H1 matches the search intent

## Principles
- The homepage is a discovery hub, **not** an SEO landing page. It should not compete with tool pages.
- Tool pages are the SEO entry points. Users search "Character Counter" or "Aspect Ratio Calculator", not "KitFolio".
- Growth = more indexed tool pages × strong long-tail intent × internal linking.

Metadata, titles, descriptions, and keywords all live in `app/lib/content.ts`. Edit the registry, not the page components.
