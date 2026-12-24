/* ============================================================
   UI 플레이그라운드 데이터 검사

   요소마다 명칭 · 프롬프트 · 라이브러리가 빠짐없이 있고, 화면 예시와 연결되는지 본다.
   국문 전용이라 hreflang 은 ko · x-default 만 나간다.
   ============================================================ */
import { test, describe } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { KO_DESCRIPTION_MAX, KO_TITLE_MAX, SITE } from "../content.ts";
import { EPISODES, LINEUP, PLAY_HOME, buildSkill, playPaths } from "../play/web/index.ts";
import { knowsLibrary } from "../play/install.ts";
import sitemap from "../../sitemap.ts";

const len = (s: string) => [...s].length;
const read = (f: string) => fs.readFileSync(path.join(process.cwd(), "app/components/play", f), "utf8");

describe("UI 플레이그라운드", () => {
  test("title · description 이 네이버 기준 안에 있다", () => {
    for (const s of [PLAY_HOME.seo, ...EPISODES.map((e) => e.seo)]) {
      assert.ok(len(s.title) <= KO_TITLE_MAX, `${len(s.title)}자: ${s.title}`);
      assert.ok(len(s.description) <= KO_DESCRIPTION_MAX, `${len(s.description)}자: ${s.description}`);
      for (const f of [s.title, s.description]) {
        const words = f.split(/[\s·,.()|:?!]+/).filter((w) => len(w) >= 2);
        assert.equal(new Set(words).size, words.length, `낱말 반복: ${f}`);
      }
    }
  });

  for (const ep of EPISODES) {
    test(`${ep.topic}: 요소 12종이 명칭 · 프롬프트 · 라이브러리 · 예시를 갖는다`, () => {
      assert.ok(LINEUP.some((l) => l.slug === ep.slug && l.topic === ep.topic), "LINEUP 에 없음");
      assert.equal(ep.items.length, 12);
      assert.equal(new Set(ep.items.map((i) => i.id)).size, 12, "id 중복");
      const file = `${ep.slug[0].toUpperCase()}${ep.slug.slice(1)}Demos.tsx`;
      const demos = read(file).split("_DEMOS")[1] ?? "";
      for (const it of ep.items) {
        assert.ok(it.terms.length && it.libs.length && it.tips.length, `${it.id}: 명칭 · 라이브러리 · 이유와 예외`);
        assert.ok(it.tag.endsWith(`(${it.terms[0].en})`), `${it.id}: 요소명 ${it.tag} 과 첫 명칭이 다름`);
        assert.ok(len(it.prompt) >= 80, `${it.id}: 프롬프트가 너무 짧음`);
        for (const l of it.libs) {
          assert.match(l.url, /^https:\/\//);
          assert.ok(knowsLibrary(l.name), `${l.name}: install.ts 에 없음`);
        }
        assert.match(demos, new RegExp(`(^|\\s)"?${it.id}"?: `, "m"), `${file}: ${it.id} 예시 없음`);
      }
    });

    test(`${ep.topic}: 스킬 문서가 프롬프트를 모두 담는다`, () => {
      const md = buildSkill(ep, SITE.url);
      assert.ok(md.startsWith(`---\nname: ${ep.skill.name}\ndescription: `));
      assert.doesNotMatch(ep.skill.description, /: |[<>#]/, "YAML 한 줄 값으로 안전해야 한다");
      for (const it of ep.items) assert.ok(md.includes(it.prompt), it.id);
    });
  }

  test("채널명 · 편 번호 · 영상 이야기가 화면에 나오지 않는다", () => {
    const shown = JSON.stringify([PLAY_HOME, LINEUP, EPISODES, EPISODES.map((e) => buildSkill(e, SITE.url))]);
    assert.doesNotMatch(shown, /한끗|hankkeut|영상|실무에서는|"00\d"/);
    for (const f of ["Playground.tsx", "PlayHome.tsx", "EpisodePage.tsx"]) assert.doesNotMatch(read(f), /한끗|hankkeut/, f);
  });

  test("sitemap 에 국문 주소만 있다", () => {
    const urls = sitemap().map((e) => e.url);
    for (const p of playPaths()) {
      assert.ok(urls.includes(SITE.url + p), p);
      assert.ok(!urls.includes(`${SITE.url}/en${p}`), `/en${p}`);
    }
  });
});
