/* ============================================================
   업무 프롬프트 (/prompts) 검사

   - 메뉴 경로 토큰 {{ui:<id>}}: 없는 id·언어는 조용히 빈칸이 되지 않고 실패해야 한다
   - content/prompts 의 모든 글: 필수 프론트매터 · 렌더 가능 · 관련 도구 존재
   - ui-paths 상수: 확인일 형식 · 최소 한 언어 경로
   ============================================================ */
import { test, describe } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { UI_PATHS, resolveUiPaths } from "../ui-paths.ts";
import { buildPromptMetadata, getPrompt, getPromptSlugs, oldestUiVerifiedAt, parsePromptBody, promptJsonLd } from "../prompts.ts";
import { getTool } from "../content.ts";

const DATE = /^\d{4}-\d{2}-\d{2}$/;

describe("메뉴 경로 토큰", () => {
  test("토큰을 해당 언어 경로로 바꾸고, 쓰인 경로를 돌려준다", () => {
    const [id, p] = Object.entries(UI_PATHS).find(([, v]) => v.ko)!;
    const { text, used } = resolveUiPaths(`앞 {{ui:${id}}} 뒤 {{ui:${id}}}`, "ko");
    assert.equal(text, `앞 ${p.ko} 뒤 ${p.ko}`);
    assert.deepEqual(used, [{ id, service: p.service, verifiedAt: p.verifiedAt }]);
  });

  test("없는 id 는 실패한다", () => {
    assert.throws(() => resolveUiPaths("{{ui:no-such-path}}", "ko"), /알 수 없는 메뉴 경로/);
  });

  test("해당 언어 경로가 없으면 실패한다", () => {
    const missingEn = Object.entries(UI_PATHS).find(([, v]) => !v.en);
    if (!missingEn) return;
    assert.throws(() => resolveUiPaths(`{{ui:${missingEn[0]}}}`, "en"), /en 경로가 비어 있음/);
  });

  test("토큰이 없으면 본문을 그대로 둔다", () => {
    assert.deepEqual(resolveUiPaths("그냥 {{문장}}", "ko"), { text: "그냥 {{문장}}", used: [] });
  });

  test("가장 오래된 확인일을 고른다", () => {
    assert.equal(
      oldestUiVerifiedAt([
        { id: "a", service: "x", verifiedAt: "2026-11-19" },
        { id: "b", service: "x", verifiedAt: "2026-10-01" },
      ]),
      "2026-10-01",
    );
    assert.equal(oldestUiVerifiedAt([]), null);
  });

  for (const [id, p] of Object.entries(UI_PATHS)) {
    test(`ui-paths ${id}: 확인일 형식 · 경로 존재`, () => {
      assert.match(p.verifiedAt, DATE);
      assert.ok(p.ko || p.en, "ko·en 중 하나는 있어야 한다");
    });
  }
});

describe("content/prompts 글", () => {
  for (const lang of ["ko", "en"] as const) {
    for (const slug of getPromptSlugs(lang)) {
      test(`${slug}.${lang}: 필수 프론트매터 · 렌더 · 관련 도구`, () => {
        const post = getPrompt(slug, lang);
        assert.ok(post, "렌더 실패");
        const { meta, html } = post;
        assert.ok(meta.title && meta.title !== slug, "title 필수");
        assert.ok(meta.description, "description 필수");
        assert.match(meta.date, DATE, "date(게재일) 필수 · YYYY-MM-DD");
        if (meta.updated) assert.match(meta.updated, DATE);
        assert.ok(!/\{\{ui:/.test(html), "치환되지 않은 메뉴 경로 토큰");
        for (const s of meta.relatedTools) assert.doesNotThrow(() => getTool(s), `relatedTools: ${s} 없음`);
      });
    }
  }

  test("파일 이름 규칙: <slug>.<ko|en>.md 또는 _ 로 시작하는 템플릿", () => {
    const dir = path.join(process.cwd(), "content", "prompts");
    if (!fs.existsSync(dir)) return;
    for (const f of fs.readdirSync(dir)) {
      if (f === "README.md" || f.startsWith("_")) continue;
      assert.match(f, /^[a-z0-9][a-z0-9-]*\.(ko|en)\.md$/, `${f}: 파일 이름 규칙 위반`);
    }
  });
});

test("SEO 전수 검사와 재검수 프롬프트는 별도로 복사하며 대표 주소를 공유한다", () => {
  const slug = "website-seo-audit";
  const post = getPrompt(slug, "ko");
  assert.ok(post?.primaryPrompt);
  assert.match(post.primaryPrompt, /먼저 고칠 3개, 쉬운 말로/);
  assert.match(post.primaryPrompt, /Search Console/);
  assert.doesNotMatch(post.primaryPrompt, /\/seo audit|수정한 URL/);
  assert.match(post.html, /수정한 URL/);
  const metadata = buildPromptMetadata(slug, "ko");
  const canonical = "/prompts/" + slug;
  assert.equal(metadata.alternates?.canonical, canonical);
  assert.equal(metadata.openGraph?.url, canonical);
  assert.equal(promptJsonLd(post.meta).url, "https://kitfolio.app" + canonical);
});

describe("프롬프트 탭", () => {
  test("스킬 섹션이 없는 기존 글은 대표 프롬프트와 본문만 렌더한다", () => {
    const post = parsePromptBody("## 프롬프트\n\n~~~text\n## 스킬\n~~~\n\n## 적용 방법\n\n~~~\n추가 예시\n~~~");
    assert.equal(post.primaryPrompt, "## 스킬");
    assert.equal(post.tabs, null);
    assert.match(post.html, /적용 방법/);
    assert.match(post.html, /추가 예시/);
    assert.doesNotMatch(post.html, /프롬프트/);
  });

  test("영문 글도 탭 제목, 설명, 코드, 공통 본문을 분리한다", () => {
    const post = parsePromptBody([
      "## Prompt | Paste", "~~~", "## Body", "~~~", "1. First",
      "## Skill | Run", "### Setup", "~~~bash", "/setup", "~~~",
      "## Body", "More info",
    ].join("\n"));
    assert.equal(post.primaryPrompt, "## Body");
    assert.deepEqual(post.tabs?.labels, { prompt: "Paste", skill: "Run" });
    assert.equal(post.tabs.previewHtml, "");
    assert.match(post.tabs.instructionsHtml, /<li>First/);
    assert.deepEqual(post.tabs.skillBlocks.at(-1), { command: "/setup", number: 1 });
    assert.equal(post.html.trim(), "<p>More info</p>");
  });

  test("본문과 탭 이름은 선택이며 스킬 명령을 대표 프롬프트로 쓰지 않는다", () => {
    const post = parsePromptBody("## 프롬프트\n~~~\n본문 내용\n~~~\n## 스킬\n설치 안내");
    assert.deepEqual(post.tabs?.labels, { prompt: "프롬프트", skill: "스킬" });
    assert.equal(post.html, "");
    assert.throws(() => parsePromptBody("## 프롬프트\n## 스킬\n~~~\n/setup\n~~~"), /대표 코드/);
  });

  test("SEO 글의 사용법, 미리보기와 네 명령어는 해당 탭에만 표시된다", () => {
    const post = getPrompt("website-seo-audit", "ko")!;
    assert.ok(post.tabs);
    assert.match(post.tabs.previewHtml, /pricing.svg/);
    assert.match(post.tabs.instructionsHtml, /사이트 주소와 종류/);
    assert.deepEqual(post.tabs.skillBlocks.flatMap(b => "command" in b ? [b.command] : []), [
      "/plugin marketplace add AgriciDaniel/claude-seo",
      "/plugin install claude-seo@agricidaniel-claude-seo",
      "/seo setup",
      "/seo audit {사이트}",
    ]);
    assert.doesNotMatch(post.html, /pricing.svg|report.svg|\/seo setup/);
    assert.match(post.html, /어떤 방식이 맞을까요/);
  });
});

test("SEO 영어판은 한국어판과 상호 연결되고 독립된 영문 프롬프트와 명령어를 제공한다", () => {
  const slug = "website-seo-audit";
  const ko = getPrompt(slug, "ko")!;
  const en = getPrompt(slug, "en")!;
  assert.ok(en.primaryPrompt && en.tabs && ko.tabs);
  assert.match(en.primaryPrompt, /Top 3 fixes in plain English/);
  assert.doesNotMatch(en.primaryPrompt, /\/seo audit|updated URL/);
  assert.match(en.html, /updated URL/);
  assert.match(en.tabs.previewHtml, /pricing\.en\.svg/);
  const commands = (tabs: NonNullable<typeof en.tabs>) =>
    tabs.skillBlocks.flatMap(b => "command" in b ? [b.command] : []);
  assert.deepEqual(commands(en.tabs), [...commands(ko.tabs).slice(0, 3), "/seo audit {site}"]);
  assert.deepEqual(en.meta.relatedTools, ko.meta.relatedTools);
  const pathKo = "/prompts/" + slug;
  const pathEn = "/en" + pathKo;
  for (const lang of ["ko", "en"] as const) {
    const meta = buildPromptMetadata(slug, lang);
    assert.equal(meta.alternates?.canonical, lang === "ko" ? pathKo : pathEn);
    assert.deepEqual(meta.alternates?.languages, { ko: pathKo, en: pathEn, "x-default": pathKo });
  }
  assert.equal(promptJsonLd(en.meta).inLanguage, "en-US");
});
