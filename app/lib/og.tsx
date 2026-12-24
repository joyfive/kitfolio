import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { HUB, OG_BADGE, SITE, actionOf, categoryOf, getTool, type Lang } from "./content";

/* ============================================================
   동적 OG 이미지 (1200×630): 레지스트리의 og.title 소비.
   각 라우트의 opengraph-image.tsx 가 toolOgImage()/hubOgImage() 호출.
   폰트는 빌드 시 로컬 파일에서 로드 (한글 글리프 필요 → Noto Sans KR).

   디자인 (2026-12-10, 토스 스타일 캐러셀 카드):
   - 가운데 네이비 카드 한 장 = 이 도구. 안에는 카테고리·작업 칩, 제목, 맨 아래 로고 + OG_BADGE 칩만 둔다.
     설명 문장(og.subtitle)은 이미지에 넣지 않는다. 그 문장은 og:description 으로 링크 카드에 따로 나온다.
   - 양옆은 글자 없는 glacier-50 스켈레톤 카드, 카드 아래 캐러셀 점 4개 중 2번째 활성.
     카드 윗면부터 점까지 한 묶음으로 세로 가운데 정렬.
   - 링크 카드에서 약 0.4배로 줄어 보이므로 사이트 값의 2.5배 안팎을 쓴다 (카드 라운드 16 → 40).
   - 네이버·카카오는 가운데를 정사각형으로 자르므로 가운데 카드는 630px 보다 좁은 560px 이다.
     양옆 카드와 점은 잘려도 되는 장식이다.
   ============================================================ */

export const OG_SIZE = { width: 1200, height: 630 };

/* 사이트 토큰 값 (globals.css): Satori 는 CSS 변수를 못 읽으므로 같은 값을 적는다 */
const C = {
  card: "#F0F6FC",
  surface: "#E1EDF9",
  dotOff: "#BCC6DB",
  white: "#FFFFFF",
  navy: "#0F1B45",
  glacier: "#69A5E3",
  lemon: "#F4E846",
};

const CARD_W = 560;
const CARD_H = 470;
const SIDE_GAP = 32;

/* 브랜드 심볼 (public/favicon-96.png 와 같은 모양), 네이비 면 위에 올리는 밝은 버전 */
const LOGO_SVG =
  '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">' +
  '<path d="M1 7V1H2.76471V3.15858H3.58824L5.02353 1H6.92941L5.14118 3.78698L7 7H5.07059L3.6 4.55385H2.76471V7H1Z" fill="#FFFFFF"/>' +
  '<rect x="1" y="9" width="6" height="6" rx="1" fill="#C3DBF4"/>' +
  '<rect x="9" y="9" width="6" height="6" rx="1" fill="#69A5E3"/>' +
  '<rect x="9" y="1" width="6" height="6" rx="1" fill="#87B7E9"/></svg>';
const LOGO_DATA_URI =
  "data:image/svg+xml;base64," + Buffer.from(LOGO_SVG).toString("base64");

let fontsPromise: Promise<{ bold: Buffer; medium: Buffer }> | null = null;
function loadFonts() {
  const dir = join(process.cwd(), "app", "lib", "fonts");
  fontsPromise ??= Promise.all([
    readFile(join(dir, "NotoSansKR-Bold.ttf")),
    readFile(join(dir, "NotoSansKR-Medium.ttf")),
  ]).then(([bold, medium]) => ({ bold, medium }));
  return fontsPromise;
}

type Seg = { text: string; accent: boolean };

/**
 * 제목을 낱말 단위로 나눈다. Satori 는 span 이 섞인 줄을 span 단위로만 감싸므로,
 * 낱말(띄어쓰기 단위)마다 묶어야 "합치기부터"처럼 색이 바뀌는 낱말이 중간에서 끊기지 않는다.
 */
function titleWords(pre: string, accent = "", post = "") {
  const words: Seg[][] = [[]];
  for (const [text, isAccent] of [[pre, false], [accent, true], [post, false]] as const) {
    text.split(/( )/).forEach((part) => {
      if (part === " ") words.push([]);
      else if (part) words[words.length - 1].push({ text: part, accent: isAccent });
    });
  }
  return words.filter((w) => w.length);
}

function Chip({ text, bg, color, size = 22 }: { text: string; bg: string; color: string; size?: number }) {
  return (
    <div
      style={{
        display: "flex",
        padding: "6px 18px",
        borderRadius: 14,
        background: bg,
        color,
        fontSize: size,
        fontWeight: 700,
      }}
    >
      {text}
    </div>
  );
}

/** 양옆 카드: 글자 없는 스켈레톤. 보이는 쪽 288px 안에 가운데 카드와 같은 구조(칩 · 제목 두 줄 · 아래 줄) */
function SideCard({ side }: { side: "left" | "right" }) {
  const bar = (w: number, h: number, mt = 0) => (
    <div style={{ width: w, height: h, borderRadius: h / 2, background: C.surface, marginTop: mt }} />
  );
  return (
    <div
      style={{
        position: "absolute",
        top: 0,
        [side]: -(CARD_W + SIDE_GAP),
        width: CARD_W,
        height: CARD_H,
        display: "flex",
        justifyContent: side === "left" ? "flex-end" : "flex-start",
        background: C.card,
        borderRadius: 40,
      }}
    >
      <div style={{ width: 288, display: "flex", flexDirection: "column", padding: "48px 48px 40px" }}>
        <div style={{ display: "flex", gap: 10 }}>
          {bar(96, 34)}
          {bar(60, 34)}
        </div>
        {bar(180, 44, 34)}
        {bar(120, 44, 16)}
        <div style={{ marginTop: "auto", display: "flex", gap: 10 }}>
          {bar(120, 30)}
          {bar(56, 30)}
        </div>
      </div>
    </div>
  );
}

type OgInput = {
  category?: string;
  action?: string;
  title: Seg[][];
  chips: string[];
};

async function renderOg({ category, action, title, chips }: OgInput) {
  const { bold, medium } = await loadFonts();
  const len = title.flat().map((s) => s.text).join(" ").length;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: C.white,
          fontFamily: "NotoSansKR",
        }}
      >
        {/* 카드 윗면부터 캐러셀 점까지 한 묶음, 세로 가운데 */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 28 }}>
          <div style={{ display: "flex", position: "relative", width: CARD_W, height: CARD_H }}>
            <SideCard side="left" />
            <SideCard side="right" />
            <div
              style={{
                width: CARD_W,
                height: CARD_H,
                display: "flex",
                flexDirection: "column",
                padding: "48px 48px 40px",
                background: C.navy,
                borderRadius: 40,
              }}
            >
              <div style={{ display: "flex", gap: 10 }}>
                {category && <Chip text={category} bg={C.lemon} color={C.navy} />}
                {action && <Chip text={action} bg={C.glacier} color={C.navy} />}
              </div>
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  columnGap: 15,
                  marginTop: 26,
                  fontSize: len > 22 ? 52 : 64, // 긴 영문 도구명은 세 줄이 되지 않게 한 단계 작게
                  fontWeight: 700,
                  color: C.white,
                  letterSpacing: "-1.5px",
                  lineHeight: 1.22,
                }}
              >
                {title.map((word, i) => (
                  <div key={i} style={{ display: "flex" }}>
                    {word.map((seg, j) => (
                      <span key={j} style={seg.accent ? { color: C.lemon } : undefined}>
                        {seg.text}
                      </span>
                    ))}
                  </div>
                ))}
              </div>
              {/* 브랜드 + 칩: 카드 안 맨 아래 */}
              <div style={{ marginTop: "auto", display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginRight: 6 }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={LOGO_DATA_URI} width={30} height={30} alt="" />
                  <div style={{ fontSize: 24, fontWeight: 700, color: C.white }}>{SITE.name}</div>
                </div>
                {chips.map((c) => (
                  <Chip key={c} text={c} bg={C.glacier} color={C.navy} size={18} />
                ))}
              </div>
            </div>
          </div>
          {/* 캐러셀 점: 4개 중 2번째 활성 */}
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            {[0, 1, 2, 3].map((k) => (
              <div
                key={k}
                style={{
                  width: k === 1 ? 36 : 12,
                  height: 12,
                  borderRadius: 6,
                  background: k === 1 ? C.glacier : C.dotOff,
                }}
              />
            ))}
          </div>
        </div>
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: [
        { name: "NotoSansKR", data: bold, weight: 700, style: "normal" },
        { name: "NotoSansKR", data: medium, weight: 500, style: "normal" },
      ],
    },
  );
}

const badgeChips = (lang: Lang) => OG_BADGE[lang].split(" · ");

/** 도구 페이지 OG 이미지 */
export function toolOgImage(slug: string, lang: Lang) {
  const t = getTool(slug);
  return renderOg({
    category: categoryOf(t.category).label[lang],
    action: actionOf(t.actions[0]).label[lang],
    title: titleWords(t.og?.[lang]?.title ?? t.name[lang]),
    chips: badgeChips(lang),
  });
}

/** 허브 OG 이미지: 허브 히어로 제목(강조 포함)과 같은 문장 */
export function hubOgImage(lang: Lang) {
  const { h1 } = HUB.hero[lang];
  return renderOg({
    category: HUB_OG_CHIP[lang],
    title: titleWords(h1.pre, h1.accent, h1.post),
    chips: badgeChips(lang),
  });
}

/** 업무 프롬프트 OG 이미지: 대표 이미지 없이 글 제목으로 만든다 (목록 썸네일과 같은 규칙) */
export function promptOgImage(title: string, lang: Lang) {
  return renderOg({ category: PROMPT_OG_BADGE[lang], title: titleWords(title), chips: [] });
}

/** 한끗UI 플레이그라운드 OG 이미지. 편 페이지는 요소 수를 칩으로 붙인다. */
export function playOgImage(title: string, count?: number) {
  return renderOg({ category: "한끗UI", title: titleWords(title), chips: count ? [`${count}종 체험`] : [] });
}

const HUB_OG_CHIP = { ko: "웹 도구 모음", en: "Web tools" } as const;
const PROMPT_OG_BADGE = { ko: "업무 프롬프트", en: "Work prompt" } as const;
