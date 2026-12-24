/* ============================================================
   페이지 = 도구 단위 검사

   도구 하나는 독립 URL 페이지 하나(`/<slug>` · `/en/<slug>`)이고, 레지스트리 항목 하나다.
   레지스트리에 ready 로 넣으면 허브 카드 · sitemap · 허브 ItemList · 메타데이터 ·
   WebApplication/BreadcrumbList/FAQPage JSON-LD 가 자동으로 따라온다 (publishedTools · buildToolMetadata ·
   toolJsonLd). 이 테스트는 그 연결이 끊긴 경우를 잡는다:
   - 레지스트리에 없는 도구 페이지 (카드·sitemap·SEO 에서 빠진다)
   - 페이지가 없는 공개 도구 (카드가 404 로 간다)
   - KO/EN 페이지·OG 이미지 누락, 다른 slug·언어로 연결된 래퍼
   `?mode=` 탭은 페이지가 아니므로 여기서 다루지 않는다.
   ============================================================ */
import { test, describe } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { CATEGORIES, LEGAL_SLUGS, SITE, TOOLS, buildHubMetadata, buildToolMetadata, categoryOf, hubJsonLd, publishedTools, toolDefinition, toolJsonLd } from "../content.ts";
import { toolGuideContext } from "../tool-guide-context.ts";
import sitemap from "../../sitemap.ts";

const APP = path.join(process.cwd(), "app");
// 도구가 아닌 페이지: 소개·문의·약관 · 블로그 · 업무 프롬프트 · 플레이그라운드(/play/web) · EN 루트(app/en/page.tsx = EN 허브)
const NON_TOOL_ROUTES = new Set<string>([...LEGAL_SLUGS, "blog", "prompts", "en"]);

function pageDirs(base: string): string[] {
  return fs
    .readdirSync(base, { withFileTypes: true })
    .filter((d) => d.isDirectory() && fs.existsSync(path.join(base, d.name, "page.tsx")))
    .map((d) => d.name);
}

/** 페이지 래퍼가 렌더하는 컴포넌트 소스 (로컬 import 를 두 단계까지 따라간다:
 *  계산기 묶음은 하위 폴더 컴포넌트가 공통 셸을 import 하는 구조라서) */
function componentSource(pageFile: string): string {
  const seen = new Set<string>();
  let out = "";
  const visit = (file: string, depth: number) => {
    if (seen.has(file) || !fs.existsSync(file)) return;
    seen.add(file);
    const src = fs.readFileSync(file, "utf8");
    out += src;
    if (depth === 0) return;
    for (const m of src.matchAll(/from "(\.{1,2}\/[\w/.-]+)"/g)) {
      const base = path.resolve(path.dirname(file), m[1]);
      for (const f of [base + ".tsx", base + ".ts", path.join(base, "index.tsx")]) visit(f, depth - 1);
    }
  };
  visit(pageFile, 3);
  return out;
}

const published = publishedTools();
const slugs = new Set(published.map((t) => t.slug));

describe("페이지 ↔ 레지스트리", () => {
  test("모든 도구 페이지가 레지스트리의 공개 도구다 (KO · EN)", () => {
    for (const base of [APP, path.join(APP, "en")]) {
      for (const dir of pageDirs(base)) {
        if (NON_TOOL_ROUTES.has(dir)) continue;
        assert.ok(slugs.has(dir), `${path.relative(APP, path.join(base, dir))}: 레지스트리에 ready 도구로 없음`);
      }
    }
  });

  for (const t of published) {
    test(`${t.slug}: KO/EN 페이지 · OG 이미지 · 메타데이터 · JSON-LD 연결`, () => {
      for (const lang of ["ko", "en"] as const) {
        const dir = lang === "ko" ? path.join(APP, t.slug) : path.join(APP, "en", t.slug);
        const page = path.join(dir, "page.tsx");
        const og = path.join(dir, "opengraph-image.tsx");
        assert.ok(fs.existsSync(page), `${page} 없음`);
        assert.ok(fs.existsSync(og), `${og} 없음`);
        const src = fs.readFileSync(page, "utf8");
        assert.ok(src.includes(`buildToolMetadata("${t.slug}", "${lang}")`), `${page}: buildToolMetadata("${t.slug}", "${lang}")`);
        assert.ok(src.includes(`toolJsonLd("${t.slug}", "${lang}")`), `${page}: toolJsonLd("${t.slug}", "${lang}")`);
        assert.ok(fs.readFileSync(og, "utf8").includes(`toolOgImage("${t.slug}", "${lang}")`), `${og}: toolOgImage("${t.slug}", "${lang}")`);
      }
      const comp = componentSource(path.join(APP, t.slug, "page.tsx"));
      for (const part of ["<PageHead", "<RelatedTools"])
        assert.ok(comp.includes(part), `${t.slug}: 컴포넌트에 ${part} 없음`);
      assert.ok(comp.includes("<ToolSupport"), `${t.slug}: ToolSupport 연결 없음`);
      if (t.slug !== "pdf-tools") assert.ok(comp.includes("<ToolGuide"), `${t.slug}: ToolGuide 연결 없음`);
      for (const lang of ["ko", "en"] as const) {
        if (t.slug !== "pdf-tools") {
          assert.ok(toolGuideContext(t.slug, lang)?.trim(), `${t.slug}/${lang}: 실제 사용 상황 누락`);
        }
        const copy = t.content[lang];
        assert.ok(copy.howItWorks && copy.howItWorks.length >= 2, `${t.slug}/${lang}: 사용 순서 누락`);
        assert.ok(copy.examples?.every((example) => example.title && example.input && example.result) && copy.examples.length > 0,
          `${t.slug}/${lang}: 입력과 결과를 포함한 예시 누락`);
        assert.ok(copy.guide?.length, `${t.slug}/${lang}: 배경 설명 누락`);
        const jsonLd = toolJsonLd(t.slug, lang);
        assert.ok(Array.isArray(jsonLd));
        const faq = jsonLd.find((entry) => entry["@type"] === "FAQPage");
        assert.ok(faq && "mainEntity" in faq);
        assert.deepEqual(
          faq.mainEntity.map((entry) => ({ question: entry.name, answer: entry.acceptedAnswer.text })),
          t.faq?.[lang],
        );
      }
    });
  }
});

describe("자동 노출: 허브 · sitemap · ItemList", () => {
  test("sitemap 에 모든 공개 도구 페이지가 KO · EN 으로 들어 있다", () => {
    const urls = new Set(sitemap().map((e) => e.url));
    for (const t of published) {
      assert.ok(urls.has(`${SITE.url}/${t.slug}`), `sitemap: /${t.slug}`);
      assert.ok(urls.has(`${SITE.url}/en/${t.slug}`), `sitemap: /en/${t.slug}`);
    }
  });

  test("hreflang 은 메타데이터와 sitemap 이 같은 코드(ko · en + x-default)를 쓴다", () => {
    const expected = ["en", "ko", "x-default"];
    for (const lang of ["ko", "en"] as const) {
      assert.deepEqual(Object.keys(buildHubMetadata(lang).alternates?.languages ?? {}).sort(), expected, `hub/${lang}`);
      for (const t of published)
        assert.deepEqual(Object.keys(buildToolMetadata(t.slug, lang).alternates?.languages ?? {}).sort(), expected, `${t.slug}/${lang}`);
    }
    for (const e of sitemap()) {
      const keys = Object.keys(e.alternates?.languages ?? {});
      assert.ok(keys.includes("x-default"), `sitemap x-default 누락: ${e.url}`);
      assert.ok(keys.every((k) => ["ko", "en", "x-default"].includes(k)), `sitemap hreflang 코드: ${e.url} ${keys}`);
    }
  });

  test("허브 ItemList 는 공개 도구 전체와 같다", () => {
    for (const lang of ["ko", "en"] as const) {
      const list = (hubJsonLd(lang)[1] as { itemListElement: { name: string }[] }).itemListElement;
      assert.equal(list.length, published.length);
      // 이름은 검색 제목이 아니라 도구명 (h1 · 허브 카드와 같은 값)
      assert.deepEqual(list.map((item) => item.name), published.map((t) => t.name[lang]));
    }
  });

  test("레지스트리는 카테고리 순서로 묶여 있다 (허브 카드 · 문서 표 순서)", () => {
    const order = CATEGORIES.map((c) => c.id);
    const seq = TOOLS.map((t) => order.indexOf(t.category));
    for (let i = 1; i < seq.length; i++)
      assert.ok(seq[i] >= seq[i - 1], `${TOOLS[i].slug}: ${TOOLS[i - 1].slug} 뒤에 올 수 없음`);
  });
});

describe("정의 문장 · 도구 JSON-LD (AEO)", () => {
  type Entry = Record<string, unknown> & { "@type": string };
  for (const t of publishedTools()) {
    test(`${t.slug}: 정의 문장과 WebApplication · BreadcrumbList`, () => {
      for (const lang of ["ko", "en"] as const) {
        const what = t.content[lang].aeo?.what?.trim();
        // 상세 상단(PageHead)과 JSON-LD description 이 같은 정의 문장을 쓴다: 공개 도구는 양 언어 모두 필수
        assert.ok(what, `${t.slug}/${lang}: content.aeo.what 정의 문장 누락`);
        const lead = toolDefinition(t, lang, false);
        assert.ok(what.startsWith(lead) && /[.!?]$/.test(lead), `${t.slug}/${lang}: 상단 정의 문장은 aeo.what 의 첫 문장`);

        const url = SITE.url + (lang === "ko" ? "" : "/en") + "/" + t.slug;
        const entries = toolJsonLd(t.slug, lang) as Entry[];
        const app = entries.find((e) => e["@type"] === "WebApplication")!;
        assert.equal(app.name, t.name[lang], `${t.slug}/${lang}: name 은 도구명`);
        assert.equal(app.description, what, `${t.slug}/${lang}: description 은 정의 문장`);
        assert.equal(app.url, url);
        assert.equal(app.image, url + "/opengraph-image");
        assert.deepEqual(app.offers, { "@type": "Offer", price: "0", priceCurrency: lang === "ko" ? "KRW" : "USD" });
        assert.equal(app.dateModified, t.verifiedAt, `${t.slug}/${lang}: dateModified 는 verifiedAt 이 있을 때만`);

        const crumb = entries.find((e) => e["@type"] === "BreadcrumbList") as unknown as { itemListElement: { position: number; name: string; item: string }[] };
        assert.ok(crumb, `${t.slug}/${lang}: BreadcrumbList 누락`);
        assert.deepEqual(
          crumb.itemListElement.map(({ position, name, item }) => [position, name, item]),
          [
            [1, SITE.name, SITE.url + (lang === "ko" ? "/" : "/en")],
            [2, categoryOf(t.category).label[lang], SITE.url + (lang === "ko" ? "/" : "/en") + "?cat=" + t.category],
            [3, t.name[lang], url],
          ],
        );
      }
    });
  }
});
