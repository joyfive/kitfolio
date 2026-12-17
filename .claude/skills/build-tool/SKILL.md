---
name: build-tool
description: End-to-end runbook for building a new KitFolio tool/page from a plain feature description · registry entry, component, routes, OG, hub card, bilingual usage guide figure (via /tool-guide), FAQ, background and SEO copy, source structure, and the README/CLAUDE.md feature-list update. Use whenever the user says they want to add a tool/page/feature, e.g. "새로운 기능 개발할거야", "새로운 페이지 추가할게", "X 도구 만들자", "add a new tool/page", "build X". The user describes the feature; this skill produces a complete, shippable tool with docs updated.
---

# Build a KitFolio Tool (end-to-end)

Goal: the user describes a feature in one or two sentences, and you ship a **complete bilingual tool** without further hand-holding. This skill is the execution runbook. For the go/no-go gate use `/new-tool`; for deep copy review use `/seo`, `/aeo`, `/branding`.

> **Key architectural fact: one tool = one page.** A tool is one standalone URL page (`/<slug>` + `/en/<slug>`) backed by one registry entry in `app/lib/content.ts`. Once the entry is `ready: true` and the 4 route files exist, the hub card, hub search, topic chips and action tabs, sitemap (KO+EN), hub ItemList JSON-LD, page metadata, WebApplication + FAQPage (displayed FAQ only) JSON-LD, OG image and Related Tools are all **automatic** (`publishedTools()` → `Hub.tsx` · `sitemap.ts` · `hubJsonLd()`; `buildToolMetadata()` · `toolJsonLd()` in the page wrapper). You never hand-add a hub button or a sitemap line.
>
> **A `?mode=` tab is not a tool.** If the feature is a variant of an existing tool (same component, same structure, different formula/unit), add a mode tab to that page instead of a new page: it gets no card and no sitemap entry. Only make a new page when it has its own search intent and its own content (guide/examples/FAQ). Ask the user if unsure.

---

## What every tool needs (the 7 deliverables)

For a tool with slug `<slug>` and component `<Comp>`:

1. **Registry and guide content** → append to `TOOLS` in `app/lib/content.ts`, add a bilingual use case in `app/lib/tool-guide-context.ts`, and write the ko/en guide figure in `app/lib/guide-figures/` with `/tool-guide` (Step 2.5)
2. **Component** → `app/components/<Comp>.tsx` (`"use client"`, the actual tool UI)
3. **Work-area styles** → add tool-specific CSS to `app/globals.css` (common `.kf-*` styles already exist; the input/output area is tool-specific)
4. **KO route** → `app/<slug>/page.tsx` + `app/<slug>/opengraph-image.tsx`
5. **EN route** → `app/en/<slug>/page.tsx` + `app/en/<slug>/opengraph-image.tsx`
6. **Verify** → typecheck/build; confirm hub card, sitemap, JSON-LD all picked it up automatically
7. **Docs** → append the tool to the feature-list tables in `README.md` and `CLAUDE.md` (this is NOT auto-generated: see Step 6)

Auto-derived (do NOT edit by hand): hub card (`Hub.tsx`), sitemap (`sitemap.ts`), JSON-LD (`toolJsonLd`), Related Tools (`RelatedTools.tsx`), search index (uses `name`/`card`/`keywords`/`searchTerms`).

**NOT auto-derived: you must edit by hand:** the feature-list tables in `README.md` and `CLAUDE.md`. These are static docs, not generated from the registry, so a new tool will NOT appear there unless you do Step 6.

---

## Step 0: Decide the shape

From the feature description, fix these before writing code:

- **slug**: flat, 1-depth, kebab-case, matches search intent (e.g. `meeting-cost-calculator`). No category prefix.
- **Classification** (category · actions · searchTerms · scope): follow **Step 0.5** below. Classification describes *the problem the tool solves*, never who uses it or what the screen looks like.
- **layout**: pick by the *work*, independent of category (same category can mix layouts: gradient = canvas, JSON = ide):
  | layout | when | theme |
  |--------|------|-------|
  | `ide` | text/code in → transformed text/code out | white input → dark output |
  | `canvas` | controls → live visual preview | white controls → grey checkerboard |
  | `card` | form inputs → numeric/summary results | white input + result cards |
- **Tool icon**: choose a Phosphor symbol that describes the task. Check the installed package for the exact name. Import it individually in `app/components/ToolIcon.tsx`, e.g. `import { FilePdfIcon } from "@phosphor-icons/react/dist/ssr/FilePdf";`, then add `"pdf-tools": FilePdfIcon` using the new slug and symbol. The component sets 26px duotone and the shared CSS sets both colors. Do not add glyph fields, generated artwork, or per-card styles.
- **relatedTools**: pick 3 existing slugs: the tool a user needs *next* for the same job first (it may sit in another category, e.g. OG preview ↔ ad metrics), then same-category tools.

If any of the 5 `/new-tool` gate questions fail, stop and flag it instead of building.

---

## Step 0.5: Classify the tool (automatic, do not ask unless a rule below says so)

Source of truth for ids and labels: `CATEGORIES` and `ACTIONS` in `app/lib/content.ts`. Full rationale and the 35-tool mapping: `docs/plans/taxonomy-recategorization.md`. The hub shows these as two levels: **1단 = topic chip**, **2단 = action tab** (only the actions that tools in the selected category actually have). Show the user the result as one line in your summary (e.g. `급여·세금 › 계산 · scope: 대한민국 소득세법`), don't ask for approval.

### 1) Category: exactly one

Walk this list top to bottom and take the **first** match. Judge by the *result the user walks away with*, not by the user's job or the input format.

| # | If the result is… | Category (`id`) |
|---|---|---|
| 1 | an amount of money to receive or pay (pay, severance, tax, VAT, benefits) | 급여·세금 `pay-tax` |
| 2 | working hours or leave days | 근무·휴가 `work-leave` |
| 3 | a time, time zone, duration, or calendar date (even a developer format like a Slack/Unix timestamp) | 날짜·시간 `date-time` |
| 4 | an ad, revenue, funnel or growth metric | 광고·성과 `ads-growth` |
| 5 | a judgment on whether web content meets an accessibility standard (even if it is about colour) | 웹 접근성 `accessibility` |
| 6 | a QR code made or decoded | QR 코드 `qr` |
| 7 | code, markup, styles, a web-page asset or a service-integration payload (JSON, CSS, palettes, OG tags, bot messages) | 코드·웹 제작 `code-web` |
| 8 | a checked or processed text, document or image file | 문서·이미지 `docs-images` |

Tie-breakers already decided (reuse them):
- Slack timestamp → `date-time` (topic is time, not code).
- Colour tools: makes a colour asset → `code-web`; checks contrast/vision → `accessibility`.
- OG preview → `code-web` (it checks page meta tags), linked from marketing tools via `relatedTools`.
- Annual leave (days) → `work-leave`; severance (money) → `pay-tax`.

**No match?** Do not invent a category. Stop and propose one to the user with: KO/EN label, one-line definition, the tasks it would hold, and which existing tools (if any) would move. A new category is justified only if a user would look for it by name. Never add a category for a job title, a layout, or a jurisdiction ("한국", "2026").

### 2) Actions: primary 1 + up to 2 secondary (hub 2단 tab · card shows the primary)

| id | 라벨 | Use when the tool… |
|---|---|---|
| `calculate` | 계산 | derives a number or date from input conditions |
| `convert` | 변환 | re-expresses the same information in another format/unit |
| `generate` | 생성 | creates a new artifact from input or settings |
| `edit` | 편집 | changes the structure, size or presentation of existing content |
| `check` | 검사 | reports whether a standard is met / finds problems |
| `analyze` | 분석 | interprets relationships, differences or efficiency |
| `read` | 읽기 | extracts content that is encoded or hard to read directly |

Add a secondary action only if the UI has a distinct mode for it (e.g. JSON formatter: `edit` + `check` because it reports syntax errors). Do **not** add `analyze` to every calculator; do not exceed 3. The 2단 filter matches primary *and* secondary actions, so every extra action makes the chip less selective.

Do **not** invent new action tags. The 7 are fixed; if a tool truly fits none, stop and ask the user.

### 3) searchTerms: task phrases, KO and EN, at least 2 each

Phrases a user types to describe the *job*, not the tool name: "계약서 합치기", "사진 용량 줄이기", "merge contract PDFs". They feed hub search only and are never rendered. Don't duplicate `seo.keywords`. Hub search matches word by word (every word must appear somewhere in name/card/keywords/searchTerms), so "계약서 합치기" finds "계약서 PDF 합치기".

### 4) scope: applicability, not a tag

Jurisdiction, effective year, or standard version ("한국 기준 · 2026년 적용", "WCAG 2.2 AA") goes in `scope` (shown in the page head), alongside `verifiedAt`/`sources` when external data is involved. Never encode it in category, actions or searchTerms. Keep it short (e.g. `대한민국 · 2026년 요율` / `South Korea · 2026 rates`, `WCAG 2.2`).

### Never
- Classify by job title (PM, 디자이너, 직장인…) or by layout (Clean, IDE, Canvas). Use job titles in copy only when they clarify a concrete use case.
- Put a tool in two categories. Cross-category discovery goes through `relatedTools`.
- Use category or action in the URL. URLs stay flat (`/<slug>`); hub filter state is a query string (`/?cat=…&action=…`).

---

## Step 1: Registry entry (do this first; it drives everything)

Insert one `Tool` object into `TOOLS` in `app/lib/content.ts` **at the end of its category block** (the blocks are headed `// ── <카테고리> (<id>) ──` and follow `CATEGORIES` order). Registry order = hub card order = docs table order; the routes test fails if an entry sits in another category's block. Set **`ready: true`** (a `ready` tool is what makes the page renderable and the card live).

Fill **every** field for both `ko` and `en`. Copywriting rules are baked in below: follow them as you write, don't write first and review later.

```ts
{
  slug: "<slug>",
  layout: "card" | "ide" | "canvas",          // by the work, not the category
  category: "<category id>",                   // Step 0.5 (1)
  actions: ["<primary>", "<secondary?>"],      // Step 0.5 (2), 1-3, from ACTIONS
  searchTerms: { ko: ["..."], en: ["..."] },   // Step 0.5 (3), hub search only
  scope: { ko: "...", en: "..." },             // Step 0.5 (4), optional
  ready: true,
  indexable: false,          // promote separately under the indexing policy in CLAUDE.md
  name: { ko: "<국문명>", en: "<English Name>" },   // PageHead shows the current locale
  relatedTools: ["slugA", "slugB", "slugC"],
  seo: {
    ko: { title, description, keywords: [...] },
    en: { title, description, keywords: [...] },
  },
  content: {
    ko: {
      card, description, howItWorks: [s1, s2, s3], aeo: { what, who, how, why },
      examples: [{ title, input, result, note }],
      guide: [{ heading, body: [paragraph] }],
      limitations: [limit],
      sources: [{ label, url }], // official sources when applicable, with verifiedAt on the tool
    },
    en: { /* same fields with English copy */ },
  },
  faq: { ko: [ {question, answer}, ... ], en: [ ... ] },   // 4-6 each
  og: {
    ko: { title, subtitle },
    en: { title, subtitle },
  },
}
```

### Field-by-field copy rules (SEO · AEO · branding all live here)

- **`name`** (h1): the words people search for, not internal terms ("사진 용량 줄이기", not "이미지 최적화"). Korea-specific tools start the EN name and title with `Korea ... Calculator`.
- **`seo.title`**: `[primary query] | [why this page]`; the brand is added by the template. The reason, in priority order: a feature unique to this tool, then "files/amounts never leave the device" (only where true), then a real basis year, then "no sign-up/free" only if room is left. KO about 30 chars, EN about 60. Example: `"프리랜서 3.3% 계산기 | 역산·8.8%까지, 가입 없이"`.
- **`seo.description`**: first sentence = primary query + result, second = the differentiator (KO ~150 chars, EN ≤155). `content.description` uses the same text.
- **`seo.keywords`**: meta keywords + hub search index: the tool-name style queries ("PDF 병합", "json formatter"). Job-style phrases go in `searchTerms` instead.
- **`content.card`**: one sentence that names the result, ending in 합니다체 (not a noun). The hub card and Related Tools display it.
- **`content.description`**: not rendered; checked by the quality gate. Keep it identical to `seo.description`.
- **Guide use case**: add `"<slug>": [situationKo, situationEn]` to `TOOL_GUIDE_CONTEXT` in `app/lib/tool-guide-context.ts`. Describe a specific task in each language, such as reducing a photo to fit a submission limit.
- **`content.howItWorks`**: as many steps as the guide figure has markers, each titled with the figure note title, using labels and actions the reader can find in the tool. Cover the first input, the action or automatic processing, and what to check, copy or download. Used for AEO/validation and as the guide fallback; the visible guide is the figure below.
- **Guide figure** (required): written in Step 2.5 with `/tool-guide`, after the component exists, because it copies the component's real labels and computed values.
- **`content.examples`**: supply at least one worked scenario with `title`, actual `input`, and expected `result`. Verify against the tool. Add a `note` when assumptions or interpretation matter. The first example is featured and the rest are expandable.
- **`content.guide` / `limitations` / `sources`**: write background that helps users interpret results or compare options. Keep critical accuracy and applicability notices near the relevant input or result as well. For externally governed rules or data, give primary sources and `verifiedAt`. `npm run validate:content` checks the additional minimums for indexable tools.
- **`content.aeo`**: `what` is the visible definition: its first sentence appears under the h1 and the full text becomes the WebApplication `description`. Write it as one standalone sentence that starts with the tool name. Keep factual Who/How/Why editorial fields for indexable validation. Put useful definitions, scenarios, instructions and reasoning in the relevant visible sections. The fields are not rendered as a second FAQ tab.
- **`faq`**: generally 4-6 focused questions per language. Cover unresolved blockers, limits, and recovery. Ask the privacy question as "Is anything saved anywhere?" (not "is it sent to a server?") and say visitor analytics carries none of the input. Only the visible `faq` items feed `FAQPage`.
- **Reassurance line**: a tool-specific `<prefix>.privacy` line right under the file picker, first sensitive input or camera button, in the user's terms ("입력한 금액은 이 기기 밖으로 나가지 않고 저장되지도 않습니다."). Add "not saved" only after checking the code for storage and `trackEvent`. Browser-saving tools say "saved in this browser only". Never imply there is no network traffic at all. Rules: CLAUDE.md "카피 기준".
- **`og.title` / `og.subtitle`**: short, used for the dynamic 1200×630 OG image and OpenGraph meta. Subtitle = the one-line value prop.

**Tone (see `/branding`):** concise, professional, trustworthy. No hype, no emoji. KO uses Pretendard-style natural Korean; EN is plain and direct. Reinforce speed · usefulness · clarity · "no login / no install / in your browser".

Validate after editing: `slug` and `relatedTools` entries must be real; `category`/`actions` must come from `CATEGORIES`/`ACTIONS`. `npm test` runs `validateTaxonomy()` (one known category, 1-3 unique actions, searchTerms ko/en ≥2 each, no category without a ready tool).

---

## Step 2: Component

Create `app/components/<Comp>.tsx`. It is a `"use client"` component that renders `PageHead` → the tool work area → `ToolGuide` → `RelatedTools`. `PageHead` provides the `#tool` target and the shortcut to `#guide`. `ToolGuide` renders the shared desktop/mobile navigation, usage guide, FAQ and background via `ToolSupport`. Control labels live in a bilingual local `DICT`.

```tsx
"use client";

import { useState } from "react"; // + useMemo/useEffect as needed
import PageHead from "./PageHead";
import ToolGuide from "./ToolGuide";
import RelatedTools from "./RelatedTools";
import { useLang, useT, type Dict } from "../lib/i18n";

const DICT: Dict = {
  ko: { "x.inputLabel": "입력", /* control labels only */ },
  en: { "x.inputLabel": "Input", /* control labels only */ },
};

export default function <Comp>() {
  const { lang } = useLang();   // language is route-driven; do not add a toggle
  const t = useT(DICT);
  // ...tool logic, all client-side, no server / no paid API / no LLM API...

  return (
    <>
      <PageHead slug="<slug>" />

      <div className="<slug>-work">
        {/* input/output area: theme per layout (see below) */}
      </div>

      <ToolGuide slug="<slug>" />
      <RelatedTools slug="<slug>" />
    </>
  );
}
```

For a mode-driven page, pass `exampleIndex` or `currentExample` to `ToolGuide` when a mode changes inputs or outputs; the figure shows the mode tabs and explains them in marker 1. Derive those props from the existing tool state. See `JsonFormatter.tsx` and `UnitConverter.tsx`. For a custom full workflow, see `PdfTools.tsx` and `app/lib/pdf/workflow-copy.ts`. Use `toolAnchor={false}` on `PageHead` only when the custom workspace already owns a single `#tool` target.

Reference implementations to copy structure/idiom from:
- **card** (text): `CharacterCounter.tsx`
- **ide** (dev): `JsonFormatter.tsx`, `SlackTimestampConverter.tsx`
- **canvas** (design): `CssGradient.tsx`, `TailwindPalette.tsx`

Rules: client-side only; no DB, no paid/LLM APIs, free APIs only; use `common.*` keys (copy/clear/paste) from i18n `COMMON`; put a tool-specific reassurance line next to the sensitive input (see the copy rules above) and fall back to `common.privacy` ("입력한 내용은 이 기기 밖으로 나가지 않습니다.") only when nothing more specific fits.

---

## Step 2.5: Guide figure (`/tool-guide`)

Run the [`/tool-guide`](../tool-guide/SKILL.md) skill now. It writes `"<slug>": { ko, en }` in the matching `app/lib/guide-figures/<category>.ts`: a redrawn slice of the work area with 2-5 numbered markers and one note per marker. Copy labels from the component `DICT` you just wrote and compute every value with the engine using `examples[0]`. `npm test` fails while a published tool has no figure, so this step cannot be skipped.

If you later change the component (labels, inputs, modes, defaults, results), update the figure in the same change. `/tool-guide` lists what to re-check for each kind of change.

---

## Step 3: Work-area styles

The common shell and `.tool-icon` are styled in `app/globals.css`. Home card layout lives in `app/components/Hub.css`. The **input/output work area is tool-specific**: add its styles to `app/globals.css` using the design tokens (`--color-blue-gray-*`, `--color-glacier-*`, `--color-navy`, `--surface`). Follow the per-theme color guidance in the root `CLAUDE.md`:
- ide: white input panel + `blue-gray-950` dark output panel
- canvas: white controls + grey checkerboard preview
- card: white input card + result card(s), one primary metric highlighted

Use ghost actions with hover feedback and visible keyboard focus. Reserve lemon for badges and highlights. Keep the real tool first. On desktop use shared sticky help navigation beside the reading column. On mobile keep the navigation inline below the tool, stack the work area, and preserve readable results and 44px primary touch targets. The 240-600px input-height range applies to editors, not ordinary form fields. See [the renewed page layout](../../../docs/plans/tool-page-content-design.md).

---

## Step 4: Routes (KO + EN, 4 files)

Page wrappers are thin: metadata + JSON-LD + component. Copy these exactly, swapping `<slug>`/`<Comp>`.

`app/<slug>/page.tsx`:
```tsx
import <Comp> from "../components/<Comp>";
import JsonLd from "../components/JsonLd";
import { buildToolMetadata, toolJsonLd } from "../lib/content";

export const metadata = buildToolMetadata("<slug>", "ko");

export default function Page() {
  return (
    <>
      <JsonLd data={toolJsonLd("<slug>", "ko")} />
      <<Comp> />
    </>
  );
}
```

`app/en/<slug>/page.tsx`: identical but `../../` imports and `"en"`.

`app/<slug>/opengraph-image.tsx`:
```tsx
import { OG_SIZE, toolOgImage } from "../lib/og";

export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "<KO og.title> | Kitfolio";

export default function Image() {
  return toolOgImage("<slug>", "ko");
}
```

`app/en/<slug>/opengraph-image.tsx`: `../../lib/og`, `alt` = EN title, `toolOgImage("<slug>", "en")`.

(No `next.config` change needed unless you're redirecting an old URL.)

---

## Step 5: Hub card, sitemap, SEO/AEO = automatic, then verify

Because `Hub.tsx`, `sitemap.ts` and `hubJsonLd()` all read `publishedTools()`, and the page wrappers call `buildToolMetadata()`/`toolJsonLd()`, the new page's **hub card, sitemap entries (KO+EN, every ready page regardless of `indexable`), ItemList, metadata, and WebApplication/visible-FAQ JSON-LD appear automatically**. Register the icon separately in `ToolIcon.tsx`.

`npm test` (`app/lib/__tests__/routes.test.ts`) fails if the link is broken anywhere: a tool page with no registry entry, a ready entry with no page, a missing KO/EN page or OG image, a wrapper pointing at the wrong slug or language, a component without `PageHead`, the shared guide structure, or `RelatedTools`, a page missing from the sitemap or ItemList, or an entry placed outside its category block. Fix the cause; never weaken the test.

Verify before finishing:
- `npm test` passes (routes + taxonomy + typography) and `npm run validate:content` passes.
- `npm run build` (or `npx tsc --noEmit`) passes: the `Tool` type and routes compile.
- In each locale, check the card name, icon, result-led summary, and primary action; find it by both the tool name and a task phrase, then verify the category and action filters.
- Open `/<slug>` and `/en/<slug>` at 320, 390, and 1440px. Confirm tool → guide → FAQ → background, visible output, correct anchors, intact input/result state, and no horizontal overflow.
- Check the guide figure in both locales at 360 and 1280px: labels match the live work area, values match the tool for the same input, markers align, nothing overflows.
- Use the keyboard to jump to the guide, return to the tool, and open an FAQ. Reproduce the featured example and verify any mode changes update the guidance. Confirm the visible FAQ questions and answers match `FAQPage` in each locale.
- In both locales, review the unique title and description, canonical and hreflang links, and OG image using the [SEO checklist](../seo/SKILL.md). Review visible answers and structured data using the [AEO checklist](../aeo/SKILL.md).

---

## Step 6: Update the docs (README.md + CLAUDE.md), manual and easy to forget

The hub/sitemap/JSON-LD update themselves, but the **feature-list tables in `README.md` and `CLAUDE.md` are hand-maintained static docs**. A new tool will not show up there on its own. Always do this step before finishing.

Both files contain a "구현된 기능" feature table with the **same 6 columns**, rows in registry (= category) order:

`| No | 분류 | 기능명 | KO 경로 | EN 경로 | 기능 요약 |`

- **`README.md`**: section heading `## 구현된 기능 (도구 N종)`
- **`CLAUDE.md`**: section heading `## 구현된 기능 목록 (<date> 기준, 도구 N종)`, placed just above the "도구 로드맵" section.

Because rows follow category order, a new tool usually lands mid-table and the numbers after it shift. **Regenerate the whole table** with the snippet below rather than appending by hand. Row values:

| Column | Value |
|--------|-------|
| No | position in `publishedTools()` |
| 분류 | `categoryOf(t.category).label.ko` |
| 기능명 | `<국문명> / <English Name>` (= registry `name.ko` / `name.en`) |
| KO 경로 | `` `/<slug>` `` |
| EN 경로 | `` `/en/<slug>` `` |
| 기능 요약 | the registry `content.ko.card` string |

Then **bump the tool count** in both headings (`N종` → `N+1종`), and refresh the date in the CLAUDE.md heading to today.

Regenerate from the registry (exact, in registry order):

```bash
npx tsx -e '
import { publishedTools, categoryOf } from "./app/lib/content";
const rows=publishedTools().map((t,i)=>
  `| ${i+1} | ${categoryOf(t.category).label.ko} | ${t.name.ko} / ${t.name.en} | \`/${t.slug}\` | \`/en/${t.slug}\` | ${t.content.ko.card} |`);
console.log(`구현된 기능 (도구 ${rows.length}종)`);
console.log("| No | 분류 | 기능명 | KO 경로 | EN 경로 | 기능 요약 |");
console.log("|---|---|---|---|---|---|");
console.log(rows.join("\n"));
'
```

Replace the whole table body in both files with the output and update the `N종` count. Keep README and CLAUDE.md in sync: same rows, same count.

---

## Final checklist

- [ ] Register the slug in ToolIcon.tsx before publishing. Run `npm test` (tool-icons.test.ts). Confirm the same icon appears on home and any related blog, prompt and tool cards.
- [ ] Inspect Korean and English layouts on desktop and mobile. Check long titles, 8px title-to-description spacing, description line height ≥1.5, and keyboard focus on ghost actions.

- [ ] Registry entry appended, `ready: true`, all ko+en fields filled
- [ ] h1 uses search words; `seo.title` = `[query] | [reason]`; `description` ≥150 chars; `keywords` are real search terms
- [ ] Reassurance line sits next to the sensitive input and matches what the code actually does
- [ ] Both locales have a guide use case, a guide figure (mock + numbered markers + notes), 2-4 actionable steps, a verified input/result example, background, and real FAQ questions. Check `aeo` and other indexable fields where required.
- [ ] Classified per Step 0.5: one `category`, 1-3 `actions` (primary first), `searchTerms` ko/en ≥2, `scope` if jurisdiction/standard applies; no job titles or layout names used as classification
- [ ] `og.title`/`subtitle` set; `relatedTools` = 3 valid slugs (next-step tool first)
- [ ] Component created, `PageHead` + work area + `ToolGuide` + `RelatedTools`, client-side only
- [ ] Guide figure written with `/tool-guide`: labels from `DICT`, values computed, ko/en same shape, `guide-figures.test.ts` passes
- [ ] Work-area CSS added to `globals.css` with design tokens, correct theme
- [ ] 4 route files created (KO/EN page + KO/EN opengraph-image)
- [ ] It is a new page (own search intent + own content), not a variant that belongs in an existing tool's `?mode=` tab
- [ ] Entry sits at the end of its category block in `TOOLS`
- [ ] `npm test` (routes · taxonomy · typography) and `npm run validate:content` pass; build/typecheck pass; hub card, sitemap, ItemList, JSON-LD auto-picked-up
- [ ] **Docs updated**: new row appended to the feature table in BOTH `README.md` and `CLAUDE.md`, tool count (`N종`) bumped, CLAUDE.md date refreshed
