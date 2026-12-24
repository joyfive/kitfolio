import type { NextConfig } from "next";
import fs from "node:fs";
import path from "node:path";

/**
 * 업무 프롬프트 목록(/prompts · /en/prompts)은 그 언어로 공개된 글이 있을 때만 존재해야 한다.
 * 정적 페이지에서 notFound() 를 부르면 200 + noindex(소프트 404)로 나가므로,
 * 글이 없는 언어는 빌드 시점에 그 언어 허브로 임시 리다이렉트한다.
 * 판정 규칙은 app/lib/prompts.ts 와 같다: <slug>.<lang>.md, "_" 시작 제외,
 * 프로덕션에서는 draft: true 제외.
 */
function hasPublishedPrompts(lang: "ko" | "en"): boolean {
  const dir = path.join(process.cwd(), "content", "prompts");
  if (!fs.existsSync(dir)) return false;
  const prod = process.env.NODE_ENV === "production";
  return fs.readdirSync(dir).some((f) => {
    if (!new RegExp(`^[a-z0-9][a-z0-9-]*\\.${lang}\\.md$`).test(f)) return false;
    if (!prod) return true;
    return !/^draft:\s*true\s*$/m.test(fs.readFileSync(path.join(dir, f), "utf8"));
  });
}

const nextConfig: NextConfig = {
  async redirects() {
    // 동일 수식 계산기 통합: 변화율/증가율/감소율 · MoM/YoY/QoQ/WoW →
    // 성장률 계산기(growth-rate-calculator) 한 페이지로 병합. 구 URL은 영구 리다이렉트.
    const mergedIntoGrowthRate = [
      "percentage-change-calculator",
      "percentage-increase-calculator",
      "percentage-decrease-calculator",
      "mom-growth-calculator",
      "yoy-growth-calculator",
      "qoq-growth-calculator",
      "wow-growth-calculator",
    ];
    const growthRedirects = mergedIntoGrowthRate.flatMap((slug) => [
      { source: `/${slug}`, destination: "/growth-rate-calculator", permanent: true },
      { source: `/en/${slug}`, destination: "/en/growth-rate-calculator", permanent: true },
    ]);

    // 복리 성장 ≡ 성장 예측(동일 수식) → CAGR 계산기(복리 성장 모드)로 병합.
    // (2026-09: compound-growth-calculator 자체도 cagr-calculator에 흡수돼 목적지를
    // cagr-calculator?mode=compound-growth로 평탄화. 체인 방지)
    const projectionRedirects = [
      { source: "/growth-projection-calculator", destination: "/cagr-calculator?mode=compound-growth", permanent: true },
      { source: "/en/growth-projection-calculator", destination: "/en/cagr-calculator?mode=compound-growth", permanent: true },
    ];

    // 2026-09 URL 통합: 복리 성장 계산기 → cagr-calculator 한 페이지(?mode=)로 병합.
    const cagrFamilyRedirects = [
      { source: "/compound-growth-calculator", destination: "/cagr-calculator?mode=compound-growth", permanent: true },
      { source: "/en/compound-growth-calculator", destination: "/en/cagr-calculator?mode=compound-growth", permanent: true },
    ];

    // 2026-09 URL 통합: 목표 성장률·필요 증가량·역산·퍼센트 차이 4종을
    // growth-rate-calculator 한 페이지(?mode=)로 병합.
    const growthFamilyModes: Record<string, string> = {
      "percent-difference-calculator": "percent-difference",
      "goal-growth-calculator": "goal-growth",
      "required-growth-calculator": "required-growth",
      "reverse-growth-calculator": "reverse-growth",
    };
    const growthFamilyRedirects = Object.entries(growthFamilyModes).flatMap(([slug, mode]) => [
      { source: `/${slug}`, destination: `/growth-rate-calculator?mode=${mode}`, permanent: true },
      { source: `/en/${slug}`, destination: `/en/growth-rate-calculator?mode=${mode}`, permanent: true },
    ]);

    // 2026-09 URL 통합: 광고 지표 계산기 5종(ROAS/CPA/CPC/CPM/CTR) → ad-metrics-calculator
    // 한 페이지(?mode=)로 병합. 페이싱·퍼널 전환율은 입력 구조가 달라 별도 유지.
    const adMetricRedirects = ["roas", "cpa", "cpc", "cpm", "ctr"].flatMap((m) => [
      { source: `/${m}-calculator`, destination: `/ad-metrics-calculator?mode=${m}`, permanent: true },
      { source: `/en/${m}-calculator`, destination: `/en/ad-metrics-calculator?mode=${m}`, permanent: true },
    ]);

    // 2026-09 URL 통합: PDF 도구 4종(병합/분할/회전/페이지 삭제) → pdf-tools
    // 한 페이지(?mode=)로 병합.
    const pdfToolRedirects = ["merge", "split", "rotate", "page-delete"].flatMap((m) => [
      { source: `/pdf-${m}`, destination: `/pdf-tools?mode=${m}`, permanent: true },
      { source: `/en/pdf-${m}`, destination: `/en/pdf-tools?mode=${m}`, permanent: true },
    ]);

    // 2026-09 URL 통합: CSS 단위 변환기 5종 → css-unit-converter 한 페이지(?mode=)로 병합.
    const cssUnitModes: Record<string, string> = {
      "rem-to-px": "rem-px",
      "em-to-px": "em-px",
      "vw-to-px": "vw-px",
      "percent-to-px": "percent-px",
      "ms-to-s": "ms-s",
    };
    const cssUnitRedirects = Object.entries(cssUnitModes).flatMap(([slug, mode]) => [
      { source: `/${slug}`, destination: `/css-unit-converter?mode=${mode}`, permanent: true },
      { source: `/en/${slug}`, destination: `/en/css-unit-converter?mode=${mode}`, permanent: true },
    ]);

    const emptyPromptRedirects = [
      // 플레이그라운드는 아직 웹 UI 하나라 첫 화면으로 보낸다 (주제가 늘면 목록 페이지가 될 자리라 임시 이동)
      { source: "/play", destination: "/play/web", permanent: false },
      ...(hasPublishedPrompts("ko") ? [] : [{ source: "/prompts", destination: "/", permanent: false }]),
      ...(hasPublishedPrompts("en") ? [] : [{ source: "/en/prompts", destination: "/en", permanent: false }]),
    ];

    return [
      ...emptyPromptRedirects,
      // 구 2뎁스 URL → 플랫 URL (제품 방향: 모든 도구는 1뎁스 라우트)
      {
        source: "/tools/slack-timestamp-converter",
        destination: "/slack-timestamp-converter",
        permanent: true,
      },
      {
        source: "/en/tools/slack-timestamp-converter",
        destination: "/en/slack-timestamp-converter",
        permanent: true,
      },
      ...growthRedirects,
      ...projectionRedirects,
      ...growthFamilyRedirects,
      ...cagrFamilyRedirects,
      ...adMetricRedirects,
      ...pdfToolRedirects,
      ...cssUnitRedirects,
    ];
  },
};

export default nextConfig;
