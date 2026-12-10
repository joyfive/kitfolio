import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { HUB, OG_BADGE, SITE, categoryOf, getTool, type Lang } from "./content";

/* ============================================================
   동적 OG 이미지 (1200×630): 레지스트리의 og.title / og.subtitle 소비.
   각 라우트의 opengraph-image.tsx 가 toolOgImage()/hubOgImage() 호출.
   폰트는 빌드 시 로컬 파일에서 로드 (한글 글리프 필요 → Noto Sans KR).
   ============================================================ */

export const OG_SIZE = { width: 1200, height: 630 };

/* 브랜드 심볼 (public/favicon-96.png 와 같은 모양): Satori 는 SVG 데이터 URI 이미지를 렌더 */
const LOGO_SVG =
  '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">' +
  '<path d="M1 7V1H2.76471V3.15858H3.58824L5.02353 1H6.92941L5.14118 3.78698L7 7H5.07059L3.6 4.55385H2.76471V7H1Z" fill="#50535E"/>' +
  '<rect x="1" y="9" width="6" height="6" rx="1" fill="#D4D9E5"/>' +
  '<rect x="9" y="9" width="6" height="6" rx="1" fill="#9B9FAB"/>' +
  '<rect x="9" y="1" width="6" height="6" rx="1" fill="#737782"/></svg>';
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

/* 사이트 토큰 값 (globals.css): Satori 는 CSS 변수를 못 읽으므로 같은 값을 적는다 */
const C = {
  page: "#F2F5FF", // blue-gray-50: 페이지 배경
  surface: "#E5EAF6", // blue-gray-100 (--surface): 칩 면
  white: "#FFFFFF", // 카드 면
  fg: "#21242D", // blue-gray-950 (--fg)
  fgBody: "#50535E", // blue-gray-800 (--fg-body)
  fgMuted: "#61646F", // blue-gray-700 (--fg-muted)
  primary: "#2d5dc8", // blue-primary-700
  primaryWeak: "#e3e7fc", // blue-primary-100
};

type OgInput = {
  /** 카드 맨 위 분류 pill (도구 = 주제 카테고리) */
  eyebrow?: string;
  /** 제목. accent 가 있으면 그 부분만 primary 색 (허브 히어로와 같은 규칙) */
  title: { pre: string; accent?: string; post?: string };
  subtitle?: string;
  /** 하단 브랜드 옆 회색 칩 */
  chips?: string[];
};

/**
 * 제목을 낱말 단위로 나눈다. Satori 는 span 이 섞인 줄을 span 단위로만 감싸므로,
 * 낱말(띄어쓰기 단위)마다 묶어야 "합치기부터"처럼 색이 바뀌는 낱말이 중간에서 끊기지 않는다.
 */
function titleWords(t: OgInput["title"]) {
  const words: { text: string; accent: boolean }[][] = [[]];
  for (const [text, accent] of [[t.pre, false], [t.accent ?? "", true], [t.post ?? "", false]] as const) {
    text.split(/( )/).forEach((part) => {
      if (part === " ") words.push([]);
      else if (part) words[words.length - 1].push({ text: part, accent });
    });
  }
  return words.filter((w) => w.length);
}

/** 긴 제목(영문 도구명 등)은 세 줄이 되지 않게 한 단계 줄인다 */
function titleSize(t: OgInput["title"]) {
  const len = [t.pre, t.accent, t.post].join("").length;
  return len > 30 ? 56 : 66;
}

/*
  토스(TDS) 방식: 페이지 배경 위 테두리·그림자 없는 흰 카드 한 장, 굵은 제목과 여백으로 위계.
  OG 는 링크 카드에서 약 0.4배로 줄어 보이므로 사이트 값의 2.5배 안팎을 쓴다
  (카드 라운드 16 → 40, 칩 라운드 8 → 20).
  네이버·카카오는 1200×630 을 가운데 정사각형으로 자르므로 모든 요소를 가로 630px 안에 가운데 정렬한다.
*/
async function renderOg({ eyebrow, title, subtitle, chips = [] }: OgInput) {
  const { bold, medium } = await loadFonts();
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          padding: 40,
          background: C.page,
          fontFamily: "NotoSansKR",
        }}
      >
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            background: C.white,
            borderRadius: 40,
            padding: "0 40px 48px",
          }}
        >
          {/* 분류 · 제목 · 설명: 남는 높이의 가운데 */}
          <div
            style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              width: 620,
              textAlign: "center",
            }}
          >
            {eyebrow && (
              <div
                style={{
                  display: "flex",
                  padding: "10px 24px",
                  borderRadius: 999,
                  background: C.primaryWeak,
                  color: C.primary,
                  fontSize: 24,
                  fontWeight: 700,
                  marginBottom: 28,
                }}
              >
                {eyebrow}
              </div>
            )}
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                justifyContent: "center",
                columnGap: 17,
                fontSize: titleSize(title),
                fontWeight: 700,
                color: C.fg,
                letterSpacing: "-2px",
                lineHeight: 1.22,
                textAlign: "center",
                wordBreak: "keep-all",
              }}
            >
              {titleWords(title).map((word, i) => (
                <div key={i} style={{ display: "flex" }}>
                  {word.map((seg, j) => (
                    <span key={j} style={seg.accent ? { color: C.primary } : undefined}>
                      {seg.text}
                    </span>
                  ))}
                </div>
              ))}
            </div>
            {subtitle && (
              <div
                style={{
                  marginTop: 20,
                  fontSize: 30,
                  fontWeight: 500,
                  color: C.fgMuted,
                  letterSpacing: "-0.5px",
                  lineHeight: 1.45,
                  textAlign: "center",
                  wordBreak: "keep-all",
                }}
              >
                {subtitle}
              </div>
            )}
          </div>

          {/* 브랜드 + 칩 */}
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginRight: chips.length ? 8 : 0 }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={LOGO_DATA_URI} width={36} height={36} alt="" />
              <div style={{ fontSize: 28, fontWeight: 700, color: C.fgBody }}>{SITE.name}</div>
            </div>
            {chips.map((c) => (
              <div
                key={c}
                style={{
                  display: "flex",
                  padding: "8px 18px",
                  borderRadius: 20,
                  background: C.surface,
                  color: C.fgBody,
                  fontSize: 22,
                  fontWeight: 500,
                }}
              >
                {c}
              </div>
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
  const og = t.og?.[lang];
  return renderOg({
    eyebrow: categoryOf(t.category).label[lang],
    title: { pre: og?.title ?? t.seo[lang].title ?? t.name.en },
    subtitle: og?.subtitle,
    chips: badgeChips(lang),
  });
}

/** 허브 OG 이미지: 허브 히어로 제목(강조 포함)과 같은 문장 */
export function hubOgImage(lang: Lang) {
  const { h1, subtitle } = HUB.hero[lang];
  return renderOg({
    title: h1,
    subtitle: subtitle.split(/(?<=\.)\s/)[0],
    chips: badgeChips(lang),
  });
}

/** 업무 프롬프트 OG 이미지: 대표 이미지 없이 글 제목으로 만든다 (목록 썸네일과 같은 규칙) */
export function promptOgImage(title: string, lang: Lang) {
  return renderOg({ eyebrow: PROMPT_OG_BADGE[lang], title: { pre: title } });
}

const PROMPT_OG_BADGE = { ko: "업무 프롬프트", en: "Work prompt" } as const;
