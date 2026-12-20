/* ============================================================
   이미지 프롬프트 생성기: 조립 엔진
   ============================================================ */
import { test, describe } from "node:test";
import assert from "node:assert/strict";
import {
  PRESETS,
  RATIOS,
  COMPOSITIONS,
  buildPrompt,
  checklist,
  followUps,
  normalizeHex,
  presetOf,
} from "../build";

const base = { preset: "product", subject: "유리병에 담긴 콜드브루 커피" };

describe("프리셋 데이터", () => {
  test("모든 프리셋은 한·영 라벨·요청·스타일·확인 항목을 갖는다", () => {
    const ids = new Set<string>();
    for (const p of PRESETS) {
      assert.ok(!ids.has(p.id), `중복 id ${p.id}`);
      ids.add(p.id);
      for (const lang of ["ko", "en"] as const) {
        assert.ok(p.label[lang] && p.task[lang] && p.avoid[lang], `${p.id} ${lang}`);
        assert.ok(p.styles.length >= 3, `${p.id} 스타일 3개 이상`);
        for (const s of p.styles) assert.ok(s.label[lang] && s.phrase[lang], `${p.id}.${s.id} ${lang}`);
        assert.ok(p.checks.length >= 3 && p.checks.every((c) => c[lang]), `${p.id} checks ${lang}`);
        assert.ok(p.sample.subject[lang], `${p.id} sample ${lang}`);
      }
      assert.ok(RATIOS[p.ratio], `${p.id} ratio`);
      assert.ok(COMPOSITIONS[p.composition], `${p.id} composition`);
    }
  });
  test("모르는 프리셋 id 는 첫 프리셋으로", () => {
    assert.equal(presetOf("nope").id, PRESETS[0].id);
  });
});

describe("buildPrompt", () => {
  test("주제가 비면 빈 문자열", () => {
    assert.equal(buildPrompt({ preset: "product", subject: "   " }, "ko"), "");
  });

  test("기본값만으로 프리셋 첫 스타일·구도·비율과 글자 금지 줄이 들어간다", () => {
    const out = buildPrompt(base, "ko");
    const p = presetOf("product");
    assert.ok(out.startsWith(p.task.ko));
    assert.ok(out.includes(`스타일: ${p.styles[0].phrase.ko}`));
    assert.ok(out.includes(`구도: ${COMPOSITIONS["three-quarter"].phrase.ko}`));
    assert.ok(out.includes("비율: 4:5 세로 (1080×1350px)"));
    assert.ok(out.includes("글자: 이미지 안에 글자·숫자·로고를 넣지 마세요."));
    assert.ok(!out.includes("사용처"));
    assert.ok(!out.includes("참고 이미지"));
  });

  test("줄 순서는 작성 공식대로", () => {
    const out = buildPrompt(
      { ...base, purpose: "상세페이지", audience: "직장인", colors: ["#123456"], text: "COLD BREW", reference: true, avoid: "얼음" },
      "ko",
    );
    const order = ["주제:", "사용처:", "보는 사람:", "스타일:", "구도:", "색:", "비율:", "글자:", "참고 이미지:", "피할 것:"];
    let last = -1;
    for (const key of order) {
      const i = out.indexOf(key);
      assert.ok(i > last, `${key} 순서`);
      last = i;
    }
  });

  test("문구는 줄마다 따옴표로, 빈 줄은 버린다", () => {
    const out = buildPrompt({ ...base, text: "COLD BREW\n\n  하루 한 병  " }, "ko");
    assert.ok(out.includes('\n"COLD BREW"\n"하루 한 병"\n'));
    assert.ok(out.includes("아래 문구만 철자와 줄바꿈 그대로"));
  });

  test("색은 HEX 로 정규화하고 잘못된 값은 버린다", () => {
    const out = buildPrompt({ ...base, colors: ["1e3a5f", "#fff", "red", ""] }, "ko");
    assert.ok(out.includes("색: #1E3A5F, #FFFFFF 위주로"));
    assert.ok(!out.includes("red"));
    const none = buildPrompt({ ...base, colors: ["zz"] }, "ko");
    assert.ok(!none.includes("색:"));
  });

  test("피할 것은 프리셋 기본값 뒤에 사용자 입력을 붙인다", () => {
    const out = buildPrompt({ ...base, avoid: "얼음 조각" }, "ko");
    assert.ok(out.endsWith(`피할 것: ${presetOf("product").avoid.ko}, 얼음 조각`));
  });

  test("영어 프롬프트는 영어 라벨을 쓰고 입력값은 그대로 둔다", () => {
    const out = buildPrompt({ ...base, ratio: "1.91:1", composition: "center", style: "dark" }, "en");
    assert.ok(out.startsWith("Create one product advertising photo."));
    assert.ok(out.includes("Subject: 유리병에 담긴 콜드브루 커피"));
    assert.ok(out.includes("Aspect ratio: 1.91:1 link preview (1200×630px)"));
    assert.ok(out.includes(presetOf("product").styles[2].phrase.en));
  });

  test("모르는 스타일 id 는 첫 스타일로", () => {
    const out = buildPrompt({ ...base, style: "nope" }, "ko");
    assert.ok(out.includes(presetOf("product").styles[0].phrase.ko));
  });
});

describe("normalizeHex", () => {
  test("3자리·# 없는 값·대소문자", () => {
    assert.equal(normalizeHex("abc"), "#AABBCC");
    assert.equal(normalizeHex("#1e3a5f"), "#1E3A5F");
    assert.equal(normalizeHex("#12345"), null);
    assert.equal(normalizeHex(""), null);
  });
});

describe("followUps · checklist", () => {
  test("문구가 있으면 글자 수정 요청이 두 번째에 들어간다", () => {
    const without = followUps(base, "ko");
    const withText = followUps({ ...base, text: "COLD BREW" }, "ko");
    assert.equal(withText.length, without.length + 1);
    assert.ok(withText[1].includes('"COLD BREW"'));
  });
  test("비율 변경 요청은 현재 비율과 다른 비율을 제안한다", () => {
    const f = followUps({ ...base, ratio: "1:1" }, "ko");
    assert.ok(!f[f.length - 1].includes("1:1 정사각형"));
  });
  test("문구가 있으면 철자 검수가 맨 앞, 색까지 있으면 명도대비가 맨 뒤", () => {
    const c = checklist({ ...base, text: "SALE", colors: ["#000000"] }, "ko");
    assert.ok(c[0].includes("철자"));
    assert.ok(c[c.length - 1].includes("명도대비"));
    assert.equal(checklist(base, "ko").length, presetOf("product").checks.length);
  });
});
