/* ============================================================
   국문 검색 결과 문구 길이 검사 (네이버 서치어드바이저 기준)

   - <title>: 사이트 이름을 포함해 40자 이내. 넘으면 brandedTitle() 이 사이트 이름을 빼므로
     레지스트리 제목 자체는 40자 이내여야 한다.
   - meta description: 80자 이내, 1~2문장.
   - 한 필드 안에서 같은 낱말(2자 이상)을 두 번 쓰지 않는다 (반복 키워드는 네이버 불이익 사유).
   글자 수는 코드 포인트로 센다.
   ============================================================ */
import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { HUB, KO_DESCRIPTION_MAX, KO_TITLE_MAX, LEGAL, LEGAL_SLUGS, brandedTitle, publishedTools } from "../content.ts";
import { getAllPostsMeta } from "../blog.ts";
import { getAllPromptsMeta } from "../prompts.ts";

const len = (s: string) => [...s].length;
const sentences = (s: string) => (s.match(/[.!?](\s|$)/g) ?? []).length;

function repeatedWords(s: string): string[] {
  const words = s.split(/[\s·,.()|:?!]+/).filter((w) => len(w) >= 2);
  return [...new Set(words.filter((w, i) => words.indexOf(w) !== i))];
}

function checkTitle(label: string, title: string) {
  assert.ok(len(title) <= KO_TITLE_MAX, `${label} title ${len(title)}자 > ${KO_TITLE_MAX}: ${title}`);
  assert.ok(len(brandedTitle(title, "ko")) <= KO_TITLE_MAX, `${label} <title> ${len(brandedTitle(title, "ko"))}자`);
  assert.deepEqual(repeatedWords(title), [], `${label} title 낱말 반복: ${title}`);
}

function checkDescription(label: string, d: string, { repeat = true } = {}) {
  assert.ok(len(d) <= KO_DESCRIPTION_MAX, `${label} description ${len(d)}자 > ${KO_DESCRIPTION_MAX}: ${d}`);
  assert.ok(sentences(d) <= 2, `${label} description 은 1~2문장: ${d}`);
  if (repeat) assert.deepEqual(repeatedWords(d), [], `${label} description 낱말 반복: ${d}`);
}

describe("국문 title·description 길이 (네이버 기준)", () => {
  test("도구 페이지", () => {
    for (const t of publishedTools()) {
      const s = t.seo.ko;
      checkTitle(t.slug, s.title!);
      checkDescription(t.slug, s.description!);
      assert.equal(t.content.ko.description, s.description, `${t.slug} content.description 은 seo.description 과 같은 문장`);
    }
  });

  test("허브·약관 등 고정 페이지", () => {
    checkDescription("hub", HUB.seo.ko.description);
    for (const slug of LEGAL_SLUGS) {
      const s = LEGAL[slug].seo.ko;
      assert.ok(len(s.title) <= KO_TITLE_MAX, `${slug} title`);
      checkDescription(slug, s.description);
    }
  });

  test("블로그·업무 프롬프트 글", () => {
    for (const m of [...getAllPostsMeta("ko"), ...getAllPromptsMeta("ko")]) {
      checkTitle(m.slug, m.title);
      checkDescription(m.slug, m.description, { repeat: false });
    }
  });

  test("사이트 이름은 40자 안에서만 붙는다", () => {
    assert.equal(brandedTitle("연차 계산기", "ko"), "연차 계산기 | Kitfolio");
    const long = "가".repeat(35);
    assert.equal(brandedTitle(long, "ko"), long);
    assert.equal(brandedTitle(long, "en"), `${long} | Kitfolio`);
  });
});
