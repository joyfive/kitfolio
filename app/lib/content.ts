/* ============================================================
   Kitfolio: 콘텐츠 레지스트리 (Single Source of Truth)

   "실제 렌더링되는 콘텐츠 텍스트(KO·EN)"를 이 파일 한곳에서 관리합니다.
   도구가 50개로 늘어나도 이 파일에 50개 × 2개 언어 세트를 추가하면 됩니다.

   ⚠️ 범위: 콘텐츠 텍스트만. 기능/버튼/인풋 등 UI 마이크로카피는 제외:
   전역 공통 UI(헤더 네비·푸터·복사 버튼 등)는 lib/i18n.tsx 의 COMMON,
   도구별 컨트롤 라벨은 각 컴포넌트의 로컬 DICT 에서 관리합니다.

   ── 구조 ────────────────────────────────────────────────
   ① SITE        : 사이트 상수
   ② HUB         : 허브 · seo(메타) + hero(히어로 카피)
   ③ CATEGORIES  : 주제 카테고리 8개 (허브 1단 칩 · 상세 eyebrow · JSON-LD)
      ACTIONS     : 작업 태그 7종 (허브 2단 칩 · 카드 대표 작업)
   ⑤ TOOLS       : 도구 레지스트리 · 항목 하나에 도구 완결 정의
       ├ slug          : 1뎁스 라우트 (플랫 URL)
       ├ layout        : 디자인 시스템 타입 (card=A · ide=B · canvas=C)
       ├ category      : 주제 카테고리 1개 (해결하는 문제 기준 · 레이아웃과 무관)
       ├ actions       : 작업 태그 1~3개 (첫 값이 대표)
       ├ searchTerms   : { ko, en } 작업으로 찾는 검색어 (화면 미노출 · 허브 검색 전용)
       ├ scope         : { ko, en } 적용 범위 (예: 대한민국 · 2026년 요율) ── 뱃지 영역
       ├ name          : h1 (페이지 언어 메인 + 다른 언어 보조 병기) ── 타이틀 영역
       ├ relatedTools  : 관련 도구 slug 목록
       ├ seo           : { ko, en } title·description·keywords (메타데이터)
       ├ content       : { ko, en } card(허브 카드 한 줄) ·
       │                 description(리드 문단 영역) · howItWorks(스텝 영역)
       ├ faq           : { ko, en } question·answer       ── FAQ 영역
       └ og            : { ko, en } title·subtitle (개별 OG · 향후 동적 OG 이미지)

   이 데이터는 → 메타데이터(buildToolMetadata/buildHubMetadata) ·
   화면 카피(PageHead/Faq/Hub) · 구조화 데이터(toolJsonLd: WebApplication
   + FAQPage / hubJsonLd) · 허브 검색 색인(keywords) 에 모두 재사용됩니다.
   ============================================================ */
import type { Metadata } from "next";
import { LEGAL_ARCHIVE } from "./legal-archive";
// 실수령 계산기의 공식 출처·검증일은 정책 데이터 레이어(lib/salary/insurance)가 단일 출처다.
// 여기서 URL을 다시 적으면 요율 개정 때 한쪽만 갱신되어 어긋나므로 그대로 가져다 쓴다.
import { OFFICIAL_SOURCES, POLICY_VERIFIED_AT } from "./salary/insurance";
// 퇴직금 계산기도 같은 이유로 출처·검증일을 정책 데이터 레이어에서 가져온다.
import { SEVERANCE_SOURCES, SEVERANCE_VERIFIED_AT } from "./severance/sources";
import { FREELANCER_SOURCES, FREELANCER_VERIFIED_AT } from "./freelancer/sources";
import { INCOMETAX_SOURCES, INCOMETAX_VERIFIED_AT } from "./incometax/sources";
import { VAT_SOURCES, VAT_VERIFIED_AT } from "./vat/sources";
import { ANNUAL_LEAVE_SOURCES, ANNUAL_LEAVE_VERIFIED_AT } from "./annualleave/sources";
import { UNEMPLOYMENT_SOURCES, UNEMPLOYMENT_VERIFIED_AT } from "./unemployment/sources";
import { KST_UTC_SOURCES, KST_UTC_VERIFIED_AT } from "./kstutc/sources";
import { LUNAR_SOURCES, LUNAR_VERIFIED_AT } from "./lunar/sources";
import { ROMANIZE_SOURCES, ROMANIZE_VERIFIED_AT } from "./romanize/sources";
import { FLEXWORK_SOURCES, FLEXWORK_VERIFIED_AT } from "./flexwork/sources";
import { PACING_SOURCES, PACING_VERIFIED_AT } from "./marketing/pacing-sources";
import { SLACKMSG_SOURCES, SLACKMSG_VERIFIED_AT } from "./slackmsg/sources";

export type Lang = "ko" | "en";

/** 디자인 시스템 레이아웃 3종: Type A(Card) · B(IDE) · C(Canvas) */
export type Layout = "card" | "ide" | "canvas";

/** 주제 카테고리: 도구가 해결하는 문제. 도구당 정확히 1개.
 *  URL 이 아니다 (허브 필터 상태는 ?cat= 쿼리). 직군·레이아웃으로 정하지 않는다. */
export type CategoryId =
  | "docs-images"
  | "qr"
  | "date-time"
  | "work-leave"
  | "pay-tax"
  | "ads-growth"
  | "code-web"
  | "accessibility";

/** 작업 태그: 도구가 무엇을 하는가. 대표 1개 + 보조 최대 2개. */
export type ActionId =
  | "calculate"
  | "convert"
  | "generate"
  | "edit"
  | "check"
  | "analyze"
  | "read";

export type QA = { question: string; answer: string };

type ToolSeo = {
  /** <title> (50~60자): ready 도구만 */
  title?: string;
  /** meta description: ready 도구만 */
  description?: string;
  /** meta keywords + 허브 검색 색인 (전 도구) */
  keywords: string[];
};

/** 심화 가이드 한 섹션 */
export type GuideSection = { heading: string; body: string[] };

/** 실전 사용 예제: 상황 / 입력 / 결과 / 해석 */
export type GuideExample = {
  /** 상황 한 줄 (예: "연봉 5,200만원, 부양가족 1명") */
  title: string;
  /** 입력값 요약 */
  input: string;
  /** 결과 요약: 가능하면 구체 숫자 */
  result: string;
  /** 결과를 어떻게 읽어야 하는지 (선택) */
  note?: string;
};

/** 공식 출처 링크 */
export type SourceLink = { label: string; url: string };

type ToolCopy = {
  /** 허브 카드 한 줄 설명 (전 도구) */
  card: string;
  /** 페이지 리드 문단 (= meta description 겸용): ready 도구만 */
  description?: string;
  /** How It Works: 3단계 사용 가이드 (ready 도구만) */
  howItWorks?: string[];
  /** 도구별 정의, 대상, 작동 방식과 사용 이유를 정리한 편집용 원문. */
  aeo?: { what: string; who: string; how: string; why: string };
  /** 심화 가이드: 대표(간판) 도구에 한해 렌더하는 긴 산문 콘텐츠.
   *  사용 맥락·실전 예시·팁 등 고유 본문으로 페이지 가치를 보강한다.
   *  ToolGuide 컴포넌트가 소비 (섹션 = heading + 문단 배열). */
  guide?: GuideSection[];
  /** 실전 사용 예제: 구체적인 입력값과 결과 숫자가 있는 사례.
   *  "이 도구를 실제로 어떻게 쓰는가"를 보여준다. indexable 도구 필수. */
  examples?: GuideExample[];
  /** 제약·엣지케이스: 이 도구가 다루지 못하는 것, 결과가 어긋날 수 있는 조건.
   *  indexable 도구 필수. */
  limitations?: string[];
  /** 공식 출처: 세법·요율·플랫폼 정책·기술 명세처럼 외부 기준에 의존하는
   *  도구에만. 기관·표준 1차 자료만 사용하고 블로그·타사 계산기는 쓰지 않는다. */
  sources?: SourceLink[];
};

type ToolOg = { title: string; subtitle: string };

export type Tool = {
  slug: string;
  layout: Layout;
  category: CategoryId;
  /** 첫 값이 대표 작업 (카드에 표시). 허브 2단 필터는 전부를 본다. */
  actions: [ActionId] | [ActionId, ActionId] | [ActionId, ActionId, ActionId];
  /** 사용자가 작업으로 입력하는 말 ("계약서 합치기"). 허브 검색 전용, 화면 미노출 */
  searchTerms: { ko: string[]; en: string[] };
  /** 적용 범위·기준 (법령·연도·표준). 탐색 태그가 아니라 상세 eyebrow 에 표시 */
  scope?: { ko: string; en: string };
  /** 기능 공개: 사용자가 이 도구를 실제로 쓸 수 있는가.
   *  허브 목록·검색·관련 도구 노출은 전부 이 값을 기준으로 한다. */
  ready: boolean;
  /** 검색 색인: 독립적인 검색 랜딩 페이지로 제공할 콘텐츠 품질이 확보됐는가.
   *  ready 와 완전히 별개다. false 여도 페이지는 정상 동작하고 UI에도 그대로 노출된다.
   *  2026-09부터 robots noindex는 전면 폐기(URL 통합 작업지시서 결정 G)했고,
   *  2026-10-24부터 sitemap·허브 ItemList 도 페이지 기준(ready)으로 바뀌었다.
   *  지금은 AdUnit 광고 가드(isToolIndexable)가 광고를 렌더링하지 않는 안전장치와
   *  콘텐츠 품질 게이트(validateIndexableTools) 대상 표시로만 쓰인다. */
  indexable: boolean;
  /** 외부 기준 데이터(요율·세법·플랫폼 정책)에 의존하는 도구의 최근 검증일 */
  verifiedAt?: string;
  /** h1: 영문 메인 + 국문 보조 병기 */
  name: { ko: string; en: string };
  /** Related Tools 섹션용 slug 목록 */
  relatedTools?: string[];
  seo: { ko: ToolSeo; en: ToolSeo };
  content: { ko: ToolCopy; en: ToolCopy };
  faq?: { ko: QA[]; en: QA[] };
  og?: { ko: ToolOg; en: ToolOg };
};

/* ============================================================
   ① SITE
   ============================================================ */
export const SITE = {
  name: "Kitfolio",
  url: "https://kitfolio.app",
};

/** 검색 결과 제목 길이 기준 (네이버 서치어드바이저: 사이트 이름을 포함해 40자 이내).
 *  KO 페이지는 "제목 | Kitfolio" 가 40자를 넘으면 사이트 이름을 뺀다. EN 은 그대로 붙인다.
 *  검사: seo-length.test.ts */
export const KO_TITLE_MAX = 40;
/** 메타 설명 길이 기준 (네이버 서치어드바이저: 80자 이내, 1~2문장). */
export const KO_DESCRIPTION_MAX = 80;

/** 페이지 <title> 문자열. 사이트 이름을 붙이되 KO 에서 40자를 넘으면 뺀다. */
export function brandedTitle(title: string, lang: Lang): string {
  const branded = `${title} | ${SITE.name}`;
  if (lang === "ko" && [...branded].length > KO_TITLE_MAX) return title;
  return branded;
}

/** 운영 주체 · 대표자. 약관·개인정보처리방침의 사업자 표시 단일 출처.
 *  문서 본문에 상호·대표자명을 직접 적지 않고 여기서만 관리한다. */
export const LEGAL_OPERATOR = {
  ko: {
    name: "비바스페이스",
    /** 첫 언급·푸터·바이라인용 표기: 국문 상호에 영문 상호를 병기한다 */
    display: "비바스페이스(VIVASPACE)",
    rep: "오기쁨",
    repTitle: "대표",
  },
  en: {
    name: "VIVASPACE",
    display: "VIVASPACE",
    rep: "Kibbeum Oh",
    repTitle: "Representative",
  },
} as const;

/** 문의 이메일: 푸터·약관·문의 페이지·JSON-LD 가 공유하는 단일 출처 */
export const LEGAL_EMAIL = "support@kitfolio.app";

/** JSON-LD publisher: 서비스 브랜드(Kitfolio)와 운영 주체를 함께 표기한다 */
export const PUBLISHER_JSONLD = {
  "@type": "Organization",
  name: SITE.name,
  url: SITE.url,
  email: LEGAL_EMAIL,
  parentOrganization: { "@type": "Organization", name: LEGAL_OPERATOR.en.name },
} as const;

/** 기본 작성자: 블로그 author · About 페이지 · JSON-LD 가 공유하는 단일 출처.
 *
 *  사이트의 글은 개인 바이라인이 아니라 **운영 주체(법인) 명의로 발행**한다.
 *  그래도 "누가 쓰고 누가 책임지는가"는 항상 확인되어야 하므로
 *  (AdSense 심사·E-E-A-T 관점) 상호·역할·About 링크를 항상 함께 노출한다. */
export const AUTHOR = {
  /** 작성자명: 약관·개인정보처리방침의 운영 주체와 같은 상호를 쓴다 */
  name: { ko: LEGAL_OPERATOR.ko.display, en: LEGAL_OPERATOR.en.display },
  /** JSON-LD author 의 @type. 조직 명의 발행이므로 Organization 이다. */
  type: "Organization",
  /** 프로필 대신 운영 정보를 담은 About 페이지를 author.url 로 쓴다 */
  path: "/about",
  role: { ko: "Kitfolio 운영 주체", en: "Operator of Kitfolio" },
} as const;


/* ============================================================
   ② HUB: 허브 페이지 (/ , /en)
   ============================================================ */
export const HUB = {
  seo: {
    ko: {
      title: "Kitfolio | 계산·변환·생성·점검을 위한 작은 웹 도구 모음",
      description:
        "연봉 실수령액, PDF 합치기, 사진 용량 줄이기처럼 자주 하는 작업을 바로 끝내는 웹 도구를 주제별로 찾아 가입 없이 무료로 쓰세요.",
      keywords: ["무료 웹 도구", "업무 계산기", "온라인 유틸리티"],
    },
    en: {
      title: "Kitfolio | Small web tools to calculate, convert, create and check",
      description:
        "Small web tools that finish everyday tasks fast: take-home pay, merging PDFs, compressing images, formatting JSON and more. Browse by topic such as docs and images, date and time, pay and tax, or code and web. No login, no installation, runs in your browser.",
      keywords: ["free web tools", "work calculators", "online utilities"],
    },
  },
  hero: {
    ko: {
      eyebrow: "설치 없이 · 가입 없이 · 브라우저에서 바로",
      h1: { pre: "", accent: "PDF 합치기", post: "부터 연봉 계산까지" },
      subtitle:
        "설치와 가입 없이 쓰는 웹 도구 모음. 입력한 내용은 이 기기 밖으로 나가지 않습니다.",
      stat: "개 도구",
    },
    en: {
      eyebrow: "No install · No sign-up · Right in your browser",
      h1: {
        pre: "From ",
        accent: "merging PDFs",
        post: " to estimating take-home pay",
      },
      subtitle:
        "Web tools with no setup or sign-up. What you enter stays on this device.",
      stat: " tools",
    },
  },
  /** 검색과 도구 목록 아래에 노출하는 서비스 소개 */
  about: {
    ko: {
      heading: "설치 없이 바로 쓰는",
      countLabel: "개의 웹 도구",
      search: "도구 검색으로 돌아가기",
      privacy: "개인정보 처리방침",
      sections: [
        {
          icon: "browser",
          h: "브라우저에서 바로 시작하세요",
          p: "PDF 합치기부터 사진 용량 줄이기, 연봉 실수령액 계산까지. 회원가입 없이 도구를 열고 결과를 확인하세요.",
        },
        {
          icon: "star",
          h: "자주 쓰는 도구는 별표로 모아두세요",
          p: "도구 옆 별표를 누르면 이 브라우저에 즐겨찾기로 저장됩니다. 다음에는 목록 위의 즐겨찾기를 눌러 바로 찾을 수 있어요.",
        },
        {
          icon: "lock",
          h: "입력한 내용은 이 기기에서 처리해요",
          p: "입력한 글과 숫자, 선택한 파일은 Kitfolio 서버로 보내지 않습니다. 경력기술서와 포트폴리오, 웹접근성 체크리스트는 이 브라우저에 저장됩니다.",
        },
      ],
      note: "이미지 주소를 입력하면 해당 사이트에서 이미지를 불러옵니다. 웹 폰트, 방문 통계, 광고를 위한 외부 요청도 발생할 수 있습니다.",
    },
    en: {
      heading: "No installation needed",
      countLabel: " tools for your browser",
      search: "Back to tool search",
      privacy: "Privacy policy",
      sections: [
        {
          icon: "browser",
          h: "Start in your browser",
          p: "Merge PDFs, compress photos or estimate take-home pay. Open a tool and get your result without creating an account.",
        },
        {
          icon: "star",
          h: "Keep familiar tools close",
          p: "Select the star beside a tool to save it in this browser. Choose Favorites above the list to find it again.",
        },
        {
          icon: "lock",
          h: "Your inputs stay on this device",
          p: "Kitfolio does not upload your text, numbers or selected files to its servers. This browser saves your resume, portfolio and accessibility checklist.",
        },
      ],
      note: "Image URLs load directly from the source site. Web fonts, analytics and ads may also make external requests.",
    },
  } as const,
};

/* ============================================================
   ③ CATEGORIES · ACTIONS: 허브 분류 (1단 주제 카테고리 · 2단 작업 태그)
   순서 = 허브 칩 순서. 라벨은 화면 노출용이라 여기 단일 출처에서만 관리한다.
   ============================================================ */
export const CATEGORIES: {
  id: CategoryId;
  label: { ko: string; en: string };
  /** JSON-LD WebApplication.applicationCategory */
  appCategory: string;
}[] = [
  { id: "docs-images", label: { ko: "문서·이미지", en: "Docs & Images" }, appCategory: "UtilitiesApplication" },
  { id: "qr", label: { ko: "QR 코드", en: "QR Codes" }, appCategory: "UtilitiesApplication" },
  { id: "date-time", label: { ko: "날짜·시간", en: "Date & Time" }, appCategory: "UtilitiesApplication" },
  { id: "work-leave", label: { ko: "근무·휴가", en: "Work Hours & Leave" }, appCategory: "BusinessApplication" },
  { id: "pay-tax", label: { ko: "급여·세금", en: "Pay & Tax" }, appCategory: "FinanceApplication" },
  { id: "ads-growth", label: { ko: "광고·성과", en: "Ads & Growth" }, appCategory: "BusinessApplication" },
  { id: "code-web", label: { ko: "코드·웹 제작", en: "Code & Web" }, appCategory: "DeveloperApplication" },
  { id: "accessibility", label: { ko: "웹 접근성", en: "Web Accessibility" }, appCategory: "DeveloperApplication" },
];

export const ACTIONS: { id: ActionId; label: { ko: string; en: string } }[] = [
  { id: "calculate", label: { ko: "계산", en: "Calculate" } },
  { id: "convert", label: { ko: "변환", en: "Convert" } },
  { id: "generate", label: { ko: "생성", en: "Generate" } },
  { id: "edit", label: { ko: "편집", en: "Edit" } },
  { id: "check", label: { ko: "검사", en: "Check" } },
  { id: "analyze", label: { ko: "분석", en: "Analyze" } },
  { id: "read", label: { ko: "읽기", en: "Read" } },
];

export function categoryOf(id: CategoryId) {
  return CATEGORIES.find((c) => c.id === id)!;
}
export function actionOf(id: ActionId) {
  return ACTIONS.find((a) => a.id === id)!;
}

/** 도구명 병기: 페이지 언어 이름이 메인, 다른 언어가 보조 (허브 카드·관련 도구·상세 h1 공통) */
export function toolNames(t: Pick<Tool, "name">, lang: Lang) {
  const sub: Lang = lang === "ko" ? "en" : "ko";
  return { main: t.name[lang], sub: t.name[sub], subLang: sub };
}

/** 정의 문장 ("○○는 ~하는 도구입니다"): 레지스트리 `content.aeo.what` 이 단일 출처.
 *  AEO 규칙상 본문과 구조화 데이터 양쪽에 같은 문장을 쓴다 (PageHead · toolJsonLd).
 *  full=false 이면 첫 문장만 돌려준다: 상세 상단에는 한 문장만 둔다. aeo 가 없으면 card 로 대신한다. */
export function toolDefinition(t: Pick<Tool, "content">, lang: Lang, full = true): string {
  const copy = t.content[lang];
  const what = copy.aeo?.what?.trim();
  if (!what) return copy.card;
  if (full) return what;
  const first = what.match(/^.+?[.!?](?=\s|$)/);
  return first ? first[0] : what;
}

/** 허브 분류 필터 링크: 경로가 아니라 쿼리스트링 (플랫 URL 원칙) */
export function categoryHref(lang: Lang, id: CategoryId) {
  return localizedHref(lang, "/") + "?cat=" + id;
}

/** 분류 정합성 검사: npm test (taxonomy.test.ts) 가 호출한다.
 *  도구당 카테고리 1개 · 작업 태그 1~3개(중복 없음) · searchTerms ko/en 각 2개 이상 ·
 *  ready 도구가 없는 카테고리 금지(빈 칩 방지). 문제 목록을 반환하고 비어 있으면 통과. */
export function validateTaxonomy(): string[] {
  const errs: string[] = [];
  const catIds = new Set(CATEGORIES.map((c) => c.id));
  const actIds = new Set(ACTIONS.map((a) => a.id));
  for (const t of TOOLS) {
    if (!catIds.has(t.category)) errs.push(`${t.slug}: unknown category ${t.category}`);
    if (t.actions.length < 1 || t.actions.length > 3) errs.push(`${t.slug}: actions must be 1-3`);
    if (new Set(t.actions).size !== t.actions.length) errs.push(`${t.slug}: duplicate actions`);
    for (const a of t.actions) if (!actIds.has(a)) errs.push(`${t.slug}: unknown action ${a}`);
    for (const l of ["ko", "en"] as const)
      if ((t.searchTerms?.[l]?.length ?? 0) < 2) errs.push(`${t.slug}: searchTerms.${l} needs 2+`);
  }
  for (const c of CATEGORIES)
    if (!TOOLS.some((t) => t.ready && t.category === c.id)) errs.push(`category ${c.id}: no ready tool`);
  return errs;
}

/* Related Tools 섹션 공통 카피 */
export const RELATED_SECTION = {
  ko: { title: "함께 쓰면 좋은 도구" },
  en: { title: "Related tools" },
};

/* 동적 OG 이미지 하단 배지 카피 */
export const OG_BADGE = {
  ko: "무료 · 브라우저에서 바로",
  en: "Free · Runs in your browser",
};


/* ============================================================
   ⑥ LEGAL: 약관/정책 페이지 (도구 아님, 별도 레지스트리)

   개인정보처리방침 · 이용약관. 도구가 아니므로 TOOLS(허브·검색·sitemap
   tool 목록)에 넣지 않고 별도 관리한다. 콘텐츠 텍스트는 여기 단일 출처.
   본문 문자열은 최소 인라인 마크업 지원: **굵게**, [라벨](url).
   ============================================================ */
/* ── 약관·개인정보처리방침 개정 이력 ─────────────────────────
   현행 문서 = 아래 LEGAL 의 privacy-policy · terms-of-service, 시행일 = LEGAL_REVISION.id.
   이전 문서 = legal-archive.ts (당시 문장 그대로 동결). 현행 페이지 상단의 개정일자
   드롭다운과 하단 개정 이력, /<slug>/<개정일> 페이지가 legalVersions() 를 읽는다.
   개정 절차: ① 현행 doc 을 legal-archive.ts 맨 앞에 당시 값 그대로 옮긴다
   ② LEGAL 의 현행 doc 을 고친다 ③ LEGAL_REVISION 의 id·summary 를 새 시행일로 바꾼다. */
export type PolicySlug = "privacy-policy" | "terms-of-service";
export const POLICY_SLUGS: PolicySlug[] = ["privacy-policy", "terms-of-service"];
export function isPolicySlug(slug: string): slug is PolicySlug {
  return (POLICY_SLUGS as string[]).includes(slug);
}

/** 이전 버전 보관 항목 (legal-archive.ts) */
export type LegalArchiveEntry = {
  /** 시행일 YYYY-MM-DD (URL 세그먼트 겸용) */
  id: string;
  summary: { ko: string; en: string };
  doc: Record<PolicySlug, { ko: LegalDoc; en: LegalDoc }>;
};

/** 현행 개정: 2026-11-24 */
export const LEGAL_REVISION: {
  id: string;
  summary: Record<PolicySlug, { ko: string; en: string }>;
} = {
  id: "2026-11-24",
  summary: {
    "privacy-policy": {
      ko: "기기에 저장하는 정보에 경력기술서 빌더·포트폴리오 빌더의 입력 내용을 추가",
      en: "Added Resume Builder and Portfolio Builder content to the information stored on your device",
    },
    "terms-of-service": {
      ko: "개인정보처리방침 개정에 맞춰 시행일 갱신 (조항 변경 없음)",
      en: "Effective date updated alongside the privacy policy revision (no clause changes)",
    },
  },
};

/** YYYY-MM-DD → "2026년 10월 24일" / "October 24, 2026" */
export function formatLegalDate(iso: string, lang: Lang): string {
  const [y, m, d] = iso.split("-").map(Number);
  if (lang === "ko") return `${y}년 ${m}월 ${d}일`;
  const months = ["January", "February", "March", "April", "May", "June", "July",
    "August", "September", "October", "November", "December"];
  return `${months[m - 1]} ${d}, ${y}`;
}

function dayBefore(iso: string): string {
  const t = new Date(iso + "T00:00:00Z");
  t.setUTCDate(t.getUTCDate() - 1);
  return t.toISOString().slice(0, 10);
}

export type LegalVersion = {
  id: string;
  current: boolean;
  summary: { ko: string; en: string };
  /** 이전 버전의 시행 종료일 (다음 개정 전날). 현행은 없음 */
  until?: string;
  doc: { ko: LegalDoc; en: LegalDoc };
};

/** 개정 이력: 최신(현행) → 과거 순 */
export function legalVersions(slug: PolicySlug): LegalVersion[] {
  const list: LegalVersion[] = [
    { id: LEGAL_REVISION.id, current: true, summary: LEGAL_REVISION.summary[slug], doc: LEGAL[slug].doc },
    ...LEGAL_ARCHIVE.map((v) => ({ id: v.id, current: false, summary: v.summary, doc: v.doc[slug] })),
  ];
  for (let i = 1; i < list.length; i++) list[i].until = dayBefore(list[i - 1].id);
  return list;
}

/** 버전별 URL: 현행은 /<slug>, 이전 버전은 /<slug>/<시행일> */
export function legalVersionHref(slug: PolicySlug, lang: Lang, id: string | null): string {
  return localizedHref(lang, "/" + slug + (id && id !== LEGAL_REVISION.id ? "/" + id : ""));
}

/** 약관·개인정보처리방침 현행 시행일자 */
export const LEGAL_EFFECTIVE = {
  ko: formatLegalDate(LEGAL_REVISION.id, "ko"),
  en: formatLegalDate(LEGAL_REVISION.id, "en"),
};

/** 소개·문의 페이지의 최종 업데이트일. 시행일자와 성격이 달라 따로 관리한다.
 *  (약관은 개정 시점, 안내 페이지는 내용을 마지막으로 손본 시점) */
export const LEGAL_UPDATED = { ko: "2026년 12월 26일", en: "December 26, 2026" };

/** 문서별 날짜 선택: 약관·방침은 시행일자, 안내 페이지는 최종 업데이트일. */
export function legalDateOf(slug: LegalSlug, lang: Lang): string {
  return slug === "privacy-policy" || slug === "terms-of-service"
    ? LEGAL_EFFECTIVE[lang]
    : LEGAL_UPDATED[lang];
}

export const LEGAL_SLUGS = ["about", "contact", "privacy-policy", "terms-of-service"] as const;
export type LegalSlug = (typeof LEGAL_SLUGS)[number];

export type LegalSection = { heading: string; body: string[] };
export type LegalDoc = {
  title: string;
  /** 리드 문단 (선택) */
  intro?: string;
  sections: LegalSection[];
  /** "시행일자" 라벨 */
  effectiveLabel: string;
  /** "문의 이메일" 라벨 */
  contactLabel: string;
};

type LegalEntry = {
  /** 푸터·네비 짧은 라벨 */
  navLabel: { ko: string; en: string };
  seo: {
    ko: { title: string; description: string };
    en: { title: string; description: string };
  };
  doc: { ko: LegalDoc; en: LegalDoc };
};

export const LEGAL: Record<LegalSlug, LegalEntry> = {
  about: {
    navLabel: { ko: "소개", en: "About" },
    seo: {
      ko: {
        title: "Kitfolio 소개 | 일하는 사람을 위한 작은 웹 도구",
        description:
          `Kitfolio는 계산·변환·생성·점검에 필요한 작은 웹 도구 모음입니다. 관리 방식과 운영 주체 ${LEGAL_OPERATOR.ko.display}를 소개합니다.`,
      },
      en: {
        title: "About Kitfolio | Small Web Tools for People Who Work",
        description:
          `Kitfolio is a collection of small web tools to calculate, convert, create and check. Learn what the site is for, how it is run, its no-data-collection principle, and ${LEGAL_OPERATOR.en.display}, the company that builds it.`,
      },
    },
    doc: {
      ko: {
        title: "Kitfolio 소개",
        intro:
          "Kitfolio는 계산·변환·생성·점검에 필요한 작은 웹 도구 모음입니다. 프로그램을 설치하거나 복잡한 작업을 시작하지 않고, 필요한 결과를 바로 얻어 하던 일을 계속할 수 있게 돕습니다.",
        sections: [
          {
            heading: "무엇을 하는 서비스인가요",
            body: [
              "Kitfolio는 계산기·생성기·변환기·포매터·유틸리티처럼 자주 필요하지만 매번 찾기는 번거로운 작은 도구들을 한곳에 모은 서비스입니다. 글자 수 세기, JSON 정리, 연봉 실수령액 계산, 성장률·광고 지표 계산, QR 코드 생성, PDF 병합처럼 서로 다른 업무 상황의 반복 작업을 다룹니다.",
              "각 도구는 하나의 뚜렷한 목적을 가지며, 무거운 프로그램 설치나 회원가입 없이 페이지를 여는 즉시 사용할 수 있습니다.",
            ],
          },
          {
            heading: "어떻게 동작하나요 (입력 데이터는 서버로 가지 않습니다)",
            body: [
              "Kitfolio의 모든 도구는 서버가 아니라 이용자의 브라우저 안에서 동작합니다. 도구에 입력한 텍스트·숫자·파일은 Kitfolio 서버로 업로드되지 않으며, 계산과 변환은 전부 기기 내부에서 끝납니다.",
              "회원가입이나 로그인이 없고, 이름·이메일 같은 개인정보를 직접 수집하지 않습니다. 다만 사이트 운영을 위해 방문 통계·광고·웹 폰트 등 제3자 서비스를 이용하며, 이들 서비스는 접속 정보나 쿠키를 별도로 처리할 수 있습니다. 즉 도구에 입력한 내용은 전송되지 않지만, 사이트 이용 중 아무 통신도 일어나지 않는다는 뜻은 아닙니다. 무엇이 전송되지 않고 무엇이 처리될 수 있는지는 개인정보처리방침에 구분해 정리했습니다.",
            ],
          },
          {
            heading: "왜 만드나요",
            body: [
              "좋은 도구는 작은 마찰을 없애 하루의 흐름을 지켜 줍니다. Kitfolio는 반복되는 업무 문제를 바로 풀 수 있는 도구를 하나씩 늘리고, 그 계산과 변환을 직접 돌려 확인한 결과를 가이드와 블로그에 기록합니다. 부가세 1원 차이나 이미지 형식별 용량처럼 써 보기 전에는 알기 어려운 내용을 숫자와 함께 남기는 것이 목표입니다.",
              `Kitfolio는 ${LEGAL_OPERATOR.ko.name}에서 직접 기획하고 운영하는 프로젝트이며, 실제 업무에서 필요하다고 느낀 도구를 우선 만듭니다. 도구 제안이나 의견은 언제든 환영합니다: 문의 페이지를 통해 연락해 주세요.`,
            ],
          },
          {
            heading: "누가 운영하나요",
            body: [
              `Kitfolio는 **${LEGAL_OPERATOR.ko.display}**에서 운영하며, 기획·개발·운영·콘텐츠 작성을 직접 담당합니다. 외부 기고자나 자동 생성 콘텐츠 공급자는 없으며, 사이트의 모든 도구와 글에 대한 책임은 운영 주체에 있습니다.`,
              "소스코드는 [GitHub 저장소](https://github.com/joyfive/kitfolio)에서 공개되어 있어, 각 도구가 실제로 어떻게 계산하는지 직접 확인할 수 있습니다. 문의는 아래 이메일로 받으며 운영자가 직접 답변합니다.",
            ],
          },
          {
            heading: "도구를 만들고 검증하는 원칙",
            body: [
              "**직접 쓸 도구만 만듭니다.** 검색량이 높다는 이유만으로 도구를 늘리지 않고, 실제 업무에서 반복해서 겪은 문제를 우선합니다.",
              "**계산 로직은 UI와 분리해 검증합니다.** 연봉 실수령액처럼 공식 기준이 있는 계산은 요율·정책 데이터를 별도 모듈로 분리하고, 각 항목의 공식 산식을 자동화된 테스트로 검증합니다. 다른 계산기 사이트의 결과와 총액을 맞추는 방식이 아니라, 기관이 고시한 산식 자체를 기준으로 삼습니다.",
              "**외부 기준에 의존하는 도구에는 출처와 검증일을 표시합니다.** 세율·보험료율·플랫폼 정책처럼 바뀌는 값을 쓰는 도구는 어느 시점 기준인지, 마지막으로 언제 공식 자료와 대조했는지를 페이지에서 확인할 수 있게 합니다. 출처는 정부·공공기관 등 1차 자료만 사용하며 개인 블로그나 타사 계산기는 근거로 삼지 않습니다.",
              "**한계를 함께 적습니다.** 각 도구 페이지에는 그 도구가 다루지 못하는 상황과 결과가 어긋날 수 있는 조건을 명시합니다. 예상 계산을 확정 금액처럼 쓰지 않도록 하기 위해서입니다.",
            ],
          },
          {
            heading: "최신성이 필요한 도구는 어떻게 갱신하나요",
            body: [
              "보험료율·세율처럼 기준일에 따라 값이 바뀌는 데이터는 연도 하나로 관리하지 않고 **적용 기간(시행일~종료일) 단위**로 관리합니다. 예를 들어 4대보험 요율은 매년 1월, 국민연금 기준소득월액 상·하한은 매년 7월에 개정되므로 두 기준을 별도의 기간 표로 나누어 두고, 계산기가 오늘 날짜에 해당하는 기준을 자동으로 선택합니다.",
              "제도가 개정되면 공식 기관 자료를 확인해 새 기간을 추가하고, 검증일을 갱신한 뒤 관련 도구와 아티클을 함께 수정합니다. 과거 기간의 값은 지우지 않고 남겨 둡니다. 지난 시점 기준으로 확인해야 하는 경우가 있기 때문입니다.",
            ],
          },
          {
            heading: "오류 제보와 수정 정책",
            body: [
              "**오류 제보:** 계산 결과가 이상하거나 설명이 사실과 다르다면 아래 이메일 또는 [GitHub 이슈](https://github.com/joyfive/kitfolio/issues)로 알려주세요. 어떤 도구에서 어떤 값을 넣었을 때 어떤 결과가 나왔는지 함께 적어주시면 재현이 빨라집니다.",
              "**수정 정책:** 계산 오류나 사실 오류는 확인되는 대로 우선 수정합니다. 내용이 실질적으로 바뀐 아티클에는 수정일을, 기준 데이터가 바뀐 도구에는 새 검증일을 표시해 언제 무엇이 달라졌는지 확인할 수 있게 합니다. 오탈자나 표현 다듬기처럼 내용에 영향이 없는 변경은 별도로 표시하지 않습니다.",
              "**도구 중단:** 도구를 없애야 할 경우에는 URL을 그대로 두고 대체 도구로 연결하며, 기존 링크가 끊기지 않도록 합니다.",
            ],
          },
        ],
        effectiveLabel: "최종 업데이트",
        contactLabel: "문의 이메일",
      },
      en: {
        title: "About Kitfolio",
        intro:
          "Kitfolio is a collection of small web tools to calculate, convert, create and check. It helps you get the result you need without installing software or starting a complicated workflow, so you can get back to what you were doing.",
        sections: [
          {
            heading: "What the site does",
            body: [
              "Kitfolio gathers small tools: calculators, generators, converters, formatters, and utilities: that you need often but would rather not hunt for each time. It covers repetitive tasks across different work situations: counting characters, formatting JSON, calculating take-home pay, working out growth and ad metrics, generating QR codes, merging PDFs.",
              "Each tool has one clear purpose and is ready the moment you open the page, with no heavy software to install and no account to create.",
            ],
          },
          {
            heading: "How it works (your input never leaves your browser)",
            body: [
              "Every Kitfolio tool runs inside your browser, not on a server. The text, numbers, and files you enter are never uploaded to Kitfolio's servers: all calculation and conversion happens on your device.",
              "There is no sign-up or login, and we do not directly collect personal information such as names or email addresses. The site does use third-party services for analytics, advertising and web fonts, and those may process connection information or cookies separately. In other words, what you enter into a tool is never transmitted, but that does not mean no network communication happens while you use the site. The Privacy Policy sets out exactly which is which.",
            ],
          },
          {
            heading: "Why we build it",
            body: [
              "Good tools remove small frictions and protect the flow of your day. Kitfolio keeps adding tools that solve recurring work problems right away, and records what we find when we run those calculations and conversions ourselves in the guides and blog. The goal is to write down, with numbers, the things you would otherwise learn only by trying, such as one-won VAT gaps or image size by format.",
              `Kitfolio is planned and run by ${LEGAL_OPERATOR.en.name}, prioritizing tools that were genuinely needed in real work. Tool suggestions and feedback are always welcome: please reach out via the Contact page.`,
            ],
          },
          {
            heading: "Who runs Kitfolio",
            body: [
              `Kitfolio is planned, built, operated and written by **${LEGAL_OPERATOR.en.name}**. There are no outside contributors and no syndicated or auto-generated content, so responsibility for every tool and every article on the site rests with the operator.`,
              "The source code is public in the [GitHub repository](https://github.com/joyfive/kitfolio), so you can check exactly how each tool calculates. Questions go to the email address below and are answered directly.",
            ],
          },
          {
            heading: "How tools are built and verified",
            body: [
              "**Only tools we would use ourselves.** Search volume alone is not a reason to add a tool; problems actually hit repeatedly in real work come first.",
              "**Calculation logic is separated from the UI and tested.** Where an official standard exists, as with Korean take-home pay, the rate and policy data lives in its own module and each component of the calculation is checked against its official formula by automated tests. The benchmark is the formula published by the responsible authority, not matching totals with another calculator site.",
              "**Tools that depend on external standards show their sources and verification date.** Anything built on tax rates, insurance rates or platform policies states which point in time it reflects and when it was last checked against official material. Only primary sources from government bodies and public institutions are used: never personal blogs or third-party calculators.",
              "**Limitations are published alongside the tool.** Each tool page states what it cannot handle and the conditions under which its results diverge, so an estimate is not mistaken for a confirmed figure.",
            ],
          },
          {
            heading: "How time-sensitive tools are kept current",
            body: [
              "Data that changes by effective date, such as insurance and tax rates, is not filed under a single year but managed as **effective periods with a start and end date**. Korea's four major insurance rates change every January while the National Pension income ceiling and floor change every July, so the two live in separate period tables and the calculator picks whichever rules apply to today's date.",
              "When a rule changes, the official source is checked, a new period is added, the verification date is updated, and the related tools and articles are revised together. Past periods are kept rather than deleted, because there are times you need to check a figure as it stood on an earlier date.",
            ],
          },
          {
            heading: "Reporting errors, and how corrections are handled",
            body: [
              "**Reporting an error:** if a result looks wrong or an explanation does not match the facts, email the address below or open a [GitHub issue](https://github.com/joyfive/kitfolio/issues). Including which tool, which inputs and what result you saw makes it much faster to reproduce.",
              "**Correction policy:** calculation errors and factual errors are fixed as soon as they are confirmed. Articles whose substance changed carry an updated date, and tools whose underlying data changed carry a new verification date, so you can see when something changed. Typo fixes and wording changes that do not affect meaning are not separately marked.",
              "**Retiring a tool:** if a tool has to be removed, its URL stays in place and points to a replacement so existing links do not break.",
            ],
          },
        ],
        effectiveLabel: "Last updated",
        contactLabel: "Contact email",
      },
    },
  },
  contact: {
    navLabel: { ko: "문의", en: "Contact" },
    seo: {
      ko: {
        title: "문의하기 | Kitfolio",
        description:
          `도구 제안이나 오류 신고, 제휴 문의는 ${LEGAL_EMAIL} 으로 보내 주세요. 운영 주체가 직접 확인하고 답합니다.`,
      },
      en: {
        title: "Contact | Kitfolio",
        description:
          `Send tool suggestions, bug reports, or partnership and advertising inquiries about Kitfolio to ${LEGAL_EMAIL}. Messages are read directly by ${LEGAL_OPERATOR.en.display}, the operator.`,
      },
    },
    doc: {
      ko: {
        title: "문의하기",
        intro:
          "Kitfolio에 대한 의견·제안·오류 신고·제휴 문의를 환영합니다. 아래 이메일로 연락해 주시면 운영자가 직접 확인하고 답변드립니다.",
        sections: [
          {
            heading: "이런 내용을 보내주세요",
            body: [
              "**도구 제안:** 자주 반복하는 업무가 있는데 마땅한 도구가 없다면 알려주세요. 실제 필요가 도구 추가의 우선순위 기준입니다.",
              "**오류·개선 신고:** 계산 결과가 이상하거나 화면이 깨지는 등 문제를 발견하면 어떤 도구에서 어떤 상황이었는지 함께 알려주시면 빠르게 확인합니다.",
              "**제휴·광고 문의:** 협업이나 광고 관련 문의도 아래 이메일로 받습니다.",
            ],
          },
          {
            heading: "연락 방법",
            body: [
              "아래 이메일 주소로 메시지를 보내주세요. 소규모로 운영하는 서비스라 답변에 다소 시간이 걸릴 수 있는 점 양해 부탁드립니다.",
            ],
          },
        ],
        effectiveLabel: "최종 업데이트",
        contactLabel: "문의 이메일",
      },
      en: {
        title: "Contact",
        intro:
          "We welcome your feedback, suggestions, bug reports, and partnership inquiries about Kitfolio. Email us at the address below and the maker will read and reply personally.",
        sections: [
          {
            heading: "What to send",
            body: [
              "**Tool suggestions:** If you have a repetitive task with no good tool for it, let us know. Real need is how tool additions get prioritized.",
              "**Bugs and improvements:** If a result looks wrong or something breaks, tell us which tool and what you were doing so we can check it quickly.",
              "**Partnership and advertising:** Collaboration and advertising inquiries are welcome at the same address.",
            ],
          },
          {
            heading: "How to reach us",
            body: [
              "Please send a message to the email address below. As a small operation, replies may take a little time: thank you for your patience.",
            ],
          },
        ],
        effectiveLabel: "Last updated",
        contactLabel: "Contact email",
      },
    },
  },
  "privacy-policy": {
    navLabel: { ko: "개인정보처리방침", en: "Privacy Policy" },
    seo: {
      ko: {
        title: "개인정보처리방침 | Kitfolio",
        description:
          "Kitfolio는 회원가입이 없고 도구에 입력한 내용은 이 기기 밖으로 나가지 않습니다. 사용하는 제3자 서비스와 이용자의 권리를 안내합니다.",
      },
      en: {
        title: "Privacy Policy | Kitfolio",
        description:
          "Kitfolio requires no account and never transmits the data you enter to any server: everything is processed in your browser. Learn which third-party services (Google Analytics, Google AdSense) the site uses, what is stored on your device, how email inquiries are handled, and your rights.",
      },
    },
    doc: {
      ko: {
        title: "개인정보처리방침",
        intro:
          `Kitfolio(이하 '본 사이트')는 ${LEGAL_OPERATOR.ko.display}가 운영합니다. 본 사이트는 이용자의 개인정보를 중요시하며 「개인정보 보호법」 등 관련 법령을 준수합니다. 본 방침은 이용자의 개인정보가 어떤 용도와 방식으로 처리되며, 보호를 위해 어떤 조치가 취해지는지 안내합니다.`,
        sections: [
          {
            heading: "1. 도구에 입력한 내용은 서버로 전송되지 않습니다",
            body: [
              "본 사이트는 계산·변환·생성·점검에 필요한 작은 웹 도구를 이용자의 브라우저에서 단독으로 실행하는 서비스입니다.",
              "**비회원제 운영:** 본 사이트는 회원가입이나 로그인 절차가 없으며, 이용자의 이름·이메일·연락처 등 개인정보를 직접 수집하지 않습니다. 이용자가 스스로 이메일로 문의하는 경우만 5항에 따라 처리합니다.",
              "**입력 데이터 비전송:** 이용자가 각 도구에 입력하는 텍스트·숫자·파일(PDF·이미지 포함)은 이용자의 브라우저 안에서만 처리되며, 본 사이트의 서버나 외부 데이터베이스로 전송되지 않습니다. 저장하지 않은 입력값은 페이지를 닫거나 새로고침하면 사라집니다. 일부 기능이 이용자의 기기에 남기는 정보는 3항에서 안내합니다.",
              "**카메라·클립보드:** QR 코드 읽기의 카메라 스캔과 붙여넣기·복사 버튼은 이용자가 브라우저에서 권한을 허용한 경우에만 동작합니다. 카메라 영상과 클립보드 내용은 기기 안에서만 처리되며 저장하거나 전송하지 않습니다.",
              "**이 원칙의 범위:** 위 내용은 '이용자가 도구에 입력한 콘텐츠'에 한정됩니다. 사이트를 여는 것 자체는 웹 페이지를 내려받는 통신이므로, 아래 2항에 안내한 제3자 서비스가 접속 정보를 별도로 처리할 수 있습니다. 즉 **도구에 넣은 내용은 전송되지 않지만, 사이트 이용 과정에서 아무런 네트워크 통신도 일어나지 않는다는 뜻은 아닙니다.**",
            ],
          },
          {
            heading: "2. 사이트 운영을 위해 이용하는 제3자 서비스",
            body: [
              "본 사이트는 서비스 운영과 개선을 위해 아래의 외부 서비스를 이용하며, 이들 서비스는 각자의 개인정보처리방침에 따라 이용자의 브라우저·접속 정보 또는 쿠키를 처리할 수 있습니다.",
              "**Google Analytics 4 (방문 통계):** 어떤 도구가 얼마나 이용되는지 파악하기 위해 방문 페이지, 대략적인 접속 지역, 기기·브라우저 종류 같은 익명의 이용 통계와, 일부 도구에서 도구를 열거나 실행·내려받기 했는지 같은 사용 이벤트(도구 식별자, 처리 건수, 파일 크기 구간 등)를 수집합니다. 도구에 입력한 텍스트·숫자, 파일 이름과 내용은 어떤 이벤트에도 포함하지 않습니다. 수집을 원치 않으면 [Google 애널리틱스 차단 브라우저 부가기능](https://tools.google.com/dlpage/gaoptout)을 설치할 수 있습니다.",
              "**Google AdSense (광고):** 본 사이트는 구글이 제공하는 광고를 게재합니다. 구글은 이용자가 본 사이트 또는 다른 웹사이트를 방문한 기록을 바탕으로 맞춤형 광고를 제공하기 위해 쿠키 및 광고 식별자를 사용할 수 있습니다. 맞춤형 광고를 원치 않으면 [Google 광고 설정](https://www.google.com/settings/ads)에서 차단할 수 있습니다.",
              "**웹 폰트 (Google Fonts · jsDelivr):** 화면 글꼴을 불러오기 위해 외부 CDN에 요청이 발생하며, 이 과정에서 해당 사업자에게 IP 주소 등 표준적인 접속 정보가 전달될 수 있습니다.",
              "**호스팅 (Vercel):** 사이트가 배포·제공되는 인프라로, 서비스 제공에 필요한 범위에서 접속 로그가 처리될 수 있습니다.",
              "본 사이트는 위에 명시한 것 외의 광고·제휴·트래킹 서비스를 사용하지 않습니다.",
            ],
          },
          {
            heading: "3. 이용자의 기기에 저장하는 정보",
            body: [
              "아래 기능은 편의를 위해 이용자 브라우저의 로컬 저장소(localStorage)에 정보를 남깁니다. 이 정보는 해당 기기의 브라우저에만 있으며 본 사이트나 제3자에게 전송되지 않습니다.",
              "**즐겨찾기:** 홈에서 별표로 표시한 도구 목록",
              "**웹접근성 체크리스트 빌더:** 이용자가 만든 체크리스트의 프로젝트명·항목 상태·메모·근거 URL",
              "**경력기술서 빌더 · 포트폴리오 빌더:** 이용자가 입력한 공통 프로필(이름·연락처·소개·경력·학력·활동)과 지원처별 문서 내용, 직접 고른 사진·이미지(브라우저 안에서 줄인 사본)",
              "브라우저 설정에서 이 사이트의 사이트 데이터를 삭제하면 위 정보도 함께 지워집니다. 다른 기기나 브라우저와 동기화되지 않습니다.",
            ],
          },
          {
            heading: "4. 쿠키 설정 및 거부 방법",
            body: [
              "이용자는 브라우저 설정을 통해 모든 쿠키의 저장을 거부하거나, 쿠키가 저장될 때마다 확인을 거치도록 설정할 수 있습니다. 쿠키 저장을 거부해도 본 사이트의 도구 기능은 정상적으로 동작합니다.",
              "각 서비스별 개인정보 처리에 관한 자세한 내용은 [Google 개인정보처리방침](https://policies.google.com/privacy)에서 확인할 수 있습니다.",
            ],
          },
          {
            heading: "5. 이메일 문의 시 처리하는 정보",
            body: [
              "이용자가 아래 문의처로 이메일을 보내면, 답변을 위해 다음 정보를 처리합니다.",
              "**처리 항목:** 보낸 사람의 이메일 주소와 이름(메일에 표시된 경우), 이용자가 문의에 적은 내용과 첨부 파일",
              "**처리 목적:** 문의 확인과 답변, 오류 신고의 재현과 수정",
              "**보유 기간:** 답변을 마친 날부터 1년간 보관한 뒤 파기합니다. 이용자가 삭제를 요청하면 지체 없이 파기합니다.",
              "문의에 필요하지 않은 개인정보(주민등록번호, 계좌번호, 실제 급여명세서 등)는 보내지 않도록 부탁드립니다.",
            ],
          },
          {
            heading: "6. 제3자 제공 및 위탁",
            body: [
              "본 사이트는 이용자의 개인정보를 제3자에게 제공하거나 판매하지 않습니다. 이메일 문의 정보는 운영자가 사용하는 이메일 서비스에 보관되며, 다른 목적으로 이용하지 않습니다. 위 2항에 명시된 서비스들은 각자의 방침에 따라 익명의 이용 통계 및 광고 데이터를 처리할 수 있습니다.",
            ],
          },
          {
            heading: "7. 이용자의 권리",
            body: [
              "이용자는 이메일 문의로 제공한 개인정보에 대해 언제든지 열람·정정·삭제·처리정지를 요청할 수 있습니다. 아래 문의처로 요청하면 지체 없이 조치하고 결과를 알려드립니다.",
              "기기에 저장된 정보(3항)는 이용자가 브라우저에서 직접 삭제할 수 있습니다.",
            ],
          },
          {
            heading: "8. 개인정보 보호책임자 및 문의처",
            body: [
              `본 사이트는 ${LEGAL_OPERATOR.ko.name}가 운영하며, 개인정보 처리에 관한 업무를 총괄해서 책임지고 관련 불만 처리 및 피해 구제를 위하여 아래와 같이 개인정보 보호책임자를 지정하고 있습니다.`,
              `**성명:** ${LEGAL_OPERATOR.ko.rep}`,
              `**직책:** ${LEGAL_OPERATOR.ko.repTitle}`,
              `**연락처:** ${LEGAL_EMAIL}`,
              "본 사이트 이용 중 발생하는 개인정보 보호 관련 문의는 위 이메일로 연락해 주시기 바랍니다.",
            ],
          },
          {
            heading: "9. 권익침해 구제 방법",
            body: [
              "개인정보 침해에 대한 신고나 상담이 필요한 경우 아래 기관에 문의할 수 있습니다.",
              "**개인정보침해신고센터:** [privacy.kisa.or.kr](https://privacy.kisa.or.kr) · 국번 없이 118",
              "**개인정보분쟁조정위원회:** [www.kopico.go.kr](https://www.kopico.go.kr) · 1833-6972",
              "**대검찰청:** [www.spo.go.kr](https://www.spo.go.kr) · 국번 없이 1301",
              "**경찰청:** [ecrm.police.go.kr](https://ecrm.police.go.kr) · 국번 없이 182",
            ],
          },
          {
            heading: "10. 개인정보처리방침의 변경",
            body: [
              "본 방침을 개정하면 시행일자와 주요 변경 내용을 이 페이지에 게시합니다. 이전 방침은 페이지 상단의 개정일자 선택이나 하단의 개정 이력에서 확인할 수 있습니다.",
            ],
          },
        ],
        effectiveLabel: "시행일자",
        contactLabel: "문의 이메일",
      },
      en: {
        title: "Privacy Policy",
        intro:
          `Kitfolio ("we", "our", or "the Website") is operated by ${LEGAL_OPERATOR.en.name}. We value the privacy of our users and comply with applicable data protection laws, including the Personal Information Protection Act of Korea. This Privacy Policy explains how we handle information when you visit and use our website.`,
        sections: [
          {
            heading: "1. What You Enter Into the Tools Is Never Transmitted",
            body: [
              "Kitfolio is a collection of small web tools to calculate, convert, create and check, running entirely in your browser.",
              "**No Registration Required:** There is no account or login, and we do not directly collect personal information such as names, email addresses, or contact details. The only exception is when you choose to email us, which is handled as described in section 5.",
              "**Input Data Stays Local:** The text, numbers, and files (including PDFs and images) you enter into any tool are processed entirely within your browser. They are never transmitted to our servers or to any external database. Input you have not saved disappears when you close or refresh the page. Information some features keep on your device is described in section 3.",
              "**Camera and clipboard:** camera scanning in the QR Code Reader and the paste/copy buttons only work after you grant the browser permission. Camera video and clipboard contents are processed on your device and are never stored or transmitted.",
              "**Scope of this principle:** the statement above applies to *the content you enter into the tools*. Loading the site is itself a network request, and the third-party services listed in section 2 may process connection information separately. In other words, **what you put into a tool is not transmitted, but that does not mean no network communication occurs while you use the site.**",
            ],
          },
          {
            heading: "2. Third-Party Services Used to Operate the Site",
            body: [
              "We use the following external services to operate and improve the site. Each may process browser or connection information, or cookies, under its own privacy policy.",
              "**Google Analytics 4 (usage statistics):** collects anonymous usage data such as pages visited, approximate region, and device and browser type, plus, for some tools, usage events such as opening a tool, running it, or downloading a result (tool identifier, item counts, file-size ranges). The text and numbers you enter, and file names and contents, are never included in any event. To opt out, you can install the [Google Analytics Opt-out Browser Add-on](https://tools.google.com/dlpage/gaoptout).",
              "**Google AdSense (advertising):** this site displays advertisements served by Google. Google may use cookies and advertising identifiers to serve personalized ads based on your prior visits to this or other websites. You can opt out of personalized advertising on the [Google Ads Settings](https://www.google.com/settings/ads) page.",
              "**Web fonts (Google Fonts and jsDelivr):** loading the site's typefaces makes requests to external CDNs, which may receive standard connection information such as your IP address.",
              "**Hosting (Vercel):** the infrastructure the site is deployed on, which may process access logs as required to deliver the service.",
              "We do not use any advertising, affiliate, or tracking service other than those listed above.",
            ],
          },
          {
            heading: "3. Information Stored on Your Device",
            body: [
              "For convenience, the features below keep information in your browser's local storage (localStorage). It stays in that browser on that device and is never sent to us or to any third party.",
              "**Favorites:** the tools you starred on the home page",
              "**Web Accessibility Checklist Builder:** the project name, item statuses, notes and evidence URLs of the checklist you create",
              "**Resume Builder · Portfolio Builder:** the shared profile you enter (name, contact details, introduction, experience, education and activities), your per-company documents, and any photos or images you choose (a reduced copy made in your browser)",
              "Clearing this site's data in your browser settings removes this information. It is not synced to other devices or browsers.",
            ],
          },
          {
            heading: "4. Managing and Refusing Cookies",
            body: [
              "You can refuse all cookies through your browser settings, or configure your browser to prompt before storing one. Refusing cookies does not prevent the site's tools from working normally.",
              "For details on how each service handles data, see the [Google Privacy Policy](https://policies.google.com/privacy).",
            ],
          },
          {
            heading: "5. Information Processed When You Email Us",
            body: [
              "If you email the contact address below, we process the following to reply.",
              "**Items:** your email address and name (if shown in the email), and whatever you write or attach",
              "**Purpose:** reading and answering your inquiry, and reproducing and fixing reported errors",
              "**Retention:** kept for one year from the date we reply, then deleted. If you ask us to delete it, we do so without delay.",
              "Please do not send personal information the inquiry does not need (national ID numbers, bank account numbers, real pay slips, and so on).",
            ],
          },
          {
            heading: "6. Third-Party Data Sharing",
            body: [
              "We do not share or sell personal information to third parties. Email inquiries are kept in the email service the operator uses and are not used for any other purpose. The services named in section 2 may process anonymous usage and advertising data under their own policies.",
            ],
          },
          {
            heading: "7. Your Rights",
            body: [
              "You may at any time ask to access, correct, delete, or stop the processing of personal information you provided by email. Send the request to the contact below and we will act on it without delay and let you know the result.",
              "Information stored on your device (section 3) can be deleted directly in your browser.",
            ],
          },
          {
            heading: "8. Privacy Officer and Contact",
            body: [
              `The Website is operated by ${LEGAL_OPERATOR.en.name}, which oversees all personal data processing and designates the privacy officer below to handle related complaints and remedies.`,
              `**Name:** ${LEGAL_OPERATOR.en.rep}`,
              `**Title:** ${LEGAL_OPERATOR.en.repTitle}`,
              `**Contact:** ${LEGAL_EMAIL}`,
              "If you have any questions or concerns regarding this Privacy Policy, please contact us at the email address above.",
            ],
          },
          {
            heading: "9. Remedies for Privacy Infringement (Korea)",
            body: [
              "If you need to report or get advice on a privacy infringement, you can contact the following Korean authorities.",
              "**Personal Information Infringement Report Center (KISA):** [privacy.kisa.or.kr](https://privacy.kisa.or.kr) · 118 (in Korea)",
              "**Personal Information Dispute Mediation Committee:** [www.kopico.go.kr](https://www.kopico.go.kr) · 1833-6972",
              "**Supreme Prosecutors' Office:** [www.spo.go.kr](https://www.spo.go.kr) · 1301 (in Korea)",
              "**Korean National Police Agency:** [ecrm.police.go.kr](https://ecrm.police.go.kr) · 182 (in Korea)",
            ],
          },
          {
            heading: "10. Changes to This Policy",
            body: [
              "When we revise this policy, we post the effective date and a summary of the main changes on this page. Earlier versions are available from the revision date selector at the top of the page and the revision history at the bottom.",
            ],
          },
        ],
        effectiveLabel: "Effective date",
        contactLabel: "Contact email",
      },
    },
  },
  "terms-of-service": {
    navLabel: { ko: "이용약관", en: "Terms of Service" },
    seo: {
      ko: {
        title: "이용약관 | Kitfolio",
        description:
          "Kitfolio 무료 웹 도구의 이용 조건과 의무, 계산 결과의 면책, 지적재산권, 약관 변경 절차를 안내합니다.",
      },
      en: {
        title: "Terms of Service | Kitfolio",
        description:
          "The terms of use for Kitfolio's free web tools: service provision, user obligations, disclaimer for tool outputs and law-based calculations, intellectual property, ads and external links, and changes to these terms.",
      },
    },
    doc: {
      ko: {
        title: "이용약관",
        intro:
          `본 약관은 ${LEGAL_OPERATOR.ko.name}(VIVASPACE, 이하 '운영자')가 운영하는 Kitfolio(이하 '본 사이트')가 제공하는 모든 웹 도구 및 서비스(이하 '서비스')의 이용 조건과 절차, 이용자와 본 사이트의 권리·의무 및 책임 사항을 규정합니다.`,
        sections: [
          {
            heading: "제1조 (서비스의 제공 및 변경)",
            body: [
              "본 사이트는 계산·변환·생성·점검에 필요한 브라우저 기반 웹 도구를 무료로 제공합니다.",
              "본 서비스는 전적으로 이용자의 웹 브라우저에서 동작하며, 별도의 회원가입 없이 누구나 자유롭게 이용할 수 있습니다.",
              "서비스의 내용·디자인·도구의 종류는 성능 개선 및 최적화를 위해 사전 고지 없이 변경되거나 중단될 수 있습니다.",
            ],
          },
          {
            heading: "제2조 (이용자의 의무 및 데이터 보안)",
            body: [
              "이용자는 본 사이트가 제공하는 도구를 합법적인 목적 및 용도로만 이용해야 합니다.",
              "본 사이트의 모든 도구는 입력된 데이터를 서버로 전송하지 않고 브라우저 내부에서만 처리하므로, 입력 데이터의 유실 방지 및 백업 책임은 전적으로 이용자에게 있습니다.",
              "즐겨찾기·체크리스트처럼 기기의 브라우저 저장소에 남는 정보는 브라우저 데이터를 삭제하거나 다른 기기를 쓰면 확인할 수 없습니다. 필요한 결과는 내보내기·복사 기능으로 따로 보관해야 합니다.",
            ],
          },
          {
            heading: "제3조 (면책 조항 · 책임의 제한)",
            body: [
              "**계산 및 처리 결과의 정확성:** 본 사이트가 제공하는 모든 도구(연봉 실수령액·퇴직금·세금·실업급여·연차 계산기, 성장률·마케팅 지표 계산기 등)의 결과 수치와 데이터 처리는 범용적인 수식·알고리즘을 기반으로 동작합니다. 본 사이트는 계산 결과의 완전성·정확성·최신성 및 특정 목적에의 적합성을 보장하지 않습니다.",
              "**법령·요율 기반 계산:** 세법·4대보험·근로기준법·고용보험법 등 법령과 고시를 반영한 도구의 결과는 화면에 표시한 기준일과 공식 출처를 바탕으로 한 참고용 추정치이며, 법률·세무·노무 자문이 아닙니다. 실제 신고·지급·청구 전에는 관할 기관이나 전문가를 통해 확인해야 합니다.",
              "**책임의 제한:** 이용자가 본 사이트의 계산 결과나 도구 출력값을 신뢰하여 발생한 어떠한 재정적·법적·업무적 손실이나 손해(업무 중단, 세금 계산 착오, 시스템 오류 등 포함)에 대해서도 본 사이트는 법적 책임을 지지 않습니다. 모든 최종 의사결정과 검증의 책임은 이용자 본인에게 있습니다.",
            ],
          },
          {
            heading: "제4조 (지적재산권)",
            body: [
              `본 사이트의 디자인·로고·소스코드 구조 및 콘텐츠 레지스트리에 대한 지적재산권은 운영 주체인 ${LEGAL_OPERATOR.ko.name}에 있습니다.`,
              "본 사이트의 소스코드를 공개 저장소에 게시하는 것은 계산 방식을 확인할 수 있게 하기 위한 것이며, 별도의 라이선스를 명시하지 않는 한 복제·배포를 허락하는 것이 아닙니다.",
              "이용자는 본 사이트의 서비스를 복제·수정·배포하여 상업적으로 재판매하는 행위를 할 수 없습니다.",
            ],
          },
          {
            heading: "제5조 (광고 및 외부 링크)",
            body: [
              "본 사이트에는 Google AdSense 등 제3자가 제공하는 광고가 게재될 수 있습니다. 광고의 내용과 광고주가 제공하는 상품·서비스에 대한 책임은 해당 광고주에게 있습니다.",
              "본 사이트가 안내하는 공식 출처 등 외부 사이트의 내용은 각 사이트 운영자가 관리하며, 본 사이트는 그 내용의 정확성이나 변경에 대해 책임지지 않습니다.",
            ],
          },
          {
            heading: "제6조 (약관의 변경)",
            body: [
              "운영자는 관련 법령을 위반하지 않는 범위에서 본 약관을 개정할 수 있습니다. 개정하면 시행일자와 주요 개정 내용을 이 페이지에 게시하고, 이용자에게 불리한 변경은 시행일 7일 전부터 게시합니다.",
              "이전 약관은 페이지 상단의 개정일자 선택이나 하단의 개정 이력에서 확인할 수 있습니다.",
            ],
          },
          {
            heading: "제7조 (준거법)",
            body: [
              "본 서비스 이용과 관련하여 분쟁이 발생할 경우 대한민국 관련 법령에 따릅니다.",
            ],
          },
        ],
        effectiveLabel: "시행일자",
        contactLabel: "문의 이메일",
      },
      en: {
        title: "Terms of Service",
        intro:
          `These Terms of Service ("Terms") govern the use of the web tools and services (the "Service") provided by Kitfolio ("we", "our", or "the Website"), operated by ${LEGAL_OPERATOR.en.name}, defining the rights, obligations, and responsibilities of both users and the Website.`,
        sections: [
          {
            heading: "Article 1 (Provision and Modification of Services)",
            body: [
              "We provide free browser-based web tools to calculate, convert, create and check.",
              "The Service runs entirely within the user's web browser and can be used freely without any account registration.",
              "The content, design, and types of tools provided may be modified, updated, or discontinued at any time without prior notice for optimization purposes.",
            ],
          },
          {
            heading: "Article 2 (User Obligations and Data Security)",
            body: [
              "Users agree to use the Service only for lawful purposes.",
              "Because all data is processed strictly client-side and never saved on our servers, users are solely responsible for managing and backing up their own data.",
              "Information kept in your browser's storage, such as favorites and checklists, is lost if you clear browser data and is not available on other devices. Keep anything you need by exporting or copying it.",
            ],
          },
          {
            heading: "Article 3 (Disclaimer and Limitation of Liability)",
            body: [
              "**Accuracy of Outputs:** The calculations and processing provided by our tools (e.g., net pay, severance, tax, unemployment benefit and annual leave calculators, growth rate and marketing metric calculators) are based on generalized formulas and algorithms. We do not guarantee the absolute accuracy, completeness, timeliness, or fitness for a particular purpose of any output.",
              "**Law-based calculations:** Results from tools that apply tax law, social insurance rates, the Labor Standards Act, the Employment Insurance Act or other Korean laws and notices are reference estimates based on the reference date and official sources shown on the page. They are not legal, tax or labor advice. Confirm with the relevant authority or a professional before filing, paying or claiming.",
              "**Limitation of Liability:** In no event shall Kitfolio be liable for any direct, indirect, incidental, or consequential damages (including, but not limited to, financial losses, business interruptions, tax miscalculations, or system errors) arising from the use of, or inability to use, the tools. Users are strictly advised to independently verify any critical output.",
            ],
          },
          {
            heading: "Article 4 (Intellectual Property)",
            body: [
              `All intellectual property rights concerning the Website's design, logo, source code structure, and content registry belong to ${LEGAL_OPERATOR.en.name}, the operator of Kitfolio.`,
              "The source code is published in a public repository so that anyone can check how the tools calculate. Unless a license is stated, publication does not grant permission to copy or distribute it.",
              "Users are prohibited from copying, modifying, or distributing the Service for commercial resale.",
            ],
          },
          {
            heading: "Article 5 (Advertising and External Links)",
            body: [
              "The Website may display advertisements provided by third parties such as Google AdSense. Advertisers are responsible for their ads and for the products and services they offer.",
              "External sites the Website links to, including official sources, are managed by their own operators. We are not responsible for the accuracy of their content or for changes to it.",
            ],
          },
          {
            heading: "Article 6 (Changes to These Terms)",
            body: [
              "We may revise these Terms within the limits of applicable law. When we do, we post the effective date and a summary of the main changes on this page, and changes that are unfavorable to users are posted at least 7 days before they take effect.",
              "Earlier versions are available from the revision date selector at the top of the page and the revision history at the bottom.",
            ],
          },
          {
            heading: "Article 7 (Governing Law)",
            body: [
              "Any disputes arising from or relating to the use of the Service shall be governed by and construed in accordance with the laws of the Republic of Korea.",
            ],
          },
        ],
        effectiveLabel: "Effective date",
        contactLabel: "Contact email",
      },
    },
  },
};

/** 이전 버전 페이지 메타데이터: 기록 열람용이라 색인하지 않는다 (링크는 따라간다). */
export function buildLegalVersionMetadata(slug: PolicySlug, lang: Lang, id: string): Metadata {
  const s = LEGAL[slug].seo[lang];
  const label = lang === "ko" ? `${formatLegalDate(id, "ko")} 시행본` : `version effective ${formatLegalDate(id, "en")}`;
  const title = `${LEGAL[slug].doc[lang].title} (${label}) | ${SITE.name}`;
  const koUrl = legalVersionHref(slug, "ko", id);
  const enUrl = legalVersionHref(slug, "en", id);
  return {
    title: { absolute: title },
    description: s.description,
    alternates: {
      canonical: lang === "ko" ? koUrl : enUrl,
      languages: { ko: koUrl, en: enUrl, "x-default": koUrl },
    },
    robots: { index: false, follow: true },
  };
}

export function buildLegalMetadata(slug: LegalSlug, lang: Lang): Metadata {
  const s = LEGAL[slug].seo[lang];
  const path = "/" + slug;
  const koUrl = path;
  const enUrl = "/en" + path;
  const url = lang === "ko" ? koUrl : enUrl;
  return {
    title: { absolute: s.title },
    description: s.description,
    alternates: {
      canonical: url,
      languages: { ko: koUrl, en: enUrl, "x-default": koUrl },
    },
    openGraph: {
      title: s.title,
      description: s.description,
      url,
      siteName: SITE.name,
      type: "website",
      locale: ogLocale(lang),
    },
  };
}

/* ============================================================
   ⑤ TOOLS: 도구 레지스트리
   ============================================================ */
export const TOOLS: Tool[] = [
  // ── 문서·이미지 (docs-images) ────────────────────
  {
    slug: "character-counter",
    layout: "card",
    category: "docs-images",
    actions: ["calculate"],
    searchTerms: {
      ko: ["글자수 세기", "자소서 글자수 세기", "글자수 계산기", "공백 제외 글자수", "공백 포함 글자수", "글자수 바이트 계산", "자소서 글자 수 세기", "바이트 수 확인", "단어 수 세기"],
      en: ["character counter", "word counter", "count characters without spaces", "count characters for a cover letter", "word count without spaces", "byte counter"],
    },
    ready: true,
    indexable: true,
    name: { ko: "글자수 세기", en: "Character Counter" },
    relatedTools: ["resume-builder", "open-graph-preview", "json-formatter"],
    seo: {
      ko: {
        title: "글자수 세기 | 자소서 공백 포함·제외, 바이트까지",
        description:
          "자기소개서·SNS 글의 공백 포함·제외 글자 수와 바이트, 단어·문장 수를 바로 셉니다. 붙여 넣은 글은 이 기기 밖으로 나가지 않습니다.",
        keywords: ["글자수 세기", "글자 수 세기", "자소서 글자수 세기", "글자수 계산기", "공백 포함 글자수", "공백 제외 글자수", "글자수 바이트 계산", "글자수 제한", "단어 수 세기", "단어 수 카운터"],
      },
      en: {
        title: "Character Counter | With and Without Spaces, Words and Bytes",
        description:
          "Count characters with and without spaces, words, sentences and bytes as you type, and check X, Threads and Instagram limits. Text stays on this device.",
        keywords: ["character counter", "word counter", "letter count", "character count with spaces", "character count without spaces", "korean character counter", "byte counter"],
      },
    },
    content: {
      ko: {
        card: "붙여 넣은 글의 공백 포함·제외 글자 수와 바이트, 단어·문장 수를 바로 셉니다.",
        description:
          "자기소개서·SNS 글의 공백 포함·제외 글자 수와 바이트, 단어·문장 수를 바로 셉니다. 붙여 넣은 글은 이 기기 밖으로 나가지 않습니다.",
        howItWorks: [
          "텍스트 입력: 직접 쓰거나 다른 곳에서 쓴 초안을 붙여 넣기",
          "글자 수 · 공백 제외 · 바이트: 제출처 기준에 맞는 숫자 보기",
          "SNS 글자 수 제한: 플랫폼별 남은 분량 확인하기",
        ],
        aeo: {
          what: "글자수 세기는 붙여 넣은 글의 공백 포함·제외 글자 수와 바이트, 단어·문장·줄 수를 바로 세는 도구입니다. 자기소개서 문항의 글자 수 제한이나 SNS 글 길이를 맞출 때 쓰며, 입력한 글은 이 기기 밖으로 나가지 않습니다.",
          who: "자기소개서·지원서 문항, 과제, SNS 글, 검색 결과 설명문처럼 길이 제한이 있는 글을 쓰는 사람에게 맞습니다.",
          how: "글을 입력하거나 붙여 넣는 즉시 공백 포함·제외 글자 수, UTF-8 바이트, 단어·문장·줄·단락 수, 예상 읽기·말하기 시간과 SNS별 남은 글자 수를 보여줍니다.",
          why: "제출처가 공백을 세는지, 바이트로 제한하는지에 맞는 숫자를 한 화면에서 고를 수 있고, 자기소개서 초안 같은 글을 어딘가에 올리지 않고 셀 수 있습니다.",
        },
        guide: [
          {
            heading: "글자 수는 왜 세어야 하나요",
            body: [
              "짧은 글일수록 길이 제한이 결과를 좌우합니다. 자기소개서 항목에는 '500자 이내'처럼 상한이 있고, SNS는 플랫폼마다 올릴 수 있는 길이가 다르며, 검색 결과 설명문이나 광고 문구는 일정 길이를 넘으면 뒤가 잘려 보입니다. 이런 글은 감으로 쓰면 다시 줄여야 하는 경우가 많아, 쓰는 동안 길이를 보면서 맞추는 편이 빠릅니다.",
              "이 도구는 글을 입력하거나 붙여 넣는 즉시 글자·단어·문장·줄·단락 수를 다시 셉니다. 공백을 포함한 수와 뺀 수를 함께 보여주므로 '공백 제외 300자'처럼 조건이 붙은 지원서나 과제에도 바로 맞출 수 있습니다.",
            ],
          },
          {
            heading: "한글·영어·이모지는 어떻게 세나요",
            body: [
              "한글 한 글자, 영문 한 글자, 숫자, 문장 부호, 공백을 모두 1자로 셉니다. 😀 같은 이모지도 1자지만, 가족 이모지(👨‍👩‍👧)나 국기처럼 여러 문자를 이어 붙인 이모지는 화면에 한 글자로 보여도 2자 이상으로 셉니다. 단어 수는 공백과 줄바꿈으로 나눠 세므로 영문 글쓰기의 단어 수 기준에도 쓸 수 있습니다.",
              "바이트는 UTF-8 기준이라 한글 한 글자는 3바이트, 영문·숫자·공백은 1바이트입니다. 발표 대본이나 영상 스크립트라면 예상 읽기·말하기 시간도 함께 보세요. 분당 200단어로 읽고 130단어로 말한다고 보고 계산하므로, 정해진 시간 안에 들어가는 분량인지 미리 가늠할 수 있습니다.",
            ],
          },
          {
            heading: "붙여 넣은 글은 이 기기 밖으로 나가지 않습니다",
            body: [
              "자기소개서 초안이나 공개 전 공지처럼 남에게 보이고 싶지 않은 글을 셀 때가 많습니다. 이 도구는 모든 집계를 이 기기 안에서 처리하고, 입력한 글을 Kitfolio 서버로 보내거나 저장하지 않습니다. 페이지를 닫거나 새로 고치면 입력한 글도 사라집니다.",
              "설치나 로그인 없이 열자마자 쓸 수 있어, 글을 쓰다가 길이만 확인하고 바로 돌아가면 됩니다.",
            ],
          },
        ],
        examples: [
          {
            title: "메타 디스크립션을 검색 결과에서 잘리지 않게 맞추기",
            input: "작성한 설명문 초안을 붙여 넣기",
            result: "글자 수·공백 제외 글자 수·단어 수·문장 수·줄 수·바이트가 함께 바뀝니다.",
            note: "검색 결과 스니펫은 대략 150~160자 부근에서 잘립니다. 글자 수를 보면서 문장을 줄이면 중요한 문구가 잘려 나가지 않습니다.",
          },
          {
            title: "X(트위터) 280자, 스레드 500자 안에 맞추기",
            input: "올릴 초안 글",
            result: "SNS 글자 수 제한 카드에 플랫폼별 남은 글자 수가 바로 나오고, 한도를 넘으면 초과로 바뀝니다.",
            note: "여러 플랫폼에 같은 글을 올릴 때는 가장 짧은 한도에 먼저 맞추면 한 번만 고치면 됩니다.",
          },
          {
            title: "자기소개서 글자 수 제한 확인",
            input: "\"공백 포함 500자 이내\" 조건의 지원서 문항 답변",
            result: "공백 포함 글자 수와 공백 제외 글자 수가 따로 나옵니다.",
            note: "채용 사이트마다 기준이 달라 같은 글이 한쪽에서는 통과하고 다른 쪽에서는 초과가 됩니다. 제출 전에 어느 기준인지 확인하고 그 숫자를 보세요.",
          },
        ],
        limitations: [
          "글자 수는 유니코드 코드 포인트 단위로 셉니다. 가족 이모지(👨‍👩‍👧)나 국기 이모지처럼 여러 문자를 이어 붙인 이모지는 화면에 한 글자로 보여도 2자 이상으로 셉니다.",
          "SNS 한도는 참고용 기준값이고, 이 도구는 모든 문자를 1자로 세어 비교합니다. 플랫폼마다 한글이나 링크를 세는 방식, 유료 플랜의 한도가 다를 수 있으니 올리기 전에 그 플랫폼에서 확인하세요.",
          "SMS 90도 글자 수로 비교합니다. 문자 메시지는 바이트로 한도를 정하는 경우가 많아 한글이 많은 글은 실제 한도가 더 짧을 수 있으니, 쓰는 문자 서비스의 기준을 확인하세요.",
          "문장 수는 마침표·물음표·느낌표를 기준으로 셉니다. \"Dr.\", \"3.14\", \"등...\" 처럼 마침표가 문장 끝이 아닌 경우에는 실제보다 많게 셀 수 있습니다.",
          "바이트 수는 UTF-8 기준입니다. EUC-KR 등 다른 인코딩을 쓰는 오래된 시스템의 한도와는 값이 다릅니다.",
        ],
      },
      en: {
        card: "Counts characters with and without spaces, words, sentences and bytes as you type.",
        description:
          "Count characters with and without spaces, words, sentences and bytes as you type, and check X, Threads and Instagram limits. Text stays on this device.",
        howItWorks: [
          "Text input: type here or paste a draft from elsewhere",
          "Characters · no spaces · bytes: read the number that matches the destination's rule",
          "Social media limits: check how much room is left on each platform",
        ],
        aeo: {
          what: "Character Counter counts characters with and without spaces, bytes, words, sentences and lines in the text you paste, as you type. Use it to fit an application answer or a social post to a length limit; your text stays on this device.",
          who: "It suits anyone writing to a length limit: application answers, assignments, social posts or meta descriptions.",
          how: "As you type or paste, it shows characters with and without spaces, UTF-8 bytes, word, sentence, line and paragraph counts, estimated reading and speaking time, and the room left on major social platforms.",
          why: "You can read the number that matches the destination's rule, with or without spaces or in bytes, on one screen, and count a draft such as a cover letter without uploading it anywhere.",
        },
        guide: [
          {
            heading: "Why count characters at all?",
            body: [
              "The shorter the text, the more a length limit shapes the outcome. Application fields cap you at something like 500 characters, social platforms each allow a different length, and a meta description or ad headline gets cut off past a certain length. Writing these by feel usually means trimming later, so it is faster to watch the length as you write.",
              "This counter updates characters, words, sentences, lines and paragraphs the moment you type or paste. It shows the count with and without spaces, so you can meet a rule like 'up to 300 characters excluding spaces' without guessing.",
            ],
          },
          {
            heading: "How it counts Korean, English and emoji",
            body: [
              "Each Korean character, Latin letter, digit, punctuation mark and space counts as one character. A single emoji such as 😀 also counts as one, but emoji built by joining several characters, such as the family emoji (👨‍👩‍👧) or flags, count as two or more even though they look like one. Words are split on spaces and line breaks, so it works for English word-count requirements too.",
              "Bytes are UTF-8: a Korean character is 3 bytes and a Latin letter, digit or space is 1. For a talk or video script, check the estimated reading and speaking time. It assumes 200 words per minute for reading and 130 for speaking, so you can tell in advance whether a draft fits your time slot.",
            ],
          },
          {
            heading: "Your text stays on this device",
            body: [
              "You are often counting things you would rather not share yet: a cover letter draft, an unpublished announcement. This counter does all its counting on this device and does not send the text to Kitfolio servers or save it. Close or reload the page and the text is gone.",
              "There is nothing to install and no login, so you can check the length and get straight back to writing.",
            ],
          },
        ],
        examples: [
          {
            title: "Fitting a meta description so it isn't truncated in search results",
            input: "Paste your draft description",
            result: "Characters, characters without spaces, words, sentences, lines and bytes all update together.",
            note: "Search snippets are typically cut around 150-160 characters. Trimming while watching the count keeps your key phrase from being clipped.",
          },
          {
            title: "Staying under 280 characters on X and 500 on Threads",
            input: "The draft post you want to publish",
            result: "The social limits card shows the characters left on each platform as you type and switches to over past the limit.",
            note: "When cross-posting, trim to the tightest limit first so you only rewrite once.",
          },
          {
            title: "Checking an application field with a character cap",
            input: "An answer to a question capped at 500 characters including spaces",
            result: "Counts with and without spaces are shown separately.",
            note: "Different sites count differently, so the same text can pass one form and fail another. Check which rule applies before submitting and read the matching number.",
          },
        ],
        limitations: [
          "Characters are counted as Unicode code points. Emoji built by joining several characters, such as the family emoji (👨‍👩‍👧) or flags, count as two or more even though they render as one.",
          "Social limits are reference values, and this tool counts every character as one. Platforms may count Korean text or links differently or give paid plans other limits, so confirm on the platform before posting.",
          "SMS 90 is also compared by character count. Text messages are often limited in bytes, so text with many Korean characters may hit the real limit sooner; check your messaging service's rule.",
          "Sentences are counted from periods, question marks and exclamation marks. Text containing \"Dr.\", \"3.14\" or ellipses can therefore report more sentences than it really has.",
          "The byte count is UTF-8. Older systems that use another encoding, such as EUC-KR, will have different limits.",
        ],
      },
    },
    faq: {
      ko: [
        {
          question: "글자 수에 공백이 포함되나요?",
          answer:
            "공백 포함 글자 수를 크게 보여주고, 바로 아래에 공백 제외 글자 수를 함께 보여줍니다. 한글, 영문, 숫자, 공백, 문장 부호는 모두 1자로 셉니다.",
        },
        {
          question: "자소서 글자수는 공백 포함인가요, 제외인가요?",
          answer:
            "채용 사이트마다 다릅니다. 같은 500자 제한이라도 공백 포함으로 세는 곳과 공백 제외로 세는 곳이 있어, 문항 안내 문구에 적힌 기준을 먼저 확인해야 합니다. 이 도구는 두 숫자를 나란히 보여주므로 안내된 기준에 맞는 숫자를 읽으면 됩니다. 바이트로 제한하는 양식이라면 바이트 수도 함께 확인하세요.",
        },
        {
          question: "한글 한 글자는 몇 바이트로 계산되나요?",
          answer:
            "이 도구의 바이트 수는 UTF-8 기준이라 한글 한 글자는 3바이트, 영문·숫자·공백은 1바이트로 셉니다. 일부 오래된 시스템은 EUC-KR 기준으로 한글을 2바이트로 세기 때문에, 바이트 제한이 있는 양식은 어느 기준인지 확인하는 것이 안전합니다.",
        },
        {
          question: "어떤 SNS 글자 수 제한을 확인할 수 있나요?",
          answer:
            "X(트위터) 280자, 스레드 500자, 인스타그램 2,200자, 블루스카이 300자, SMS 90자를 기준으로 남은 분량을 막대로 보여줍니다. 모든 문자를 1자로 세어 비교하므로, 플랫폼이 한글이나 링크를 다르게 세는 경우 실제 한도와 차이가 날 수 있습니다.",
        },
        {
          question: "입력한 글이 어딘가에 저장되나요?",
          answer:
            "아니요. 집계는 모두 이 기기 안에서 이루어지며, 입력한 글을 Kitfolio 서버로 보내거나 저장하지 않습니다. 사이트 방문 통계(Google Analytics)에도 입력한 글은 담기지 않습니다. 페이지를 닫거나 새로 고치면 입력한 글도 사라집니다.",
        },
        {
          question: "읽기 시간과 말하기 시간은 어떻게 계산하나요?",
          answer:
            "분당 200단어 읽기 속도와 분당 130단어 말하기 속도를 기준으로 계산합니다. 발표 대본이나 영상 스크립트 길이를 가늠할 때 쓰세요.",
        },
      ],
      en: [
        {
          question: "Do the character counts include spaces?",
          answer:
            "The main number includes spaces, and the count without spaces is shown right below it. Korean characters, Latin letters, digits, spaces and punctuation each count as one character.",
        },
        {
          question: "Does an application character limit include spaces?",
          answer:
            "It depends on the site. The same 500-character limit may count spaces on one form and exclude them on another, so check the question's instructions first. This tool shows both numbers side by side, so read the one that matches. If the form limits bytes, check the byte count too.",
        },
        {
          question: "How many bytes is one Korean character?",
          answer:
            "This tool counts bytes in UTF-8, so a Korean character is 3 bytes and a Latin letter, digit or space is 1. Some older systems use EUC-KR, where a Korean character is 2 bytes, so check which rule a byte-limited form uses.",
        },
        {
          question: "Which social media limits can I check?",
          answer:
            "Bars show the room left against X (Twitter) 280, Threads 500, Instagram 2,200, Bluesky 300 and SMS 90 characters. Every character counts as one here, so the result can differ from a platform that counts Korean text or links differently.",
        },
        {
          question: "Is my text stored anywhere?",
          answer:
            "No. Counting happens entirely on this device, and the text is not sent to Kitfolio servers or saved. Site analytics (Google Analytics) does not receive your text either. Close or reload the page and the text is gone.",
        },
        {
          question: "How are read time and speak time estimated?",
          answer:
            "They assume 200 words per minute for reading and 130 words per minute for speaking. Use them to size scripts and presentations.",
        },
      ],
    },
    og: {
      ko: {
        title: "글자수 세기",
        subtitle: "공백 포함·제외 글자 수와 바이트, SNS 한도까지",
      },
      en: {
        title: "Character Counter",
        subtitle: "Counts with and without spaces, bytes and social limits",
      },
    },
  },
  // PDF 합치기·나누기 (합치기·나누기·회전·페이지 삭제, 공통 탭) ──
  {
    slug: "pdf-tools",
    layout: "canvas",
    category: "docs-images",
    actions: ["edit"],
    searchTerms: {
      ko: ["PDF 합치기", "PDF 나누기", "PDF 페이지 삭제", "PDF 회전", "계약서 PDF 합치기", "PDF 페이지 나누기", "PDF 한 장 빼기", "PDF 페이지 돌리기", "PDF 순서 바꿔 합치기"],
      en: ["merge pdf", "split pdf", "delete pages from pdf", "rotate pdf", "merge pdf without uploading", "merge contract PDFs", "split a PDF", "remove a page from PDF"],
    },
    verifiedAt: "2026-12-26",
    ready: true,
    indexable: true,
    name: { ko: "PDF 합치기·나누기", en: "Merge and Split PDF" },
    relatedTools: ["image-optimizer", "image-resizer-cropper", "qr-code-generator"],
    seo: {
      ko: {
        title: "PDF 합치기·나누기 | 업로드 없이 회전·페이지 삭제까지",
        description:
          "여러 PDF를 원하는 순서로 합치거나 페이지 범위별로 나눕니다. 회전·삭제도 같은 화면에서 하고, 고른 파일은 어디에도 올라가지 않습니다.",
        keywords: ["PDF 합치기", "PDF 나누기", "PDF 병합", "PDF 분할", "PDF 회전", "PDF 페이지 삭제", "PDF 페이지 나누기", "PDF 페이지 빼기", "PDF 순서 바꿔 합치기", "PDF 합치기 업로드 없이"],
      },
      en: {
        title: "Merge PDF Without Uploading | Split, Rotate, Delete Pages",
        description:
          "Merge PDFs into one file in your order, or split one PDF by page or range. Rotate sideways pages and delete pages too. Your files never leave your device.",
        keywords: ["merge PDF", "split PDF", "merge and split PDF", "rotate PDF", "delete PDF pages", "combine PDF", "merge pdf without uploading", "combine pdf without upload", "private pdf merge", "split pdf pages"],
      },
    },
    content: {
      ko: {
        card: "여러 PDF를 한 파일로 합치거나 페이지별로 나눕니다. 회전과 페이지 삭제도 되고, 파일은 어디에도 올라가지 않습니다.",
        description:
          "여러 PDF를 원하는 순서로 합치거나 페이지 범위별로 나눕니다. 회전·삭제도 같은 화면에서 하고, 고른 파일은 어디에도 올라가지 않습니다.",
        howItWorks: [
          "작업 탭 선택 후 PDF 추가: 합치기는 여러 개, 나머지는 한 개",
          "합칠 파일, 나누는 방식, 돌리거나 뺄 페이지 고르기",
          "합칠 순서·나눌 범위·회전 방향 정하기, 남는 페이지 확인",
          "실행 후 새 PDF 다운로드 (나눈 결과가 2개 이상이면 ZIP)",
        ],
        aeo: {
          what: "PDF 합치기·나누기는 여러 PDF를 원하는 순서로 한 파일로 합치거나 한 PDF를 페이지·범위별로 나누는 도구입니다. 같은 화면의 탭에서 페이지를 90도 단위로 돌리거나 필요 없는 페이지를 빼고 새 PDF로 저장할 수도 있습니다.",
          who: "계약서와 부속서류를 한 파일로 제출하거나, 스캔한 서류에서 필요한 페이지만 골라 보내야 하는 사람을 위한 도구입니다.",
          how: "상단 탭에서 합치기·나누기·회전·페이지 삭제 중 하나를 고르고 PDF를 추가합니다. 합칠 순서, 나눌 범위, 돌리거나 뺄 페이지를 정해 실행하면 새 PDF를 내려받고, 나눈 결과가 2개 이상이면 ZIP 하나로 받습니다.",
          why: "설치나 가입 없이 바로 쓰고, 고른 파일은 이 기기 안에서만 열려 어디에도 올라가지 않으므로 계약서나 신분증 스캔본도 맡기지 않고 정리할 수 있습니다.",
        },
        guide: [
          {
            heading: "고른 파일은 이 기기 안에서 열고 다시 만듭니다",
            body: [
              "네 작업 모두 고른 PDF를 이 기기의 브라우저 안에서 읽고, 페이지를 다시 엮어 새 PDF로 내려받게 합니다. 파일은 어디에도 올라가거나 저장되지 않으므로 계약서, 신분증 스캔본, 내부 보고서처럼 남에게 맡기기 어려운 문서도 다룰 수 있습니다.",
              "탭마다 파일을 따로 다룹니다. 방향을 돌린 뒤 페이지를 빼는 것처럼 이어서 작업하려면, 앞 탭에서 내려받은 결과 파일을 다음 탭에서 다시 고르세요.",
            ],
          },
          {
            heading: "PDF 합치기: 여러 파일을 정한 순서대로 하나로",
            body: [
              "PDF를 여러 개 추가하고 끌어서 옮기거나 위·아래 버튼으로 순서를 정하면, 목록 위에서 아래 순서대로 이어 붙인 PDF 한 개를 만듭니다. 파일은 최대 30개, 파일 1개당 100MB·300페이지, 모두 합쳐 200MB까지 넣을 수 있습니다.",
              "열기 암호가 걸린 PDF는 합칠 수 없으니 암호를 먼저 풀어 주세요. 북마크(목차)·양식 필드·전자서명은 합친 파일에 남지 않을 수 있습니다. 페이지를 이어 붙이기만 하고, 페이지 크기를 맞추거나 용량을 줄이지는 않습니다.",
            ],
          },
          {
            heading: "PDF 나누기: 한 페이지씩 또는 범위별로",
            body: [
              "PDF 1개를 추가해 모든 페이지를 한 장씩 나누거나, 1-3, 4-7처럼 범위를 적어 구간별로 나눕니다. PDF는 300페이지까지, 결과 파일은 300개까지 만들 수 있고, 결과가 2개 이상이면 ZIP 하나로 내려받습니다.",
              "계약서에서 서명 페이지만 따로 저장하거나 긴 보고서를 장별로 쪼갤 때 씁니다. 범위는 쉼표와 하이픈으로 적고, 페이지 번호는 1부터 시작해 총 페이지 수를 넘을 수 없습니다.",
            ],
          },
          {
            heading: "PDF 회전: 90도 단위로 방향 바로잡기",
            body: [
              "PDF 전체 또는 썸네일에서 고른 페이지만 왼쪽 90도·오른쪽 90도·180도로 돌립니다. 페이지를 이미지로 다시 그리지 않고 회전 값만 바꾸므로 글자와 그림 품질은 원본과 같습니다.",
              "옆으로 눕거나 거꾸로 스캔된 페이지를 바로잡을 때 씁니다. 90도 단위로만 돌리며, 스캔이 살짝 기울어진 것을 바로 세우는 미세 각도 보정은 하지 않습니다.",
            ],
          },
          {
            heading: "페이지 삭제: 필요 없는 페이지만 빼기",
            body: [
              "썸네일에서 뺄 페이지를 고르면(하나씩 클릭, 전체 선택, 선택 반전, 범위 입력) 남는 페이지 수가 바로 바뀌고, 나머지 페이지로 새 PDF를 만듭니다. 최소 1페이지는 남아야 실행됩니다.",
              "빈 페이지, 표지, 두 번 스캔된 페이지처럼 최종본에 필요 없는 페이지를 정리할 때 씁니다. 실행 전에는 실행 취소와 전체 원상 복구로 선택을 다시 조정할 수 있고, 원본 파일은 바뀌지 않습니다.",
            ],
          },
          {
            heading: "샘플 파일로 확인한 전후 비교",
            body: [
              "이 도구와 같은 코드로 샘플 PDF를 돌려 본 결과입니다. 사진 한 장이 든 10페이지 PDF(616,621바이트), 글자만 있는 3페이지 PDF(1,248바이트), 입력 칸이 하나 있는 2페이지 PDF(1,960바이트)를 합치면 15페이지에 618,091바이트가 됩니다. 세 파일을 더한 크기와 거의 같으니, 합쳐도 용량은 줄지 않습니다.",
              "합친 뒤에는 입력 칸이 1개에서 0개가 되고 문서 제목도 비었습니다. 작성 중인 신청서는 내용을 다 채우고 PDF로 다시 인쇄한 다음 합치세요.",
              "페이지를 뺐을 때 줄어드는 용량은 그 페이지에 무엇이 있었는지에 달렸습니다. 같은 10페이지 PDF에서 사진이 있는 페이지를 빼면 2,370바이트가 되지만, 글자만 있는 페이지를 빼면 616,420바이트로 거의 그대로입니다. 용량이 문제라면 사진이 많은 페이지부터 확인하세요.",
              "전자서명은 PDF 표준(ISO 32000-2)에서 파일의 정해진 바이트 범위를 기준으로 계산합니다. 합치기·회전·삭제는 파일을 새로 쓰므로 서명한 문서는 원본을 따로 보관하세요.",
            ],
          },
        ],
        examples: [
          {
            title: "견적서·계약서·부속서류를 한 파일로",
            input: "PDF 3개 추가 후 끌어서 순서 정렬 (PDF 합치기 탭)",
            result: "정한 순서대로 이어 붙인 PDF 한 개",
            note: "고른 순서가 아니라 목록에 보이는 순서로 합쳐집니다. 파일 이름이 1, 2, 10처럼 붙어 있으면 이름순 정렬이 의도와 다를 수 있으니 합치기 전에 순서를 눈으로 확인하세요.",
          },
          {
            title: "나눠 스캔한 서류를 한 번에 제출",
            input: "한 장씩 따로 스캔된 PDF 여러 개 (PDF 합치기 탭)",
            result: "한 번에 제출할 수 있는 PDF 한 개",
            note: "온라인 제출 서식이 파일 1개만 받을 때 씁니다. 파일이 어디에도 올라가지 않으므로 신분증이나 계약서도 그대로 다룰 수 있습니다.",
          },
          {
            title: "긴 계약서에서 서명 페이지만 따로 저장",
            input: "12페이지 PDF에 범위 10-12 입력 (PDF 나누기 탭)",
            result: "10~12페이지만 담은 PDF",
            note: "전체를 다시 스캔하거나 인쇄하지 않고 필요한 구간만 추려, 서명본만 보관하거나 보낼 때 씁니다.",
          },
          {
            title: "옆으로 스캔된 페이지 방향 바로잡기",
            input: "5페이지 중 2, 4페이지가 옆으로 누워 스캔됨 (PDF 회전 탭)",
            result: "2, 4페이지만 오른쪽 90도 회전, 나머지는 그대로",
            note: "고른 페이지에만 회전이 적용되므로 나머지 페이지는 손대지 않아도 됩니다.",
          },
          {
            title: "필요 없는 표지와 빈 페이지 빼기",
            input: "10페이지 중 표지 1페이지·빈 페이지 1페이지 선택 (페이지 삭제 탭)",
            result: "8페이지짜리 새 PDF",
            note: "스캔 중에 섞여 들어간 빈 페이지나 사내용 표지처럼 배포본에 필요 없는 페이지를 정리할 때 씁니다.",
          },
        ],
        sources: [
          {
            label: "ISO · ISO 32000-2:2020 PDF 2.0",
            url: "https://www.iso.org/standard/75839.html",
          },
          {
            label: "PDF Association · ISO 32000-2 12절 (전자서명 · 양식 필드)",
            url: "https://pdf-issues.pdfa.org/32000-2-2020/clause12.html",
          },
        ],
        limitations: [
          "PDF는 파일 1개당 100MB·300페이지까지 다룹니다. 합치기는 최대 30개, 모두 합쳐 200MB까지입니다. 기기 메모리 안에서 처리하므로 사양이 낮은 기기에서는 이 한도보다 작은 파일도 실패할 수 있습니다.",
          "열기 암호가 걸린 PDF는 네 작업 모두 처리할 수 없습니다. 암호를 먼저 푼 뒤 추가하세요.",
          "합치면 북마크(목차)·양식 필드·전자서명이 남지 않을 수 있습니다. 전자서명은 문서가 바뀌면 무효가 되는 것이 정상입니다.",
          "회전은 90도 단위(왼쪽·오른쪽 90도, 180도)만 지원하며, 스캔이 살짝 기울어진 것을 바로 세우는 미세 각도 보정은 하지 않습니다.",
          "페이지 삭제는 최소 1페이지가 남아야 실행됩니다. 네 작업 모두 페이지 안의 글자나 그림을 고치지는 않습니다.",
        ],
      },
      en: {
        card: "Merge PDFs into one file or split one by page. Rotate and delete pages too. Your files are never uploaded.",
        description:
          "Merge PDFs into one file in your order, or split one PDF by page or range. Rotate sideways pages and delete pages too. Your files never leave your device.",
        howItWorks: [
          "Pick a task tab and add your PDF: several for Merge, one for the others",
          "Choose the files to merge, how to split, or the pages to rotate or delete",
          "Set the order, ranges or direction, and check the pages that remain",
          "Run it and download the new PDF (two or more split results come as a ZIP)",
        ],
        aeo: {
          what: "Merge and Split PDF is a tool that combines several PDFs into one file in your chosen order or splits one PDF by page or range. Other tabs on the same page rotate pages in 90-degree steps or delete pages and save a new PDF.",
          who: "It is for anyone who has to submit a contract and its attachments as one file, or send only some pages of a scanned document.",
          how: "Pick Merge, Split, Rotate or Delete Pages from the tabs and add your PDF. Set the order, ranges, or the pages to rotate or remove, then download the new PDF. Two or more split results download as one ZIP.",
          why: "There is nothing to install or sign up for, and your files open on this device only and are never uploaded, so contracts and ID scans stay with you.",
        },
        guide: [
          {
            heading: "Your files open and are rebuilt on this device",
            body: [
              "All four tasks read the PDF you choose inside your browser on this device, reassemble the pages and hand you a new PDF to download. Files are never uploaded or stored anywhere, so contracts, ID scans and internal reports can be handled without giving them to anyone.",
              "Each tab keeps its own file. To chain tasks, such as rotating pages and then deleting some, download the result from one tab and choose it again in the next.",
            ],
          },
          {
            heading: "Merge PDF: several files in your order",
            body: [
              "Add several PDFs and set the order by dragging them or using the up and down buttons. They are joined top to bottom exactly as the list shows. You can add up to 30 files, each up to 100MB and 300 pages, and 200MB in total.",
              "Password-protected PDFs cannot be merged, so remove the open password first. Bookmarks, form fields and digital signatures may not survive the merge. Pages are only joined; they are not resized or compressed.",
            ],
          },
          {
            heading: "Split PDF: every page or by range",
            body: [
              "Add one PDF and split it into single pages, or type ranges such as 1-3, 4-7 to split it by section. A PDF can have up to 300 pages and a split can produce up to 300 files; two or more results download together as a ZIP.",
              "Use it to keep just the signature pages of a contract, or to break a long report into chapters. Ranges use commas and hyphens; pages start at 1 and cannot exceed the total page count.",
            ],
          },
          {
            heading: "Rotate PDF: fix orientation in 90-degree steps",
            body: [
              "Rotate the whole PDF, or only the pages you pick from the thumbnails, left 90, right 90 or 180 degrees. Pages are not redrawn as images; only their rotation value changes, so text and images look exactly as they did.",
              "Use it for pages that were scanned sideways or upside down. It turns pages in 90-degree steps only and does not straighten a slightly tilted scan.",
            ],
          },
          {
            heading: "Delete Pages: remove only what you don't need",
            body: [
              "Pick the pages to remove from the thumbnails (one by one, select all, invert, or by range). The remaining page count updates as you go, and a new PDF is built from the pages left. At least one page has to remain.",
              "Use it to clear out blank pages, cover sheets or duplicate scans before sharing a final version. Before you run it, Undo and Reset all let you adjust the selection, and the original file is never changed.",
            ],
          },
          {
            heading: "Before and after, measured on sample files",
            body: [
              "These results come from running sample PDFs through the same code this tool uses. Merging a 10-page PDF with one photo (616,621 bytes), a 3-page text PDF (1,248 bytes) and a 2-page PDF with one form field (1,960 bytes) gives 15 pages and 618,091 bytes. That is about the sum of the three, so merging does not reduce size.",
              "After the merge, the form field count went from 1 to 0 and the document title was empty. Fill in a form completely and print it to PDF before merging it.",
              "How much a deleted page saves depends on what was on it. Removing the photo page from that 10-page PDF leaves 2,370 bytes, while removing a text-only page leaves 616,420 bytes, almost unchanged. If size is the problem, look at image-heavy pages first.",
              "In the PDF standard (ISO 32000-2), a digital signature is computed over a set byte range of the file. Merging, rotating and deleting write a new file, so keep the original of any signed document.",
            ],
          },
        ],
        examples: [
          {
            title: "Combining a quote, a contract and appendices",
            input: "Add three PDFs, then drag to set the order (Merge PDF tab)",
            result: "One PDF joined in the order you set",
            note: "Files merge in the order the list shows, not the order you picked them. Names like 1, 2 and 10 can sort in ways you don't expect, so check the order before merging.",
          },
          {
            title: "Submitting separately scanned pages as one file",
            input: "Several PDFs scanned one page at a time (Merge PDF tab)",
            result: "One PDF ready to submit",
            note: "Use this when an online form accepts only one attachment. Your files are never uploaded, so ID documents and contracts can be handled as they are.",
          },
          {
            title: "Saving just the signature pages of a long contract",
            input: "A 12-page PDF with range 10-12 (Split PDF tab)",
            result: "A PDF containing only pages 10-12",
            note: "Pull out just the section you need to file or send, without rescanning or reprinting the whole document.",
          },
          {
            title: "Fixing pages that were scanned sideways",
            input: "Pages 2 and 4 of a 5-page PDF came out sideways (Rotate PDF tab)",
            result: "Pages 2 and 4 turned 90° right; the rest untouched",
            note: "Rotation applies only to the pages you pick, so the other pages stay as they are.",
          },
          {
            title: "Removing a cover sheet and a blank page",
            input: "A cover sheet and one blank page selected out of 10 (Delete Pages tab)",
            result: "A new 8-page PDF",
            note: "Use it for blank pages that slipped in during scanning, or internal cover sheets that shouldn't go out with the final version.",
          },
        ],
        sources: [
          {
            label: "ISO · ISO 32000-2:2020 PDF 2.0",
            url: "https://www.iso.org/standard/75839.html",
          },
          {
            label: "PDF Association · ISO 32000-2 clause 12 (digital signatures, form fields)",
            url: "https://pdf-issues.pdfa.org/32000-2-2020/clause12.html",
          },
        ],
        limitations: [
          "Each PDF can be up to 100MB and 300 pages. Merge takes up to 30 files and 200MB in total. Processing happens in your device's memory, so lower-spec devices can fail below those limits.",
          "Password-protected PDFs cannot be processed by any of the four tasks. Remove the password before adding the file.",
          "Bookmarks, form fields and digital signatures may not survive a merge. A digital signature becoming invalid once the document changes is expected.",
          "Rotation works in 90-degree steps only (left, right, 180) and does not straighten a slightly tilted scan.",
          "Delete Pages needs at least one page to remain. None of the four tasks edit the text or images on a page.",
        ],
      },
    },
    faq: {
      ko: [
        {
          question: "고른 PDF가 어딘가에 올라가거나 저장되나요?",
          answer:
            "아니요. 파일은 이 기기의 브라우저 안에서만 열고 새 PDF로 다시 만들며, 어디에도 올라가거나 저장되지 않습니다. 사이트는 방문 통계(Google Analytics)를 쓰지만 파일 이름이나 내용은 담기지 않습니다.",
        },
        {
          question: "탭을 바꾸면 추가했던 파일이 사라지나요?",
          answer:
            "네. 탭마다 파일을 따로 다루므로, 예를 들어 회전 탭에서 고른 파일은 나누기 탭으로 넘어가면 남아 있지 않습니다. 이어서 작업하려면 결과를 내려받은 뒤 다음 탭에서 그 파일을 다시 고르세요.",
        },
        {
          question: "암호가 걸린 PDF도 처리할 수 있나요?",
          answer:
            "아니요. 네 작업 모두 열기 암호가 걸린 PDF는 처리할 수 없습니다. 암호를 푼 뒤 다시 시도해 주세요.",
        },
        {
          question: "회전하면 화질이 떨어지나요?",
          answer:
            "아니요. 페이지를 이미지로 다시 그리지 않고 회전 값만 바꾸기 때문에 원본 품질이 그대로입니다.",
        },
        {
          question: "나눈 결과는 어떻게 받나요?",
          answer:
            "결과가 1개면 PDF로 바로 내려받고, 2개 이상이면 ZIP 파일 하나로 묶어 내려받습니다.",
        },
        {
          question: "페이지 삭제에서 모든 페이지를 뺄 수 있나요?",
          answer:
            "아니요. 최소 1페이지는 남아야 합니다. 남는 페이지가 없으면 실행되지 않습니다.",
        },
      ],
      en: [
        {
          question: "Are the PDFs I choose uploaded or saved anywhere?",
          answer:
            "No. Files are opened and rebuilt inside your browser on this device and are never uploaded or stored. The site uses visit statistics (Google Analytics), but file names and contents are not included.",
        },
        {
          question: "Does switching tabs clear the file I added?",
          answer:
            "Yes. Each tab keeps its own file, so a file chosen on the Rotate tab, for example, is not carried over to the Split tab. To chain tasks, download the result and choose that file again in the next tab.",
        },
        {
          question: "Can any of these handle password-protected PDFs?",
          answer:
            "No. None of the four tasks can process a PDF with an open password. Remove the password and try again.",
        },
        {
          question: "Does rotating reduce quality?",
          answer:
            "No. Pages are not redrawn as images; only the rotation value changes, so the original quality is kept.",
        },
        {
          question: "How do I get the split files?",
          answer:
            "A single result downloads as a PDF. Two or more are bundled into one ZIP file.",
        },
        {
          question: "Can I delete every page?",
          answer:
            "No. At least one page has to remain. If no page would be left, the action does not run.",
        },
      ],
    },
    og: {
      ko: { title: "PDF 합치기·나누기", subtitle: "합치기·나누기·회전·페이지 삭제, 파일은 올리지 않고" },
      en: { title: "Merge and Split PDF", subtitle: "Merge, split, rotate and delete pages without uploading files" },
    },
  },
  // 사진 용량 줄이기 (형식·품질만 조절, 픽셀 크기는 유지) ──
  {
    slug: "image-optimizer",
    layout: "canvas",
    category: "docs-images",
    actions: ["edit", "convert"],
    searchTerms: {
      ko: ["사진 용량 줄이기", "이미지 용량 줄이기", "이미지 압축", "사진 압축", "JPG 용량 줄이기", "증명사진 용량 줄이기", "PNG를 WebP로"],
      en: ["compress image", "reduce image file size", "reduce photo file size", "image compressor", "compress jpg", "convert png to webp"],
    },
    ready: true,
    indexable: true,
    name: { ko: "사진 용량 줄이기", en: "Compress Image" },
    relatedTools: ["image-resizer-cropper", "pdf-tools", "open-graph-preview"],
    seo: {
      ko: {
        title: "사진 용량 줄이기 | 픽셀 크기 그대로, 업로드 없이",
        description:
          "PNG·JPG·WebP 사진의 픽셀 크기는 그대로 두고 형식과 품질만 바꿔 용량을 줄입니다. 여러 장을 한 번에 줄이고 ZIP으로 받습니다.",
        keywords: ["사진 용량 줄이기", "이미지 용량 줄이기", "이미지 압축", "사진 압축", "JPG 용량 줄이기", "PNG 용량 줄이기", "증명사진 용량 줄이기", "WebP 변환", "PNG WebP 변환", "JPG WebP 변환", "PNG JPG 변환", "이미지 최적화"],
      },
      en: {
        title: "Compress Image Without Uploading | Same Dimensions, Batch ZIP",
        description:
          "Compress PNG, JPG and WebP images by changing format and quality, never the pixel dimensions. Batch up to 30 files. They never leave your device.",
        keywords: ["compress image", "image compressor", "reduce image file size", "compress image without uploading", "bulk image compressor", "compress jpg", "compress png", "PNG to WebP", "JPG to WebP", "PNG to JPG", "image optimizer"],
      },
    },
    content: {
      ko: {
        card: "PNG·JPG·WebP 사진의 픽셀 크기는 그대로 두고 형식과 품질만 바꿔 용량을 줄입니다.",
        description:
          "PNG·JPG·WebP 사진의 픽셀 크기는 그대로 두고 형식과 품질만 바꿔 용량을 줄입니다. 여러 장을 한 번에 줄이고 ZIP으로 받습니다.",
        howItWorks: [
          "사진 추가: PNG·JPG·WebP 파일을 끌어다 놓거나 고르기",
          "저장 형식: WebP·JPG·PNG 중 하나 고르기",
          "품질: 기본값 80에서 시작해 조절하기 (WebP·JPG)",
          "용량 비교와 다운로드: 용량 줄이기를 누른 뒤 한 장씩 또는 ZIP으로 받기",
        ],
        aeo: {
          what: "사진 용량 줄이기는 PNG·JPG·WebP 사진의 가로·세로 픽셀은 그대로 두고 저장 형식과 품질만 바꿔 파일 용량을 줄이는 도구입니다. 처리는 이 기기 안에서 이루어지고, 픽셀 크기를 줄이거나 사진을 자르지는 않습니다.",
          who: "지원서·쇼핑몰·게시판처럼 올릴 수 있는 용량이 정해진 곳에 사진을 내야 하거나, 웹페이지에 넣을 이미지를 가볍게 만들어야 하는 사람에게 맞습니다.",
          how: "PNG, JPG, WebP 사진을 추가하고 저장 형식과 품질을 고르면 이 기기 안에서 사진을 다시 저장해 원본과 결과 용량을 나란히 보여줍니다.",
          why: "사진을 외부 서버에 올리거나 프로그램을 설치하지 않고, 픽셀 크기를 유지한 채 파일 용량만 줄일 수 있습니다.",
        },
        guide: [
          {
            heading: "얼마나 줄일지는 화질을 보고 정합니다",
            body: [
              "용량을 줄일 때는 쓰는 곳에서 화질이 충분한 범위 안에서 가장 작은 파일을 고릅니다. 같은 사진이라도 블로그 본문, 썸네일, 제출용 증빙에 필요한 선명도가 다르기 때문입니다.",
              "이 도구는 사진의 가로·세로 픽셀 크기를 바꾸지 않습니다. 저장 형식과 압축 품질만 바꿔 더 작은 파일을 만듭니다. 픽셀 크기를 줄이거나 특정 비율로 잘라야 한다면 사진 크기 조절·자르기를 쓰세요.",
            ],
          },
          {
            heading: "PNG, JPG, WebP 중 어떤 형식으로 저장해야 하나요?",
            body: [
              "형식마다 맞는 용도가 다릅니다. 가장 작은 파일이 나오는 형식을 일률적으로 고르기보다 사진의 특성과 쓰는 곳을 함께 봐야 합니다.",
              "WebP는 웹사이트에 올릴 이미지라면 먼저 고려할 형식입니다. 사진과 그래픽 모두에 쓸 수 있고 손실·무손실 압축과 투명도를 지원합니다. 기존 PNG나 JPG를 WebP로 바꾸면 비슷한 화질에서 파일이 작아지는 경우가 많습니다. 웹사이트 본문 이미지, 랜딩 페이지 이미지, 썸네일과 카드 이미지, 제품·배경 이미지가 여기에 해당합니다.",
              "JPG는 사진처럼 색과 명암 변화가 많은 이미지에 맞습니다. 품질을 조절해 용량을 크게 줄일 수 있지만 투명 배경을 지원하지 않습니다. 인물·풍경 사진, 증명사진처럼 투명 배경이 필요 없는 이미지에 씁니다. 제출처가 JPG만 받는다면 JPG 그대로 품질만 낮춰도 JPG 용량이 줄어듭니다. PNG나 WebP의 투명 영역을 JPG로 바꾸면 이 도구는 그 영역을 흰색으로 채웁니다.",
              "PNG는 로고, 아이콘, 화면 캡처처럼 선명한 경계나 투명 배경이 중요한 이미지에 맞습니다. 무손실 형식이라 원래 정보를 유지하지만 사진처럼 복잡한 이미지에서는 파일이 커질 수 있습니다. 파일 크기보다 정확한 표현이 중요하다면 PNG를 유지하는 편이 낫습니다.",
            ],
          },
          {
            heading: "품질은 몇으로 설정해야 하나요?",
            body: [
              "WebP와 JPG의 품질 값을 낮추면 보통 파일이 작아지지만 압축 흔적이나 디테일 손실이 눈에 띌 수 있습니다. 너무 높이면 눈으로는 차이가 거의 없는데 파일만 커집니다. 이 도구의 기본 품질 값은 80입니다.",
              "출발점은 이렇게 잡습니다. 90~100은 화질을 우선해야 할 때, 75~89는 일반적인 웹 이미지, 60~74는 썸네일처럼 용량 절감이 더 중요할 때, 60 미만은 화질 저하를 직접 확인한 뒤에 쓰는 구간입니다.",
              "같은 품질 값이라도 사진 내용과 인코딩 방식에 따라 결과가 달라집니다. 결과 용량과 실제 사진을 함께 확인하세요.",
            ],
          },
          {
            heading: "사진 용량은 얼마나 줄여야 하나요?",
            body: [
              "지원서나 게시판이 올릴 수 있는 용량을 정해 두었다면 그 숫자가 목표입니다. 이 도구는 목표 용량을 입력받지 않으므로 품질을 낮춰 가며 결과 용량이 제한 아래로 내려가는지 확인하세요. 품질을 많이 낮춰도 넘는다면 픽셀 크기부터 줄여야 합니다.",
              "정해진 제한이 없다면 다음 순서로 판단합니다. 필요한 픽셀 크기가 이미 정해져 있는지 확인하고, 쓰는 곳에 맞는 형식을 고릅니다. WebP나 JPG라면 품질을 조절한 뒤 원본과 결과를 눈으로 비교하고, 차이가 거슬리지 않으면 더 작은 파일을 씁니다.",
            ],
          },
          {
            heading: "사진 용량이 웹사이트에 왜 중요한가요?",
            body: [
              "웹페이지를 열 때 브라우저는 HTML과 CSS, JavaScript뿐 아니라 페이지에 표시되는 이미지도 함께 내려받습니다. 이미지 파일이 크거나 이미지가 많은 페이지에서는 사용자가 받아야 하는 데이터의 양이 늘어납니다. 특히 모바일 네트워크나 느린 연결 환경에서는 이미지가 표시되기까지 더 오래 걸립니다.",
              "사진 용량을 줄이면 페이지가 보내는 데이터, 이미지 다운로드 시간, 모바일 데이터 사용량이 함께 줄어듭니다. 이미지가 많은 페이지일수록 차이가 큽니다.",
              "다만 파일 용량만 줄인다고 모든 성능 문제가 풀리지는 않습니다. 이미지를 표시하는 방식, 로딩 전략, 캐시, CDN도 실제 속도에 영향을 줍니다.",
            ],
          },
          {
            heading: "사진 크기와 사진 용량은 무엇이 다른가요?",
            body: [
              "이미지 작업에서 '크기'는 서로 다른 두 의미로 쓰입니다. 픽셀 크기(dimensions)는 1920 × 1080 px처럼 이미지를 이루는 가로·세로 픽셀 수이고, 파일 용량(file size)은 842 KB처럼 파일이 저장 공간이나 네트워크에서 차지하는 데이터의 양입니다.",
              "이 도구가 바꾸는 것은 파일 용량입니다. 1920 × 1080 PNG 1.84 MB를 WebP 품질 80으로 저장하면 1920 × 1080 WebP 214 KB가 나오는 식으로, 픽셀 크기는 그대로 두고 용량만 줄입니다. 가로·세로 픽셀을 바꾸거나 특정 비율로 잘라야 한다면 사진 크기 조절·자르기를 쓰세요.",
            ],
          },
        ],
        examples: [
          {
            title: "큰 PNG 스크린샷을 웹용 WebP로",
            input: "1920 × 1080 PNG 1.84 MB · 저장 형식 WebP · 품질 80",
            result: "1920 × 1080 WebP 214 KB · 절감 1.63 MB (88.6%)",
            note: "사진이나 그라데이션이 많은 PNG는 WebP로 바꿀 때 가장 많이 줄어듭니다. 픽셀 크기는 그대로입니다.",
          },
          {
            title: "투명 배경 로고를 JPG로 저장",
            input: "투명 배경 PNG · 저장 형식 JPG · 품질 85",
            result: "투명 영역이 흰색으로 채워진 JPG",
            note: "흰색이 아닌 배경 위에 얹을 로고라면 JPG 대신 WebP나 PNG를 골라야 흰 테두리가 드러나지 않습니다.",
          },
          {
            title: "이미 압축된 작은 JPG를 다시 저장",
            input: "82 KB JPG · 저장 형식 JPG · 품질 95",
            result: "104 KB JPG · 원본보다 22 KB 큼",
            note: "이미 압축된 사진을 높은 품질로 다시 저장하면 커질 수 있습니다. 결과가 커지면 원본을 그대로 쓰거나 품질을 낮춰 다시 시도하세요.",
          },
          {
            title: "블로그 사진 12장을 한 번에",
            input: "PNG·JPG 섞인 12장 · 저장 형식 WebP · 품질 75",
            result: "12개 결과를 kitfolio-optimized-images.zip 한 파일로 다운로드",
            note: "모든 파일에 같은 설정이 적용됩니다. 특정 사진만 다른 품질이 필요하면 그 파일만 따로 처리하세요.",
          },
        ],
        limitations: [
          "가로·세로 픽셀 크기와 비율은 바꾸지 않습니다. 픽셀 크기를 줄이거나 특정 비율로 자르려면 사진 크기 조절·자르기를 쓰세요.",
          "200 KB 이하처럼 목표 용량을 입력해 맞추는 기능은 없습니다. 품질을 바꿔 가며 결과 용량을 직접 확인해야 합니다.",
          "용량이 항상 줄지는 않습니다. 이미 잘 압축된 사진이나 내용과 맞지 않는 형식을 고르면 결과가 원본보다 커질 수 있고, 이때는 절감률 대신 '원본보다 N 큼'으로 표시합니다.",
          "PNG 출력은 브라우저의 무손실 인코더를 그대로 씁니다. 전용 PNG 최적화 프로그램만큼 줄어들지 않으며, 원본보다 커지는 경우도 있습니다.",
          "다시 저장하는 과정에서 EXIF, 촬영 정보, 색 프로파일 같은 메타데이터는 결과 파일에 남지 않습니다. EXIF 회전 정보는 픽셀에 미리 적용해 보이는 방향을 유지합니다.",
          "처리는 기기 메모리 안에서 이루어집니다. 파일당 50MB, 한 번에 30장·합계 300MB, 한 변 16383px, 한 장 100메가픽셀까지를 상한으로 두지만, 기기 사양에 따라 그 이하에서도 실패할 수 있습니다. 한 변 상한은 WebP가 표현할 수 있는 최대 크기이며, 이보다 큰 이미지는 결과가 조용히 잘리지 않도록 아예 받지 않습니다.",
          "GIF, SVG, AVIF, HEIC 등 PNG·JPG·WebP가 아닌 형식은 입력·출력 모두 지원하지 않습니다.",
        ],
      },
      en: {
        card: "Shrink PNG, JPG and WebP files by changing format and quality. Pixel dimensions stay the same.",
        description:
          "Compress PNG, JPG and WebP images by changing format and quality, never the pixel dimensions. Batch up to 30 files. They never leave your device.",
        howItWorks: [
          "Add images: drop or choose PNG, JPG or WebP files",
          "Output format: pick WebP, JPG or PNG",
          "Quality: start at the default of 80 and adjust (WebP and JPG)",
          "Compare and download: select Compress images, then download one file or a ZIP",
        ],
        aeo: {
          what: "Compress Image is a tool that reduces the file size of PNG, JPG and WebP images by changing their format and quality while keeping the pixel dimensions. Processing happens on your device, and it never shrinks the dimensions or crops the image.",
          who: "It suits anyone who has to fit a photo under an upload limit on a form, shop or forum, or make images lighter for a web page.",
          how: "Add PNG, JPG or WebP images and choose an output format and quality. The tool saves the images again on your device and shows the original and new file sizes side by side.",
          why: "You can cut file size while keeping the pixel dimensions, without sending images to an external server or installing image-editing software.",
        },
        guide: [
          {
            heading: "Choose the smallest file that still looks right",
            body: [
              "When you compress an image, aim for the smallest file whose quality is still good enough where it will be used. A blog photo, a thumbnail and a document you submit each need a different level of detail.",
              "This tool does not change an image's width or height in pixels. It saves a new file with a different format and, for WebP and JPG, a different compression quality. To shrink the pixel dimensions or crop to a ratio, use Resize and Crop Image.",
            ],
          },
          {
            heading: "Which format should I choose: PNG, JPG, or WebP?",
            body: [
              "Each image format is suited to different content. Instead of choosing one format solely because it produces the smallest file, consider the image itself and where it will be used.",
              "WebP is a strong first option for images used on websites. It supports both lossy and lossless compression as well as transparency, so it works for photographs and graphics alike. Converting a PNG or JPG to WebP often reduces file size at similar visual quality. It suits website content images, landing-page images, thumbnails and cards, and product or background images.",
              "JPG suits photographs and images with many color and tonal variations. Its adjustable compression can cut file size substantially, but it does not support transparency. Use it for photos, portraits and anything that does not need a transparent background. If a form only accepts JPG, keep JPG and lower the quality. When a transparent PNG or WebP is converted to JPG, this tool fills the transparent areas with white.",
              "PNG is useful when crisp edges, exact pixel reproduction, or transparency matters, as with logos, icons, and interface captures. Its lossless compression preserves image data but can produce large files for complex photographic content. Keep PNG when faithful reproduction matters more than the smallest file.",
            ],
          },
          {
            heading: "What image quality should I use?",
            body: [
              "Lowering the WebP or JPG quality value usually makes the file smaller, but compression artifacts or lost detail may become visible. Very high values can grow the file without a difference most viewers notice. The default quality here is 80.",
              "As starting points: 90-100 when preserving image quality is the priority, 75-89 for general web images, 60-74 for thumbnails or cases where a smaller file matters more, and below 60 only after checking the visible quality loss yourself.",
              "The same value gives different results depending on the image and the encoder, so check both the new file size and the image itself.",
            ],
          },
          {
            heading: "How much should I compress an image?",
            body: [
              "If a form or website sets an upload limit, that number is your target. This tool does not take a target size, so lower the quality step by step until the result falls under the limit. If it is still too large at a low quality, reduce the pixel dimensions first.",
              "Without a fixed limit, confirm that the pixel dimensions are already right, choose a format suited to the image, adjust quality for WebP or JPG, compare the original and the result by eye, and keep the smaller file when the loss is acceptable.",
            ],
          },
          {
            heading: "Why does image file size matter for websites?",
            body: [
              "When a web page loads, the browser downloads its images along with HTML, CSS, and JavaScript. Large files and image-heavy pages increase the amount of data a visitor must receive. This can make images take longer to appear, especially on mobile or slower connections.",
              "Smaller images cut the data a page transfers, image download time and mobile data use, and the gain grows with the number of images on the page.",
              "File size is only one part of performance. Delivery method, loading strategy, caching, and CDN configuration also affect real-world speed.",
            ],
          },
          {
            heading: "What is the difference between image dimensions and file size?",
            body: [
              "The word 'size' can refer to two different properties of an image. Image dimensions are the number of horizontal and vertical pixels, such as 1920 × 1080 px. File size is the amount of storage or network data used by the file, such as 842 KB.",
              "This tool changes file size, not dimensions: a 1920 × 1080 PNG at 1.84 MB saved as WebP at quality 80 comes back as a 1920 × 1080 WebP at 214 KB. Use a separate image resizing or cropping tool when you need to change pixel dimensions or crop to a specific aspect ratio.",
            ],
          },
        ],
        examples: [
          {
            title: "A large PNG screenshot converted to WebP for the web",
            input: "1920 × 1080 PNG at 1.84 MB, output WebP, quality 80",
            result: "1920 × 1080 WebP at 214 KB, saving 1.63 MB (88.6%)",
            note: "PNGs full of photographic detail or gradients shrink the most as WebP. The pixel dimensions stay identical.",
          },
          {
            title: "Saving a transparent logo as JPG",
            input: "Transparent PNG, output JPG, quality 85",
            result: "A JPG whose transparent areas are filled with white",
            note: "If the logo sits on anything other than a white background, choose WebP or PNG so the fill does not show as a visible box.",
          },
          {
            title: "Re-saving an already compressed JPG",
            input: "82 KB JPG, output JPG, quality 95",
            result: "104 KB JPG, 22 KB larger than the original",
            note: "Saving an already compressed image again at a high quality can grow it. When the result is larger, keep the original or try a lower quality.",
          },
          {
            title: "Twelve blog images in one pass",
            input: "12 mixed PNG and JPG files, output WebP, quality 75",
            result: "All 12 results downloaded together as kitfolio-optimized-images.zip",
            note: "One setting applies to every file. Process an image separately when it needs a different quality.",
          },
        ],
        limitations: [
          "Width, height, and aspect ratio are never changed. Reducing the pixel dimensions or cropping to a ratio requires Resize and Crop Image.",
          "There is no way to enter a target size such as 200 KB. Change the quality and check the resulting size yourself.",
          "Compressing does not always produce a smaller file. An already well-compressed image, or a format that does not match the content, can come out larger, in which case the tool reports how much larger instead of a savings percentage.",
          "PNG output uses the browser's own lossless encoder. It will not match a dedicated PNG optimizer and can be larger than the original file.",
          "Saving the image again drops metadata such as EXIF, capture information, and color profiles. EXIF rotation is baked into the pixels first so the image keeps the orientation you see.",
          "Processing happens in device memory. Limits are 50MB per file, 30 files and 300MB in total at a time, 16383px per side, and 100 megapixels per image, but very large images can still fail below those limits on lower-memory devices. The per-side limit is the largest size WebP can represent, and anything above it is rejected rather than silently cropped.",
          "Formats other than PNG, JPG, and WebP, such as GIF, SVG, AVIF, and HEIC, are supported neither as input nor as output.",
        ],
      },
    },
    faq: {
      ko: [
        {
          question: "사진의 가로·세로 크기도 줄어드나요?",
          answer:
            "아니요. 가로·세로 픽셀 크기는 원본 그대로입니다. 저장 형식과 압축 품질을 바꿔 파일 용량만 줄입니다. 픽셀 크기를 줄이려면 사진 크기 조절·자르기를 쓰세요.",
        },
        {
          question: "200 KB 이하처럼 정해진 용량에 맞출 수 있나요?",
          answer:
            "목표 용량을 입력하는 기능은 없습니다. JPG나 WebP로 저장하면서 품질을 낮춰 가며 결과 용량이 제한 아래로 내려가는지 확인하세요. 품질을 많이 낮춰도 넘는다면 픽셀 크기를 먼저 줄여야 합니다.",
        },
        {
          question: "어떤 사진 형식을 지원하나요?",
          answer:
            "PNG, JPG(JPEG), WebP 사진을 추가해 WebP, JPG, PNG 중 하나로 저장할 수 있습니다. JPG 용량만 줄이고 싶다면 저장 형식을 JPG로 두고 품질을 낮추면 됩니다.",
        },
        {
          question: "투명 배경 이미지를 JPG로 바꾸면 어떻게 되나요?",
          answer:
            "JPG는 투명 배경을 지원하지 않습니다. PNG 또는 WebP의 투명 영역은 흰색 배경으로 저장됩니다.",
        },
        {
          question: "용량 줄이기를 하면 항상 파일이 작아지나요?",
          answer:
            "아니요. 사진 내용, 원본 형식, 기존 압축 상태와 고른 품질에 따라 결과가 원본보다 커질 수도 있습니다. 처리 후 원본과 결과 용량을 나란히 비교할 수 있습니다.",
        },
        {
          question: "여러 장을 한 번에 줄일 수 있나요?",
          answer:
            "네. 한 번에 30장까지 추가해 같은 설정으로 줄일 수 있고, 결과는 한 장씩 받거나 ZIP으로 한 번에 받을 수 있습니다.",
        },
        {
          question: "고른 사진이 어딘가에 올라가거나 저장되나요?",
          answer:
            "아니요. 사진은 이 기기 안에서만 열고 다시 저장하며, Kitfolio 서버나 외부 이미지 처리 서비스로 보내지 않습니다. 사이트 방문 통계(Google Analytics)에도 파일 이름과 사진 내용은 담기지 않고, 추가한 장 수, 파일 형식, 품질 설정, 전체 용량이 속한 구간(100KB 미만·1MB 미만 등) 같은 사용 정보만 집계됩니다.",
        },
      ],
      en: [
        {
          question: "Does compressing change the image dimensions?",
          answer:
            "No. The original width and height in pixels are preserved. The tool changes the format or compression quality to reduce file size. Use Resize and Crop Image to change the pixel dimensions.",
        },
        {
          question: "Can I compress an image to a target size like 200 KB?",
          answer:
            "There is no target-size input. Save as JPG or WebP and lower the quality step by step until the result falls under your limit. If it is still too large at a low quality, reduce the pixel dimensions first.",
        },
        {
          question: "Which image formats are supported?",
          answer:
            "You can add PNG, JPG/JPEG, and WebP images and save them as WebP, JPG, or PNG files. To compress a JPG and keep it a JPG, leave the output format on JPG and lower the quality.",
        },
        {
          question: "What happens to transparency when I convert an image to JPG?",
          answer:
            "JPG does not support transparency. Transparent areas in PNG or WebP images are saved with a white background.",
        },
        {
          question: "Does compressing always make a file smaller?",
          answer:
            "No. The result can be larger depending on the image content, original format, existing compression, and selected quality. You can compare the original and resulting file sizes after processing.",
        },
        {
          question: "Can I compress multiple images at once?",
          answer:
            "Yes. You can add up to 30 images, apply the same settings to all of them, and download completed files individually or together in a ZIP file.",
        },
        {
          question: "Are my images uploaded or stored anywhere?",
          answer:
            "No. Images are opened and saved again on your device, and they are not sent to Kitfolio servers or external image-processing services. Site analytics (Google Analytics) never receives file names or image content, only usage details such as the number of images, file formats, the quality setting and a size range for the total (such as under 100 KB or under 1 MB).",
        },
      ],
    },
    og: {
      ko: {
        title: "사진 용량 줄이기",
        subtitle: "픽셀 크기는 그대로 두고 파일 용량만 줄이기",
      },
      en: {
        title: "Compress Image",
        subtitle: "Smaller files, same pixel dimensions",
      },
    },
  },
  {
    slug: "image-resizer-cropper",
    layout: "canvas",
    category: "docs-images",
    actions: ["edit"],
    searchTerms: {
      ko: ["사진 크기 조절", "사진 자르기", "이미지 크기 조절", "사진 자르기 비율", "증명사진 크기 조절", "프로필 사진 자르기", "사진 크기 줄이기", "1:1 비율로 자르기", "이미지 리사이즈"],
      en: ["resize image", "crop image", "resize image pixels", "crop image to aspect ratio", "crop profile photo", "crop to 16:9", "image resizer"],
    },
    ready: true,
    indexable: true,
    name: { ko: "사진 크기 조절·자르기", en: "Resize and Crop Image" },
    relatedTools: ["image-optimizer", "pdf-tools", "open-graph-preview"],
    seo: {
      ko: {
        title: "사진 크기 조절·자르기 | 픽셀·비율 지정, 업로드 없이",
        description:
          "PNG·JPG·WebP 사진을 원하는 픽셀 크기로 조절하거나 1:1·16:9 같은 비율로 자릅니다. 고른 파일은 기기 밖으로 나가지 않습니다.",
        keywords: ["사진 크기 조절", "사진 자르기", "이미지 크기 조절", "이미지 자르기", "사진 자르기 비율", "증명사진 크기 조절", "프로필 사진 자르기", "사진 사이즈 줄이기", "이미지 사이즈 변경", "이미지 픽셀 변경", "이미지 1:1 자르기", "이미지 16:9 자르기", "이미지 리사이즈"],
      },
      en: {
        title: "Resize and Crop Image | Exact Pixels and Ratios, No Upload",
        description:
          "Resize an image to exact pixel dimensions or crop it to 1:1, 4:3, 16:9 and more. Pick the area to keep and the output size. Images never leave your device.",
        keywords: ["resize image", "crop image", "image resizer", "image cropper", "resize image online", "resize image to exact pixels", "change image dimensions", "crop image to aspect ratio", "square image crop", "crop image 1:1", "crop image to 16:9", "resize PNG JPG WebP"],
      },
    },
    content: {
      ko: {
        card: "사진을 원하는 픽셀 크기로 조절하거나 1:1·16:9 같은 비율로 잘라 저장합니다.",
        description:
          "PNG·JPG·WebP 사진을 원하는 픽셀 크기로 조절하거나 1:1·16:9 같은 비율로 자릅니다. 고른 파일은 기기 밖으로 나가지 않습니다.",
        howItWorks: [
          "편집 모드: 사진을 추가하고 크기 조절과 자르기 중 하나 고르기",
          "비율: 자르기는 1:1·16:9 같은 비율을 고르고 남길 영역 옮기기 (크기 조절은 비율 잠금으로 원본 비율 유지)",
          "결과 크기: 제출처가 요구하는 가로·세로 픽셀 입력하기",
          "결과 확인과 다운로드: 사진 자르기(또는 사진 크기 조절)를 누른 뒤 결과 크기와 용량을 보고 받기",
        ],
        aeo: {
          what: "사진 크기 조절·자르기는 PNG·JPG·WebP 사진의 가로·세로 픽셀을 바꾸거나 원하는 비율과 영역으로 잘라 새 파일로 저장하는 도구입니다. 처리는 이 기기 안에서 이루어지며, 픽셀 크기를 그대로 둔 채 용량만 줄이려면 사진 용량 줄이기를 씁니다.",
          who: "프로필·증명사진, 영상 썸네일, 블로그 대표 이미지, 제출 서류처럼 정해진 픽셀 크기나 비율로 사진을 내야 하는 사람에게 맞습니다.",
          how: "PNG, JPG, WebP 사진을 추가하고 크기 조절이나 자르기를 고른 뒤 비율과 결과 픽셀을 정하면, 이 기기 안에서 새 파일을 만들어 내려받게 합니다.",
          why: "사진을 외부 서버에 올리거나 편집 프로그램을 설치하지 않고, 제출처가 요구하는 픽셀 크기와 비율을 정확히 맞출 수 있습니다.",
        },
        guide: [
          {
            heading: "크기 조절과 자르기 중 무엇을 골라야 하나요?",
            body: [
              "두 모드 모두 결과 사진의 픽셀 크기를 바꾸지만 하는 일이 다릅니다. 크기 조절은 사진 전체를 남긴 채 픽셀 수만 바꾸고, 자르기는 정해진 구도와 비율을 만들기 위해 바깥 영역을 덜어 냅니다. 결과에 장면 전체가 남아야 하는지, 일부만 남으면 되는지부터 정하면 모드를 고르기 쉽습니다.",
              "사진 전체가 결과에 남아야 한다면 크기 조절을 고릅니다. 2400 × 1600 px 사진 전체를 1200 × 800 px로 줄이면 구도와 3:2 비율은 그대로이고 픽셀 수만 줄어듭니다.",
              "정해진 틀에 맞추려고 사진 일부를 잘라도 된다면 자르기를 고릅니다. 가로 사진을 정사각형 프로필로 만들 때는 1:1을 고르고 얼굴이 가운데 오도록 영역을 옮깁니다. 같은 원본에서 크기 조절은 2400 × 1600을 1200 × 800으로 줄여 장면 전체를 남기고, 자르기는 1080 × 1080 영역만 남깁니다.",
              "비율이 다른 가로·세로 값을 억지로 넣으면 사진이 늘어나거나 눌립니다. 원본과 다른 비율이 필요하면 비율 잠금을 푸는 대신 자르기로 구도를 먼저 맞추는 편이 자연스럽습니다.",
            ],
          },
          {
            heading: "가로세로 비율을 유지해야 하는 이유",
            body: [
              "가로세로 비율은 가로와 세로 픽셀의 관계입니다. 1200 × 800과 600 × 400은 픽셀 수가 다르지만 둘 다 3:2입니다. 원본 비율을 지켜 크기를 바꾸면 인물과 사물이 원래 모양대로 보입니다.",
              "비율 잠금을 풀고 1200 × 800 사진을 1200 × 630으로 바꾸면 위아래로 눌린 결과가 나옵니다. 1200 × 630이 필요하다면 자르기의 자유 비율로 그 비율(약 1.9:1)에 가까운 영역을 잡은 뒤, 결과 비율 잠금을 끄고 1200과 630을 입력합니다. 영역 비율이 목표에 가까울수록 늘어나거나 눌리는 정도가 작습니다. 선택 영역의 현재 비율은 영역 크기 옆에 표시됩니다.",
            ],
          },
          {
            heading: "어떤 비율로 잘라야 하나요?",
            body: [
              "비율은 사진이 들어갈 틀을 기준으로 고릅니다. 자유는 정해진 규격 없이 가장자리만 덜어 낼 때, 1:1은 정사각형 프로필·아바타·일부 피드 이미지에, 4:3은 일반 콘텐츠 이미지와 발표 자료에 맞습니다.",
              "3:2는 카메라 사진 비율을 지킨 인쇄·웹 이미지에, 16:9는 영상 썸네일·와이드 배너·발표 화면에, 9:16은 세로형 스토리와 숏폼 이미지에 주로 쓰입니다. 3:4나 4:5 같은 세로 비율은 프리셋이 없으니 자유 비율로 영역을 잡습니다.",
              "원형 프로필 사진도 파일은 정사각형입니다. 서비스가 화면에서 둘레를 둥글게 가려 보여 줄 뿐이므로, 1:1로 자르고 중요한 부분을 가운데 두면 됩니다.",
              "플랫폼 규격은 바뀔 수 있으니 제출 전에 그 서비스의 현재 권장 픽셀 크기를 확인합니다. 이 도구의 비율 프리셋은 구도를 잡는 틀이고, 실제 제출 규격은 결과 가로·세로 값으로 맞춥니다.",
            ],
          },
          {
            heading: "픽셀 크기는 어떻게 정해야 하나요?",
            body: [
              "먼저 사진이 실제로 표시되거나 제출될 크기를 확인합니다. 결과를 필요 이상으로 크게 만들면 파일이 무거워지고, 너무 작게 만들면 확대해서 볼 때 흐릿해집니다.",
              "제출처나 디자인이 요구하는 규격을 확인하고, 비율이 같다면 그 픽셀 값을 그대로 입력합니다. 여러 크기로 쓴다면 가장 큰 실제 사용 크기로 먼저 만들고 작은 버전은 따로 만듭니다. 마지막으로 결과 미리보기에서 글자와 가장자리가 선명한지 봅니다.",
              "웹 페이지의 CSS 표시 크기와 이미지 파일의 픽셀 크기는 다릅니다. 화면에서 300px 너비로 보여도 고밀도 화면을 위해 더 큰 이미지가 필요할 수 있으니, 프로젝트에 이미지 규칙이 있다면 그 기준을 따릅니다.",
            ],
          },
          {
            heading: "원본보다 크게 만들어도 되나요?",
            body: [
              "만들 수는 있지만 화질이 좋아지지는 않습니다. 확대는 기존 픽셀 사이의 값을 계산해 픽셀 수를 늘릴 뿐, 원본에 없던 머리카락이나 글자 가장자리 같은 디테일을 되살리지 못합니다.",
              "작은 로고나 화면 캡처를 키우면 경계가 흐려지고, 작은 사진은 뭉개짐이 눈에 띕니다. 가능하면 결과보다 큰 원본을 쓰고, 확대가 불가피하다면 실제 사용 크기로 결과를 확인합니다. 결과가 원본보다 크면 화면에 확대 경고가 나옵니다.",
            ],
          },
          {
            heading: "자를 때 피사체가 어색해지지 않게 하려면",
            body: [
              "비율을 고른 뒤 바로 실행하지 말고, 중요한 피사체와 글자가 경계에 너무 붙어 있지 않은지 봅니다. 프로필 사진은 얼굴을 가운데 두되 머리와 턱이 잘리지 않게 여유를 남기고, 썸네일은 작은 화면에서도 주제가 알아보이는지 확인합니다.",
              "글자가 들어간 이미지는 글자 일부가 잘리지 않는지 특히 살핍니다. 서비스에 따라 이미지 가장자리를 더 가리기도 하므로, 로고와 핵심 문구는 틀 끝에 붙이지 않는 편이 안전합니다.",
            ],
          },
          {
            heading: "PNG, JPG, WebP 중 무엇으로 저장해야 하나요?",
            body: [
              "저장 형식은 사진 내용과 쓰는 곳을 보고 정합니다. PNG는 투명 배경, 로고, 아이콘, 글자가 들어간 그래픽처럼 선명한 경계가 중요할 때, JPG는 투명 배경이 필요 없는 사진처럼 색 변화가 많은 이미지에 맞습니다.",
              "WebP는 웹사이트에 사진과 그래픽을 가볍게 올리고 싶을 때 고르고, 원본 형식은 제출처가 원본과 같은 형식을 요구하거나 형식을 바꿀 필요가 없을 때 씁니다.",
              "이 도구는 픽셀 크기와 남길 영역을 바꿉니다. 결과를 만든 뒤 픽셀 크기는 그대로 두고 파일 용량만 더 줄여야 한다면 사진 용량 줄이기를 씁니다.",
            ],
          },
        ],
        examples: [
          {
            title: "가로 사진을 정사각형 프로필로",
            input: "4032 × 3024 JPG · 자르기 · 비율 1:1 · 결과 1080 × 1080",
            result: "profile-cropped-1080x1080.jpg",
            note: "1:1을 고르면 현재 선택 영역의 중심을 지킨 3024 × 3024 정사각형이 잡힙니다. 얼굴이 가운데 오도록 영역을 옮긴 뒤 결과 가로에 1080을 넣으면 세로도 1080이 됩니다.",
          },
          {
            title: "블로그 대표 이미지를 정해진 너비로",
            input: "2400 × 1600 PNG · 크기 조절 · 비율 잠금 · 가로 1200",
            result: "1200 × 800 · 배율 50% · hero-1200x800.png",
            note: "비율 잠금이 켜져 있으면 가로만 입력해도 세로가 원본 비율로 계산됩니다. 배율 50% 빠른 선택으로도 같은 결과가 나옵니다.",
          },
          {
            title: "투명 배경 로고를 JPG로 저장",
            input: "투명 배경 PNG · 크기 조절 · 저장 형식 JPG · 품질 90",
            result: "투명 영역이 흰색으로 채워진 JPG",
            note: "흰색이 아닌 배경 위에 얹을 로고라면 JPG 대신 PNG나 WebP로 저장해야 흰 상자가 드러나지 않습니다.",
          },
          {
            title: "세로형 숏폼 썸네일 만들기",
            input: "1920 × 1080 PNG · 자르기 · 비율 9:16 · 결과 비율 잠금 끔 · 결과 1080 × 1920",
            result: "1080 × 1920 · thumb-cropped-1080x1920.png",
            note: "가로 원본에서 9:16을 고르면 선택 영역은 608 × 1080입니다. 결과 비율 잠금을 켠 채 가로 1080을 넣으면 세로가 1918이 되므로, 정확히 1920을 맞추려면 잠금을 끄고 두 값을 넣습니다. 결과가 원본보다 커서 확대 경고가 함께 나옵니다.",
          },
        ],
        limitations: [
          "한 번에 사진 한 장만 편집합니다. 여러 장을 같은 설정으로 한꺼번에 조절하는 일괄 처리는 지원하지 않습니다.",
          "회전·반전, 배경색 선택, 여백 추가, 밝기·대비 같은 보정은 다루지 않습니다. 이 도구가 바꾸는 것은 픽셀 크기와 남길 영역입니다.",
          "목표 용량(200 KB 등)을 입력하는 기능은 없습니다. 결과 화면의 파일 용량을 보고, 더 줄여야 하면 사진 용량 줄이기를 씁니다.",
          "원형 모양 그대로 파일을 저장하지는 않습니다. 원형 프로필은 1:1로 자른 정사각형 파일로 준비합니다.",
          "비율 프리셋은 자유·1:1·4:3·3:2·16:9·9:16입니다. 3:4·4:5 같은 세로 비율은 자유 비율로 잡습니다.",
          "원본보다 크게 만들 수는 있지만 없던 디테일이 생기지는 않습니다. 많이 키울수록 경계가 흐려집니다.",
          "결과는 새로 저장한 파일입니다. EXIF, 촬영 정보, 색 프로파일 같은 메타데이터는 남지 않으며, EXIF 회전 정보는 픽셀에 미리 적용해 보이는 방향을 유지합니다.",
          "처리는 기기 메모리 안에서 이뤄집니다. 파일 50MB, 한 변 16383px, 전체 100메가픽셀을 입력·출력 상한으로 두지만, 기기 사양에 따라 그 이하에서도 실패할 수 있습니다.",
          "GIF, SVG, AVIF, HEIC 등 PNG·JPG·WebP가 아닌 형식은 입력·출력 모두 지원하지 않습니다.",
        ],
      },
      en: {
        card: "Resize an image to exact pixel dimensions, or crop it to a ratio such as 1:1 or 16:9.",
        description:
          "Resize an image to exact pixel dimensions or crop it to 1:1, 4:3, 16:9 and more. Pick the area to keep and the output size. Images never leave your device.",
        howItWorks: [
          "Editing mode: add an image, then choose Resize or Crop",
          "Ratio: in Crop, pick a ratio such as 1:1 or 16:9 and move the area (in Resize, the ratio lock keeps the original proportions)",
          "Output size: enter the pixel width and height the destination requires",
          "Check and download: select Crop image (or Resize image), check the output size and file size, then download",
        ],
        aeo: {
          what: "Resize and Crop Image is a tool that changes an image's pixel dimensions or crops it to a chosen ratio and area, then saves it as a new file. Processing happens on your device; to shrink the file size without changing dimensions, use Compress Image.",
          who: "It suits anyone who must deliver an image at fixed pixel dimensions or a set ratio, such as a profile or ID photo, a video thumbnail, a blog header, or a form attachment.",
          how: "Add a PNG, JPG, or WebP image, choose Resize or Crop, set the ratio and output pixels, and download the new file created on your device.",
          why: "It matches the exact pixel size and ratio a destination asks for without uploading the image to an external server or installing an editor.",
        },
        guide: [
          {
            heading: "Should I resize or crop an image?",
            body: [
              "Both modes can change the dimensions of the result, but they do different jobs. Resize keeps the whole image and changes its pixel count. Crop removes the outer area to create a particular composition or ratio. Start by deciding whether the whole scene must remain or only part of it.",
              "Use Resize when the complete image must remain visible. Resizing a 2400 × 1600 px photo to 1200 × 800 px keeps the composition and its 3:2 ratio while reducing the pixel dimensions.",
              "Use Crop when part of the image can go to fit a required frame. To make a square profile picture from a landscape photo, pick 1:1 and move the area so the face is centered. From the same source, Resize turns 2400 × 1600 into 1200 × 800 with the full scene intact, while Crop keeps only a 1080 × 1080 region.",
              "Forcing an image into width and height values with a different ratio stretches or squeezes it. When you need a different ratio, crop the composition first instead of unlocking the ratio.",
            ],
          },
          {
            heading: "Why should I preserve the aspect ratio?",
            body: [
              "Aspect ratio is the relationship between width and height. 1200 × 800 and 600 × 400 have different pixel counts but share a 3:2 ratio. Keeping that ratio keeps people and objects in their original proportions.",
              "Changing a 1200 × 800 image to 1200 × 630 with the ratio unlocked squeezes it vertically. If you need 1200 × 630, use Crop with the Free ratio to select an area close to that shape (about 1.9:1), turn off Lock output ratio, and enter 1200 and 630. The closer the selection is to the target ratio, the less the result stretches. The current ratio of the selection appears next to its size.",
            ],
          },
          {
            heading: "Which crop ratio should I choose?",
            body: [
              "Choose a ratio based on the frame the image will fill. Free trims unwanted edges without a fixed format, 1:1 suits square profiles, avatars, and some feed images, and 4:3 suits general content images and slides.",
              "3:2 keeps a camera photo ratio for print and web, 16:9 suits video thumbnails, wide banners, and presentation screens, and 9:16 suits vertical stories and short-form images. Portrait ratios such as 3:4 or 4:5 have no preset, so use Free for them.",
              "A circular profile picture is still a square file. The destination service draws the round mask on screen, so crop to 1:1 and keep the important part centered.",
              "Platform requirements can change, so check the destination's current pixel specifications before submitting. The ratio preset sets the crop shape; use Output width and height to match the exact required dimensions.",
            ],
          },
          {
            heading: "How should I choose image dimensions in pixels?",
            body: [
              "First check the size at which the image will be displayed or submitted. Making the file much larger than necessary makes it heavier, while an image that is too small looks blurry when enlarged.",
              "Check the dimensions the destination or design requires, and if the ratio matches, enter those exact pixel values. If you need several sizes, create the largest one you will actually use first and make smaller versions separately. Finally, check text and sharp edges in the result preview.",
              "CSS display size and image pixel dimensions are different. An image displayed at 300 CSS pixels may need a larger source on a high-density screen, so follow the project's image rules when it has them.",
            ],
          },
          {
            heading: "Can I make an image larger than the original?",
            body: [
              "Yes, but the quality does not improve. Upscaling estimates new pixels between existing ones and cannot recover detail, such as hair or letter edges, that the source never captured.",
              "Small logos and screen captures develop soft edges, and small photos look blurred. Use a source at least as large as the output whenever possible, and check an upscaled result at its real display size. When the output is larger than the original, the tool shows an upscaling warning.",
            ],
          },
          {
            heading: "How can I avoid awkward crops?",
            body: [
              "After choosing a ratio, check whether important subjects or text sit too close to the crop edge before you run it. Leave room around a face so the head and chin are not clipped, and make sure a thumbnail still reads at a small size.",
              "Be especially careful with text inside an image. Some destinations cover or trim the edges, so keep logos and essential text away from the frame boundary.",
            ],
          },
          {
            heading: "Should I save the result as PNG, JPG, or WebP?",
            body: [
              "Choose the output format based on the image and where it goes. PNG suits transparent backgrounds, logos, icons, screen captures, and graphics with sharp text, while JPG suits photos that need no transparency.",
              "WebP is a light choice for both photos and graphics on the web, and Original keeps the incoming format for destinations that require it or when no conversion is needed.",
              "This tool changes pixel dimensions and the area you keep. If the result also needs a smaller file at the same pixel dimensions, run it through Compress Image.",
            ],
          },
        ],
        examples: [
          {
            title: "A landscape photo turned into a square profile picture",
            input: "4032 × 3024 JPG, Crop, 1:1 ratio, output 1080 × 1080",
            result: "profile-cropped-1080x1080.jpg",
            note: "Choosing 1:1 selects a 3024 × 3024 square that keeps the current selection centered. Move the area so the face sits in the middle, then enter 1080 as the output width; the height follows at 1080.",
          },
          {
            title: "A blog hero image resized to a fixed width",
            input: "2400 × 1600 PNG, Resize, ratio locked, width 1200",
            result: "1200 × 800 at 50% scale, hero-1200x800.png",
            note: "With the ratio locked, entering only the width calculates the height from the original proportions. The 50% quick preset produces the same result.",
          },
          {
            title: "Saving a transparent logo as JPG",
            input: "Transparent PNG, Resize, output JPG, quality 90",
            result: "A JPG whose transparent areas are filled with white",
            note: "If the logo sits on anything other than a white background, save it as PNG or WebP so the fill does not show as a white box.",
          },
          {
            title: "Building a vertical short-form thumbnail",
            input: "1920 × 1080 PNG, Crop, 9:16 ratio, output ratio unlocked, output 1080 × 1920",
            result: "1080 × 1920, thumb-cropped-1080x1920.png",
            note: "A 9:16 crop of this landscape source is 608 × 1080. With Lock output ratio on, a width of 1080 gives a height of 1918, so turn the lock off and enter both values to get exactly 1920. The output is larger than the original, so the upscaling warning appears too.",
          },
        ],
        limitations: [
          "One image is edited at a time. Batch resizing several files with the same settings is not supported.",
          "Rotation, flipping, background color, added padding, and adjustments such as brightness or contrast are out of scope. This tool changes pixel dimensions and the area you keep.",
          "There is no target file size input (such as 200 KB). Check the file size shown with the result, and use Compress Image if it needs to be smaller.",
          "A circular mask is never saved as the shape of the file. Prepare round profile pictures as square 1:1 crops.",
          "Ratio presets are Free, 1:1, 4:3, 3:2, 16:9, and 9:16. Use Free for portrait ratios such as 3:4 or 4:5.",
          "You can make an image larger than the original, but upscaling cannot add detail that was not captured. Edges get softer the further you push it.",
          "The result is a newly encoded file. Metadata such as EXIF, capture information, and color profiles is not carried over; EXIF rotation is baked into the pixels first so the image keeps the orientation you see.",
          "Processing happens in device memory. Limits are 50MB per file and 16383px per side and 100 megapixels for both input and output, but very large images can still fail below those limits on lower-memory devices.",
          "Formats other than PNG, JPG, and WebP, such as GIF, SVG, AVIF, and HEIC, are supported neither as input nor as output.",
        ],
      },
    },
    faq: {
      ko: [
        {
          question: "사진 크기 조절과 자르기는 무엇이 다른가요?",
          answer:
            "크기 조절은 사진 전체를 남긴 채 가로·세로 픽셀 수를 바꿉니다. 자르기는 사진에서 남길 영역을 골라 바깥 부분을 덜어 냅니다.",
        },
        {
          question: "원본 비율을 유지하면서 크기를 바꿀 수 있나요?",
          answer:
            "네. 크기 조절 모드의 비율 잠금은 처음부터 켜져 있어, 가로나 세로 중 하나를 바꾸면 다른 값이 원본 비율에 맞게 계산됩니다.",
        },
        {
          question: "어떤 비율로 사진을 자를 수 있나요?",
          answer:
            "자유 비율과 1:1, 4:3, 3:2, 16:9, 9:16 프리셋이 있습니다. 비율을 고른 뒤 남길 위치를 직접 옮길 수 있습니다. 3:4·4:5 같은 세로 비율은 프리셋이 없어 자유 비율로 잡습니다.",
        },
        {
          question: "증명사진처럼 정해진 픽셀 크기로 맞출 수 있나요?",
          answer:
            "네. 자르기에서 얼굴이 들어가도록 영역을 잡고 결과 가로·세로에 제출처가 요구하는 픽셀 값을 넣습니다. 요구 비율이 프리셋에 없다면 자유 비율로 그 비율에 가깝게 영역을 잡고 결과 비율 잠금을 끈 뒤 두 값을 입력하세요. 영역 비율과 결과 비율이 많이 다르면 사진이 늘어나거나 눌립니다.",
        },
        {
          question: "사진 크기를 줄이면 용량도 줄어드나요?",
          answer:
            "픽셀 수가 줄면 보통 파일 용량도 줄고, 결과 화면에서 새 파일의 용량을 확인할 수 있습니다. 다만 200 KB 이하처럼 목표 용량에 맞추는 기능은 없습니다. 픽셀 크기는 그대로 두고 용량을 더 줄여야 한다면 사진 용량 줄이기를 쓰세요.",
        },
        {
          question: "사진을 크게 만들면 화질도 좋아지나요?",
          answer:
            "아니요. 결과 픽셀 수는 늘릴 수 있지만 원본에 없던 디테일이 생기지는 않습니다. 원본보다 크게 키우면 사진이 흐릿해질 수 있고, 이때 화면에 확대 경고가 나옵니다.",
        },
        {
          question: "어떤 형식을 지원하나요?",
          answer:
            "PNG, JPG(JPEG), WebP 사진을 열어 PNG, JPG, WebP 중 하나로 저장하거나 원본 형식 그대로 저장할 수 있습니다. 투명한 사진을 JPG로 저장하면 투명 영역은 흰색이 됩니다.",
        },
        {
          question: "휴대폰으로 찍은 사진의 방향도 그대로 유지되나요?",
          answer:
            "네. 미리보기와 자를 영역 모두 EXIF 회전이 적용된 방향을 기준으로 계산하므로, 화면에서 보는 방향 그대로 결과가 저장됩니다.",
        },
        {
          question: "고른 사진이 어딘가에 올라가거나 저장되나요?",
          answer:
            "아니요. 사진은 이 기기 안에서만 열고 새 파일로 저장하며, Kitfolio 서버나 외부 이미지 처리 서비스로 보내지 않습니다. 사이트 방문 통계(Google Analytics)에도 파일 이름과 사진 내용은 담기지 않고, 파일 형식, 원본과 결과의 가로·세로 픽셀 수, 파일 용량 구간, 고른 모드와 비율 같은 사용 정보만 집계됩니다.",
        },
      ],
      en: [
        {
          question: "What is the difference between resizing and cropping an image?",
          answer:
            "Resizing changes the width and height in pixels while keeping the entire image. Cropping removes the areas outside the region you choose to keep.",
        },
        {
          question: "Can I resize an image without changing its aspect ratio?",
          answer:
            "Yes. The ratio lock is on by default in Resize mode. Changing either width or height calculates the other from the original ratio.",
        },
        {
          question: "Which aspect ratios can I use for cropping?",
          answer:
            "You can crop freely or choose 1:1, 4:3, 3:2, 16:9, or 9:16. After choosing a ratio, you can move the crop area to control which part remains. Portrait ratios such as 3:4 or 4:5 have no preset, so use Free.",
        },
        {
          question: "Can I crop a photo to an exact pixel size, such as an ID or passport photo?",
          answer:
            "Yes. In Crop, select the area you want and enter the pixel width and height the destination requires. If that ratio has no preset, use Free to select an area close to it, turn off Lock output ratio, and enter both values. If the selection's ratio differs a lot from the output ratio, the image stretches or squeezes.",
        },
        {
          question: "Does resizing an image also reduce its file size?",
          answer:
            "Fewer pixels usually mean a smaller file, and the result shows the new file size. There is no option to hit a target size such as 200 KB. To shrink the file further without changing the pixel dimensions, use Compress Image.",
        },
        {
          question: "Does making an image larger improve its quality?",
          answer:
            "No. You can increase the output dimensions, but resizing cannot create detail that is missing from the original. Upscaling may make the result look blurry, and the tool shows a warning when it happens.",
        },
        {
          question: "Which image formats are supported?",
          answer:
            "You can open PNG, JPG/JPEG, and WebP images and save the result as PNG, JPG, or WebP, or keep the original format. Transparent areas are filled with white when the result is saved as JPG.",
        },
        {
          question: "Do photos taken on a phone keep their orientation?",
          answer:
            "Yes. Both the preview and the crop area use the orientation with EXIF rotation applied, so the result is saved the way you see it on screen.",
        },
        {
          question: "Are my images uploaded or stored anywhere?",
          answer:
            "No. Images are opened and saved as new files on your device, and they are not sent to Kitfolio servers or external image-processing services. Site analytics (Google Analytics) never receives file names or image content, only usage details such as file formats, the original and output pixel dimensions, a file size range, and the mode and ratio you chose.",
        },
      ],
    },
    og: {
      ko: {
        title: "사진 크기 조절·자르기",
        subtitle: "원하는 픽셀 크기와 비율로 맞추기",
      },
      en: {
        title: "Resize and Crop Image",
        subtitle: "Exact pixel dimensions and aspect ratios",
      },
    },
  },

  {
    slug: "resume-builder",
    layout: "canvas",
    category: "docs-images",
    actions: ["generate", "edit"],
    searchTerms: {
      ko: ["경력기술서 작성", "경력기술서 만들기", "경력기술서 양식", "경력기술서 템플릿", "경력기술서 PDF", "이력서 PDF 만들기", "회사별 이력서 관리", "영문 경력기술서"],
      en: ["resume builder", "resume builder free no sign up", "make a resume pdf", "tailor resume per company", "resume template a4", "build resume in browser"],
    },
    verifiedAt: "2026-12-26",
    ready: true,
    indexable: false,
    name: { ko: "경력기술서 빌더", en: "Resume Builder" },
    relatedTools: ["portfolio-builder", "pdf-tools", "character-counter"],
    seo: {
      ko: {
        title: "경력기술서 작성 | 회사별 버전을 A4 PDF로, 가입 없이",
        description:
          "경력기술서를 웹에서 작성해 A4 PDF로 내려받습니다. 공통 프로필 하나로 지원 회사별 버전을 만들고, 쓴 내용은 이 브라우저에만 저장됩니다.",
        keywords: ["경력기술서 작성", "경력기술서", "경력기술서 양식", "경력기술서 템플릿", "경력기술서 PDF", "이력서 PDF"],
      },
      en: {
        title: "Resume Builder | Tailor an A4 PDF per Company, No Sign-Up",
        description:
          "Write a resume in your browser and save it as an A4 PDF. Keep one shared profile and change only the headline and projects for each company. No sign-up.",
        keywords: ["resume builder", "resume builder no sign up", "resume pdf", "a4 resume template", "tailored resume", "cv builder"],
      },
    },
    content: {
      ko: {
        card: "공통 프로필 하나로 회사별 경력기술서를 작성하고 A4 PDF로 저장합니다.",
        description:
          "경력기술서를 웹에서 작성해 A4 PDF로 내려받습니다. 공통 프로필 하나로 지원 회사별 버전을 만들고, 쓴 내용은 이 브라우저에만 저장됩니다.",
        howItWorks: [
          "지원 문서 · 문서 언어: 지원하는 회사마다 문서를 하나씩 만들고(새 문서·복제) 한국어와 English 중 문서 언어 고르기",
          "폼 · yml: 폼의 칸을 채우거나, yml 탭에서 같은 내용을 텍스트로 고치기",
          "지원처 · 섹션 입력: 회사명·강조색·글꼴을 정하고 기본 정보·핵심 역량·경력·프로젝트 채우기 (입력하는 대로 미리보기가 바뀜)",
          "저장: 'PDF로 저장'을 눌러 인쇄 창에서 PDF로 저장하고, 보관할 내용은 yml로 내려받기",
        ],
        aeo: {
          what: "경력기술서 빌더는 공통 프로필 하나로 회사별 경력기술서를 작성해 A4 PDF로 저장하는 도구입니다. 작성한 내용은 이 브라우저에만 저장됩니다.",
          who: "여러 회사에 지원하면서 회사마다 강조할 역량과 프로젝트를 바꿔 내야 하는 구직자를 위한 도구입니다.",
          how: "공통 프로필 위에 회사별 문서를 덮어써 A4 레이아웃으로 그리고, 브라우저 인쇄 기능으로 PDF를 만듭니다. 내용은 이 브라우저의 localStorage에 저장됩니다.",
          why: "같은 경력을 회사마다 다시 쓰거나 파일을 여러 벌 복사해 관리하지 않아도 되고, 문서 구조와 디자인이 일정하게 유지됩니다.",
        },
        guide: [
          {
            heading: "공통 프로필과 회사별 문서를 나누는 이유",
            body: [
              "경력기술서에서 회사마다 바뀌는 부분은 생각보다 적습니다. 이름·연락처·경력 요약·학력은 그대로이고, 헤드라인과 핵심 역량, 어떤 프로젝트를 앞에 둘지가 달라집니다. 이 도구는 바뀌지 않는 내용을 공통 프로필에, 회사마다 다른 내용을 문서에 두고 둘을 합쳐 보여줍니다.",
              "같은 항목을 문서에 다시 쓰면 문서 값이 이깁니다. 예를 들어 공통 프로필의 소개 문장을 특정 회사에서만 바꾸고 싶다면 yml 탭의 '이 문서'에 lead 를 적으면 됩니다. 공통 프로필을 고치면 모든 문서에 한 번에 반영되고, 포트폴리오 빌더도 같은 프로필을 씁니다.",
            ],
          },
          {
            heading: "프로젝트 블록을 읽히게 쓰는 법",
            body: [
              "프로젝트는 역할 · 문제 정의 · 솔루션 · 성과 네 칸으로 나뉩니다. 각 칸은 그냥 쓰면 문단, 줄머리에 '- '를 붙이면 리스트가 되고, 두 칸 들여쓰면 하위 항목이 됩니다. 성과 칸은 강조색 박스로 표시되므로 숫자가 있는 결과 하나를 앞에 두면 눈에 잘 띕니다.",
              "입력칸 위의 B · I · U 버튼(또는 Ctrl/⌘+B · I · U)으로 고른 글자를 굵게 · 기울임 · 밑줄로 바꿀 수 있고, 입력한 줄바꿈은 문서에도 그대로 들어갑니다. 굵게는 한 프로젝트에 한두 곳, 숫자가 있는 결과에만 쓰는 편이 잘 읽힙니다.",
            ],
          },
          {
            heading: "PDF로 저장할 때 확인할 것",
            body: [
              "'PDF로 저장'을 누르면 문서만 남긴 인쇄 화면이 열립니다. 대상(프린터)을 'PDF로 저장'으로 고르고, 강조색과 표 배경이 보이도록 '배경 그래픽'을 켜세요. 용지는 A4, 위아래 여백 14mm로 자동 설정됩니다.",
              "섹션이나 프로젝트 블록이 페이지 경계에서 잘리지 않도록 블록 단위로 다음 페이지로 넘깁니다. 그래서 페이지 하단에 빈 공간이 생길 수 있는데, 문장을 줄이거나 프로젝트 순서를 바꾸면 대부분 해결됩니다.",
            ],
          },
          {
            heading: "고치기 전과 후: 프로젝트 한 칸",
            body: [
              "이해를 돕기 위해 만든 가상 예시입니다. 고치기 전 성과 칸: '문의 대응 프로세스를 개선하여 업무 효율을 높임'. 읽는 사람은 무엇을 바꿨는지, 얼마나 나아졌는지 알 수 없습니다.",
              "고친 뒤 성과 칸: '반복 문의 12종에 답변 양식을 만들어 첫 응답까지 걸리는 시간을 평균 6시간에서 2시간으로 줄임'. 한 일(양식 12종), 잰 값(첫 응답 시간), 이전 값과 결과(6시간 → 2시간)가 한 문장에 들어 있습니다.",
              "숫자가 없으면 지어내지 말고 범위나 상태의 변화를 쓰세요. '담당자마다 다르던 답변을 한 문서로 통일해 신규 입사자 교육 자료로 씀'처럼 확인할 수 있는 사실이면 충분합니다. 면접에서 어떻게 쟀는지 물었을 때 답할 수 있는 값만 남기는 것이 기준입니다.",
            ],
          },
          {
            heading: "이력서에 쓰지 않아도 되는 개인정보",
            body: [
              "채용절차의 공정화에 관한 법률은 직무에 필요하지 않은 개인정보를 이력서 같은 기초심사자료에 쓰도록 요구하지 못하게 합니다. 용모·키·체중 같은 신체 조건, 출신지역·혼인 여부·재산, 부모와 형제자매의 학력·직업·재산이 여기에 들어갑니다. 법이 적용되는 사업장 범위는 아래 법령에서 확인하세요.",
              "그래서 이 빌더의 기본 정보에는 이름·연락처·총 경력·소개만 있고 위 항목을 적는 칸이 없습니다. 남는 자리는 경력과 프로젝트에 쓰세요.",
            ],
          },
        ],
        examples: [
          {
            title: "같은 경력으로 두 회사에 지원",
            input: "공통 프로필(이름·경력 2곳·학력) + 문서 A(새솔랩, 강조색 #275583) · '복제'로 문서 B를 만들어 회사명과 강조색만 바꿈",
            result: "문서 목록에 두 문서가 생기고, 경력·학력은 같고 회사명·헤드라인·강조색만 다른 A4 경력기술서 두 벌",
            note: "공통 프로필의 경력을 고치면 두 문서에 동시에 반영됩니다.",
          },
          {
            title: "auto-folio 형식의 yml 가져오기",
            input: "company_name·primary·headline·projects 가 있는 회사 yml 파일을 '불러오기'로 선택",
            result: "새 문서로 추가되고 공통 프로필과 합쳐진 미리보기가 바로 표시됨",
            note: "파일 안에 이름·경력 같은 공통 항목이 있으면 그 문서에서는 파일의 값이 우선합니다.",
          },
        ],
        sources: [
          {
            label: "국가법령정보센터 · 채용절차의 공정화에 관한 법률 (제4조의3 출신지역 등 개인정보 요구 금지)",
            url: "https://www.law.go.kr/법령/채용절차의공정화에관한법률",
          },
          {
            label: "W3C · CSS Paged Media Module Level 3 (A4 인쇄 크기)",
            url: "https://www.w3.org/TR/css-page-3/",
          },
          {
            label: "WHATWG · HTML Standard, Web storage (브라우저 저장)",
            url: "https://html.spec.whatwg.org/multipage/webstorage.html",
          },
        ],
        limitations: [
          "작성한 내용은 이 브라우저(localStorage)에만 저장됩니다. 다른 기기와 동기화되지 않고 브라우저 데이터를 지우면 사라지므로, '전체 백업'으로 파일을 받아 두세요.",
          "한국어 페이지와 영문 페이지는 저장 공간이 따로입니다. 다른 언어 페이지로 옮기려면 '전체 백업'으로 내려받아 그 페이지에서 '불러오기'하세요.",
          "PDF는 브라우저 인쇄 기능으로 만듭니다. 글꼴 렌더링과 페이지 나눔은 브라우저마다 조금 다를 수 있으며, 데스크톱 Chrome·Edge에서 가장 안정적입니다.",
          "hwp·워드 양식 파일은 만들지 않습니다. 결과는 PDF이고, 내용은 yml 파일로 내려받아 보관합니다.",
          "레이아웃은 A4 한 가지입니다. 섹션 순서와 디자인은 바꿀 수 없고, 비어 있는 섹션만 자동으로 빠집니다.",
          "맞춤법 검사나 문장 첨삭, 채용 공고 분석 같은 AI 기능은 없습니다.",
        ],
      },
      en: {
        card: "Turn one shared profile into a resume for each company and save it as an A4 PDF.",
        description:
          "Write a resume in your browser and save it as an A4 PDF. Keep one shared profile and change only the headline and projects for each company. No sign-up.",
        howItWorks: [
          "Document · Document language: make one document per company you apply to (New or Duplicate) and choose 한국어 or English as its language",
          "Form · YAML: fill in the form fields, or edit the same content as text in the YAML tab",
          "Target company · Sections: set the company, accent color and font, then fill in Basics, Core strengths, Experience and Projects (the preview updates as you type)",
          "Save: press 'Save as PDF' and save from the print dialog, and download YAML to keep your content",
        ],
        aeo: {
          what: "Resume Builder is a tool for writing a resume for each company from one shared profile and saving it as an A4 PDF. Your work is saved in this browser only.",
          who: "It is for job seekers applying to several companies who need to emphasize different strengths and projects for each one.",
          how: "It layers each company document over the shared profile, draws an A4 layout, and creates the PDF with the browser's print feature. Content is saved in this browser's localStorage.",
          why: "You no longer rewrite the same experience or juggle copies of a file per company, and the structure and design stay consistent.",
        },
        guide: [
          {
            heading: "Why the profile and the documents are separate",
            body: [
              "Less of a resume changes per company than you might expect. Your name, contacts, experience and education stay the same, while the headline, the strengths you lead with and the projects you put first change. This tool keeps the unchanging part in a shared profile, the changing part in each document, and merges the two.",
              "If a document repeats a field, the document wins. To change the intro sentence for one company only, add lead under 'This document' in the YAML tab. Editing the shared profile updates every document at once, and Portfolio Builder uses the same profile.",
            ],
          },
          {
            heading: "Writing project blocks that read well",
            body: [
              "Each project has four parts: role, problem, solution and impact. Plain text becomes a paragraph, a line starting with '- ' becomes a list item, and indenting two spaces makes a sub-item. Impact appears in an accent-colored box, so lead with one result that has a number.",
              "The B, I and U buttons above each field (or Ctrl/⌘+B, I, U) make the selected text bold, italic or underlined, and line breaks you type carry over to the document. A project reads best with bold in one or two places, on results that have a number.",
            ],
          },
          {
            heading: "Before you save the PDF",
            body: [
              "'Save as PDF' opens a print view that contains only the document. Choose 'Save as PDF' as the destination and turn on 'Background graphics' so the accent color and table shading appear. The paper is set to A4 with 14mm top and bottom margins.",
              "Sections and project blocks move to the next page as a whole instead of splitting across a page break. This can leave space at the bottom of a page; trimming a sentence or reordering projects usually fixes it.",
            ],
          },
          {
            heading: "Before and after: one project block",
            body: [
              "This is a made-up example. Impact field before: 'Improved the support process and increased efficiency.' The reader cannot tell what changed or by how much.",
              "After: 'Wrote reply templates for 12 recurring questions, cutting average first response time from 6 hours to 2.' One sentence now holds the action (12 templates), the measure (first response time) and the before and after values (6 hours to 2).",
              "If you have no number, do not invent one. Describe a change in scope or state, such as 'merged replies that varied by agent into one document now used to train new hires.' Keep only figures you could explain in an interview.",
            ],
          },
          {
            heading: "Personal details you can leave out in Korea",
            body: [
              "Korea's Fair Hiring Procedure Act bars employers from asking for personal details the job does not need in application documents. That covers physical traits such as appearance, height and weight, region of origin, marital status and assets, and the education, occupation and assets of parents and siblings. Check the law below for which workplaces it covers.",
              "That is why Basics in this builder has only your name, contacts, total experience and intro, with no field for those items. Use the space for experience and projects.",
            ],
          },
        ],
        examples: [
          {
            title: "Applying to two companies with the same experience",
            input: "Shared profile (name, two jobs, education) + document A (Brightleaf Labs, accent #275583) · 'Duplicate' to make document B and change only the company and color",
            result: "Two documents in the list: two A4 resumes with the same experience and education but a different company, headline and accent color",
            note: "Editing experience in the shared profile updates both documents.",
          },
          {
            title: "Importing YAML in the auto-folio format",
            input: "Choose a company YAML file with company_name, primary, headline and projects under 'Import'",
            result: "It is added as a new document and the preview merged with the shared profile appears right away",
            note: "If the file also contains shared fields such as name or experience, the file's values win for that document.",
          },
        ],
        sources: [
          {
            label: "Korean Law Information Center · Fair Hiring Procedure Act (Art. 4-3)",
            url: "https://www.law.go.kr/법령/채용절차의공정화에관한법률",
          },
          {
            label: "W3C · CSS Paged Media Module Level 3 (A4 print size)",
            url: "https://www.w3.org/TR/css-page-3/",
          },
          {
            label: "WHATWG · HTML Standard, Web storage",
            url: "https://html.spec.whatwg.org/multipage/webstorage.html",
          },
        ],
        limitations: [
          "Your work is saved in this browser only (localStorage). It does not sync to other devices and is lost if you clear browser data, so download a 'Full backup' file.",
          "The English and Korean pages keep separate saves. To move your work between them, download a 'Full backup' and use 'Import' on the other page.",
          "The PDF is made with the browser's print feature. Font rendering and page breaks can differ slightly between browsers; desktop Chrome and Edge are the most reliable.",
          "It does not produce Word or HWP template files. The output is a PDF, and you keep your content as a YAML file.",
          "There is one A4 layout. Section order and design cannot be changed; empty sections are simply left out.",
          "There are no AI features such as proofreading, rewriting or job-posting analysis.",
        ],
      },
    },
    faq: {
      ko: [
        {
          question: "작성한 내용은 어디에 저장되나요?",
          answer:
            "지금 쓰는 브라우저(localStorage)에만 저장되고, Kitfolio 서버나 다른 곳으로 보내지 않습니다. 방문 통계(Google Analytics)에도 작성한 내용은 담기지 않습니다. SUIT·나눔 글꼴을 고르면 글꼴 파일만 글꼴 배포 서비스(jsDelivr·Google Fonts)에서 받아 옵니다. 다른 기기나 브라우저에서는 보이지 않으니 '전체 백업'으로 yml 파일을 내려받아 두고, 다른 곳에서 '불러오기'로 복원하세요.",
        },
        {
          question: "경력기술서 양식 파일(hwp·워드)도 받을 수 있나요?",
          answer:
            "아니요. 이 도구는 웹에서 작성한 내용을 A4 PDF로 저장합니다. hwp·워드 파일은 만들지 않으며, 내용은 'yml 내려받기'나 '전체 백업'으로 받아 다시 불러올 수 있습니다. 회사가 정한 양식이 있다면 그 양식을 따르세요.",
        },
        {
          question: "PDF에 강조색이나 표 배경이 안 나와요.",
          answer:
            "인쇄 창의 설정에서 '배경 그래픽'을 켜야 색이 인쇄됩니다. Chrome·Edge는 '설정 더보기' 안에 있습니다. 대상은 프린터가 아니라 'PDF로 저장'을 고르세요.",
        },
        {
          question: "회사마다 다른 버전을 어떻게 만드나요?",
          answer:
            "문서 목록에서 '복제'를 누르면 현재 문서가 복사됩니다. 복사본에서 회사명·강조색·헤드라인·프로젝트를 바꾸면 됩니다. 이름·경력·학력은 공통 프로필에 있어 모든 문서가 함께 씁니다.",
        },
        {
          question: "영문 경력기술서도 만들 수 있나요?",
          answer:
            "'문서 언어'를 English로 바꾸면 섹션 제목이 영문으로 바뀝니다. 내용은 직접 영문으로 써야 합니다. 영문 이름·경력을 한 문서에서만 쓰려면 yml 탭의 '이 문서'에 적어 덮어쓰고, 영문 프로필을 따로 두려면 영문 페이지(English)를 쓰세요. 영문 페이지는 저장 공간이 따로입니다.",
        },
        {
          question: "yml 탭은 꼭 써야 하나요?",
          answer:
            "아니요. 폼으로 모든 항목을 쓸 수 있습니다. yml 탭은 여러 항목을 한 번에 붙여 넣거나, 다른 문서의 내용을 옮기거나, 공통 프로필 값을 특정 문서에서만 바꿀 때 편합니다. 문법 오류가 있으면 오류 줄을 알려주고 마지막으로 읽힌 내용을 유지합니다.",
        },
      ],
      en: [
        {
          question: "Where is my content saved?",
          answer:
            "Only in this browser (localStorage). It is not sent to Kitfolio or anywhere else, and site analytics (Google Analytics) does not include what you write. If you choose the SUIT or Nanum fonts, only the font files are fetched from a font service (jsDelivr or Google Fonts). Your work will not appear on other devices or browsers, so download a 'Full backup' YAML file and use 'Import' to restore it elsewhere.",
        },
        {
          question: "Can I download a Word template?",
          answer:
            "No. This tool saves what you write as an A4 PDF and does not create Word or HWP files. You can keep your content with 'Download YAML' or 'Full backup' and import it again later. If a company requires its own template, use that template.",
        },
        {
          question: "The accent color or table shading is missing from the PDF.",
          answer:
            "Turn on 'Background graphics' in the print dialog so colors are printed. In Chrome and Edge it is under 'More settings'. Choose 'Save as PDF' as the destination rather than a printer.",
        },
        {
          question: "How do I make a different version for each company?",
          answer:
            "Press 'Duplicate' to copy the current document, then change the company, accent color, headline and projects in the copy. Your name, experience and education live in the shared profile, which every document uses.",
        },
        {
          question: "Can I write the resume in Korean?",
          answer:
            "Set 'Document language' to 한국어 to switch the section titles to Korean. Write the content in Korean yourself. To use a Korean name or experience in one document only, override those fields under 'This document' in the YAML tab; to keep a separate Korean profile, use the Korean page, which has its own save.",
        },
        {
          question: "Do I have to use the YAML tab?",
          answer:
            "No. Every field can be filled in with the form. The YAML tab is handy for pasting many fields at once, moving content between documents, or overriding a shared profile value for one document. On a syntax error it shows the line and keeps the last valid version.",
        },
      ],
    },
    og: {
      ko: { title: "경력기술서 빌더", subtitle: "경력기술서 작성, 회사별 버전을 A4 PDF로" },
      en: { title: "Resume Builder", subtitle: "One shared profile, an A4 resume PDF for each company" },
    },
  },
  {
    slug: "portfolio-builder",
    layout: "canvas",
    category: "docs-images",
    actions: ["generate", "edit"],
    searchTerms: {
      ko: ["포트폴리오 만들기", "포트폴리오 만들기 사이트", "포트폴리오 만들기 무료", "포트폴리오 PDF", "포트폴리오 PDF 만들기", "포트폴리오 템플릿", "기획자 포트폴리오 양식", "프로젝트 포트폴리오 정리"],
      en: ["portfolio maker", "free portfolio maker pdf", "portfolio template pdf", "make a portfolio pdf", "product manager portfolio template", "case study slides", "project portfolio deck"],
    },
    verifiedAt: "2026-12-26",
    ready: true,
    indexable: false,
    name: { ko: "포트폴리오 빌더", en: "Portfolio Builder" },
    relatedTools: ["resume-builder", "image-optimizer", "image-resizer-cropper"],
    seo: {
      ko: {
        title: "포트폴리오 만들기 | 프로젝트 케이스를 16:9 PDF로, 가입 없이",
        description:
          "포트폴리오를 프로젝트 케이스별 16:9 슬라이드로 만들고 PDF로 내려받습니다. 개요·문제·가설·솔루션·성과 순서가 정해져 있어 바로 채웁니다.",
        keywords: ["포트폴리오 만들기", "포트폴리오 PDF", "포트폴리오 템플릿", "기획자 포트폴리오", "PM 포트폴리오", "포트폴리오 양식"],
      },
      en: {
        title: "Portfolio Maker | Case Study Slides as a 16:9 PDF, No Sign-Up",
        description:
          "Make a portfolio in your browser and save it as a 16:9 PDF. Each project gets overview, problem, hypothesis, solution and outcome slides. No sign-up.",
        keywords: ["portfolio maker", "portfolio builder", "portfolio pdf", "portfolio template pdf", "case study template", "product manager portfolio"],
      },
    },
    content: {
      ko: {
        card: "프로젝트 케이스를 정해진 흐름의 16:9 슬라이드로 만들고 PDF로 저장합니다.",
        description:
          "포트폴리오를 프로젝트 케이스별 16:9 슬라이드로 만들고 PDF로 내려받습니다. 개요·문제·가설·솔루션·성과 순서가 정해져 있어 바로 채웁니다.",
        howItWorks: [
          "지원 문서 · 문서 언어: 회사마다 포트폴리오 문서를 만들고(새 문서·복제) 한국어와 English 중 문서 언어 고르기",
          "폼 · yml: 폼으로 슬라이드 내용을 채우거나, yml 탭에서 같은 내용을 텍스트로 고치기",
          "표지 · 슬라이드 구성: 회사명·강조색·글꼴을 정하고 일하는 방식·Overview·프로젝트·엔딩 채우기. 프로젝트마다 필요한 페이지(개요·문제 정의·가설 수립·성과)를 켜고 솔루션 페이지에 섹션 추가",
          "저장: 미리보기를 확인한 뒤 'PDF로 저장'으로 1920×1080 PDF를 저장하고, 보관할 내용은 yml로 내려받기",
        ],
        aeo: {
          what: "포트폴리오 빌더는 프로젝트 케이스를 정해진 흐름의 16:9 슬라이드로 만들어 PDF로 저장하는 도구입니다. 작성한 내용은 이 브라우저에만 저장됩니다.",
          who: "기획자·PM·디자이너처럼 프로젝트의 문제 정의부터 성과까지를 케이스로 보여줘야 하는 지원자를 위한 도구입니다.",
          how: "작성한 항목을 고정된 페이지 구조로 그리고, 다이어그램은 mermaid 코드로 그리며, 브라우저 인쇄로 가로형 PDF를 만듭니다. 내용은 이 브라우저의 localStorage에 저장됩니다.",
          why: "슬라이드 디자인을 매번 손으로 맞추지 않고 내용에 집중할 수 있고, 회사마다 순서와 강조색만 바꾼 버전을 빠르게 만들 수 있습니다.",
        },
        guide: [
          {
            heading: "고정된 페이지 흐름으로 쓰는 이유",
            body: [
              "포트폴리오를 보는 사람은 짧은 시간 안에 '어떤 문제를, 어떤 근거로, 어떻게 풀어, 무엇이 바뀌었는지'를 찾습니다. 이 도구는 프로젝트마다 개요 → 문제 정의 → 가설 수립 → 솔루션 → 성과 순서로 페이지를 만들고, 상단 탭에 지금 위치를 표시해 그 흐름을 따라가기 쉽게 합니다.",
              "모든 페이지가 필수는 아닙니다. 가설이 없던 프로젝트라면 가설 수립 페이지를 끄면 되고, 탭에서도 빠집니다. 솔루션 페이지는 여러 장 만들 수 있고, 라벨을 비우면 Point 1, Point 2 로 번호가 붙습니다.",
            ],
          },
          {
            heading: "솔루션 페이지 구성하기",
            body: [
              "솔루션 페이지는 섹션을 위에서 아래로 쌓습니다. 섹션마다 제목 · 설명 · 요소 · 주석을 쓸 수 있고, 있는 것만 표시됩니다. '2단으로 나누기'를 켜면 그 행만 좌우 두 칸이 되어 비교나 전후 화면을 나란히 보여줄 수 있습니다.",
              "요소는 리스트 · 표 · 인용 · 이미지 · 다이어그램 중에서 고릅니다. 표는 셀을 | 로 나눠 한 줄에 한 행을 쓰고, 다이어그램은 mermaid 문법(예: flowchart LR)으로 씁니다. 이미지는 고르면 가로 1600px 이하로 줄여 저장하므로 원본 해상도가 필요하면 이미지 주소를 넣으세요.",
            ],
          },
          {
            heading: "성과 페이지와 하단 키 메시지",
            body: [
              "성과 페이지는 협업 · 리딩 경험, 주요 성과, 레슨런 세 카드로 나뉩니다. 주요 성과에 이전 값과 결과를 함께 쓰면 '120건 → 30건'처럼 화살표로 이어진 강조 표시가 됩니다.",
              "각 페이지의 '하단 키 메시지'는 푸터 바로 위에 강조색으로 표시됩니다. 그 페이지에서 한 문장만 기억하게 한다면 무엇일지 쓰면 됩니다.",
            ],
          },
          {
            heading: "고치기 전과 후: 문제 정의 한 장",
            body: [
              "이해를 돕기 위해 만든 가상 예시입니다. 고치기 전: '예약 화면이 불편해서 개선이 필요했습니다'. 누가, 어디서, 얼마나 불편했는지 없어 뒤에 나오는 솔루션이 맞는지 판단할 수 없습니다.",
              "고친 뒤: '예약을 시작한 100명 중 38명이 날짜 선택 화면에서 나갔고, 문의 기록에는 마감된 날짜를 눌러 보고서야 알았다는 말이 반복됐습니다'. 위치(날짜 선택 화면), 크기(100명 중 38명), 근거(문의 기록)가 있어 '마감된 날짜를 미리 보여 준다'는 솔루션으로 자연스럽게 이어집니다.",
              "하단 키 메시지는 같은 내용을 한 문장으로 줄입니다. 예: '문제는 버튼이 아니라 늦게 알려 주는 마감 정보였다'. 성과 페이지에는 문제 정의에서 쓴 것과 같은 지표를 다시 적어야 전후를 비교할 수 있습니다.",
            ],
          },
          {
            heading: "회사 자료를 넣기 전에 확인할 것",
            body: [
              "회사에서 만든 화면과 수치에는 공개되지 않은 정보가 섞여 있기 쉽습니다. 외부에 알려지지 않은 영업·기술 정보는 부정경쟁방지 및 영업비밀보호에 관한 법률의 보호를 받을 수 있으니, 넣어도 되는지 회사 규정과 계약서를 먼저 확인하세요.",
              "안전한 방법은 값을 바꿔 쓰는 것입니다. 매출액 대신 증감률이나 '100을 기준으로 한 값'을 쓰고, 고객사 이름은 업종으로, 출시 전 화면은 직접 다시 그린 도식으로 바꾸세요. 바꿔 쓴 값이라는 표시도 함께 남기세요.",
            ],
          },
        ],
        examples: [
          {
            title: "프로젝트 하나로 다섯 장 케이스 만들기",
            input: "프로젝트 1개 · 개요·문제 정의·성과 페이지 켬 · 솔루션 페이지 1장(다이어그램 섹션 1개) · 가설 수립 끔",
            result: "프로젝트 페이지 4장(개요 → 문제 정의 → 솔루션 → 성과)과 상단 탭 4개, 표지·프로필·일하는 방식·Overview·엔딩을 더해 총 9장",
            note: "가설 수립 페이지를 켜면 탭과 페이지가 하나씩 늘어납니다.",
          },
          {
            title: "같은 포트폴리오를 다른 회사용으로",
            input: "'복제' 후 회사명과 강조색을 #00A86B 로 바꾸고 엔딩 문장 수정",
            result: "표지 로고 자리의 회사명, 강조점·탭·성과 강조색이 바뀐 새 문서",
          },
        ],
        sources: [
          {
            label: "국가법령정보센터 · 부정경쟁방지 및 영업비밀보호에 관한 법률",
            url: "https://www.law.go.kr/법령/부정경쟁방지및영업비밀보호에관한법률",
          },
          {
            label: "W3C · CSS Paged Media Module Level 3 (슬라이드 인쇄 크기)",
            url: "https://www.w3.org/TR/css-page-3/",
          },
          {
            label: "WHATWG · HTML Standard, Web storage (브라우저 저장)",
            url: "https://html.spec.whatwg.org/multipage/webstorage.html",
          },
        ],
        limitations: [
          "작성한 내용과 고른 이미지는 이 브라우저(localStorage)에만 저장됩니다. 저장 공간은 보통 5MB 안팎이라 이미지를 많이 넣으면 저장이 실패할 수 있고, 다른 기기와 동기화되지 않으니 '전체 백업'으로 파일을 받아 두세요.",
          "한국어 페이지와 영문 페이지는 저장 공간이 따로입니다. 다른 언어 페이지로 옮기려면 '전체 백업'으로 내려받아 그 페이지에서 '불러오기'하세요.",
          "페이지 구성과 디자인은 정해진 형태 하나입니다. 슬라이드 위치를 끌어서 바꾸거나 글자 크기를 조절하는 기능은 없습니다.",
          "내용이 너무 길면 슬라이드 아래쪽이 잘립니다. 미리보기에서 넘치는지 확인하고 문장을 줄이거나 페이지를 나누세요.",
          "1920×1080 PDF 저장은 데스크톱 Chrome·Edge에서 가장 정확합니다. 일부 브라우저는 사용자 지정 용지 크기를 무시합니다.",
        ],
      },
      en: {
        card: "Turn project case studies into a 16:9 deck with a set flow and save it as PDF.",
        description:
          "Make a portfolio in your browser and save it as a 16:9 PDF. Each project gets overview, problem, hypothesis, solution and outcome slides. No sign-up.",
        howItWorks: [
          "Document · Document language: make a portfolio document for each company (New or Duplicate) and choose 한국어 or English as its language",
          "Form · YAML: fill in the slides with the form, or edit the same content as text in the YAML tab",
          "Cover · Slides: set the company, accent color and font, then fill in How I work, Overview, Projects and Closing. Switch on the pages each project needs (overview, problem, hypothesis, outcome) and add sections to solution pages",
          "Save: check the preview, press 'Save as PDF' to save a 1920×1080 PDF, and download YAML to keep your content",
        ],
        aeo: {
          what: "Portfolio Builder is a tool for turning project case studies into 16:9 slides in a set flow and saving them as a PDF. Your work is saved in this browser only.",
          who: "It is for product managers, planners and designers who need to show a project from problem framing to outcome as a case study.",
          how: "It draws your content in a fixed page structure, draws diagrams from Mermaid code, and creates a landscape PDF with the browser's print feature. Content is saved in this browser's localStorage.",
          why: "You can focus on content instead of laying out slides by hand, and quickly make versions per company that differ only in order and accent color.",
        },
        guide: [
          {
            heading: "Why the page flow is fixed",
            body: [
              "Reviewers skim a portfolio for what problem you took on, on what evidence, how you solved it and what changed. Each project here becomes overview, problem, hypothesis, solution and outcome pages in that order, with tabs at the top that show where the reader is.",
              "Not every page is required. If a project had no hypothesis, switch that page off and it disappears from the tabs too. You can add several solution pages; leave the label empty and they are numbered Point 1, Point 2.",
            ],
          },
          {
            heading: "Building a solution page",
            body: [
              "A solution page stacks sections from top to bottom. Each section can have a title, description, element and note, and only filled parts are shown. 'Split into two columns' turns that row into two side-by-side cells, useful for comparisons or before and after screens.",
              "Elements are a list, table, quote, image or diagram. For a table, separate cells with | and write one row per line; for a diagram, use Mermaid syntax such as flowchart LR. A chosen image is reduced to at most 1600px wide, so use an image URL if you need the original resolution.",
            ],
          },
          {
            heading: "Outcome pages and key messages",
            body: [
              "The outcome page has three cards: collaboration and leadership, key results and lessons learned. Give a key result both a before value and a result to show a highlighted '120 → 30' with an arrow.",
              "Each page's 'Key message' appears in the accent color just above the footer. Write the one sentence you want the reader to remember from that page.",
            ],
          },
          {
            heading: "Before and after: one problem page",
            body: [
              "This is a made-up example. Before: 'The booking screen was inconvenient and needed improvement.' It does not say who struggled, where or how much, so nobody can judge the solution that follows.",
              "After: '38 of every 100 people who started a booking left at the date picker, and support messages kept saying they only learned a date was full after tapping it.' It gives the place (date picker), the size (38 of 100) and the evidence (support messages), which leads straight to 'show full dates up front.'",
              "The key message cuts that to one sentence, such as 'The problem was late information, not the button.' On the outcome page, use the same metric as the problem page so readers can compare before and after.",
            ],
          },
          {
            heading: "Check before you add company material",
            body: [
              "Screens and figures from work often contain information that is not public. In Korea, undisclosed business and technical information can be protected under the Unfair Competition Prevention and Trade Secret Protection Act, and other countries have similar laws. Check your company policy and contract first.",
              "The safer route is to change the values. Use a percentage change or an index of 100 instead of revenue, an industry instead of a client name, and a redrawn diagram instead of an unreleased screen. Note that the values were changed.",
            ],
          },
        ],
        examples: [
          {
            title: "A five-part case from one project",
            input: "One project · overview, problem and outcome pages on · one solution page with a diagram section · hypothesis off",
            result: "Four project pages (overview → problem → solution → outcome) with four tabs, plus cover, profile, how I work, overview and closing for nine slides in total",
            note: "Turning on the hypothesis page adds one tab and one page.",
          },
          {
            title: "Reusing a portfolio for another company",
            input: "'Duplicate', then change the company and the accent color to #00A86B and edit the closing lines",
            result: "A new document with the company name on the cover and the accent dots, tabs and result highlights in the new color",
          },
        ],
        sources: [
          {
            label: "Korean Law Information Center · Unfair Competition Prevention and Trade Secret Protection Act",
            url: "https://www.law.go.kr/법령/부정경쟁방지및영업비밀보호에관한법률",
          },
          {
            label: "W3C · CSS Paged Media Module Level 3 (slide print size)",
            url: "https://www.w3.org/TR/css-page-3/",
          },
          {
            label: "WHATWG · HTML Standard, Web storage",
            url: "https://html.spec.whatwg.org/multipage/webstorage.html",
          },
        ],
        limitations: [
          "Your work and the images you choose are saved in this browser only (localStorage). Storage is usually around 5MB, so many images can make saving fail, and nothing syncs to other devices. Download a 'Full backup' file.",
          "The English and Korean pages keep separate saves. To move your work between them, download a 'Full backup' and use 'Import' on the other page.",
          "There is one fixed page structure and design. You cannot drag slides around or change font sizes.",
          "Very long content is cut off at the bottom of a slide. Check the preview for overflow and shorten sentences or split the page.",
          "Saving a 1920×1080 PDF is most accurate in desktop Chrome and Edge. Some browsers ignore custom paper sizes.",
        ],
      },
    },
    faq: {
      ko: [
        {
          question: "경력기술서 빌더와 무엇을 공유하나요?",
          answer:
            "이름·연락처·소개·경력·학력·활동이 들어 있는 공통 프로필을 함께 씁니다. 한쪽에서 경력을 고치면 다른 쪽에도 반영됩니다. 표지 제목·일하는 방식·프로젝트 케이스 같은 포트폴리오 내용은 포트폴리오 문서에만 있습니다.",
        },
        {
          question: "작성한 내용과 이미지는 어디에 저장되나요?",
          answer:
            "지금 쓰는 브라우저(localStorage)에만 저장되고, Kitfolio 서버나 다른 곳으로 보내지 않습니다. 고른 이미지도 이 브라우저 안에서 줄여 저장합니다. 방문 통계(Google Analytics)에도 작성한 내용은 담기지 않습니다. SUIT·나눔 글꼴을 고르면 글꼴 파일을 글꼴 배포 서비스(jsDelivr·Google Fonts)에서 받아 오고, '이미지 주소'를 넣으면 브라우저가 그 주소에서 이미지를 불러옵니다. 다른 기기에서 이어 쓰려면 '전체 백업'으로 파일을 받아 그 기기에서 '불러오기'하세요.",
        },
        {
          question: "슬라이드 아래쪽 글이 잘려요.",
          answer:
            "슬라이드는 1920×1080 고정 크기라 내용이 넘치면 잘립니다. 리스트 항목을 줄이거나, 솔루션 섹션을 다른 솔루션 페이지로 옮겨 나누세요. 미리보기에서 보이는 모습이 PDF와 같습니다.",
        },
        {
          question: "다이어그램은 어떻게 그리나요?",
          answer:
            "솔루션 섹션의 요소를 '다이어그램'으로 고르고 mermaid 코드를 씁니다. 예를 들어 'flowchart LR' 다음 줄에 'A[주문] --> B[정산]'처럼 쓰면 됩니다. 노드와 선은 강조색으로 칠해지고, 문법이 틀리면 오류 메시지가 슬라이드에 표시됩니다.",
        },
        {
          question: "이미지를 넣었더니 저장 공간이 가득 찼다고 나와요.",
          answer:
            "브라우저 저장 공간은 보통 5MB 안팎입니다. 쓰지 않는 이미지를 지우거나, 이미지를 웹에 올린 뒤 '이미지 주소'를 넣으면 용량을 거의 쓰지 않습니다. 저장 실패 상태에서도 '전체 백업'으로 지금 내용을 파일로 받을 수 있습니다.",
        },
        {
          question: "PDF가 가로 슬라이드 크기로 저장되지 않아요.",
          answer:
            "인쇄 창에서 대상을 'PDF로 저장'으로 고르고 여백을 '기본값' 또는 '없음'으로 두세요. 데스크톱 Chrome·Edge는 1920×1080 용지를 그대로 씁니다. Safari 등 일부 브라우저는 사용자 지정 용지를 무시할 수 있습니다.",
        },
      ],
      en: [
        {
          question: "What does it share with Resume Builder?",
          answer:
            "The shared profile: name, contacts, intro, experience, education and activities. Edit your experience in one tool and the other updates too. Portfolio content such as the cover title, how you work and project case studies lives only in the portfolio document.",
        },
        {
          question: "Where are my work and images saved?",
          answer:
            "Only in this browser (localStorage). They are not sent to Kitfolio or anywhere else; a chosen image is also reduced and stored inside this browser. Site analytics (Google Analytics) does not include what you write. Choosing the SUIT or Nanum fonts fetches font files from a font service (jsDelivr or Google Fonts), and entering an image URL makes your browser load the image from that address. To continue on another device, download a 'Full backup' and use 'Import' there.",
        },
        {
          question: "Text is cut off at the bottom of a slide.",
          answer:
            "Slides are a fixed 1920×1080, so overflowing content is clipped. Trim list items or move a solution section to another solution page. What you see in the preview matches the PDF.",
        },
        {
          question: "How do I draw a diagram?",
          answer:
            "Set a solution section's element to 'Diagram' and write Mermaid code, for example 'flowchart LR' followed by a line such as 'A[Orders] --> B[Settlement]'. Nodes and lines use the accent color, and a syntax error is shown on the slide.",
        },
        {
          question: "After adding images it says storage is full.",
          answer:
            "Browser storage is usually around 5MB. Remove unused images, or upload an image to the web and enter its URL, which uses almost no space. Even when saving fails, 'Full backup' still downloads your current content as a file.",
        },
        {
          question: "The PDF is not saved at slide size.",
          answer:
            "Choose 'Save as PDF' as the destination and leave margins at 'Default' or 'None'. Desktop Chrome and Edge use the 1920×1080 paper as is; some browsers such as Safari may ignore custom paper sizes.",
        },
      ],
    },
    og: {
      ko: { title: "포트폴리오 빌더", subtitle: "포트폴리오 만들기, 프로젝트 케이스를 16:9 PDF로" },
      en: { title: "Portfolio Builder", subtitle: "Project case studies as a 16:9 slide PDF" },
    },
  },

  {
    slug: "korean-romanizer",
    layout: "card",
    category: "docs-images",
    actions: ["convert"],
    searchTerms: {
      ko: ["이름 영문 표기", "한글 이름 영어로", "주소 영문 변환", "지명 로마자 표기", "여권 영문 이름", "한글 영어 발음 표기"],
      en: ["korean name in english", "korean to english letters", "romanize korean address", "korean place name spelling"],
    },
    scope: { ko: "국어의 로마자 표기법 (2014)", en: "Revised Romanization of Korean (2014)" },
    ready: true,
    indexable: false,
    verifiedAt: ROMANIZE_VERIFIED_AT,
    name: { ko: "한글 로마자 변환기", en: "Korean Romanizer" },
    relatedTools: ["resume-builder", "character-counter", "portfolio-builder"],
    seo: {
      ko: {
        title: "한글 로마자 변환기 | 이름·주소를 표기법대로",
        description:
          "한글 이름·지명·주소를 국어의 로마자 표기법대로 바꿉니다. 종로 Jongno처럼 발음 변화를 반영하고 인명·행정 구역 규칙도 따릅니다.",
        keywords: ["로마자 변환기", "한글 로마자 변환", "로마자 표기법", "한글 영문 변환", "이름 로마자 표기", "주소 영문 표기", "romanization"],
      },
      en: {
        title: "Korean Romanizer | Names and Addresses in Revised Romanization",
        description:
          "Convert Korean names, place names and addresses to Latin letters under the Revised Romanization of Korean. Sound changes like Jongno and the name and address rules are applied.",
        keywords: ["korean romanizer", "korean romanization", "revised romanization of korean", "hangul to english", "korean name romanization", "romanize korean"],
      },
    },
    content: {
      ko: {
        card: "한글 이름·지명·주소를 국어의 로마자 표기법에 맞춰 발음 변화까지 반영한 로마자로 바꿉니다.",
        description:
          "한글 이름·지명·주소를 국어의 로마자 표기법대로 바꿉니다. 종로 Jongno처럼 발음 변화를 반영하고 인명·행정 구역 규칙도 따릅니다.",
        howItWorks: [
          "표기 대상: 일반·인명·주소 중 고르기",
          "한글 입력: 바꿀 낱말·이름·주소를 쓰거나 붙여 넣기",
          "표기 옵션: 첫 글자 대문자와 붙임표 정하기",
          "로마자 표기: 결과를 확인하고 복사하기",
        ],
        aeo: {
          what: "한글 로마자 변환기는 한글로 쓴 이름·지명·주소를 국어의 로마자 표기법에 따라 발음 변화를 반영한 로마자로 바꾸는 도구입니다. 인명은 성과 이름을 띄어 쓰고, 주소는 도·시·군·구·동 같은 행정 구역 앞에 붙임표를 넣습니다.",
          who: "영문 명함·이력서에 이름을 적는 사람, 해외 배송지나 영문 서류에 주소를 옮겨 적는 사람, 안내문에 지명을 영문으로 병기하는 담당자를 위한 도구입니다.",
          how: "한글을 음절 단위로 나눈 뒤 받침과 다음 음절 첫소리가 만나는 자리에서 연음·비음화·유음화·구개음화·ㅎ 축약을 적용하고, 표기 일람에 따라 로마자로 옮깁니다. 된소리되기는 표기법대로 반영하지 않습니다.",
          why: "로마자 표기법은 글자가 아니라 소리를 적는 규칙이라 신라가 Sinra가 아니라 Silla가 되는 식의 변화를 매번 따져야 하기 때문입니다.",
        },
        guide: [
          {
            heading: "글자가 아니라 소리를 적습니다",
            body: [
              "국어의 로마자 표기법은 표준 발음법에 따른 소리를 적는 규칙입니다. 그래서 백마는 [뱅마]로 소리 나 Baengma, 신라는 [실라]로 소리 나 Silla, 같이는 [가치]로 소리 나 gachi가 됩니다. 이 도구는 받침과 다음 음절이 만나는 자리마다 이런 변화를 계산합니다.",
              "반대로 된소리는 적지 않습니다. 압구정은 [압꾸정]으로 소리 나도 Apgujeong, 낙동강은 Nakdonggang입니다. 또 체언(명사)에서 ㄱ·ㄷ·ㅂ 뒤에 ㅎ이 오면 ㅎ을 밝혀 적어 묵호는 Mukho, 집현전은 Jiphyeonjeon입니다. 이 도구는 입력을 이름·지명 같은 명사로 보고 이 규칙을 따릅니다.",
            ],
          },
          {
            heading: "인명과 주소는 따로 정한 규칙이 있습니다",
            body: [
              "인명은 성을 먼저 쓰고 이름과 띄어 쓰며, 이름은 붙여 쓰는 것이 원칙이고 음절 사이에 붙임표를 쓸 수도 있습니다(Hong Gildong, Hong Gil-dong). 이름 안에서 일어나는 발음 변화는 적지 않아 한복남은 Han Boknam입니다. 성의 표기는 따로 정한다고만 되어 있어, 표기 일람대로 적은 Gim과 여권에서 흔히 쓰는 Kim을 함께 보여 줍니다.",
              "주소는 도·시·군·구·읍·면·리·동·가 앞에 붙임표를 넣고, 붙임표 앞뒤의 발음 변화는 적지 않습니다(도봉구 Dobong-gu, 봉천1동 Bongcheon 1-dong). 시·군·읍은 생략할 수 있어 청주시를 Cheongju로만 적어도 됩니다.",
            ],
          },
          {
            heading: "이미 쓰고 있는 표기가 있다면 그것을 따릅니다",
            body: [
              "표기법은 인명·회사명·단체명처럼 그동안 써 온 표기는 그대로 쓸 수 있게 했습니다. 여권 영문 이름은 한 번 정하면 바꾸기 어렵고, 가족이 같은 성 표기를 쓰는 경우가 많으니 기존 표기를 먼저 확인하세요. 이 도구의 결과는 새로 표기를 정할 때 기준으로 삼는 값입니다.",
            ],
          },
        ],
        examples: [
          {
            title: "지명을 안내문에 영문으로 병기",
            input: "일반 · 종로 신문로 왕십리 (첫 글자 대문자)",
            result: "Jongno Sinmunno Wangsimni",
            note: "종로[종노]·신문로[신문노]·왕십리[왕심니]처럼 받침과 ㄹ이 만나 바뀐 소리를 적습니다.",
          },
          {
            title: "영문 명함에 넣을 이름",
            input: "인명 · 김민지",
            result: "Gim Minji (붙임표 Gim Min-ji · 흔히 쓰는 성 표기 Kim Minji)",
            note: "표기 일람대로면 김은 Gim이지만 여권에서는 Kim을 많이 씁니다. 이미 여권이 있다면 여권 표기를 따르세요.",
          },
          {
            title: "영문 서류에 적을 주소",
            input: "주소 · 서울특별시 종로구 청운동",
            result: "Seoul-si Jongno-gu Cheongun-dong (시·군·읍 생략 시 Seoul Jongno-gu Cheongun-dong)",
            note: "특별시·광역시는 도시 이름 + si로 적습니다. 도로명(대로·로·길)은 일반 낱말처럼 바뀌므로 도로명 영문 주소는 주소 검색 서비스에서 확인하세요.",
          },
        ],
        limitations: [
          "ㄴ 첨가처럼 낱말의 짜임을 알아야 하는 발음은 반영하지 않습니다. 학여울은 [항녀울]로 소리 나 Hangnyeoul이 맞지만 이 도구는 Hagyeoul로 바꿉니다. 결과가 실제 발음과 다르면 직접 고쳐 쓰세요.",
          "ㄴ과 ㄹ이 만나면 신라 Silla처럼 ll로 적습니다. 세 음절 이상 낱말 끝의 로·량·란·론·료는 신문로 Sinmunno처럼 nn으로 적지만, 그 밖에 사전에서 정한 예외 발음은 다를 수 있습니다.",
          "입력을 명사로 보고 ㄱ·ㄷ·ㅂ 뒤 ㅎ을 밝혀 적습니다. 잡혀 japyeo처럼 동사·형용사 활용형의 거센소리는 반영하지 않습니다.",
          "도로명의 대로·로·길과 특별시·광역시의 영문 이름은 표기법이 아니라 별도 기준과 관례를 따르는 경우가 많습니다. 공문서에 쓸 주소는 공식 영문 주소를 확인하세요.",
        ],
        sources: ROMANIZE_SOURCES.map((x) => ({ label: x.label.ko, url: x.url })),
      },
      en: {
        card: "Convert Korean names, place names and addresses to Latin letters under the Revised Romanization, with sound changes applied.",
        description:
          "Convert Korean names, place names and addresses to Latin letters under the Revised Romanization of Korean. Sound changes like Jongno and the name and address rules are applied.",
        howItWorks: [
          "What to convert: choose general, name or address",
          "Korean text: type or paste the word, name or address",
          "Options: set capitals and hyphens",
          "Romanization: check the result and copy it",
        ],
        aeo: {
          what: "A Korean Romanizer converts names, place names and addresses written in Hangul into Latin letters under the Revised Romanization of Korean, applying the sound changes the standard requires. Names get a space between surname and given name, and addresses get a hyphen before administrative units such as do, si, gu and dong.",
          who: "It is for people writing their name on an English business card or resume, copying a Korean address onto an overseas shipping form, or adding English place names to a sign or notice.",
          how: "It splits the text into syllables, applies liaison, nasalization, lateralization, palatalization and h-aspiration where a final consonant meets the next syllable, then maps each sound to the romanization table. Tensing is not written, as the standard says.",
          why: "Revised Romanization writes sounds rather than letters, so Silla is spelled Silla rather than Sinra and every boundary has to be worked out.",
        },
        guide: [
          {
            heading: "It writes sounds, not letters",
            body: [
              "The Revised Romanization of Korean spells the standard pronunciation. 백마 is pronounced [뱅마] and written Baengma, 신라 sounds like [실라] and becomes Silla, and 같이 sounds like [가치] and becomes gachi. This tool works out those changes at every syllable boundary.",
              "Tensed consonants are not written: 압구정 is pronounced with a tense g but spelled Apgujeong, and 낙동강 is Nakdonggang. In nouns, an h after ㄱ, ㄷ or ㅂ is kept, so 묵호 is Mukho and 집현전 is Jiphyeonjeon. The tool treats input as nouns such as names and places and follows this rule.",
            ],
          },
          {
            heading: "Names and addresses have their own rules",
            body: [
              "A personal name puts the surname first, followed by a space and the given name written as one word; a hyphen between syllables is allowed (Hong Gildong, Hong Gil-dong). Sound changes inside a given name are not written, so 한복남 is Han Boknam. The standard leaves surname spelling to be set separately, so the tool shows both the table spelling Gim and the passport favourite Kim.",
              "Addresses take a hyphen before do, si, gun, gu, eup, myeon, ri, dong and ga, and sound changes across the hyphen are not written (Dobong-gu, Bongcheon 1-dong). Si, gun and eup may be dropped, so 청주시 can be written just Cheongju.",
            ],
          },
          {
            heading: "If a spelling is already in use, keep it",
            body: [
              "The standard lets personal, company and organization names keep the spellings they already use. A passport name is hard to change once set, and families often share a surname spelling, so check the existing spelling first. Use this tool's result as the reference when choosing a new one.",
            ],
          },
        ],
        examples: [
          {
            title: "English place names for a sign",
            input: "General · 종로 신문로 왕십리 (capitalize first letter)",
            result: "Jongno Sinmunno Wangsimni",
            note: "Each spelling reflects the sound change where a final consonant meets ㄹ: [종노], [신문노], [왕심니].",
          },
          {
            title: "A name for an English business card",
            input: "Name · 김민지",
            result: "Gim Minji (hyphenated Gim Min-ji · common surname spelling Kim Minji)",
            note: "The table spells 김 as Gim, but passports mostly use Kim. If you already have a passport, use its spelling.",
          },
          {
            title: "An address for an English form",
            input: "Address · 서울특별시 종로구 청운동",
            result: "Seoul-si Jongno-gu Cheongun-dong (Seoul Jongno-gu Cheongun-dong with si, gun and eup dropped)",
            note: "Special and metropolitan cities are written as the city name plus si. Road names (daero, ro, gil) are converted like ordinary words, so look up the official English road address separately.",
          },
        ],
        limitations: [
          "Sound changes that depend on word structure, such as n-insertion, are not applied. 학여울 is pronounced [항녀울] and should be Hangnyeoul, but this tool gives Hagyeoul. Correct the result by hand when it differs from the real pronunciation.",
          "When ㄴ meets ㄹ the tool writes ll, as in Silla. A final 로, 량, 란, 론 or 료 in a word of three or more syllables is written nn, as in Sinmunno, but other dictionary exceptions may differ.",
          "Input is treated as nouns, so an h after ㄱ, ㄷ or ㅂ is kept. Aspiration in verb and adjective forms, such as 잡혀 japyeo, is not applied.",
          "Road names (daero, ro, gil) and the English names of special and metropolitan cities often follow separate standards and custom rather than the romanization rules. Check the official English address for official documents.",
        ],
        sources: ROMANIZE_SOURCES.map((x) => ({ label: x.label.en, url: x.url })),
      },
    },
    faq: {
      ko: [
        {
          question: "김은 Gim인가요, Kim인가요?",
          answer:
            "표기 일람대로 적으면 Gim이지만, 표기법은 성의 표기를 따로 정한다고만 해 두었고 여권에서는 Kim을 훨씬 많이 씁니다. 그래서 인명 결과에 두 가지를 함께 보여 줍니다. 이미 여권이나 가족이 쓰는 표기가 있다면 그 표기를 따르세요.",
        },
        {
          question: "여권 영문 이름도 이 결과대로 정해야 하나요?",
          answer:
            "여권 영문 이름은 신청할 때 정해지고, 한 번 정하면 바꾸기 어렵습니다. 이 도구의 결과를 참고해 고르되, 신청 전에 외교부 여권 안내에서 현재 기준을 확인하세요.",
        },
        {
          question: "결과가 실제 발음과 다르게 나와요.",
          answer:
            "학여울[항녀울]처럼 낱말 짜임에 따라 ㄴ이 덧나는 발음이나, 사전이 정한 예외 발음은 글자만으로 알 수 없어 반영하지 못합니다. 실제 발음대로 고쳐 쓰면 됩니다. 이름은 원래 발음 변화를 적지 않으니 인명 모드를 쓰세요.",
        },
        {
          question: "붙임표는 언제 쓰나요?",
          answer:
            "중앙(Jung-ang)·반구대(Ban-gudae)·해운대(Hae-undae)처럼 음절 경계를 잘못 읽을 수 있을 때 쓸 수 있습니다. 쓰지 않아도 틀린 것은 아닙니다. 혼동 시 붙임표 옵션을 켜면 이런 자리에만 넣습니다. 주소의 행정 구역 앞 붙임표는 옵션과 상관없이 넣습니다.",
        },
        {
          question: "입력한 이름이나 주소가 어딘가에 저장되나요?",
          answer:
            "아니요. 변환은 이 기기의 브라우저 안에서 끝나고, 입력한 내용은 어디로도 보내지 않고 저장하지도 않습니다. 사이트는 방문 통계(Google Analytics)를 쓰지만 입력한 내용은 담기지 않습니다.",
        },
      ],
      en: [
        {
          question: "Is 김 spelled Gim or Kim?",
          answer:
            "The romanization table gives Gim, but the standard leaves surnames to be set separately, and passports use Kim far more often. Name results therefore show both. If you or your family already use a spelling on a passport, keep it.",
        },
        {
          question: "Should my passport name follow this result?",
          answer:
            "A Korean passport name is fixed when you apply and is hard to change later. Use this result as a reference and check the current rules in the Ministry of Foreign Affairs passport guide before applying.",
        },
        {
          question: "The result does not match how the word sounds.",
          answer:
            "Sound changes that depend on word structure, such as the n added in 학여울 [항녀울], and dictionary exceptions cannot be told from the letters alone, so they are not applied. Correct the spelling to the real pronunciation. Given names do not record sound changes anyway, so use Name mode for people.",
        },
        {
          question: "When should I use a hyphen?",
          answer:
            "A hyphen may be used where the syllable boundary could be misread, as in Jung-ang, Ban-gudae or Hae-undae. Leaving it out is not wrong. The hyphen option adds one only at those boundaries. The hyphen before an administrative unit in an address is always added.",
        },
        {
          question: "Is the name or address I enter saved anywhere?",
          answer:
            "No. Conversion happens in your browser on this device, and what you enter is not sent or saved. The site uses visit statistics (Google Analytics), but your input is not included.",
        },
      ],
    },
    og: {
      ko: { title: "한글 로마자 변환기", subtitle: "이름·지명·주소를 국어의 로마자 표기법대로" },
      en: { title: "Korean Romanizer", subtitle: "Names, places and addresses in Revised Romanization" },
    },
  },

  {
    slug: "image-prompt-generator",
    layout: "card",
    category: "docs-images",
    actions: ["generate"],
    searchTerms: {
      ko: ["챗GPT 이미지 프롬프트", "AI 그림 명령어", "제품 사진 AI로 만들기", "썸네일 AI 프롬프트", "이미지 생성 프롬프트 쓰는 법"],
      en: ["chatgpt image prompt", "ai image prompt template", "product photo ai prompt", "thumbnail ai prompt"],
    },
    ready: true,
    indexable: false,
    name: { ko: "이미지 프롬프트 생성기", en: "Image Prompt Generator" },
    relatedTools: ["image-resizer-cropper", "open-graph-preview", "image-optimizer"],
    seo: {
      ko: {
        title: "이미지 프롬프트 생성기 | 용도별 프리셋·검수 목록",
        description:
          "ChatGPT 이미지 생성에 붙여 넣을 프롬프트를 용도·스타일·비율만 골라 만듭니다. 문구 철자 고정과 결과 검수 목록까지 함께 줍니다.",
        keywords: ["이미지 프롬프트 생성기", "이미지 프롬프트", "GPT 이미지 프롬프트", "챗GPT 이미지 생성", "AI 이미지 프롬프트", "프롬프트 템플릿"],
      },
      en: {
        title: "Image Prompt Generator | Presets by Use and a Review Checklist",
        description:
          "Build a prompt for ChatGPT and other image AIs by picking a use, style and aspect ratio. Exact on-image text, follow-up edits and a review checklist are included.",
        keywords: ["image prompt generator", "ai image prompt", "chatgpt image prompt", "image prompt template", "gpt image prompt"],
      },
    },
    content: {
      ko: {
        card: "용도·스타일·비율을 고르면 이미지 생성 AI에 붙여 넣을 프롬프트와 생성 후 확인할 목록을 만들어 줍니다.",
        description:
          "ChatGPT 이미지 생성에 붙여 넣을 프롬프트를 용도·스타일·비율만 골라 만듭니다. 문구 철자 고정과 결과 검수 목록까지 함께 줍니다.",
        howItWorks: [
          "용도: 제품 광고 사진·포스터·로고 시안 같은 용도 고르기",
          "주제: 무엇을 그릴지 한 문장으로 쓰고 사용처 채우기",
          "스타일·구도·비율: 기본값을 확인하고 필요하면 바꾸기",
          "넣을 문구: 이미지에 들어갈 글자를 줄마다 쓰거나 비우기",
          "완성 프롬프트: 복사해 붙여 넣고 수정 요청·확인 목록 보기",
        ],
        aeo: {
          what: "이미지 프롬프트 생성기는 용도·주제·스타일·구도·비율을 고르면 ChatGPT 같은 이미지 생성 AI에 붙여 넣을 프롬프트를 정해진 순서로 조립해 주는 도구입니다. AI를 부르지 않고 이 화면에서 문장만 만들며, 생성 후 확인할 목록과 한두 가지만 고치는 수정 요청 문장도 함께 줍니다.",
          who: "상세페이지 사진·행사 포스터·영상 썸네일·카드뉴스 표지를 직접 만들어야 하는 1인 사업자, 마케터, 디자이너가 아닌 실무자를 위한 도구입니다.",
          how: "용도별로 정해 둔 요청 문장·스타일 설명·기본 구도·비율에 입력값을 더해 요청 → 주제 → 사용처 → 보는 사람 → 스타일 → 구도 → 색 → 비율 → 글자 → 참고 이미지 → 피할 것 순서의 라벨 줄로 만듭니다. 문구가 있으면 철자 그대로 넣으라는 지시를, 없으면 글자를 넣지 말라는 지시를 붙입니다.",
          why: "이미지 AI는 막연한 요청보다 사용처·비율·글자·피할 것을 분명히 적은 요청에서 결과가 안정적이고, 매번 같은 항목을 빠뜨리지 않고 쓰기가 번거롭기 때문입니다.",
        },
        guide: [
          {
            heading: "좋은 이미지 요청에 들어가는 여섯 가지",
            body: [
              "결과가 들쭉날쭉한 요청은 대개 무엇을 그릴지만 적혀 있습니다. 어디에 쓸지(사용처), 누가 볼지, 어떤 느낌인지(스타일), 대상을 어디에 둘지(구도), 어떤 비율인지, 무엇을 빼야 하는지까지 적으면 AI가 추측할 부분이 줄어듭니다. 이 도구는 그 항목을 늘 같은 순서의 라벨 줄로 써서 빠뜨리지 않게 합니다.",
              "스타일은 '예쁘게' 같은 말보다 조명·배경·질감처럼 눈에 보이는 조건으로 적어야 합니다. 그래서 스타일을 고르면 '부드러운 소프트박스 조명과 자연스러운 바닥 그림자'처럼 구체적인 설명이 들어갑니다.",
            ],
          },
          {
            heading: "글자는 정확한 문구로, 아니면 아예 빼기",
            body: [
              "이미지 AI는 철자·숫자·로고를 틀리게 그리는 일이 잦습니다. 이미지 안에 글자가 필요하면 넣을 문구를 줄마다 따로 쓰세요. 그 문구만 철자 그대로 넣고 다른 글자는 넣지 말라는 지시가 붙습니다. 글자가 필요 없으면 비워 두면 글자·숫자·로고를 넣지 말라는 지시가 들어가, 엉뚱한 글자가 섞이는 일을 줄입니다.",
              "그래도 최종 문구는 생성된 이미지를 디자인 도구에 불러와 다시 얹는 편이 가장 정확합니다. 특히 날짜·가격·전화번호는 한 글자씩 대조하세요.",
            ],
          },
          {
            heading: "한 번에 다 바꾸지 말고 한두 가지씩",
            body: [
              "첫 결과가 마음에 들지 않을 때 구도·배경·조명·글자를 한꺼번에 바꿔 달라고 하면 좋았던 부분까지 바뀌기 쉽습니다. 결과 아래의 수정 요청 문장은 나머지는 그대로 두고 배경만, 조명만, 글자만, 비율만 바꾸도록 나눠 두었습니다.",
              "제품·인물·로고처럼 모양이 정확해야 하는 대상은 원본 사진을 함께 첨부하세요. '참고 이미지를 함께 첨부할게요'를 켜면 첨부한 대상의 모양·색·라벨을 유지하라는 줄이 들어갑니다.",
            ],
          },
        ],
        examples: [
          {
            title: "쇼핑몰 상세페이지 제품 사진",
            input: "제품 광고 사진 · 주제: 유리병에 담긴 콜드브루 커피 · 사용처: 쇼핑몰 상세페이지 첫 화면 · 스튜디오 촬영 · 3/4 각도 · 4:5 · 참고 이미지 켬",
            result: "\"제품 광고 사진을 1장 만들어 주세요.\"로 시작해 스튜디오 조명 설명, 비율: 4:5 세로 (1080×1350px), 글자를 넣지 말라는 줄, 첨부한 제품의 모양·색·라벨을 유지하라는 줄, 피할 것: 실물과 다른 제품 모양이나 라벨, 워터마크로 끝나는 9줄 프롬프트",
            note: "생성 후에는 제품 모양·라벨·색을 원본 사진과 나란히 비교하라는 확인 항목이 함께 나옵니다.",
          },
          {
            title: "행사 포스터에 날짜 넣기",
            input: "포스터·행사 키비주얼 · 주제: 겨울밤 야외 재즈 공연 · 미니멀 · 색 #0F1B45, #F4E846 · 넣을 문구 두 줄: 겨울밤 재즈 / 12월 27일 토요일 저녁 7시",
            result: "색: #0F1B45, #F4E846 위주로 쓰고 다른 색은 줄여 주세요. 이어서 두 문구를 따옴표로 한 줄씩 넣고 다른 글자는 넣지 말라는 지시가 붙습니다.",
            note: "문구와 색을 함께 넣으면 철자 대조와 명도대비 확인이 확인 목록에 추가됩니다.",
          },
        ],
        limitations: [
          "이 도구는 프롬프트 문장만 만듭니다. 이미지를 직접 만들지 않으며, 같은 프롬프트라도 AI 서비스와 시점에 따라 결과가 다릅니다.",
          "AI가 비율·픽셀 크기를 정확히 지키지 않을 수 있습니다. 정확한 크기가 필요하면 생성 후 사진 크기 조절·자르기로 맞추세요.",
          "문구를 철자 그대로 넣으라고 지시해도 한글·숫자가 틀리게 나올 수 있습니다. 최종 문구는 디자인 도구에서 다시 얹는 것이 안전합니다.",
          "다른 사람의 얼굴·상표·작품을 닮게 만드는 용도로는 쓰지 마세요. 사용 전 권리와 사실 관계는 직접 확인해야 합니다.",
        ],
      },
      en: {
        card: "Pick a use, style and aspect ratio to get a prompt for any image AI, plus a checklist for reviewing the result.",
        description:
          "Build a prompt for ChatGPT and other image AIs by picking a use, style and aspect ratio. Exact on-image text, follow-up edits and a review checklist are included.",
        howItWorks: [
          "Use: choose a use such as product ad photo, poster or logo concepts",
          "Subject: describe what to draw in one sentence and fill in where it is used",
          "Style, composition and ratio: check the defaults and change them if needed",
          "Text to include: write each phrase on its own line, or leave it empty",
          "Your prompt: copy and paste it, then use the follow-up edits and checklist",
        ],
        aeo: {
          what: "An Image Prompt Generator assembles a prompt for ChatGPT and other image AIs from the use, subject, style, composition and aspect ratio you pick, in a fixed order. It calls no AI and only writes the text on this page, along with a review checklist and follow-up edits that change one thing at a time.",
          who: "It is for solo business owners, marketers and other non-designers who have to make product photos, event posters, video thumbnails or carousel covers themselves.",
          how: "Each use has a preset request, style descriptions, a default composition and an aspect ratio. Your input is added to build labeled lines in this order: request, subject, used for, audience, style, composition, colors, aspect ratio, text, reference image, avoid. With text it adds an instruction to keep the exact spelling; without text it says to add no letters at all.",
          why: "Image AIs give steadier results when the request spells out the use, ratio, text and things to avoid, and writing all of those every time without missing one is tedious.",
        },
        guide: [
          {
            heading: "Six things a good image request covers",
            body: [
              "Requests that give uneven results usually say only what to draw. Adding where it will be used, who will see it, the look (style), where the subject sits (composition), the aspect ratio and what to leave out cuts down how much the AI has to guess. This tool writes those items as labeled lines in the same order every time so none are missed.",
              "Describe style in visible terms such as lighting, background and texture rather than words like \"nice\". Picking a style adds a concrete description such as \"soft box lighting and a natural contact shadow\".",
            ],
          },
          {
            heading: "Give exact text, or none at all",
            body: [
              "Image AIs often misspell words, numbers and logos. If the image needs text, write each phrase on its own line; the prompt then says to include only that text with the exact spelling. Leave it empty and the prompt says to add no letters, numbers or logos, which keeps stray text out.",
              "Even so, the most accurate way to set final text is to bring the generated image into a design tool and add the text there. Check dates, prices and phone numbers character by character.",
            ],
          },
          {
            heading: "Change one or two things at a time",
            body: [
              "If you ask the AI to change composition, background, lighting and text all at once, the parts you liked tend to change too. The follow-up edits under the result each keep everything else and change only the background, the lighting, the text or the ratio.",
              "For subjects whose shape must stay exact, such as products, people and logos, attach the original photo. Turning on \"I will attach a reference image\" adds a line telling the AI to keep the shape, colors and label of the attached subject.",
            ],
          },
        ],
        examples: [
          {
            title: "A product photo for an online store",
            input: "Product ad photo · Subject: a cold brew coffee in a glass bottle · Used for: the top of an online store product page · Studio shot · Three-quarter angle · 4:5 · Reference image on",
            result: "A 9-line prompt that opens with \"Create one product advertising photo.\", describes studio lighting, sets Aspect ratio: 4:5 portrait (1080×1350px), says to add no text, keeps the attached product's shape, colors and label, and ends with Avoid: changes to the product's real shape or label, watermarks",
            note: "The checklist then asks you to compare the product's shape, label and color side by side with the original photo.",
          },
          {
            title: "Putting a date on an event poster",
            input: "Poster or event visual · Subject: an outdoor jazz concert on a winter night · Minimal · Colors #0F1B45, #F4E846 · Two lines of text: Winter Night Jazz / Saturday, December 27, 7 PM",
            result: "Colors: build the palette around #0F1B45, #F4E846 and keep other colors to a minimum. The two phrases follow in quotes, one per line, with an instruction to add no other text.",
            note: "With both text and colors, a spelling check and a contrast check are added to the checklist.",
          },
        ],
        limitations: [
          "This tool only writes the prompt. It does not make images, and the same prompt gives different results across AI services and over time.",
          "Image AIs may not keep the exact aspect ratio or pixel size. If you need an exact size, fit the image afterwards with Resize and Crop Image.",
          "Even with an instruction to keep the exact spelling, letters and numbers can come out wrong. Setting the final text in a design tool is safer.",
          "Do not use it to imitate other people's faces, trademarks or artwork. Check rights and facts yourself before using the result.",
        ],
      },
    },
    faq: {
      ko: [
        {
          question: "이 도구가 이미지를 직접 만들어 주나요?",
          answer:
            "아니요. 이미지 생성 AI에 붙여 넣을 프롬프트 문장만 만듭니다. 완성 프롬프트를 복사해 ChatGPT처럼 이미지를 만들 수 있는 AI 서비스에 붙여 넣으세요. 이 화면은 AI를 부르지 않으므로 가입이나 사용량 제한이 없습니다.",
        },
        {
          question: "한국어와 영어 프롬프트 중 무엇을 써야 하나요?",
          answer:
            "최근 이미지 AI는 한국어 요청도 잘 이해합니다. 결과가 기대와 다르면 프롬프트 언어를 English로 바꿔 같은 내용을 영어로 요청해 보세요. 넣을 문구는 어느 언어를 골라도 입력한 그대로 들어갑니다.",
        },
        {
          question: "이미지에 들어간 한글이 깨지거나 틀려요.",
          answer:
            "이미지 AI는 글자를 그림처럼 그리기 때문에 한글·숫자를 틀리게 그리는 일이 잦습니다. 결과 아래 '글자만 고쳐 달라'는 수정 요청을 붙여 넣어 보고, 그래도 틀리면 넣을 문구를 비워 글자 없는 이미지를 만든 뒤 디자인 도구에서 글자를 얹으세요.",
        },
        {
          question: "비율을 골랐는데 다른 크기로 나와요.",
          answer:
            "AI 서비스마다 지원하는 비율이 정해져 있어 가장 가까운 비율로 만들기도 합니다. 결과를 사진 크기 조절·자르기에서 원하는 픽셀 크기로 맞추세요. 구도에서 '문구 자리 비우기'나 넓은 장면을 고르면 잘라 낼 여유가 생깁니다.",
        },
        {
          question: "만든 이미지를 광고나 상품 페이지에 써도 되나요?",
          answer:
            "쓰는 AI 서비스의 이용 약관과 해당 광고 매체의 규정을 따라야 합니다. 다른 사람의 얼굴·상표·작품을 닮게 만들거나, 실제와 다른 제품 효과·후기·인증을 보여 주는 이미지는 쓰지 마세요.",
        },
        {
          question: "입력한 내용이 어딘가에 저장되나요?",
          answer:
            "아니요. 프롬프트는 이 화면에서 바로 조립되고, 입력한 주제·문구는 이 기기 밖으로 나가지 않으며 페이지를 닫으면 사라집니다. 방문 통계에도 입력 내용은 담기지 않습니다.",
        },
      ],
      en: [
        {
          question: "Does this tool make the image?",
          answer:
            "No. It writes the prompt you paste into an image AI. Copy your prompt into an AI service that can make images, such as ChatGPT. This page calls no AI, so there is no sign-up or usage limit.",
        },
        {
          question: "Should I use a Korean or an English prompt?",
          answer:
            "Recent image AIs understand both. If the result is not what you expected, switch the prompt language and try the same request in the other language. Your text to include goes in exactly as typed either way.",
        },
        {
          question: "The text in the image is wrong or garbled.",
          answer:
            "Image AIs draw letters as shapes, so they often get words and numbers wrong. Paste the follow-up edit that corrects only the text; if it is still wrong, leave the text field empty to get an image without text and add the text in a design tool.",
        },
        {
          question: "I picked a ratio but got a different size.",
          answer:
            "Each AI service supports a fixed set of ratios and may use the closest one. Fit the result to the exact pixel size with Resize and Crop Image. Choosing Space for text or Wide scene as the composition leaves room to crop.",
        },
        {
          question: "Can I use the image in ads or on a product page?",
          answer:
            "Follow the terms of the AI service you use and the rules of the ad platform. Do not make images that imitate other people's faces, trademarks or artwork, or that show product effects, reviews or certifications that are not real.",
        },
        {
          question: "Is anything I enter saved anywhere?",
          answer:
            "No. The prompt is assembled on this page, the subject and text you enter stay on this device, and they are gone when you close the page. Visitor analytics carries none of what you enter.",
        },
      ],
    },
    og: {
      ko: { title: "이미지 프롬프트 생성기", subtitle: "용도만 고르면 이미지 AI에 붙여 넣을 프롬프트 완성" },
      en: { title: "Image Prompt Generator", subtitle: "Pick a use and get a prompt for any image AI" },
    },
  },

  // ── QR 코드 (qr) ────────────────────
  // QR 도구 2종 (생성기 ↔ 읽기 공통 탭)
  {
    slug: "qr-code-generator",
    layout: "canvas",
    category: "qr",
    actions: ["generate"],
    searchTerms: {
      ko: ["QR코드 만들기", "큐알코드 만들기", "QR코드 생성", "무료 QR코드 만들기", "링크 QR 만들기", "청첩장 QR코드", "하트 QR코드", "명함 QR 코드", "메뉴판 QR", "유효기간 없는 QR코드"],
      en: ["qr code generator", "make a QR code for a link", "free qr code generator", "qr code generator no expiration", "QR code for business card", "heart qr code"],
    },
    ready: true,
    indexable: true,
    name: { ko: "QR 코드 생성기", en: "QR Code Generator" },
    relatedTools: ["qr-code-reader", "open-graph-preview", "pdf-tools"],
    seo: {
      ko: {
        title: "QR코드 만들기 | 유효기간 없는 QR, 하트 모양·SVG까지",
        description:
          "링크만 붙여 넣으면 청첩장·메뉴판·명함용 QR코드를 바로 만듭니다. 하트·아치 모양과 색을 골라 PNG·SVG로 받고, 유효기간이 없습니다.",
        keywords: ["QR코드 만들기", "QR 코드 생성기", "큐알코드 만들기", "QR코드 생성", "무료 QR코드 만들기", "링크 QR 코드", "유효기간 없는 QR코드", "QR 코드 PNG", "QR 코드 SVG", "하트 QR 코드", "디자인 QR", "청첩장 QR 코드", "QR 코드 모양", "QR 코드 색상 변경", "링크 QR코드 만들기"],
      },
      en: {
        title: "Free QR Code Generator | No Expiration, Heart Shapes, SVG",
        description:
          "Turn a link into a QR code, choose a heart, arch, rounded or square shape, and download PNG or SVG. It never expires and your link stays on this device.",
        keywords: ["QR code generator", "free qr code generator", "qr code generator no expiration", "qr code that does not expire", "qr code generator no sign up", "custom QR code", "QR code PNG", "QR code SVG", "qr code generator svg", "colored QR code", "heart QR code", "heart shaped QR code", "QR code shape"],
      },
    },
    content: {
      ko: {
        card: "링크를 QR 코드로 만들고 모양과 색을 골라 PNG·SVG로 내려받습니다.",
        description:
          "링크만 붙여 넣으면 청첩장·메뉴판·명함용 QR코드를 바로 만듭니다. 하트·아치 모양과 색을 골라 PNG·SVG로 받고, 유효기간이 없습니다.",
        howItWorks: [
          "링크 (URL): QR로 열릴 주소를 붙여 넣기",
          "인식 품질: 일반·높음·최고 중 고르기 (아치형·하트형은 최고로 고정)",
          "모양과 색상: 모양, QR 색상, 배경 색상 정하기",
          "다운로드: 인식 확인 알림을 본 뒤 PNG 또는 SVG로 받기",
        ],
        aeo: {
          what: "QR 코드 생성기는 링크를 QR 코드로 만들고 모양과 색을 골라 PNG·SVG로 내려받는 도구입니다. 링크를 QR 안에 그대로 담아 유효기간이 없고, 만든 QR은 이 기기에서 다시 읽어 인식되는지 확인합니다.",
          who: "메뉴판·포스터·명함·청첩장 같은 인쇄물이나 발표 자료에 웹페이지 링크를 넣어야 하는 사람에게 맞습니다.",
          how: "입력한 링크로 QR 코어를 만들고, 아치형·하트형은 그 코어 둘레에 장식 셀을 더해 모양을 냅니다. 완성한 이미지를 이 기기에서 다시 판독해 링크가 그대로 읽히는지 확인합니다.",
          why: "가입이나 구독 없이 유효기간 없는 QR을 만들 수 있고, 아직 공개하지 않은 링크도 이 기기 밖으로 보내지 않습니다.",
        },
        guide: [
          {
            heading: "QR 코드는 어디에 쓰나요",
            body: [
              "QR 코드는 링크를 휴대폰 카메라로 바로 열 수 있게 바꾼 사각형 코드입니다. 명함이나 전단지에 주소를 적으면 보는 사람이 한 글자씩 입력해야 하지만, QR 코드는 카메라를 갖다 대면 페이지가 열립니다. 그래서 매장 메뉴판, 행사 안내, 제품 포장, 청첩장, 발표 슬라이드처럼 종이나 화면에서 웹페이지로 이어지는 자리에 씁니다.",
              "이 생성기는 링크를 입력하는 대로 QR 코드를 그리고, 인식 품질·모양·색을 바꾸면 미리보기도 바로 바뀝니다. 인쇄용은 크기를 키워도 깨지지 않는 SVG로, 화면·문서용은 512~2048px PNG로 내려받습니다.",
            ],
          },
          {
            heading: "모양을 꾸밀수록 인식은 어려워집니다",
            body: [
              "QR 코드는 색을 바꾸거나 모양을 꾸밀 수 있지만, 지나치면 카메라가 코드를 읽지 못합니다. 코드의 어두운 점과 밝은 배경 사이에 명암 대비가 충분해야 하고, 코드 둘레에 빈 여백(콰이어트 존)이 남아 있어야 합니다. 배경을 코드 색과 비슷하게 두거나 여백을 잘라내면 인식이 실패합니다.",
              "아치형·하트형은 읽히는 QR 코어를 그대로 두고 둘레에만 장식을 더하며, 인식 품질을 최고로 고정합니다. 인식 품질이 높을수록 코드 일부가 장식이나 로고에 가려져도 내용을 복원할 수 있습니다. 이 기기에서 판독을 확인했더라도 인쇄 전에는 실제 휴대폰으로 읽어 보세요.",
            ],
          },
          {
            heading: "입력한 링크는 이 기기 밖으로 나가지 않습니다",
            body: [
              "QR 코드에는 초대 링크나 아직 공개하지 않은 페이지 주소가 담기기도 합니다. 이 생성기는 QR 이미지를 만들고 판독을 확인하는 과정을 모두 이 기기 안에서 처리하며, 입력한 링크를 Kitfolio 서버로 보내거나 저장하지 않습니다.",
              "여기서 만든 QR 코드는 입력한 주소를 직접 담습니다. 중간에 거치는 단축 주소 서비스가 없으니 그 서비스가 사라지거나 구독이 끝나 코드가 멈출 일이 없고, 연결된 페이지가 살아 있는 한 계속 열립니다.",
            ],
          },
        ],
        examples: [
          {
            title: "매장 테이블에 둘 메뉴판 QR",
            input: "메뉴 페이지 링크 · 인식 품질 최고 · SVG 다운로드",
            result: "인쇄해도 깨지지 않는 벡터 QR 파일",
            note: "인쇄물에는 SVG를 쓰세요. PNG는 크게 확대하면 가장자리가 흐려져 인식이 떨어질 수 있습니다. 인식 품질 최고(오류 복원 H)는 코드의 약 30%가 가려져도 읽히므로, 지문이나 음식물이 묻기 쉬운 테이블 QR에 맞습니다.",
          },
          {
            title: "명함에 넣을 작은 QR",
            input: "짧은 링크 · 둘레 여백 유지 · 2cm 이상 크기로 배치",
            result: "명함 크기에서도 읽히는 QR",
            note: "링크가 길수록 점이 촘촘해져 작게 인쇄하면 읽히지 않습니다. 명함처럼 작은 지면에는 짧은 주소를 먼저 만든 뒤 QR로 바꾸세요.",
          },
          {
            title: "브랜드 색을 입힌 QR",
            input: "QR 색상 #20436E · 배경 색상 #FFFFFF",
            result: "브랜드 색을 입히고도 읽히는 QR",
            note: "QR 색상은 배경보다 어둡게 두세요. 밝은 점에 어두운 배경을 쓰면 읽지 못하는 스캐너가 있고, 대비가 낮으면 카메라가 점을 구분하지 못합니다. 색을 바꾼 뒤에는 실제 휴대폰으로 읽어 보세요.",
          },
        ],
        limitations: [
          "http·https 링크만 QR로 만듭니다. 와이파이 접속 정보, 연락처, 일반 텍스트를 담은 QR은 만들 수 없습니다.",
          "QR 코드에는 링크가 그대로 들어가므로 만든 뒤에 연결 주소를 바꿀 수 없습니다. 나중에 주소가 바뀔 수 있다면 목적지를 바꿀 수 있는 단축 주소를 먼저 만들고 그 주소로 QR을 만드세요.",
          "QR 색상이 배경보다 밝거나 대비가 낮으면 읽히지 않을 수 있습니다. 그라데이션이나 사진 위에 얹는 디자인도 인식을 크게 떨어뜨립니다.",
          "코드 둘레 여백(콰이어트 존)을 잘라내면 인식이 실패합니다. 다른 그래픽과 붙여 배치할 때 여백을 남겨 두세요.",
          "링크가 길수록 점이 촘촘해져 같은 크기에서 읽기 어려워집니다. 링크는 2,048자까지 넣을 수 있고, 길다면 인쇄 크기를 키우거나 짧은 주소를 쓰세요.",
          "인식 여부는 카메라, 조명, 인쇄 품질에 따라 달라집니다. 많이 인쇄하기 전에 여러 휴대폰으로 읽어 보세요.",
        ],
      },
      en: {
        card: "Turn a link into a QR code, pick its shape and colors, and download PNG or SVG.",
        description:
          "Turn a link into a QR code, choose a heart, arch, rounded or square shape, and download PNG or SVG. It never expires and your link stays on this device.",
        howItWorks: [
          "Link (URL): paste the address the code should open",
          "Recognition quality: choose Normal, High or Maximum (arch and heart are fixed to Maximum)",
          "Shape and colors: set the shape, QR color and background color",
          "Download: once the verified message appears, save as PNG or SVG",
        ],
        aeo: {
          what: "The QR Code Generator turns a link into a QR code with the shape and colors you choose, ready to download as PNG or SVG. The link is written into the code itself, so it never expires, and each code is read back on this device to confirm it scans.",
          who: "It suits anyone putting a web link on a menu, poster, business card, invitation or slide.",
          how: "It builds a QR core from your link and, for arch and heart, adds decorative cells around that core. It then reads the finished image back on this device to confirm the link decodes unchanged.",
          why: "You get a QR code that never expires without signing up or subscribing, and links you have not published yet stay on this device.",
        },
        guide: [
          {
            heading: "What QR codes are for",
            body: [
              "A QR code is a square pattern that lets a phone camera open a link in one step. Print a web address on a business card or flyer and people have to type it out; a QR code opens the page when they point their camera at it. That is why you see them wherever paper or a screen leads to a web page: store menus, event signs, product packaging, wedding invitations, presentation slides.",
              "This generator draws the code as you type the link, and the preview changes as soon as you adjust recognition quality, shape or colors. Download SVG for print, since it stays sharp at any size, or a 512 to 2048 px PNG for screens and documents.",
            ],
          },
          {
            heading: "More decoration makes a code harder to scan",
            body: [
              "You can recolor and decorate a QR code, but overdo it and cameras stop reading it. The dark dots need enough contrast against a light background, and an empty margin (the quiet zone) has to stay around the code. A background close to the code color, or a cropped margin, makes scanning fail.",
              "Arch and heart keep the readable QR core intact, add decoration only around it, and fix recognition quality at Maximum. Higher recognition quality means the code can still be read when part of it is covered by decoration or a logo. Even after the check on this device, scan the code with a real phone before printing.",
            ],
          },
          {
            heading: "Your link stays on this device",
            body: [
              "A QR code sometimes carries a private invite or a page you have not published yet. This generator creates the image and checks that it scans entirely on this device, and it does not send the link to Kitfolio servers or save it.",
              "The codes made here hold your address directly. No short-link service sits in between, so there is no service that can shut down or subscription that can lapse and stop the code; it keeps opening as long as the linked page is online.",
            ],
          },
        ],
        examples: [
          {
            title: "A menu QR for restaurant tables",
            input: "Menu page link · recognition quality Maximum · download as SVG",
            result: "A vector QR file that stays sharp in print",
            note: "Use SVG for print. A PNG blown up large gets soft edges and can scan less reliably. Maximum quality (error correction level H) still reads with roughly 30% of the code covered, which suits table codes that pick up fingerprints and spills.",
          },
          {
            title: "A small QR for a business card",
            input: "A short link · quiet zone kept · printed at least 2 cm across",
            result: "A code that still scans at business-card size",
            note: "Longer links pack the dots more densely and fail at small print sizes. For a small card, shorten the address first and then make the code.",
          },
          {
            title: "A QR in brand colors",
            input: "QR color #20436E · background color #FFFFFF",
            result: "A branded code that still scans",
            note: "Keep the QR color darker than the background. Some scanners cannot read light dots on a dark background, and low contrast stops the camera telling the dots apart. After changing colors, test with a real phone.",
          },
        ],
        limitations: [
          "Only http and https links can be turned into a code. Wi-Fi credentials, contact cards and plain text are not supported.",
          "A QR code holds its link literally, so the destination cannot change after you make it. If the address might move, first create a short link you can redirect and make the code from that.",
          "Codes may not scan when the QR color is lighter than the background or the contrast is low. Gradients and photos behind the dots hurt scanning badly.",
          "Cropping the quiet zone around the code breaks scanning. Leave the margin when placing the code tight against other graphics.",
          "Longer links mean denser dots, which are harder to read at the same size. Links can be up to 2,048 characters; for long ones, print larger or use a short link.",
          "Whether a scan works depends on the camera, lighting and print quality. Test on several phones before a large print run.",
        ],
      },
    },
    faq: {
      ko: [
        {
          question: "입력한 링크가 어딘가에 저장되나요?",
          answer:
            "아니요. QR 이미지를 만들고 판독을 확인하는 과정은 모두 이 기기 안에서 이루어지며, 입력한 링크를 Kitfolio 서버로 보내거나 저장하지 않습니다. 사이트 방문 통계(Google Analytics)에도 입력한 링크는 담기지 않습니다.",
        },
        {
          question: "QR 코드의 인식 품질은 무엇인가요?",
          answer:
            "QR 코드 일부가 가려지거나 손상됐을 때 내용을 복원하는 오류 복원 수준입니다. 일반, 높음, 최고 순으로 더 많이 가려져도 읽히지만 점이 촘촘해집니다. 색이나 모양을 바꿨다면 높음이나 최고를 고르세요.",
        },
        {
          question: "하트형·아치형 QR은 무엇인가요?",
          answer:
            "읽히는 QR 코어를 그대로 두고 둘레에 장식 셀을 더해 하트나 아치 모양을 낸 QR입니다. 잘 읽히도록 인식 품질은 최고로 고정됩니다. 그래도 링크와 모양 조합에 따라 읽기 어려울 수 있으니 인쇄 전에 휴대폰 카메라로 꼭 읽어 보고, 기본 QR보다 조금 크게(약 3cm 이상) 인쇄하세요.",
        },
        {
          question: "PNG와 SVG 중 어떤 형식으로 받아야 하나요?",
          answer:
            "웹페이지나 문서에 넣을 때는 PNG가 편하고, 인쇄물이나 디자인 작업에는 확대해도 선명한 SVG가 맞습니다. PNG는 512·1024·2048px 중에서 해상도를 고를 수 있습니다.",
        },
        {
          question: "여기서 만든 QR 코드는 유효기간이 있나요?",
          answer:
            "없습니다. 링크가 QR 패턴 안에 그대로 들어가고 중간에 단축 주소나 리디렉션을 거치지 않아, 만료될 계정이나 구독이 없습니다. 연결된 페이지가 살아 있는 한 계속 읽힙니다. 대신 나중에 연결 주소를 바꿀 수 없으니, 다른 주소가 필요하면 QR 코드를 새로 만드세요.",
        },
        {
          question: "와이파이 QR코드도 만들 수 있나요?",
          answer:
            "아니요. 이 생성기는 http나 https로 시작하는 링크만 QR로 만듭니다. 와이파이 이름과 비밀번호, 연락처, 일반 텍스트를 담는 QR은 지원하지 않습니다.",
        },
        {
          question: "만든 QR 코드가 모든 휴대폰에서 읽히나요?",
          answer:
            "이 기기에서 한 번 다시 읽어 확인하지만, 모든 카메라와 환경에서 읽힌다고 보장하지는 않습니다. 인쇄물이나 실제로 보여 줄 화면에서 여러 휴대폰으로 읽어 보세요.",
        },
      ],
      en: [
        {
          question: "Is the link I enter stored anywhere?",
          answer:
            "No. Creating the QR image and checking that it scans both happen on this device, and the link is not sent to Kitfolio servers or saved. Site analytics (Google Analytics) does not receive the link either.",
        },
        {
          question: "What does recognition quality mean?",
          answer:
            "It is the error correction level: how much of the code can be covered or damaged and still be recovered. Normal, High and Maximum tolerate progressively more damage but pack the dots more densely. If you changed the colors or shape, choose High or Maximum.",
        },
        {
          question: "What are the heart and arch QR shapes?",
          answer:
            "They keep the readable QR core intact and add decorative cells around it to form a heart or arch. Recognition quality is fixed at Maximum so they scan reliably. Some link and shape combinations can still be hard to read, so test with your phone camera before printing, and print them a little larger than a plain code (about 3 cm or more).",
        },
        {
          question: "Should I download PNG or SVG?",
          answer:
            "PNG is convenient for web pages and documents. SVG suits print and design work because it stays sharp when enlarged. For PNG you can choose 512, 1024 or 2048 px.",
        },
        {
          question: "Do QR codes made here expire?",
          answer:
            "No. The link is written directly into the QR pattern, with no short link or redirect in between, so there is no account or subscription that can lapse. The code keeps working as long as the linked page stays online. The trade-off is that you cannot change the destination later; to point somewhere else, make a new code.",
        },
        {
          question: "Can I make a Wi-Fi QR code?",
          answer:
            "No. This generator only encodes links that start with http or https. QR codes for Wi-Fi names and passwords, contact cards or plain text are not supported.",
        },
        {
          question: "Will the QR code work on every phone?",
          answer:
            "The tool reads the code back once on this device, but it cannot guarantee every camera and setting. Test the final code on several phones, on the print or screen where people will scan it.",
        },
      ],
    },
    og: {
      ko: {
        title: "QR 코드 생성기",
        subtitle: "하트·아치 모양과 색을 골라 PNG·SVG로 저장, 유효기간 없음",
      },
      en: {
        title: "QR Code Generator",
        subtitle: "Heart and arch shapes, custom colors, PNG or SVG. Never expires",
      },
    },
  },
  {
    slug: "qr-code-reader",
    layout: "canvas",
    category: "qr",
    actions: ["read"],
    searchTerms: {
      ko: ["QR코드 스캔", "QR코드 읽기", "이미지 QR코드 스캔", "사진으로 QR코드 읽기", "사진 속 QR 읽기", "PC에서 QR코드 읽기", "캡처 QR 읽기", "QR 링크 확인", "카메라로 QR 스캔", "큐알코드 스캔"],
      en: ["scan qr code from image", "qr code reader online", "read QR from image", "read qr code from screenshot", "scan qr code on pc", "scan QR with camera", "check QR link"],
    },
    ready: true,
    indexable: true,
    name: { ko: "QR 코드 읽기", en: "QR Code Reader" },
    relatedTools: ["qr-code-generator", "open-graph-preview", "image-resizer-cropper"],
    seo: {
      ko: {
        title: "QR코드 스캔·읽기 | 사진으로 읽고 열기 전에 주소 확인",
        description:
          "사진·캡처 속 QR코드를 휴대폰 없이 PC에서 스캔합니다. 링크는 자동으로 열지 않고 주소부터 보여 주며, 이미지는 밖으로 나가지 않습니다.",
        keywords: ["QR코드 스캔", "QR코드 읽기", "QR 코드 읽기", "QR 코드 스캔", "이미지 QR코드 스캔", "사진으로 QR코드 읽기", "PC에서 QR코드 읽기", "캡처 QR 읽기", "QR 이미지 인식", "카메라 QR 코드", "QR 링크 확인", "큐알코드 스캔"],
      },
      en: {
        title: "Scan QR Code From Image | Check the Link Before It Opens",
        description:
          "Scan a QR code from a screenshot, photo or camera, no phone app needed. See the full link and domain before anything opens. Images stay on this device.",
        keywords: ["scan qr code from image", "QR code reader", "qr code reader online", "QR code scanner", "read qr code from screenshot", "qr code reader from photo", "scan qr code on pc", "camera QR scanner", "read QR code online"],
      },
    },
    content: {
      ko: {
        card: "사진·캡처 속 QR 코드를 붙여 넣거나 파일로 고르거나 카메라로 읽어 링크와 내용을 확인합니다.",
        description:
          "사진·캡처 속 QR코드를 휴대폰 없이 PC에서 스캔합니다. 링크는 자동으로 열지 않고 주소부터 보여 주며, 이미지는 밖으로 나가지 않습니다.",
        howItWorks: [
          "읽는 방법: 붙여넣기·이미지 파일·카메라 중 고르기",
          "이미지 넣기: 캡처를 붙여 넣거나 파일을 고르면 바로 읽기 (카메라는 QR을 화면 틀에 맞추기)",
          "판독 결과: QR에 담긴 주소나 원문 텍스트와 도메인 확인하기",
          "복사하거나 열기: 주소를 확인한 뒤 복사하거나 링크 열기로 새 탭에서 열기",
        ],
        aeo: {
          what: "QR 코드 읽기는 사진·캡처 이미지나 카메라에 비친 QR 코드를 읽어 담긴 링크와 내용을 보여주는 도구입니다. 링크는 자동으로 열지 않고 주소와 도메인을 먼저 보여주며, 이미지와 카메라 화면은 이 기기 밖으로 나가지 않습니다.",
          who: "휴대폰 없이 PC에서 QR 링크를 열어야 하거나, 메신저로 받은 캡처 속 QR이나 출처를 모르는 포스터의 QR을 열기 전에 확인하려는 사람에게 맞습니다.",
          how: "붙여 넣은 이미지, 고른 파일, 카메라 영상을 이 기기에서 판독하고, 결과가 http·https 주소이면 링크로, 그 밖의 내용은 원문 텍스트로 나눠 보여줍니다.",
          why: "앱을 설치하거나 이미지를 어딘가에 올리지 않고 QR 내용을 확인할 수 있고, 링크를 열기 전에 어디로 가는지 볼 수 있습니다.",
        },
        guide: [
          {
            heading: "QR 코드는 열기 전에 주소부터 확인하세요",
            body: [
              "휴대폰 카메라 앱은 QR을 알아보자마자 링크를 열도록 띄우는 경우가 많아, 어느 도메인으로 가는지 보지 못한 채 누르게 됩니다. 길거리 포스터나 출처를 모르는 전단지에 붙은 QR이라면 열기 전에 주소를 보는 편이 안전합니다.",
              "이 도구는 읽은 주소와 도메인을 먼저 보여주고, 링크 열기 버튼을 직접 눌러야 새 탭이 열립니다. http·https가 아닌 주소에는 열기 버튼을 달지 않고 원문 텍스트로만 보여줍니다. 의심스러우면 열지 말고 복사해서 따로 확인하세요.",
            ],
          },
          {
            heading: "세 가지 읽는 방법: 붙여넣기·이미지 파일·카메라",
            body: [
              "캡처했거나 클립보드에 복사한 QR 이미지는 붙여넣기 탭에서 Ctrl+V(Cmd+V)로 바로 읽고, 저장한 사진이나 메신저로 받은 이미지는 이미지 파일 탭에서 고릅니다. 인쇄물이나 다른 화면에 떠 있는 QR은 카메라 탭에서 읽고, 카메라가 여러 대인 기기에서는 전면·후면을 바꿀 수 있습니다.",
              "세 방법 모두 이미지와 카메라 화면을 이 기기 안에서만 읽고, Kitfolio 서버로 보내거나 저장하지 않습니다. QR을 읽으면 카메라는 바로 꺼집니다.",
            ],
          },
          {
            heading: "링크가 아닌 QR도 읽습니다",
            body: [
              "QR 코드에는 링크 말고도 와이파이 접속 정보, 연락처(vCard), 일반 텍스트가 담길 수 있습니다. 이 도구는 읽은 내용을 원문 그대로 보여주고 복사만 할 수 있게 하며, 와이파이에 자동으로 접속하거나 연락처를 저장하지 않습니다. 내용을 확인한 뒤 어떻게 쓸지는 직접 정하세요.",
            ],
          },
        ],
        examples: [
          {
            title: "출처를 모르는 포스터의 QR 확인",
            input: "길거리 포스터를 카메라 탭으로 읽기",
            result: "읽은 주소와 도메인 표시, 자동으로 열리지 않음",
            note: "도메인이 낯설거나 단축 주소라면 열지 말고, 복사해서 검색해 실제 목적지를 확인한 뒤 정하세요.",
          },
          {
            title: "캡처 이미지 속 QR 읽기",
            input: "회의 자료 캡처를 이미지 파일 탭에서 고르기",
            result: "이미지 속 QR을 찾아 링크나 텍스트로 표시",
            note: "휴대폰으로 다시 찍을 필요 없이, 이미 저장한 캡처나 사진 파일을 그대로 고르면 됩니다.",
          },
          {
            title: "와이파이 공유 QR에서 비밀번호 확인",
            input: "카페나 사무실에 붙은 와이파이 QR 읽기",
            result: "네트워크 이름(SSID)과 비밀번호가 담긴 원문 텍스트",
            note: "QR 자동 연결을 쓸 수 없는 기기에 비밀번호를 직접 입력할 때 씁니다.",
          },
        ],
        limitations: [
          "읽은 링크가 안전한 사이트인지는 검사하지 않습니다. 주소와 도메인, 원문을 보여줄 뿐이고 열지 말지는 직접 판단해야 합니다.",
          "심하게 훼손됐거나 초점이 나간 이미지, QR이 너무 작게 찍힌 이미지는 읽지 못할 수 있습니다. 더 선명하게 다시 찍거나 QR 부분을 크게 잘라 고르세요.",
          "이미지 한 장에 QR 코드가 여러 개 있으면 그중 하나만 읽힐 수 있습니다. 여러 개를 모두 확인하려면 코드별로 잘라서 따로 읽으세요.",
          "이미지는 PNG·JPG·WebP 형식, 20MB 이하만 읽습니다.",
          "카메라는 브라우저의 카메라 권한을 허용해야 켜집니다. 권한을 거부했거나 다른 앱이 카메라를 쓰고 있으면 켜지지 않습니다.",
        ],
      },
      en: {
        card: "Paste a QR image, choose a file or use your camera to see the link or text inside.",
        description:
          "Scan a QR code from a screenshot, photo or camera, no phone app needed. See the full link and domain before anything opens. Images stay on this device.",
        howItWorks: [
          "How to read: choose Paste, Image file or Camera",
          "Add the image: paste a screenshot or choose a file and decoding starts (for the camera, fit the code in the frame)",
          "Decoded result: check the link or text in the code and its domain",
          "Copy or open: after checking the address, copy it or select Open link to open it in a new tab",
        ],
        aeo: {
          what: "The QR Code Reader reads a QR code from a photo, screenshot or camera and shows the link or text inside. Links never open on their own: the address and domain appear first, and images and camera video stay on this device.",
          who: "It suits anyone who needs to open a QR link on a computer without a phone, or check a code from a chat screenshot or an unfamiliar poster before opening it.",
          how: "It decodes a pasted image, chosen file or camera feed on this device, shows http and https results as links, and shows anything else as plain text.",
          why: "You can see what a QR code contains without installing an app or uploading the image anywhere, and you see where a link goes before you open it.",
        },
        guide: [
          {
            heading: "Check the address before you open a QR code",
            body: [
              "Phone camera apps often offer to open a link the moment they recognize a QR code, so you tap through without seeing which domain you are going to. For a code on a street poster or a flyer from an unknown source, it is safer to see the address first.",
              "This tool shows the decoded address and domain first, and a new tab opens only when you select Open link yourself. Anything that is not an http or https address gets no open button and appears only as text. If it looks suspicious, copy it and check it separately instead of opening it.",
            ],
          },
          {
            heading: "Three ways to read: paste, image file or camera",
            body: [
              "A QR image you captured or copied to the clipboard reads straight away with Ctrl+V (Cmd+V) on the Paste tab; a saved photo or an image someone sent you goes through the Image file tab. For a code printed or shown on another screen, use the Camera tab, and on devices with more than one camera you can switch between front and back.",
              "All three read the image or camera view on this device only and never send it to Kitfolio servers or save it. The camera turns off as soon as a code is read.",
            ],
          },
          {
            heading: "It reads QR codes that are not links too",
            body: [
              "A QR code can hold more than a link: Wi-Fi credentials, a contact card (vCard) or plain text. This tool shows the decoded content exactly as it is and lets you copy it, but it does not join a Wi-Fi network or save a contact. What you do with the content is up to you.",
            ],
          },
        ],
        examples: [
          {
            title: "Checking a QR on an unfamiliar poster",
            input: "Reading a street poster with the Camera tab",
            result: "The decoded address and domain are shown; nothing opens automatically",
            note: "If the domain is unfamiliar or it is a short link, leave it unopened, or copy it and search for it to confirm the real destination before deciding.",
          },
          {
            title: "Reading a QR inside a screenshot",
            input: "Choosing a screenshot of meeting slides on the Image file tab",
            result: "Finds the QR in the image and shows it as a link or text",
            note: "No need to photograph it again with a phone: choose the screenshot or photo you already saved.",
          },
          {
            title: "Getting a password from a Wi-Fi sharing QR",
            input: "Reading a Wi-Fi QR posted at a café or office",
            result: "Plain text with the network name (SSID) and password",
            note: "Useful when you need to type the password into a device that cannot join from a QR code.",
          },
        ],
        limitations: [
          "It does not check whether a decoded link is safe. It shows the address, domain and raw content, and the decision to open it is yours.",
          "Badly damaged, out-of-focus images, or images where the QR is very small, may not decode. Take a sharper photo or crop the QR larger and choose it again.",
          "If one image contains several QR codes, only one of them may be read. To check each one, crop them apart and read them separately.",
          "Images must be PNG, JPG or WebP and 20 MB or smaller.",
          "The camera starts only after you allow camera access in the browser. It will not start if permission was denied or another app is using the camera.",
        ],
      },
    },
    faq: {
      ko: [
        {
          question: "고른 이미지나 카메라 화면이 어딘가에 저장되나요?",
          answer:
            "아니요. 이미지 판독과 카메라 스캔은 모두 이 기기 안에서 이루어지며, 이미지와 카메라 화면을 Kitfolio 서버로 보내거나 저장하지 않습니다. 사이트 방문 통계(Google Analytics)에도 이미지나 읽은 내용은 담기지 않습니다.",
        },
        {
          question: "휴대폰 없이 PC에서 QR코드를 읽을 수 있나요?",
          answer:
            "네. 메신저나 메일로 받은 QR을 캡처해 붙여넣기 탭에 붙여 넣거나, 저장한 이미지를 이미지 파일 탭에서 고르면 됩니다. 노트북 카메라가 있다면 카메라 탭으로 화면 앞의 QR도 읽을 수 있습니다.",
        },
        {
          question: "클립보드에 복사한 QR 이미지는 어떻게 읽나요?",
          answer:
            "붙여넣기 탭을 고르고 Ctrl+V(Mac은 Cmd+V)를 누르세요. 브라우저가 지원하면 클립보드에서 이미지 가져오기 버튼도 보이며, 이 버튼을 누르면 브라우저가 클립보드 접근을 허용할지 물을 수 있습니다.",
        },
        {
          question: "카메라가 켜지지 않는 이유는 무엇인가요?",
          answer:
            "카메라를 쓰려면 브라우저에서 카메라 권한을 허용해야 합니다. 권한을 거부했거나 다른 앱이 카메라를 쓰고 있으면 켜지지 않습니다. 그럴 때는 QR을 사진으로 찍어 이미지 파일 탭에서 고르세요.",
        },
        {
          question: "QR 코드에 링크가 있으면 바로 열리나요?",
          answer:
            "아니요. 읽은 주소와 도메인을 먼저 보여주고, 링크 열기 버튼을 눌렀을 때만 새 탭으로 엽니다. http·https가 아닌 주소는 열기 버튼 없이 텍스트로만 보여줍니다.",
        },
        {
          question: "링크가 아닌 QR 코드도 읽을 수 있나요?",
          answer:
            "네. 일반 텍스트, 와이파이 설정 문자열, 연락처 데이터도 원문 그대로 보여주고 복사할 수 있습니다. 와이파이 접속이나 연락처 저장 같은 동작은 하지 않습니다.",
        },
      ],
      en: [
        {
          question: "Are my images or camera video stored anywhere?",
          answer:
            "No. Image decoding and camera scanning both happen on this device, and images and camera video are not sent to Kitfolio servers or saved. Site analytics (Google Analytics) does not receive the images or the decoded content either.",
        },
        {
          question: "Can I read a QR code on a computer without a phone?",
          answer:
            "Yes. Take a screenshot of a QR code you received by chat or email and paste it on the Paste tab, or choose a saved image on the Image file tab. If your laptop has a camera, the Camera tab can read a code held in front of it.",
        },
        {
          question: "How do I read a QR image copied to the clipboard?",
          answer:
            "Choose the Paste tab and press Ctrl+V (Cmd+V on a Mac). If your browser supports it, a Read image from clipboard button also appears; selecting it may prompt the browser to ask for clipboard access.",
        },
        {
          question: "Why does the camera not start?",
          answer:
            "The camera needs permission in your browser. It will not start if permission was denied or another app is using the camera. In that case, take a photo of the QR code and choose it on the Image file tab.",
        },
        {
          question: "Does a link in the QR code open automatically?",
          answer:
            "No. The decoded address and domain appear first, and the link opens in a new tab only after you select Open link. Anything that is not an http or https address appears as text with no open button.",
        },
        {
          question: "Can it read QR codes that are not links?",
          answer:
            "Yes. Plain text, Wi-Fi configuration strings and contact data are shown as they are and can be copied. The tool does not join networks or save contacts.",
        },
      ],
    },
    og: {
      ko: {
        title: "QR 코드 읽기",
        subtitle: "사진·캡처·카메라로 QR을 읽고 열기 전에 주소 확인",
      },
      en: {
        title: "QR Code Reader",
        subtitle: "Read a QR from a photo, screenshot or camera and check the link first",
      },
    },
  },

  // ── 날짜·시간 (date-time) ────────────────────
  {
    slug: "kst-utc-converter",
    layout: "ide",
    category: "date-time",
    actions: ["convert"],
    searchTerms: {
      ko: ["UTC 한국시간", "UTC 한국시간 변환", "KST UTC 변환", "UTC 시간 변환", "한국 시간으로 바꾸기", "서버 로그 시간 변환", "UTC 9시간 차이"],
      en: ["utc to kst", "kst to utc", "convert UTC to Korea time", "server log time to KST"],
    },
    scope: { ko: "UTC+09:00 고정", en: "Fixed UTC+09:00" },
    ready: true,
    // 2026-10-20 추가: 게이트 구조는 갖췄지만 배포 후 노출을 보고 승격한다.
    indexable: false,
    verifiedAt: KST_UTC_VERIFIED_AT,
    name: { ko: "KST UTC 변환기", en: "KST ↔ UTC Converter" },
    relatedTools: ["slack-timestamp-converter", "lunar-solar-converter", "json-formatter"],
    seo: {
      ko: {
        title: "UTC 한국시간 변환 (KST) | 날짜 바뀜 표시·언어별 코드까지",
        description:
          "UTC 시각을 한국 시간(KST)으로, 그 반대로도 바꾸고 날짜가 넘어가는지 보여 줍니다. 6개 언어의 변환 코드도 복사합니다.",
        keywords: [
          "UTC 한국시간 변환",
          "KST UTC 변환",
          "UTC KST 변환",
          "한국 시간 UTC 변환",
          "UTC 한국시간",
          "KST 변환기",
          "UTC 9시간",
          "ISO 8601 변환",
          "시간대 변환 코드",
        ],
      },
      en: {
        title: "UTC to KST Converter (Korea Time) | Day Change and Code",
        description:
          "Convert UTC to Korea time (KST) and back. Paste a log or API time to see the result, its ISO 8601 form and any date change, plus code in six languages.",
        keywords: ["kst to utc", "utc to kst", "korea time to utc", "kst converter", "korea standard time", "utc+9", "iso 8601 converter", "timezone conversion code", "seoul time to utc", "korea time zone converter"],
      },
    },
    content: {
      ko: {
        card: "UTC와 한국 시간을 서로 바꾸고, 날짜가 넘어가는지와 언어별 변환 코드를 함께 보여 줍니다.",
        description:
          "UTC 시각을 한국 시간(KST)으로, 그 반대로도 바꾸고 날짜가 넘어가는지 보여 줍니다. 6개 언어의 변환 코드도 복사합니다.",
        howItWorks: ["변환 방향: UTC → KST 또는 KST → UTC 선택", "날짜·시간: 로그나 API의 시각 붙여 넣기", "변환 결과: 바뀐 시각과 날짜 변화 확인", "언어별 변환 코드: 함수나 전체 예제 복사"],
        aeo: {
          what: "KST UTC 변환기는 UTC 시각을 한국 표준시(KST, UTC+09:00)로, 한국 시간을 UTC로 바꾸고 날짜가 하루 넘어가는지 함께 보여 주는 도구입니다. 같은 변환을 JavaScript·TypeScript·Python·Java·Go·C# 함수 코드로도 복사할 수 있습니다.",
          who: "API 응답·DB 값·서버 로그의 UTC 시각을 한국 시간으로 확인해야 하는 개발자·QA·PM을 위한 도구입니다.",
          how: "입력 시간대를 고르고 날짜·시간이나 ISO 8601 문자열을 넣으면 9시간을 더하거나 빼서 결과 시각, ISO 형식, 날짜가 바뀌는지를 바로 보여주고, 그 값을 넣은 호출 예제와 예상 출력을 코드로 생성합니다.",
          why: "9시간 차이를 머릿속으로 계산하다가 날짜가 바뀌는 구간에서 하루를 틀리는 실수를 막고, 확인한 결과를 그대로 코드에 옮길 수 있기 때문입니다.",
        },
        guide: [
          {
            heading: "KST는 UTC보다 정확히 9시간 빠릅니다",
            body: [
              "한국 표준시(KST)는 표준시에 관한 법률에 따라 동경 135도 자오선을 기준으로 하며, UTC에 9시간을 더한 UTC+09:00입니다. 현재 한국은 서머타임을 시행하지 않으므로 1년 내내 차이가 9시간으로 같습니다. 그래서 UTC → KST는 9시간을 더하고, KST → UTC는 9시간을 빼면 됩니다.",
              "헷갈리는 지점은 날짜입니다. UTC 15시 이후는 한국에서 이미 다음 날이고, 한국 오전 9시 전은 UTC로 아직 전날입니다. 예를 들어 UTC 2026-10-20 18:30은 한국 시간으로 2026-10-21 03:30입니다. 이 도구는 결과 옆에 전날·같은 날·다음 날을 따로 표시해 일자 집계나 배치 기준일을 잘못 잡는 일을 줄입니다.",
            ],
          },
          {
            heading: "시간대 표기와 ISO 8601 읽는 법",
            body: [
              "ISO 8601은 `2026-10-20T12:30:00.000Z`처럼 날짜와 시간을 T로 잇고 끝에 시간대를 붙이는 형식입니다. 끝의 `Z`는 UTC(오프셋 0)를, `+09:00`은 UTC보다 9시간 빠른 시각, 즉 KST를 뜻합니다. 두 문자열 `2026-10-20T12:30:00Z`와 `2026-10-20T21:30:00+09:00`은 표기만 다를 뿐 같은 순간입니다.",
              "시간대 표기가 없는 `2026-10-20 12:30` 같은 값은 그것만으로는 어느 시간대인지 알 수 없습니다. 이 도구는 이런 입력을 화면에서 고른 입력 시간대로 해석합니다. 문자열에 `Z`·`UTC`·`+09:00`·`KST` 같은 표기가 있는데 고른 시간대와 다르면 변환하지 않고 오류로 알려 줍니다.",
            ],
          },
          {
            heading: "코드로 옮길 때는 시간대가 붙은 값으로 주고받으세요",
            body: [
              "언어별 코드 탭의 함수는 시간대가 붙은 ISO 8601 문자열을 받아 반대 시간대의 ISO 8601 문자열을 돌려줍니다. 시간대 없는 문자열을 그대로 파싱하면 언어마다 서버의 로컬 시간대나 UTC 중 하나로 다르게 해석해, 같은 코드가 개발 PC와 서버에서 9시간 차이 나는 결과를 내기 쉽습니다.",
              "함수 본문은 입력값과 상관없이 같은 재사용 코드이고, 지금 입력한 값은 호출 예제와 예상 출력 주석에만 들어갑니다. 함수만 복사해 프로젝트에 넣거나, 전체 예제를 복사해 바로 실행해 결과를 대조할 수 있습니다.",
            ],
          },
        ],
        examples: [
          {
            title: "서버 로그의 UTC 시각을 한국 시간으로 확인",
            input: "UTC → KST · 2026-10-20T18:30:05Z",
            result: "2026-10-21 03:30:05 KST · 다음 날",
            note: "로그는 10월 20일로 찍혀 있지만 한국 기준으로는 21일 새벽입니다. 일자별 장애 집계를 한국 날짜로 낸다면 21일에 넣어야 합니다.",
          },
          {
            title: "한국 시간 배포 일정을 UTC 크론으로 옮기기",
            input: "KST → UTC · 2026-10-21 08:00",
            result: "2026-10-20T23:00:00.000Z · 전날",
            note: "한국 오전 8시 배포는 UTC 기준 전날 23시입니다. UTC로 동작하는 스케줄러에는 요일과 날짜까지 하루 앞당겨 등록해야 합니다.",
          },
          {
            title: "DB의 마이크로초 값을 붙여넣은 경우",
            input: "UTC → KST · 2026-10-20 12:30:05.123456+00",
            result: "2026-10-20T21:30:05.123+09:00 · 밀리초 아래 자리 버림 안내",
            note: "PostgreSQL 같은 DB는 마이크로초까지 저장합니다. 이 도구는 밀리초까지 계산하고 그 아래 자리는 버린 뒤 버렸다는 사실을 함께 알려줍니다.",
          },
        ],
        limitations: [
          "KST는 항상 UTC+09:00으로 계산합니다. 1954~1961년의 UTC+08:30 표준시와 1987·1988년 서머타임처럼 과거에 쓰였던 다른 오프셋은 재현하지 않으므로, 그 시기의 기록을 변환할 때는 결과를 따로 확인해야 합니다.",
          "UTC와 KST 두 시간대만 다룹니다. +05:30이나 -07:00 같은 다른 오프셋이 붙은 값은 오류로 안내하며, 세계 시간대 변환은 지원하지 않습니다.",
          "시간은 밀리초(3자리)까지 계산합니다. 마이크로초·나노초 자리는 버리며, 윤초(23:59:60)는 입력할 수 없습니다.",
          "Unix 타임스탬프 숫자는 입력으로 받지 않습니다. 1718071200 같은 값은 슬랙 타임스탬프 변환기에서 날짜로 바꾼 뒤 사용하세요.",
          "코드 예제는 시간대가 붙은 ISO 8601 문자열을 입력으로 가정합니다. 시간대 없는 문자열을 넘기면 언어에 따라 오류가 나거나 실행 환경의 로컬 시간대로 해석될 수 있습니다.",
        ],
        sources: KST_UTC_SOURCES.map((x) => ({ label: x.label.ko, url: x.url })),
      },
      en: {
        card: "Convert UTC and Korea time both ways, see when the date changes, and copy code in six languages.",
        description:
          "Convert UTC to Korea time (KST) and back. Paste a log or API time to see the result, its ISO 8601 form and any date change, plus code in six languages.",
        howItWorks: ["Direction: choose UTC → KST or KST → UTC", "Date & time: paste the time from a log or API", "Result: check the converted time and day change", "Conversion code: copy the function or the full example"],
        aeo: {
          what: "A KST ↔ UTC Converter changes UTC times to Korea Standard Time (KST, UTC+09:00) and back, and shows whether the date moves by a day. It also gives the same conversion as reusable code in JavaScript, TypeScript, Python, Java, Go and C#.",
          who: "It is for developers, QA engineers and PMs who need to read UTC times from API responses, database values or server logs in Korea time.",
          how: "Choose the input timezone and enter a date and time or an ISO 8601 string. The tool adds or subtracts nine hours, shows the result, its ISO form and whether the date changes, and generates a call example with the expected output.",
          why: "It prevents off-by-one-day mistakes around midnight when doing the nine-hour shift in your head, and lets you move a checked result straight into code.",
        },
        guide: [
          {
            heading: "KST is exactly nine hours ahead of UTC",
            body: [
              "Korea Standard Time is based on the 135° E meridian under Korea's Act on Standard Time, which makes it UTC+09:00. Korea does not currently observe daylight saving time, so the gap is nine hours all year. UTC to KST adds nine hours; KST to UTC subtracts nine.",
              "The date is where people slip. Any time after 15:00 UTC is already the next day in Korea, and any time before 09:00 in Korea is still the previous day in UTC. For example, 2026-10-20 18:30 UTC is 2026-10-21 03:30 in Korea. The tool labels each result as the previous day, same day or next day so daily reports and batch dates land on the right day.",
            ],
          },
          {
            heading: "Reading timezone markers and ISO 8601",
            body: [
              "ISO 8601 joins the date and time with a T and ends with a timezone, as in `2026-10-20T12:30:00.000Z`. A trailing `Z` means UTC (offset zero) and `+09:00` means nine hours ahead of UTC, which is KST. `2026-10-20T12:30:00Z` and `2026-10-20T21:30:00+09:00` are the same instant written two ways.",
              "A value with no marker, such as `2026-10-20 12:30`, does not say which timezone it is in. The tool reads such input in the timezone you picked on screen. If the string carries a marker like `Z`, `UTC`, `+09:00` or `KST` that disagrees with your pick, the tool does not convert it and shows an error.",
            ],
          },
          {
            heading: "Pass values with a timezone when you move to code",
            body: [
              "The functions in the language tabs take an ISO 8601 string with a timezone and return an ISO 8601 string in the other timezone. Parsing a string without a timezone is interpreted differently across languages, either as the machine's local time or as UTC, which is how the same code ends up nine hours apart on a laptop and a server.",
              "The function body is the same reusable code whatever you enter. Your current input only goes into the call example and the expected output comment, so you can copy just the function into a project or copy the full example to run and compare.",
            ],
          },
        ],
        examples: [
          {
            title: "Reading a UTC server log in Korea time",
            input: "UTC → KST · 2026-10-20T18:30:05Z",
            result: "2026-10-21 03:30:05 KST · next day",
            note: "The log says October 20, but in Korea it is early on the 21st. A daily incident report kept in Korea dates belongs on the 21st.",
          },
          {
            title: "Moving a Korea-time deploy to a UTC cron",
            input: "KST → UTC · 2026-10-21 08:00",
            result: "2026-10-20T23:00:00.000Z · previous day",
            note: "An 8 AM deploy in Korea is 23:00 UTC the day before. A scheduler that runs in UTC needs the date and weekday moved back by one.",
          },
          {
            title: "Pasting a microsecond value from a database",
            input: "UTC → KST · 2026-10-20 12:30:05.123456+00",
            result: "2026-10-20T21:30:05.123+09:00 · notice that digits below milliseconds were dropped",
            note: "Databases such as PostgreSQL store microseconds. The tool calculates to the millisecond, drops the rest and tells you it did.",
          },
        ],
        limitations: [
          "KST is always calculated as UTC+09:00. Offsets used in the past, such as UTC+08:30 from 1954 to 1961 and daylight saving time in 1987 and 1988, are not reproduced, so check results for records from those periods separately.",
          "Only UTC and KST are handled. Values with another offset such as +05:30 or -07:00 are reported as errors, and conversion between other world timezones is not supported.",
          "Times are calculated to the millisecond (three digits). Microsecond and nanosecond digits are dropped, and leap seconds (23:59:60) cannot be entered.",
          "Unix timestamp numbers are not accepted as input. Convert a value like 1718071200 to a date with the Slack Timestamp Converter first.",
          "The code examples assume an ISO 8601 string with a timezone. Passing a string without one may raise an error or be read in the runtime's local timezone, depending on the language.",
        ],
        sources: KST_UTC_SOURCES.map((x) => ({ label: x.label.en, url: x.url })),
      },
    },
    faq: {
      ko: [
        {
          question: "UTC를 한국 시간으로 바꾸려면 몇 시간을 더하나요?",
          answer:
            "9시간을 더합니다. 한국 표준시는 UTC+09:00이고 서머타임이 없어 1년 내내 같습니다. UTC 15시 이후는 한국에서 다음 날이 되므로, 날짜까지 함께 바뀌는지 확인해야 합니다.",
        },
        {
          question: "끝에 Z나 +09:00이 붙은 값도 넣을 수 있나요?",
          answer:
            "네. Z·UTC·GMT·+00:00은 UTC로, KST·+09:00·+0900은 한국 시간으로 읽습니다. 다만 화면에서 고른 입력 시간대와 다르면 오류로 안내합니다. 예를 들어 'KST → UTC'를 고르고 Z가 붙은 값을 넣으면 변환하지 않습니다.",
        },
        {
          question: "어떤 날짜·시간 형식을 인식하나요?",
          answer:
            "2026-10-20 12:30, 2026-10-20T12:30:05.123Z, 2026/10/20 12:30, 2026.10.20 같은 형식을 인식합니다. 초와 시간은 생략할 수 있고 생략하면 0으로 봅니다. 밀리초 아래 자리는 버리고, Unix 타임스탬프 숫자는 받지 않습니다.",
        },
        {
          question: "코드 예제의 함수는 입력값에 따라 바뀌나요?",
          answer:
            "아니요. 함수 본문은 재사용할 수 있도록 항상 같고, 지금 입력한 값은 호출 예제와 예상 출력 주석에만 들어갑니다. 변환 방향을 바꾸면 그 방향의 함수로 바뀝니다.",
        },
        {
          question: "과거 날짜도 정확하게 변환되나요?",
          answer:
            "항상 UTC+09:00으로 계산합니다. 한국은 1954~1961년에 UTC+08:30을, 1987·1988년 여름에는 서머타임을 쓴 적이 있어 그 시기의 실제 기록과는 다를 수 있습니다.",
        },
        {
          question: "입력한 시각이 어딘가에 저장되나요?",
          answer:
            "아니요. 변환과 코드 생성은 이 기기의 브라우저 안에서 끝나고, 입력한 날짜·시간은 어디로도 보내지 않고 저장하지도 않습니다. 사이트는 방문 통계(Google Analytics)를 쓰지만 입력한 값은 담기지 않습니다.",
        },
      ],
      en: [
        {
          question: "How many hours do I add to convert UTC to Korea time?",
          answer:
            "Add nine hours. Korea Standard Time is UTC+09:00 with no daylight saving time, so the gap is the same all year. Any time after 15:00 UTC is already the next day in Korea, so check whether the date changes too.",
        },
        {
          question: "Can I enter values ending in Z or +09:00?",
          answer:
            "Yes. Z, UTC, GMT and +00:00 are read as UTC, and KST, +09:00 and +0900 as Korea time. If the marker disagrees with the input timezone picked on screen, you get an error. For example, a value ending in Z is not converted while 'KST → UTC' is selected.",
        },
        {
          question: "Which date and time formats are recognized?",
          answer:
            "Formats like 2026-10-20 12:30, 2026-10-20T12:30:05.123Z, 2026/10/20 12:30 and 2026.10.20. Seconds and the whole time part are optional and default to zero. Digits below milliseconds are dropped, and Unix timestamp numbers are not accepted.",
        },
        {
          question: "Does the function in the code example change with my input?",
          answer:
            "No. The function body stays the same so you can reuse it, and your input only goes into the call example and the expected output comment. Switching the direction switches to the function for that direction.",
        },
        {
          question: "Are historical dates converted correctly?",
          answer:
            "The tool always uses UTC+09:00. Korea used UTC+08:30 from 1954 to 1961 and daylight saving time in the summers of 1987 and 1988, so results for those periods may differ from records made at the time.",
        },
        {
          question: "Is the time I enter saved anywhere?",
          answer:
            "No. Conversion and code generation happen in your browser on this device, and the date and time you enter are not sent or saved. The site uses visit statistics (Google Analytics), but your input is not included.",
        },
      ],
    },
    og: {
      ko: {
        title: "KST UTC 변환기",
        subtitle: "UTC와 한국 시간을 서로 바꾸고 변환 코드까지 복사",
      },
      en: {
        title: "KST ↔ UTC Converter",
        subtitle: "Convert UTC and Korea time, see the day change, copy the code",
      },
    },
  },
  {
    slug: "slack-timestamp-converter",
    layout: "ide",
    category: "date-time",
    actions: ["convert", "generate"],
    searchTerms: {
      ko: ["타임스탬프 변환", "유닉스 타임스탬프 변환", "유닉스 시간 날짜로", "epoch 변환", "슬랙 타임스탬프", "슬랙 날짜 표시 만들기"],
      en: ["unix timestamp converter", "epoch converter", "unix time to date", "slack timestamp", "slack date token"],
    },
    ready: true,
    indexable: true,
    name: { ko: "슬랙 타임스탬프 변환기", en: "Slack Timestamp Converter" },
    relatedTools: ["kst-utc-converter", "slack-message-builder", "lunar-solar-converter"],
    seo: {
      ko: {
        title: "타임스탬프 변환기 | Unix 시간 ↔ 날짜, 슬랙 메시지 구문까지",
        description:
          "Unix 타임스탬프를 내 시간대의 날짜·시각으로, 그 반대로도 바꿉니다. 초·밀리초 단위를 자동 구분하고 슬랙 메시지용 구문도 만듭니다.",
        keywords: ["타임스탬프 변환", "타임스탬프 변환기", "유닉스 타임스탬프", "유닉스 타임스탬프 변환", "유닉스 시간 변환", "epoch 변환", "timestamp 날짜 변환", "unix time 변환", "슬랙 타임스탬프", "슬랙 날짜"],
      },
      en: {
        title: "Unix Timestamp Converter | Epoch to Date and Slack Date Syntax",
        description:
          "Convert Unix timestamps (epoch) to dates in UTC and your time zone. Detects seconds, milliseconds and Slack ts values, and builds Slack date syntax.",
        keywords: ["unix timestamp converter", "epoch converter", "unix timestamp to date", "epoch to date", "unix time to date", "timestamp converter", "slack timestamp", "slack date format", "slack date formatting"],
      },
    },
    content: {
      ko: {
        card: "Unix 타임스탬프를 날짜로, 날짜를 타임스탬프와 Slack 날짜 구문으로 바꿉니다.",
        description:
          "Unix 타임스탬프를 내 시간대의 날짜·시각으로, 그 반대로도 바꿉니다. 초·밀리초 단위를 자동 구분하고 슬랙 메시지용 구문도 만듭니다.",
        howItWorks: ["입력: 타임스탬프나 날짜 붙여 넣기", "변환 결과: UTC·내 시간대·상대 시간 확인", "Slack 구문: 원하는 형식을 복사해 메시지에 붙이기"],
        aeo: {
          what: "슬랙 타임스탬프 변환기는 Unix 타임스탬프를 UTC와 내 시간대의 날짜·시간으로 바꾸고, 읽는 사람마다 자기 시간대로 보이는 Slack 날짜 구문을 만들어 주는 도구입니다. 날짜·시간을 넣으면 거꾸로 Unix 타임스탬프를 구할 수 있습니다.",
          who: "Slack API·웹훅을 다루는 개발자, 시간대가 다른 팀에 회의·배포 시각을 공지하는 PM을 위한 도구입니다.",
          how: "타임스탬프나 날짜를 입력하면 형식을 자동으로 감지해 UTC·내 시간대·상대 시간과 Slack <!date> 구문으로 한 번에 변환합니다.",
          why: "시간대를 머릿속으로 계산하다 생기는 실수를 줄이고, 읽는 사람마다 자기 시간대로 보이는 Slack 구문을 바로 복사할 수 있기 때문입니다.",
        },
        guide: [
          {
            heading: "Slack이 Unix 타임스탬프를 쓰는 이유",
            body: [
              "Slack API와 웹훅 응답의 `ts` 필드는 1970년 1월 1일 자정(UTC)부터 흐른 초를 센 Unix 타임스탬프입니다. 메시지 객체에는 `\"ts\": \"1718071200.123456\"`처럼 소수점 아래 여섯 자리가 붙어 나옵니다. 시간대 표기 없이 숫자 하나로 주고받을 수 있어 서버·로그·API가 이 형식을 쓰지만, 로그를 보며 디버깅할 때는 언제인지 바로 읽히지 않습니다.",
              "이런 값을 붙여 넣으면 UTC, 이 브라우저의 시간대, 지금으로부터 얼마나 지났는지(예: 3 hours ago)를 함께 보여 줍니다. 소수점 아래 자리는 버리고 초 단위로 읽습니다.",
            ],
          },
          {
            heading: "Slack 날짜 구문으로 시간대 혼동 줄이기",
            body: [
              "여러 시간대에 흩어진 팀에 회의나 배포 시각을 \"오후 3시\"라고 적으면 어느 시간대 기준인지 매번 되묻게 됩니다. Slack의 `<!date^...>` 구문은 메시지 안에 Unix 타임스탬프와 표시 형식을 넣어 두는 방식이라, Slack이 읽는 사람의 시간대에 맞춰 시각을 다시 보여 줍니다.",
              "이 도구는 같은 시각으로 날짜와 시간(`{date_short_pretty} at {time}`), 날짜만, 시간만, 긴 날짜와 초(`{date_long_pretty} at {time_secs}`) 네 가지 구문을 만듭니다. `|` 뒤에는 구문을 지원하지 않는 화면에서 대신 보일 UTC 기준 날짜(예: Jun 11, 2024)가 들어갑니다.",
            ],
          },
          {
            heading: "입력 형식은 자동으로 구분합니다",
            body: [
              "숫자만 넣으면 자릿수로 단위를 구분합니다. 12자리 이하는 초, 13자리 이상은 밀리초로 읽고, `1718071200.123456`처럼 소수점이 있으면 초로 읽습니다. ISO 8601 같은 날짜·시간 문자열이나 이미 만든 `<!date^...>` 구문을 붙여 넣어도 알아봅니다.",
              "그래서 Slack 메시지에 들어 있는 구문을 그대로 붙여 넣어 원래 시각을 확인할 수 있습니다. 로그나 DB에서 가져온 16자리 마이크로초, 19자리 나노초 정수도 그대로 붙여 넣으면 됩니다.",
            ],
          },
        ],
        examples: [
          {
            title: "Slack API 응답의 ts 값 읽기",
            input: "1718071200.123456 (Slack 메시지 객체의 ts 필드)",
            result: "2024-06-11 02:00:00 UTC (한국 시간 오전 11시)",
            note: "로그에 찍힌 ts 값을 그대로 붙여 넣으면 됩니다. 소수점 아래 자리는 버리고 초 단위로 읽습니다.",
          },
          {
            title: "시간대가 다른 팀 공지에 쓸 Slack 구문 만들기",
            input: "2026-06-11T15:00:00+09:00 (한국 시간 오후 3시 회의)",
            result: "<!date^1781157600^{date_short_pretty} at {time}|Jun 11, 2026>",
            note: "메시지에 붙이면 서울 동료에게는 오후 3시, 뉴욕 동료에게는 같은 날 오전 2시로 보입니다. 시간대 표기(+09:00)를 빼면 이 브라우저의 시간대로 읽습니다.",
          },
          {
            title: "초 단위와 밀리초 단위 타임스탬프 구분하기",
            input: "1718071200 (10자리, 초) · 1718071200000 (13자리, 밀리초)",
            result: "둘 다 같은 시각(2024-06-11 02:00:00 UTC)으로 변환",
            note: "JavaScript의 Date.now()는 밀리초를, 많은 서버 로그는 초를 씁니다. 자릿수를 세지 않아도 도구가 단위를 구분해 같은 결과를 냅니다.",
          },
        ],
        limitations: [
          "Slack 구문 미리보기는 근사치입니다. 실제 표시(요일 표기, 12·24시간제 등)는 읽는 사람의 Slack 언어·지역 설정에 따라 달라지므로 최종 모습은 Slack에서 확인하세요.",
          "단위는 자릿수로 판별합니다. 9~11자리는 초, 12~14자리는 밀리초, 15~17자리는 마이크로초, 18~20자리는 나노초로 읽습니다. 1973년 이전이나 5138년 이후처럼 자릿수가 이 범위를 벗어나는 시각은 단위를 잘못 판별할 수 있고, 초 아래 자리는 버립니다.",
          "시간대 표기가 없는 날짜·시간(예: 2026-06-11T15:00:00)은 이 브라우저의 시간대로 읽습니다. 다른 시간대의 시각이라면 +09:00 같은 오프셋을 붙여 넣으세요.",
          "상대 시간(예: 3 hours ago)은 이 기기의 시스템 시계를 기준으로 계산합니다. 기기 시간이 틀려 있으면 상대 시간도 함께 틀립니다.",
          "내 시간대는 브라우저에 설정된 시간대만 보여 줍니다. UTC 외에 다른 시간대를 골라 미리 보는 기능은 없습니다.",
        ],
      },
      en: {
        card: "Turn Unix timestamps into dates, and dates into timestamps and Slack date syntax.",
        description:
          "Convert Unix timestamps (epoch) to dates in UTC and your time zone. Detects seconds, milliseconds and Slack ts values, and builds Slack date syntax.",
        howItWorks: ["Input: paste a timestamp or date", "Output: check UTC, your time zone and relative time", "Slack syntax: copy the format you want into a message"],
        aeo: {
          what: "A Slack Timestamp Converter turns Unix timestamps into dates and times in UTC and your time zone, and builds Slack date syntax that each reader sees in their own time zone. Enter a date and time to get the Unix timestamp back.",
          who: "It is for developers working with the Slack API and webhooks, and for PMs announcing meeting or deploy times to teams across time zones.",
          how: "Enter a timestamp or date and the format is detected automatically, then shown in UTC, your local time, relative time and Slack <!date> syntax at once.",
          why: "It cuts the mistakes that come from doing time zone math in your head, and gives you Slack syntax that shows each reader their own local time.",
        },
        guide: [
          {
            heading: "Why Slack uses Unix timestamps",
            body: [
              "The `ts` field in Slack API and webhook responses is a Unix timestamp: the number of seconds since midnight UTC on January 1, 1970. A message object shows it with six digits after the decimal point, as in `\"ts\": \"1718071200.123456\"`. Servers, logs and APIs pass this format around because a single number needs no time zone marker, but you can't tell when it was at a glance while debugging.",
              "Paste a value like that and the tool shows UTC, your browser's time zone and how long ago it was (such as \"3 hours ago\") side by side. Digits after the decimal point are dropped and the value is read in whole seconds.",
            ],
          },
          {
            heading: "Avoiding time zone confusion with Slack date syntax",
            body: [
              "When you announce a meeting or deploy time to a team spread across time zones, a fixed \"3 PM\" leaves people asking whose 3 PM. Slack's `<!date^...>` syntax embeds a Unix timestamp and a display format in the message, and Slack shows the time in each reader's own time zone.",
              "The tool builds four versions for the same instant: date and time (`{date_short_pretty} at {time}`), date only, time only, and long date with seconds (`{date_long_pretty} at {time_secs}`). The text after `|` is the UTC date (such as Jun 11, 2024) shown where the syntax is not supported.",
            ],
          },
          {
            heading: "The input format is detected automatically",
            body: [
              "For plain numbers the tool uses the digit count: 12 digits or fewer are read as seconds, 13 or more as milliseconds, and a value with a decimal point like `1718071200.123456` as seconds. It also recognizes date-time strings such as ISO 8601 and an existing `<!date^...>` token.",
              "That means you can paste a token from a Slack message to check the moment it refers to. 16-digit microsecond and 19-digit nanosecond integers from logs or databases can be pasted as they are.",
            ],
          },
        ],
        examples: [
          {
            title: "Reading the ts value from a Slack API response",
            input: "1718071200.123456 (the ts field of a Slack message object)",
            result: "2024-06-11 02:00:00 UTC (11:00 AM in Korea)",
            note: "Paste the ts value from your log as it is. Digits after the decimal point are dropped and the value is read in whole seconds.",
          },
          {
            title: "Building Slack syntax for a team in several time zones",
            input: "2026-06-11T15:00:00+09:00 (a 3 PM meeting in Korea time)",
            result: "<!date^1781157600^{date_short_pretty} at {time}|Jun 11, 2026>",
            note: "Paste it into a message and a colleague in Seoul sees 3:00 PM while one in New York sees 2:00 AM the same day. Without the +09:00 offset, the time is read in your browser's time zone.",
          },
          {
            title: "Telling second and millisecond timestamps apart",
            input: "1718071200 (10 digits, seconds) · 1718071200000 (13 digits, milliseconds)",
            result: "Both convert to the same instant (2024-06-11 02:00:00 UTC)",
            note: "JavaScript's Date.now() returns milliseconds while many server logs use seconds. You don't have to count digits: the tool tells the units apart and gives the same result.",
          },
        ],
        limitations: [
          "The Slack syntax preview is an approximation. The actual display (weekday format, 12- or 24-hour clock and so on) depends on each reader's Slack language and region settings, so check the final look in Slack.",
          "Units are detected by digit count: 9 to 11 digits are seconds, 12 to 14 milliseconds, 15 to 17 microseconds and 18 to 20 nanoseconds. Moments far outside the present era, before 1973 or after the year 5138, can be detected with the wrong unit, and anything below a second is dropped.",
          "A date and time without a time zone marker (such as 2026-06-11T15:00:00) is read in your browser's time zone. For a time in another zone, include an offset such as +09:00.",
          "Relative time (such as \"3 hours ago\") is calculated from this device's system clock. If that clock is wrong, the relative time is wrong too.",
          "Local time shows only the time zone set in your browser. You cannot pick another time zone to preview besides UTC.",
        ],
      },
    },
    faq: {
      ko: [
        {
          question: "어떤 입력 형식을 인식하나요?",
          answer:
            "Unix 초·밀리초·마이크로초·나노초 타임스탬프, 1718071200.123456 같은 Slack ts 값, ISO 8601 같은 날짜·시간 문자열, <!date^...> Slack 구문을 자동으로 알아봅니다. 단위는 자릿수로 판별합니다.",
        },
        {
          question: "Slack 날짜 구문은 어디에 쓰나요?",
          answer:
            "메시지에 붙여 넣으면 Slack이 읽는 사람의 시간대와 언어 설정에 맞춰 날짜·시간을 보여 줍니다. 시간대가 다른 동료에게 회의나 배포 시각을 공지할 때 씁니다.",
        },
        {
          question: "시간대는 어떻게 처리되나요?",
          answer:
            "같은 시각을 UTC와 이 브라우저의 시간대로 나란히 보여 주고, 지금 기준 상대 시간(예: 3 hours ago)도 함께 표시합니다. 시간대 표기가 없는 날짜·시간을 넣으면 이 브라우저의 시간대로 읽습니다.",
        },
        {
          question: "날짜를 Unix 타임스탬프로 바꿀 수도 있나요?",
          answer:
            "네. 2026-06-11T15:00:00+09:00 같은 날짜·시간을 넣으면 변환 결과의 Unix (초) 줄에 1781157600처럼 초 단위 타임스탬프가 나옵니다. 화면 위쪽의 현재 타임스탬프도 바로 복사할 수 있습니다.",
        },
        {
          question: "입력한 값이 어딘가에 저장되나요?",
          answer:
            "아니요. 변환은 이 기기의 브라우저 안에서 끝나고, 입력한 타임스탬프와 날짜는 어디로도 보내지 않고 저장하지도 않습니다. 사이트는 방문 통계(Google Analytics)를 쓰지만 입력한 값은 담기지 않습니다.",
        },
      ],
      en: [
        {
          question: "Which input formats are recognized?",
          answer:
            "Unix timestamps in seconds, milliseconds, microseconds or nanoseconds, Slack ts values such as 1718071200.123456, date-time strings such as ISO 8601, and Slack's <!date^...> syntax are detected automatically. The unit is read from the number of digits.",
        },
        {
          question: "What is the Slack date syntax for?",
          answer:
            "Paste it into a message and Slack shows the date and time in each reader's own time zone and language. Use it to announce meeting or deploy times to colleagues in other time zones.",
        },
        {
          question: "How are time zones handled?",
          answer:
            "The same instant is shown in UTC and in your browser's time zone side by side, along with a relative time such as \"3 hours ago\". A date and time without a time zone marker is read in your browser's time zone.",
        },
        {
          question: "Can I convert a date to a Unix timestamp?",
          answer:
            "Yes. Enter a date and time such as 2026-06-11T15:00:00+09:00 and the Unix (seconds) row shows the timestamp, here 1781157600. The current timestamp at the top of the tool can be copied too.",
        },
        {
          question: "Is anything I enter saved anywhere?",
          answer:
            "No. Conversion happens in your browser on this device, and the timestamps and dates you enter are not sent or saved. The site uses visit statistics (Google Analytics), but your input is not included.",
        },
      ],
    },
    og: {
      ko: {
        title: "슬랙 타임스탬프 변환기",
        subtitle: "Unix 타임스탬프를 날짜로, 날짜를 Slack 날짜 구문으로",
      },
      en: {
        title: "Slack Timestamp Converter",
        subtitle: "Unix timestamps to dates, dates to Slack date syntax",
      },
    },
  },
  {
    slug: "time-calculator",
    layout: "card",
    category: "date-time",
    actions: ["calculate"],
    searchTerms: {
      ko: ["시간 계산기", "시간 더하기 계산기", "시간 빼기 계산기", "시간 더하기", "시간 합계", "소수점 시간 변환", "청구 시간 계산"],
      en: ["time calculator", "hours calculator", "add up hours", "timesheet total", "billable hours", "decimal hours"],
    },
    ready: true,
    indexable: true,
    name: { ko: "시간 더하기 빼기 계산기", en: "Time Calculator" },
    relatedTools: ["time-converter", "flex-work-calculator", "slack-timestamp-converter"],
    seo: {
      ko: {
        title: "시간 더하기 빼기 계산기 | 시·분·초 합계, 소수점·총 분까지",
        description:
          "시·분·초를 여러 줄 더하고 빼서 합계를 구합니다. 휴게시간을 뺀 결과를 소수점 시간(1.50h)이나 총 분으로 바로 복사할 수 있습니다.",
        keywords: ["시간 계산기", "시간 더하기 계산기", "시간 빼기 계산기", "시간 계산", "시간 합계 계산", "분 더하기 계산기", "소수점 시간", "타임시트 계산기"],
      },
      en: {
        title: "Time Calculator | Add Hours and Minutes, Get Decimal Hours",
        description:
          "Add and subtract hours, minutes and seconds across rows. Total shifts, take out breaks, and copy the result as H:M:S, decimal hours, minutes or seconds.",
        keywords: ["time calculator", "hours calculator", "hours and minutes calculator", "add subtract hours minutes", "decimal hours calculator", "timesheet calculator", "timesheet hours calculator"],
      },
    },
    content: {
      ko: {
        card: "시·분·초를 여러 줄 더하고 빼서 합계를 구하고, 소수점 시간·총 분으로도 복사합니다.",
        description:
          "시·분·초를 여러 줄 더하고 빼서 합계를 구합니다. 휴게시간을 뺀 결과를 소수점 시간(1.50h)이나 총 분으로 바로 복사할 수 있습니다.",
        howItWorks: ["시간 블록: 한 줄에 시·분·초를 넣고 +·− 고르기", "항목 추가: 줄을 늘리거나 지우기", "합계: 시:분:초로 확인", "다른 형식: 소수점 시간·총 분·총 초 복사"],
        aeo: {
          what: "시간 더하기 빼기 계산기는 시·분·초로 적은 시간을 여러 줄 더하고 빼서 합계를 시:분:초, 소수점 시간, 총 분, 총 초로 보여 주는 도구입니다.",
          who: "타임시트를 작성하는 프리랜서, 청구 시간을 집계하는 PM, 휴게시간을 뺀 근무시간을 확인하려는 직장인을 위한 도구입니다.",
          how: "줄마다 시·분·초를 넣고 더하기(+) 또는 빼기(−)를 고르면 합계를 바로 계산해 여러 형식으로 보여 줍니다. 줄은 필요한 만큼 늘리거나 지울 수 있습니다.",
          why: "60분 자리올림을 손으로 계산하다 틀리는 일을 막고, 타임시트나 인보이스에 필요한 형식의 숫자를 바로 복사할 수 있기 때문입니다.",
        },
        guide: [
          {
            heading: "시:분:초는 60진법이라 암산이 자주 틀립니다",
            body: [
              "시간은 60진법입니다. 1시간 45분에 40분을 더하면 2시간 25분인데, 여러 블록을 손으로 더하다 보면 1시간 85분처럼 자리올림을 놓치기 쉽습니다. 오전·오후 근무를 나눠 기록했거나 휴게시간을 빼야 할 때는 블록이 3~4개만 돼도 암산이 자주 틀립니다.",
              "이 계산기는 줄마다 +·− 부호만 정하면 60분·60초 자리올림을 알아서 처리합니다.",
            ],
          },
          {
            heading: "형식을 바꿔가며 결과를 확인하는 이유",
            body: [
              "같은 합계를 시:분:초, 소수점 시간, 총 분, 총 초로 함께 보여 주는 이유는 쓰는 곳이 다르기 때문입니다. 타임시트에는 시:분:초가, 시급 계산이나 인보이스에는 1시간 30분 = 1.50h 같은 소수점 시간이 필요합니다. 회의 시간을 분 단위로 예약 시스템에 넣을 때는 총 분이 편합니다.",
              "소수점 시간은 소수 둘째 자리까지 반올림해 보여 줍니다. 필요한 형식 옆의 복사 버튼을 누르면 그 값만 복사됩니다.",
            ],
          },
          {
            heading: "빼기 항목으로 초과·부족 근무를 확인하는 법",
            body: [
              "빼기(−) 줄을 섞으면 목표 시간과 실제 시간의 차이를 구할 수 있습니다. 하루 목표 8시간을 더하기로, 지금까지 일한 시간을 빼기로 넣으면 남은 시간이 나옵니다.",
              "뺀 시간이 더 크면 합계 앞에 −가 붙습니다. 결과가 −면 목표보다 더 일한 것이고, +면 아직 남은 시간입니다.",
            ],
          },
        ],
        examples: [
          {
            title: "오전·오후로 나눠 기록한 근무시간 합산",
            input: "오전 4시간 15분(+) · 오후 3시간 50분(+)",
            result: "8:05:00 (8.08h · 485분)",
            note: "15분 + 50분 = 65분은 1시간 5분으로 자리올림됩니다. 손으로 더하면 놓치기 쉬운 부분입니다.",
          },
          {
            title: "휴게시간을 뺀 실근무시간 계산",
            input: "출근~퇴근 9시간(+) · 점심 휴게 1시간(-)",
            result: "8:00:00 (8.00h)",
            note: "회사에 있던 전체 시간에서 휴게시간을 빼면 실제로 일한 시간이 나옵니다.",
          },
          {
            title: "목표 근무시간 대비 초과분 확인",
            input: "목표 8시간(+) · 실제 근무 9시간 20분(-)",
            result: "−1:20:00 (−1.33h)",
            note: "결과가 −면 목표보다 그만큼 더 일했다는 뜻입니다. 부호로 초과인지 부족인지 구분할 수 있습니다.",
          },
        ],
        limitations: [
          "시간의 길이를 더하고 빼는 계산기입니다. 오후 3시에서 5시간 뒤가 몇 시인지 같은 시각 계산이나, 출근·퇴근 시각을 넣어 근무시간을 구하는 기능은 없습니다. 출퇴근 사이의 시간을 직접 구해 한 줄로 넣으세요.",
          "자정을 넘기는 근무도 시·분·초 길이로만 다룹니다. 밤 10시부터 다음 날 새벽 2시까지라면 4시간으로 넣으세요.",
          "연장·야간·휴일 근로수당 배율은 계산하지 않습니다. 이 도구는 시간의 합계만 구합니다.",
          "입력한 항목은 새로고침하거나 탭을 닫으면 사라집니다. 여러 날의 시간을 쌓아 기록하려면 결과를 따로 옮겨 적어야 합니다.",
        ],
      },
      en: {
        card: "Add and subtract hours and minutes across rows, then copy the total as decimal hours or minutes.",
        description:
          "Add and subtract hours, minutes and seconds across rows. Total shifts, take out breaks, and copy the result as H:M:S, decimal hours, minutes or seconds.",
        howItWorks: ["Time blocks: enter hours, minutes and seconds per row and pick + or −", "Add row: add or remove rows", "Total: read the result as H:M:S", "Other formats: copy decimal hours, total minutes or total seconds"],
        aeo: {
          what: "A Time Calculator adds and subtracts hours, minutes and seconds across several rows and shows the total as H:M:S, decimal hours, total minutes and total seconds.",
          who: "It is for freelancers filling out timesheets, PMs tallying billable hours, and anyone checking work time after taking out breaks.",
          how: "Enter hours, minutes and seconds on each row and choose + or −. The total updates as you type and appears in several formats. Add or remove rows as needed.",
          why: "It avoids the carry mistakes that come from adding minutes by hand, and gives you the number in the format your timesheet or invoice expects.",
        },
        guide: [
          {
            heading: "H:M:S is base 60, and mental math slips on it",
            body: [
              "Time is base 60. Adding 40 minutes to 1 hour 45 minutes gives 2 hours 25 minutes, but when you add several blocks by hand it is easy to end up with 1 hour 85 minutes. With morning and afternoon shifts logged separately or a break to take out, three or four rows are enough for mental math to slip.",
              "Set a + or − sign on each row and the calculator carries minutes and seconds over 60 for you.",
            ],
          },
          {
            heading: "Why the same total is shown in several formats",
            body: [
              "The same total appears as H:M:S, decimal hours, total minutes and total seconds because each is used somewhere different. A timesheet wants H:M:S; an hourly rate or invoice wants decimal hours, where 1 hour 30 minutes is 1.50h. Total minutes is easiest when a booking system asks for a meeting length in minutes.",
              "Decimal hours are rounded to two places. The copy button next to each format copies just that value.",
            ],
          },
          {
            heading: "Using subtraction to check overtime or a shortfall",
            body: [
              "Mixing in − rows gives you the gap between a target and actual time. Enter a daily target of 8 hours as + and the time worked so far as −, and the total is what is left.",
              "If the subtracted time is larger, the total gets a − sign. A negative total means you worked that much more than the target; a positive one is time still to go.",
            ],
          },
        ],
        examples: [
          {
            title: "Totaling a shift logged as morning and afternoon blocks",
            input: "Morning 4h 15m (+), afternoon 3h 50m (+)",
            result: "8:05:00 (8.08h, 485m)",
            note: "15 + 50 = 65 minutes carries over to 1h 5m, the step that is easy to miss when adding by hand.",
          },
          {
            title: "Calculating actual worked time minus a break",
            input: "Clock-in to clock-out 9h (+), lunch break 1h (−)",
            result: "8:00:00 (8.00h)",
            note: "Taking the break out of the total time on site gives the time actually worked.",
          },
          {
            title: "Checking overtime against a target shift length",
            input: "Target 8h (+), actual worked 9h 20m (−)",
            result: "−1:20:00 (−1.33h)",
            note: "A negative result means 1h 20m more than the target was worked. The sign tells overtime from a shortfall.",
          },
        ],
        limitations: [
          "It adds and subtracts lengths of time. It does not answer clock questions such as \"what time is 5 hours after 3 PM\", and it has no clock-in and clock-out fields. Work out the time between them and enter it as one row.",
          "A shift past midnight is handled as a length only. From 10 PM to 2 AM the next day, enter 4 hours.",
          "It does not apply overtime, night or holiday pay multipliers. It only totals time.",
          "Entries disappear when you reload or close the tab. To keep hours across several days, copy each result somewhere else.",
        ],
      },
    },
    faq: {
      ko: [
        {
          question: "소수점 시간 형식은 어디에 쓰나요?",
          answer:
            "시급 계산이나 인보이스의 청구 시간에 씁니다. 1시간 30분은 1.50h, 8시간 5분은 8.08h로 표시되며 소수 둘째 자리까지 반올림합니다.",
        },
        {
          question: "결과가 마이너스가 될 수 있나요?",
          answer:
            "네. 빼기(−) 줄의 합이 더하기(+) 줄의 합보다 크면 결과 앞에 −가 붙습니다. 목표 8시간에서 실제 근무 9시간 20분을 빼면 −1:20:00으로, 목표보다 1시간 20분 더 일했다는 뜻입니다.",
        },
        {
          question: "초(seconds)도 입력할 수 있나요?",
          answer:
            "네. 각 시간 블록에 시·분·초를 모두 입력할 수 있습니다. 초 단위가 필요 없는 경우 0으로 두면 됩니다.",
        },
        {
          question: "입력한 시간이 어딘가에 저장되나요?",
          answer:
            "아니요. 계산은 이 기기의 브라우저 안에서 끝나고, 입력한 시간은 어디로도 보내지 않고 저장하지도 않습니다. 탭을 닫으면 입력값도 사라집니다. 사이트는 방문 통계(Google Analytics)를 쓰지만 입력한 값은 담기지 않습니다.",
        },
      ],
      en: [
        {
          question: "What is the decimal hours format used for?",
          answer:
            "For hourly rates and billable hours on invoices. 1 hour 30 minutes shows as 1.50h and 8 hours 5 minutes as 8.08h, rounded to two decimal places.",
        },
        {
          question: "Can the total go negative?",
          answer:
            "Yes. If the − rows add up to more than the + rows, the total gets a − sign. Subtracting 9h 20m worked from an 8-hour target gives −1:20:00, meaning 1h 20m more than the target.",
        },
        {
          question: "Can I include seconds in a time block?",
          answer:
            "Yes. Each row accepts hours, minutes and seconds. If you don't need seconds, just leave them at 0.",
        },
        {
          question: "Is the time I enter saved anywhere?",
          answer:
            "No. Calculation happens in your browser on this device, and the times you enter are not sent or saved. Close the tab and they are gone. The site uses visit statistics (Google Analytics), but your input is not included.",
        },
      ],
    },
    og: {
      ko: {
        title: "시간 더하기 빼기 계산기",
        subtitle: "시·분·초를 더하고 빼서 합계와 소수점 시간 구하기",
      },
      en: {
        title: "Time Calculator",
        subtitle: "Add and subtract hours and minutes, get decimal hours",
      },
    },
  },
  {
    slug: "time-converter",
    layout: "card",
    category: "date-time",
    actions: ["convert"],
    searchTerms: {
      ko: ["분 시간 변환", "시간 분 변환", "시간 일 환산", "시간 단위 변환기", "시간을 일로 바꾸기", "몇 주인지 계산", "근무일 환산"],
      en: ["hours to days", "hours to days calculator", "minutes to hours", "convert weeks to hours", "workdays from hours"],
    },
    ready: true,
    indexable: true,
    name: { ko: "시간 단위 변환기", en: "Time Converter" },
    relatedTools: ["time-calculator", "flex-work-calculator", "lunar-solar-converter"],
    seo: {
      ko: {
        title: "시간 단위 변환기 | 분·일·주·개월 환산, 근무일 기준까지",
        description:
          "분·시간·일·주·개월·년을 서로 환산합니다. 하루 8시간·주 5일 근무 기준으로 바꾸면 200시간이 며칠 근무인지 바로 알 수 있습니다.",
        keywords: ["분 시간 변환", "시간 분 변환", "시간 일 환산", "시간 단위 변환", "시간 단위 변환기", "시간 일 주 변환기", "근무일 환산", "hours to days"],
      },
      en: {
        title: "Hours to Days Converter | Calendar Days or 8-Hour Workdays",
        description:
          "Convert minutes, hours, days, weeks, months and years. Switch between calendar days (24 h) and 8-hour workdays to see how many workdays 200 hours is.",
        keywords: ["time converter", "hours to days converter", "hours to weeks", "time unit converter", "hours days weeks months calculator", "hours to work days", "convert hours to days 8 hour workday"],
      },
    },
    content: {
      ko: {
        card: "분·시간·일·주·개월·년을 서로 환산하고, 하루 8시간 근무 기준으로도 계산합니다.",
        description:
          "분·시간·일·주·개월·년을 서로 환산합니다. 하루 8시간·주 5일 근무 기준으로 바꾸면 200시간이 며칠 근무인지 바로 알 수 있습니다.",
        howItWorks: ["시간 입력: 숫자를 넣고 단위 고르기", "계산 기준: 캘린더 기준 또는 근무 기준 고르기", "변환 결과: 필요한 단위의 값 복사"],
        aeo: {
          what: "시간 단위 변환기는 분·시간·일·주·개월·년을 서로 환산하고, 하루를 24시간(캘린더 기준)이나 8시간(근무 기준)으로 계산해 모든 단위를 한 번에 보여 주는 도구입니다.",
          who: "프로젝트 견적을 근무일·주 단위로 바꿔야 하는 PM, 교육·온보딩 일정을 시간으로 따져야 하는 직장인을 위한 도구입니다.",
          how: "숫자와 단위를 넣으면 초·분·시간·일·주·개월·년으로 바꾼 값을 한 화면에 보여 줍니다. 계산 기준을 바꾸면 모든 단위가 그 기준으로 다시 계산됩니다.",
          why: "200시간이 몇 주인지, 2주가 몇 시간인지 같은 계산을 매번 손으로 하지 않아도 되기 때문입니다.",
        },
        guide: [
          {
            heading: "캘린더 기준과 근무 기준, 같은 '일'이 다른 시간이 되는 이유",
            body: [
              "\"3일\"은 맥락에 따라 다른 시간입니다. 캘린더 기준으로는 1일 = 24시간이라 3일은 72시간이지만, 업무 공수로 말하는 3일(맨데이)은 보통 하루 8시간 근무라 24시간입니다. 공수 3일을 캘린더 기준으로 시간으로 바꾸면 3배로 부풀려집니다.",
              "계산 기준을 바꾸면 모든 단위가 그 기준으로 다시 계산됩니다. 흘러간 시간이면 캘린더 기준, 업무 공수면 근무 기준을 고르세요.",
            ],
          },
          {
            heading: "월(month) 변환이 근사값인 이유",
            body: [
              "1개월은 28일부터 31일까지 달마다 길이가 다르기 때문에, 다른 단위처럼 고정된 환산 비율이 없습니다. 이 도구는 캘린더 기준에서 1개월 = 30.44일(365.25일 ÷ 12), 근무 기준에서 1개월 = 21.75 근무일(연 261 근무일 ÷ 12)이라는 평균값을 씁니다. 연간 평균으로 잡은 근사치라 2월(28일)이나 31일까지 있는 달의 실제 일수와는 차이가 납니다.",
              "분기·반기 단위로 대략적인 기간을 추산할 때는 충분히 쓸 만하지만, 특정 월의 정확한 날짜 수가 필요하면 캘린더를 직접 확인해야 합니다.",
            ],
          },
        ],
        examples: [
          {
            title: "프로젝트 견적의 시간을 근무일로 환산",
            input: "200시간 (근무 기준)",
            result: "25근무일 (5주)",
            note: "하루 8시간, 주 5일로 나눈 값입니다. 캘린더 기준이면 200시간은 약 8.33일로, 실제 근무일 수보다 훨씬 작게 나옵니다.",
          },
          {
            title: "온보딩 기간을 시간 단위로 확인",
            input: "2주 (근무 기준)",
            result: "80시간 (10근무일)",
            note: "온보딩이나 교육 일정을 시간 단위 커리큘럼으로 짤 때 몇 주가 총 몇 시간인지 확인합니다.",
          },
          {
            title: "분기 프로젝트 기간을 개월로 추산",
            input: "90일 (캘린더 기준)",
            result: "약 2.96개월 (화면 표시 2.9569)",
            note: "1개월을 평균 30.44일로 계산하므로 90일은 3개월보다 조금 짧게 나옵니다. 분기 로드맵을 대략적인 개월 수로 말할 때 씁니다.",
          },
        ],
        limitations: [
          "월(month) 단위는 실제 달력의 날짜 수가 아니라 연간 평균(캘린더 30.44일, 근무 21.75일)에 기반한 근사값입니다. 2월처럼 짧은 달이나 31일까지 있는 달의 실제 일수와는 차이가 납니다.",
          "근무 기준은 1일 8시간·1주 5일·연 261 근무일이라는 일반적인 값을 고정으로 씁니다. 실제 회사의 소정근로시간이나 주 4일제처럼 다른 근무 형태는 반영하지 않습니다.",
          "공휴일·연차처럼 일정에 따라 달라지는 날은 빼지 않습니다. 특정 달의 실제 영업일로 따지려면 유연근무 잔여시간 계산기를 쓰세요.",
          "단순 단위 환산기입니다. 특정 날짜에서 특정 날짜까지의 실제 캘린더 일수를 세는 기능은 제공하지 않습니다.",
        ],
      },
      en: {
        card: "Convert minutes, hours, days, weeks and months, on a calendar or 8-hour workday basis.",
        description:
          "Convert minutes, hours, days, weeks, months and years. Switch between calendar days (24 h) and 8-hour workdays to see how many workdays 200 hours is.",
        howItWorks: ["Enter time: type a number and pick a unit", "Calculation basis: choose calendar or work", "Conversions: copy the unit you need"],
        aeo: {
          what: "A Time Converter converts between minutes, hours, days, weeks, months and years, counting a day as 24 hours (calendar) or 8 hours (work), and shows every unit at once.",
          who: "It is for PMs turning project estimates into workdays or weeks, and for anyone working out how many hours a training or onboarding schedule takes.",
          how: "Enter a number and pick a unit, and the value appears in seconds, minutes, hours, days, weeks, months and years. Switching the basis recalculates every unit.",
          why: "It answers questions like how many weeks 200 hours is, or how many hours 2 weeks is, without working them out by hand each time.",
        },
        guide: [
          {
            heading: "Why the same 'day' means different amounts of time",
            body: [
              "\"Three days\" depends on context. On a calendar basis a day is 24 hours, so three days is 72 hours; three person-days of work usually means 8-hour workdays, 24 hours in total. Converting three person-days to hours on a calendar basis triples the number.",
              "Switching the basis recalculates every unit. Use calendar for elapsed time and work for effort.",
            ],
          },
          {
            heading: "Why month conversions are approximate",
            body: [
              "A month runs anywhere from 28 to 31 days, so unlike the other units, there's no fixed ratio to convert with. This tool uses annual averages: 1 month = 30.44 days on a calendar basis (365.25 / 12), and 1 month = 21.75 working days on a work basis (261 working days / 12). Because it is a yearly average, it differs from the real length of February (28 days) or a 31-day month.",
              "It's accurate enough for rough quarter- or half-year estimates, but check an actual calendar if you need the precise day count of a particular month.",
            ],
          },
        ],
        examples: [
          {
            title: "Converting a project estimate's hours to working days",
            input: "200 hours (work basis)",
            result: "25 working days (5 weeks)",
            note: "Divided at 8 hours a day and 5 days a week. On a calendar basis, 200 hours is about 8.33 days, far fewer than the workdays it takes.",
          },
          {
            title: "Checking an onboarding period in hours",
            input: "2 weeks (work basis)",
            result: "80 hours (10 working days)",
            note: "Useful for turning a new-hire onboarding program or training schedule into an hour-based curriculum.",
          },
          {
            title: "Estimating a quarterly project length in months",
            input: "90 days (calendar basis)",
            result: "About 2.96 months (shown as 2.9569)",
            note: "A month is counted as the 30.44-day average, so 90 days comes out slightly under 3 months. Useful for describing a quarterly roadmap in rough months.",
          },
        ],
        limitations: [
          "The month unit is an approximation based on the annual average (30.44 calendar days, 21.75 working days), not the actual number of days in a real calendar month. It differs from a short month like February or a 31-day month.",
          "Work basis uses fixed, generic figures: 8 hours a day, 5 days a week, 261 working days a year. It does not reflect a specific company's contracted hours or a 4-day workweek.",
          "Public holidays and leave are not taken out. For the actual business days in a given month, use the Flex Work Calculator.",
          "This is a plain unit converter. It does not count the actual calendar days between two specific dates.",
        ],
      },
    },
    faq: {
      ko: [
        {
          question: "캘린더 기준과 근무 기준의 차이는 무엇인가요?",
          answer:
            "캘린더 기준은 1일 = 24시간, 1주 = 7일로 계산합니다. 근무 기준은 1일 = 8시간, 1주 = 5일(40시간)로 계산합니다. 프로젝트 공수에는 근무 기준을, 흘러간 시간이나 일반 시간 변환에는 캘린더 기준을 쓰세요.",
        },
        {
          question: "월(month) 변환은 어떻게 계산되나요?",
          answer:
            "캘린더 기준에서 1개월 = 30.44일(365.25/12), 근무 기준에서 1개월 = 21.75일(261/12, 1년 261 근무일 기준)로 계산합니다. 정확한 월 수는 달마다 일수가 다르므로 근사값입니다.",
        },
        {
          question: "어떤 단위까지 지원하나요?",
          answer:
            "초(seconds), 분(minutes), 시간(hours), 일(days), 주(weeks), 월(months), 년(years) 7개 단위를 지원합니다. 입력 단위로 어느 단위든 선택할 수 있습니다.",
        },
        {
          question: "하루 소정근로시간이 8시간이 아니면 어떻게 하나요?",
          answer:
            "근무 기준은 하루 8시간·주 5일로 고정돼 있습니다. 하루 7시간 회사라면 시간 단위 결과를 7로 나누어 근무일을 구하세요. 예를 들어 140시간은 하루 7시간 기준 20근무일입니다.",
        },
        {
          question: "입력한 값이 어딘가에 저장되나요?",
          answer:
            "아니요. 변환은 이 기기의 브라우저 안에서 끝나고, 입력한 값은 어디로도 보내지 않고 저장하지도 않습니다. 사이트는 방문 통계(Google Analytics)를 쓰지만 입력한 값은 담기지 않습니다.",
        },
      ],
      en: [
        {
          question: "What is the difference between calendar and work basis?",
          answer:
            "Calendar basis uses 1 day = 24 hours and 1 week = 7 days. Work basis uses 1 day = 8 hours and 1 week = 5 days (40 hours). Use work basis for project effort and calendar basis for elapsed time or general conversions.",
        },
        {
          question: "How is a month calculated?",
          answer:
            "On calendar basis, 1 month = 30.44 days (365.25 ÷ 12). On work basis, 1 month = 21.75 working days (261 ÷ 12, based on 261 working days per year). These are averages since months vary in length.",
        },
        {
          question: "Which units are supported?",
          answer:
            "Seconds, minutes, hours, days, weeks, months and years: 7 units in total. You can pick any of them as the input unit.",
        },
        {
          question: "What if my workday is not 8 hours?",
          answer:
            "Work basis is fixed at 8 hours a day and 5 days a week. For a 7-hour workday, divide the hours result by 7. For example, 140 hours is 20 workdays at 7 hours a day.",
        },
        {
          question: "Is anything I enter saved anywhere?",
          answer:
            "No. Conversion happens in your browser on this device, and the values you enter are not sent or saved. The site uses visit statistics (Google Analytics), but your input is not included.",
        },
      ],
    },
    og: {
      ko: {
        title: "시간 단위 변환기",
        subtitle: "분·시간·일·주 환산, 하루 8시간 근무 기준까지",
      },
      en: {
        title: "Time Converter",
        subtitle: "Hours to days and weeks, on calendar or 8-hour workdays",
      },
    },
  },
  {
    slug: "lunar-solar-converter",
    layout: "card",
    category: "date-time",
    actions: ["convert"],
    searchTerms: {
      ko: [
        "음력 양력 변환",
        "양력 음력 변환",
        "음력 생일 양력 변환",
        "음력 생일 양력으로",
        "올해 음력 생일",
        "제사 날짜 양력",
        "올해 음력 날짜",
        "음력 변환기 띠",
        "띠 확인",
        "윤달 확인",
      ],
      en: [
        "lunar to solar",
        "korean lunar calendar converter",
        "lunar birthday to solar",
        "korean lunar birthday",
        "korean lunar calendar date",
        "leap month",
      ],
    },
    scope: { ko: "1901~2100년", en: "1901-2100" },
    ready: true,
    indexable: true,
    verifiedAt: LUNAR_VERIFIED_AT,
    name: { ko: "음력 양력 변환기", en: "Lunar Calendar Converter" },
    relatedTools: ["kst-utc-converter", "time-calculator", "time-converter"],
    seo: {
      ko: {
        title: "음력 양력 변환기 | 한국천문연구원 기준, 생일·윤달·띠",
        description:
          "음력 생일·제사 날짜를 올해 양력으로, 그 반대로도 바꿉니다. 한국천문연구원 기준으로 윤달과 띠까지 보여 주며 1901~2100년을 지원합니다.",
        keywords: ["음력 양력 변환기", "음력 양력 변환", "양력 음력 변환", "음력 생일 양력 변환", "음력 생일 계산", "음력 변환기 띠", "음력 변환기", "음력 날짜 변환", "음력 계산기", "윤달 계산", "양력 음력 계산기"],
      },
      en: {
        title: "Korean Lunar Calendar Converter | Lunar to Solar, Leap Months",
        description:
          "Find this year's solar date for a lunar birthday or memorial day, or the lunar date of any solar day. Handles leap months and shows the zodiac, 1901-2100.",
        keywords: ["korean lunar calendar converter", "lunar to solar", "solar to lunar", "lunar calendar converter", "korean lunar birthday", "lunar birthday converter", "korean lunar calendar", "lunar date converter", "leap month", "korean calendar converter"],
      },
    },
    content: {
      ko: {
        card: "음력 생일·제사 날짜를 양력으로, 양력을 음력으로 바꾸고 윤달과 띠까지 확인합니다.",
        description:
          "음력 생일·제사 날짜를 올해 양력으로, 그 반대로도 바꿉니다. 한국천문연구원 기준으로 윤달과 띠까지 보여 주며 1901~2100년을 지원합니다.",
        howItWorks: [
          "변환 방향 선택: 양력 → 음력 또는 음력 → 양력",
          "연·월·일 입력: 음력 생일의 올해 날짜는 연도에 올해를 넣기",
          "윤달 선택: 그해 그 달에 윤달이 있을 때만",
          "변환 결과와 간지·띠 확인",
        ],
        aeo: {
          what: "음력 양력 변환기는 음력 생일·제사 날짜를 양력으로, 양력 날짜를 음력으로 바꾸고 윤달과 간지·띠를 함께 확인하는 도구입니다. 한국천문연구원 기준의 한국 음력으로 1901~2100년 날짜를 변환하며, 윤달은 그해 그 달에 실제로 있을 때만 고를 수 있습니다.",
          who: "부모님 음력 생신이나 제사, 설·추석 같은 음력 날짜를 올해 달력에 옮기는 사람, 양력 날짜가 음력으로 며칠인지 확인하려는 사람이 씁니다.",
          how: "변환 방향을 고르고 연·월·일을 넣으면 바로 반대 달력의 날짜로 바꾸고, 그 날짜가 속한 음력 해의 간지와 띠를 함께 표시합니다. 음력을 양력으로 바꿀 때는 그해 그 달에 윤달이 있는지 확인해 윤달 선택을 열어 줍니다.",
          why: "음력 생일은 해마다 양력 날짜가 바뀌어, 달력에 반복 일정으로 넣으면 어긋납니다. 음력 3월 12일은 2026년에 양력 4월 28일, 2027년에 4월 18일이라 해마다 다시 확인해야 합니다.",
        },
        guide: [
          {
            heading: "음력 날짜가 매년 옮겨 다니는 이유",
            body: [
              "음력은 달이 차고 기우는 주기(약 29.53일)를 한 달로 삼습니다. 12달을 모으면 354일 정도라 태양력 1년보다 11일쯤 짧고, 그래서 같은 음력 생일이 양력으로는 해마다 11일 안팎 앞당겨집니다. 그대로 두면 십여 년 만에 설날이 여름으로 밀려나므로, 약 2~3년에 한 번 같은 달을 두 번 넣어 계절을 맞춥니다. 이렇게 끼워 넣은 달이 윤달입니다.",
              "그래서 부모님 생신이나 제사를 음력으로 지내는 집은 해마다 양력 날짜를 새로 확인해야 합니다. 어느 해 어느 달에 윤달을 넣을지는 달과 해의 실제 움직임을 계산해 정하므로, 손으로 환산하기는 어렵습니다.",
            ],
          },
          {
            heading: "윤달을 만났을 때",
            body: [
              "윤달이 있는 해에는 같은 숫자의 달이 두 번 나옵니다. 2025년이 그런 해로, 평달 6월 다음에 윤6월이 왔습니다. 음력 6월 15일은 평달로 양력 7월 9일, 윤달로 8월 8일입니다. 이런 해에 생일을 어느 쪽에 쇠는지는 집안마다 다릅니다. 보통은 평달을 따르고, 제사는 윤달을 피해 평달에 지내는 관례가 널리 쓰입니다.",
              "이 변환기의 음력 → 양력에서는 그해 그 달에 윤달이 있을 때만 윤달 선택을 켤 수 있습니다. 켤 수 없고 '이 달에는 윤달이 없습니다'가 보이면 그해 그 달에는 윤달이 없으니 평달 날짜를 그대로 쓰면 됩니다.",
            ],
          },
          {
            heading: "간지와 띠는 언제 바뀌는가",
            body: [
              "변환 결과에는 그 날짜가 속한 음력 해의 간지(갑자·을축 등 60갑자)와 띠가 함께 표시됩니다. 자주 헷갈리는 것은 띠가 바뀌는 시점입니다. 이 도구는 음력 1월 1일(설날)을 해의 경계로 삼습니다. 그래서 양력 1월이나 2월 초에 태어났어도 음력 설 전이면 앞 해의 띠가 됩니다. 예를 들어 양력 2026년 1월 20일은 음력 2025년 12월 2일이라 을사년, 뱀띠입니다.",
              "사주에서는 입춘(양력 2월 4일 무렵)을 해의 경계로 보기도 해서, 1월~2월 초에 태어난 사람의 띠는 기준에 따라 달라질 수 있습니다. 일상에서는 음력 설 기준을 많이 씁니다.",
            ],
          },
        ],
        examples: [
          {
            title: "음력 생일을 올해 양력 날짜로 확인",
            input: "음력 → 양력 · 2026년 3월 12일 · 평달",
            result: "양력 2026년 4월 28일 화요일 · 간지 병오년 · 띠 말",
            note: "연도에는 태어난 해가 아니라 확인할 해를 넣습니다. 같은 음력 3월 12일이 2027년에는 4월 18일 일요일이라, 달력에 반복 일정으로 넣지 말고 해마다 다시 확인하세요.",
          },
          {
            title: "양력 날짜가 음력 며칠인지 확인",
            input: "양력 → 음력 · 2026년 8월 18일",
            result: "음력 2026년 7월 6일 (평달) · 간지 병오년 · 띠 말",
            note: "제사나 명절이 음력으로 며칠인지 거꾸로 확인할 때 씁니다. 결과가 윤달에 속하면 날짜 앞에 '윤달' 표시가 붙습니다.",
          },
          {
            title: "윤달이 든 해: 2025년 음력 6월",
            input: "음력 → 양력 · 2025년 6월 15일 · 평달과 윤달",
            result: "평달 6월 15일은 양력 7월 9일 수요일, 윤6월 15일은 8월 8일 금요일",
            note: "윤달 선택을 켤 수 없다면 그해 그 달에는 윤달이 없습니다.",
          },
        ],
        sources: LUNAR_SOURCES.map((x) => ({ label: x.label.ko, url: x.url })),
        limitations: [
          "지원 범위는 1901년부터 2100년까지입니다. 이 범위를 벗어난 날짜는 변환되지 않으며, 조선시대 문헌의 날짜 고증 같은 용도에는 쓸 수 없습니다.",
          "한국 음력(한국 표준시 기준)으로 변환합니다. 1901~2050년은 한국천문연구원 역서를 따르는 표를 쓰고, 한국천문연구원이 아직 발표하지 않은 2051~2100년은 같은 규칙(합삭과 중기를 한국 표준시로 판정)으로 계산합니다. 이 계산은 1912~2050년 한국천문연구원 날짜와 모든 달의 초하루가 일치하지만, 2051년 이후 날짜는 한국천문연구원이 역서를 내면 달라질 수 있습니다.",
          "띠는 음력 정월 초하루를 기준으로 바뀝니다. 입춘을 해의 경계로 보는 사주 관습과는 결과가 다를 수 있어, 양력 1월~2월 초 출생자는 용도에 맞는 기준을 확인해야 합니다.",
          "음력 날짜에는 시각 개념이 없습니다. 자시(밤 11시 이후)를 다음 날로 치는 전통 계산이 필요하다면 이 도구의 결과에 별도 보정이 필요합니다.",
        ],
      },
      en: {
        card: "Turns a lunar birthday or memorial date into its solar date, or a solar date into its lunar date, with leap months and zodiac.",
        description:
          "Find this year's solar date for a lunar birthday or memorial day, or the lunar date of any solar day. Handles leap months and shows the zodiac, 1901-2100.",
        howItWorks: [
          "Choose the direction: Solar → Lunar or Lunar → Solar",
          "Enter the year, month and day: for this year's date of a lunar birthday, enter this year",
          "Turn on Leap month: only when that month has one in that year",
          "Read the result with its ganzhi year and zodiac",
        ],
        aeo: {
          what: "A Lunar Calendar Converter turns a lunar birthday or memorial date into its solar date, or a solar date into its lunar date, with leap months and zodiac. It follows the Korean lunar calendar of the Korea Astronomy and Space Science Institute for 1901 to 2100, and the leap-month option opens only when that month really has a leap month in the chosen year.",
          who: "People who keep a parent's birthday, ancestral rites or holidays such as Seollal and Chuseok on the lunar calendar and need this year's solar date, or who want to know the lunar date of a solar day.",
          how: "Choose a direction and enter a year, month and day; the date in the other calendar appears at once, with the ganzhi year and zodiac animal of the lunar year it falls in. When converting lunar to solar, it checks whether that month has a leap month in that year and only then lets you turn the option on.",
          why: "A lunar birthday lands on a different solar date every year, so a repeating calendar entry drifts. The 12th day of the 3rd lunar month is 28 April in 2026 but 18 April in 2027, so it needs checking again each year.",
        },
        guide: [
          {
            heading: "Why lunar dates move around the solar calendar",
            body: [
              "The lunar calendar takes one month as a full cycle of moon phases, about 29.53 days. Twelve of those come to roughly 354 days, some eleven days short of a solar year, which is why the same lunar birthday lands about eleven days earlier on the solar calendar each year. Left alone that would push Seollal into summer within a dozen or so years, so roughly every two to three years an extra month is inserted to pull the calendar back in line. That inserted month is the intercalary, or leap, month.",
              "So a family that keeps birthdays or ancestral rites on the lunar calendar has to look up the solar date again every year. Which year and month get a leap month is decided from the actual motion of the moon and sun, so converting by hand is not practical.",
            ],
          },
          {
            heading: "What to do when there is a leap month",
            body: [
              "In a year with a leap month, the same month number occurs twice. 2025 was such a year: the ordinary 6th month was followed by a leap 6th month. The 15th day of the 6th lunar month fell on 9 July in the ordinary month and on 8 August in the leap month. Which one a birthday is kept on in such a year varies by family. The ordinary month is the usual choice, and ancestral rites in particular are widely kept in the ordinary month rather than the leap one.",
              "In this converter's Lunar → Solar direction, the Leap month option can only be turned on for months that actually have one in that year. If it stays off and 'No leap month for this month' appears, that month has no leap month that year and the ordinary date applies.",
            ],
          },
          {
            heading: "When the sexagenary cycle and zodiac sign change",
            body: [
              "Each conversion also shows the ganzhi (the sixty-term sexagenary cycle) and zodiac animal of the lunar year the date falls in. The common confusion is when the animal changes. This tool uses the first day of the first lunar month (Seollal) as the boundary, so someone born in January or early February before the lunar new year takes the previous year's animal. For example, 20 January 2026 is the 2nd day of the 12th lunar month of 2025, in the 乙巳 year, the year of the Snake.",
              "Some traditions in Chinese astrology instead place the boundary at Lichun, around 4 February, which means the animal for anyone born between January and early February can differ depending on the convention. For everyday use, the lunar new year boundary is the usual one.",
            ],
          },
        ],
        examples: [
          {
            title: "Finding this year's solar date for a lunar birthday",
            input: "Lunar → Solar · 12th day of the 3rd month, 2026 · ordinary month",
            result: "Solar 28 April 2026, Tuesday · ganzhi 丙午 · zodiac Horse",
            note: "Enter the year you want to check, not the birth year. The same lunar date falls on Sunday 18 April in 2027, so look it up each year instead of setting a repeating calendar entry.",
          },
          {
            title: "Looking up the lunar date for a solar day",
            input: "Solar → Lunar · 18 August 2026",
            result: "Lunar 6th day of the 7th month, 2026 (ordinary month) · ganzhi 丙午 · zodiac Horse",
            note: "Use this direction to work out which lunar day a holiday or memorial falls on. If the result is in a leap month, a 'Leap' badge appears before the month.",
          },
          {
            title: "A year with a leap month: the 6th month of 2025",
            input: "Lunar → Solar · 15th day of the 6th month, 2025 · ordinary and leap",
            result: "Ordinary month: Wednesday 9 July 2025 · leap month: Friday 8 August 2025",
            note: "If the Leap month option cannot be turned on, that year and month has no leap month.",
          },
        ],
        sources: LUNAR_SOURCES.map((x) => ({ label: x.label.en, url: x.url })),
        limitations: [
          "The supported range is 1901 to 2100. Dates outside it are not converted, so it cannot be used for dating historical records.",
          "It converts on the Korean lunar calendar, based on Korea Standard Time. For 1901 to 2050 it uses a table that follows the Korea Astronomy and Space Science Institute (KASI) almanac. KASI has not yet published 2051 to 2100, so those years are calculated with the same rule (new moons and principal solar terms dated in Korea Standard Time). That calculation matches KASI on the first day of every month from 1912 to 2050, but dates after 2050 may change once KASI publishes its almanac.",
          "The zodiac animal changes at the first day of the first lunar month. Traditions that use Lichun as the boundary will disagree for anyone born in January or early February, so check which convention your purpose needs.",
          "Lunar dates carry no time of day. If you need the traditional rule that counts the hours after 11pm as the next day, adjust the result yourself.",
        ],
      },
    },
    faq: {
      ko: [
        {
          question: "음력 양력 변환기란 어떤 도구인가요?",
          answer:
            "음력 생일·제사·명절 같은 음력 날짜를 원하는 해의 양력 날짜로, 양력 날짜를 음력으로 바꾸는 도구입니다. 윤달이 있는 달은 평달과 윤달을 나눠 변환하고, 결과와 함께 그 날짜가 속한 음력 해의 간지와 띠를 보여 줍니다.",
        },
        {
          question: "윤달은 어떻게 처리하나요?",
          answer:
            "'음력 → 양력'에서 연도와 월을 고르면, 그해 그 달에 윤달이 있을 때만 '윤달' 선택을 켤 수 있습니다. 켜면 윤달 날짜를 양력으로 바꿉니다. 예를 들어 2025년 음력 6월 15일은 평달이면 양력 7월 9일, 윤달이면 8월 8일입니다. '양력 → 음력'에서는 결과가 윤달에 속하면 날짜에 '윤달' 표시가 붙습니다.",
        },
        {
          question: "올해 음력 생일은 양력으로 며칠인가요?",
          answer:
            "'음력 → 양력'에서 연도에 태어난 해가 아니라 올해를 넣고, 음력 생일의 월·일을 고르면 올해 양력 날짜가 나옵니다. 음력 3월 12일 생일이라면 2026년에는 양력 4월 28일, 2027년에는 4월 18일입니다. 태어난 달이 윤달이었다면 그해에 같은 윤달이 있을 때만 윤달로 변환할 수 있고, 윤달이 없는 해에는 평달 날짜로 지내는 것이 일반적입니다.",
        },
        {
          question: "어느 기간의 날짜까지 변환할 수 있나요?",
          answer:
            "1901년 1월 1일부터 2100년 12월 31일까지의 양력 날짜를 지원합니다. 그 범위 안의 음력 날짜도 모두 변환 가능합니다.",
        },
        {
          question: "입력한 날짜가 어딘가에 저장되나요?",
          answer:
            "아니요. 날짜는 지금 쓰는 기기 안에서 변환하고, 이 사이트의 서버로 보내거나 저장하지 않습니다. 페이지를 새로 열면 오늘 날짜로 돌아갑니다. 사이트가 쓰는 방문 통계(Google Analytics)에도 입력한 날짜는 담기지 않습니다.",
        },
        {
          question: "간지와 띠는 어떤 기준으로 정하나요?",
          answer:
            "그 날짜가 속한 음력 해를 기준으로 하고, 해가 바뀌는 시점은 음력 1월 1일(설날)입니다. 그래서 양력 2026년 1월 20일은 음력으로 2025년 12월 2일이라 을사년, 뱀띠로 나옵니다. 입춘을 해의 경계로 삼는 사주 관습과는 1월~2월 초에 태어난 사람의 띠가 다를 수 있습니다.",
        },
        {
          question: "일 목록에 30일이 없는 달이 있어요.",
          answer:
            "음력 한 달은 29일이나 30일입니다. 이 변환기는 그해 그 달에 실제로 있는 날만 일 목록에 보여 주므로, 29일까지인 달에는 30일이 나오지 않습니다. 월을 바꾸면 고른 날이 그 달의 마지막 날을 넘지 않도록 자동으로 맞춰집니다.",
        },
        {
          question: "한국천문연구원 달력과 날짜가 같은가요?",
          answer:
            "1901~2050년은 같습니다. 한국천문연구원 역서를 따르는 표로 변환하고, 중국 음력과 날짜가 갈리는 날(2027년 설날은 한국 2월 7일, 중국 2월 6일)과 윤달(2017년 한국 윤5월, 중국 윤6월)을 한국천문연구원 변환 결과와 대조해 확인했습니다. 2051~2100년은 한국천문연구원이 아직 발표하지 않아, 합삭과 중기를 한국 표준시로 판정하는 같은 규칙으로 계산합니다.",
        },
      ],
      en: [
        {
          question: "What is a Lunar Calendar Converter?",
          answer:
            "It turns a lunar date such as a birthday, memorial day or holiday into its solar (Gregorian) date for any year, or a solar date into its lunar date. Months that have a leap month are converted separately for the ordinary and leap month, and each result shows the ganzhi year and zodiac animal of the lunar year it falls in.",
        },
        {
          question: "How are leap months handled?",
          answer:
            "In Lunar → Solar, after you pick a year and month, the Leap month option can be turned on only if that month has a leap month in that year. Turn it on to convert the leap-month date. For example, the 15th day of the 6th lunar month of 2025 is 9 July in the ordinary month and 8 August in the leap month. In Solar → Lunar, a 'Leap' badge appears when the result falls in a leap month.",
        },
        {
          question: "How do I find my Korean lunar birthday on this year's calendar?",
          answer:
            "Choose Lunar → Solar, enter this year rather than your birth year, and pick the month and day of your lunar birthday. A birthday on the 12th day of the 3rd lunar month falls on 28 April in 2026 and 18 April in 2027. If you were born in a leap month, you can only convert to that leap month in years that have it; in other years the birthday is usually kept on the ordinary month.",
        },
        {
          question: "What date range is supported?",
          answer:
            "Solar dates from January 1, 1901 to December 31, 2100 are supported, along with all corresponding lunar dates within that range.",
        },
        {
          question: "Are the dates I enter saved anywhere?",
          answer:
            "No. Dates are converted on the device you are using and are not sent to this site's server or saved. Reopen the page and it goes back to today's date. The visitor statistics the site uses (Google Analytics) do not include the dates you enter either.",
        },
        {
          question: "Which zodiac animal applies to a January birthday?",
          answer:
            "The animal follows the lunar year, which starts on the first day of the first lunar month (Seollal). So 20 January 2026 is the 2nd day of the 12th lunar month of 2025 and shows the 乙巳 year, the year of the Snake. Traditions that start the year at Lichun, around 4 February, can give a different animal for January and early February births.",
        },
        {
          question: "Does it match the official Korean lunar calendar?",
          answer:
            "From 1901 to 2050, yes. It converts with a table that follows the almanac of the Korea Astronomy and Space Science Institute (KASI), and dates where the Korean and Chinese lunar calendars differ, such as Seollal 2027 (7 February in Korea, 6 February in China) and the 2017 leap month (5th month in Korea, 6th in China), were checked against KASI's converter. KASI has not yet published 2051 to 2100, so those years are calculated with the same rule, dating new moons and principal solar terms in Korea Standard Time.",
        },
      ],
    },
    og: {
      ko: {
        title: "음력 양력 변환기",
        subtitle: "음력 생일·제사 날짜를 양력으로, 윤달과 띠까지",
      },
      en: {
        title: "Lunar Calendar Converter",
        subtitle: "Lunar birthdays to solar dates, with leap months and zodiac",
      },
    },
  },

  // ── 근무·휴가 (work-leave) ────────────────────
  {
    slug: "flex-work-calculator",
    layout: "card",
    category: "work-leave",
    actions: ["calculate"],
    searchTerms: {
      ko: ["유연근무 계산기", "선택근무제 계산기", "남은 근무시간 계산기", "이번 달 남은 근무시간", "하루 몇 시간 일해야", "월 소정근로시간"],
      en: ["flexible working hours calculator", "flex work calculator", "hours left this month", "remaining work hours this month", "hours per day needed"],
    },
    ready: true,
    indexable: true,
    verifiedAt: FLEXWORK_VERIFIED_AT,
    name: { ko: "유연근무 잔여시간 계산기", en: "Flex Work Calculator" },
    relatedTools: ["time-calculator", "annual-leave-calculator", "salary-calculator"],
    seo: {
      ko: {
        title: "유연근무 계산기 | 남은 근무시간·하루 평균, 공휴일 반영",
        description:
          "유연근무제에서 이번 달 남은 근무시간과 하루 평균 필요시간을 계산합니다. 공휴일과 연차·반차를 빼고 시간이 남는지 모자라는지 보여 줍니다.",
        keywords: ["유연근무 계산기", "남은 근무시간 계산기", "선택근무제 계산기", "유연근무제", "목표 근무시간", "월 근무시간 계산", "월 근로시간 계산", "근무시간 채우기 계산"],
      },
      en: {
        title: "Flexible Working Hours Calculator | Hours Left This Month",
        description:
          "Work out the hours left this month on a flexible schedule and the daily average you need. Korean public holidays and your leave come off the target first.",
        keywords: ["flexible working hours calculator", "flex work calculator", "flexible work hours calculator", "remaining work hours calculator", "hours left this month calculator", "monthly target hours"],
      },
    },
    content: {
      ko: {
        card: "휴가와 공휴일을 빼고 이번 달 남은 근무시간과 하루 평균 필요시간을 계산합니다.",
        description:
          "유연근무제에서 이번 달 남은 근무시간과 하루 평균 필요시간을 계산합니다. 공휴일과 연차·반차를 빼고 시간이 남는지 모자라는지 보여 줍니다.",
        howItWorks: [
          "근무 조건: 연·월과 1일 소정근로시간 입력",
          "사용한 휴가: 연차·반차·시간차 입력",
          "현재 누적 근무시간: 근태 시스템의 이번 달 합계 입력",
          "하루 평균과 여유·부족 확인",
        ],
        aeo: {
          what: "유연근무 잔여시간 계산기는 이번 달 목표 근무시간에서 쓴 휴가와 일한 시간을 빼고, 남은 영업일마다 하루 몇 시간씩 일해야 하는지 계산하는 도구입니다. 영업일에서 주말과 대한민국 공휴일을 빼고 목표를 잡습니다.",
          who: "선택적 근로시간제·시차출퇴근제처럼 한 달 근무시간을 스스로 맞춰야 하는 직장인을 위한 도구입니다.",
          how: "연도·월·1일 소정근로시간을 넣으면 주말과 공휴일을 뺀 영업일로 월 목표시간을 구하고, 연차·반차·시간차를 빼 실제 목표를 계산합니다. 현재 누적 근무시간을 넣으면 남은 목표를 남은 영업일로 나눠 하루 평균 필요시간과 여유·부족을 보여 줍니다.",
          why: "매달 엑셀이나 손으로 하던 계산을 공휴일과 휴가까지 넣어 한 화면에서 끝낼 수 있기 때문입니다.",
        },
              guide: [
          {
            heading: "유연근무는 월 중간에 남은 시간을 확인해야 합니다",
            body: [
              "선택적 근로시간제나 시차출퇴근제를 쓰면 하루 몇 시간을 일할지는 자유롭지만, 정산 단위(보통 한 달) 안에서 총 근무시간은 맞춰야 합니다. 이 총량은 매달 다릅니다. 영업일이 20일인 달과 22일인 달은 하루 8시간 기준으로 목표가 16시간 차이 나고, 공휴일과 연차가 겹치면 감으로 계산하기 어려워집니다.",
              "그래서 월말에 가서야 시간이 모자란 걸 알고 며칠을 몰아서 일하게 되기 쉽습니다. 월 중간에 이 계산기로 남은 영업일 동안 하루 평균 몇 시간씩 일하면 되는지 확인해 두면, 마지막 주에 몰아치는 일을 줄일 수 있습니다.",
            ],
          },
          {
            heading: "계산이 이루어지는 순서",
            body: [
              "먼저 선택한 연·월에서 주말을 빼고, 공휴일 제외 옵션이 켜져 있으면 대한민국 공휴일(설날·추석 연휴와 대체공휴일 포함)까지 뺀 영업일 수를 셉니다. 여기에 1일 소정근로시간을 곱한 값이 그 달의 기본 목표 시간입니다.",
              "다음으로 사용한 휴가를 차감합니다. 연차는 소정근로시간 하루치, 반차는 그 절반, 시간차는 입력한 시간만큼 목표에서 빠집니다. 소정근로시간을 8시간이 아닌 값으로 바꾸면 연차·반차 차감량도 함께 조정되므로, 주 35시간제처럼 기준이 다른 회사도 그대로 쓸 수 있습니다.",
              "마지막으로 현재까지 누적 근무시간을 넣으면 남은 목표를 남은 영업일로 나눠 하루 평균 필요시간을 냅니다. 남은 영업일은 오늘을 기준으로 세며, 오늘 근무분을 이미 누적에 넣었는지에 따라 '오늘 포함' 옵션을 켜고 끄면 됩니다.",
            ],
          },
          {
            heading: "결과를 읽는 법",
            body: [
              "하루 평균 필요시간이 소정근로시간보다 크면 남은 기간에 더 일해야 하고, 작으면 여유가 있습니다. 하루 10시간을 넘기 시작하면 남은 날로 채우기 빠듯하므로, 남은 연차 계획을 조정하거나 관리자와 정산 방식을 상의해 보세요.",
              "여유가 크게 남았다면 초과분이 이월되는지 확인하세요. 회사마다 정산 규정이 달라 초과 근무시간이 다음 달로 넘어가기도 하고 그달에 소멸하기도 합니다. 이 계산기는 목표 대비 현재 위치만 보여 주며 회사의 정산 규정은 반영하지 않습니다.",
            ],
          },
        ],
        examples: [
          {
            title: "월 중간에 페이스 점검",
            input: "2026년 11월 · 1일 소정근로 8시간 · 영업일 21일 · 연차 1일 사용 · 현재까지 72시간 근무 · 남은 영업일 11일",
            result: "목표 160시간(168 − 8), 남은 88시간, 하루 평균 8시간",
            note: "하루 평균이 소정근로시간과 같으면 지금 페이스를 유지하면 됩니다. 8을 넘으면 이미 뒤처진 것이고, 밑돌면 여유가 있는 것입니다.",
          },
          {
            title: "연휴가 낀 달의 목표 확인",
            input: "2026년 9월(추석 연휴) · 1일 소정근로 8시간 · 공휴일 제외 켬",
            result: "영업일 19일, 월 기본 목표 152시간",
            note: "공휴일 제외를 끄면 영업일 22일, 176시간으로 목표가 24시간 부풀려집니다. 연휴가 있는 달에 목표가 이상하게 크다면 이 옵션을 확인해 보세요.",
          },
          {
            title: "주 35시간제 회사에서 사용",
            input: "2026년 11월 · 1일 소정근로 7시간 · 반차 1회 사용",
            result: "월 기본 목표 147시간(21일 × 7), 반차 3.5시간 차감, 목표 143.5시간",
            note: "소정근로시간 하나만 바꾸면 목표·연차·반차 계산이 모두 그 기준을 따릅니다.",
          },
        ],
        sources: FLEXWORK_SOURCES.map((x) => ({ label: x.label.ko, url: x.url })),
        limitations: [
          "공휴일 데이터는 2025~2027년 대한민국 공휴일만 지원합니다. 2026년 5월 개정 규정에 따라 2026년부터 노동절(5월 1일)과 제헌절(7월 17일), 임기만료 선거일(2026년 6월 3일 지방선거)도 공휴일로 뺍니다. 그 밖의 연도나 다른 국가의 공휴일, 회사 창립기념일 같은 개별 휴무일은 반영되지 않으므로 직접 시간차로 차감해야 합니다.",
          "연장·야간·휴일근로 가산수당은 계산하지 않습니다. 이 도구는 시간 총량만 다룹니다.",
          "정산기간을 한 달로 가정합니다. 정산기간이 3개월인 선택근무제나 3개월·6개월 단위 탄력적 근로시간제라면 월별 결과를 그대로 적용할 수 없습니다.",
          "회사의 실제 근태 기록과 대조하지 않습니다. 누적 근무시간은 직접 입력한 값이므로, 근태 시스템 수치와 다르면 결과도 함께 어긋납니다.",
        ],
      },
      en: {
        card: "Hours left this month and the daily average you need, with leave and holidays taken out.",
        description:
          "Work out the hours left this month on a flexible schedule and the daily average you need. Korean public holidays and your leave come off the target first.",
        howItWorks: [
          "Your schedule: enter the year, month and daily hours",
          "Leave used: enter full-day, half-day and hourly leave",
          "Hours worked so far: enter this month's total from your time tracking",
          "Check the daily average and balance",
        ],
        aeo: {
          what: "A Flex Work Calculator takes this month's target hours, subtracts the leave you used and the hours you worked, and shows how many hours a day you need on each remaining business day. Weekends and Korean public holidays are removed from the business days first.",
          who: "It is for employees on flexible or flextime schedules who have to make up a monthly total of hours themselves.",
          how: "Enter the year, month and your standard daily hours; it builds the monthly target from business days (weekends and public holidays removed), then deducts annual, half-day and hourly leave. Add your hours worked so far and it divides the remaining target by the remaining business days to show the daily average and your surplus or deficit.",
          why: "It does the monthly spreadsheet math, holidays and leave included, on one screen.",
        },
              guide: [
          {
            heading: "On flex time, check the hours left mid-month",
            body: [
              "Under a flexible or flextime schedule you choose how long to work each day, but the total still has to land within the settlement period, usually a month. That total changes every month. A 20-business-day month and a 22-day month differ by 16 hours at 8 hours a day, and once holidays and leave overlap it is hard to keep in your head.",
              "So the shortfall often shows up at month end, followed by several long days to catch up. Check mid-month how many hours a day you need across the remaining business days, and the last week is less likely to turn into a scramble.",
            ],
          },
          {
            heading: "How the calculation runs",
            body: [
              "It starts by counting the business days in the selected month with weekends removed, and, if the holiday option is on, Korean public holidays too, including the Seollal and Chuseok periods and substitute holidays. Multiplying that by your standard daily hours gives the month's base target.",
              "Leave is then deducted: annual leave as one full day of standard hours, half-day leave as half of that, and hourly leave by the hours you enter. Because the deductions scale with the standard daily hours field, a company on a 35-hour week can use the tool as-is.",
              "Finally, entering the hours you have worked so far divides the remaining target by the remaining business days to produce the daily average. Remaining days are counted from today, and the \"count today\" option lets you match whether today's hours are already included in your total.",
            ],
          },
          {
            heading: "Reading the result",
            body: [
              "If the required daily average is higher than your standard daily hours, you are behind; lower means you have slack. Past ten hours a day, the remaining days get tight, so consider adjusting your leave plans or talking to your manager about the settlement.",
              "If you have a large surplus, check whether it carries over. Company rules differ: some roll excess hours into the next period, others let them expire. This tool shows only your position against the target and does not apply your employer's settlement policy.",
            ],
          },
        ],
        examples: [
          {
            title: "A mid-month pace check",
            input: "November 2026 · 8 standard hours · 21 business days · 1 day of annual leave used · 72 hours worked · 11 business days left",
            result: "Target 160 hours (168 − 8), 88 remaining, 8 hours per day",
            note: "When the daily average equals your standard hours, keep the current pace. Above 8 you are already behind; below it you have room.",
          },
          {
            title: "Checking the target in a month with a long holiday",
            input: "September 2026 (Chuseok holidays) · 8 standard hours · holiday option on",
            result: "19 business days, base target 152 hours",
            note: "With the holiday option off it counts 22 business days and 176 hours, inflating the target by 24 hours. If a holiday month's target looks too high, check this option.",
          },
          {
            title: "Using it at a company on a 35-hour week",
            input: "November 2026 · 7 standard hours · one half-day of leave",
            result: "Base target 147 hours (21 days × 7), half-day deducts 3.5 hours, target 143.5 hours",
            note: "Changing that one field makes the target, annual leave and half-day maths all follow the same basis.",
          },
        ],
        sources: FLEXWORK_SOURCES.map((x) => ({ label: x.label.en, url: x.url })),
        limitations: [
          "Holiday data covers Korean public holidays for 2025-2027 only. Under the regulations amended in 2026, Labour Day (1 May), Constitution Day (17 July) and regular election days (the 3 June 2026 local elections) are also removed from 2026. Other years, other countries, and company-specific days off such as a founding anniversary are not included and have to be entered as hourly leave.",
          "It does not calculate overtime, night or holiday pay premiums. This tool deals in hours only.",
          "It assumes a one-month settlement period. With a three-month selective hours scheme or a three- or six-month flexible hours scheme, the monthly result does not apply directly.",
          "It never checks your employer's attendance system. Hours worked is whatever you type, so if that differs from the official record the result differs too.",
        ],
      },
    },
    faq: {
      ko: [
        {
          question: "공휴일은 어떻게 반영되나요?",
          answer:
            "‘공휴일 제외’ 옵션을 켜면 대한민국 공휴일(설날·추석·대체공휴일 포함)을 영업일에서 빼고 계산합니다. 공휴일에도 출근하는 회사라면 옵션을 꺼서 주말만 빼세요. 공휴일 데이터는 2025~2027년만 있어, 그 밖의 연도는 주말만 빼고 화면에 그 사실을 표시합니다.",
        },
        {
          question: "연차·반차·시간차는 어떻게 차감되나요?",
          answer:
            "연차는 1일 소정근로시간만큼, 반차는 그 절반만큼, 시간차는 입력한 시간만큼 목표 근무시간에서 차감합니다. 소정근로시간을 8시간이 아닌 값(예: 7시간)으로 바꾸면 연차·반차 차감도 그 기준으로 함께 조정됩니다.",
        },
        {
          question: "‘남은 영업일’은 어느 날짜를 기준으로 하나요?",
          answer:
            "오늘 날짜를 기준으로, 이번 달 남은 영업일을 셉니다. ‘오늘 포함’ 옵션으로 오늘을 남은 영업일에 넣을지 뺄지 선택할 수 있어요. 과거 달을 선택하면 남은 영업일은 0이 되고, 미래 달은 그 달 전체 영업일을 보여줍니다.",
        },
        {
          question: "입력한 근무시간이 어딘가에 저장되나요?",
          answer:
            "아니요. 계산은 이 기기의 브라우저 안에서 끝나고, 입력한 근무시간과 휴가는 어디로도 보내지 않고 저장하지도 않습니다. 탭을 닫으면 입력값도 사라집니다. 사이트는 방문 통계(Google Analytics)를 쓰지만 입력한 값은 담기지 않습니다.",
        },
      ],
      en: [
        {
          question: "How are public holidays handled?",
          answer:
            "With “Exclude public holidays” on, Korean public holidays (including Seollal, Chuseok and substitute holidays) are removed from the business days. If your workplace runs on public holidays, turn it off to remove weekends only. Holiday data covers 2025-2027; for other years only weekends are removed and the screen says so.",
        },
        {
          question: "How is annual, half-day and hourly leave deducted?",
          answer:
            "Annual leave is deducted as one full day of your standard hours, half-day leave as half of that, and hourly leave by the hours you enter. If you set daily hours to something other than 8 (say 7), the annual and half-day deductions scale to that value too.",
        },
        {
          question: "Which date do the remaining business days use?",
          answer:
            "They are counted from today through the end of the selected month. The “Count today” option lets you include or exclude today. Pick a past month and remaining days is 0; pick a future month and it shows that month's full business days.",
        },
        {
          question: "Are the hours I enter saved anywhere?",
          answer:
            "No. Calculation happens in your browser on this device, and the hours and leave you enter are not sent or saved. Close the tab and they are gone. The site uses visit statistics (Google Analytics), but your input is not included.",
        },
      ],
    },
    og: {
      ko: {
        title: "유연근무 잔여시간 계산기",
        subtitle: "이번 달 남은 근무시간과 하루 평균, 휴가·공휴일 반영",
      },
      en: {
        title: "Flex Work Calculator",
        subtitle: "Hours left this month and the daily average you need",
      },
    },
  },
  {
    slug: "annual-leave-calculator",
    layout: "card",
    category: "work-leave",
    actions: ["calculate"],
    searchTerms: {
      ko: [
        "연차 개수 계산기",
        "연차 며칠",
        "회계연도 연차 계산기",
        "회계년도 연차 계산기",
        "1년 미만 연차",
        "연차 발생일",
        "연차 소멸일",
        "퇴사 연차 정산",
        "퇴사 시 연차 정산",
        "미사용 연차수당 계산",
        "3년차 연차",
        "단시간 근로자 연차",
      ],
      en: [
        "how many annual leave days",
        "first year annual leave",
        "calendar year annual leave",
        "leave expiry date",
        "leave payout on resignation",
        "unused leave pay",
        "part-time annual leave",
      ],
    },
    scope: { ko: "대한민국 근로기준법", en: "South Korea · Labor Standards Act" },
    ready: true,
    indexable: false,
    verifiedAt: ANNUAL_LEAVE_VERIFIED_AT,
    name: { ko: "연차 계산기", en: "Korea Annual Leave Calculator" },
    relatedTools: ["severance-pay-calculator", "unemployment-benefit-calculator", "flex-work-calculator"],
    seo: {
      ko: {
        title: "연차 계산기 | 입사일·회계연도 비교와 퇴사 정산까지",
        description:
          "입사일로 지금까지 생긴 연차 개수와 다음 발생일·소멸일을 근로기준법대로 계산합니다. 회계연도 기준과 비교해 퇴사 때 정산할 일수도 보여 줍니다.",
        keywords: [
          "연차 계산기",
          "연차 개수 계산기",
          "회계연도 연차 계산기",
          "1년 미만 연차",
          "연차 발생일",
          "퇴사 연차 정산",
          "3년차 연차",
          "연차수당 계산",
          "단시간 근로자 연차",
          "근로기준법 제60조",
        ],
      },
      en: {
        title: "Korea Annual Leave Calculator | Hire Date vs Calendar Year",
        description:
          "See the annual leave you have earned in Korea and when it accrues and expires. Compare hire date and calendar-year bases and the shortfall paid on leaving.",
        keywords: [
          "korea annual leave calculator",
          "korea annual leave calendar year vs hire date",
          "korea annual leave days",
          "labor standards act article 60",
          "korea paid leave first year",
          "korea annual leave calendar year",
          "korea unused leave pay",
        ],
      },
    },
    content: {
      ko: {
        card: "입사일로 지금까지 생긴 연차와 다음 발생일·소멸일을 계산하고, 회계연도 기준과 비교해 퇴사 때 정산할 일수를 보여줍니다.",
        description:
          "입사일로 지금까지 생긴 연차 개수와 다음 발생일·소멸일을 근로기준법대로 계산합니다. 회계연도 기준과 비교해 퇴사 때 정산할 일수도 보여 줍니다.",
        howItWorks: [
          "부여 기준 선택: 입사일 기준 또는 회계연도 기준",
          "재직 상태 선택: 재직 중 또는 퇴사 예정",
          "입사일과 기준일(퇴사 예정이면 마지막 근무일) 입력",
          "남은 연차와 발생 내역, 두 기준의 총 발생 비교 확인",
        ],
        aeo: {
          what: "연차 계산기는 입사일로 지금까지 생긴 연차와 다음 발생일·소멸일을 구하고, 회계연도 기준과 비교해 퇴사할 때 정산할 일수를 계산하는 도구입니다. 근로기준법 제60조의 1년 미만 월 단위 연차, 1년을 채운 다음 날 생기는 15일, 2년마다 1일씩 붙는 가산 연차(25일 한도)를 날짜 단위로 셉니다.",
          who: "올해 쓸 수 있는 연차를 확인하려는 직장인, 퇴사나 이직 전 남은 연차와 연차수당을 확인하려는 사람, 직원 연차를 부여하는 소규모 회사의 인사·총무 담당자가 씁니다.",
          how: "입사 후 1년 미만에는 1개월 개근마다 1일(최대 11일), 1년을 채운 다음 날 15일, 그 뒤 2년마다 1일을 더해 25일까지 계산합니다. 기간은 민법 제160조에 따라 입사일에서 다시 세고, 회계연도 기준은 15 × 입사 연도 재직일수 ÷ 365 로 비례 연차를 계산합니다.",
          why: "정확히 1년 일하고 퇴사하면 15일이 생기지 않고, 1년 미만에 생긴 11일은 입사 1년이 되는 날까지만 쓸 수 있어 하루 차이로 일수가 달라집니다. 회사가 회계연도 기준으로 부여했다면 퇴사할 때 모자란 일수를 수당으로 정산받아야 하므로, 휴가 계획과 퇴사 전 확인에 씁니다.",
        },
        guide: [
          {
            heading: "연차는 언제 며칠 생기나요",
            body: [
              "입사 후 1년이 되기 전에는 1개월을 개근할 때마다 1일의 유급휴가가 생깁니다(근로기준법 제60조 제2항). 1년이 되기 전까지 11번 생기므로 최대 11일입니다. 예를 들어 3월 1일에 입사했다면 4월 1일부터 다음 해 2월 1일까지 매월 1일씩 생깁니다.",
              "1년 동안 80% 이상 출근하면 1년을 채운 다음 날 15일이 생깁니다(제60조 제1항). 예전에는 1년차에 쓴 연차를 이 15일에서 뺐습니다. 이 차감 규정은 2017년 11월 28일 공포되고 2018년 5월 29일 시행된 개정으로 삭제되었고, 2017년 5월 30일 이후 입사자부터 적용됩니다. 그래서 지금은 1년차 11일과 2년차 15일을 따로 받아, 입사 후 2년 동안 최대 26일입니다.",
              "3년 이상 근속하면 최초 1년을 넘는 근속 2년마다 1일이 더해집니다(제60조 제4항). 근속 3년을 채우면 16일, 5년이면 17일이 되고, 21년부터는 한도인 25일입니다.",
              "기간은 달력으로 셉니다(민법 제160조). 1월 31일에 입사했다면 2월에는 31일이 없으므로 첫 1개월은 2월 말일에 끝나고 3월 1일에 첫 연차가 생깁니다. 계산기는 매번 입사일에서 다시 세어 말일 입사자도 날짜가 밀리지 않게 합니다.",
            ],
          },
          {
            heading: "입사일 기준과 회계연도 기준은 무엇이 다른가요",
            body: [
              "연차는 사람마다 입사일을 기준으로 계산하는 것이 원칙입니다. 다만 노사가 합의하면 관리 편의를 위해 매년 1월 1일에 전 직원 연차를 한꺼번에 부여하는 회계연도 기준을 쓸 수 있습니다.",
              "회계연도 기준에서 연도 중에 입사한 사람은 다음 해 1월 1일에 15일 × 입사 연도 재직일수 ÷ 365 만큼을 비례해서 받고, 1년 미만 월 단위 연차는 이와 별도로 계속 생깁니다. 7월 1일 입사자라면 입사 연도에 184일을 일했으므로 다음 해 1월 1일에 약 7.56일을 받습니다.",
              "회계연도 기준으로 받은 연차가 퇴사할 때 입사일 기준으로 계산한 연차보다 적으면, 회사는 부족한 일수만큼 수당으로 보상해야 합니다(고용노동부 2018년 설명자료). 재직 상태를 '퇴사 예정'으로 바꾸고 마지막 근무일을 넣으면, 계산기의 '두 기준의 총 발생 비교'가 정산할 일수를 보여줍니다.",
            ],
          },
          {
            heading: "1년만 일하고 퇴사하면 15일을 받나요",
            body: [
              "연차는 기간을 채운 다음 날 재직하고 있어야 생깁니다. 대법원은 1년 기간제 근로자가 1년을 채우고 바로 근로관계가 끝나면 15일의 연차는 생기지 않는다고 보았고(대법원 2021다227100), 고용노동부도 같은 취지로 해석을 바꾸었습니다.",
              "그래서 3월 1일에 입사해 다음 해 2월 28일까지 일하고 퇴사하면 1년 미만 월 단위 연차 11일만 생깁니다. 하루 더 일해 3월 1일까지 재직하면 15일이 함께 생깁니다. 계산기에서 '퇴사 예정'을 고르고 마지막 근무일을 넣으면 이 경계가 그대로 반영됩니다.",
              "월 단위 연차도 같습니다. 입사 후 1개월이 끝나는 날 퇴사하면 그 달의 1일은 생기지 않고, 다음 날까지 재직해야 생깁니다.",
            ],
          },
          {
            heading: "연차는 언제 소멸하고, 못 쓴 연차는 수당으로 받나요",
            body: [
              "연차는 생긴 날부터 1년 동안 쓰지 않으면 소멸합니다. 1년 미만 월 단위 연차는 2020년 개정으로 입사 후 1년이 되는 날까지만 쓸 수 있습니다. 회사 사정으로 쓰지 못한 경우에는 소멸하지 않습니다.",
              "쓰지 못하고 소멸한 연차는 1일 통상임금을 기준으로 미사용 연차수당을 청구할 수 있습니다. 다만 회사가 근로기준법 제61조의 절차대로 서면으로 사용을 촉진했는데도 쓰지 않았다면 보상 의무가 없습니다.",
              "아직 쓸 수 있는 기간이 남은 연차를 연말에 미리 수당으로 일괄 정산하는 것은 허용되지 않습니다. 퇴사하면 남은 연차는 쓸 수 없게 되므로 그 일수만큼 수당으로 받습니다. 연차수당이 퇴직금의 평균임금에 들어가는지는 지급 사유가 언제 생겼는지에 따라 다릅니다. 고용노동부 행정해석은 퇴직 전 1년 사이에 지급 사유가 생긴 연차수당은 그 3/12을 평균임금에 넣고, 퇴직하면서 처음 생긴 미사용 연차수당은 넣지 않는 것으로 봅니다.",
            ],
          },
        ],
        examples: [
          {
            title: "2025년 3월 입사자의 2026년 10월 연차",
            input: "입사일 기준 · 입사일 2025-03-01 · 기준일 2026-10-01",
            result: "지금까지 발생 26일 · 월 단위 11일은 2026-02-28 소멸 · 지금 쓸 수 있는 연차 15일 · 다음 발생 2027-03-01 15일",
            note: "1년 미만에 생긴 11일은 입사 1년이 되는 날까지만 쓸 수 있습니다. 2026년 3월 1일에 생긴 15일은 2027년 2월 28일까지 씁니다.",
          },
          {
            title: "7월 입사자의 회계연도 비례 연차",
            input: "회계연도 기준 · 입사일 2025-07-01 · 기준일 2026-07-01",
            result: "월 단위 11일(2025-08-01 ~ 2026-06-01) · 2026-01-01 비례 연차 7.56일 · 합계 18.56일 · 2027-01-01 15일",
            note: "15 × 184 ÷ 365 = 7.56일입니다. 소수점은 회사 규정에 따라 처리하되 근로자에게 불리하지 않게 해야 합니다.",
          },
          {
            title: "회계연도 기준으로 받다가 퇴사하는 경우",
            input: "회계연도 기준 · 입사일 2025-07-01 · 퇴사 예정 · 마지막 근무일 2026-12-31",
            result: "회계연도 기준 18.56일 · 입사일 기준 26일 · 정산할 차이 7.44일",
            note: "입사일 기준이면 2026-07-01에 15일이 생기지만, 회계연도 기준의 다음 15일은 2027-01-01에 생겨 퇴사 전에 받지 못합니다. 모자란 7.44일은 수당으로 정산합니다.",
          },
          {
            title: "1년 계약이 끝나 퇴사하는 경우",
            input: "입사일 기준 · 입사일 2025-03-01 · 퇴사 예정 · 마지막 근무일 2026-02-28",
            result: "발생 11일 · 15일은 발생하지 않음",
            note: "마지막 근무일이 2026-03-01 이면 1년을 채운 다음 날 재직하므로 15일이 함께 생겨 26일이 됩니다.",
          },
          {
            title: "근속 10년차와 주 20시간 단시간 근로자",
            input: "입사일 2016-03-02 · 기준일 2026-03-02 · 주 40시간 / 같은 조건에서 주 20시간",
            result: "근속 10년 정기 연차 19일(가산 4일) / 주 20시간이면 같은 19일이 76시간",
            note: "단시간 근로자는 통상 근로자 연차일수 × (소정근로시간 ÷ 통상 근로자 소정근로시간) × 8시간으로 시간 단위 연차를 받고, 1시간 미만은 1시간으로 봅니다.",
          },
        ],
        sources: ANNUAL_LEAVE_SOURCES.map((x) => ({ label: x.label.ko, url: x.url })),
        limitations: [
          "근로기준법이 정한 최소 연차만 계산합니다. 회사 취업규칙이나 단체협약이 더 많은 휴가를 정했다면 그 기준이 우선합니다.",
          "출근율은 '매년 80% 이상'을 기본으로 하고, 80% 미만인 해는 하나만 지정해 개근 월 수로 계산합니다. 일 단위 출근 기록과 출근으로 보는 기간(업무상 재해·출산전후휴가·육아휴직 등)의 세부 계산은 반영하지 않습니다.",
          "2017년 5월 29일 이전 입사자에게 적용됐을 수 있는 옛 차감 규정은 반영하지 않고 현행 규정으로 계산합니다.",
          "회계연도 기준의 가산 연차는 1월 1일까지 채운 입사일 기준 근속 연수로 계산합니다. 회사마다 가산 시작 연도를 다르게 운영할 수 있습니다.",
          "단시간 근로자는 시행령 [별표 2] 산식으로 시간 단위만 계산하며, 회사별 소정근로시간 구조나 시간 단위 사용 방식은 반영하지 않습니다.",
          "연차수당은 입력한 1일 통상임금으로 단순 계산합니다. 통상임금 산정과 수당 지급일은 계산하지 않습니다.",
        ],
      },
      en: {
        card: "Annual leave earned from your start date in Korea, the next accrual and expiry, and the calendar-year shortfall to settle when you leave.",
        description:
          "See the annual leave you have earned in Korea and when it accrues and expires. Compare hire date and calendar-year bases and the shortfall paid on leaving.",
        howItWorks: [
          "Choose the granting basis: hire date or calendar year",
          "Choose your status: employed or leaving",
          "Enter your start date and an as-of date (or your last working day if leaving)",
          "Read the remaining leave, the accrual history and the total earned on each basis",
        ],
        aeo: {
          what: "A Korea Annual Leave Calculator shows the leave earned from your start date, the next accrual and expiry, and the calendar-year shortfall to settle when you leave. It counts Article 60 of the Labor Standards Act by date: monthly days in the first year, 15 days the day after a full year, and 1 more day every 2 years up to 25.",
          who: "Employees in Korea checking how much leave they can take this year, people checking remaining leave and leave pay before resigning, and HR or office staff at small companies who grant leave.",
          how: "In the first year it adds 1 day per fully attended month (up to 11), then 15 days the day after one year is completed, plus 1 more day every 2 years up to 25. Periods are counted on the calendar from the start date under Article 160 of the Civil Act, and the calendar-year basis gives pro rata leave of 15 × days worked in the start year ÷ 365.",
          why: "Working exactly one year and leaving does not earn the 15 days, and the 11 first-year days can only be used until your first anniversary, so one day can change the count. If your employer grants leave by calendar year, any shortfall against the hire date basis must be paid out when you leave.",
        },
        guide: [
          {
            heading: "When leave accrues and how much",
            body: [
              "Before the first anniversary, you earn 1 day of paid leave for each month of full attendance (Labor Standards Act, Art. 60(2)). That happens 11 times before the year ends, so up to 11 days. Starting on 1 March, for example, a day is added on the 1st of each month from 1 April to 1 February.",
              "With at least 80% attendance over the year, 15 days accrue the day after the year is completed (Art. 60(1)). First-year days used were once deducted from these 15. That deduction was removed by an amendment promulgated on 28 November 2017 and in force from 29 May 2018, and the change covers people hired on or after 30 May 2017. So the first year's 11 days and the second year's 15 are now separate, up to 26 days over two years.",
              "From three years of service, 1 day is added for every 2 years beyond the first (Art. 60(4)). Three years gives 16 days, five years 17, and from 21 years the 25-day cap applies.",
              "Periods follow the calendar (Civil Act, Art. 160). If you start on 31 January, February has no 31st, so the first month ends on the last day of February and the first day of leave accrues on 1 March. The calculator counts from the start date each time so month-end starters do not drift.",
            ],
          },
          {
            heading: "Hire date basis vs calendar-year basis",
            body: [
              "Leave is calculated from each employee's start date by default. With agreement from employees, an employer may instead grant everyone's leave on 1 January each year for simpler administration.",
              "On the calendar-year basis, someone who joined mid-year receives 15 days × days worked in the start year ÷ 365 on the following 1 January, while first-year monthly leave keeps accruing separately. A 1 July starter worked 184 days in the start year, so receives about 7.56 days on 1 January.",
              "If calendar-year leave adds up to less than hire date leave when you leave, the employer must pay out the shortfall (Ministry of Employment and Labor guide, 2018). Set your status to 'Leaving' and enter your last working day, and the calculator's 'Total earned on each basis' shows the days to settle.",
            ],
          },
          {
            heading: "Do you get 15 days after working exactly one year?",
            body: [
              "Leave accrues only if you are still employed the day after the period ends. Korea's Supreme Court held that a worker on a one-year fixed-term contract whose employment ends right at one year does not earn the 15 days (Supreme Court 2021Da227100), and the Ministry of Employment and Labor updated its interpretation to match.",
              "So someone who starts on 1 March and works until 28 February the next year earns only the 11 monthly days. Working one more day, through 1 March, adds the 15 days. Choose 'Leaving' and enter your last working day to see this boundary.",
              "Monthly leave works the same way: leaving on the last day of a month of service does not earn that month's day unless you are still employed the next day.",
            ],
          },
          {
            heading: "When leave expires and whether unused leave is paid",
            body: [
              "Leave expires if not used within one year of accruing. Since a 2020 amendment, first-year monthly leave can only be used until the first anniversary. Leave you could not take because of the employer does not expire.",
              "Leave that expires unused can be claimed as pay based on the daily ordinary wage. The employer owes nothing, however, if it formally promoted the leave in writing under Article 61 and you still did not use it.",
              "Paying out leave at year end while it can still be used is not allowed. When you leave the company, the remaining days can no longer be taken, so they are paid out. Whether leave pay counts toward the average wage for severance pay depends on when it became payable. The Ministry of Employment and Labor's interpretation counts 3/12 of leave pay that became payable within the year before leaving, but not unused-leave pay that arises only because you leave.",
            ],
          },
        ],
        examples: [
          {
            title: "October 2026 balance for a March 2025 starter",
            input: "Hire date basis · start 2025-03-01 · as of 2026-10-01",
            result: "26 days earned · 11 monthly days expired on 2026-02-28 · 15 days available · next 15 days on 2027-03-01",
            note: "The 11 first-year days can only be used until the first anniversary. The 15 days that accrued on 1 March 2026 can be used until 28 February 2027.",
          },
          {
            title: "Pro rata leave for a July starter",
            input: "Calendar-year basis · start 2025-07-01 · as of 2026-07-01",
            result: "11 monthly days (2025-08-01 to 2026-06-01) · 7.56 pro rata days on 2026-01-01 · 18.56 days in total · 15 days on 2027-01-01",
            note: "15 × 184 ÷ 365 = 7.56 days. The employer's rules decide the rounding, but it must not leave the employee worse off.",
          },
          {
            title: "Leaving while on the calendar-year basis",
            input: "Calendar-year basis · start 2025-07-01 · leaving · last working day 2026-12-31",
            result: "Calendar year 18.56 days · hire date 26 days · 7.44 days to settle",
            note: "On the hire date basis 15 days accrue on 2026-07-01, but the next calendar-year 15 days only arrive on 2027-01-01, after you have left. The missing 7.44 days are paid out.",
          },
          {
            title: "Leaving when a one-year contract ends",
            input: "Hire date basis · start 2025-03-01 · leaving · last working day 2026-02-28",
            result: "11 days earned · the 15 days do not accrue",
            note: "With a last working day of 2026-03-01 you are employed the day after the year ends, so the 15 days accrue too, for 26 in total.",
          },
          {
            title: "Ten years of service, and a 20-hour part-timer",
            input: "Start 2016-03-02 · as of 2026-03-02 · 40 hours a week / same dates at 20 hours a week",
            result: "19 days for year 10 (4 extra) / at 20 hours a week the same 19 days become 76 hours",
            note: "Part-time workers receive leave in hours: full-time days × (contracted hours ÷ full-time hours) × 8, with any part of an hour counted as a full hour.",
          },
        ],
        sources: ANNUAL_LEAVE_SOURCES.map((x) => ({ label: x.label.en, url: x.url })),
        limitations: [
          "It calculates only the statutory minimum. If your company's rules or collective agreement give more leave, those apply.",
          "Attendance is assumed to be at least 80% every year, and one year under 80% can be set with its number of fully attended months. Daily attendance records and the detail of periods treated as attendance (work injury, maternity leave, parental leave and so on) are not modelled.",
          "An older deduction rule that may have applied to people who started on or before 29 May 2017 is not modelled; current rules are used.",
          "On the calendar-year basis, extra days for long service use full years from the start date completed by 1 January. Employers may start the extra days in a different year.",
          "Part-time leave is calculated in hours with the Annex 2 formula only. Company-specific hour patterns and how hourly leave is taken are not modelled.",
          "Leave pay is a simple multiplication by the daily ordinary wage you enter. The ordinary wage itself and the payment date are not calculated.",
        ],
      },
    },
    faq: {
      ko: [
        {
          question: "입사 1년 미만이면 연차가 며칠인가요?",
          answer:
            "1개월을 개근할 때마다 1일씩 생겨 1년이 되기 전까지 최대 11일입니다. 이 11일은 입사 후 1년이 되는 날까지 써야 하고, 1년을 채운 다음 날 생기는 15일과는 별개입니다.",
        },
        {
          question: "3년차 연차는 며칠인가요?",
          answer:
            "근속 3년을 채운 다음 날 16일이 생깁니다. 최초 1년을 넘는 근속 2년마다 1일씩 더해지므로 근속 1·2년은 15일, 3·4년은 16일, 5·6년은 17일이고, 21년부터는 한도인 25일입니다.",
        },
        {
          question: "1년만 일하고 퇴사하면 15일을 받나요?",
          answer:
            "아니요. 연차는 1년을 채운 다음 날 재직하고 있어야 생기므로, 정확히 1년 일하고 퇴사하면 1년 미만 월 단위 연차 11일만 생깁니다(대법원 2021다227100). 1년을 채운 다음 날까지 재직하면 15일이 함께 생깁니다.",
        },
        {
          question: "회사가 회계연도 기준으로 연차를 주면 손해인가요?",
          answer:
            "연도 중 입사자는 첫해에 비례 연차를 받아 시기에 따라 적어 보일 수 있습니다. 퇴사할 때 회계연도 기준으로 받은 연차가 입사일 기준보다 적으면 회사는 부족한 일수를 수당으로 보상해야 합니다. 예를 들어 2025년 7월 1일에 입사해 2026년 12월 31일까지 일하면 입사일 기준 26일, 회계연도 기준 18.56일이라 7.44일을 수당으로 정산합니다. 계산기에서 '퇴사 예정'을 고르면 이 차이가 바로 나옵니다.",
        },
        {
          question: "못 쓴 연차는 수당으로 받을 수 있나요?",
          answer:
            "연차는 생긴 날부터 1년 안에 쓰지 않으면 소멸하고, 소멸한 연차는 1일 통상임금 기준으로 수당을 청구할 수 있습니다. 회사가 근로기준법 제61조에 따라 서면으로 사용을 촉진했는데도 쓰지 않았다면 보상 의무가 없습니다. 퇴사하면 남은 연차는 수당으로 정산합니다.",
        },
        {
          question: "5인 미만 회사나 아르바이트도 연차가 있나요?",
          answer:
            "상시 근로자 4명 이하 사업장에는 연차 규정이 적용되지 않습니다. 4주 평균 주 15시간 미만으로 일하는 경우도 적용되지 않습니다. 주 15시간 이상인 단시간 근로자는 통상 근로자 연차를 소정근로시간 비율로 줄여 시간 단위로 받습니다.",
        },
        {
          question: "입력한 날짜와 임금이 어딘가에 저장되나요?",
          answer:
            "아니요. 날짜와 금액은 지금 쓰는 기기 안에서만 계산하고, 이 사이트의 서버로 보내거나 저장하지 않습니다. 페이지를 새로 열면 입사일은 비고 기준일은 오늘 날짜로 돌아갑니다. 사이트가 쓰는 방문 통계(Google Analytics)에도 입력한 날짜와 금액은 담기지 않습니다.",
        },
      ],
      en: [
        {
          question: "How much leave do I get in my first year in Korea?",
          answer:
            "One day for each month of full attendance, up to 11 days before your first anniversary. Those days must be used by the first anniversary and are separate from the 15 days that accrue the day after the first year ends.",
        },
        {
          question: "How many days do I get in my third year?",
          answer:
            "16 days accrue the day after three years of service. One day is added for every 2 years beyond the first, so years 1 and 2 give 15 days, years 3 and 4 give 16, years 5 and 6 give 17, and from year 21 the cap of 25 applies.",
        },
        {
          question: "Do I get 15 days if I leave after exactly one year?",
          answer:
            "No. Leave accrues only if you are still employed the day after the year ends, so working exactly one year and leaving earns only the 11 monthly days (Supreme Court 2021Da227100). Staying employed through the day after the anniversary adds the 15 days.",
        },
        {
          question: "Am I worse off if my employer uses the calendar year?",
          answer:
            "Mid-year starters receive pro rata leave in the first year, so the balance can look lower at times. If calendar-year leave adds up to less than hire date leave when you leave, the employer must pay out the shortfall. For example, someone who starts on 1 July 2025 and works until 31 December 2026 has 26 days on the hire date basis and 18.56 on the calendar-year basis, so 7.44 days are paid out. Choose 'Leaving' in the calculator to see this difference.",
        },
        {
          question: "Is unused leave paid out?",
          answer:
            "Leave expires if not used within a year of accruing, and expired leave can be claimed as pay based on the daily ordinary wage. The employer owes nothing if it formally promoted the leave in writing under Article 61 and you still did not use it. Remaining leave is paid out when you leave the company.",
        },
        {
          question: "Do small businesses and part-timers get annual leave?",
          answer:
            "Annual leave rules do not apply at workplaces with 4 or fewer regular employees, or to people working under 15 hours a week on a 4-week average. Part-timers working 15 hours or more receive full-time leave scaled by their hours, counted in hours.",
        },
        {
          question: "Are the dates and wage I enter saved anywhere?",
          answer:
            "No. The dates and amounts are calculated on the device you are using and are not sent to this site's server or saved. Reopen the page and the start date is empty again, with the as-of date set to today. The visitor statistics the site uses (Google Analytics) do not include the dates or amounts you enter either.",
        },
      ],
    },
    og: {
      ko: {
        title: "연차 계산기",
        subtitle: "입사일·회계연도 기준 연차와 퇴사 정산 차이",
      },
      en: {
        title: "Korea Annual Leave Calculator",
        subtitle: "Days earned, next accrual and the calendar-year shortfall",
      },
    },
  },

  // ── 급여·세금 (pay-tax) ────────────────────
  {
    slug: "salary-calculator",
    layout: "card",
    category: "pay-tax",
    actions: ["calculate"],
    searchTerms: {
      ko: [
        "연봉 실수령액",
        "월급 실수령액",
        "월급 실수령액 계산기",
        "2026 연봉 실수령액",
        "연봉 실수령액표",
        "세후 연봉",
        "세후 연봉 계산기",
        "세후 월급",
        "4대보험 공제액",
        "월급 공제 내역",
      ],
      en: [
        "korea salary calculator",
        "korea take-home pay",
        "monthly take-home pay",
        "after-tax salary korea",
        "korea net salary",
        "korean payroll deductions",
      ],
    },
    scope: { ko: "대한민국 · 기준일별 요율 적용", en: "South Korea · Rates by effective date" },
    ready: true,
    indexable: true,
    verifiedAt: POLICY_VERIFIED_AT,
    name: { ko: "연봉 실수령액 계산기", en: "Korea Salary Calculator" },
    relatedTools: ["freelancer-tax-calculator", "income-tax-calculator", "severance-pay-calculator"],
    seo: {
      ko: {
        title: "연봉 실수령액 계산기 | 월급 세후 금액·공제 내역까지",
        description:
          "세전 연봉·월급에서 4대보험과 소득세를 뺀 월 실수령액을 계산합니다. 계산일 기준 요율과 비과세 식대·부양가족을 반영합니다.",
        keywords: [
          "연봉 실수령액 계산기",
          "2026 연봉 실수령액",
          "월급 실수령액 계산기",
          "실수령액 계산기",
          "세후 연봉 계산기",
          "세후 월급 계산기",
          "연봉 실수령액표",
          "4대보험 계산기",
          "연봉 4000 실수령액",
          "연봉 3000 실수령액",
        ],
      },
      en: {
        title: "Korea Salary Calculator | Monthly Take-Home Pay After Tax",
        description:
          "Estimate monthly take-home pay in Korea from a gross salary after pension, health and employment insurance and income tax, with each deduction listed.",
        keywords: [
          "korea salary calculator",
          "korea take-home pay calculator",
          "korean salary after tax",
          "net salary calculator korea",
          "after tax salary korea",
          "korea net salary 2026",
          "korean income tax calculator",
          "salary net pay calculator",
        ],
      },
    },
    content: {
      ko: {
        card: "세전 연봉이나 월급에서 4대보험과 세금을 뺀 월 실수령액과 공제 내역을 계산합니다.",
        description:
          "세전 연봉·월급에서 4대보험과 소득세를 뺀 월 실수령액을 계산합니다. 계산일 기준 요율과 비과세 식대·부양가족을 반영합니다.",
        howItWorks: [
          "급여 형태(연봉·월급) 고르기",
          "세전 금액 입력",
          "공제 조건(비과세·부양가족·자녀·원천징수 비율) 정하기",
          "실수령액과 공제 상세 확인",
        ],
        aeo: {
          what: "연봉 실수령액 계산기는 세전 연봉이나 월급에서 4대보험과 근로소득세·지방소득세를 빼고 매달 받을 금액을 계산하는 도구입니다. 연 실수령액과 항목별 공제액을 함께 보여 주며, 계산일에 적용되는 보험료율과 국민연금 기준소득월액 상·하한을 반영합니다.",
          who: "이직 제안이나 연봉협상 금액을 매달 받는 돈으로 바꿔 보려는 직장인, 첫 급여명세서를 받기 전에 실수령액을 가늠하려는 사회초년생이 씁니다.",
          how: "연봉이면 12로 나눠 월 급여를 구하고, 비과세 금액을 뺀 과세소득에 국민연금·건강보험·장기요양·고용보험 근로자 부담분을 계산합니다. 근로소득세는 국세청 근로소득 간이세액표의 산출 방식을 근사해 부양가족 수, 20세 이하 자녀 수, 원천징수 비율(80·100·120%)을 반영하고, 지방소득세는 그 10%입니다.",
          why: "세전 연봉이 같아도 비과세 구성과 부양가족 수에 따라 매달 받는 돈이 달라집니다. 조건을 바꿔 넣으면 실수령액과 항목별 공제액이 바로 다시 계산되어, 여러 제안을 같은 기준으로 비교할 수 있습니다.",
        },
        guide: [
          {
            heading: "세전 연봉과 실수령액은 왜 다를까",
            body: [
              "'연봉 4천만 원'은 세금과 보험료를 떼기 전의 세전 금액입니다. 통장에 들어오는 돈은 여기서 4대보험(국민연금·건강보험·장기요양보험·고용보험)과 근로소득세·지방소득세를 뺀 실수령액입니다. 월 비과세 20만 원, 본인 1명 기준으로 이 계산기를 돌리면 연봉 3,000만 원은 월 세전 금액의 약 10%, 5,000만 원은 약 15%, 1억 원은 약 21%가 공제됩니다.",
              "계산 결과는 공제 항목을 하나씩 나눠 보여 주고, 월 실수령액과 연 실수령액을 함께 계산합니다. 어떤 공제가 가장 큰지 보이므로 급여명세서를 처음 받는 사람도 구조를 읽을 수 있습니다.",
            ],
          },
          {
            heading: "결과를 바꾸는 입력 항목들",
            body: [
              "실수령액은 연봉 금액만으로 정해지지 않습니다. 식대 같은 비과세 금액은 세금과 보험료 계산에서 빠지므로 비과세 금액이 클수록 실수령액이 늘어납니다. 부양가족 수와 20세 이하 자녀 수는 근로소득세를 줄이고, 매달 떼는 세금 비율인 원천징수 비율(80·100·120%)도 월 실수령액을 바꿉니다.",
              "원천징수 비율은 오해하기 쉬운 항목입니다. 80%를 고르면 매달 세금을 덜 떼어 월 실수령액이 늘지만 연말정산에서 그만큼 더 낼 수 있고, 120%는 매달 더 떼는 대신 연말에 돌려받을 가능성이 커집니다. 연말정산으로 확정되는 1년 세금은 어느 비율이든 같으므로, 돈을 매달 받을지 연말에 받을지의 선택입니다.",
            ],
          },
          {
            heading: "급여명세서와 다를 수 있는 부분",
            body: [
              "근로소득세는 국세청 근로소득 간이세액표의 산출 방식을 근사한 예상값입니다. 회사별 비과세 항목, 상여·성과급, 중도 입퇴사, 각종 소득공제, 연말정산 결과는 반영하지 않으므로 실제 급여명세서와 차이가 있을 수 있습니다. 정확한 세액은 국세청 홈택스나 회사 급여 담당 부서에서 확인하세요.",
              "이직 제안을 비교하거나 연봉협상 목표를 잡을 때는 이 정도 예상값으로 충분한 경우가 많습니다. 금액을 몇 가지로 바꿔 넣어 보면 원하는 월 실수령액에 필요한 연봉 구간을 잡을 수 있습니다.",
            ],
          },
        ],
        examples: [
          {
            title: "연봉 5,200만 원 직장인의 월 실수령액 (2026년 하반기 기준)",
            input: "연봉 52,000,000 · 비과세 200,000 · 부양가족 1명 · 원천징수 100%",
            result: "세전 월 4,333,333원 → 총 공제 652,591원 → 월 실수령 3,680,742원",
            note: "공제 내역은 국민연금 196,333 · 건강보험 148,593 · 장기요양 19,525 · 고용보험 37,200 · 근로소득세 228,127 · 지방소득세 22,813원입니다. 세전 월 급여의 약 85%가 남습니다.",
          },
          {
            title: "식대 비과세 20만 원이 있고 없고의 차이",
            input: "같은 연봉 52,000,000에 비과세 0원과 200,000원을 각각 입력",
            result: "월 실수령 3,633,164원 vs 3,680,742원 (월 47,578원, 연 570,936원 차이)",
            note: "비과세 금액은 4대보험과 세금 계산의 기준 소득을 함께 줄이므로 세금만 줄일 때보다 차이가 큽니다. 세전 연봉이 같은 두 제안도 비과세 구성이 다르면 실수령액이 달라집니다.",
          },
          {
            title: "국민연금 상한을 넘는 고소득 구간",
            input: "월급 8,000,000 · 비과세 200,000",
            result: "국민연금 313,025원에서 고정 (과세소득 7,800,000원이 상한 6,590,000원을 넘음)",
            note: "급여가 더 올라도 국민연금 보험료는 그대로입니다. 건강보험료는 상한이 훨씬 높아 계속 늘어나므로, 고소득 구간에서는 공제 구성이 달라집니다.",
          },
        ],
        sources: OFFICIAL_SOURCES.map((x) => ({ label: x.label.ko, url: x.url })),
        limitations: [
          "근로소득세는 국세청 근로소득 간이세액표의 산출 방식을 근사한 예상값입니다. 실제 원천징수액은 국세청이 고시한 구간표에서 찾은 금액이라 차이가 날 수 있습니다.",
          "국민연금 기준소득월액은 전년도 소득을 바탕으로 매년 7월에 새로 정해집니다. 실제로 고지되는 연금 보험료는 지금 급여가 아니라 작년 소득 기준일 수 있어, 최근에 연봉이 크게 오른 경우 이 계산 결과보다 낮게 나옵니다.",
          "매달 같은 급여를 받는다고 가정합니다. 상여금·성과급·연차수당, 중도 입사·퇴사에 따른 일할 계산은 반영하지 않습니다.",
          "비과세는 입력한 금액을 그대로 적용합니다. 회사마다 식대(월 20만 원 한도)·자가운전보조금·육아수당 등 비과세 항목 구성이 다르므로, 실제 급여명세서의 비과세 합계를 넣어야 정확합니다.",
          "건강보험료 연말정산(전년도 보수총액 확정 후 이듬해 4월에 추가 납부하거나 환급받는 금액)과 근로소득 연말정산은 계산에 포함하지 않습니다.",
          "4대보험에 가입한 근로자 기준입니다. 사업소득 3.3% 원천징수를 받는 프리랜서, 일용근로자, 대표이사 등에는 맞지 않습니다.",
        ],
      },
      en: {
        card: "Estimates monthly and yearly take-home pay in Korea after insurance and tax, with each deduction listed.",
        description:
          "Estimate monthly take-home pay in Korea from a gross salary after pension, health and employment insurance and income tax, with each deduction listed.",
        howItWorks: [
          "Choose the pay type (annual or monthly)",
          "Enter the gross amount",
          "Set the deduction settings (non-taxable pay, dependents, children, withholding rate)",
          "Check take-home pay and the breakdown",
        ],
        aeo: {
          what: "A Korea Salary Calculator estimates the monthly take-home pay left from a gross annual or monthly salary in Korea after the four major insurances and income tax. It also shows yearly take-home pay and each deduction, using the insurance rates and the National Pension income limits in force on the day you calculate.",
          who: "Employees turning a job offer or a negotiation figure into monthly pay, and people starting their first job who want to know what will arrive before the first payslip.",
          how: "An annual salary is divided by 12. The non-taxable amount is subtracted, and the employee shares of National Pension, Health Insurance, Long-Term Care and Employment Insurance are calculated on what remains. Income tax approximates the method behind the National Tax Service's simplified withholding table, using dependents, children under 20 and the withholding rate (80, 100 or 120%); local income tax is 10% of it.",
          why: "Two offers with the same gross salary can pay different amounts each month once non-taxable pay and dependents differ. Change any setting and the take-home pay and each deduction are recalculated at once, so offers can be compared on the same basis.",
        },
        guide: [
          {
            heading: "Why gross salary and take-home pay differ",
            body: [
              "A salary figure in Korea is the gross amount, before tax and insurance are withheld. What reaches your account is what remains after the four major insurances (National Pension, Health Insurance, Long-Term Care, Employment Insurance) and income and local income tax. With 200,000 won of monthly non-taxable pay and one dependent (yourself), this calculator takes about 10% of gross monthly pay on a 30 million won salary, about 15% on 50 million and about 21% on 100 million.",
              "The result lists each deduction separately and gives both monthly and yearly take-home pay. You can see which deduction is largest, which helps when reading a first payslip.",
            ],
          },
          {
            heading: "The inputs that change the result",
            body: [
              "Take-home pay is not set by the salary figure alone. Non-taxable pay such as a meal allowance is left out of the tax and insurance base, so more non-taxable pay means more take-home pay. Dependents and children under 20 lower income tax, and the withholding rate (80, 100 or 120%) changes how much tax is taken each month.",
              "The withholding rate is the setting people most often misread. At 80%, less is withheld each month and monthly take-home pay rises, but you may owe more at year-end settlement. At 120%, more is withheld each month and a refund becomes more likely. The tax settled for the year is the same at any rate, so the choice is whether you get the money monthly or at settlement.",
            ],
          },
          {
            heading: "Where it can differ from your payslip",
            body: [
              "Income tax is an estimate that approximates the method behind the National Tax Service's simplified withholding table. Company-specific non-taxable items, bonuses, joining or leaving mid-year, other deductions and year-end settlement are not included, so the result can differ from your payslip. For the exact figure, check Hometax or your payroll team.",
              "For comparing job offers or setting a negotiation target, an estimate like this is usually enough. Try a few amounts to find the salary range that gives the monthly take-home pay you want.",
            ],
          },
        ],
        examples: [
          {
            title: "Monthly take-home on a 52,000,000 KRW salary (second half of 2026)",
            input: "Annual 52,000,000 · non-taxable 200,000 · 1 dependent · 100% withholding",
            result: "Gross 4,333,333/month → deductions 652,591 → take-home 3,680,742",
            note: "The breakdown is National Pension 196,333, Health Insurance 148,593, Long-Term Care 19,525, Employment Insurance 37,200, income tax 228,127 and local income tax 22,813. About 85% of gross monthly pay remains.",
          },
          {
            title: "What a 200,000 non-taxable meal allowance is worth",
            input: "The same 52,000,000 salary entered with 0 and with 200,000 non-taxable",
            result: "3,633,164 vs 3,680,742 a month (a difference of 47,578 monthly, 570,936 a year)",
            note: "Non-taxable pay lowers the base for both insurance and tax, so the gap is larger than a tax deduction alone would give. Two offers with the same gross salary pay differently once the non-taxable split differs.",
          },
          {
            title: "Earnings above the National Pension ceiling",
            input: "Monthly 8,000,000 · non-taxable 200,000",
            result: "National Pension fixed at 313,025 (taxable income of 7,800,000 exceeds the 6,590,000 ceiling)",
            note: "Further raises do not increase the pension contribution. Health insurance has a far higher cap and keeps rising, so the mix of deductions changes at higher salaries.",
          },
        ],
        sources: OFFICIAL_SOURCES.map((x) => ({ label: x.label.en, url: x.url })),
        limitations: [
          "Income tax approximates the method behind the National Tax Service's simplified withholding table. Actual withholding is read from the published bracket table, so the figures can differ.",
          "The National Pension standard monthly income is reset each July from the previous year's earnings. The contribution actually billed may reflect last year's income rather than your current salary, and will come out lower than this estimate if you recently had a large raise.",
          "It assumes the same pay every month. Bonuses, performance pay, unused-leave allowances and pro-rated pay for joining or leaving mid-month are not included.",
          "Non-taxable pay is applied exactly as entered. Companies structure it differently across meal allowances (capped at 200,000 won a month), car allowances and childcare allowances, so use the non-taxable total from your actual payslip.",
          "The annual health insurance reconciliation (the extra payment or refund settled the following April once the prior year's total pay is final) and year-end tax settlement are not included.",
          "It assumes an employee enrolled in the four major insurances. It does not fit freelancers withheld at 3.3%, daily workers or company representatives.",
        ],
      },
    },
    faq: {
      ko: [
        {
          question: "연봉 3,000만·4,000만·5,000만 원이면 월 실수령액은 얼마인가요?",
          answer:
            "2026년 하반기 요율, 월 비과세 20만 원, 부양가족 본인 1명, 원천징수 100% 조건으로 이 계산기를 돌리면 월 실수령액은 연봉 3,000만 원 약 224만 원, 3,500만 원 약 259만 원, 4,000만 원 약 291만 원, 5,000만 원 약 355만 원, 6,000만 원 약 419만 원입니다. 부양가족·자녀 수와 비과세 금액이 달라지면 소득세가 바뀌므로 본인 조건을 넣어 다시 계산하세요.",
        },
        {
          question: "연봉 대신 월급으로 계산할 수 있나요?",
          answer:
            "네. 급여 형태에서 월급을 고르고 세전 월 급여를 넣으면 됩니다. 예를 들어 세전 월급 430만 원(비과세 20만 원, 본인 1명, 원천징수 100%)이면 2026년 하반기 기준 월 실수령액은 3,655,338원입니다. 연 실수령액은 월 실수령액의 12배로 계산합니다.",
        },
        {
          question: "실수령액 계산 결과가 실제 급여명세서와 다를 수 있나요?",
          answer:
            "네. 4대보험은 계산일에 적용되는 요율로 계산하지만, 근로소득세는 국세청 근로소득 간이세액표의 산출 방식을 근사한 예상값입니다. 회사별 비과세 항목, 상여·성과급, 중도 입퇴사, 연말정산, 추가 소득공제는 반영하지 않으므로 실제 급여명세서와 차이가 날 수 있습니다.",
        },
        {
          question: "비과세 금액은 무엇이고 기본값은 왜 20만 원인가요?",
          answer:
            "비과세 금액은 식대처럼 세금과 4대보험 계산에서 빠지는 월 급여 항목입니다. 식대 비과세 한도가 월 20만 원이라 기본값으로 두었고, 본인 급여명세서에 맞게 고칠 수 있습니다. 비과세 금액이 커지면 과세소득이 줄어 실수령액이 늘어납니다.",
        },
        {
          question: "부양가족 수와 자녀 수는 어떻게 입력하나요?",
          answer:
            "부양가족 수는 본인을 포함한 공제대상 가족 수이고, 기본값은 1(본인만)입니다. 20세 이하 자녀는 부양가족 수에 넣지 말고 자녀 수에만 넣으세요. 이 계산기는 자녀 수를 공제대상 가족 수에 더해 1명당 150만 원씩 공제하는 방식으로 계산하므로, 두 곳에 모두 넣으면 같은 자녀가 두 번 공제됩니다. 국세청 간이세액표는 8세 이상 20세 이하 자녀에 대해 세액을 따로 빼는 방식이라, 자녀가 있으면 실제 원천징수액과 차이가 날 수 있습니다.",
        },
        {
          question: "원천징수 80%·100%·120%는 무슨 뜻인가요?",
          answer:
            "근로자는 매달 떼는 근로소득세를 간이세액표 금액의 80%·100%·120% 중에서 고를 수 있습니다. 기본은 100%입니다. 80%를 고르면 매달 세금을 덜 떼는 대신 연말정산에서 더 낼 수 있고, 120%는 그 반대입니다. 연말정산으로 확정되는 1년 세금은 같습니다.",
        },
        {
          question: "4대보험 요율은 어느 시점 기준인가요?",
          answer:
            "계산하는 날짜에 적용되는 기준을 씁니다. 2027년 1월 1일부터 근로자 부담 국민연금은 4.75%에서 5%로, 장기요양보험은 건강보험료의 13.14%에서 13.90%로 바뀝니다. 건강보험 3.595%와 고용보험 0.9%는 계산기에서 그대로 적용합니다. 국민연금 기준소득월액은 2027년 6월까지 하한 41만 원·상한 659만 원입니다. 결과 아래 계산 기준에서 적용일과 요율 연도를 확인할 수 있습니다.",
        },
        {
          question: "입력한 금액이 어딘가에 저장되나요?",
          answer:
            "아니요. 금액은 지금 쓰는 기기 안에서만 계산하고, 이 사이트의 서버로 보내거나 저장하지 않습니다. 페이지를 새로 열면 금액 칸은 비고 공제 조건은 기본값으로 돌아갑니다. 사이트가 쓰는 방문 통계(Google Analytics)에도 입력한 금액은 담기지 않습니다.",
        },
      ],
      en: [
        {
          question: "What is the monthly take-home pay on a 30, 40 or 50 million won salary in Korea?",
          answer:
            "Running this calculator with second-half 2026 rates, KRW 200,000 of monthly non-taxable pay, one dependent (yourself) and 100% withholding gives a monthly take-home of about KRW 2.24 million on a 30 million won salary, 2.59 million on 35 million, 2.91 million on 40 million, 3.55 million on 50 million and 4.19 million on 60 million. Dependents, children and non-taxable pay change the income tax, so enter your own details to recalculate.",
        },
        {
          question: "Can I calculate from a monthly salary instead of an annual one?",
          answer:
            "Yes. Choose Monthly as the pay type and enter your gross monthly pay. For example, a gross monthly salary of KRW 4,300,000 (200,000 non-taxable, one dependent, 100% withholding) gives KRW 3,655,338 a month at second-half 2026 rates. Yearly take-home pay is 12 times the monthly figure.",
        },
        {
          question: "Can the result differ from my actual payslip?",
          answer:
            "Yes. Insurance uses the rates in force on the calculation date, but income tax approximates the method behind the National Tax Service's simplified withholding table. Company-specific non-taxable items, bonuses, joining or leaving mid-year, year-end settlement and extra deductions are not included, so the result can differ from your payslip.",
        },
        {
          question: "What is the non-taxable amount and why is 200,000 the default?",
          answer:
            "The non-taxable amount is the part of monthly pay, such as a meal allowance, left out of tax and insurance. The meal allowance exemption is 200,000 won a month, so that is the default; change it to match your payslip. More non-taxable pay lowers the taxable base and raises take-home pay.",
        },
        {
          question: "How do I enter dependents and children?",
          answer:
            "Dependents is the number of qualifying family members including yourself, and defaults to 1 (just you). Enter children under 20 only in the children field, not in dependents. This calculator adds the children to the dependent count and deducts KRW 1.5 million for each, so a child entered in both fields is counted twice. The official simplified withholding table instead subtracts a separate tax amount for children aged 8 to 20, so the result can differ from actual withholding when you have children.",
        },
        {
          question: "What do the 80% / 100% / 120% withholding options mean?",
          answer:
            "Employees in Korea can have 80%, 100% or 120% of the simplified-table income tax withheld each month. 100% is the default. 80% withholds less each month but you may owe more at year-end settlement, and 120% is the reverse. The tax settled for the year is the same.",
        },
        {
          question: "Which date's insurance rates does it use?",
          answer:
            "It uses the rules in force on the day you calculate. From January 1, 2027, the employee National Pension rate rises from 4.75% to 5% and Long-Term Care rises from 13.14% to 13.90% of the health insurance contribution. The calculator keeps Health Insurance at 3.595% and Employment Insurance at 0.9%. The National Pension income base stays between KRW 410,000 and KRW 6,590,000 through June 2027. The calculation basis under the result shows the date and rate year applied.",
        },
        {
          question: "Are the amounts I enter saved anywhere?",
          answer:
            "No. The amounts are calculated on the device you are using and are not sent to this site's server or saved. Reopen the page and the amount is empty again, with the deduction settings back at their defaults. The visitor statistics the site uses (Google Analytics) do not include the amounts you enter either.",
        },
      ],
    },
    og: {
      ko: {
        title: "연봉 실수령액 계산기",
        subtitle: "세전 연봉·월급에서 4대보험과 세금을 뺀 월 실수령액",
      },
      en: {
        title: "Korea Salary Calculator",
        subtitle: "Monthly take-home pay after insurance and tax",
      },
    },
  },
  {
    slug: "severance-pay-calculator",
    layout: "card",
    category: "pay-tax",
    actions: ["calculate"],
    searchTerms: {
      ko: [
        "퇴직금 얼마",
        "퇴직금 계산",
        "퇴직금 계산 방법",
        "예상 퇴직금",
        "알바 퇴직금 계산기",
        "아르바이트 퇴직금",
        "퇴직금 지급 조건",
        "퇴직금 세전",
        "퇴직금 상여금",
        "퇴직금 연차수당",
        "평균임금 계산",
        "퇴사 퇴직금",
      ],
      en: [
        "how much severance",
        "korea severance pay calculator",
        "korea retirement pay",
        "korea severance eligibility",
        "severance pay part-time korea",
        "average wage for severance",
      ],
    },
    scope: { ko: "대한민국 근로기준법", en: "South Korea · Labor Standards Act" },
    ready: true,
    indexable: true,
    verifiedAt: SEVERANCE_VERIFIED_AT,
    name: { ko: "퇴직금 계산기", en: "Korea Severance Pay Calculator" },
    relatedTools: ["annual-leave-calculator", "unemployment-benefit-calculator", "salary-calculator"],
    seo: {
      ko: {
        title: "퇴직금 계산기 | 평균임금 계산 과정과 알바 지급 요건까지",
        description:
          "입사일·마지막 근무일과 3개월 임금으로 예상 퇴직금과 1일 평균임금을 계산합니다. 산정 과정을 그대로 보여 주고 알바 지급 요건도 확인합니다.",
        keywords: [
          "퇴직금 계산기",
          "퇴직금 계산",
          "예상 퇴직금",
          "퇴직금 계산 방법",
          "알바 퇴직금 계산기",
          "퇴직금 지급 조건",
          "평균임금 계산",
          "IRP 퇴직금",
        ],
      },
      en: {
        title: "Korea Severance Pay Calculator | Average Wage, Step by Step",
        description:
          "Estimate Korean severance pay from your start date, last working day and last 3 months of wages. See every step and check the 1-year, 15-hour rule.",
        keywords: ["korea severance pay calculator", "severance pay calculator", "korea severance pay", "retirement pay calculator korea", "average wage calculator korea", "statutory severance korea", "korean severance formula"],
      },
    },
    content: {
      ko: {
        card: "입사일과 퇴직 전 3개월 임금으로 예상 퇴직금(세전)과 1일 평균임금을 계산합니다.",
        description:
          "입사일·마지막 근무일과 3개월 임금으로 예상 퇴직금과 1일 평균임금을 계산합니다. 산정 과정을 그대로 보여 주고 알바 지급 요건도 확인합니다.",
        howItWorks: [
          "근무 기간: 입사일·마지막 근무일과 주 소정근로시간 입력",
          "3개월 임금 총액: 퇴직 전 3개월 동안 받은 세전 임금 입력 (상여금·연차수당 제외)",
          "상여금 · 연차수당: 최근 1년간 상여금과 평균임금에 들어가는 연차수당 입력 (선택)",
          "예상 퇴직금: 세전 예상 퇴직금과 1일 평균임금, 계산 과정 확인",
        ],
        aeo: {
          what: "퇴직금 계산기는 입사일, 마지막 근무일, 퇴직 전 3개월 임금으로 1일 평균임금과 예상 법정 퇴직금(세전)을 계산하는 도구입니다. 계속근로일수와 평균임금 산정기간을 함께 보여 주고, 계속근로 1년 이상·4주 평균 주 15시간 이상의 지급 요건을 확인합니다.",
          who: "퇴사를 준비하는 직장인, 이직 시점을 저울질하는 사람, 계약직·단시간 근로자와 아르바이트생, 그리고 직원의 퇴직급여를 미리 가늠해야 하는 소규모 사업주가 씁니다.",
          how: "마지막 근무일의 다음 날을 퇴직일로 잡아 계속근로일수를 세고, 퇴직일 직전 3개월의 임금에 최근 1년간 상여금과 연차수당(퇴직 전 1년 사이에 지급 사유가 생긴 금액)의 3/12을 더해 산정기간 일수로 나눠 1일 평균임금을 구합니다. 통상임금이 더 높으면 통상임금을 적용하고, 적용 1일 임금 × 30 × 계속근로일수 ÷ 365 로 퇴직금을 계산합니다.",
          why: "퇴직금은 마지막 3개월 임금과 하루 단위로 센 계속근로일수로 정해지므로, 퇴사일을 며칠만 옮겨도 금액이 달라집니다. 날짜와 금액을 바꿔 가며 바로 비교해 볼 수 있습니다.",
        },
        guide: [
          {
            heading: "퇴직금은 어떻게 계산하나요",
            body: [
              "일반적인 법정 퇴직금은 1일 평균임금 × 30일 × 계속근로일수 ÷ 365로 계산합니다. 여기서 계속근로일수는 입사일부터 퇴직일까지의 날수이고, 퇴직일은 마지막으로 근무한 날의 다음 날입니다. 그래서 이 계산기는 마지막 근무일을 받고, 퇴직일은 그다음 날로 자동 계산합니다.",
              "평균임금은 퇴직 직전 3개월 동안 지급받은 임금을 그 기간의 총일수로 나눈 금액입니다. 이때 총일수는 실제 출근한 날만 세는 것이 아니라 주말과 휴일을 포함한 달력상의 날짜입니다. 그래서 같은 임금을 받아도 산정기간이 89일인 달과 92일인 달의 평균임금이 조금씩 달라집니다.",
              "상여금이나 연차수당처럼 일정 기간에 걸쳐 발생한 임금은 3개월분만 평균임금에 반영합니다. 이 계산기도 최근 1년간 상여금과 입력한 연차수당에 각각 3/12를 곱해 더합니다.",
              "연차수당이 평균임금에 들어가는지는 지급 사유가 언제 생겼는지에 따라 다릅니다. 고용노동부 행정해석은 퇴직 전 1년 사이에 지급 사유가 생긴 연차수당(전년도에 생겼지만 쓰지 못한 연차의 수당 등)은 그 3/12을 평균임금에 넣고, 퇴직하면서 처음 생긴 미사용 연차수당은 넣지 않는 것으로 봅니다. 연차수당 칸에는 앞의 금액만 넣으세요.",
              "계산된 평균임금이 통상임금보다 낮으면 통상임금을 기준으로 퇴직금을 산정합니다. 1일 통상임금을 알고 있다면 함께 입력하는 편이 정확합니다.",
              "다만 육아휴직, 출산전후휴가, 업무상 재해로 인한 휴업 등 평균임금 산정에서 제외되는 기간이 있다면 계산 방식이 달라집니다. 이 경우 제외기간과 그 기간의 임금을 빼고 계산해야 하므로, 결과를 그대로 쓰기보다 회사 담당 부서에 확인하는 것이 좋습니다.",
            ],
          },
          {
            heading: "퇴직금, DB형, DC형은 무엇이 다른가요",
            body: [
              "직장에서 말하는 '퇴직금'은 실제로 여러 형태의 퇴직급여제도를 함께 가리킵니다. 퇴직금제도는 근로자가 퇴직할 때 계속근로기간과 평균임금을 기준으로 회사가 퇴직금을 지급하는 방식입니다.",
              "DB형(확정급여형) 퇴직연금은 근로자가 퇴직할 때 받을 급여 수준이 미리 정해져 있습니다. 회사가 금융기관에 퇴직급여 재원을 적립하고 운용하며, 운용 성과에 대한 책임도 회사가 부담합니다. 받을 금액의 계산 구조가 퇴직금제도와 같기 때문에, 이 계산기의 결과를 참고하기에 적합합니다.",
              "DC형(확정기여형) 퇴직연금은 회사가 매년 근로자의 연간 임금총액의 일정 금액을 근로자의 퇴직연금 계좌에 납입하는 방식입니다. 적립된 자금은 근로자가 직접 운용하므로, 실제 퇴직 시점의 금액은 납입된 부담금과 투자수익 또는 손실에 따라 달라집니다.",
              "따라서 회사가 DC형을 운영한다면 마지막 3개월의 평균임금만으로 받을 돈이 정해지지 않습니다. 이 계산기의 결과는 대략의 규모를 가늠하는 용도로만 쓰고, 실제 금액은 본인의 퇴직연금 계좌 잔액으로 확인해야 합니다.",
            ],
          },
          {
            heading: "IRP는 무엇이고, 퇴직할 때 왜 필요한가요",
            body: [
              "IRP는 개인형퇴직연금계좌(Individual Retirement Pension)의 약자로, 퇴직급여를 받아 보관하거나 여러 직장에서 발생한 퇴직급여를 하나의 계좌에서 관리할 수 있는 연금계좌입니다.",
              "2022년 4월 14일부터 원칙적으로 근로자가 퇴직할 때 회사는 퇴직급여를 근로자가 지정한 IRP 계좌로 지급합니다. 퇴사를 앞두고 회사에서 IRP 계좌번호 제출을 요청받는 이유가 이것입니다. 다만 55세 이후에 퇴직하는 경우, 퇴직급여가 300만원 이하인 경우 등 법에서 정한 일부 사유에는 IRP로 지급하지 않아도 되는 예외가 있습니다.",
              "IRP로 퇴직금을 받았다고 해서 반드시 장기간 묶어 두어야 하는 것은 아닙니다. 이후 일시금으로 인출할 수도 있고, 요건을 충족하면 연금 형태로 나누어 받을 수도 있습니다. 다만 어떤 방식으로 수령하느냐에 따라 세금이 달라집니다.",
            ],
          },
          {
            heading: "퇴직금을 IRP에 두면 어떤 세금 차이가 있나요",
            body: [
              "퇴직금을 IRP로 이전하면 퇴직 시점에 바로 퇴직소득세를 내는 대신, 실제로 계좌에서 돈을 인출할 때까지 과세를 미룰 수 있습니다. 이것을 과세이연이라고 합니다.",
              "퇴직금을 곧바로 일시금으로 인출하면 퇴직소득에 대한 세금이 부과됩니다. 반대로 일정 요건을 갖춰 연금으로 나누어 받으면 이연된 퇴직소득에 대해 일시금보다 낮은 세율을 적용받을 수 있습니다. 2026년 기준으로 이연퇴직소득을 연금으로 받는 경우, 연금 실제 수령기간에 따라 연금 외 수령 시 세율의 70%(10년 이하), 60%(10년 초과 20년 이하), 50%(20년 초과) 수준이 적용됩니다.",
              "즉 장기간에 걸쳐 연금으로 받을수록 퇴직소득에 대한 세 부담이 낮아지는 구조입니다. 당장 퇴직금을 쓸 계획이 없다면 IRP에서 연금으로 수령하는 방법과 일시금으로 인출하는 방법의 세금 차이를 비교해 볼 필요가 있습니다.",
            ],
          },
          {
            heading: "IRP에 돈을 추가로 넣으면 세액공제도 받을 수 있나요",
            body: [
              "퇴직하면서 회사에서 IRP로 이전된 퇴직금 자체는 연금계좌 세액공제 대상이 아닙니다. 이미 퇴직소득세의 과세가 이연된 금액이기 때문입니다.",
              "대신 본인이 IRP나 연금저축에 별도로 추가 납입한 금액은 일정 한도 안에서 연금계좌 세액공제를 받을 수 있습니다. 연금저축은 연간 600만원, 연금저축과 IRP 등 퇴직연금계좌를 합한 세액공제 대상 한도는 연간 900만원입니다. 세액공제율은 소득 수준에 따라 달라져, 총급여 5,500만원 이하(종합소득금액 4,500만원 이하)는 소득세 기준 15%, 초과자는 12%가 적용됩니다.",
              "정리하면 IRP에는 두 가지 기능이 함께 있습니다. 하나는 퇴직금을 받아 과세를 미루고 노후자금으로 운용하는 기능이고, 다른 하나는 본인 자금을 추가 납입해 연말정산이나 종합소득세에서 세액공제를 받는 기능입니다. 두 금액은 세금 처리 방식이 다르므로 구분해서 이해해야 합니다.",
            ],
          },
          {
            heading: "계산 결과와 실제 퇴직금이 다른 경우",
            body: [
              "이 계산기는 일반적인 법정 산식을 적용한 예상 금액입니다. 실제 퇴직금은 임금에 포함되는 수당의 범위, 상여금과 연차수당의 반영 여부, 평균임금 산정 제외기간, 회사의 퇴직급여제도에 따라 달라질 수 있습니다.",
              "특히 회사가 DC형 퇴직연금을 운영한다면 퇴직 시 받을 금액이 마지막 3개월의 평균임금으로 결정되지 않습니다. 퇴직연금 계좌에 실제로 적립된 부담금과 운용 성과를 확인해야 합니다.",
              "또한 이 계산기는 퇴직소득세를 계산하지 않습니다. 세후 실수령액은 근속연수와 퇴직급여액에 따라 산출되는 퇴직소득세, 그리고 IRP 수령 방식에 따라 달라집니다. 정확한 금액은 회사 급여 담당 부서나 고용노동부·국세청의 공식 안내로 확인하세요.",
            ],
          },
        ],
        examples: [
          {
            title: "5년 5개월 근무하고 2026년 8월 27일에 퇴사하는 경우",
            input:
              "입사 2021-03-02 · 마지막 근무 2026-08-27 · 주 40시간 · 3개월 임금 12,000,000 · 최근 1년간 상여 3,000,000 · 전년도 미사용 연차수당 500,000",
            result:
              "1일 평균임금 139,946원 → 예상 퇴직금 23,062,334원 (세전)",
            note: "산정기간은 2026-05-28 ~ 2026-08-27로 92일이고, 상여금 750,000원과 연차수당 125,000원이 3개월분으로 반영되어 임금 총액은 12,875,000원입니다. 계속근로일수는 2,005일입니다.",
          },
          {
            title: "상여금·연차수당을 빼고 계산했을 때의 차이",
            input: "같은 조건에서 상여금과 연차수당을 0원으로 입력",
            result:
              "1일 평균임금 130,435원 → 예상 퇴직금 21,494,973원 (약 157만원 감소)",
            note: "상여금 3개월분 75만원과 연차수당 3개월분 12만 5천원이 92일에 나뉘어 1일 평균임금이 9,511원 낮아지고, 그 차이가 계속근로 2,005일에 곱해져 최종 금액이 약 157만원 벌어집니다. 상여금 하나만 빠뜨려도 1일 평균임금이 8,153원, 퇴직금이 약 134만원 줄어듭니다.",
          },
          {
            title: "통상임금이 평균임금보다 높은 경우",
            input:
              "입사 2023-04-03 · 마지막 근무 2026-03-31 · 3개월 임금 10,500,000 · 1일 통상임금 125,000",
            result:
              "1일 평균임금 116,667원이지만 통상임금 125,000원이 적용되어 예상 퇴직금 11,239,726원",
            note: "산정기간에 무급 결근이 있거나 수당이 적은 달이 겹치면 평균임금이 통상임금보다 낮아질 수 있습니다. 이때는 통상임금이 기준이 되므로, 1일 통상임금을 알면 입력하세요.",
          },
          {
            title: "지급 요건을 채우지 못한 단시간 근로",
            input: "입사 2025-11-03 · 마지막 근무 2026-08-27 · 주 12시간",
            result: "계속근로 298일(1년 미만) · 주 12시간(15시간 미만)으로 두 지급 요건 모두 미충족",
            note: "계속근로기간 1년 이상과 4주 평균 주 15시간 이상을 모두 충족해야 법정 퇴직금 대상입니다. 결과 화면에 어느 요건을 채우지 못했는지 표시되며, 이 경우처럼 둘 다 미달이면 둘 다 나옵니다.",
          },
        ],
        sources: SEVERANCE_SOURCES.map((x) => ({ label: x.label.ko, url: x.url })),
        limitations: [
          "예상 법정 퇴직금(세전)까지만 계산합니다. 퇴직소득세와 IRP 운용수익은 계산하지 않으므로, 실제 손에 쥐는 금액은 이 결과보다 적습니다.",
          "육아휴직, 출산전후휴가, 육아기 근로시간 단축, 업무상 재해로 인한 휴업 등 평균임금 산정에서 제외되는 기간은 반영하지 않습니다. 이런 기간이 산정기간에 걸쳐 있으면 실제 평균임금과 달라집니다.",
          "DC형(확정기여형) 퇴직연금에는 맞지 않습니다. DC형은 회사가 납입한 부담금과 근로자의 운용 성과로 금액이 정해지므로, 퇴직연금 계좌 잔액을 직접 확인해야 합니다.",
          "상여금과 연차수당은 입력한 금액의 3개월분(3/12)을 그대로 반영하고, 평균임금에 들어가는 금액인지는 판단하지 않습니다. 퇴직하면서 처음 생기는 미사용 연차수당처럼 평균임금에 들어가지 않는 금액은 빼고 입력하세요. 상여금의 포함 여부는 지급 조건과 취업규칙에 따라 달라질 수 있습니다.",
          "임금에 어떤 수당이 포함되는지는 판단하지 않습니다. 입력한 3개월 임금 총액을 그대로 사용하므로, 급여명세서에서 임금에 해당하는 항목을 골라 넣어야 합니다.",
          "계속근로일수는 입사일부터 퇴직일까지 달력 기준으로 셉니다. 휴직·정직 등으로 계속근로기간 산정이 달라지는 경우는 반영하지 않습니다.",
        ],
      },
      en: {
        card: "Estimate Korean statutory severance pay before tax from your start date and your last three months of wages.",
        description:
          "Estimate Korean severance pay from your start date, last working day and last 3 months of wages. See every step and check the 1-year, 15-hour rule.",
        howItWorks: [
          "Employment period: enter your start date, last working day and weekly contracted hours",
          "Wages for three months: enter the gross pay for the three months before leaving, without bonuses or leave pay",
          "Bonuses and leave pay: enter bonuses from the last 12 months and any leave pay that counts toward the average wage (optional)",
          "Estimated severance: read the pre-tax estimate, the average daily wage and the calculation steps",
        ],
        aeo: {
          what: "The Korea Severance Pay Calculator estimates Korean statutory severance pay before tax from your start date, last working day and last three months of wages. It also shows the days of continuous service and the average wage period, and checks the one-year and 15-hours-a-week requirements.",
          who: "Employees planning to resign, people weighing when to change jobs, fixed-term, part-time and hourly workers, and small business owners who need to budget an employee's retirement payout.",
          how: "The day after your last working day is treated as the retirement date, and continuous service is counted in days from your start date. The wages of the three calendar months before that date, plus 3/12 of bonuses from the last 12 months and of leave pay that became payable in the year before leaving, are divided by the number of days in the period to give the average daily wage. If a daily ordinary wage is higher, it is used instead, and severance is the applied daily wage × 30 × days of service ÷ 365.",
          why: "Severance in Korea depends on the wages of your final three months and on continuous service counted by the day, so moving a resignation date by a few days changes the amount. You can change dates and amounts and compare the results right away.",
        },
        guide: [
          {
            heading: "How severance pay is calculated in Korea",
            body: [
              "Statutory severance is the average daily wage multiplied by 30 days, multiplied by the days of continuous service, divided by 365. Continuous service runs from your start date to your retirement date, and the retirement date is the day after your last working day. So this calculator asks for your last working day and sets the retirement date to the day after.",
              "The average wage is the pay you received in the three months before leaving, divided by the total number of days in that period. Those days are calendar days including weekends and holidays, not the days you actually worked. So the same pay produces a slightly different average wage in a period of 89 days than in one of 92 days.",
              "Pay that accrues over a longer span, such as an annual bonus or annual leave pay, counts toward the average wage at three months' worth. This calculator multiplies the bonuses from the last 12 months and the leave pay you enter by 3/12 and adds them to the period's wages.",
              "Whether leave pay counts toward the average wage depends on when it became payable. The Ministry of Employment and Labor's interpretation counts 3/12 of leave pay that became payable within the year before leaving (for example, pay for leave that arose the previous year and went unused), but not unused-leave pay that arises only because you leave. Enter only the first kind in the leave pay field.",
              "If the resulting average wage is lower than your ordinary wage, severance is calculated on the ordinary wage instead. Enter your daily ordinary wage when you know it.",
              "Certain periods are excluded from the average wage calculation, including parental leave, maternity leave and absence from a work injury. When such a period overlaps your final three months, the excluded days and the pay for them are removed before the average is taken, so check with your payroll team rather than relying on this estimate.",
            ],
          },
          {
            heading: "Severance pay, DB plans and DC plans",
            body: [
              "What people call severance in Korea covers several different retirement benefit schemes. Under the classic severance scheme, the employer pays out at the end of employment based on continuous service and the average wage.",
              "A defined benefit (DB) plan fixes the level of benefit the employee will receive in advance. The employer sets aside and invests the funds with a financial institution and bears the investment risk. Because the payout is worked out the same way as classic severance, the result from this calculator is a reasonable reference for a DB plan.",
              "A defined contribution (DC) plan works the other way round: each year the employer pays a set amount, based on the employee's total annual wages, into the employee's retirement account. The employee invests those funds, so the amount available at retirement depends on the contributions made and on investment gains or losses.",
              "If your employer runs a DC plan, the wages of your last three months do not determine what you receive. Use this calculator only to get a sense of scale, and check the actual balance of your retirement pension account.",
            ],
          },
          {
            heading: "What an IRP is, and why it matters when you leave",
            body: [
              "IRP stands for Individual Retirement Pension, a pension account that receives retirement benefits and lets you keep benefits from several employers in one place.",
              "Since 14 April 2022, employers in Korea have as a rule been required to pay retirement benefits into an IRP account nominated by the employee. That is why companies ask departing staff for an IRP account number. There are statutory exceptions, including retirement at or after age 55 and a retirement benefit of 3 million won or less.",
              "Receiving severance into an IRP does not lock the money away for good. You can withdraw it as a lump sum later, or, if you meet the conditions, draw it as a pension in instalments. Which route you take changes the tax.",
            ],
          },
          {
            heading: "How keeping severance in an IRP changes the tax",
            body: [
              "Transferring severance into an IRP defers the retirement income tax: instead of paying at the moment you leave, tax is charged when you actually withdraw from the account.",
              "Withdrawing the money as a lump sum triggers retirement income tax. Drawing it as a pension, once the conditions are met, applies a lower rate to the deferred retirement income. As of 2026, deferred retirement income drawn as a pension is taxed at roughly 70% of the non-pension rate for the first 10 years of actual pension receipt, 60% beyond 10 years and up to 20 years, and 50% beyond 20 years.",
              "In other words, the longer you draw it as a pension, the lighter the tax on the retirement income. If you do not need the money immediately, it is worth comparing the tax on pension withdrawals against a lump sum.",
            ],
          },
          {
            heading: "Do extra IRP contributions qualify for a tax credit",
            body: [
              "The severance transferred into your IRP by your employer does not qualify for the pension account tax credit, because the retirement income tax on it has already been deferred.",
              "Money you pay into an IRP or a pension savings account yourself does qualify, up to a limit. Pension savings are capped at 6 million won a year, and the combined cap across pension savings and retirement pension accounts such as an IRP is 9 million won a year. The credit rate depends on income: 15% for total salary of 55 million won or less (global income of 45 million won or less) and 12% above that.",
              "So an IRP does two jobs at once: it holds retirement benefits with the tax deferred while the money is invested for later, and it accepts your own contributions for a tax credit at year-end settlement or on your income tax return. The two amounts are taxed differently, so it helps to keep them apart in your head.",
            ],
          },
          {
            heading: "When the estimate and your actual severance differ",
            body: [
              "This is an estimate produced with the standard statutory formula. Actual severance depends on which allowances count as wages, on whether bonuses and leave pay are included, on periods excluded from the average wage, and on your employer's retirement benefit scheme.",
              "If your employer runs a DC plan in particular, the payout is not set by your last three months of average wage at all. You need the contributions actually paid into the account and the investment result.",
              "This calculator also does not compute retirement income tax. What you finally receive depends on that tax, which is based on years of service and the size of the benefit, and on how you draw the money from an IRP. For an exact figure, check with your payroll department or the official guidance from the Ministry of Employment and Labor and the National Tax Service.",
            ],
          },
        ],
        examples: [
          {
            title: "Leaving on 27 August 2026 after five years and five months",
            input:
              "Started 2021-03-02 · last day 2026-08-27 · 40 hrs a week · 3-month pay 12,000,000 · bonuses in the last 12 months 3,000,000 · pay for last year's unused leave 500,000",
            result: "Average daily wage 139,946 → estimated severance 23,062,334 (pre-tax)",
            note: "The calculation period runs 2026-05-28 to 2026-08-27, which is 92 days, and three months' worth of the bonus (750,000) and leave pay (125,000) bring total wages in the period to 12,875,000. Continuous service is 2,005 days.",
          },
          {
            title: "What leaving out bonuses and leave pay costs",
            input: "The same case with bonus and leave pay entered as 0",
            result:
              "Average daily wage 130,435 → estimated severance 21,494,973 (about 1.57 million lower)",
            note: "Three months' worth of the bonus (750,000) and of the leave pay (125,000), spread over 92 days, lowers the average daily wage by 9,511. Multiplied across 2,005 days of service, that gap grows to about 1.57 million. Leaving out the bonus alone lowers the daily wage by 8,153 and the severance by about 1.34 million.",
          },
          {
            title: "When the ordinary wage is higher than the average wage",
            input:
              "Started 2023-04-03 · last day 2026-03-31 · 3-month pay 10,500,000 · daily ordinary wage 125,000",
            result:
              "The average daily wage is 116,667, but the ordinary wage of 125,000 is applied, giving 11,239,726",
            note: "Unpaid absences or months with few allowances inside the calculation period can push the average wage below the ordinary wage. The ordinary wage then becomes the basis, so enter your daily ordinary wage if you know it.",
          },
          {
            title: "Part-time work that misses the statutory threshold",
            input: "Started 2025-11-03 · last day 2026-08-27 · 12 hrs a week",
            result: "298 days of service (under one year) and 12 hours a week (under 15), so both statutory requirements fail",
            note: "Both conditions must hold: one year or more of continuous service, and an average of at least 15 hours a week over four weeks. The result panel names each condition that failed, so here it lists both.",
          },
        ],
        sources: SEVERANCE_SOURCES.map((x) => ({ label: x.label.en, url: x.url })),
        limitations: [
          "It stops at estimated statutory severance before tax. Retirement income tax and IRP investment returns are not calculated, so what reaches your account will be less than this figure.",
          "Periods excluded from the average wage calculation, such as parental leave, maternity leave, reduced hours for childcare and absence from a work injury, are not modelled. If one overlaps your final three months, the real average wage will differ.",
          "It does not fit a defined contribution (DC) plan, where the payout comes from the contributions paid in and the employee's investment results. Check the balance of the retirement pension account instead.",
          "Bonuses and leave pay are applied at exactly three months' worth (3/12) of what you enter, and the calculator does not judge whether they count toward the average wage. Leave out amounts that do not count, such as unused-leave pay that arises only because you leave. Whether a bonus counts depends on its terms and your employment rules.",
          "It does not judge which allowances count as wages. The three-month total is used exactly as entered, so pick the qualifying items off your payslips yourself.",
          "Continuous service is counted in calendar days from the start date to the retirement date. Cases where leave of absence or suspension changes how continuous service is counted are not reflected.",
        ],
      },
    },
    faq: {
      ko: [
        {
          question: "퇴직금은 몇 년 근무해야 받을 수 있나요?",
          answer:
            "원칙적으로 4주 평균 1주 소정근로시간이 15시간 이상이면서 계속근로기간이 1년 이상인 근로자가 법정 퇴직금 지급 대상입니다. 아르바이트·단시간 근로자도 같은 요건으로 판단합니다. 두 요건 중 하나라도 채우지 못하면 법정 퇴직금 대상이 아니며, 이 계산기도 어느 요건이 미달인지 결과에 표시합니다.",
        },
        {
          question: "퇴직금 계산에서 평균임금은 무엇인가요?",
          answer:
            "퇴직 사유가 발생하기 전 3개월 동안 지급된 임금총액을 같은 기간의 총일수로 나눈 금액입니다. 총일수는 실제 근무일이 아니라 주말과 휴일을 포함한 달력상의 날짜를 사용합니다. 산정기간이 89일인지 92일인지에 따라 1일 평균임금이 조금씩 달라집니다.",
        },
        {
          question: "퇴직일은 마지막 근무일과 같은가요?",
          answer:
            "다릅니다. 퇴직일은 마지막으로 근무한 날의 다음 날입니다. 헷갈리기 쉬운 부분이라 이 계산기는 마지막 근무일만 입력받고 퇴직일은 내부에서 자동으로 계산합니다. 계속근로일수와 평균임금 산정기간 모두 이 퇴직일을 기준으로 잡습니다.",
        },
        {
          question: "상여금도 퇴직금에 포함되나요?",
          answer:
            "상여금이 임금에 해당하는 경우 평균임금에 반영될 수 있으며, 이때 연간 상여금의 3개월분(3/12)을 산정기간 임금에 더합니다. 고용노동부 퇴직금 계산기도 같은 방식으로 반영합니다. 다만 실제 포함 여부는 지급 시점과 취업규칙에 따라 달라질 수 있습니다.",
        },
        {
          question: "연차수당도 퇴직금에 포함되나요?",
          answer:
            "지급 사유가 언제 생겼는지에 따라 다릅니다. 고용노동부 행정해석은 퇴직 전 1년 사이에 지급 사유가 생긴 연차수당은 그 3/12을 평균임금에 넣고, 퇴직하면서 처음 생긴 미사용 연차수당은 넣지 않는 것으로 봅니다. 이 계산기의 연차수당 칸에는 앞의 금액만 넣으세요.",
        },
        {
          question: "퇴직금을 꼭 IRP로 받아야 하나요?",
          answer:
            "2022년 4월 14일 이후 원칙적으로 회사는 퇴직급여를 근로자가 지정한 IRP 등의 계좌로 지급해야 합니다. 다만 55세 이후에 퇴직하거나 퇴직급여가 300만원 이하인 경우 등 법에서 정한 예외가 있습니다.",
        },
        {
          question: "DC형 퇴직연금도 이 계산기로 계산할 수 있나요?",
          answer:
            "정확한 실제 수령액 계산에는 적합하지 않습니다. DC형은 회사가 납입한 부담금과 근로자의 운용 성과에 따라 퇴직급여가 결정되므로, 마지막 3개월의 평균임금만으로는 금액이 정해지지 않습니다. 실제 퇴직연금 계좌 잔액을 확인해야 합니다.",
        },
        {
          question: "계산 결과는 세후 금액인가요?",
          answer:
            "아닙니다. 결과는 세전 예상 퇴직금입니다. 퇴직소득세는 근속연수공제와 환산급여공제 등을 순차적으로 적용해 별도로 산정되며, IRP로 받아 연금으로 수령하면 세 부담이 달라집니다. 이 계산기는 퇴직소득세를 계산하지 않습니다.",
        },
        {
          question: "입력한 임금과 날짜가 어딘가에 저장되나요?",
          answer:
            "아니요. 임금과 날짜는 지금 쓰는 기기 안에서만 계산하고, 이 사이트의 서버로 보내거나 저장하지 않습니다. 페이지를 새로 열면 모든 칸이 처음 상태로 돌아갑니다. 사이트가 쓰는 방문 통계(Google Analytics)에도 입력한 임금과 날짜는 담기지 않습니다.",
        },
      ],
      en: [
        {
          question: "How long do I have to work to receive severance pay in Korea?",
          answer:
            "As a rule, statutory severance applies to employees with at least one year of continuous service who work an average of at least 15 hours a week over four weeks. Part-time and hourly workers are judged by the same two conditions. If either condition fails, statutory severance does not apply, and this calculator names the condition that failed.",
        },
        {
          question: "What is the average wage used for severance pay?",
          answer:
            "It is the total pay received in the three months before leaving, divided by the total number of days in that period. Those are calendar days including weekends and holidays, not days actually worked, so a period of 89 days and one of 92 days give slightly different daily averages.",
        },
        {
          question: "Is the retirement date the same as my last working day?",
          answer:
            "No. The retirement date is the day after your last working day. Because that trips people up, this calculator asks only for the last working day and derives the retirement date itself. Both the days of continuous service and the average wage period are anchored to that retirement date.",
        },
        {
          question: "Do bonuses count toward severance pay?",
          answer:
            "When a bonus qualifies as wages it can count toward the average wage, and three months' worth (3/12) of the annual bonus is added to the wages in the calculation period. The official Ministry of Employment and Labor calculator applies bonuses the same way, though whether a given bonus qualifies depends on when it was paid and on your employment rules.",
        },
        {
          question: "Does annual leave pay count toward severance pay?",
          answer:
            "It depends on when the leave pay became payable. The Ministry of Employment and Labor's interpretation counts 3/12 of leave pay that became payable within the year before leaving, but not unused-leave pay that arises only because you leave. Enter only the first kind in this calculator's leave pay field.",
        },
        {
          question: "Must severance be paid into an IRP?",
          answer:
            "Since 14 April 2022, employers must as a rule pay retirement benefits into an IRP account nominated by the employee. Statutory exceptions include retiring at or after age 55 and a retirement benefit of 3 million won or less.",
        },
        {
          question: "Can I use this calculator for a DC retirement pension plan?",
          answer:
            "Not for an accurate payout. Under a DC plan the benefit comes from the contributions the employer paid in and the employee's investment results, so the last three months of average wage do not determine it. Check the balance of the retirement pension account instead.",
        },
        {
          question: "Is the result after tax?",
          answer:
            "No, the result is severance pay before tax. Retirement income tax is calculated separately, applying the service-year deduction and the converted-income deduction in sequence, and drawing the money as a pension from an IRP changes the burden again. This calculator does not compute that tax.",
        },
        {
          question: "Are the pay and dates I enter saved anywhere?",
          answer:
            "No. Your pay and dates are calculated on the device you are using and are not sent to this site's server or saved. Reopen the page and every field goes back to its starting value. The visitor statistics the site uses (Google Analytics) do not include the pay or dates you enter either.",
        },
      ],
    },
    og: {
      ko: {
        title: "퇴직금 계산기",
        subtitle: "평균임금 계산 과정과 지급 요건까지",
      },
      en: {
        title: "Korea Severance Pay Calculator",
        subtitle: "Average daily wage and severance, every step shown",
      },
    },
  },
  {
    slug: "freelancer-tax-calculator",
    layout: "card",
    category: "pay-tax",
    actions: ["calculate"],
    searchTerms: {
      ko: [
        "3.3 계산기",
        "3.3 역산",
        "3.3 실수령액",
        "8.8 계산기",
        "외주비 실수령액",
        "3.3% 떼고 얼마",
        "계약 금액 역산",
        "강연료 세금",
        "원고료 세금",
      ],
      en: [
        "freelance net pay after 3.3%",
        "gross-up freelance fee",
        "3.3% withholding",
        "8.8% withholding",
        "lecture fee tax",
      ],
    },
    scope: { ko: "대한민국 소득세법", en: "South Korea · Income Tax Act" },
    ready: true,
    indexable: false,
    verifiedAt: FREELANCER_VERIFIED_AT,
    name: { ko: "프리랜서 3.3% 계산기", en: "Korea Freelancer Tax Calculator (3.3%)" },
    relatedTools: ["income-tax-calculator", "vat-calculator", "unemployment-benefit-calculator"],
    seo: {
      ko: {
        title: "프리랜서 3.3% 계산기 | 역산·8.8%까지, 가입 없이",
        description:
          "외주비·강연료에서 3.3%·8.8%를 떼고 받을 실수령액을 계산합니다. 원하는 입금액으로 계약서에 적을 지급액을 10원 단위까지 역산합니다.",
        keywords: [
          "프리랜서 3.3% 계산기",
          "3.3% 계산기",
          "3.3 역산 계산기",
          "3.3 실수령액",
          "프리랜서 세금 계산",
          "사업소득 원천징수 계산기",
          "8.8 계산기",
          "기타소득 계산기",
          "강연료 세금",
          "원고료 세금",
        ],
      },
      en: {
        title: "Korea Freelancer Tax Calculator | 3.3% Net Pay and Gross-Up",
        description:
          "Calculate what a freelancer in Korea receives after 3.3% or 8.8% withholding on a contract, lecture or manuscript fee. Enter the amount you want to receive to get the smallest fee to invoice, down to the 10 won rounding, and compare 3.3% with 8.8% side by side. The amounts you enter are not saved.",
        keywords: [
          "korea freelancer tax calculator",
          "3.3% withholding tax korea",
          "3.3% gross-up calculator korea",
          "korea withholding tax calculator",
          "freelancer net pay korea",
          "8.8% other income tax korea",
          "korea lecture fee tax",
        ],
      },
    },
    content: {
      ko: {
        card: "외주비·강연료에서 3.3%·8.8%를 떼고 받을 금액과, 받고 싶은 금액에 맞춰 청구할 금액을 계산합니다.",
        description:
          "외주비·강연료에서 3.3%·8.8%를 떼고 받을 실수령액을 계산합니다. 원하는 입금액으로 계약서에 적을 지급액을 10원 단위까지 역산합니다.",
        howItWorks: [
          "소득 구분 선택: 사업소득 3.3% 또는 기타소득 8.8%",
          "계산 방향 선택: 지급액 → 실수령액 또는 실수령액 → 지급액",
          "지급액이나 받고 싶은 실수령액 입력",
          "실수령액 또는 필요한 최소 지급액과 소득세·지방소득세 확인",
        ],
        aeo: {
          what: "프리랜서 3.3% 계산기는 외주비·강연료에서 3.3%나 8.8%를 뗀 실수령액을 구하고, 받고 싶은 금액에 맞는 지급액을 역산하는 도구입니다. 소득세와 지방소득세를 각각 10원 미만 버림으로 계산해, 통장에 들어올 금액과 계약서에 적을 금액을 원 단위까지 맞춥니다.",
          who: "외주로 일하는 디자이너·개발자·PM, 강연이나 기고를 하는 직장인, 프리랜서에게 대금을 지급하며 원천징수액을 계산하는 담당자가 씁니다.",
          how: "사업소득은 지급액의 3%를, 기타소득은 필요경비 60%를 뺀 기타소득금액의 20%를 소득세로 계산해 10원 미만을 버리고, 그 소득세의 10%를 지방소득세로 더해 다시 10원 미만을 버립니다. 역산은 실수령액이 목표 이상이 되는 가장 작은 지급액을 찾습니다.",
          why: "10원 미만 절사 때문에 실수령액을 0.967로 나눈 값은 정확한 계약 금액과 몇 원씩 어긋나고, 같은 50만 원도 3.3%면 483,500원, 8.8%면 456,000원이 남습니다. 견적서에 금액을 적기 전에 두 숫자를 확인할 수 있습니다.",
        },
        guide: [
          {
            heading: "3.3%는 어떻게 계산되나요",
            body: [
              "프리랜서가 받는 대가가 사업소득이면 지급하는 쪽이 지급액의 3%를 소득세로 원천징수합니다(소득세법 제129조 제1항 제3호). 여기에 소득세의 10%가 개인지방소득세로 함께 특별징수되므로(지방세법 제103조의13) 소득세 3%와 지방소득세 0.3%를 더해 지급액의 3.3%가 됩니다.",
              "세액은 10원 미만을 버립니다(국고금 관리법 제47조). 소득세를 먼저 계산해 10원 미만을 버리고, 지방소득세는 그렇게 버린 뒤의 소득세에 10%를 곱해 다시 10원 미만을 버립니다. 그래서 지급액에 0.033을 곱한 값과 실제 원천징수액이 몇 원씩 다를 수 있습니다.",
              "같은 이유로 실수령액을 0.967로 나눈 값은 정확한 계약 금액이 아닙니다. 예를 들어 실수령 300만 원을 0.967로 나누면 3,102,379원이 나오지만, 실제로 300만 원을 받는 가장 작은 지급액은 3,102,370원입니다. 이 계산기의 역산은 나눗셈 대신 실수령액이 목표 이상이 되는 최소 지급액을 직접 찾습니다.",
            ],
          },
          {
            heading: "3.3%와 8.8%는 무엇이 다른가요",
            body: [
              "3.3%는 사업소득, 8.8%는 기타소득에 대한 원천징수입니다. 같은 일을 하더라도 계속적이고 반복적으로 하는 활동의 대가는 사업소득이고, 고용관계 없이 일시적으로 한 강연이나 한 번 쓴 원고의 대가는 기타소득입니다(소득세법 제21조 제1항 제15호·제19호). 어느 쪽으로 처리할지는 소득의 성격으로 정해지며, 지급하는 사람이나 받는 사람이 고를 수 없습니다.",
              "기타소득 가운데 원고료와 강연료는 받은 금액의 60%를 필요경비로 인정합니다(소득세법 시행령 제87조 제1호의2). 나머지 40%가 기타소득금액이고, 여기에 20%의 소득세와 그 10%의 지방소득세가 붙습니다. 지급액 기준으로 보면 40% × 22% = 8.8%입니다.",
              "기타소득금액이 건별로 5만 원 이하이면 세금을 매기지 않습니다(소득세법 제84조). 필요경비 60%를 빼고 남는 금액이 5만 원 이하인 경우, 곧 지급액이 125,000원 이하인 강연료·원고료는 원천징수가 없습니다.",
              "1년 동안의 기타소득금액이 300만 원 이하라면 원천징수로 납세를 끝내는 분리과세와 다른 소득과 합산하는 종합과세 가운데 하나를 고를 수 있습니다(소득세법 제14조 제3항 제8호). 다른 소득이 적어 세율이 낮은 사람은 합산해서 신고하는 편이 유리할 수 있습니다.",
            ],
          },
          {
            heading: "5월 종합소득세 신고에서 3.3%는 어떻게 정산되나요",
            body: [
              "3.3%로 떼인 세금은 미리 낸 세금입니다. 사업소득이 있는 사람은 다음 해 5월 종합소득세 신고에서 1년 동안의 수입과 필요경비, 다른 소득, 각종 공제를 모두 반영해 실제 세액을 다시 계산합니다.",
              "실제 세액이 이미 원천징수된 금액보다 적으면 그 차이를 돌려받고, 많으면 추가로 냅니다. 수입이 크지 않고 다른 소득이 없는 프리랜서는 환급을 받는 경우가 많지만, 수입이 많거나 근로소득과 합산되면 추가로 낼 세금이 생길 수 있습니다.",
              "이 계산기는 지급 시점에 원천징수되는 금액까지만 계산합니다. 5월에 돌려받을지 더 낼지는 연간 수입과 경비, 다른 소득에 따라 달라집니다. 1년 수입으로 예상해 보려면 종합소득세 계산기를 쓰고, 최종 금액은 홈택스 신고 화면이나 세무 전문가에게 확인하세요.",
            ],
          },
        ],
        examples: [
          {
            title: "월 300만 원 외주 계약",
            input: "사업소득 3.3% · 지급액 3,000,000원",
            result: "소득세 90,000원 · 지방소득세 9,000원 · 실수령액 2,901,000원",
            note: "견적서에 300만 원을 적으면 통장에는 290만 원 남짓이 들어옵니다. 생활비나 고정 지출을 계산할 때는 실수령액을 기준으로 잡는 편이 안전합니다.",
          },
          {
            title: "실수령 300만 원에 맞춰 계약 금액 정하기",
            input: "사업소득 3.3% · 받고 싶은 실수령액 3,000,000원",
            result: "필요한 최소 지급액 3,102,370원 · 그때 실수령액 3,000,000원",
            note: "3,000,000 ÷ 0.967 로 계산하면 3,102,379원이 나옵니다. 10원 단위 절사 때문에 9원 더 적은 금액으로도 같은 실수령액이 됩니다.",
          },
          {
            title: "일회성 강연료 50만 원",
            input: "기타소득 8.8% · 지급액 500,000원",
            result: "필요경비 300,000원 · 기타소득금액 200,000원 · 원천징수 44,000원 · 실수령액 456,000원",
            note: "같은 50만 원을 사업소득으로 받으면 실수령액은 483,500원입니다. 어느 쪽으로 처리할지는 소득의 성격으로 정해지므로, 금액이 큰 쪽을 골라 신고할 수는 없습니다.",
          },
          {
            title: "원고료 12만 원",
            input: "기타소득 8.8% · 지급액 120,000원",
            result: "기타소득금액 48,000원 · 과세최저한(건별 5만 원 이하)으로 원천징수 0원 · 실수령액 120,000원",
            note: "지급액 125,000원까지는 기타소득금액이 5만 원을 넘지 않아 세금이 없습니다. 이 경계를 넘으면 소득세가 1만 원부터 붙습니다.",
          },
        ],
        sources: FREELANCER_SOURCES.map((x) => ({ label: x.label.ko, url: x.url })),
        limitations: [
          "지급 시점의 원천징수까지만 계산합니다. 다음 해 5월 종합소득세 신고에서 환급받거나 추가로 낼 세금은 연간 수입·경비·다른 소득에 따라 달라져 계산하지 않습니다.",
          "사업자등록을 한 일반과세자가 세금계산서를 발행하는 거래는 3.3% 원천징수가 아니라 부가가치세 10%를 별도로 받는 구조라 이 계산기와 맞지 않습니다.",
          "사업소득은 계속적·반복적으로 공급하는 인적용역 기준으로 계산해, 소득세가 1,000원 미만이어도 원천징수합니다(소득세법 시행령 제149조의3). 이 예외에 해당하지 않는 사업소득은 1,000원 미만이면 징수하지 않을 수 있습니다.",
          "기타소득은 원고료·강연료처럼 필요경비 60%를 인정받는 소득만 다룹니다. 실제 경비가 60%를 넘어 더 인정받는 경우나, 상금·사례금처럼 필요경비율이 다른 기타소득은 반영하지 않습니다.",
          "예술인·노무제공자 고용보험료, 산재보험료처럼 지급할 때 함께 공제될 수 있는 다른 금액과 건강보험 지역가입자 보험료는 반영하지 않습니다.",
          "기타소득 과세최저한은 지급 건별로 판단합니다. 여러 건을 한 번에 입력하면 실제와 다르게 계산될 수 있으므로 한 건씩 입력해야 합니다.",
        ],
      },
      en: {
        card: "What you receive after Korea's 3.3% or 8.8% withholding on a fee, and the fee to invoice for the amount you want.",
        description:
          "Calculate what a freelancer in Korea receives after 3.3% or 8.8% withholding on a contract, lecture or manuscript fee. Enter the amount you want to receive to get the smallest fee to invoice, down to the 10 won rounding, and compare 3.3% with 8.8% side by side. The amounts you enter are not saved.",
        howItWorks: [
          "Choose the income type: business income 3.3% or other income 8.8%",
          "Choose the direction: fee → net pay, or net pay → fee",
          "Enter the fee, or the net pay you want",
          "Read the net pay or the smallest fee needed, with income tax and local income tax",
        ],
        aeo: {
          what: "A Korea Freelancer Tax Calculator shows the net pay left after Korea's 3.3% or 8.8% withholding on a freelance or lecture fee, and works back from the amount you want to receive to the fee to invoice. It rounds income tax and local income tax down to 10 won each, so the amount that reaches your account and the amount on the contract match to the won.",
          who: "Freelance designers, developers and PMs working in Korea, employees who give talks or write articles on the side, and staff who pay freelancers and calculate the withholding.",
          how: "For business income it takes 3% of the fee as income tax; for other income it takes 20% of the fee after a 60% deemed expense. It drops anything under 10 won, adds 10% of that income tax as local income tax and drops anything under 10 won again. The reverse mode searches for the smallest fee whose net pay reaches the target.",
          why: "Because of the 10 won rounding, dividing your target by 0.967 is off by a few won, and the same 500,000 won fee leaves 483,500 won at 3.3% but 456,000 won at 8.8%. You can check both numbers before you put a figure on a quote.",
        },
        guide: [
          {
            heading: "How the 3.3% is calculated",
            body: [
              "When a freelancer's fee counts as business income in Korea, the payer withholds 3% of the fee as income tax (Income Tax Act, Art. 129(1)(3)). Local income tax of 10% of that income tax is withheld at the same time (Local Tax Act, Art. 103-13), so 3% income tax plus 0.3% local income tax makes 3.3% of the fee.",
              "Each tax drops anything below 10 won (National Treasury Management Act, Art. 47). The income tax is calculated and rounded down first, and the local income tax is 10% of that rounded figure, rounded down again. That is why the real withholding can differ by a few won from the fee multiplied by 0.033.",
              "For the same reason, dividing your target net pay by 0.967 does not give the exact fee. For a net payout of 3,000,000 won the division gives 3,102,379 won, but the smallest fee that actually leaves 3,000,000 won is 3,102,370 won. The reverse mode here searches for that smallest fee directly instead of dividing.",
            ],
          },
          {
            heading: "How 3.3% differs from 8.8%",
            body: [
              "3.3% is withholding on business income and 8.8% is withholding on other income. Pay for work done on an ongoing, repeated basis is business income; pay for a one-off lecture or a single article with no employment relationship is other income (Income Tax Act, Art. 21(1)(15) and (19)). The nature of the income decides which applies; neither the payer nor the freelancer can pick.",
              "For manuscript and lecture fees counted as other income, 60% of the amount received is treated as a necessary expense (Enforcement Decree, Art. 87(1-2)). The remaining 40% is the taxable other income, which bears 20% income tax plus 10% of that as local income tax. Against the full fee that is 40% × 22% = 8.8%.",
              "Other income of 50,000 won or less per payment is not taxed (Income Tax Act, Art. 84). After the 60% deemed expense, that means a lecture or manuscript fee of 125,000 won or less has nothing withheld.",
              "If your total other income for the year is 3 million won or less, you can choose either to let the withholding settle the tax (separate taxation) or to add it to your other income on the annual return (Income Tax Act, Art. 14(3)(8)). People with little other income often come out ahead by adding it in.",
            ],
          },
          {
            heading: "How the 3.3% is settled on the May tax return",
            body: [
              "Tax withheld at 3.3% is a prepayment. Anyone with business income files a global income tax return in May of the following year, where the year's revenue, expenses, other income and deductions are all taken into account and the real tax is recalculated.",
              "If the real tax is lower than what was withheld, the difference is refunded; if it is higher, you pay the rest. Freelancers with modest revenue and no other income are often refunded, while higher earners or people who also have a salary can owe more.",
              "This calculator stops at the amount withheld when you are paid. Whether you get money back or owe more in May depends on your annual revenue, expenses and other income. To estimate it from a year's revenue, use the Korea Income Tax Calculator for Freelancers, and confirm the final figure on the Hometax filing screen or with a tax professional.",
            ],
          },
        ],
        examples: [
          {
            title: "A 3 million won monthly contract",
            input: "Business income 3.3% · fee 3,000,000 won",
            result: "Income tax 90,000 · local income tax 9,000 · net pay 2,901,000 won",
            note: "Quote 3 million won and a little over 2.9 million reaches your account. Budget living costs and fixed expenses from the net figure.",
          },
          {
            title: "Setting the fee for a 3 million won payout",
            input: "Business income 3.3% · target net pay 3,000,000 won",
            result: "Smallest fee needed 3,102,370 won · net pay 3,000,000 won",
            note: "3,000,000 ÷ 0.967 gives 3,102,379 won. Because of the 10 won rounding, a fee 9 won lower already leaves the same net pay.",
          },
          {
            title: "A one-off 500,000 won lecture fee",
            input: "Other income 8.8% · fee 500,000 won",
            result: "Deemed expense 300,000 · taxable other income 200,000 · withheld 44,000 · net pay 456,000 won",
            note: "Paid as business income, the same 500,000 won would leave 483,500 won. The nature of the income decides which applies, so you cannot report it as whichever leaves more.",
          },
          {
            title: "A 120,000 won manuscript fee",
            input: "Other income 8.8% · fee 120,000 won",
            result: "Taxable other income 48,000 · under the 50,000 won per-payment minimum, nothing withheld · net pay 120,000 won",
            note: "Up to a fee of 125,000 won the taxable amount stays at or below 50,000 won, so no tax applies. Past that line, income tax starts at 10,000 won.",
          },
        ],
        sources: FREELANCER_SOURCES.map((x) => ({ label: x.label.en, url: x.url })),
        limitations: [
          "It stops at the withholding taken when you are paid. Any refund or extra tax on the following May's global income tax return depends on annual revenue, expenses and other income, and is not calculated.",
          "Deals where a VAT-registered general taxpayer issues a tax invoice do not use 3.3% withholding; 10% VAT is charged on top instead, so this calculator does not apply.",
          "Business income is calculated as personal services supplied on an ongoing, repeated basis, so tax is withheld even when the income tax is under 1,000 won (Enforcement Decree, Art. 149-3). Other business income may be exempt below 1,000 won.",
          "Other income covers only fees with a 60% deemed expense, such as manuscript and lecture fees. Cases where actual expenses exceed 60%, and other income with a different expense ratio such as prizes, are not reflected.",
          "Employment insurance for artists and platform workers, industrial accident insurance and regional health insurance premiums that may also be deducted are not included.",
          "The other-income minimum is judged per payment. Entering several payments as one amount can give a different result, so enter one payment at a time.",
        ],
      },
    },
    faq: {
      ko: [
        {
          question: "3.3% 떼면 실제로 얼마를 받나요?",
          answer:
            "지급액의 3%가 소득세, 그 소득세의 10%(지급액의 0.3%)가 지방소득세로 원천징수됩니다. 100만 원이면 소득세 30,000원과 지방소득세 3,000원을 합한 33,000원이 빠지고 967,000원을 받습니다. 각 세액은 10원 미만을 버리므로 금액에 따라 몇 원씩 차이가 날 수 있습니다.",
        },
        {
          question: "실수령액 300만 원을 받으려면 얼마를 청구해야 하나요?",
          answer:
            "사업소득 3.3% 기준으로 3,102,370원입니다. 300만 원을 0.967로 나누면 3,102,379원이 나오지만, 세액의 10원 미만 절사 때문에 9원 적은 금액으로도 실수령액이 정확히 300만 원이 됩니다. 계산기에서 '실수령액 → 지급액'을 선택하면 원하는 금액의 최소 지급액을 바로 볼 수 있습니다.",
        },
        {
          question: "강연료에서 8.8%를 떼고 100만 원을 받으려면 얼마를 받아야 하나요?",
          answer:
            "기타소득 8.8% 기준으로 1,096,480원입니다. 필요경비 60%를 뺀 기타소득금액 438,592원에 소득세 87,710원과 지방소득세 8,770원이 붙어 96,480원이 빠지고, 실수령액이 정확히 100만 원이 됩니다. '기타소득 8.8%' 탭에서 '실수령액 → 지급액'을 고르면 다른 금액도 같은 방식으로 계산합니다.",
        },
        {
          question: "3.3%와 8.8%는 무엇이 다른가요?",
          answer:
            "3.3%는 계속적·반복적으로 하는 일의 대가인 사업소득, 8.8%는 일시적인 강연료·원고료 같은 기타소득에 대한 원천징수입니다. 기타소득은 필요경비 60%를 뺀 40%에만 22%(소득세 20% + 지방소득세 2%)가 붙어 지급액 기준 8.8%가 됩니다. 어느 쪽인지는 소득의 성격으로 정해지며, 지급하는 사람이 고를 수 없습니다.",
        },
        {
          question: "금액이 작으면 세금이 없나요?",
          answer:
            "기타소득은 필요경비를 뺀 기타소득금액이 건별 5만 원 이하이면 과세하지 않으므로, 강연료·원고료 125,000원 이하는 원천징수가 없습니다. 사업소득은 원천징수 소득세가 1,000원 미만이면 걷지 않는 규정이 있지만, 계속적·반복적으로 공급하는 인적용역의 대가는 이 규정에서 제외되어 1,000원 미만이어도 원천징수합니다.",
        },
        {
          question: "3.3%로 떼인 세금은 5월에 돌려받을 수 있나요?",
          answer:
            "3.3%는 미리 낸 세금이라 다음 해 5월 종합소득세 신고에서 정산됩니다. 연간 수입과 필요경비, 다른 소득과 공제를 반영한 실제 세액이 원천징수액보다 적으면 환급받고, 많으면 추가로 냅니다. 이 계산기는 지급 시점의 원천징수까지만 계산하며, 5월 예상 환급액은 종합소득세 계산기에서 볼 수 있습니다.",
        },
        {
          question: "입력한 금액이 어딘가에 저장되나요?",
          answer:
            "아니요. 금액은 지금 쓰는 기기 안에서만 계산하고, 이 사이트의 서버로 보내거나 저장하지 않습니다. 페이지를 새로 열면 금액은 기본값(100만 원)으로 돌아갑니다. 사이트가 쓰는 방문 통계(Google Analytics)에도 입력한 금액은 담기지 않습니다.",
        },
      ],
      en: [
        {
          question: "How much do I actually receive after 3.3%?",
          answer:
            "3% of the fee is withheld as income tax and 10% of that income tax (0.3% of the fee) as local income tax. On 1,000,000 won that is 30,000 plus 3,000, so 33,000 is withheld and 967,000 won is paid out. Each tax drops anything under 10 won, so results can differ by a few won from a straight 3.3%.",
        },
        {
          question: "What fee do I need to invoice to receive 3 million won?",
          answer:
            "At 3.3% business income it is 3,102,370 won. Dividing 3,000,000 by 0.967 gives 3,102,379 won, but because each tax drops anything under 10 won, a fee 9 won lower already leaves exactly 3,000,000 won. Choose 'Net pay → fee' in the calculator to see the smallest fee for any target.",
        },
        {
          question: "What lecture fee leaves 1 million won after 8.8%?",
          answer:
            "At 8.8% other income it is 1,096,480 won. After the 60% deemed expense, the taxable other income is 438,592 won; income tax of 87,710 won and local income tax of 8,770 won take 96,480 won, leaving exactly 1,000,000 won. On the 'Other income 8.8%' tab, choose 'Net pay → fee' to run the same calculation for any amount.",
        },
        {
          question: "What is the difference between 3.3% and 8.8%?",
          answer:
            "3.3% is withholding on business income, meaning pay for ongoing, repeated work. 8.8% is withholding on other income such as a one-off lecture or manuscript fee. For other income, 60% is treated as an expense and 22% (20% income tax plus 2% local income tax) applies to the remaining 40%, which is 8.8% of the fee. The nature of the income decides which applies, and the payer cannot choose.",
        },
        {
          question: "Is there no tax on small amounts?",
          answer:
            "For other income, nothing is taxed when the taxable amount after expenses is 50,000 won or less per payment, so lecture and manuscript fees up to 125,000 won have nothing withheld. For business income there is a rule skipping withholding under 1,000 won, but pay for personal services supplied on an ongoing, repeated basis is excluded from it, so tax is withheld even below 1,000 won.",
        },
        {
          question: "Can I get the 3.3% back in May?",
          answer:
            "The 3.3% is a prepayment settled on the global income tax return filed the following May. If the real tax, after annual revenue, expenses, other income and deductions, is lower than what was withheld, you are refunded; if higher, you pay the rest. This calculator stops at the amount withheld when you are paid; for an estimate of the May refund, use the Korea Income Tax Calculator for Freelancers.",
        },
        {
          question: "Is the amount I enter saved anywhere?",
          answer:
            "No. The amount is calculated on the device you are using and is not sent to this site's server or saved. Reopen the page and the amount goes back to the default of 1,000,000 won. The visitor statistics the site uses (Google Analytics) do not include the amounts you enter either.",
        },
      ],
    },
    og: {
      ko: {
        title: "프리랜서 3.3% 계산기",
        subtitle: "3.3%·8.8% 실수령액과 지급액 역산, 10원 단위까지",
      },
      en: {
        title: "Korea Freelancer Tax Calculator",
        subtitle: "Net pay after 3.3% or 8.8%, and the fee to invoice",
      },
    },
  },
  {
    slug: "income-tax-calculator",
    layout: "card",
    category: "pay-tax",
    actions: ["calculate"],
    searchTerms: {
      ko: [
        "3.3 환급 계산",
        "3.3 환급",
        "종합소득세 환급 계산",
        "종소세 환급",
        "5월 종소세 환급",
        "프리랜서 세금 환급",
        "단순경비율 계산기",
        "기준경비율 계산",
        "간편장부 경비",
        "무기장가산세",
      ],
      en: [
        "3.3% tax refund",
        "freelancer tax refund in May",
        "global income tax return",
        "simple expense rate",
        "standard expense rate",
        "bookkeeping penalty",
      ],
    },
    scope: { ko: "대한민국 소득세법", en: "South Korea · Income Tax Act" },
    ready: true,
    indexable: false,
    verifiedAt: INCOMETAX_VERIFIED_AT,
    name: { ko: "종합소득세 계산기", en: "Korea Income Tax Calculator for Freelancers" },
    relatedTools: ["freelancer-tax-calculator", "vat-calculator", "salary-calculator"],
    seo: {
      ko: {
        title: "종합소득세 계산기 | 3.3% 환급과 경비율·장부 비교까지",
        description:
          "3.3%를 떼인 프리랜서가 5월 종합소득세 신고 때 돌려받을 환급액이나 더 낼 세금을 계산합니다. 단순·기준경비율과 장부 결과를 비교합니다.",
        keywords: [
          "종합소득세 계산기",
          "프리랜서 종합소득세",
          "3.3 환급 계산",
          "종소세 환급 계산",
          "종합소득세 환급 계산",
          "종합소득세 환급금 계산",
          "단순경비율 계산기",
          "기준경비율 계산",
          "프리랜서 경비율",
          "5월 종합소득세",
          "간편장부 계산",
          "무기장가산세",
        ],
      },
      en: {
        title: "Korea Income Tax Calculator | 3.3% Refund and Expense Rates",
        description:
          "Estimate your May income tax refund or payment as a freelancer in Korea with 3.3% withheld, and find when books beat expense rates. Amounts are not saved.",
        keywords: [
          "korea income tax calculator freelancer",
          "korea comprehensive income tax calculator",
          "korea 3.3% tax refund",
          "korea may income tax return",
          "korea simple expense rate",
          "korea standard expense rate",
        ],
      },
    },
    content: {
      ko: {
        card: "3.3%를 떼인 프리랜서의 1년 수입으로 5월 환급액이나 추가 납부액을 계산하고, 경비율 신고와 장부 신고를 비교합니다.",
        description:
          "3.3%를 떼인 프리랜서가 5월 종합소득세 신고 때 돌려받을 환급액이나 더 낼 세금을 계산합니다. 단순·기준경비율과 장부 결과를 비교합니다.",
        howItWorks: [
          "수입금액: 올해와 직전연도 수입금액 입력 (올해 시작했다면 신규사업자 선택)",
          "업종 경비율: 업종코드를 고르고, 홈택스 조회값과 다르면 경비율 직접 수정",
          "공제: 부양가족·70세 이상·장애인 인원과 1년간 낸 국민연금 입력",
          "방식별 비교: 단순경비율·기준경비율·간편장부의 5월 환급·추가 납부액 확인 (간편장부는 실제 경비를 넣어야 계산)",
        ],
        aeo: {
          what: "종합소득세 계산기는 3.3%를 떼인 프리랜서의 1년 수입으로 5월 신고 때 돌려받을 세금이나 더 낼 세금을 계산하는 도구입니다. 인적용역 사업소득을 단순경비율·기준경비율·간편장부 세 방식으로 계산해 나란히 보여 주고, 장부 신고가 유리해지는 실제 경비를 역산합니다.",
          who: "외주로 일하는 디자이너·개발자·PM, 강사·작가처럼 사업자등록 없이 3.3%를 떼고 대가를 받는 프리랜서가 5월 신고 전에 결과를 미리 볼 때 씁니다.",
          how: "수입금액에서 단순경비율·기준경비율 또는 실제 경비를 빼 사업소득금액을 구하고, 인적공제와 국민연금을 뺀 과세표준에 6%~45% 기본세율을 적용합니다. 표준세액공제와 무기장가산세를 반영한 결정세액에서 원천징수된 3%를 빼 환급 또는 납부액을 구하고, 지방소득세도 같은 방식으로 정산합니다.",
          why: "직전연도 수입이 3,600만 원 이상이면 단순경비율 대신 기준경비율을 써서 같은 수입에도 세금이 크게 달라집니다. 940909 업종 연 수입 3,000만 원이면 약 45만 원 환급이 약 159만 원 추가 납부로 바뀝니다. 장부를 쓰는 편이 나은지도 실제 경비에 따라 달라서, 홈택스에서 신고하기 전에 방식별 결과를 비교해 볼 수 있습니다.",
        },
        guide: [
          {
            heading: "3.3%는 왜 5월에 다시 정산되나요",
            body: [
              "외주비에서 떼인 3.3%는 소득세 3%와 지방소득세 0.3%를 미리 낸 것입니다. 최종 세금은 다음 해 5월 종합소득세 신고에서 1년 동안의 수입금액, 필요경비, 공제를 모두 반영해 다시 계산합니다. 이렇게 계산한 결정세액이 미리 낸 세금(기납부세액)보다 적으면 차이를 돌려받고, 많으면 추가로 냅니다.",
              "결과는 필요경비에 따라 크게 달라집니다. 같은 3,000만 원을 벌어도 경비를 얼마로 인정받느냐에 따라 사업소득금액이 1,000만 원이 되기도 하고 2,600만 원이 되기도 합니다. 소득금액이 낮으면 세율 6% 구간에 머물고 공제만으로 세금이 크게 줄어 환급이 나오기 쉽습니다.",
              "개인지방소득세는 소득세와 따로 계산하지만, 프리랜서의 일반적인 경우 소득세 결정세액의 10% 수준입니다. 원천징수된 0.3%와 비교해 지방소득세도 별도로 환급받거나 추가로 냅니다. 이 계산기는 두 금액을 나눠 보여주고 합계도 함께 표시합니다.",
            ],
          },
          {
            heading: "단순경비율·기준경비율·간편장부는 어떻게 다른가요",
            body: [
              "장부를 쓰지 않은 사업자는 국세청이 업종별로 고시한 경비율로 필요경비를 추정해 신고합니다(추계 신고). 직전연도 수입금액이 인적용역 기준 3,600만 원 미만이거나 올해 처음 시작했다면 단순경비율 대상입니다. 수입금액에 단순경비율을 곱한 만큼을 경비로 보고, 4,000만 원을 넘는 수입에는 더 낮은 초과율을 씁니다.",
              "단순경비율 대상이 아니면 기준경비율로 신고합니다. 매입비용·임차료·인건비처럼 증빙이 있는 주요경비를 먼저 빼고, 나머지는 수입금액에 기준경비율을 곱한 만큼만 경비로 봅니다. 인적용역 프리랜서는 주요경비가 거의 없고 기준경비율이 단순경비율보다 훨씬 낮아, 같은 수입에도 소득금액이 크게 올라갑니다. 다만 간편장부대상자는 단순경비율로 계산한 소득금액의 2.8배를 넘지 않도록 상한이 있습니다.",
              "간편장부는 실제로 쓴 경비를 기록해 수입금액에서 빼는 방식입니다. 노트북·소프트웨어 구독·작업실 임차료·통신비처럼 업무 관련 지출이 많다면 추계보다 유리할 수 있습니다. 이 계산기는 간편장부 결과가 지금 쓸 수 있는 추계 방식과 같아지는 실제 경비를 역산해 보여 줍니다.",
            ],
          },
          {
            heading: "수입이 기준을 넘으면 세금이 왜 크게 오르나요",
            body: [
              "단순경비율 대상 여부는 올해가 아니라 직전연도 수입금액으로 정합니다. 그래서 작년에 3,600만 원 이상 벌었다면 올해 수입이 줄어도 기준경비율로 신고하고, 작년 수입이 적었다면 올해 수입이 늘어도 단순경비율을 씁니다. 다만 올해 수입이 7,500만 원 이상이면 단순경비율은 쓸 수 없습니다.",
              "940909 업종이라면 기준경비율로 바뀔 때 경비로 인정되는 비율이 수입의 64.1%에서 13.4%로 떨어집니다(2024년 귀속 고시). 연 수입 3,000만 원이면 단순경비율일 때 약 45만 원을 돌려받지만, 기준경비율이면 약 159만 원을 더 냅니다. 수입이 기준 근처라면 증빙을 모아 간편장부로 신고하는 편이 나은지 미리 확인해 두세요.",
              "직전연도 수입이 4,800만 원 이상이고 신규사업자도 아니면 소규모사업자가 아니어서, 장부 없이 추계로 신고할 때 무기장가산세가 붙습니다. 산출세액의 20%와 수입금액의 0.07% 중 큰 금액입니다. 직전연도 수입이 7,500만 원 이상이면 복식부기의무자가 되어 규칙이 더 달라지므로 이 계산기의 범위를 벗어납니다.",
            ],
          },
        ],
        examples: [
          {
            title: "연 수입 3,000만 원 · 단순경비율",
            input: "940909 · 올해 수입 30,000,000원 · 직전연도 28,000,000원 · 본인만",
            result: "사업소득금액 10,770,000원 · 결정세액 486,200원 · 기납부 900,000원 · 소득세 413,800원 + 지방소득세 41,380원 환급 (합계 455,180원)",
            note: "직전연도 수입이 3,600만 원 미만이라 단순경비율 64.1%를 씁니다. 과세표준이 1,400만 원 이하라 세율 6% 구간에 머물러 미리 낸 3%보다 결정세액이 작습니다.",
          },
          {
            title: "같은 수입, 직전연도 4,000만 원 · 기준경비율",
            input: "940909 · 올해 수입 30,000,000원 · 직전연도 40,000,000원 · 주요경비 0원",
            result: "사업소득금액 25,980,000원 · 결정세액 2,342,000원 · 소득세 1,442,000원 + 지방소득세 144,200원 추가 납부 (합계 1,586,200원)",
            note: "올해 수입은 첫 예제와 같지만 작년 수입 때문에 기준경비율 13.4%를 씁니다. 환급 45만 원이 추가 납부 159만 원으로 바뀝니다. 실제 경비가 약 402만 원 이상이면 간편장부가 더 유리합니다.",
          },
          {
            title: "연 수입 6,000만 원 개발자 · 실제 경비 2,000만 원",
            input: "올해 수입 60,000,000원 · 직전연도 50,000,000원 · 간편장부 실제 경비 20,000,000원",
            result: "기준경비율 추가 납부 6,325,520원 (무기장가산세 1,270,080원 포함) · 간편장부 추가 납부 2,909,500원",
            note: "직전연도 수입이 4,800만 원 이상이라 추계로 신고하면 무기장가산세가 붙습니다. 장부를 쓰면 가산세가 없고 실제 경비도 인정받아 약 342만 원 차이가 납니다.",
          },
        ],
        sources: INCOMETAX_SOURCES.map((x) => ({ label: x.label.ko, url: x.url })),
        limitations: [
          "3.3% 원천징수를 받은 인적용역 사업소득 하나만 계산합니다. 근로소득·기타소득·금융소득·연금소득과 합산하는 경우는 반영하지 않습니다.",
          "공제는 인적공제(기본·경로우대·장애인), 국민연금 보험료, 표준세액공제 7만 원만 반영합니다. 자녀세액공제·노란우산공제·연금저축·IRP·기부금 공제와 결손금 이월은 반영하지 않습니다.",
          "직전연도 수입금액이 7,500만 원 이상인 복식부기의무자, 성실신고확인대상자는 범위를 벗어납니다.",
          "경비율은 국세청 고시값이며 업종마다 다릅니다. 기본값은 940909(기타 자영업)이고, 고시가 아직 반영되지 않은 귀속연도는 가장 최근 고시값으로 추정합니다. 홈택스에서 내 업종코드의 값을 확인해 바꿔 넣어야 정확합니다.",
          "개인지방소득세는 소득세 결정세액의 10%로 근사합니다. 실제 지방소득세는 별도 세율표와 공제로 계산해 몇십 원 차이가 날 수 있습니다.",
          "원천징수된 세금은 수입금액의 3%로 가정합니다. 원천징수 없이 받은 금액이 섞여 있다면 실제 기납부세액을 직접 입력해야 합니다.",
        ],
      },
      en: {
        card: "Estimates the May refund or payment for freelancers in Korea with 3.3% withheld, and compares expense rates with keeping books.",
        description:
          "Estimate your May income tax refund or payment as a freelancer in Korea with 3.3% withheld, and find when books beat expense rates. Amounts are not saved.",
        howItWorks: [
          "Revenue: enter this year's and last year's revenue (tick new business if you started this year)",
          "Industry expense rates: pick your industry code, and edit the rates if Hometax shows different values",
          "Deductions: enter dependents, anyone aged 70+ or with a disability, and the national pension paid in the year",
          "Methods compared: check the May refund or payment for the simple rate, standard rate and simplified books (simplified books need actual expenses)",
        ],
        aeo: {
          what: "A Korea Income Tax Calculator for Freelancers works out the refund or extra payment due in May on a year of freelance revenue that had 3.3% withheld. It calculates personal-service business income with the simple expense rate, the standard expense rate and simplified books side by side, and works back to the actual expenses at which keeping books pays off.",
          who: "It is for freelance designers, developers and PMs in Korea, and instructors or writers paid with 3.3% withheld without a business registration, who want the result before they file in May.",
          how: "It subtracts expenses from revenue using the simple expense rate, the standard expense rate or actual expenses, deducts personal allowances and national pension, and applies Korea's 6%-45% basic rates. After the standard tax credit and any bookkeeping penalty it subtracts the 3% withheld to get the refund or payment, and settles local income tax the same way.",
          why: "With last year's revenue at 36 million won or more, a freelancer files at the standard expense rate instead of the simple rate, and the same revenue can produce a very different tax. For industry code 940909 and 30 million won of revenue, a refund of about 455,000 won becomes a payment of about 1.59 million won. Whether keeping books pays off depends on your actual expenses, so you can compare the methods before you file on Hometax.",
        },
        guide: [
          {
            heading: "Why the 3.3% is settled again in May",
            body: [
              "The 3.3% taken from a freelance fee in Korea is a prepayment of 3% income tax and 0.3% local income tax. The final tax is recalculated on the global income tax return filed in May of the following year, using the whole year's revenue, expenses and deductions. If the tax due is lower than what was withheld you are refunded the difference; if higher, you pay the rest.",
              "The result depends mostly on expenses. On the same 30 million won of revenue, business income can be about 10 million or 26 million won depending on how expenses are recognised. Lower income stays in the 6% bracket, where the personal deduction alone cuts the tax enough to produce a refund.",
              "Local income tax is calculated separately, but for a typical freelancer it is about 10% of the income tax due. It is compared with the 0.3% withheld and refunded or paid on its own. This calculator shows both amounts and their total.",
            ],
          },
          {
            heading: "Simple rate, standard rate and simplified books",
            body: [
              "A business that kept no books files an estimated return, using an expense rate the National Tax Service publishes for each industry. If last year's revenue was under 36 million won for personal services, or you started this year, the simple expense rate applies: revenue times the rate is treated as expenses, with a lower excess rate for revenue above 40 million won.",
              "Otherwise the standard expense rate applies. Major expenses backed by receipts (purchases, rent, payroll) come off first, and only revenue times the standard rate is allowed on top. Freelancers in personal services have few major expenses and the standard rate is far lower than the simple rate, so income rises sharply. For those eligible for simplified books, a cap keeps it at no more than 2.8 times the simple-rate income.",
              "Simplified bookkeeping records what you actually spent and subtracts it from revenue. With significant work costs such as a laptop, software subscriptions, studio rent or phone bills, it can beat an estimated return. This calculator works out the actual expenses at which simplified books match the estimated method open to you.",
            ],
          },
          {
            heading: "Why the tax jumps when revenue crosses a threshold",
            body: [
              "Eligibility for the simple rate depends on last year's revenue, not this year's. If you earned 36 million won or more last year you file at the standard rate even if this year was smaller, and the reverse also holds. If this year's revenue reaches 75 million won, though, the simple rate is not available.",
              "For industry code 940909, moving to the standard rate drops recognised expenses from 64.1% to 13.4% of revenue (2024 published rates). With 30 million won of revenue, the simple rate gives a refund of about 455,000 won while the standard rate means paying about 1.59 million won more. Near the threshold, check early whether keeping books with receipts would be better.",
              "If last year's revenue was 48 million won or more and you are not new, you are not a small business, so an estimated return without books adds a bookkeeping penalty: the larger of 20% of the calculated tax and 0.07% of revenue. From 75 million won of last year's revenue you must keep double-entry books, which follows different rules and is outside this calculator.",
            ],
          },
        ],
        examples: [
          {
            title: "30 million won a year on the simple rate",
            input: "940909 · revenue 30,000,000 won · last year 28,000,000 won · no dependents",
            result: "Business income 10,770,000 · tax due 486,200 · withheld 900,000 · refund of 413,800 income tax + 41,380 local tax (455,180 won in total)",
            note: "Last year's revenue was under 36 million won, so the 64.1% simple rate applies. The tax base stays under 14 million won in the 6% bracket, below the 3% already withheld.",
          },
          {
            title: "Same revenue, 40 million won last year (standard rate)",
            input: "940909 · revenue 30,000,000 won · last year 40,000,000 won · major expenses 0",
            result: "Business income 25,980,000 · tax due 2,342,000 · pay 1,442,000 income tax + 144,200 local tax (1,586,200 won in total)",
            note: "This year's revenue matches the first example, but last year's revenue moves it to the 13.4% standard rate. A 455,000 won refund becomes a 1.59 million won payment. With actual expenses of about 4.02 million won or more, simplified books come out ahead.",
          },
          {
            title: "A developer earning 60 million won with 20 million in expenses",
            input: "Revenue 60,000,000 won · last year 50,000,000 won · actual expenses 20,000,000 won",
            result: "Standard rate: pay 6,325,520 won (including a 1,270,080 won penalty) · simplified books: pay 2,909,500 won",
            note: "Last year's revenue was 48 million won or more, so an estimated return adds the bookkeeping penalty. Keeping books avoids it and counts the real expenses, a difference of about 3.42 million won.",
          },
        ],
        sources: INCOMETAX_SOURCES.map((x) => ({ label: x.label.en, url: x.url })),
        limitations: [
          "It covers only personal-service business income with 3.3% withheld. Combining it with salary, other income, financial income or pensions is not included.",
          "Deductions are limited to personal allowances (basic, aged 70+, disability), national pension contributions and the 70,000 won standard tax credit. Child credits, Yellow Umbrella, pension savings, IRP, donations and loss carry-forwards are not included.",
          "Double-entry bookkeepers (last year's revenue of 75 million won or more) and taxpayers who need a sincere-filing confirmation are out of scope.",
          "Expense rates are published by the National Tax Service and differ by industry. The default is code 940909 (other self-employed services), and tax years whose rates are not in the calculator yet use the latest published rates as an estimate. Check your own code on Hometax and enter its values for an accurate result.",
          "Local income tax is approximated as 10% of the income tax due. The real figure uses its own rate table and credits and can differ by a few tens of won.",
          "Tax withheld is assumed to be 3% of revenue. If some payments had nothing withheld, enter the actual amount withheld.",
        ],
      },
    },
    faq: {
      ko: [
        {
          question: "3.3% 떼였는데 5월에 환급받을 수 있나요?",
          answer:
            "수입이 크지 않고 다른 소득이 없으며 단순경비율 대상이라면 환급받는 경우가 많습니다. 예를 들어 940909 업종 연 수입 3,000만 원이면 결정세액이 약 49만 원이라 미리 낸 90만 원 중 소득세 약 41만 원과 지방소득세 약 4만 원을 돌려받습니다. 기준경비율 대상이거나 수입이 많으면 추가로 낼 수 있습니다.",
        },
        {
          question: "단순경비율 대상인지 어떻게 아나요?",
          answer:
            "직전연도 수입금액으로 정합니다. 인적용역 프리랜서는 직전연도 수입이 3,600만 원 미만이면 단순경비율, 그 이상이면 기준경비율입니다. 올해 처음 시작했다면 올해 수입이 7,500만 원 미만일 때 단순경비율을 씁니다. 올해 수입이 7,500만 원 이상이면 누구도 단순경비율을 쓸 수 없습니다.",
        },
        {
          question: "장부를 안 쓰면 손해인가요?",
          answer:
            "경비 규모에 따라 다릅니다. 단순경비율은 수입의 60%대를 경비로 보므로 실제 경비가 그보다 적으면 추계가 유리합니다. 기준경비율 대상이 되면 인정 경비가 크게 줄어 장부가 유리해지는 경우가 많고, 직전연도 수입이 4,800만 원 이상이면 추계 신고에 무기장가산세도 붙습니다. 계산기의 손익분기 경비를 확인해 보세요.",
        },
        {
          question: "지방소득세 환급은 따로 받나요?",
          answer:
            "지방소득세는 소득세와 별도로 정산됩니다. 원천징수된 0.3%와 실제 지방소득세의 차이를 지방자치단체에서 환급받거나 추가로 냅니다. 홈택스에서 종합소득세를 신고하면 위택스 지방소득세 신고로 이어져 함께 처리할 수 있습니다.",
        },
        {
          question: "근로소득도 있으면 이 계산기를 써도 되나요?",
          answer:
            "이 계산기는 3.3% 사업소득만 있는 경우를 계산합니다. 근로소득이 함께 있으면 두 소득을 합산해 더 높은 세율 구간이 적용되고 연말정산 세액도 반영해야 하므로 결과가 달라집니다. 이런 경우는 홈택스 신고 화면이나 세무 전문가를 통해 확인하세요.",
        },
        {
          question: "입력한 금액이 어딘가에 저장되나요?",
          answer:
            "아니요. 수입·경비·가족 정보는 지금 쓰는 기기 안에서만 계산하고, 이 사이트의 서버로 보내거나 저장하지 않습니다. 페이지를 새로 열면 기본값(올해 수입 3,000만 원, 직전연도 2,800만 원)으로 돌아갑니다. 사이트가 쓰는 방문 통계(Google Analytics)에도 입력한 금액은 담기지 않습니다.",
        },
      ],
      en: [
        {
          question: "Can I get a refund in May after 3.3% was withheld?",
          answer:
            "Often, if revenue is modest, you have no other income and the simple expense rate applies. For industry code 940909 and 30 million won of revenue, the tax due is about 490,000 won, so of the 900,000 won withheld about 410,000 won of income tax and 40,000 won of local tax come back. On the standard rate or with higher revenue you may owe more.",
        },
        {
          question: "How do I know whether the simple expense rate applies?",
          answer:
            "It depends on last year's revenue. For personal-service freelancers, under 36 million won last year means the simple rate, and 36 million or more means the standard rate. If you started this year, the simple rate applies when this year's revenue is under 75 million won. No one can use the simple rate once this year's revenue reaches 75 million won.",
        },
        {
          question: "Do I lose out by not keeping books?",
          answer:
            "It depends on your expenses. The simple rate treats roughly 60% or more of revenue as expenses, so if you spent less, an estimated return wins. On the standard rate recognised expenses drop sharply and books often win, and with last year's revenue at 48 million won or more an estimated return also adds a bookkeeping penalty. Check the break-even expenses in the calculator.",
        },
        {
          question: "Is local income tax refunded separately?",
          answer:
            "Yes. Local income tax is settled separately from income tax: the difference between the 0.3% withheld and the real local tax is refunded or paid through the local government. Filing on Hometax links to the Wetax local income tax return so both can be handled together.",
        },
        {
          question: "Can I use this if I also have a salary?",
          answer:
            "This calculator covers only 3.3% business income. With a salary as well, both incomes are combined into a higher bracket and the year-end settlement has to be taken into account, so the result is different. Check those cases on Hometax or with a tax professional.",
        },
        {
          question: "Is what I enter saved anywhere?",
          answer:
            "No. Revenue, expenses and family details are calculated on the device you are using and are not sent to this site's server or saved. Reopen the page and the inputs go back to the defaults (30,000,000 won this year, 28,000,000 won last year). The visitor statistics the site uses (Google Analytics) do not include the amounts you enter either.",
        },
      ],
    },
    og: {
      ko: {
        title: "종합소득세 계산기",
        subtitle: "3.3% 환급액과 단순·기준경비율·장부 비교",
      },
      en: {
        title: "Korea Income Tax Calculator",
        subtitle: "3.3% refund, expense rates and simplified books compared",
      },
    },
  },
  {
    slug: "vat-calculator",
    layout: "card",
    category: "pay-tax",
    actions: ["calculate"],
    searchTerms: {
      ko: [
        "부가세 역산",
        "부가세 계산기 10%",
        "부가세 1.1 계산",
        "공급가액 계산",
        "공급가액 역산",
        "부가세 포함 금액",
        "부가세 별도 금액",
        "간이과세자 부가세 계산",
        "간이과세 납부세액",
        "간이과세 납부 면제",
      ],
      en: [
        "reverse VAT",
        "price before VAT",
        "VAT inclusive total",
        "add 10% VAT",
        "simplified taxpayer VAT",
        "VAT exemption 48 million won",
      ],
    },
    scope: { ko: "대한민국 부가가치세법 · 2026년 기준", en: "South Korea · VAT Act · 2026" },
    ready: true,
    indexable: false,
    verifiedAt: VAT_VERIFIED_AT,
    name: { ko: "부가세 계산기", en: "Korea VAT Calculator" },
    relatedTools: ["freelancer-tax-calculator", "income-tax-calculator", "ad-metrics-calculator"],
    seo: {
      ko: {
        title: "부가세 계산기 | 공급가액 역산·간이과세자 납부세액까지",
        description:
          "부가세 포함 금액에서 공급가액을 역산하거나 10%를 더합니다. 간이과세자가 낼 세액과 납부 면제 여부도 업종별로 계산합니다.",
        keywords: [
          "부가세 계산기",
          "부가세 계산기 10%",
          "부가세 계산",
          "부가세 1.1 계산",
          "부가세 포함 금액 계산",
          "부가세 별도 계산",
          "부가세 역산",
          "부가세 역산 계산기",
          "공급가액 계산",
          "간이과세자 부가세 계산",
          "간이과세 납부면제",
          "간이과세자 부가가치율",
        ],
      },
      en: {
        title: "Korea VAT Calculator | Reverse VAT and Simplified Taxpayer Tax",
        description:
          "Add Korea's 10% VAT to a supply value or reverse a VAT-inclusive total, with 1 won gaps explained. Simplified taxpayers see the VAT due and if it is exempt.",
        keywords: [
          "korea vat calculator",
          "korean vat 10% calculator",
          "vat included price korea",
          "reverse vat calculator korea",
          "korea simplified taxpayer vat",
          "korea vat exemption 48 million",
        ],
      },
    },
    content: {
      ko: {
        card: "공급가액에 부가세를 더하거나 합계에서 공급가액을 역산하고, 간이과세자가 낼 부가세와 납부 면제 여부를 계산합니다.",
        description:
          "부가세 포함 금액에서 공급가액을 역산하거나 10%를 더합니다. 간이과세자가 낼 세액과 납부 면제 여부도 업종별로 계산합니다.",
        howItWorks: [
          "과세 유형 선택: 일반과세 또는 간이과세",
          "계산 방향 선택: 공급가액 → 합계 또는 합계 → 공급가액 (간이과세는 업종 선택)",
          "금액 입력: 공급가액이나 합계, 간이과세는 1년 매출과 매입",
          "결과 확인: 공급가액·부가세·합계, 간이과세는 납부할 부가세와 면제 여부",
        ],
        aeo: {
          what: "부가세 계산기는 공급가액과 부가세 포함 합계를 서로 계산하고, 간이과세자가 낼 부가세와 납부 면제 여부를 구하는 도구입니다. 합계에서 공급가액을 거꾸로 구할 때는 영수증 방식과 세금계산서 방식의 결과를 나란히 보여 주고, 간이과세는 업종별 부가가치율·매입공제·카드 발행세액공제를 반영합니다.",
          who: "견적서와 세금계산서를 쓰는 1인 사업자와 사업자등록한 프리랜서, 카드 영수증의 공급가액을 확인하는 실무 담당자, 신고 전에 낼 세액을 미리 보려는 간이과세자가 씁니다.",
          how: "일반과세는 공급가액에 세율 10%를 곱해 부가세를 구하고, 합계에서는 100/110을 곱해 공급가액을 역산합니다. 간이과세는 공급대가에 업종별 부가가치율과 10%를 곱한 뒤 매입공제 0.5%와 카드 발행세액공제를 빼고, 연 매출이 4,800만 원 미만이면 납부 면제로 표시합니다.",
          why: "합계 99,999원의 공급가액은 영수증 방식이면 90,908원, 세금계산서 방식이면 90,909원으로 1원 어긋납니다. 간이과세자는 공제 전 기준으로 매출의 1.5~4%를 내므로, 매출 6,000만 원·매입 2,200만 원인 소매업이라면 79만 원입니다. 견적서를 보내거나 신고하기 전에 두 숫자를 맞춰 볼 수 있습니다.",
        },
        guide: [
          {
            heading: "부가세 포함과 별도는 어떻게 다른가요",
            body: [
              "부가가치세의 과세표준은 공급가액이고, 공급가액에는 부가가치세가 포함되지 않습니다(부가가치세법 제29조). 세율은 10%이므로(제30조) 공급가액 100만 원짜리 거래의 부가세는 10만 원, 받는 돈의 합계는 110만 원입니다. 견적서의 '부가세 별도 100만 원'은 실제로 110만 원을 받는다는 뜻입니다.",
              "'부가세 포함 100만 원'은 합계가 100만 원이라는 뜻이라 공급가액은 909,091원, 부가세는 90,909원입니다. 같은 100만 원이라도 별도인지 포함인지에 따라 받는 금액이 9만 원 넘게 달라집니다. 견적서와 계약서에는 '부가세 별도'나 '부가세 포함'을 함께 적어 두세요.",
              "간이과세자에게는 '공급대가'라는 말이 자주 나옵니다. 공급대가는 부가세를 포함한 금액으로, 간이과세자의 과세표준과 각종 기준 금액(1억 400만 원·4,800만 원)은 모두 공급대가 기준입니다.",
            ],
          },
          {
            heading: "합계에서 공급가액을 구할 때 1원이 달라지는 이유",
            body: [
              "부가세가 포함되었는지 분명하지 않은 금액은 110분의 100을 곱해 공급가액을 구합니다(부가가치세법 제29조 제7항). 다만 법은 1원 미만을 어떻게 처리할지는 정하지 않아, 실무에서는 두 가지 방식이 함께 쓰입니다.",
              "영수증·카드 단말기는 보통 합계를 고정하고 합계 × 100 ÷ 110을 반올림해 공급가액을 정한 뒤, 나머지를 부가세로 둡니다. 세금계산서는 공급가액을 먼저 정하고 그 10%에서 1원 미만을 버려 부가세를 붙입니다. 합계 99,999원이면 영수증 방식은 공급가액 90,908원, 세금계산서 방식은 90,909원이 되어 1원이 다릅니다.",
              "세금계산서 방식으로는 정확히 만들 수 없는 합계도 있습니다. 1원 미만을 버리는 경우 공급가액 19원은 합계 20원, 20원은 22원이 되어 합계 21원을 만드는 공급가액은 없습니다. 금액이 맞지 않을 때는 계산기가 가장 가까운 합계를 함께 보여줍니다.",
              "컴퓨터에서 합계를 1.1로 나누면 110,000 ÷ 1.1이 99,999.99999로 계산되는 부동소수점 오차도 생깁니다. 이 계산기는 금액을 원 단위 정수로만 다뤄 이런 오차가 없습니다.",
            ],
          },
          {
            heading: "간이과세자는 부가세를 어떻게 계산하나요",
            body: [
              "간이과세자의 납부세액은 공급대가 × 업종별 부가가치율 × 10%입니다(부가가치세법 제63조 제2항). 부가가치율은 소매업·음식점업 15%, 제조업 20%, 숙박업 25%, 건설업·운수업·정보통신업과 그 밖의 서비스업 30%, 금융·전문서비스·부동산임대업 등 40%로 정해져 있습니다(시행령 제111조 제2항). 그래서 공제 전 세액은 매출의 1.5~4%입니다.",
              "세금계산서나 카드 영수증을 받은 매입이 있으면 그 공급대가의 0.5%를 납부세액에서 뺍니다(제63조 제3항). 신용카드·현금영수증으로 발행한 매출은 1.3%(연 1,000만 원 한도, 2026년 12월 31일까지)를 공제받을 수 있습니다(제46조). 2027년부터는 1%·연 500만 원으로 돌아갑니다.",
              "공제 합계가 납부세액보다 많아도 남는 금액은 돌려받지 않습니다(제63조 제6항). 매입이 많은 과세기간에 환급을 받을 수 있는 일반과세자와 다른 점입니다.",
            ],
          },
          {
            heading: "납부 면제와 과세유형 전환은 언제 일어나나요",
            body: [
              "간이과세자는 한 해(1월~12월) 공급대가 합계가 4,800만 원 미만이면 납부 의무가 면제됩니다(부가가치세법 제69조 제1항). 면제되는 것은 납부뿐이라 신고는 해야 합니다. 면제 대상이 실수로 납부했다면 돌려받습니다(같은 조 제4항).",
              "올해 새로 시작했거나 휴업·폐업한 경우에는 실제 영업한 기간의 공급대가를 12개월로 환산해 4,800만 원 미만인지 판단하고, 1개월 미만은 1개월로 셉니다(같은 조 제3항). 6개월 동안 2,500만 원을 벌었다면 연 5,000만 원으로 보아 면제 대상이 아닙니다.",
              "간이과세는 직전 연도 공급대가가 1억 400만 원 미만인 개인사업자에게 적용됩니다(제61조 제1항, 시행령 제109조 제1항). 기준 미만이어도 간이과세 포기 신고를 하면, 신고한 달의 다음 달 1일부터 일반과세자가 됩니다(제70조). 기준을 넘긴 해가 끝나도 바로 바뀌지 않고 다음 해 7월 1일부터 일반과세자로 전환됩니다. 부동산임대업과 과세유흥장소는 기준이 4,800만 원이고, 도매업·전문자격사업 등 일부 업종은 매출과 관계없이 간이과세를 적용받지 못합니다(시행령 제109조 제2항).",
            ],
          },
        ],
        examples: [
          {
            title: "견적 100만 원, 부가세 별도",
            input: "일반과세 · 공급가액 → 합계 · 1,000,000원",
            result: "부가세 100,000원 · 합계 1,100,000원",
            note: "견적서에 '부가세 별도'로 적으면 받는 돈은 110만 원입니다. 세금계산서에도 공급가액 100만 원과 세액 10만 원이 나뉘어 적힙니다.",
          },
          {
            title: "카드 영수증 99,999원의 공급가액",
            input: "일반과세 · 합계 → 공급가액 · 99,999원 · 1원 미만 절사",
            result: "영수증 방식 공급가액 90,908원 · 부가세 9,091원 / 세금계산서 방식 공급가액 90,909원 · 부가세 9,090원",
            note: "같은 합계에서 공급가액이 1원 다릅니다. 장부와 세금계산서 금액이 1원씩 맞지 않을 때 대부분 이 차이입니다.",
          },
          {
            title: "소매업 간이과세자, 연 매출 6,000만 원",
            input: "간이과세 · 소매업(15%) · 매출 60,000,000원 · 세금계산서 매입 22,000,000원",
            result: "납부세액 900,000원 · 매입공제 110,000원 · 납부할 부가세 790,000원",
            note: "같은 매출·매입을 일반과세자로 계산하면 매출세액에서 매입세액을 뺀 3,454,540원입니다. 간이과세자의 부담이 4분의 1 수준입니다.",
          },
          {
            title: "연 매출 4,500만 원 음식점",
            input: "간이과세 · 음식점업(15%) · 매출 45,000,000원 · 매입 15,000,000원",
            result: "공제 후 세액 600,000원 · 연 매출 4,800만 원 미만이라 납부 면제",
            note: "납부는 면제되지만 다음 해 1월 확정신고는 해야 합니다. 매출이 4,800만 원을 넘는 해에는 같은 계산으로 나온 금액을 냅니다.",
          },
        ],
        sources: VAT_SOURCES.map((x) => ({ label: x.label.ko, url: x.url })),
        limitations: [
          "일반과세자의 분기별 신고 세액(그 기간 전체 매출세액 − 매입세액)은 계산하지 않습니다. 일반과세 탭은 거래 한 건의 공급가액·부가세·합계 계산에 쓰는 도구입니다.",
          "의제매입세액공제, 전자세금계산서 발급세액공제, 재고납부세액, 가산세는 반영하지 않습니다.",
          "간이과세는 업종 하나만 계산합니다. 둘 이상의 업종을 겸영하면 업종별로 나눠 계산한 금액의 합계가 납부세액입니다(부가가치세법 제63조 제2항).",
          "영세율·면세 거래와 과세·면세 겸영 사업자의 안분 계산은 다루지 않습니다.",
          "업종은 시행령의 부가가치율 표 구분 기준으로 고릅니다. 실제 업종 판정과 간이과세 배제 업종 해당 여부는 한국표준산업분류와 재정경제부령에 따르므로 사업자등록증의 업태·종목을 확인해야 합니다.",
          "카드 발행세액공제는 입력한 카드·현금영수증 매출 전체에 적용합니다. 공제 대상 사업자 요건(부가가치세법 제46조 제1항 제1호)은 따로 확인해야 합니다.",
        ],
      },
      en: {
        card: "Add Korea's 10% VAT or work back to the supply value, and estimate a simplified taxpayer's VAT and payment exemption.",
        description:
          "Add Korea's 10% VAT to a supply value or reverse a VAT-inclusive total, with 1 won gaps explained. Simplified taxpayers see the VAT due and if it is exempt.",
        howItWorks: [
          "Choose the taxpayer type: general or simplified",
          "Choose the direction: supply value → total or total → supply value (simplified: choose the business type)",
          "Enter the amount: a supply value or total, or a year's sales and purchases for simplified",
          "Read the result: supply value, VAT and total, or the VAT due and exemption for simplified",
        ],
        aeo: {
          what: "A Korea VAT Calculator converts a supply value to a VAT-inclusive total and back at Korea's 10% rate, and works out a simplified taxpayer's VAT and whether payment is exempt. When working back from a total it shows the receipt and tax invoice methods side by side, and for simplified taxpayers it applies the value-added ratio, the purchase credit and the card credit.",
          who: "Sole proprietors and VAT-registered freelancers in Korea who write quotes and tax invoices, staff who check the supply value on card receipts, and simplified taxpayers who want to see their VAT before filing.",
          how: "For general taxpayers it multiplies the supply value by 10% to get VAT, and multiplies a total by 100/110 to get the supply value. For simplified taxpayers it multiplies sales by the value-added ratio and 10%, subtracts the 0.5% purchase credit and the card credit, and flags payment as exempt when annual sales are under 48 million won.",
          why: "A 99,999 won total has a supply value of 90,908 won by the receipt method and 90,909 won by the tax invoice method. A simplified taxpayer pays about 1.5% to 4% of sales before credits, so a retail business with 60 million won in sales and 22 million won in purchases pays 790,000 won. You can check both numbers before you send a quote or file.",
        },
        guide: [
          {
            heading: "VAT included vs VAT excluded",
            body: [
              "In Korea the VAT tax base is the supply value, which does not include VAT (VAT Act, Art. 29). The rate is 10% (Art. 30), so a deal with a supply value of 1,000,000 won carries 100,000 won of VAT and a total of 1,100,000 won. A quote of '1,000,000 won, VAT excluded' means you actually collect 1,100,000 won.",
              "'1,000,000 won, VAT included' means the total is 1,000,000 won, so the supply value is 909,091 won and the VAT 90,909 won. The same headline figure differs by over 90,000 won depending on which you mean, so write 'VAT excluded' or 'VAT included' on quotes and contracts.",
              "For simplified taxpayers the term 'supply price including VAT' (gongkeup daega) comes up often. It is the amount with VAT included, and both the simplified tax base and the thresholds (104 million and 48 million won) are measured on it.",
            ],
          },
          {
            heading: "Why the supply value can differ by 1 won",
            body: [
              "When it is unclear whether an amount includes VAT, the supply value is that amount times 100/110 (VAT Act, Art. 29(7)). The law does not say how to treat fractions of a won, so two methods are used in practice.",
              "Receipts and card terminals usually fix the total, round total × 100 ÷ 110 to set the supply value and leave the rest as VAT. Tax invoices set the supply value first and add 10% of it with anything under 1 won dropped. For a total of 99,999 won the receipt method gives a supply value of 90,908 won and the invoice method 90,909 won.",
              "Some totals cannot be produced by the invoice method at all. Rounding down, a supply value of 19 won gives a total of 20 and 20 gives 22, so nothing produces 21. When that happens the calculator shows the nearest totals you can make.",
              "Dividing by 1.1 in a computer also introduces floating-point error: 110,000 ÷ 1.1 comes out as 99,999.99999. This calculator works only in whole won, so that error never appears.",
            ],
          },
          {
            heading: "How a simplified taxpayer's VAT is calculated",
            body: [
              "A simplified taxpayer's tax is sales including VAT × the business type's value-added ratio × 10% (VAT Act, Art. 63(2)). The ratios are 15% for retail and restaurants, 20% for manufacturing, 25% for lodging, 30% for construction, transport, information and communications and other services, and 40% for finance, professional services, real estate leasing and similar (Enforcement Decree, Art. 111(2)). Before credits, that comes to about 1.5% to 4% of sales.",
              "Purchases backed by tax invoices or card receipts reduce the tax by 0.5% of their VAT-inclusive amount (Art. 63(3)). Sales paid by credit card or cash receipt earn a 1.3% credit, capped at 10 million won a year, through December 31, 2026 (Art. 46). From 2027 it returns to 1% with a 5 million won cap.",
              "If the credits exceed the tax, the excess is not refunded (Art. 63(6)). General taxpayers, by contrast, can get a refund in a period with heavy purchases.",
            ],
          },
          {
            heading: "Payment exemption and switching taxpayer type",
            body: [
              "A simplified taxpayer whose sales for the year (January to December) are under 48 million won is exempt from paying (VAT Act, Art. 69(1)). Only payment is exempt: you still have to file. If you pay while exempt, the tax office refunds it (Art. 69(4)).",
              "If you opened, suspended or closed during the year, sales for the months you operated are scaled to 12 months, with a partial month counted as one (Art. 69(3)). Earning 25 million won in six months counts as 50 million a year, so you are not exempt.",
              "Simplified taxation applies to individuals whose previous-year sales were under 104 million won (Art. 61(1), Enforcement Decree Art. 109(1)). Even below that, a business that files to give up simplified taxation becomes a general taxpayer from the first day of the month after filing (Art. 70). Crossing it does not switch you right away: you become a general taxpayer from July 1 of the following year. The threshold is 48 million won for real estate leasing and taxable entertainment venues, and some businesses, such as wholesale and licensed professions, cannot use simplified taxation at any size (Enforcement Decree, Art. 109(2)).",
            ],
          },
        ],
        examples: [
          {
            title: "A 1,000,000 won quote, VAT excluded",
            input: "General · supply value → total · 1,000,000 won",
            result: "VAT 100,000 won · total 1,100,000 won",
            note: "Quoting 'VAT excluded' means you collect 1,100,000 won. The tax invoice shows the supply value and the VAT on separate lines.",
          },
          {
            title: "The supply value of a 99,999 won card receipt",
            input: "General · total → supply value · 99,999 won · round down",
            result: "Receipt method: supply 90,908 · VAT 9,091 / Invoice method: supply 90,909 · VAT 9,090",
            note: "The same total gives supply values 1 won apart. When books and tax invoices disagree by a won, this is usually why.",
          },
          {
            title: "Simplified taxpayer in retail, 60 million won sales",
            input: "Simplified · retail (15%) · sales 60,000,000 · invoiced purchases 22,000,000",
            result: "Tax 900,000 · purchase credit 110,000 · VAT to pay 790,000 won",
            note: "The same sales and purchases as a general taxpayer give output VAT minus input VAT of 3,454,540 won, about four times as much.",
          },
          {
            title: "A restaurant with 45 million won annual sales",
            input: "Simplified · restaurant (15%) · sales 45,000,000 · purchases 15,000,000",
            result: "Tax after credits 600,000 won · sales under 48 million won, so payment is exempt",
            note: "Payment is exempt, but the January return still has to be filed. In a year when sales pass 48 million won, the same calculation is what you pay.",
          },
        ],
        sources: VAT_SOURCES.map((x) => ({ label: x.label.en, url: x.url })),
        limitations: [
          "It does not compute a general taxpayer's quarterly return (all output VAT minus all input VAT for the period). The general tab is for the supply value, VAT and total of a single deal.",
          "The deemed input credit, e-invoice issuance credit, inventory tax adjustment and penalties are not included.",
          "Simplified taxation is calculated for one business type. With several business types, the tax is the sum calculated per type (VAT Act, Art. 63(2)).",
          "Zero-rated and exempt supplies, and apportionment for businesses with both taxable and exempt sales, are not covered.",
          "Business types follow the groups in the decree's value-added ratio table. The actual classification and whether a business is barred from simplified taxation follow the Korean Standard Industrial Classification and ministry rules, so check the type on your business registration.",
          "The card credit is applied to all card and cash receipt sales entered. Whether your business qualifies (VAT Act, Art. 46(1)(1)) must be checked separately.",
        ],
      },
    },
    faq: {
      ko: [
        {
          question: "부가세 포함 110만 원이면 공급가액은 얼마인가요?",
          answer:
            "공급가액 1,000,000원, 부가세 100,000원입니다. 부가세 포함 금액에 100/110을 곱하면 공급가액이 나옵니다. 금액에 따라 1원 미만이 생기면 영수증 방식과 세금계산서 방식의 공급가액이 1원 다를 수 있으며, 계산기의 '합계 → 공급가액'에서 두 결과를 함께 볼 수 있습니다.",
        },
        {
          question: "부가세 별도와 부가세 포함은 무엇이 다른가요?",
          answer:
            "부가세 별도는 적힌 금액이 공급가액이고 10%를 더 받는다는 뜻이고, 부가세 포함은 적힌 금액이 이미 부가세를 포함한 합계라는 뜻입니다. 100만 원을 기준으로 별도면 110만 원을 받고, 포함이면 공급가액 909,091원과 부가세 90,909원으로 나뉩니다.",
        },
        {
          question: "부가세 포함 금액을 1.1로 나누면 공급가액이 되나요?",
          answer:
            "대부분 맞지만 원 단위에서 1원이 어긋날 수 있습니다. 합계 99,999원을 1.1로 나누면 90,908.18원이라 반올림하면 영수증 방식 공급가액 90,908원이 되고, 세금계산서 방식으로는 공급가액 90,909원에 부가세 9,090원을 더해야 99,999원이 됩니다. 계산기의 '합계 → 공급가액'은 나눗셈 대신 원 단위 정수로 두 방식을 함께 계산합니다.",
        },
        {
          question: "같은 금액인데 왜 공급가액이 1원 다르게 나오나요?",
          answer:
            "법은 100/110을 곱하라고만 정하고 1원 미만 처리는 정하지 않아서입니다. 영수증은 합계를 고정하고 공급가액을 반올림하고, 세금계산서는 공급가액의 10%에서 1원 미만을 버려 부가세를 붙입니다. 합계 99,999원이면 공급가액이 90,908원과 90,909원으로 갈립니다.",
        },
        {
          question: "간이과세자 부가세는 얼마나 나오나요?",
          answer:
            "매출(공급대가) × 업종별 부가가치율 × 10%에서 매입공제 0.5%와 카드 발행세액공제를 뺀 금액입니다. 부가가치율이 15~40%라 매출 대비 1.5~4% 수준입니다. 예를 들어 소매업(15%)에서 연 매출 6,000만 원, 세금계산서 매입 2,200만 원이면 790,000원입니다.",
        },
        {
          question: "매출이 4,800만 원 미만이면 신고를 안 해도 되나요?",
          answer:
            "아니요. 간이과세자의 연 매출(공급대가)이 4,800만 원 미만이면 납부 의무만 면제되고 신고는 해야 합니다. 올해 개업했거나 휴업·폐업했다면 영업한 기간의 매출을 12개월로 환산해 판단합니다.",
        },
        {
          question: "입력한 금액이 어딘가에 저장되나요?",
          answer:
            "아니요. 금액은 지금 쓰는 기기 안에서만 계산하고, 이 사이트의 서버로 보내거나 저장하지 않습니다. 페이지를 새로 열면 입력값은 처음 예시 값으로 돌아갑니다. 사이트가 쓰는 방문 통계(Google Analytics)에도 입력한 금액은 담기지 않습니다.",
        },
      ],
      en: [
        {
          question: "What is the supply value of 1,100,000 won including VAT?",
          answer:
            "The supply value is 1,000,000 won and the VAT 100,000 won. Multiply a VAT-inclusive amount by 100/110 to get the supply value. When the result has a fraction of a won, the receipt and tax invoice methods can differ by 1 won; 'Total → supply value' in the calculator shows both.",
        },
        {
          question: "What is the difference between VAT excluded and VAT included?",
          answer:
            "VAT excluded means the stated amount is the supply value and 10% is added on top. VAT included means the stated amount already contains VAT. For 1,000,000 won, excluded means you collect 1,100,000 won, while included splits into a 909,091 won supply value and 90,909 won of VAT.",
        },
        {
          question: "Can I divide a VAT-inclusive amount by 1.1 to get the supply value?",
          answer:
            "Usually, but it can be off by 1 won. 99,999 won divided by 1.1 is 90,908.18, which rounds to the receipt method's supply value of 90,908 won, while the tax invoice method needs a supply value of 90,909 won plus 9,090 won of VAT to reach 99,999 won. 'Total → supply value' in the calculator works in whole won and shows both methods.",
        },
        {
          question: "Why does the same total give supply values 1 won apart?",
          answer:
            "The law only says to multiply by 100/110 and does not say how to treat fractions of a won. Receipts fix the total and round the supply value; tax invoices drop anything under 1 won from 10% of the supply value and add it. For a 99,999 won total the supply value comes out as 90,908 or 90,909 won.",
        },
        {
          question: "How much VAT does a simplified taxpayer pay?",
          answer:
            "Sales including VAT × the business type's value-added ratio × 10%, minus the 0.5% purchase credit and the card credit. With ratios of 15% to 40%, that is about 1.5% to 4% of sales. For example, a retail business (15%) with 60 million won in sales and 22 million won of invoiced purchases pays 790,000 won.",
        },
        {
          question: "If my sales are under 48 million won, do I still need to file?",
          answer:
            "Yes. When a simplified taxpayer's annual sales including VAT are under 48 million won, only payment is exempt; the return must still be filed. If you opened, suspended or closed during the year, sales for the months you operated are scaled to 12 months.",
        },
        {
          question: "Is the amount I enter saved anywhere?",
          answer:
            "No. The amount is calculated on the device you are using and is not sent to this site's server or saved. Reopen the page and the inputs go back to the starting example values. The visitor statistics the site uses (Google Analytics) do not include the amounts you enter either.",
        },
      ],
    },
    og: {
      ko: {
        title: "부가세 계산기",
        subtitle: "부가세 역산과 간이과세자 납부세액·납부 면제",
      },
      en: {
        title: "Korea VAT Calculator",
        subtitle: "Reverse VAT and a simplified taxpayer's VAT due",
      },
    },
  },
  {
    slug: "unemployment-benefit-calculator",
    layout: "card",
    category: "pay-tax",
    actions: ["calculate"],
    searchTerms: {
      ko: [
        "2026년 실업급여 계산기",
        "실업급여 얼마",
        "실업급여 기간",
        "실업급여 기간 계산",
        "실업급여 몇 개월",
        "실업급여 상한액",
        "실업급여 하한액",
        "실업급여 조건",
        "실업급여 신청 기한",
        "구직급여 신청 마감",
        "구직급여 계산",
        "권고사직 실업급여",
        "조기재취업수당 계산",
      ],
      en: [
        "how much unemployment benefit",
        "korea unemployment benefit 2026",
        "korea unemployment benefit days",
        "unemployment benefit application deadline",
        "jobseeker allowance deadline",
        "early reemployment allowance",
      ],
    },
    scope: { ko: "대한민국 고용보험법 · 2026년 기준", en: "South Korea · Employment Insurance Act · 2026" },
    ready: true,
    indexable: false,
    verifiedAt: UNEMPLOYMENT_VERIFIED_AT,
    name: { ko: "실업급여 계산기", en: "Korea Unemployment Benefit Calculator" },
    relatedTools: ["severance-pay-calculator", "annual-leave-calculator", "salary-calculator"],
    seo: {
      ko: {
        title: "실업급여 계산기 | 2026년 금액·기간과 신청 마감일까지",
        description:
          "퇴직 전 3개월 임금과 나이, 가입기간으로 2026년 실업급여 하루 금액과 총액을 계산합니다. 다 받기 위한 마지막 신청일도 알려 줍니다.",
        keywords: [
          "실업급여 계산기",
          "2026년 실업급여 계산기",
          "실업급여 기간 계산",
          "구직급여 계산",
          "실업급여 상한액",
          "실업급여 하한액",
          "실업급여 기간",
          "소정급여일수",
          "실업급여 조건",
          "실업급여 신청 기한",
          "조기재취업수당",
        ],
      },
      en: {
        title: "Korea Unemployment Benefit Calculator | Amount, Days, Deadline",
        description:
          "Estimate Korea's 2026 unemployment benefit: the daily amount, days and total, the last day to apply to get every day, and the early reemployment allowance.",
        keywords: [
          "korea unemployment benefit calculator",
          "korea job seeking benefit",
          "korea unemployment benefit amount",
          "korea unemployment benefit 2026",
          "employment insurance act korea",
          "korea unemployment benefit days",
          "early reemployment allowance korea",
        ],
      },
    },
    content: {
      ko: {
        card: "퇴직 전 임금·나이·가입기간으로 실업급여 하루 금액과 총액을 계산하고, 다 받기 위한 마지막 신청일을 알려줍니다.",
        description:
          "퇴직 전 3개월 임금과 나이, 가입기간으로 2026년 실업급여 하루 금액과 총액을 계산합니다. 다 받기 위한 마지막 신청일도 알려 줍니다.",
        howItWorks: [
          "이직 정보: 마지막 근무일과 1일 소정근로시간 입력",
          "이직 사유 선택: 권고사직·계약 만료, 정당한 사유가 있는 자진퇴사, 단순 자진퇴사",
          "가입기간과 임금: 총 피보험기간·50세 이상 여부와 퇴직 전 3개월 임금 입력",
          "수급액과 신청 기한: 하루 금액·받는 일수·총액과 마지막 신청일 확인",
        ],
        aeo: {
          what: "실업급여 계산기는 퇴직 전 임금·나이·가입기간으로 실업급여 하루 금액과 총액을 구하고, 다 받기 위한 마지막 신청일을 알려주는 도구입니다. 고용보험법에 따라 퇴직 전 평균임금의 60%에 2026년 상한 68,100원과 하한 66,048원(하루 8시간 기준)을 적용하고, [별표 1]로 120~270일의 소정급여일수를 정합니다.",
          who: "퇴사나 계약 만료를 앞둔 직장인, 권고사직 조건을 비교하는 사람, 이직 준비자, 퇴사자에게 실업급여를 안내하는 소규모 회사 담당자가 씁니다.",
          how: "퇴직 전 3개월 평균임금의 60%를 1일 금액으로 하되 2026년 이직자는 하루 68,100원을 넘지 않고, 최저임금 × 1일 소정근로시간 × 80%(8시간 기준 66,048원)보다 적지 않게 맞춥니다. 받을 수 있는 일수는 이직일 당시 나이(50세 기준)와 피보험기간으로 [별표 1]에서 120~270일 중 정합니다.",
          why: "2026년에는 하한과 상한의 차이가 2,052원뿐이라, 하루 8시간 근로자는 1일 평균임금이 110,080원~113,500원 사이일 때만 임금에 비례한 금액을 받고 나머지는 하한이나 상한을 받습니다. 이직일 다음 날부터 12개월이 지나면 남은 일수가 있어도 지급이 끝나므로, 퇴사 전 생활비를 계획하고 신청 시기를 놓치지 않으려고 씁니다.",
        },
        guide: [
          {
            heading: "실업급여 1일 금액은 어떻게 정해지나요",
            body: [
              "실업급여의 중심인 구직급여는 이직 전 평균임금을 기초일액으로 삼아 그 60%를 하루 금액으로 줍니다(고용보험법 제45조 · 제46조). 평균임금은 마지막 근무일 이전 3개월 동안 받은 임금 총액을 그 기간의 달력 일수로 나눈 금액이며, 퇴직금을 계산할 때와 같은 방식입니다. 통상임금이 평균임금보다 크면 통상임금을 씁니다.",
              "기초일액에는 상한이 있습니다. 2026년 1월 1일 이후 이직한 사람은 113,500원이 상한이라 하루 금액은 113,500 × 60% = 68,100원을 넘지 않습니다. 2025년까지 이직한 사람은 상한 110,000원, 하루 66,000원입니다.",
              "하한도 있습니다. 하루 금액이 이직일 당시 최저임금 × 1일 소정근로시간 × 80%보다 적으면 이 금액을 줍니다. 2026년 최저임금 10,320원, 하루 8시간 근로자라면 66,048원입니다. 소정근로시간이 4시간이면 하한도 33,024원으로 줄어듭니다. 1일 소정근로시간에 1시간 미만 끝수가 있으면 올림해서 7.5시간이면 8시간으로 계산하고, 4시간보다 짧아도 4시간으로 봅니다. 그래서 하한은 4시간 기준 33,024원보다 낮아지지 않습니다.",
              "그래서 2026년에는 하한 66,048원과 상한 68,100원 사이가 2,052원뿐입니다. 하루 8시간 근로자는 평균임금이 110,080원 미만(3개월 92일 기준 월 약 338만 원 미만)이면 하한을, 113,500원 이상(월 약 348만 원 이상)이면 상한을 받습니다. 계산기는 결과에 어느 구간인지 표시합니다.",
            ],
          },
          {
            heading: "실업급여는 며칠 받나요",
            body: [
              "받을 수 있는 날 수(소정급여일수)는 이직일 당시 나이와 피보험기간으로 정해집니다(제50조 [별표 1]). 50세 미만은 피보험기간 1년 미만 120일, 1~3년 150일, 3~5년 180일, 5~10년 210일, 10년 이상 240일입니다.",
              "50세 이상과 장애인은 같은 구간에서 120일, 180일, 210일, 240일, 270일입니다. 나이는 이직일 기준이라 퇴사 직후 50세가 되어도 이직일에 49세였다면 50세 미만 기준을 씁니다.",
              "피보험기간은 고용보험에 가입한 총기간입니다. 이전 직장의 가입기간도 합산할 수 있지만, 이전에 실업급여를 받았다면 그때까지의 기간은 다시 합산하지 않습니다. 정확한 기간은 고용24의 피보험자격 이력에서 확인할 수 있습니다.",
            ],
          },
          {
            heading: "받을 수 있는 조건: 180일은 6개월이 아닙니다",
            body: [
              "이직일 이전 18개월 동안 피보험단위기간이 180일 이상이어야 합니다(제40조). 피보험단위기간은 달력 일수가 아니라 보수를 받은 날을 셉니다. 주 5일 근무자는 무급휴무일(보통 토요일)이 빠지고 유급 주휴일은 들어가 주당 약 6일이 되므로, 180일을 채우려면 약 7개월이 필요합니다.",
              "이직 사유도 중요합니다. 권고사직, 경영상 해고, 계약 기간 만료, 폐업처럼 본인 뜻과 달리 일을 그만둔 경우가 대상입니다. 스스로 그만두었다면 임금 체불, 통근이 어려워진 이사, 질병처럼 시행규칙 [별표 2]가 정한 정당한 사유가 있을 때만 받을 수 있습니다.",
              "수급 자격은 고용센터가 이직 사유와 가입 이력을 확인해 결정합니다. 계산기는 자격을 판정하지 않고, 입력한 조건에서의 예상 금액과 확인할 점을 보여줍니다.",
            ],
          },
          {
            heading: "언제까지 신청해야 다 받을 수 있나요",
            body: [
              "구직급여는 이직일 다음 날부터 12개월 안에서만 지급됩니다(제48조). 이 기간이 지나면 소정급여일수가 남아 있어도 지급이 끝나므로, 신청이 늦으면 그만큼 받지 못합니다.",
              "신청하면 처음 7일은 대기기간이라 지급하지 않습니다(제49조). 그래서 다 받을 수 있는 마지막 신청일은 수급기간 만료일에서 소정급여일수와 대기기간 7일을 거꾸로 뺀 날입니다. 270일 대상자는 이직 다음 날부터 이 날까지 여유가 약 88일뿐입니다.",
              "실제 지급은 1~4주마다 실업 인정을 받은 날 단위로 이뤄져 하루 이틀 차이가 날 수 있습니다. 신청은 퇴사 후 되도록 빨리 고용24에서 구직 등록을 하고 수급자격 인정 신청을 하는 것이 안전합니다.",
            ],
          },
          {
            heading: "재취업하면 남은 실업급여는 어떻게 되나요",
            body: [
              "소정급여일수의 절반 이상을 남기고 재취업해 12개월 이상 계속 일하면, 남은 일수에 해당하는 구직급여의 절반을 조기재취업수당으로 받을 수 있습니다(제64조). 재취업은 실업 신고일부터 14일이 지난 뒤여야 합니다. 지급이 시작되는 대기기간 7일과는 별개 요건이라, 대기기간이 끝난 직후 재취업해도 14일 전이면 대상이 아닙니다. 계산기에 재취업 예정일을 넣으면 두 요건을 확인하고 남은 일수와 예상 수당을 보여줍니다.",
              "이직 전 사업주에게 다시 고용되거나 최근에 조기재취업수당을 받은 이력이 있으면 대상에서 빠지는 등 세부 요건이 있습니다. 실제 지급 여부는 고용센터에서 확인해야 합니다.",
            ],
          },
          {
            heading: "논의 중인 제도 개편",
            body: [
              "구직급여의 지급 방식과 상한액을 바꾸는 개편이 논의되고 있지만, 아직 법령이 개정되지 않았고 내용도 확정되지 않았습니다. 계산기는 현행 기준으로만 계산하고, 개정 법령이 시행되면 그 기준을 반영합니다.",
            ],
          },
        ],
        examples: [
          {
            title: "월 300만 원 · 35세 · 4년 2개월 근무 · 권고사직",
            input: "마지막 근무일 2026-10-31 · 3개월 임금 9,000,000원 · 1일 8시간 · 피보험기간 4년 2개월 · 50세 미만",
            result: "1일 66,048원(하한 적용) · 180일 · 총 11,888,640원 · 월 환산 1,849,344원 · 다 받기 위한 마지막 신청일 2027-04-28",
            note: "평균임금은 9,000,000 ÷ 92일 = 97,826원이고 60%는 58,695원이라 하한 66,048원이 적용됩니다.",
          },
          {
            title: "월 400만 원 · 52세 · 12년 근무 · 계약 만료",
            input: "마지막 근무일 2026-10-31 · 3개월 임금 12,000,000원 · 피보험기간 12년 · 50세 이상",
            result: "1일 68,100원(상한 적용) · 270일 · 총 18,387,000원 · 다 받기 위한 마지막 신청일 2027-01-28 (이직 다음 날부터 88일 여유)",
            note: "수급기간은 2026-11-01 ~ 2027-10-31 입니다. 270일과 대기기간 7일을 받으려면 늦어도 2027년 1월 28일에는 신청해야 합니다.",
          },
          {
            title: "1일 4시간 단시간 근로자",
            input: "마지막 근무일 2026-10-31 · 3개월 임금 3,600,000원 · 1일 4시간 · 피보험기간 2년 · 50세 미만",
            result: "1일 33,024원(하한 적용) · 150일 · 총 4,953,600원",
            note: "하한은 10,320원 × 4시간 × 80% = 33,024원으로 소정근로시간에 비례해 낮아집니다.",
          },
          {
            title: "30일 받고 재취업한 경우의 조기재취업수당",
            input: "첫 번째 예시 · 신청일 2026-11-01 · 재취업 예정일 2026-12-08",
            result: "30일 지급 · 남은 150일 · 조기재취업수당 4,953,600원",
            note: "남은 150일 × 66,048원 × 1/2 입니다. 재취업 후 12개월 이상 계속 일해야 하는 등 세부 요건이 있습니다.",
          },
        ],
        sources: UNEMPLOYMENT_SOURCES.map((x) => ({ label: x.label.ko, url: x.url })),
        limitations: [
          "수급 여부는 고용센터가 이직 사유와 가입 이력을 확인해 결정합니다. 계산기는 자격을 판정하지 않습니다.",
          "피보험단위기간 180일은 근무 기간과 주 근무일수로 추정한 값입니다. 정확한 일수는 고용24 피보험자격 이력에서 확인해야 합니다.",
          "일용근로자, 이직 전 3개월 안에 자격을 두 번 이상 취득한 경우의 예외 산식, 예술인·노무제공자·자영업자 고용보험은 반영하지 않습니다.",
          "개별·특별·훈련연장급여와 조기재취업수당 외의 취업촉진수당은 계산하지 않습니다.",
          "2024년 1월 1일 이후 이직자만 계산합니다. 논의 중인 제도 개편은 시행 전이라 반영하지 않습니다.",
          "실제 지급은 실업 인정일 단위로 이뤄져 날짜와 월별 금액이 계산과 조금 다를 수 있습니다.",
        ],
      },
      en: {
        card: "Korea's unemployment benefit from your last pay, age and insured period: the daily amount, the total and the last day to apply to get every day.",
        description:
          "Estimate Korea's 2026 unemployment benefit: the daily amount, days and total, the last day to apply to get every day, and the early reemployment allowance.",
        howItWorks: [
          "Leaving details: enter your last working day and daily contracted hours",
          "Choose the reason for leaving: recommended resignation or contract end, resignation with a justified reason, or voluntary resignation",
          "Insured period and pay: enter your total insured period, whether you are 50 or over, and pay for the last three months",
          "Benefit and deadline: read the daily amount, days, total and the last day to apply",
        ],
        aeo: {
          what: "A Korea Unemployment Benefit Calculator works out the daily benefit and total from your last pay, age and insured period, and shows the last day to apply to get every day. Under the Employment Insurance Act it takes 60% of the average wage, applies the 2026 cap of KRW 68,100 and floor of KRW 66,048 (8 hours a day), and sets 120 to 270 benefit days from Annex 1.",
          who: "Employees in Korea who are resigning or reaching the end of a contract, people comparing a recommended resignation offer, job seekers, and staff at small companies who explain the benefit to departing employees.",
          how: "The daily amount is 60% of the average daily wage over the last three months, capped at KRW 68,100 for people who left on or after 1 January 2026 and never below minimum wage × daily contracted hours × 80% (KRW 66,048 for 8 hours). The number of days, 120 to 270, comes from Annex 1 by age on the leaving date (50 or over) and insured period.",
          why: "In 2026 the floor and cap are only KRW 2,052 apart, so an 8-hour worker gets a pay-based amount only with an average daily wage between KRW 110,080 and 113,500; everyone else gets the floor or the cap. Payment stops 12 months after the day after leaving even if days remain, so people use it to plan living costs before leaving and to avoid applying too late.",
        },
        guide: [
          {
            heading: "How the daily amount is set",
            body: [
              "The job-seeking benefit, the core of Korea's unemployment benefit, pays 60% of a base daily wage, which is the average wage before leaving (Employment Insurance Act, Arts. 45 and 46). The average wage is total pay over the three months before the last working day divided by the calendar days in that period, the same method used for severance pay. If the ordinary wage is higher, it is used instead.",
              "The base daily wage is capped. For people who left on or after 1 January 2026 the cap is KRW 113,500, so the daily amount never exceeds 113,500 × 60% = KRW 68,100. For people who left in 2025 or earlier the cap was KRW 110,000, or KRW 66,000 a day.",
              "There is also a floor. If the daily amount is below the minimum wage on the leaving date × daily contracted hours × 80%, the floor is paid. With the 2026 minimum wage of KRW 10,320 and an 8-hour day that is KRW 66,048. With a 4-hour day the floor drops to KRW 33,024. Part hours in the daily contracted hours round up, so 7.5 hours counts as 8, and anything under 4 hours counts as 4, so the floor never drops below the 4-hour KRW 33,024.",
              "That leaves only KRW 2,052 between the 2026 floor and cap. For an 8-hour worker, an average daily wage under KRW 110,080 (about KRW 3.38 million a month over a 92-day period) gets the floor, and KRW 113,500 or more (about KRW 3.48 million a month) gets the cap. The result shows which band applies.",
            ],
          },
          {
            heading: "How many days you can receive",
            body: [
              "The number of benefit days depends on your age on the leaving date and your insured period (Art. 50, Annex 1). Under 50: 120 days for under 1 year, 150 for 1-3 years, 180 for 3-5 years, 210 for 5-10 years and 240 for 10 years or more.",
              "People aged 50 or over and people with disabilities get 120, 180, 210, 240 and 270 days for the same periods. Age is taken on the leaving date, so turning 50 just after leaving does not change the row.",
              "The insured period is your total time covered by employment insurance. Earlier jobs can be added, but time before a previous benefit claim is not counted again. Your exact record is on Work24.",
            ],
          },
          {
            heading: "Eligibility: 180 days is not six months",
            body: [
              "You need at least 180 insured unit days in the 18 months before leaving (Art. 40). Unit days count days that were paid, not calendar days. A five-day worker loses the unpaid day off (usually Saturday) but keeps the paid weekly holiday, about 6 days a week, so reaching 180 takes about seven months.",
              "The reason for leaving matters too. Recommended resignation, dismissal for business reasons, the end of a fixed-term contract and closure qualify. If you resigned, you qualify only with a justified reason listed in Annex 2 of the Enforcement Rule, such as unpaid wages, a move that makes commuting impractical or illness.",
              "The job center decides eligibility after checking the reason and your insurance record. The calculator does not decide it; it shows the estimate for the conditions you enter and what to check.",
            ],
          },
          {
            heading: "The last day to apply and still receive every day",
            body: [
              "The benefit is paid only within 12 months from the day after you leave (Art. 48). Once that period ends, payment stops even if benefit days remain, so applying late costs you days.",
              "The first 7 days after you apply are a waiting period with no payment (Art. 49). The last day to apply and still receive every day is therefore the end of the benefit period minus your benefit days and the 7-day wait. Someone with 270 days has only about 88 days of slack from the day after leaving.",
              "Payments are made on certification days every one to four weeks, so dates can differ by a day or two. Registering as a job seeker on Work24 and applying soon after leaving is the safe choice.",
            ],
          },
          {
            heading: "What happens if you find a job early",
            body: [
              "If you take a new job with at least half of your benefit days left and stay for 12 months or more, you can receive half of the remaining benefit as an early reemployment allowance (Art. 64). The new job must also start after 14 days have passed since you registered as unemployed. That is a separate rule from the 7-day waiting period, so a job that starts right after the waiting period but within 14 days does not qualify. Enter a reemployment date to check both rules and see the remaining days and the estimated allowance.",
              "Detailed conditions apply, such as being rehired by your previous employer or having received the allowance recently. The job center confirms whether it is paid.",
            ],
          },
          {
            heading: "Reforms under discussion",
            body: [
              "Changes to how the benefit is paid and how the cap is set are under discussion, but no law has been amended and the details are not final. The calculator uses the current rules only and will apply new rules once an amended law takes effect.",
            ],
          },
        ],
        examples: [
          {
            title: "KRW 3 million a month · age 35 · 4 years 2 months · recommended resignation",
            input: "Last working day 2026-10-31 · 3-month pay KRW 9,000,000 · 8 hours a day · insured 4 years 2 months · under 50",
            result: "KRW 66,048 a day (floor) · 180 days · total KRW 11,888,640 · about KRW 1,849,344 a month · last day to apply and receive every day 2027-04-28",
            note: "The average daily wage is 9,000,000 ÷ 92 days = KRW 97,826 and 60% of it is KRW 58,695, so the floor of KRW 66,048 applies.",
          },
          {
            title: "KRW 4 million a month · age 52 · 12 years · contract ended",
            input: "Last working day 2026-10-31 · 3-month pay KRW 12,000,000 · insured 12 years · 50 or over",
            result: "KRW 68,100 a day (cap) · 270 days · total KRW 18,387,000 · last day to apply and receive every day 2027-01-28 (88 days of slack after the day you leave)",
            note: "The benefit period runs from 2026-11-01 to 2027-10-31. To fit 270 days plus the 7-day wait, apply by 28 January 2027 at the latest.",
          },
          {
            title: "Part-timer working 4 hours a day",
            input: "Last working day 2026-10-31 · 3-month pay KRW 3,600,000 · 4 hours a day · insured 2 years · under 50",
            result: "KRW 33,024 a day (floor) · 150 days · total KRW 4,953,600",
            note: "The floor is 10,320 × 4 hours × 80% = KRW 33,024, scaled to contracted hours.",
          },
          {
            title: "Early reemployment allowance after 30 days",
            input: "First example · applied 2026-11-01 · new job from 2026-12-08",
            result: "30 days paid · 150 days left · allowance KRW 4,953,600",
            note: "150 remaining days × KRW 66,048 × 1/2. Conditions apply, such as staying in the new job for 12 months or more.",
          },
        ],
        sources: UNEMPLOYMENT_SOURCES.map((x) => ({ label: x.label.en, url: x.url })),
        limitations: [
          "The job center decides eligibility after checking your reason for leaving and insurance record. The calculator does not decide it.",
          "The 180 insured unit days are estimated from months worked and days per week. Check the exact count in your Work24 record.",
          "Daily workers, the special formula for people who gained coverage twice or more in the three months before leaving, and insurance for artists, platform and special-type workers and the self-employed are not covered.",
          "Extended benefits and employment promotion allowances other than the early reemployment allowance are not calculated.",
          "Only people who left on or after 1 January 2024 are covered. Reforms under discussion are not applied before they take effect.",
          "Payments are made on certification days, so actual dates and monthly amounts can differ slightly.",
        ],
      },
    },
    faq: {
      ko: [
        {
          question: "2026년 실업급여는 하루 최대 얼마, 최소 얼마인가요?",
          answer:
            "2026년 1월 1일 이후 이직자는 하루 최대 68,100원(기초일액 상한 113,500원 × 60%), 최소 66,048원(최저임금 10,320원 × 8시간 × 80%)입니다. 1일 소정근로시간이 8시간보다 짧으면 하한도 비례해서 낮아지지만, 4시간보다 짧아도 4시간으로 봅니다.",
        },
        {
          question: "실업급여는 몇 개월 동안 받나요?",
          answer:
            "120일에서 270일, 약 4개월에서 9개월입니다. 이직일 당시 나이와 고용보험 가입기간으로 정해지며, 50세 미만은 가입기간 1년 미만 120일부터 10년 이상 240일까지, 50세 이상과 장애인은 120일부터 270일까지입니다. 다만 이직일 다음 날부터 12개월이 지나면 남은 일수가 있어도 지급이 끝납니다.",
        },
        {
          question: "자진퇴사해도 실업급여를 받을 수 있나요?",
          answer:
            "원칙적으로 받을 수 없습니다. 다만 임금 체불, 통근이 어려워진 이사, 질병, 직장 내 괴롭힘처럼 고용보험법 시행규칙 [별표 2]가 정한 정당한 사유가 있으면 받을 수 있고, 고용센터가 사유를 확인해 결정합니다.",
        },
        {
          question: "6개월 일하면 실업급여를 받을 수 있나요?",
          answer:
            "보통은 부족합니다. 이직 전 18개월 동안 피보험단위기간 180일이 필요한데, 이 기간은 보수를 받은 날만 세므로 주 5일 근무자는 주당 약 6일씩 쌓여 약 7개월이 필요합니다.",
        },
        {
          question: "실업급여는 언제까지 신청해야 하나요?",
          answer:
            "이직일 다음 날부터 12개월이 지나면 남은 일수가 있어도 지급이 끝납니다. 신청 후 7일은 대기기간이므로, 만료일에서 소정급여일수와 7일을 뺀 날까지 신청해야 다 받을 수 있습니다. 계산기가 이 날짜를 알려줍니다.",
        },
        {
          question: "실업급여를 받다가 재취업하면 어떻게 되나요?",
          answer:
            "재취업하면 구직급여는 끝나지만, 실업 신고일부터 14일이 지난 뒤 소정급여일수의 절반 이상을 남기고 재취업해 12개월 이상 계속 일하면 남은 금액의 절반을 조기재취업수당으로 받을 수 있습니다. 14일 요건은 대기기간 7일과 별개입니다.",
        },
        {
          question: "입력한 임금과 생년월일이 어딘가에 저장되나요?",
          answer:
            "아니요. 임금과 날짜는 지금 쓰는 기기 안에서만 계산하고, 이 사이트의 서버로 보내거나 저장하지 않습니다. 페이지를 새로 열면 모든 칸이 처음 상태로 돌아갑니다. 사이트가 쓰는 방문 통계(Google Analytics)에도 입력한 임금과 날짜는 담기지 않습니다.",
        },
      ],
      en: [
        {
          question: "What are the maximum and minimum daily unemployment benefits in Korea in 2026?",
          answer:
            "For people who left on or after 1 January 2026, the maximum is KRW 68,100 a day (base cap KRW 113,500 × 60%) and the minimum is KRW 66,048 (minimum wage KRW 10,320 × 8 hours × 80%). The floor is lower for daily contracted hours under 8, but never below the 4-hour level.",
        },
        {
          question: "How long is the unemployment benefit paid in Korea?",
          answer:
            "From 120 to 270 days, roughly four to nine months. It depends on your age on the leaving date and your insured period: under 50, from 120 days for under 1 year to 240 days for 10 years or more; aged 50 or over or with a disability, from 120 to 270 days. Payment still stops 12 months after the day after leaving, even if days remain.",
        },
        {
          question: "Can I get the benefit if I resign voluntarily?",
          answer:
            "Generally no. You can if you have a justified reason listed in Annex 2 of the Enforcement Rule of the Employment Insurance Act, such as unpaid wages, a move that makes commuting impractical, illness or workplace harassment. The job center checks the reason and decides.",
        },
        {
          question: "Is six months of work enough?",
          answer:
            "Usually not. You need 180 insured unit days in the 18 months before leaving, and only paid days count, so a five-day worker builds about 6 days a week and needs about seven months.",
        },
        {
          question: "When do I have to apply?",
          answer:
            "Payment stops 12 months after the day after you leave, even if days remain. The first 7 days after applying are a waiting period, so apply by the end of the benefit period minus your benefit days and 7 days to receive everything. The calculator shows that date.",
        },
        {
          question: "What happens if I find a job while receiving the benefit?",
          answer:
            "The benefit stops, but if the new job starts more than 14 days after you registered as unemployed, with at least half of your benefit days left, and you stay for 12 months or more, you can receive half of the remaining amount as an early reemployment allowance. The 14-day rule is separate from the 7-day waiting period.",
        },
        {
          question: "Are the pay and date of birth I enter saved anywhere?",
          answer:
            "No. Your pay and dates are calculated on the device you are using and are not sent to this site's server or saved. Reopen the page and every field goes back to its starting value. The visitor statistics the site uses (Google Analytics) do not include the pay or dates you enter either.",
        },
      ],
    },
    og: {
      ko: {
        title: "실업급여 계산기",
        subtitle: "2026년 하루 금액·받는 기간과 마지막 신청일",
      },
      en: {
        title: "Korea Unemployment Benefit Calculator",
        subtitle: "Daily amount, benefit days and the last day to apply",
      },
    },
  },

  // ── 광고·성과 (ads-growth) ────────────────────
  {
    slug: "ad-metrics-calculator",
    layout: "card",
    category: "ads-growth",
    actions: ["calculate"],
    searchTerms: {
      ko: [
        "ROAS 계산기",
        "ROAS 계산",
        "ROAS 계산 방법",
        "광고 수익률",
        "손익분기 ROAS",
        "허용 광고비",
        "광고 전환당 비용",
        "CPA 계산",
        "CPC 계산",
        "CPM 계산기",
        "클릭률 계산",
      ],
      en: [
        "roas calculator",
        "calculate ROAS",
        "break even roas",
        "cost per acquisition",
        "cpa calculator",
        "cpm calculator",
        "click through rate",
      ],
    },
    ready: true,
    indexable: true,
    name: { ko: "ROAS·광고 지표 계산기", en: "ROAS and Ad Metrics Calculator" },
    relatedTools: ["ad-budget-pacing-calculator", "funnel-conversion-calculator", "vat-calculator"],
    seo: {
      ko: {
        title: "ROAS 계산기 | 손익분기점·광고비 역산, CPA·CPM까지",
        description:
          "광고비와 매출로 ROAS를 구하고, 목표치에 맞는 최대 집행액을 거꾸로 계산합니다. 손익분기점과 CPA·CPC·CPM·CTR도 탭에서 구합니다.",
        keywords: ["ROAS 계산기", "ROAS 계산 방법", "손익분기 ROAS", "광고 수익률 계산기", "광고 지표 계산기", "CPA 계산기", "CPC 계산기", "CPM 계산기", "CTR 계산기", "허용 광고비 계산", "return on ad spend calculator"],
      },
      en: {
        title: "ROAS Calculator | Break-Even ROAS, Target Budget, CPA and CPM",
        description:
          "Calculate ROAS from ad spend and revenue, break-even ROAS from your margin, and the revenue or budget a target ROAS needs. CPA, CPC, CPM and CTR tabs too.",
        keywords: ["ROAS calculator", "break even ROAS calculator", "how to calculate roas", "roas formula", "return on ad spend calculator", "ad metrics calculator", "CPA calculator", "CPC calculator", "CPM calculator", "CTR calculator", "advertising ROI calculator"],
      },
    },
    content: {
      ko: {
        card: "광고비와 매출로 ROAS를 구하고, 목표 ROAS에서 쓸 수 있는 광고비를 거꾸로 계산합니다. CPA·CPC·CPM·CTR도 탭으로 계산합니다.",
        description:
          "광고비와 매출로 ROAS를 구하고, 목표치에 맞는 최대 집행액을 거꾸로 계산합니다. 손익분기점과 CPA·CPC·CPM·CTR도 탭에서 구합니다.",
        howItWorks: [
          "지표 탭: ROAS·CPA·CPC·CPM·CTR 중 확인할 지표 고르기",
          "계산 모드: 지표를 구할지, 목표에서 매출·예산·전환 수를 거꾸로 구할지 고르기",
          "값 입력: 같은 기간에 집계한 광고비·매출·전환·클릭·노출 수 넣기",
          "결과와 공식: 결과와 계산 공식을 확인하고 복사하기",
        ],
        aeo: {
          what: "ROAS·광고 지표 계산기는 광고비와 광고 매출로 ROAS를 구하고, 목표 ROAS에서 필요한 매출이나 쓸 수 있는 광고비를 거꾸로 계산하는 도구입니다. 같은 화면의 탭에서 CPA(전환당 비용)·CPC(클릭당 비용)·CPM(1,000회 노출당 비용)·CTR(클릭률)도 계산하며, 매출총이익률을 넣으면 손익분기 ROAS를 함께 보여 줍니다.",
          who: "광고 성과를 추적하는 마케터, 디지털 광고를 운영하는 소상공인, 캠페인 예산을 계획하는 PM을 위한 도구입니다.",
          how: "상단 탭에서 지표를 고르고 계산 모드(정계산 또는 역산)를 선택해 값을 입력하면 브라우저 안에서 즉시 결과를 보여줍니다. 지표마다 입력 필드와 공식이 다릅니다.",
          why: "노출→클릭→전환→매출로 이어지는 광고 퍼널의 각 단계를 서로 다른 도구를 오가지 않고 한 페이지에서 확인하고, 목표값에서 예산·전환 수를 역산해 캠페인을 계획할 수 있습니다.",
        },
        guide: [
          {
            heading: "광고 지표 다섯 개를 왜 한 곳에 모았나",
            body: [
              "광고 캠페인은 노출(impression) → 클릭(click) → 전환(conversion) → 매출(revenue)로 이어지는 퍼널을 거칩니다. CPM은 노출 1,000회당 비용, CTR은 노출 대비 클릭 비율, CPC는 클릭 1회당 비용, CPA는 전환 1건당 비용, ROAS는 광고비 대비 매출 비율입니다. 다섯 지표 모두 '비용 ÷ 무언가' 또는 '무언가 ÷ 무언가'라는 같은 형태의 나눗셈이지만, 퍼널의 어느 단계를 보느냐가 다릅니다.",
              "캠페인이 기대만큼 성과가 안 나올 때, 어느 단계가 문제인지 진단하려면 다섯 지표를 나란히 봐야 합니다. CPM은 정상인데 CTR이 낮으면 소재 문제, CTR은 높은데 CPA가 높으면 랜딩페이지나 타겟팅 문제일 가능성이 큽니다.",
            ],
          },
          {
            heading: "ROAS: 광고비 대비 매출",
            body: [
              "ROAS(Return on Ad Spend)는 매출 ÷ 광고비 × 100으로 계산합니다. ROAS 400%는 광고비 1원당 매출 4원이 났다는 뜻입니다. ROAS가 높다고 무조건 이익은 아닙니다: 매출총이익률이 25%라면 손익분기 ROAS는 400%(=100÷마진율)이고, 그보다 높아야 비로소 이익이 남습니다.",
              "정계산 모드는 광고비·매출로 ROAS를 구하고, 역산 모드는 목표 ROAS에서 필요 매출 또는 허용 광고비를 거꾸로 계산합니다.",
            ],
          },
          {
            heading: "CPA: 전환 1건당 비용",
            body: [
              "CPA(Cost Per Acquisition)는 광고비 ÷ 전환 수로 계산합니다. 정계산 모드는 광고비·전환 수로 CPA를 구하고, 역산 모드는 예산과 목표 CPA로 예상 전환 수를, 목표 전환 수와 목표 CPA로 필요 예산을 계산합니다.",
              "CPA는 '전환'을 무엇으로 정의하느냐에 따라 값이 크게 달라집니다. 구매·회원가입·장바구니 담기 중 어느 것을 전환으로 잡았는지 캠페인 간 비교 전에 반드시 확인하세요.",
            ],
          },
          {
            heading: "CPC: 클릭 1회당 비용",
            body: [
              "CPC(Cost Per Click)는 광고비 ÷ 클릭 수로 계산합니다. 검색·디스플레이 광고의 입찰 기준으로 가장 흔히 쓰이는 지표입니다. 역산 모드는 예산과 목표 CPC로 예상 클릭 수를, 목표 클릭 수와 목표 CPC로 필요 예산을 계산합니다.",
              "CPC만 낮다고 좋은 캠페인은 아닙니다. 클릭이 저렴해도 전환으로 이어지지 않으면 CPA가 오히려 높아질 수 있으므로 CPC와 CPA를 함께 보는 편이 안전합니다.",
            ],
          },
          {
            heading: "CPM: 노출 1,000회당 비용",
            body: [
              "CPM(Cost Per Mille)은 광고비 ÷ 노출 수 × 1,000으로 계산합니다. 클릭이 아니라 노출 자체를 사는 브랜드 인지도 캠페인에서 주로 쓰이는 단가 기준입니다. 역산 모드는 예산과 목표 CPM으로 예상 노출 수를, 목표 노출 수와 목표 CPM으로 필요 예산을 계산합니다.",
              "CPM이 낮다고 항상 유리하지는 않습니다. 타겟이 넓을수록 CPM은 낮아지는 경향이 있지만, 캠페인 목적과 무관한 노출이 섞이면 다른 지표(CTR·CPA)가 오히려 나빠질 수 있습니다.",
            ],
          },
          {
            heading: "CTR: 노출 대비 클릭 비율",
            body: [
              "CTR(Click-Through Rate)은 클릭 수 ÷ 노출 수 × 100으로 계산합니다. 소재·카피가 타겟에게 얼마나 매력적으로 보이는지 가늠하는 지표입니다. 역산 모드는 노출 수와 목표 CTR로 필요 클릭 수를, 클릭 수와 목표 CTR로 필요 노출 수를 계산합니다.",
              "클릭 수가 노출 수보다 많으면 계산기가 경고를 표시합니다. 트래킹 중복 집계나 측정 기준 불일치로 흔히 발생하는 오류이니 데이터 소스를 다시 확인하세요.",
            ],
          },
        ],
        examples: [
          {
            title: "캠페인 ROAS 계산",
            input: "광고비 3,000,000 · 광고 매출 12,600,000 (ROAS 탭)",
            result: "ROAS 420%",
            note: "광고비 1원당 매출 4.2원이라는 뜻입니다. ROAS는 매출 기준이라 원가와 수수료를 빼기 전 숫자이며, 이 값만으로는 흑자인지 알 수 없습니다.",
          },
          {
            title: "목표 매출에서 허용 광고비 역산",
            input: "목표 매출 50,000,000 · 목표 ROAS 500% (ROAS 탭, 역산 모드)",
            result: "허용 광고비 10,000,000",
            note: "월 예산을 짤 때 쓰는 방향입니다. 목표 ROAS를 마진율에서 먼저 정하고, 거기서 쓸 수 있는 광고비를 도출하는 순서가 안전합니다.",
          },
          {
            title: "회원가입 캠페인의 CPA 확인",
            input: "광고비 2,000,000 · 전환(가입) 수 400건 (CPA 탭)",
            result: "CPA 5,000",
            note: "전환 1건을 얻는 데 5,000원이 들었다는 뜻입니다. 예산으로 예상 전환 수를 미리 가늠하려면 역산 모드에서 목표 CPA를 넣으면 됩니다.",
          },
          {
            title: "입찰가 조정을 위한 CPC 확인",
            input: "광고비 300,000 · 클릭 수 1,500회 (CPC 탭)",
            result: "CPC 200",
            note: "클릭 1회당 200원입니다. 목표 CPC와 예산을 넣으면 그 예산으로 얻을 수 있는 예상 클릭 수를 역산할 수 있습니다.",
          },
          {
            title: "브랜드 캠페인의 CPM 확인",
            input: "광고비 500,000 · 노출 수 2,000,000회 (CPM 탭)",
            result: "CPM 250",
            note: "노출 1,000회당 250원입니다. 노출 목표를 먼저 정했다면 역산 모드에서 목표 노출 수와 목표 CPM으로 필요 예산을 먼저 계산해 볼 수 있습니다.",
          },
          {
            title: "소재 성과 비교를 위한 CTR 확인",
            input: "클릭 수 2,500회 · 노출 수 100,000회 (CTR 탭)",
            result: "CTR 2.5%",
            note: "노출 100회당 2.5회 클릭이 났다는 뜻입니다. 여러 소재의 CTR을 나란히 비교하면 어떤 카피·이미지가 더 반응이 좋은지 판단할 수 있습니다.",
          },
          {
            title: "손익분기 ROAS로 흑자 여부 판단",
            input: "매출총이익률 25% (ROAS 탭)",
            result: "손익분기 ROAS 400%",
            note: "손익분기 ROAS = 100 ÷ 이익률입니다. 이익률이 25%면 ROAS 400%가 본전이므로, 첫 번째 예시의 420%는 겨우 흑자 구간입니다. 배송비·결제 수수료까지 뺀 기여이익률을 넣으면 더 엄격한 기준이 나옵니다.",
          },
        ],
        limitations: [
          "ROAS·CPA는 매출·전환 기준 지표입니다. 원가·배송비·결제 수수료·반품을 반영하지 않으므로, 수익성 판단에는 기여이익률과 손익분기 ROAS를 함께 봐야 합니다.",
          "광고 매출·전환은 플랫폼이 자기 기여로 집계한 값입니다. 기여 기간(attribution window) 설정에 따라 같은 캠페인의 ROAS·CPA가 크게 달라지며, 여러 채널을 단순 합산하면 같은 주문·전환이 중복 계상됩니다.",
          "신규 고객 획득 캠페인은 첫 구매만으로 ROAS·CPA를 평가하면 낮게(나쁘게) 나옵니다. 재구매가 있는 사업이라면 고객 생애 가치(LTV) 기준으로 함께 판단해야 합니다.",
          "다섯 지표는 퍼널의 서로 다른 단계를 보므로, 하나만 보고 캠페인 전체를 판단할 수 없습니다. CPM·CTR·CPC가 모두 좋아도 CPA·ROAS가 나쁘면 랜딩페이지나 타겟팅 문제일 수 있습니다.",
          "브랜드 검색처럼 광고가 없어도 발생했을 매출·전환은 걷어내지 않습니다. 증분 효과를 보려면 캠페인을 끄고 비교하는 실험이 필요합니다.",
        ],
      },
      en: {
        card: "Get ROAS from ad spend and revenue, or work back from a target ROAS to the budget you can spend. CPA, CPC, CPM and CTR have their own tabs.",
        description:
          "Calculate ROAS from ad spend and revenue, break-even ROAS from your margin, and the revenue or budget a target ROAS needs. CPA, CPC, CPM and CTR tabs too.",
        howItWorks: [
          "Metric tabs: pick ROAS, CPA, CPC, CPM or CTR",
          "Calculation mode: get the metric, or work back from a target to revenue, budget or conversions",
          "Enter values: spend, revenue, conversions, clicks or impressions from the same period",
          "Result and formula: read the result with its formula and copy it",
        ],
        aeo: {
          what: "ROAS and Ad Metrics Calculator is a tool that calculates ROAS from ad spend and revenue, or works back from a target ROAS to the revenue or budget it needs. Tabs on the same page calculate CPA (cost per acquisition), CPC (cost per click), CPM (cost per 1,000 impressions) and CTR (click-through rate), and a gross margin adds the break-even ROAS.",
          who: "It is for marketers tracking ad performance, small business owners running digital ads, and PMs planning campaign budgets.",
          how: "Pick a metric from the tabs, choose a calculation mode (direct or reverse), and enter the values it needs; the result appears instantly in your browser. Each metric has its own inputs and formula.",
          why: "It lets you check every stage of the impression-to-click-to-conversion-to-revenue funnel on one page instead of hopping between tools, and reverse-calculate budget or expected conversions from a target to plan a campaign.",
        },
        guide: [
          {
            heading: "Why five ad metrics live on one page",
            body: [
              "An ad campaign runs through a funnel: impression, click, conversion, revenue. CPM is cost per 1,000 impressions, CTR is clicks relative to impressions, CPC is cost per click, CPA is cost per conversion, and ROAS is revenue relative to ad spend. All five reduce to the same shape of division, cost divided by something, or something divided by something, but each looks at a different stage of the funnel.",
              "When a campaign underperforms, diagnosing which stage is the problem means looking at all five side by side. Normal CPM with low CTR points to a creative problem; high CTR with high CPA more often points to the landing page or targeting.",
            ],
          },
          {
            heading: "ROAS: revenue relative to ad spend",
            body: [
              "ROAS (Return on Ad Spend) is Revenue / Ad Spend x 100. A ROAS of 400% means every 1 spent produced 4 in revenue. A high ROAS isn't automatically profitable: at a 25% gross margin, break-even ROAS is 400% (= 100 / margin), and you only profit above that.",
              "The direct mode turns ad spend and revenue into ROAS; the reverse mode derives the required revenue or allowable ad spend from a target ROAS.",
            ],
          },
          {
            heading: "CPA: cost per conversion",
            body: [
              "CPA (Cost Per Acquisition) is Ad Spend / Conversions. The direct mode turns ad spend and conversions into CPA; the reverse modes derive expected conversions from a budget and target CPA, or the required budget from a target conversion count and target CPA.",
              "CPA shifts a lot depending on what counts as a \"conversion\": purchase, sign-up, or add-to-cart. Confirm which definition each campaign is using before comparing CPA across them.",
            ],
          },
          {
            heading: "CPC: cost per click",
            body: [
              "CPC (Cost Per Click) is Ad Spend / Clicks, the most common bidding basis for search and display ads. The reverse modes derive expected clicks from a budget and target CPC, or the required budget from a target click count and target CPC.",
              "A low CPC alone doesn't make a good campaign. Cheap clicks that don't convert can still push CPA up, so it's safer to read CPC alongside CPA.",
            ],
          },
          {
            heading: "CPM: cost per 1,000 impressions",
            body: [
              "CPM (Cost Per Mille) is Ad Spend / Impressions x 1,000, the usual pricing basis for brand-awareness campaigns that buy impressions rather than clicks. The reverse modes derive expected impressions from a budget and target CPM, or the required budget from a target impression count and target CPM.",
              "A low CPM isn't always favorable. Broader targeting tends to lower CPM, but if the extra impressions are irrelevant to the campaign's goal, other metrics like CTR or CPA can get worse instead.",
            ],
          },
          {
            heading: "CTR: clicks relative to impressions",
            body: [
              "CTR (Click-Through Rate) is Clicks / Impressions x 100, a read on how compelling the creative and copy are to the target audience. The reverse modes derive the required clicks from an impression count and target CTR, or the required impressions from a click count and target CTR.",
              "If clicks exceed impressions, the calculator shows a warning. That usually means duplicate tracking or mismatched measurement sources, so double-check the data source.",
            ],
          },
        ],
        examples: [
          {
            title: "Calculating campaign ROAS",
            input: "Ad spend 3,000,000 · Attributed revenue 12,600,000 (ROAS tab)",
            result: "ROAS 420%",
            note: "That is 4.2 in revenue per 1 spent. ROAS is a revenue figure taken before cost of goods and fees, so on its own it does not tell you whether the campaign made money.",
          },
          {
            title: "Working backwards from a revenue target to an allowable budget",
            input: "Target revenue 50,000,000 · Target ROAS 500% (ROAS tab, reverse mode)",
            result: "Allowable ad spend 10,000,000",
            note: "This is the direction to use when planning a monthly budget: set the target ROAS from your margin first, then derive the spend it allows.",
          },
          {
            title: "Checking CPA for a sign-up campaign",
            input: "Ad spend 2,000,000 · Conversions (sign-ups) 400 (CPA tab)",
            result: "CPA 5,000",
            note: "Each conversion cost 5,000. To gauge expected conversions from a budget ahead of time, use the reverse mode with a target CPA.",
          },
          {
            title: "Checking CPC to adjust a bid",
            input: "Ad spend 300,000 · Clicks 1,500 (CPC tab)",
            result: "CPC 200",
            note: "Each click cost 200. Enter a target CPC and budget to reverse-calculate the expected clicks that budget would buy.",
          },
          {
            title: "Checking CPM for a brand campaign",
            input: "Ad spend 500,000 · Impressions 2,000,000 (CPM tab)",
            result: "CPM 250",
            note: "That's 250 per 1,000 impressions. If you set an impression target first, use the reverse mode with a target impression count and target CPM to work out the required budget.",
          },
          {
            title: "Comparing creative performance with CTR",
            input: "Clicks 2,500 · Impressions 100,000 (CTR tab)",
            result: "CTR 2.5%",
            note: "That's 2.5 clicks per 100 impressions. Comparing CTR across creatives side by side shows which copy or image resonates more.",
          },
          {
            title: "Using break-even ROAS to judge profitability",
            input: "Gross margin 25% (ROAS tab)",
            result: "Break-even ROAS 400%",
            note: "Break-even ROAS = 100 / margin. At a 25% margin you need to clear 400% just to break even, so the 420% in the first example is barely profitable. Entering a contribution margin, after shipping and payment fees, gives a stricter bar.",
          },
        ],
        limitations: [
          "ROAS and CPA are measured on revenue and conversions. They ignore cost of goods, shipping, payment fees and returns, so profitability decisions need contribution margin and break-even ROAS alongside them.",
          "Attributed revenue and conversions are whatever the ad platform claims credit for. The attribution window can move the same campaign's ROAS or CPA substantially, and simply adding totals across channels double-counts the same orders or conversions.",
          "Prospecting campaigns look weak (a low ROAS, a high CPA) when judged on the first purchase alone. If customers buy again, evaluate against lifetime value as well.",
          "The five metrics look at different stages of the funnel, so no single one judges a whole campaign. Good CPM, CTR and CPC alongside a bad CPA or ROAS usually points to the landing page or targeting instead.",
          "None of them strip out revenue or conversions that would have happened anyway, such as branded search. Measuring incrementality requires an experiment that turns the campaign off.",
        ],
      },
    },
    faq: {
      ko: [
        {
          question: "다섯 개 지표를 각각 다른 페이지에서 찾아야 하나요?",
          answer:
            "아니요. 상단 탭에서 ROAS·CPA·CPC·CPM·CTR 중 원하는 지표를 누르면 같은 페이지 안에서 바로 전환됩니다. URL은 ?mode= 쿼리로 현재 선택한 지표를 반영하지만, 검색 색인용 대표 URL(canonical)은 항상 /ad-metrics-calculator 하나입니다.",
        },
        {
          question: "ROAS와 ROI의 차이는 무엇인가요?",
          answer:
            "ROAS는 광고비 대비 매출만 비교하는 단순 지표입니다. ROI(Return on Investment)는 광고비 외에 제조원가·운영비 등 전체 비용을 고려한 순이익 기준 지표입니다. 광고 효율만 빠르게 비교할 때는 ROAS를, 전체 사업 수익성을 볼 때는 ROI를 사용합니다.",
        },
        {
          question: "CPA·CPC·CPM은 서로 어떻게 다른가요?",
          answer:
            "셋 다 '광고비 ÷ 무언가'지만 나누는 대상이 다릅니다. CPC는 클릭 수, CPM은 노출 수(1,000회 단위), CPA는 전환 수로 나눕니다. 광고 퍼널에서 노출·클릭·전환 중 어느 단계의 비용 효율을 보고 싶은지에 따라 골라 쓰면 됩니다.",
        },
        {
          question: "손익분기 ROAS는 어떻게 계산하나요?",
          answer:
            "손익분기 ROAS = 100 ÷ 매출총이익률(소수)로 계산합니다. 예를 들어 매출총이익률이 30%이면 손익분기 ROAS는 100 ÷ 0.3 = 333.33%입니다. 이 값 이상의 ROAS를 달성해야 광고비를 제외하고도 이익이 발생합니다.",
        },
        {
          question: "탭을 바꾸면 계산 모드와 값이 초기화되나요?",
          answer:
            "네. 지표마다 입력 칸과 기본값이 달라 탭을 바꾸면 계산 모드는 첫 번째(ROAS 계산·CPA 계산 등)로, 입력값은 그 지표의 기본값으로 돌아갑니다. 고른 통화는 그대로 유지됩니다.",
        },
        {
          question: "CTR 탭에서 클릭 수가 노출 수보다 많다는 경고가 뜨는 이유는 무엇인가요?",
          answer:
            "클릭 수가 노출 수를 넘는 것은 정상적인 상황이 아닙니다. 서로 다른 트래킹 도구의 중복 집계나 측정 기준(예: 고유 클릭 vs 전체 클릭) 불일치로 흔히 발생하니, 데이터 소스를 다시 확인하세요.",
        },
        {
          question: "입력한 광고비와 매출이 어딘가에 저장되나요?",
          answer:
            "아니요. 계산은 모두 이 기기 안에서 이루어지며, 입력한 숫자를 Kitfolio 서버로 보내거나 저장하지 않습니다. 사이트 방문 통계(Google Analytics)에도 입력한 숫자는 담기지 않습니다. 페이지를 닫거나 새로 고치면 기본값으로 돌아갑니다.",
        },
      ],
      en: [
        {
          question: "Do I need to visit a different page for each of the five metrics?",
          answer:
            "No. Click ROAS, CPA, CPC, CPM, or CTR in the tabs above and it switches instantly on the same page. The URL reflects the current metric via a ?mode= query, but the canonical URL used for search indexing is always the single /ad-metrics-calculator.",
        },
        {
          question: "What is the difference between ROAS and ROI?",
          answer:
            "ROAS only compares ad revenue to ad spend. ROI (Return on Investment) factors in all costs: cost of goods, operations, etc., and measures net profit. Use ROAS for a quick read on ad efficiency; use ROI for overall profitability.",
        },
        {
          question: "How are CPA, CPC, and CPM different from each other?",
          answer:
            "All three are \"ad spend divided by something,\" just a different something: CPC divides by clicks, CPM by impressions (in units of 1,000), and CPA by conversions. Pick whichever matches the funnel stage, impressions, clicks, or conversions, whose cost efficiency you want to see.",
        },
        {
          question: "How is break-even ROAS calculated?",
          answer:
            "Break-even ROAS = 100 / gross margin (as a decimal). For example, a 30% gross margin gives a break-even ROAS of 100 / 0.3 = 333.33%. You need to achieve at least this ROAS for ads to be profitable after accounting for cost of goods.",
        },
        {
          question: "Does switching tabs reset the calculation mode and values?",
          answer:
            "Yes. Each metric has its own fields and defaults, so switching tabs returns the calculation mode to the first one (Calculate ROAS, Calculate CPA and so on) and the inputs to that metric's defaults. The currency you picked is kept.",
        },
        {
          question: "Why does the CTR tab warn that clicks exceed impressions?",
          answer:
            "Clicks outnumbering impressions isn't a normal state. It usually comes from duplicate counting across tracking tools or a mismatch in measurement definitions (say, unique clicks vs. all clicks), so double-check the data source.",
        },
        {
          question: "Are the spend and revenue figures I enter saved anywhere?",
          answer:
            "No. Every calculation happens on this device, and the numbers you enter are not sent to Kitfolio or stored. The site uses visit statistics (Google Analytics), but the numbers you enter are not included. Closing or reloading the page brings back the defaults.",
        },
      ],
    },
    og: {
      ko: { title: "ROAS·광고 지표 계산기", subtitle: "손익분기 ROAS·허용 광고비 역산, CPA·CPC·CPM·CTR까지" },
      en: { title: "ROAS and Ad Metrics Calculator", subtitle: "Break-even ROAS, target budget, plus CPA, CPC, CPM and CTR" },
    },
  },
  {
    slug: "ad-budget-pacing-calculator",
    layout: "card",
    category: "ads-growth",
    actions: ["analyze", "calculate"],
    searchTerms: {
      ko: ["광고비 소진율 계산", "광고비 소진율", "광고 예산 소진 속도", "광고 일예산 계산", "남은 일 예산", "예산 집행률", "예산 과다 집행"],
      en: ["budget pacing calculator", "ad budget pacing", "budget pacing formula", "daily budget remaining", "overspending check"],
    },
    ready: true,
    indexable: true,
    verifiedAt: PACING_VERIFIED_AT,
    name: { ko: "광고 예산 페이싱 계산기", en: "Ad Budget Pacing Calculator" },
    relatedTools: ["ad-metrics-calculator", "funnel-conversion-calculator", "growth-rate-calculator"],
    seo: {
      ko: {
        title: "광고 예산 페이싱 계산기 | 소진율과 남은 기간 하루 금액",
        description:
          "캠페인 진행률과 광고비 소진율을 비교해 과다·부족 집행을 알려 줍니다. 남은 기간 하루 예산과 지금 속도의 예상 최종 지출도 계산합니다.",
        keywords: [
          "광고 예산 페이싱 계산기",
          "광고비 소진율 계산",
          "캠페인 예산 계산기",
          "광고 일예산 계산기",
          "광고 예산 진도",
          "광고비 집행률",
        ],
      },
      en: {
        title: "Ad Budget Pacing Calculator | Burn Rate and Daily Spend Left",
        description:
          "Compare time elapsed with budget spent to see if a campaign is overpacing or underpacing, and get the daily spend that lands the remaining budget on target.",
        keywords: [
          "ad budget pacing calculator",
          "campaign budget pacing",
          "ad spend pacing calculator",
          "daily ad budget calculator",
          "campaign budget burn rate",
        ],
      },
    },
    content: {
      ko: {
        card: "기간 진행률과 예산 소진율을 비교해 과다·부족 집행을 알려 주고, 남은 기간의 하루 예산을 계산합니다.",
        description:
          "캠페인 진행률과 광고비 소진율을 비교해 과다·부족 집행을 알려 줍니다. 남은 기간 하루 예산과 지금 속도의 예상 최종 지출도 계산합니다.",
        howItWorks: [
          "총 광고 예산: 캠페인 전체 기간에 쓸 예산 입력",
          "기간과 기준일: 시작일·종료일·확인하는 날 입력, 주말 집행이 없으면 평일만 선택",
          "사용한 광고비: 기준일까지 누적 지출 입력",
          "페이싱 상태: 과다·정상·부족과 남은 기간 필요 일평균 광고비 확인",
        ],
        aeo: {
          what: "광고 예산 페이싱 계산기는 캠페인 기간 진행률과 예산 소진율을 비교해 광고비가 계획보다 빨리 또는 늦게 나가는지 알려 주는 도구입니다. 남은 기간에 필요한 일평균 광고비와 지금 속도대로 갈 때의 예상 최종 지출액도 계산합니다.",
          who: "광고 예산을 관리하는 마케터, 디지털 마케팅을 운영하는 소상공인과 자영업자, 캠페인 ROI를 추적하는 PM을 위한 도구입니다.",
          how: "총예산·시작일·종료일·기준일·누적 지출액을 입력하면 브라우저에서 즉시 기간 진행률, 예산 소진율, 페이싱 차이, 남은 예산, 필요 일평균 광고비를 계산합니다.",
          why: "광고비가 계획보다 빠르게 소진되면 캠페인 후반에 예산이 부족해지고, 너무 느리면 집행 효율이 떨어집니다. 중간에 확인하면 남은 기간의 일예산을 숫자로 다시 정할 수 있습니다.",
        },
        guide: [
          {
            heading: "페이싱이 어긋났다는 걸 왜 중간에 알아야 하는가",
            body: [
              "한 달짜리 캠페인에서 15일째(진행률 50%)에 예산의 70%를 이미 썼다면, 이 상태를 캠페인이 끝난 뒤에야 정산 리포트로 확인하면 손쓸 방법이 없습니다. 페이싱 계산기는 '기간이 얼마나 지났는가'와 '예산을 얼마나 썼는가'라는 서로 다른 두 비율을 매일 비교해, 과다 집행이나 부족 집행을 캠페인이 진행되는 도중에 바로 알 수 있게 합니다.",
              "두 비율의 차이(페이싱 갭)가 크면 클수록 조정이 급합니다. 작은 차이는 자연스러운 요일별 변동일 수 있지만, 두 자릿수 퍼센트 차이는 입찰가나 타겟팅을 바로 점검해야 하는 신호입니다.",
            ],
          },
          {
            heading: "남은 기간의 일평균 광고비를 미리 계산하는 이유",
            body: [
              "과다 집행 상태를 발견했다면 다음 질문은 '남은 기간 동안 하루에 얼마씩 써야 예산을 맞출 수 있는가'입니다. 이 계산기는 남은 예산을 남은 집행일 수로 나눠 그 값을 바로 보여주므로, 캠페인 매니저가 입찰가를 낮추거나 타겟을 좁혀야 하는 정도를 감이 아니라 숫자로 판단할 수 있습니다.",
              "예상 일평균 광고비를 직접 입력하면(예: 프로모션 기간 지출이 늘어날 것을 미리 반영), 그 값을 기준으로 예상 최종 지출액도 함께 계산됩니다.",
            ],
          },
        ],
        examples: [
          {
            title: "캠페인 중반에 과다 집행 확인",
            input: "총예산 10,000,000 · 30일 캠페인 · 15일째 · 누적 지출 7,000,000",
            result: "기간 진행률 50%, 소진율 70%, 페이싱 갭 +20%p (과다 집행)",
            note: "이 시점에 개입하지 않으면 남은 15일 안에 예산이 소진돼 캠페인 후반부 노출이 끊길 수 있습니다. 입찰가를 낮추거나 일예산 상한을 걸어야 하는 신호입니다.",
          },
          {
            title: "남은 기간에 맞춰 하루 예산 재조정",
            input: "남은 예산 3,000,000 · 남은 집행일 15일",
            result: "필요 일평균 광고비 200,000",
            note: "지금까지의 실제 일평균(7,000,000÷15≈467,000)보다 훨씬 낮은 금액입니다. 이 페이스를 유지하도록 캠페인 관리자에서 일예산을 낮춰야 합니다.",
          },
          {
            title: "평일만 집행하는 B2B 캠페인 페이싱",
            input: "30일 캠페인을 평일 집행 기준으로 계산",
            result: "전체 집행일은 시작 요일에 따라 20~22일(평일만)",
            note: "주말에 노출이 없는 B2B 캠페인은 이 기준을 골라야 기간 진행률이 실제 집행과 맞습니다. 예를 들어 2026-11-01부터 30일이면 평일은 21일입니다.",
          },
        ],
        sources: PACING_SOURCES.map((x) => ({ label: x.label.ko, url: x.url })),
        limitations: [
          "평일만 집행 기준을 선택해도 공휴일은 자동으로 제외되지 않습니다. 공휴일에 집행을 멈추는 캠페인이라면 시작일·종료일을 수동으로 조정하거나 결과를 참고치로만 써야 합니다.",
          "예상 최종 지출액은 남은 기간에도 지금까지와 비슷한 페이스로 집행된다는 가정에 기반합니다. 실제로는 요일별·주차별 변동, 예산 소진으로 인한 자동 중단 등으로 달라질 수 있습니다.",
          "이 도구는 예산 소진 속도만 봅니다. ROAS·CPA 같은 성과 효율은 반영하지 않으므로, 예산을 다 썼다고 캠페인이 잘 되고 있다는 뜻은 아닙니다. 성과는 ROAS·광고 지표 계산기로 따로 확인하세요.",
          "광고 플랫폼이 자체적으로 두는 일예산 초과 허용치(Google Ads 고객센터 기준, 구글 광고는 하루에 평균 일일 예산의 최대 2배까지 쓰고 한 달에는 30.4배 이하로 맞춤 등)는 반영하지 않습니다. 실제 플랫폼 리포트의 소진액과 다를 수 있습니다.",
        ],
      },
      en: {
        card: "Compares time elapsed with budget spent to flag overpacing or underpacing, and works out the daily budget for the days left.",
        description:
          "Compare time elapsed with budget spent to see if a campaign is overpacing or underpacing, and get the daily spend that lands the remaining budget on target.",
        howItWorks: [
          "Total budget: enter the budget for the whole campaign",
          "Dates and reference date: enter the start, end and the day you are checking; choose weekdays only if ads skip weekends",
          "Spend to date: enter cumulative spend up to the reference date",
          "Pacing status: read over, on track or under, and the daily spend needed for the days left",
        ],
        aeo: {
          what: "Ad Budget Pacing Calculator is a tool that compares time elapsed with budget spent to show whether a campaign's ad spend is ahead of or behind plan. It also works out the daily spend needed for the remaining days and the projected final spend at the current pace.",
          who: "It is for marketers managing ad budgets, small business owners running digital campaigns, and PMs tracking campaign ROI.",
          how: "Enter your total budget, campaign start and end dates, the reference date, and spend to date. The calculator instantly computes time progress, budget burn rate, pacing gap, remaining budget, and required daily spend: all in your browser.",
          why: "If ad spend burns too fast, your campaign runs dry before it ends. Too slow, and you under-deliver. Daily pacing checks let you reallocate budget at the right moment.",
        },
        guide: [
          {
            heading: "Why you need to catch a pacing problem mid-flight",
            body: [
              "If a month-long campaign has burned 70% of its budget by day 15 (50% time progress), finding out from an end-of-campaign report is too late to do anything about it. A pacing calculator compares two different ratios, time elapsed and budget consumed, every day, so you catch overpacing or underpacing while the campaign is still running.",
              "The bigger the gap between the two ratios, the more urgent the fix. A small gap can just be normal day-of-week variance, but a double-digit percentage-point gap is a signal to check bids or targeting right away.",
            ],
          },
          {
            heading: "Why it works out the daily budget needed for what's left",
            body: [
              "Once you've spotted overpacing, the next question is: how much can you spend per day for the rest of the campaign and still land on budget? This calculator divides the remaining budget by the remaining days and shows that number directly, so a campaign manager knows exactly how much to lower bids or narrow targeting instead of guessing.",
              "Enter a custom expected daily spend (say, to account for a promotion period that will spend more), and the projected final spend is calculated against that instead.",
            ],
          },
        ],
        examples: [
          {
            title: "Catching overpacing mid-campaign",
            input: "Total budget 10,000,000 · 30-day campaign · day 15 · spend to date 7,000,000",
            result: "Time progress 50%, burn rate 70%, pacing gap +20pp (overpacing)",
            note: "Without intervention here, the budget runs out well before the remaining 15 days end, cutting off impressions late in the campaign. This is the signal to lower bids or cap the daily budget.",
          },
          {
            title: "Rebalancing the daily budget for what's left",
            input: "Remaining budget 3,000,000 · 15 days remaining",
            result: "Required daily spend 200,000",
            note: "That's well below the actual daily average so far (7,000,000 / 15 ≈ 467,000). The daily budget in the ad platform needs to come down to hold this new pace.",
          },
          {
            title: "Pacing a weekday-only B2B campaign",
            input: "A 30-day campaign calculated on weekday-only pacing",
            result: "Total running days are 20-22 depending on the starting weekday (weekdays only)",
            note: "For a B2B campaign with no weekend delivery, this basis keeps time progress in line with how the campaign actually runs. A 30-day campaign from 2026-11-01, for example, has 21 weekdays.",
          },
        ],
        sources: PACING_SOURCES.map((x) => ({ label: x.label.en, url: x.url })),
        limitations: [
          "Selecting weekday-only pacing does not automatically exclude public holidays. If a campaign pauses on holidays too, adjust the dates manually or treat the result as a rough guide.",
          "Projected final spend assumes the remaining period runs at a similar pace to what's happened so far. Day-of-week or week-to-week variance and automatic pauses from exhausted budgets can change the actual outcome.",
          "This tool only looks at spend velocity. It does not factor in performance metrics like ROAS or CPA, so spending on pace doesn't mean the campaign is performing well. Check performance separately with the ROAS and Ad Metrics Calculator.",
          "It does not account for an ad platform's own daily-budget overspend allowance (per Google Ads Help, Google Ads can spend up to twice the average daily budget on a given day while keeping the month at no more than 30.4 times it). Actual platform reports may differ from this result.",
        ],
      },
    },
    faq: {
      ko: [
        {
          question: "기간 진행률과 예산 소진율의 차이는 무엇인가요?",
          answer:
            "기간 진행률은 전체 집행일 중 얼마나 지났는지를 나타내는 시간 기준 비율이고, 예산 소진율은 총예산 중 얼마를 사용했는지를 나타내는 금액 기준 비율입니다. 소진율에서 진행률을 뺀 차이가 ±5%p 이내면 정상 집행, 5%p보다 크면 과다 집행, -5%p보다 작으면 집행 부족으로 표시합니다.",
        },
        {
          question: "시작일과 종료일은 집행일 수에 포함되나요?",
          answer:
            "네, 시작일과 종료일 모두 집행일 수에 포함됩니다. 기준일까지의 경과 집행일 수도 기준일 당일을 포함해 계산합니다.",
        },
        {
          question: "평일만 집행 기준으로 선택하면 어떻게 계산되나요?",
          answer:
            "평일만 옵션을 선택하면 월요일~금요일만 집행일로 계산합니다. 공휴일은 자동으로 제외되지 않고 집행일 수를 직접 넣는 칸도 없으므로, 공휴일에 집행을 멈추는 캠페인이라면 결과를 근사치로 보세요.",
        },
        {
          question: "예상 최종 지출액은 어떻게 계산되나요?",
          answer:
            "예상 최종 지출액은 현재 누적 지출액에 예상 일평균 광고비 × 남은 집행일 수를 더해 계산합니다. 예상 일평균 광고비를 별도로 입력하지 않으면 현재까지의 실제 일평균 광고비를 사용합니다.",
        },
        {
          question: "입력한 예산과 지출액이 어딘가에 저장되나요?",
          answer:
            "아니요. 계산은 모두 이 기기 안에서 이루어지며, 입력한 금액과 날짜를 Kitfolio 서버로 보내거나 저장하지 않습니다. 사이트 방문 통계(Google Analytics)에도 입력한 값은 담기지 않습니다. 페이지를 닫거나 새로 고치면 기본값으로 돌아갑니다.",
        },
      ],
      en: [
        {
          question: "What is the difference between time progress and budget burn rate?",
          answer:
            "Time progress is how far through the campaign period you are (elapsed days ÷ total days). Budget burn rate is how much of the total budget you have spent (spend to date ÷ total budget). Burn rate minus time progress is the pacing gap: within ±5pp shows as on track, above 5pp as overpacing, and below -5pp as underpacing.",
        },
        {
          question: "Are the start date and end date included in the day count?",
          answer:
            "Yes, both the start date and the end date are included in the total day count. The elapsed days up to the reference date also include the reference date itself.",
        },
        {
          question: "How does the weekday-only pacing option work?",
          answer:
            "When you select weekdays only, only Monday through Friday are counted as running days. Public holidays are not excluded automatically and there is no field for a custom day count, so treat the result as an approximation if the campaign pauses on holidays.",
        },
        {
          question: "How is the projected final spend calculated?",
          answer:
            "Projected final spend = spend to date + (expected daily spend × remaining days). If you do not enter a custom expected daily spend, the calculator uses your current actual daily average (spend to date ÷ elapsed days).",
        },
        {
          question: "Are the budget and spend figures I enter saved anywhere?",
          answer:
            "No. Every calculation happens on this device, and the amounts and dates you enter are not sent to Kitfolio or stored. The site uses visit statistics (Google Analytics), but the values you enter are not included. Closing or reloading the page brings back the defaults.",
        },
      ],
    },
    og: {
      ko: { title: "광고 예산 페이싱 계산기", subtitle: "광고비 소진율과 기간 진행률 비교 · 남은 하루 예산 계산" },
      en: { title: "Ad Budget Pacing Calculator", subtitle: "Compare time progress vs budget burn rate for your campaign" },
    },
  },
  {
    slug: "funnel-conversion-calculator",
    layout: "card",
    category: "ads-growth",
    actions: ["analyze"],
    searchTerms: {
      ko: ["광고 전환율 계산기", "전환율 계산", "CVR 계산", "퍼널 전환율", "단계별 이탈률", "전환 퍼널 분석", "목표 전환 역산", "필요 방문자 수"],
      en: ["conversion rate calculator", "funnel conversion rate", "marketing funnel calculator", "funnel drop-off rate", "traffic needed for goal"],
    },
    ready: true,
    indexable: true,
    name: { ko: "퍼널 전환율 계산기", en: "Funnel Conversion Calculator" },
    relatedTools: ["ad-metrics-calculator", "ad-budget-pacing-calculator", "growth-rate-calculator"],
    seo: {
      ko: {
        title: "퍼널 전환율 계산기 | 단계별 이탈률과 목표 전환 역산",
        description:
          "단계별 인원수로 전환율·이탈률과 가장 많이 빠지는 구간을 찾습니다. 목표 전환 수를 넣으면 필요한 방문자를 거꾸로 계산합니다.",
        keywords: [
          "퍼널 전환율 계산기",
          "광고 전환율 계산기",
          "CVR 계산",
          "마케팅 퍼널 계산",
          "전환율 역산",
          "목표 전환 수 계산",
          "퍼널 이탈률",
          "필요 트래픽 계산",
        ],
      },
      en: {
        title: "Funnel Conversion Rate Calculator | Drop-Off and Traffic Needed",
        description:
          "Enter the count at each funnel stage to get conversion and drop-off rates and the weakest step, or work back from a sales or lead target to the traffic you need.",
        keywords: ["funnel conversion calculator", "conversion rate calculator", "reverse funnel calculator", "conversion funnel planner", "required traffic calculator", "funnel drop off calculator", "marketing funnel calculator", "funnel conversion rate calculator"],
      },
    },
    content: {
      ko: {
        card: "단계별 인원수로 전환율·이탈률과 가장 약한 구간을 찾고, 목표 전환 수에서 필요한 방문 수를 거꾸로 계산합니다.",
        description:
          "단계별 인원수로 전환율·이탈률과 가장 많이 빠지는 구간을 찾습니다. 목표 전환 수를 넣으면 필요한 방문자를 거꾸로 계산합니다.",
        howItWorks: [
          "모드: 현재 퍼널 분석 또는 목표 역산 고르기",
          "단계와 수량: 같은 기간의 단계별 인원수를 위에서부터 넣기 (프리셋으로 시작 가능)",
          "전체 전환율: 첫 단계에서 마지막 단계까지 남은 비율 확인",
          "단계별 결과: 단계마다 전환율·이탈률·누적 전환율과 가장 약한 구간 확인",
        ],
        aeo: {
          what: "퍼널 전환율 계산기는 방문·클릭·구매처럼 단계별 인원수로 단계마다 전환율과 이탈률을 구하고, 목표 전환 수에서 위 단계마다 필요한 인원을 거꾸로 계산하는 도구입니다. 전체 전환율과 함께 전환율이 가장 낮은 구간과 이탈이 가장 큰 구간을 표시합니다.",
          who: "마케팅 퍼널을 분석하고 최적화하는 마케터, 전환율을 개선하려는 PM, 온라인 판매 전환율을 파악하려는 소상공인을 위한 도구입니다.",
          how: "퍼널 단계 이름과 각 단계 수량을 입력하면 단계별 전환율·이탈률과 전체 전환율이 즉시 계산됩니다. 목표 역산 모드에서는 최종 목표 수량과 단계별 예상 전환율을 입력하면 각 상위 단계에서 필요한 수량을 계산합니다.",
          why: "가장 많이 빠져나가는 구간을 알면 무엇부터 고칠지 정할 수 있습니다. 목표에서 필요한 방문 수를 미리 구해 두면 광고 예산을 잡을 때 출발점이 됩니다.",
        },
        guide: [
          {
            heading: "전체 전환율 하나만 보면 놓치는 것",
            body: [
              "\"방문자의 2%가 구매로 이어진다\"는 전체 전환율은 어디를 고쳐야 할지 알려주지 않습니다. 방문 → 장바구니 → 결제 시작 → 구매 4단계 퍼널에서 전체가 2%인 이유가 방문에서 장바구니로 넘어가는 첫 단계 때문인지, 결제 시작 직전 이탈 때문인지에 따라 손봐야 할 지점이 완전히 다릅니다.",
              "이 계산기는 인접한 두 단계 사이의 전환율·이탈률을 각각 계산해 보여주므로, 전체 숫자 하나가 아니라 어느 구간에서 사람이 가장 많이 빠져나가는지 바로 짚어낼 수 있습니다.",
            ],
          },
          {
            heading: "목표 역산: 결과에서 거꾸로 필요한 트래픽을 구하기",
            body: [
              "일반 모드가 '지금 수치로 전환율이 얼마인가'를 계산한다면, 목표 역산 모드는 반대 방향입니다. '이번 달 구매 100건을 만들려면 방문자가 몇 명 필요한가'처럼, 각 단계의 예상 전환율을 알고 있을 때 최종 목표에서 거슬러 올라가며 상위 단계마다 필요한 수량을 계산합니다.",
              "이전 단계 필요 수량 = ceil(다음 단계 목표 수량 ÷ 전환율)로, 목표에 못 미치는 일이 없도록 항상 올림 처리합니다. 캠페인을 시작하기 전에 필요한 트래픽 규모를 먼저 가늠하고, 여기서 나온 방문자 수를 광고 예산 계획의 출발점으로 쓸 수 있습니다.",
            ],
          },
          {
            heading: "퍼널 프리셋과 단계 커스터마이징",
            body: [
              "광고·리드·커머스처럼 자주 쓰는 퍼널 구조는 프리셋으로 바로 불러올 수 있고, 단계 이름과 개수(최소 2~최대 10단계)는 자유롭게 바꿀 수 있어 실제 사업 구조에 맞춰 조정할 수 있습니다. 다음 단계 수가 이전 단계보다 많이 나오는 경우(리타겟팅 유입, 중복 이벤트 등)에는 경고를 표시하되 계산 자체는 막지 않습니다.",
            ],
          },
        ],
        examples: [
          {
            title: "이커머스 퍼널에서 이탈 구간 찾기",
            input: "방문 10,000 → 장바구니 2,000 → 결제시작 800 → 구매 500",
            result: "방문→장바구니 20%, 장바구니→결제시작 40%, 결제시작→구매 62.5%, 전체 5%",
            note: "가장 큰 이탈은 방문에서 장바구니로 넘어가는 첫 구간(80% 이탈)입니다. 결제 단계보다 상품 페이지나 첫인상 개선이 우선순위임을 알 수 있습니다.",
          },
          {
            title: "이번 달 리드 100건 목표에서 필요 방문자 역산",
            input: "목표 리드 100건, 방문→리드폼 조회 30%, 리드폼 조회→제출 25%",
            result: "리드폼 조회 필요 400명, 방문 필요 1,334명 (전체 전환율 7.50%)",
            note: "역산 모드로 캠페인 시작 전에 필요한 트래픽 규모를 먼저 파악해, 이 방문자 수를 만들려면 광고 예산이 얼마나 필요한지 역으로 계획할 수 있습니다.",
          },
          {
            title: "리타겟팅 유입으로 다음 단계가 더 많아진 경우",
            input: "1단계 방문 500 → 2단계 재방문(리타겟팅 포함) 620",
            result: "전환율 124%, 경고 표시",
            note: "정상적인 퍼널이라면 하위 단계로 갈수록 줄어들지만, 리타겟팅 광고로 재유입된 사용자가 섞이면 이런 역전이 나타날 수 있습니다. 계산은 그대로 진행되고 경고만 표시됩니다.",
          },
        ],
        limitations: [
          "입력한 각 단계 수치를 그대로 신뢰합니다. 서로 다른 도구(광고 플랫폼·GA4·자체 DB)에서 가져온 숫자를 섞으면 집계 기준 차이로 전환율이 왜곡될 수 있습니다.",
          "목표 역산은 각 단계 전환율이 앞으로도 동일하게 유지된다는 가정입니다. 실제로는 트래픽 규모가 커지면 전환율이 낮아지는 경우가 많아(예: 리타겟팅 풀 소진), 역산 결과는 상한선이 아니라 참고치로 봐야 합니다.",
          "기간 개념이 없습니다. 이번 달 100건 목표처럼 기간 안에 트래픽을 어떻게 배분할지는 계산하지 않고, 전체 필요 수량만 보여줍니다.",
          "단계 정의(예: '리드'가 폼 제출인지 상담 신청인지)는 직접 일관되게 유지해야 합니다. 도구가 단계 이름의 의미를 검증하지는 않습니다.",
        ],
      },
      en: {
        card: "Find conversion, drop-off and the weakest step from stage counts, or work back from a conversion target to the visits you need.",
        description:
          "Enter the count at each funnel stage to get conversion and drop-off rates and the weakest step, or work back from a sales or lead target to the traffic you need.",
        howItWorks: [
          "Mode: choose Funnel analysis or Reverse planning",
          "Stages and counts: enter counts from the same period, top stage first (or start from a preset)",
          "Overall conversion rate: the share that makes it from the first stage to the last",
          "Stage results: conversion, drop-off and cumulative rate per stage, with the weakest step highlighted",
        ],
        aeo: {
          what: "Funnel Conversion Calculator is a tool that turns stage counts, such as visits, clicks and purchases, into conversion and drop-off rates, and works back from a conversion target to the count needed at each earlier stage. It also highlights the step with the lowest conversion and the largest drop-off.",
          who: "It is for marketers analyzing and optimizing funnels, PMs improving conversion rates, and small business owners understanding their online sales funnel.",
          how: "Enter stage names and counts. The calculator instantly shows conversion rate, drop-off rate, and drop-off count for each step, plus the overall conversion rate. Switch to reverse mode, enter a final target and stage conversion rates, and it calculates how many visitors you need at every stage.",
          why: "Funnel analysis pinpoints where most visitors drop off, letting you prioritize improvements. Reverse-calculating required traffic helps you set realistic ad budgets before a campaign launches.",
        },
        guide: [
          {
            heading: "What a single overall conversion rate hides",
            body: [
              "\"2% of visitors convert to a purchase\" doesn't tell you what to fix. In a 4-stage funnel (visit, cart, checkout start, purchase), that 2% overall figure could come from a weak first step (visit to cart) or from people abandoning right before checkout, and the fix is completely different depending on which.",
              "This calculator computes the conversion and drop-off rate between each pair of adjacent stages, so instead of one aggregate number, you can point directly at where the most people are actually leaving.",
            ],
          },
          {
            heading: "Reverse mode: working backward from a result to required traffic",
            body: [
              "Where the normal mode answers \"what's my conversion rate right now,\" reverse mode runs the other direction. Given expected conversion rates at each stage, it answers something like \"how many visitors do I need to land 100 purchases this month,\" walking backward from the final target to the count needed at every stage above it.",
              "Required count at the previous stage = ceil(next stage's target / conversion rate), always rounded up so you never fall short of the target. Use it before a campaign launches to gauge the traffic scale you'll need, and treat that visitor count as the starting point for an ad budget plan.",
            ],
          },
          {
            heading: "Funnel presets and customizing stages",
            body: [
              "Common funnel shapes, ad, lead, and commerce, load instantly as presets, and stage names and count (2 to 10 stages) are fully editable to match how your business actually works. If a later stage comes out higher than the one before it (retargeting inflow, duplicate events, and so on), the calculator shows a warning but still runs the calculation.",
            ],
          },
        ],
        examples: [
          {
            title: "Finding the drop-off point in an e-commerce funnel",
            input: "Visit 10,000 → Cart 2,000 → Checkout start 800 → Purchase 500",
            result: "Visit→Cart 20%, Cart→Checkout 40%, Checkout→Purchase 62.5%, overall 5%",
            note: "The biggest drop-off is the first step, visit to cart (80% lost). That means the product page or first impression needs attention before the checkout flow does.",
          },
          {
            title: "Reverse-calculating visitors needed for 100 leads this month",
            input: "Target 100 leads, visit→form view 30%, form view→submit 25%",
            result: "400 form views needed, 1,334 visits needed (overall 7.50%)",
            note: "Reverse mode surfaces the traffic scale you need before a campaign starts, letting you plan an ad budget backward from that visitor count.",
          },
          {
            title: "A later stage coming out higher due to retargeting inflow",
            input: "Stage 1 visits 500 → Stage 2 return visits (including retargeting) 620",
            result: "Conversion rate 124%, flagged with a warning",
            note: "A normal funnel shrinks at each stage, but mixing in users who returned via a retargeting ad can invert that. The calculation still runs; it's just flagged.",
          },
        ],
        limitations: [
          "It trusts the numbers you enter at each stage as-is. Mixing figures pulled from different tools (an ad platform, GA4, an internal database) can distort the rates if their counting definitions differ.",
          "Reverse calculation assumes each stage's conversion rate stays constant going forward. In practice, rates often drop as traffic scales up (a retargeting pool running dry, for example), so treat the result as a reference, not a hard ceiling.",
          "There is no concept of a time period. It shows the total traffic needed, not how to spread that traffic across a period like \"this month.\"",
          "You are responsible for keeping stage definitions consistent (whether \"lead\" means a form submission or a consultation request, for instance). The tool does not validate what a stage name actually means.",
        ],
      },
    },
    faq: {
      ko: [
        {
          question: "단계 전환율과 전체 전환율의 차이는 무엇인가요?",
          answer:
            "단계 전환율은 인접한 두 단계 사이의 전환율(다음 단계 수 ÷ 이전 단계 수 × 100)이고, 전체 전환율은 첫 번째 단계부터 마지막 단계까지의 전환율(마지막 단계 수 ÷ 첫 번째 단계 수 × 100)입니다.",
        },
        {
          question: "퍼널 단계 이름을 변경하거나 단계를 추가·삭제할 수 있나요?",
          answer:
            "네. 단계 이름은 직접 수정할 수 있고, 단계 추가와 삭제 버튼으로 단계 수를, 위로·아래로 버튼으로 순서를 바꿀 수 있습니다(순서 변경은 현재 퍼널 분석 모드에서). 최소 2단계, 최대 10단계를 지원합니다.",
        },
        {
          question: "목표 역산 모드는 어떻게 계산하나요?",
          answer:
            "마지막 단계(목표 전환 수)부터 역순으로 계산합니다. 이전 단계 필요 수량 = ceil(다음 단계 목표 수량 ÷ 전환율)로 계산합니다. 달성에 필요한 수량이 부족하지 않도록 올림(ceil) 처리합니다.",
        },
        {
          question: "다음 단계 수량이 이전 단계보다 클 수 있나요?",
          answer:
            "일반적으로 퍼널에서는 다음 단계로 내려갈수록 수량이 감소합니다. 다만 리타겟팅·중복 이벤트·측정 기준 차이 등으로 이런 현상이 나타날 수 있으며, 이 경우 경고를 표시하되 계산은 허용합니다.",
        },
        {
          question: "입력한 단계와 숫자가 어딘가에 저장되나요?",
          answer:
            "아니요. 계산은 모두 이 기기 안에서 이루어지며, 입력한 단계 이름과 숫자를 Kitfolio 서버로 보내거나 저장하지 않습니다. 사이트 방문 통계(Google Analytics)에도 입력한 값은 담기지 않습니다. 페이지를 닫거나 새로 고치면 기본값으로 돌아갑니다.",
        },
      ],
      en: [
        {
          question: "What is the difference between stage conversion rate and overall conversion rate?",
          answer:
            "Stage conversion rate is the rate between two adjacent stages (next stage count ÷ previous stage count × 100). Overall conversion rate is from the very first stage to the last (last stage count ÷ first stage count × 100).",
        },
        {
          question: "Can I rename stages or add and remove them?",
          answer:
            "Yes. Edit stage names directly, use the add and remove buttons to change the number of stages, and the up and down buttons to reorder them (reordering is in Funnel analysis mode). The calculator supports 2 to 10 stages.",
        },
        {
          question: "How does the reverse calculation mode work?",
          answer:
            "Starting from the last stage (target conversions), it calculates backwards: required count at previous stage = ceil(next stage target ÷ conversion rate). Ceil (round up) is used to ensure you never fall short of the target.",
        },
        {
          question: "Can a lower stage have more visitors than the stage above it?",
          answer:
            "Normally, visitor counts decrease at each funnel stage. However, retargeting, duplicate events, or different measurement standards can cause this. The calculator allows it but shows a warning.",
        },
        {
          question: "Are the stages and counts I enter saved anywhere?",
          answer:
            "No. Every calculation happens on this device, and the stage names and numbers you enter are not sent to Kitfolio or stored. The site uses visit statistics (Google Analytics), but the values you enter are not included. Closing or reloading the page brings back the defaults.",
        },
      ],
    },
    og: {
      ko: { title: "퍼널 전환율 계산기", subtitle: "단계별 전환율·이탈률과 목표 전환에 필요한 방문 수" },
      en: { title: "Funnel Conversion Calculator", subtitle: "Stage-by-stage conversion analysis and required traffic planning" },
    },
  },
  {
    slug: "growth-rate-calculator",
    layout: "card",
    category: "ads-growth",
    actions: ["calculate"],
    searchTerms: {
      ko: ["증감률 계산기", "증감률 계산", "증감률 계산 공식", "전년 대비 증감률", "전월 대비 증가율", "작년 대비 성장률", "YoY 계산기", "MoM 계산", "퍼센트 증가 계산", "목표 성장률"],
      en: ["percentage change calculator", "percent increase", "month over month growth", "year over year change", "yoy calculator", "percent change"],
    },
    ready: true,
    indexable: true,
    name: { ko: "성장률 계산기", en: "Growth Rate Calculator" },
    relatedTools: ["cagr-calculator", "ad-budget-pacing-calculator", "funnel-conversion-calculator"],
    seo: {
      ko: {
        title: "증감률·성장률 계산기 | MoM·YoY부터 목표치·역산까지",
        description:
          "이전 값과 현재 값으로 증감률·MoM·YoY를 계산합니다. 목표까지 필요한 성장률, 달성률, 원래 값 역산도 탭을 바꿔 구합니다.",
        keywords: ["성장률 계산기", "퍼센트 증감률 계산기", "변화율 계산기", "증가율 계산기", "감소율 계산기", "MoM 계산기", "YoY 계산기", "QoQ 계산기", "WoW 계산기", "목표 성장률 계산기", "필요 증가량 계산기", "역산 계산기", "퍼센트 차이 계산기", "growth rate calculator", "percentage change calculator", "증감률 계산기", "증감률 계산", "전년 대비 증감률", "퍼센트 증가 계산"],
      },
      en: {
        title: "Percentage Change Calculator | Growth Rate, MoM and YoY",
        description:
          "Get the percentage change, difference and multiple between two values, for MoM, YoY or any period. Tabs add goal growth, progress, reverse and percent difference.",
        keywords: ["growth rate calculator", "percentage change calculator", "percentage increase calculator", "percentage decrease calculator", "MoM growth calculator", "YoY growth calculator", "goal growth calculator", "required growth calculator", "reverse growth calculator", "percent difference calculator", "percent change calculator", "year over year growth calculator"],
      },
    },
    content: {
      ko: {
        card: "이전 값과 현재 값으로 증감률·MoM·YoY를 계산하고, 목표까지 필요한 성장률과 원래 값도 거꾸로 구합니다.",
        description:
          "이전 값과 현재 값으로 증감률·MoM·YoY를 계산합니다. 목표까지 필요한 성장률, 달성률, 원래 값 역산도 탭을 바꿔 구합니다.",
        howItWorks: [
          "계산 탭: 성장률·퍼센트 차이·목표 성장률·필요 증가량·역산 중 질문에 맞는 탭 고르기",
          "값 입력: 지난 기간 값과 이번 기간 값을 같은 단위로 넣기",
          "변화율: 증가는 +, 감소는 −로 확인",
          "차이와 배수: 절대 증가량과 몇 배가 되었는지 확인하고 복사하기",
        ],
        aeo: {
          what: "성장률 계산기는 이전 값과 현재 값으로 증감률(성장률)과 차이, 배수를 구하는 도구입니다. MoM·YoY·QoQ·WoW 성장률도 같은 (현재 − 이전) ÷ 이전 × 100 공식으로 구하며, 같은 화면의 탭에서 목표까지 필요한 성장률, 남은 증가량과 달성률, 원래 값 역산, 퍼센트 차이를 계산합니다.",
          who: "매출·사용자 수·트래픽·지표 변화를 분석하는 PM, 마케터, 데이터 담당자, 소상공인, 개발자를 위한 도구입니다. 월간(MoM)·연간(YoY)·분기(QoQ)·주간(WoW) 성장률 보고, 목표 대비 진척 확인, 역산이 필요한 사람에게 특히 유용합니다.",
          how: "상단 탭에서 계산하려는 항목(성장률·목표 성장률·필요 증가량·역산·퍼센트 차이)을 고르고 값을 입력하면 브라우저 안에서 즉시 결과를 보여줍니다. 탭마다 필요한 입력 필드와 공식이 달라집니다.",
          why: "보고서에 쓰는 증감률을 손으로 계산하다 틀리는 일을 줄이고, 목표 성장률이나 지난 값 역산처럼 거꾸로 푸는 계산도 같은 화면에서 끝낼 수 있습니다.",
        },
        guide: [
          {
            heading: "하나의 공식, 여러 이름",
            body: [
              "성장률, 퍼센트 증감률, 변화율, 증가율, 감소율은 이름은 달라도 계산 방법이 같습니다. 모두 (현재 값 − 이전 값) ÷ 이전 값 × 100이라는 하나의 공식으로 구합니다. 결과가 양수면 흔히 '증가율', 음수면 '감소율'이라고 부를 뿐, 계산 자체는 동일합니다. 그래서 증가율 계산기와 감소율 계산기를 따로 찾을 필요 없이 이 성장률 계산기 하나로 두 경우를 모두 처리할 수 있습니다.",
              "비교하는 두 값이 무엇이냐에 따라 부르는 이름만 달라집니다. 이전 값과 현재 값 자리에 어떤 숫자를 넣든 계산기는 같은 방식으로 증감률을 알려줍니다.",
            ],
          },
          {
            heading: "MoM · YoY · QoQ · WoW 성장률도 이 계산기로",
            body: [
              "비즈니스 지표에서 자주 쓰는 MoM·YoY·QoQ·WoW 성장률도 결국 같은 증감률 계산입니다. MoM(Month over Month) 성장률은 지난달 값과 이번달 값을, YoY(Year over Year) 성장률은 작년 값과 올해 값을, QoQ(Quarter over Quarter) 성장률은 지난 분기와 이번 분기를, WoW(Week over Week) 성장률은 지난주와 이번주 값을 비교하는 것뿐입니다.",
              "예를 들어 지난달 매출 10,000, 이번달 매출 12,500이라면 이전 값에 10,000, 현재 값에 12,500을 넣어 MoM 성장률 +25%를 얻습니다. 같은 방식으로 작년/올해 숫자를 넣으면 YoY, 분기 숫자를 넣으면 QoQ, 주간 숫자를 넣으면 WoW 성장률이 됩니다. 별도의 MoM 계산기·YoY 계산기·QoQ 계산기·WoW 계산기를 오갈 필요가 없습니다.",
            ],
          },
          {
            heading: "성장률을 읽는 법과 활용",
            body: [
              "계산기는 증감률(%)과 함께 절대 차이, 배수를 같이 보여줍니다. 배수는 현재 값이 이전 값의 몇 배인지를 뜻하며(예: 1.25×), 증감률과 함께 보면 변화의 크기를 더 직관적으로 파악할 수 있습니다. 이전 값이 0이면 0으로 나누게 되어 성장률을 계산할 수 없으므로, 이 경우 시작점을 0이 아닌 값으로 잡아야 합니다.",
              "매출·트래픽·구독자·전환 수 등 어떤 수치든 넣어 보고서의 성장 지표를 채우거나, 목표 대비 진척을 점검할 때 활용하세요. 계산은 이 기기 안에서 이루어지고, 입력한 숫자는 이 기기 밖으로 나가지 않으며 저장되지도 않습니다.",
            ],
          },
          {
            heading: "퍼센트 차이: 방향 없이 두 값의 격차만 볼 때",
            body: [
              "성장률은 '무엇에서 무엇으로'라는 방향이 있는 계산이라 이전 값과 현재 값을 바꿔 넣으면 결과가 달라집니다. 반면 퍼센트 차이는 |A − B| ÷ ((A + B) / 2) × 100으로, 두 값 중 어느 쪽이 기준인지 정하지 않고 격차의 크기만 대칭적으로 나타냅니다. A와 B의 자리를 바꿔도 결과는 같습니다.",
              "두 캠페인의 성과, 두 그룹의 평균처럼 '어느 쪽이 먼저인지'가 의미 없는 비교에는 성장률 탭 대신 퍼센트 차이 탭을 쓰는 편이 맞습니다.",
            ],
          },
          {
            heading: "목표 성장률: 목표까지 필요한 증가율 역산",
            body: [
              "목표 성장률 탭은 현재 값과 목표 값을 넣으면 (목표 − 현재) ÷ 현재 × 100으로 그 목표에 도달하는 데 필요한 성장률을 계산합니다. '다음 분기에 몇 % 성장해야 목표를 채우는가' 같은 역방향 질문에 씁니다.",
              "일반 성장률 계산과 입력값은 비슷해 보이지만 목적이 다릅니다. 성장률 탭은 이미 일어난 변화를 측정하고, 목표 성장률 탭은 앞으로 필요한 변화를 구합니다.",
            ],
          },
          {
            heading: "필요 증가량과 달성률: 목표까지 남은 거리",
            body: [
              "필요 증가량 탭은 목표 성장률과 같은 두 입력(현재 값·목표 값)을 쓰지만 결과를 퍼센트가 아니라 절대적인 크기로 보여줍니다: 목표까지 남은 증가량, 현재까지의 달성률(현재 ÷ 목표 × 100), 남은 갭(목표 − 현재)입니다. 팀 대시보드에 '목표 대비 몇 %를 채웠는가'를 표시할 때 달성률을 바로 씁니다.",
              "목표 성장률 탭이 '몇 % 성장해야 하는가'에 답한다면, 이 탭은 '지금 얼마나 왔고 얼마나 남았는가'에 답합니다.",
            ],
          },
          {
            heading: "역산: 최종 값과 성장률로 원래 값 구하기",
            body: [
              "역산 탭은 반대 방향 계산입니다. 최종 값과 그 값에 적용된 성장률(%)을 알 때, 원래 값 = 최종 값 ÷ (1 + 성장률 / 100)으로 변화 이전의 값을 구합니다. '이번 달 매출이 지난달보다 25% 늘어 12,500이 됐다는데, 지난달 매출은 얼마였나'처럼 결과만 알고 출발점을 모를 때 씁니다.",
              "성장률이 −100%면 분모가 0이 되어 계산할 수 없습니다. 이 경우는 값이 완전히 0으로 사라졌다는 뜻이라 역산으로 원래 값을 복원할 수 없습니다.",
            ],
          },
        ],
              examples: [
          {
            title: "월간 활성 사용자(MAU) 증가율 보고",
            input: "이전 값 1,250,000 · 현재 값 1,437,500",
            result: "성장률 +15%, 차이 +187,500, 배수 1.15배",
            note: "주간 보고에 \"15% 성장\"이라고 쓰기 전에 절대 증가량(187,500)도 함께 보세요. 모수가 작을 때의 15%와 큰 모수에서의 15%는 의미가 전혀 다릅니다.",
          },
          {
            title: "전년 동월 대비(YoY) 매출 비교",
            input: "이전 값 84,000,000 · 현재 값 71,400,000",
            result: "성장률 −15%, 차이 −12,600,000",
            note: "MoM·YoY·QoQ·WoW는 모두 같은 수식이고 비교 대상 기간만 다릅니다. 계절성이 있는 사업이라면 직전 달(MoM)보다 전년 동월(YoY)이 실제 추세를 더 정확히 보여줍니다.",
          },
          {
            title: "감소율을 되돌리는 데 필요한 증가율 확인",
            input: "100에서 80으로 떨어진 뒤(−20%) 다시 100으로 회복",
            result: "회복에 필요한 성장률은 +25% (20%가 아님)",
            note: "퍼센트는 기준값이 바뀌면 대칭이 아닙니다. −20% 뒤의 +20%는 원래 값이 아니라 96이 됩니다. 목표 복귀 수치가 필요할 때 자주 틀리는 부분입니다.",
          },
          {
            title: "두 광고 캠페인의 전환율 격차 비교",
            input: "캠페인 A 전환율 4%, 캠페인 B 전환율 5% (퍼센트 차이 탭)",
            result: "퍼센트 차이 약 22.2%",
            note: "어느 캠페인이 '기준'인지 정할 이유가 없는 비교라 성장률 대신 퍼센트 차이를 씁니다. A와 B 순서를 바꿔 넣어도 결과는 같습니다.",
          },
          {
            title: "다음 분기 목표를 채우려면 필요한 성장률",
            input: "현재 값 8,000 · 목표 값 10,000 (목표 성장률 탭)",
            result: "필요 성장률 +25%",
            note: "이번 분기 실적(8,000)에서 다음 분기 목표(10,000)까지 얼마나 성장해야 하는지를 미리 계산해 팀 목표로 공유할 때 씁니다.",
          },
          {
            title: "목표 대비 현재 진척률 확인",
            input: "현재 값 7,000 · 목표 값 10,000 (필요 증가량 탭)",
            result: "달성률 70%, 남은 갭 3,000",
            note: "분기 중간 점검에서 '목표의 몇 %를 채웠는가'를 바로 보여주므로, 목표 성장률 탭의 퍼센트보다 진행 상황 보고에 적합합니다.",
          },
          {
            title: "이번 달 결과에서 지난달 값을 역산",
            input: "최종 값 12,500 · 성장률 +25% (역산 탭)",
            result: "원래 값 10,000",
            note: "이번 달 수치와 알려진 성장률만 있고 지난달 원본 수치를 따로 기록하지 않았을 때, 역으로 계산해 복원합니다.",
          },
        ],
        limitations: [
          "이전 값이 0이면 성장률을 정의할 수 없습니다. 0에서 100으로 늘어난 것은 \"무한대 성장\"이 아니라 증가량(+100)으로 표현해야 합니다.",
          "이전 값이 음수인 경우(적자에서 흑자 전환 등) 퍼센트 성장률은 수학적으로는 계산되지만 해석이 뒤집혀 오해를 부릅니다. 이때는 퍼센트 대신 절대 금액 변화를 쓰세요.",
          "두 시점만 비교하므로 그 사이의 등락은 보이지 않습니다. 3개월 이상 흐름을 하나의 연율로 요약하려면 CAGR 계산기를 쓰는 편이 정확합니다.",
          "퍼센트포인트(%p)와 퍼센트(%)를 구분하지 않습니다. 전환율이 2%에서 3%가 된 경우 이 도구는 +50%로 계산하며, 이를 \"1%p 상승\"으로 표현할지는 보고 맥락에 따라 직접 선택해야 합니다.",
          "성장률 탭은 방향이 있고(A→B), 퍼센트 차이 탭은 방향이 없습니다(A와 B의 격차). 같은 두 숫자를 넣어도 두 탭의 결과 값 자체가 다르므로 어느 탭을 쓸지는 질문의 성격에 따라 먼저 정해야 합니다.",
          "역산 탭은 성장률이 −100%일 때 계산할 수 없습니다(분모가 0). 값이 완전히 사라진 경우이므로 원래 값을 복원할 수 없다는 의미로 해석해야 합니다.",
        ],
      },
      en: {
        card: "Get percentage change, MoM or YoY from two values, and work out the growth needed to hit a goal or the original value behind a result.",
        description:
          "Get the percentage change, difference and multiple between two values, for MoM, YoY or any period. Tabs add goal growth, progress, reverse and percent difference.",
        howItWorks: [
          "Calculation tab: pick Growth Rate, Percent Difference, Goal Growth, Required Increase or Reverse to match your question",
          "Enter values: the earlier and later values in the same unit",
          "Change rate: increases show with +, decreases with −",
          "Difference and multiple: check the absolute change and how many times larger the value became, then copy",
        ],
        aeo: {
          what: "A Growth Rate Calculator is a tool that turns a previous and a current value into the percentage change, difference and multiple. MoM, YoY, QoQ and WoW growth use the same (Current − Previous) / Previous × 100 formula, and other tabs work out the growth needed to hit a goal, the increase left and progress, the original value behind a result, and percent difference.",
          who: "It is for PMs, marketers, analysts, small business owners, and developers who measure changes in revenue, users, traffic, or any metric: especially anyone reporting monthly (MoM), yearly (YoY), quarterly (QoQ), or weekly (WoW) growth, checking progress toward a goal, or working backward from a known result.",
          how: "Pick what you want to calculate from the tabs (growth rate, goal growth, required increase, reverse, percent difference), enter the values it needs, and the result appears instantly in your browser. Each tab has its own inputs and formula.",
          why: "It avoids hand-calculation slips in the percentages that go into reports, and handles the backward questions, such as the growth needed for a goal or last period's value, on the same page.",
        },
        guide: [
          {
            heading: "One formula, many names",
            body: [
              "Growth rate, percentage change, percent increase, and percent decrease are different names for the same calculation. Each is (Current − Previous) / Previous × 100. A positive result is usually called an increase and a negative one a decrease, but the math is identical, so there's no need for a separate percentage increase calculator and percentage decrease calculator; this growth rate calculator handles both.",
              "Only the label changes depending on which two values you compare. Whatever numbers you put in the previous and current fields, the calculator returns the change the same way.",
            ],
          },
          {
            heading: "MoM, YoY, QoQ, and WoW growth too",
            body: [
              "The MoM, YoY, QoQ, and WoW growth figures common in business reporting are the same percentage-change calculation. MoM (month over month) compares last month with this month, YoY (year over year) compares last year with this year, QoQ (quarter over quarter) compares consecutive quarters, and WoW (week over week) compares last week with this week.",
              "For example, with last month's revenue at 10,000 and this month's at 12,500, enter 10,000 as the previous value and 12,500 as the current value to get a MoM growth of +25%. Use last-year/this-year numbers for YoY, quarterly numbers for QoQ, and weekly numbers for WoW: no need to switch between a separate MoM, YoY, QoQ, or WoW calculator.",
            ],
          },
          {
            heading: "Reading and using the result",
            body: [
              "Alongside the percentage change, the calculator shows the absolute difference and the multiplier. The multiplier tells you how many times the previous value the current value is (e.g. 1.25×), which makes the size of the change easier to grasp. If the previous value is zero, the growth rate is undefined because it would divide by zero, so pick a non-zero starting point.",
              "Use it with any metric: revenue, traffic, subscribers, conversions: to fill in the growth figures in a report or to check progress toward a goal. Calculations happen on this device, and the numbers you enter stay here and are not saved.",
            ],
          },
          {
            heading: "Percent difference: comparing two values with no direction",
            body: [
              "Growth rate is directional (it goes from one value to another), so swapping the previous and current values changes the result. Percent difference instead computes |A − B| / ((A + B) / 2) × 100: it doesn't designate either value as the baseline, and reports the size of the gap symmetrically. Swapping A and B gives the same result.",
              "Use the percent difference tab instead of the growth rate tab when neither value is naturally \"first\": comparing two campaigns' performance, or two groups' averages, for example.",
            ],
          },
          {
            heading: "Goal growth: the rate needed to hit a target",
            body: [
              "The goal growth tab takes a current value and a target value and computes (Target − Current) / Current × 100: the growth rate required to reach that target. It answers a forward-looking question like \"how much do we need to grow next quarter to hit the goal?\"",
              "The inputs look similar to a plain growth rate calculation, but the purpose differs. The growth rate tab measures a change that already happened; the goal growth tab computes a change that still needs to happen.",
            ],
          },
          {
            heading: "Required increase and progress: how far is left to the goal",
            body: [
              "The required increase tab uses the same two inputs (current, target) as goal growth, but reports the answer as absolute amounts instead of a percentage: how much more is needed, the progress made so far (Current / Target × 100), and the remaining gap (Target − Current). Use the progress figure directly when a dashboard needs to show \"how much of the goal is filled.\"",
              "Where the goal growth tab answers \"what growth rate do we need,\" this tab answers \"how far have we come, and how far is left.\"",
            ],
          },
          {
            heading: "Reverse: finding the original value from a final value and a rate",
            body: [
              "The reverse tab runs the calculation backward. Given a final value and the growth rate that produced it, Original Value = Final Value / (1 + Growth Rate / 100) recovers the value before the change. Use it when you know this month's revenue grew 25% to reach 12,500 but didn't record last month's figure separately.",
              "When the growth rate is −100%, the denominator becomes zero and the calculation is undefined: the value dropped to nothing, so there is no original value to recover.",
            ],
          },
        ],
              examples: [
          {
            title: "Reporting monthly active user growth",
            input: "Previous 1,250,000 · Current 1,437,500",
            result: "Growth +15%, difference +187,500, multiple 1.15x",
            note: "Before writing \"15% growth\" in a weekly report, look at the absolute change (187,500) too. Fifteen percent off a small base and off a large base mean very different things.",
          },
          {
            title: "Year-over-year revenue comparison",
            input: "Previous 84,000,000 · Current 71,400,000",
            result: "Growth −15%, difference −12,600,000",
            note: "MoM, YoY, QoQ and WoW all use the same formula and differ only in the comparison period. For a seasonal business, YoY reflects the real trend far better than the previous month.",
          },
          {
            title: "Finding the increase needed to undo a decline",
            input: "A drop from 100 to 80 (−20%), then recovery back to 100",
            result: "The recovery requires +25%, not +20%",
            note: "Percentages are not symmetric because the base changes. Adding 20% after losing 20% lands at 96, not the original value. This trips people up whenever a recovery target is involved.",
          },
          {
            title: "Comparing the conversion rate gap between two ad campaigns",
            input: "Campaign A converts at 4%, Campaign B at 5% (Percent Difference tab)",
            result: "Percent difference of about 22.2%",
            note: "Neither campaign is naturally the \"baseline\" here, so percent difference is used instead of growth rate. Swapping A and B gives the same result.",
          },
          {
            title: "The growth rate needed to hit next quarter's target",
            input: "Current 8,000 · Target 10,000 (Goal Growth tab)",
            result: "Required growth rate +25%",
            note: "Used to work out, ahead of time, how much this quarter's result (8,000) needs to grow to reach next quarter's target (10,000), for sharing as a team goal.",
          },
          {
            title: "Checking current progress toward a target",
            input: "Current 7,000 · Target 10,000 (Required Increase tab)",
            result: "Progress 70%, remaining gap 3,000",
            note: "A mid-quarter check that shows \"how much of the goal is filled\" directly, which suits progress reporting better than the goal growth tab's percentage.",
          },
          {
            title: "Working out last month's value from this month's result",
            input: "Final value 12,500 · growth rate +25% (Reverse tab)",
            result: "Original value 10,000",
            note: "Used when you have this month's number and a known growth rate but never recorded last month's raw figure separately, to reconstruct it.",
          },
        ],
        limitations: [
          "Growth is undefined when the previous value is 0. Going from 0 to 100 is not \"infinite growth\"; report it as an absolute change of +100.",
          "When the previous value is negative (for example a loss turning into a profit), a percentage is mathematically computable but reads backwards and misleads. Use the absolute change instead.",
          "Only two points are compared, so anything that happened in between is invisible. To summarize three or more periods as a single annual figure, use the CAGR calculator.",
          "The tool does not distinguish percentage points from percent. A conversion rate moving from 2% to 3% is reported as +50%; whether to describe that as \"up 1pp\" is a judgment call for your report.",
          "The growth rate tab is directional (A to B); the percent difference tab is not (the gap between A and B). Feeding the same two numbers into each gives different results, so decide which tab fits your question first.",
          "The reverse tab cannot compute a result when the growth rate is −100% (division by zero). Read that as the value having dropped to nothing, with no original value to recover.",
        ],
      },
    },
    faq: {
      ko: [
        { question: "성장률이란 무엇인가요?", answer: "성장률은 두 시점 사이의 값 변화를 퍼센트로 나타낸 지표입니다. (현재−이전)÷이전×100으로 계산하며, 퍼센트 증감률·변화율과 같은 계산입니다." },
        { question: "MoM·YoY·QoQ·WoW 성장률도 이 계산기로 구하나요?", answer: "네. MoM(지난달 대비)·YoY(작년 대비)·QoQ(지난 분기 대비)·WoW(지난주 대비) 성장률은 모두 같은 증감률 공식을 씁니다. 비교할 두 기간의 값을 이전 값·현재 값에 넣으면 됩니다." },
        { question: "증가율과 감소율은 어떻게 구분되나요?", answer: "계산 방법은 같습니다. 결과가 양수(+)면 증가율, 음수(−)면 감소율로 표시됩니다. 별도의 증가율·감소율 계산기가 필요 없습니다." },
        { question: "퍼센트 증감률과 성장률은 다른가요?", answer: "부르는 이름만 다를 뿐 계산은 동일합니다. 두 값의 상대적 변화를 퍼센트로 나타낸 것으로, 상황에 따라 성장률·변화율·증감률로 불립니다." },
        { question: "이전 값이 0이면 어떻게 되나요?", answer: "0으로 나누기가 발생하므로 성장률을 계산할 수 없습니다. 오류 메시지가 표시되며, 시작점을 0이 아닌 값으로 잡아야 합니다." },
        { question: "퍼센트 차이는 성장률과 뭐가 다른가요?", answer: "성장률은 이전 값에서 현재 값으로 가는 방향이 있는 계산이라 두 값을 바꾸면 결과 부호가 바뀝니다. 퍼센트 차이는 방향이 없어 두 값을 바꿔도 같은 결과가 나오며, 어느 쪽이 기준인지 정할 필요가 없는 비교에 씁니다." },
        { question: "목표 성장률과 필요 증가량 탭은 어떻게 다른가요?", answer: "둘 다 현재 값과 목표 값을 입력받지만, 목표 성장률 탭은 결과를 퍼센트(몇 % 성장해야 하는가)로, 필요 증가량 탭은 절대적인 크기(얼마나 남았는가·몇 % 채웠는가)로 보여줍니다." },
        { question: "역산 탭은 언제 쓰나요?", answer: "최종 값과 그 값에 적용된 성장률만 알고 원래 값을 모를 때 씁니다. 원래 값 = 최종 값 ÷ (1 + 성장률 / 100)으로 계산하며, 성장률이 −100%이면 계산할 수 없습니다." },
        { question: "탭을 바꾸면 입력했던 값이 사라지나요?", answer: "네. 탭마다 입력 칸의 의미(이전 값·현재 값, 현재 값·목표 값, 최종 값·성장률 등)가 달라, 다른 탭의 값을 이어 쓰면 혼동하기 쉬워 칸을 비웁니다. 빠른 예시를 누르면 그 탭의 예시 값이 채워집니다." },
        { question: "입력한 숫자가 어딘가에 저장되나요?", answer: "아니요. 계산은 모두 이 기기 안에서 이루어지며, 입력한 숫자를 Kitfolio 서버로 보내거나 저장하지 않습니다. 사이트 방문 통계(Google Analytics)에도 입력한 숫자는 담기지 않습니다. 페이지를 닫거나 새로 고치면 칸이 비워집니다." },
      ],
      en: [
        { question: "What is growth rate?", answer: "Growth rate is the percentage change between two values, calculated as (Current − Previous) / Previous × 100. It is the same calculation as percentage change." },
        { question: "Can I calculate MoM, YoY, QoQ, and WoW growth here?", answer: "Yes. MoM (vs last month), YoY (vs last year), QoQ (vs last quarter), and WoW (vs last week) growth all use the same percentage-change formula. Just enter the two periods' values as previous and current." },
        { question: "How are percentage increase and decrease different?", answer: "The calculation is identical. A positive result is a percentage increase and a negative result is a percentage decrease, so no separate increase or decrease calculator is needed." },
        { question: "Are percentage change and growth rate different?", answer: "Only the name differs: the math is the same relative change between two values expressed as a percent, called growth rate, percentage change, or percent change depending on context." },
        { question: "What happens if the previous value is zero?", answer: "Division by zero is undefined, so the growth rate cannot be calculated. An error message appears and you should choose a non-zero starting point." },
        { question: "How is percent difference different from growth rate?", answer: "Growth rate is directional, from a previous value to a current one, so swapping the two flips the sign of the result. Percent difference has no direction: swapping the two values gives the same result, and it's for comparisons where neither value is naturally the baseline." },
        { question: "What's the difference between the Goal Growth and Required Increase tabs?", answer: "Both take a current value and a target value, but Goal Growth reports the answer as a percentage (how much growth is needed), while Required Increase reports it as absolute amounts (how much is left, and what percent of the goal is already filled)." },
        { question: "When would I use the Reverse tab?", answer: "When you know a final value and the growth rate that produced it, but not the original value. It computes Original Value = Final Value / (1 + Growth Rate / 100); the calculation is undefined when the growth rate is −100%." },
        { question: "Does switching tabs clear the values I entered?", answer: "Yes. Each tab's fields mean something different (previous/current, current/target, final value/growth rate, and so on), so carrying a value over would likely cause confusion; the fields are cleared instead. Tap a quick example to fill in that tab's sample values." },
        { question: "Are the numbers I enter saved anywhere?", answer: "No. Every calculation happens on this device, and the numbers you enter are not sent to Kitfolio or stored. The site uses visit statistics (Google Analytics), but the numbers you enter are not included. Closing or reloading the page clears the fields." },
      ],
    },
    og: {
      ko: { title: "성장률 계산기", subtitle: "증감률·MoM·YoY부터 목표 성장률·역산·퍼센트 차이까지" },
      en: { title: "Growth Rate Calculator", subtitle: "Growth rate, MoM, YoY, goal, reverse and % diff in one place" },
    },
  },
  {
    slug: "cagr-calculator",
    layout: "card",
    category: "ads-growth",
    actions: ["calculate"],
    searchTerms: {
      ko: ["CAGR 계산", "연평균 성장률", "연평균 성장률 계산", "연평균 증가율", "복리 성장", "복리 미래값", "몇 년 뒤 매출 예측"],
      en: ["cagr calculator", "compound annual growth rate", "average annual growth rate", "compound growth calculator", "future value forecast"],
    },
    ready: true,
    indexable: true,
    name: { ko: "CAGR 계산기", en: "CAGR Calculator" },
    relatedTools: ["growth-rate-calculator", "ad-budget-pacing-calculator", "salary-calculator"],
    seo: {
      ko: {
        title: "CAGR 계산기 | 연평균 성장률과 몇 년 뒤 예상 값까지",
        description:
          "시작·종료 값과 기간으로 연평균 성장률(CAGR)을 계산합니다. 복리 성장 탭에서는 몇 년 뒤 예상 값을 구해 매출 계획을 비교합니다.",
        keywords: ["CAGR 계산기", "연평균 성장률 계산", "연평균 성장률", "연평균 증가율 계산", "CAGR 공식", "복리 성장 계산기", "미래값 계산기", "성장 예측 계산기", "CAGR calculator", "compound growth calculator"],
      },
      en: {
        title: "CAGR Calculator | Annual Growth Rate & Compound Projection",
        description:
          "Calculate CAGR and total growth from a start value, end value and number of years, or project a future value at a steady rate on the Compound Growth tab.",
        keywords: [
          "CAGR calculator", "compound annual growth rate calculator", "CAGR formula", "annual growth rate calculator",
          "compound growth calculator", "future value calculator", "growth projection calculator",
        ],
      },
    },
    content: {
      ko: {
        card: "시작 값·종료 값·기간으로 연평균 성장률(CAGR)을 구하고, 복리 성장 탭에서 몇 년 뒤 예상 값도 계산합니다.",
        description:
          "시작·종료 값과 기간으로 연평균 성장률(CAGR)을 계산합니다. 복리 성장 탭에서는 몇 년 뒤 예상 값을 구해 매출 계획을 비교합니다.",
        howItWorks: [
          "계산 탭: 과거 성장의 연평균은 CAGR, 몇 년 뒤 값 예측은 복리 성장 고르기",
          "시작 값과 종료 값: 첫해와 마지막 해 값을 같은 단위로 넣기",
          "기간: 두 값 사이의 햇수(구간 수) 넣기",
          "CAGR과 총 성장률: 연평균 성장률을 총 성장률·최종 배수와 함께 확인",
        ],
        aeo: {
          what: "CAGR 계산기는 시작 값과 종료 값, 기간으로 연평균 성장률(CAGR, Compound Annual Growth Rate)을 구하는 도구입니다. 복리 성장 탭에서는 초기 값과 성장률, 기간으로 몇 년 뒤 예상 값을 계산하며, 두 계산은 최종 값 = 초기 값 × (1 + 성장률/100)^기간이라는 같은 식을 반대 방향으로 풉니다.",
          who: "투자 수익률을 분석하거나 다년간의 비즈니스 성장률을 비교하려는 PM, 투자자, 소상공인, 그리고 매출·사용자 수의 미래값을 시나리오별로 예측해야 하는 스타트업 창업자를 위한 도구입니다.",
          how: "CAGR 탭에서는 CAGR = (종료 ÷ 시작)^(1÷기간) − 1 공식으로 연평균 성장률을 계산합니다. 복리 성장 탭에서는 최종값 = 초기값 × (1 + 성장률/100)^기간 공식으로 미래 값을 계산합니다.",
          why: "단순 성장률과 달리 복리 효과를 반영해 여러 해에 걸친 성장을 단일 연율로 표현하므로 비교가 쉽고, 그 연율로 미래를 내다보는 계산까지 같은 페이지에서 오갈 수 있어 성장 시나리오 검토가 빠릅니다.",
        },
              guide: [
          {
            heading: "CAGR이 필요한 순간",
            body: [
              "3년 동안 매출이 1.2억에서 2.1억이 됐다고 해봅시다. \"75% 성장\"은 사실이지만 다른 사업부와 비교할 수 없는 숫자입니다. 저쪽은 5년간 성장했을 수도, 2년간 성장했을 수도 있기 때문입니다. 기간이 다른 성장을 나란히 놓으려면 공통 단위가 필요하고, 그 단위가 연평균 성장률(CAGR)입니다.",
              "CAGR은 \"매년 똑같은 비율로 성장했다면 몇 %였겠는가\"를 되묻는 계산입니다. 실제로는 첫해에 몰아서 성장하고 이듬해에 정체했더라도, CAGR은 그 경로를 평탄하게 펴서 하나의 연율로 보여줍니다. 투자 수익률 비교, 시장 규모 전망, 사업계획서의 성장 가정이 대부분 CAGR로 표현되는 이유입니다.",
            ],
          },
          {
            heading: "산술평균으로 계산하면 왜 틀리는가",
            body: [
              "가장 흔한 실수는 연도별 성장률을 더해서 연수로 나누는 것입니다. 1년 차에 +100%, 2년 차에 −50%였다면 산술평균은 +25%지만, 실제로는 100 → 200 → 100으로 제자리입니다. 진짜 연평균은 0%입니다.",
              "CAGR = (종료값 ÷ 시작값)^(1 ÷ 기간) − 1 은 이 문제를 곱셈으로 풉니다. 성장은 더해지는 것이 아니라 곱해지며 쌓이기 때문에, 평균도 기하평균으로 내야 실제 도달점과 맞아떨어집니다. 이 계산기가 내는 CAGR로 시작값을 기간만큼 복리 성장시키면 정확히 종료값이 나옵니다.",
              "반대 방향의 계산이 필요하다면, 즉 시작값과 성장률로 미래 값을 구하고 싶다면 위 탭에서 복리 성장으로 전환하세요. 같은 수식을 반대로 푸는 계산입니다.",
            ],
          },
          {
            heading: "결과를 어떻게 읽을 것인가",
            body: [
              "CAGR은 과거를 요약하는 지표이지 미래를 보장하는 값이 아닙니다. 지난 3년 CAGR이 20%라는 사실이 내년에도 20% 성장한다는 뜻은 아닙니다. 특히 시작 시점이 유난히 낮았던 해라면 CAGR이 부풀려지므로, 시작·종료 연도를 한 해씩 옮겨 보면서 숫자가 크게 흔들리는지 확인하는 습관이 좋습니다.",
              "기간을 셀 때는 연도 개수가 아니라 구간 수를 넣어야 합니다. 2023년 말부터 2026년 말까지라면 연도는 네 개지만 기간은 3년입니다. 이 한 칸 차이로 CAGR이 눈에 띄게 달라집니다.",
            ],
          },
          {
            heading: "복리 성장과 미래값 예측은 CAGR의 역계산",
            body: [
              "'복리 성장'과 '성장 예측(미래값)'은 이름과 쓰는 맥락이 다를 뿐 계산은 동일하며, CAGR과 정반대 방향입니다. CAGR 탭이 시작·종료값에서 연율을 구한다면, 복리 성장 탭은 초기값과 연율에서 최종값 = 초기값 × (1 + 성장률/100)^기간 공식으로 미래 값을 구합니다. 초기 투자금 1,000만원이 매년 10%씩 복리로 늘면 5년 뒤 얼마인지 구하는 것과, 이번 달 사용자 5,000명이 매달 8%씩 성장하면 1년 뒤 몇 명일지 예측하는 것은 수식상 완전히 같은 문제입니다.",
              "그래서 '초기 값' 칸에 투자 원금을 넣으면 복리 최종값 계산이 되고, 현재 매출·사용자·트래픽 같은 비즈니스 지표를 넣으면 그대로 미래값을 내다보는 성장 예측이 됩니다.",
            ],
          },
          {
            heading: "복리와 단리의 차이",
            body: [
              "핵심은 각 기간의 성장이 원래 값이 아니라 '직전까지 누적된 값'에 적용된다는 점입니다. 단리라면 매 기간 같은 금액이 더해지지만, 복리는 늘어난 값에 다시 성장률이 붙어 시간이 지날수록 증가 속도가 빨라집니다. 기간이 길고 성장률이 높을수록 복리와 단리의 격차는 극적으로 벌어집니다.",
              "성장률에 음수를 넣으면 매 기간 일정 비율로 줄어드는 복리 감소를 계산합니다. 이탈률이 매달 붙는 사용자 수 감소나 감가 시나리오를 볼 때 유용합니다.",
            ],
          },
          {
            heading: "복리 성장 탭의 기간 단위와 활용",
            body: [
              "기간 단위는 성장률과 일치시키면 무엇이든 됩니다. 성장률이 월 기준이면 기간도 개월 수로, 연 기준이면 연수로 넣으세요. 같은 초기값이라도 성장률과 기간을 조금만 바꾸면 최종값이 크게 달라지므로, 낙관·기본·보수 시나리오를 각각 넣어 비교하면 계획의 폭을 가늠할 수 있습니다.",
              "미래 예측은 '성장률이 매 기간 일정하다'는 가정에 기반하므로, 성장률이 변동한다면 구간을 나눠 계산하세요.",
            ],
          },
        ],
        examples: [
          {
            title: "3년간 매출 성장을 연율로 환산",
            input: "시작 120,000,000 · 종료 210,000,000 · 기간 3년 (CAGR 탭)",
            result: "CAGR 약 20.5% (총 성장률 75%)",
            note: "\"3년간 75% 성장\"보다 \"연평균 20.5% 성장\"이 다른 기간의 사업과 비교하기 쉽습니다. 검산: 1.205를 세 번 곱하면 약 1.75가 됩니다.",
          },
          {
            title: "요동친 성과의 실제 연평균 구하기",
            input: "시작 100 · 종료 100 · 기간 2년, 1년 차 +100%·2년 차 −50% (CAGR 탭)",
            result: "CAGR 0%",
            note: "연도별 성장률의 산술평균은 +25%로 나오지만, 실제로는 제자리입니다. 성장률을 평균 낼 때 CAGR을 써야 하는 이유가 이 차이입니다.",
          },
          {
            title: "감소한 지표의 연평균 하락률",
            input: "시작 50,000 · 종료 32,000 · 기간 2년 (CAGR 탭)",
            result: "CAGR 약 −20%",
            note: "감소도 같은 수식으로 계산되며 음수 CAGR로 표시됩니다. 이탈률·해지 건수처럼 줄어드는 것이 목표인 지표에도 그대로 쓸 수 있습니다.",
          },
          {
            title: "연 12% 성장 가정으로 5년 뒤 매출 예측",
            input: "초기값 50,000,000 · 성장률 12% · 기간 5년 (복리 성장 탭)",
            result: "약 88,117,000 (총 증가 약 76%)",
            note: "단리로 계산하면 50,000,000 × (1 + 0.12 × 5) = 80,000,000입니다. 5년만 지나도 복리와 단리의 차이가 800만원 넘게 벌어집니다.",
          },
          {
            title: "사업계획서의 성장 시나리오 비교",
            input: "같은 초기값에 성장률 8% / 12% / 20%를 각각 입력 (복리 성장 탭)",
            result: "5년 뒤 약 73,466,000 / 88,117,000 / 124,416,000",
            note: "보수·기본·공격 세 가지 시나리오를 나란히 두면, 목표 숫자가 어느 가정에 기대고 있는지 바로 보입니다.",
          },
        ],
        limitations: [
          "시작값은 반드시 0보다 커야 합니다. 시작값이 0이거나 음수면 (종료÷시작) 자체가 성립하지 않아 CAGR을 정의할 수 없습니다.",
          "CAGR은 중간 경로를 전부 지운 값입니다. CAGR이 같은 두 사업도 하나는 꾸준히 성장했고 다른 하나는 한 해에 몰아서 성장했을 수 있으므로, 변동성 판단에는 쓸 수 없습니다.",
          "기간은 연도 개수가 아니라 구간 수입니다. 2023년 말 → 2026년 말은 3년이며, 4를 넣으면 두 탭 모두 결과가 실제와 달라집니다.",
          "복리 성장 탭은 성장률이 매 기간 동일하다고 가정합니다. 실제 사업은 시장 포화·경쟁 진입·계절성으로 성장률이 변하므로, 기간이 길어질수록 예측 오차가 급격히 커집니다. 5년을 넘는 예측은 참고용으로만 쓰세요.",
          "두 탭 모두 물가상승률·환율·세금을 반영하지 않은 명목 값입니다. 장기간 금액을 비교하거나 투자 수익을 볼 때는 실질 가치·실질 수익률로 따로 환산해야 합니다.",
        ],
      },
      en: {
        card: "Get CAGR from a start value, end value and years, or project a future value at a steady rate on the Compound Growth tab.",
        description:
          "Calculate CAGR and total growth from a start value, end value and number of years, or project a future value at a steady rate on the Compound Growth tab.",
        howItWorks: [
          "Calculation tab: CAGR to annualize past growth, Compound Growth to project a future value",
          "Start and end values: the first and last year's values in the same unit",
          "Number of years: the periods between the two values",
          "CAGR and total growth: the annual rate, alongside total growth and the final multiplier",
        ],
        aeo: {
          what: "A CAGR Calculator is a tool that works out the compound annual growth rate (CAGR) from a start value, an end value and the number of years. Its Compound Growth tab projects a future value from an initial value, a rate and periods, solving the same Final = Initial × (1 + Rate / 100) ^ Periods equation in the other direction.",
          who: "It is for investors, PMs, and business owners who need to compare multi-year growth across different time periods or asset sizes, or to project revenue and users under different growth scenarios.",
          how: "The CAGR tab uses CAGR = (End / Start) ^ (1 / Years) − 1. The Compound Growth tab uses Final Value = Initial × (1 + Rate / 100) ^ Periods.",
          why: "CAGR puts growth over different time spans on a common annual basis, and the same page lets you run that rate forward to test growth scenarios.",
        },
              guide: [
          {
            heading: "When you actually need CAGR",
            body: [
              "Say revenue went from 120M to 210M over three years. \"Grew 75%\" is true, but it cannot be compared with another business unit, because that one may have grown over five years or over two. Comparing growth across different time spans needs a common unit, and that unit is the compound annual growth rate.",
              "CAGR answers a single question: if this had grown by the same percentage every year, what percentage would that be? Even if all the growth landed in year one and year two was flat, CAGR flattens the path into one annual figure. That is why investment returns, market-size forecasts and business-plan assumptions are almost always stated as CAGR.",
            ],
          },
          {
            heading: "Why averaging the yearly rates gives the wrong answer",
            body: [
              "The most common mistake is adding up the annual growth rates and dividing by the number of years. With +100% in year one and −50% in year two, the arithmetic mean is +25%, but the value went 100 → 200 → 100 and ended exactly where it started. The true annual average is 0%.",
              "CAGR = (End ÷ Start) ^ (1 ÷ Years) − 1 solves this with multiplication. Growth compounds rather than adds, so the average has to be geometric to land on the real end value. Compounding the start value at this calculator's CAGR for the given number of years reproduces the end value exactly.",
              "If you need the reverse: a future value from a start value and a rate: switch to the Compound Growth tab above, which solves the same equation in the other direction.",
            ],
          },
          {
            heading: "How to read the result",
            body: [
              "CAGR summarizes the past; it does not promise the future. A 20% CAGR over the last three years does not mean next year will be 20%. It is especially inflated when the starting year happened to be unusually low, so it is worth shifting the start and end years by one and checking whether the number moves a lot.",
              "Count periods, not years. From the end of 2023 to the end of 2026 there are four calendar years but only three periods. That off-by-one changes the CAGR noticeably.",
            ],
          },
          {
            heading: "Compound growth and future projection are CAGR run in reverse",
            body: [
              "'Compound growth' and 'growth projection (future value)' differ only in name and context: the calculation is identical, and it runs the opposite direction from CAGR. Where the CAGR tab derives an annual rate from a start and end value, the Compound Growth tab derives a future value from an initial value and a rate: Final Value = Initial × (1 + Rate / 100) ^ Periods. Working out what an initial 10,000 becomes after growing 10% a year for five years, and projecting what this month's 5,000 users become after a year of 8% monthly growth, are the exact same problem in formula terms.",
              "So putting a principal amount in the initial value field makes it a compound final-value calculator, while putting in a current business metric: revenue, users, traffic: makes it a growth projection calculator that looks into the future.",
            ],
          },
          {
            heading: "Compound vs. simple growth",
            body: [
              "The key is that each period's growth applies to the accumulated total so far, not the original value. Simple growth adds the same amount each period, but compounding applies the rate to the grown value, so the increase accelerates over time. The longer the horizon and the higher the rate, the more dramatically compound and simple growth diverge.",
              "Enter a negative rate to model compound decline, where the value shrinks by a fixed percentage each period: useful for churn-driven user decline or depreciation scenarios.",
            ],
          },
          {
            heading: "Period units on the Compound Growth tab",
            body: [
              "Any period unit works as long as it matches the rate: use months if your rate is monthly, years if it's annual. Because the same starting value can end up very differently with small changes to rate or periods, entering optimistic, base, and conservative scenarios side by side helps you size the range of outcomes.",
              "A projection assumes a constant rate every period, so if growth varies, split the horizon into segments and calculate each.",
            ],
          },
        ],
        examples: [
          {
            title: "Turning three years of revenue growth into an annual rate",
            input: "Start 120,000,000 · End 210,000,000 · 3 years (CAGR tab)",
            result: "CAGR about 20.5% (total growth 75%)",
            note: "\"20.5% a year\" compares across time spans in a way that \"75% over three years\" cannot. Check it: multiply 1.205 by itself three times and you get roughly 1.75.",
          },
          {
            title: "Finding the real average behind a volatile run",
            input: "Start 100 · End 100 · 2 years, +100% then −50% (CAGR tab)",
            result: "CAGR 0%",
            note: "Averaging the yearly rates arithmetically gives +25%, yet nothing actually changed. That gap is exactly why growth rates should be averaged with CAGR.",
          },
          {
            title: "The annual rate of a metric that is shrinking",
            input: "Start 50,000 · End 32,000 · 2 years (CAGR tab)",
            result: "CAGR about −20%",
            note: "Declines use the same formula and come out as a negative CAGR, which works just as well for metrics like churn or cancellations where going down is the goal.",
          },
          {
            title: "Projecting revenue five years out at 12% a year",
            input: "Initial 50,000,000 · Rate 12% · 5 periods (Compound Growth tab)",
            result: "About 88,117,000 (roughly 76% total growth)",
            note: "Simple interest would give 50,000,000 × (1 + 0.12 × 5) = 80,000,000. Even at five years the compounding gap is over 8 million.",
          },
          {
            title: "Comparing growth scenarios in a business plan",
            input: "The same initial value at 8% / 12% / 20% (Compound Growth tab)",
            result: "About 73,466,000 / 88,117,000 / 124,416,000 after five periods",
            note: "Lining up conservative, base and aggressive cases makes it obvious which assumption your target number is leaning on.",
          },
        ],
        limitations: [
          "The start value must be greater than zero. With a start of zero or a negative start, End ÷ Start breaks down and CAGR is undefined.",
          "CAGR erases the path in between. Two businesses with identical CAGR may have grown steadily or in a single burst, so it says nothing about volatility.",
          "Years means the number of periods, not the number of calendar years. End of 2023 to end of 2026 is 3; entering 4 throws off both tabs.",
          "The Compound Growth tab assumes the same rate every period. Real businesses see growth change with saturation, new competitors and seasonality, so the error grows sharply the further out you project; treat anything beyond five periods as illustrative.",
          "Both tabs are nominal, with no inflation, currency or tax effects. Convert to a real rate separately when comparing money over long spans or evaluating investment returns.",
        ],
      },
    },
    faq: {
      ko: [
        { question: "CAGR이란 무엇인가요?", answer: "CAGR(Compound Annual Growth Rate)은 연평균 복리 성장률입니다. 시작값에서 종료값까지 매년 동일한 비율로 성장했다면 그 비율이 CAGR입니다." },
        { question: "CAGR과 단순 성장률의 차이는 무엇인가요?", answer: "단순(총) 성장률은 기간 전체의 변화를 한 숫자로 보여 주고, CAGR은 그 변화를 해마다 같은 비율로 복리 성장했다고 볼 때의 연 성장률로 바꿉니다. 기간이 다른 성장을 비교할 때는 CAGR이 맞습니다. 둘 다 시작 값과 종료 값만 쓰므로 중간 등락은 반영하지 않습니다." },
        { question: "CAGR과 복리 성장 탭은 어떻게 다른가요?", answer: "같은 관계식을 반대 방향으로 풉니다. CAGR 탭은 시작값과 종료값을 알 때 연율을 역산하고, 복리 성장 탭은 초기값과 연율을 알 때 미래 값을 구합니다. 알고 있는 것이 무엇이냐에 따라 탭을 고르면 됩니다." },
        { question: "복리 성장 탭으로 미래 예측(성장 시나리오)도 할 수 있나요?", answer: "네. '초기 값' 칸에 현재 매출·사용자 수 같은 지표를 넣으면 성장 예측이 되고, 성장률·기간을 여러 값으로 바꿔가며 낙관·기본·보수 시나리오를 비교할 수 있습니다." },
        { question: "탭을 바꾸면 입력했던 값이 사라지나요?", answer: "네. CAGR 탭은 시작 값·종료 값·기간을, 복리 성장 탭은 초기 값·성장률·기간을 받아 입력 칸 구성이 달라 칸을 비웁니다. 빠른 예시를 누르면 그 탭의 예시 값이 채워집니다." },
        { question: "입력한 숫자가 어딘가에 저장되나요?", answer: "아니요. 계산은 모두 이 기기 안에서 이루어지며, 입력한 숫자를 Kitfolio 서버로 보내거나 저장하지 않습니다. 사이트 방문 통계(Google Analytics)에도 입력한 숫자는 담기지 않습니다. 페이지를 닫거나 새로 고치면 칸이 비워집니다." },
      ],
      en: [
        { question: "What does CAGR mean?", answer: "CAGR stands for Compound Annual Growth Rate. It is the constant annual rate at which a value would have grown from the start value to the end value over a given number of years." },
        { question: "How is CAGR different from simple growth rate?", answer: "Simple (total) growth shows the whole period's change as one number; CAGR turns that change into the annual rate it would take if growth compounded evenly each year. Use CAGR to compare growth over different time spans. Both use only the start and end values, so neither reflects ups and downs in between." },
        { question: "How is the CAGR tab different from the Compound Growth tab?", answer: "They solve the same relationship in opposite directions. The CAGR tab derives an annual rate when you know a start and end value; the Compound Growth tab derives a future value when you know an initial value and a rate. Pick the tab based on what you already know." },
        { question: "Can I use the Compound Growth tab to project a future value or scenario?", answer: "Yes. Put a current metric like revenue or users in the initial value field to get a projection, and vary the rate and periods to compare optimistic, base, and conservative scenarios." },
        { question: "Does switching tabs clear the values I entered?", answer: "Yes. The CAGR tab takes a start value, end value and years, while the Compound Growth tab takes an initial value, rate and periods, so the fields are cleared. Tap a quick example to fill in that tab's sample values." },
        { question: "Are the numbers I enter saved anywhere?", answer: "No. Every calculation happens on this device, and the numbers you enter are not sent to Kitfolio or stored. The site uses visit statistics (Google Analytics), but the numbers you enter are not included. Closing or reloading the page clears the fields." },
      ],
    },
    og: {
      ko: { title: "CAGR 계산기", subtitle: "연평균 성장률(CAGR)과 몇 년 뒤 예상 값 계산" },
      en: { title: "CAGR Calculator", subtitle: "CAGR and compound growth projection in one place" },
    },
  },

  // ── 코드·웹 제작 (code-web) ────────────────────
  {
    slug: "json-formatter",
    layout: "ide",
    category: "code-web",
    actions: ["edit", "check"],
    searchTerms: {
      ko: ["JSON 정렬", "JSON 뷰어", "JSON 유효성 검사", "JSON 보기 좋게", "JSON 들여쓰기", "JSON 한 줄로 압축", "JSON 문법 오류 찾기"],
      en: ["json formatter", "json validator", "json viewer", "pretty print json", "minify json", "find json syntax error"],
    },
    verifiedAt: "2026-12-26",
    ready: true,
    indexable: true,
    name: { ko: "JSON 포매터", en: "JSON Formatter" },
    relatedTools: ["slack-timestamp-converter", "tailwind-palette-generator", "character-counter"],
    seo: {
      ko: {
        title: "JSON 정렬·유효성 검사 | 붙여 넣은 값은 기기 안에서만",
        description:
          "JSON을 들여쓰기와 색으로 정렬하고 문법 오류 위치를 알려 줍니다. 한 줄 압축도 되고, 붙여 넣은 값은 기기 밖으로 보내지 않습니다.",
        keywords: ["JSON 포매터", "JSON 정렬", "JSON 유효성 검사", "JSON 뷰어", "JSON 보기 좋게 정렬", "JSON beautify", "JSON validator", "JSON 압축"],
      },
      en: {
        title: "JSON Formatter & Validator | Your JSON Stays on Your Device",
        description:
          "Paste JSON to pretty-print it with indentation and colors, catch syntax errors, or minify it to one line. API responses with tokens stay on your device.",
        keywords: ["json formatter", "json beautifier", "json validator", "json viewer", "json pretty print", "format json online", "json minify"],
      },
    },
    content: {
      ko: {
        card: "붙여 넣은 JSON을 들여쓰기와 색으로 정렬하고, 문법 오류를 찾거나 한 줄로 압축합니다.",
        description:
          "JSON을 들여쓰기와 색으로 정렬하고 문법 오류 위치를 알려 줍니다. 한 줄 압축도 되고, 붙여 넣은 값은 기기 밖으로 보내지 않습니다.",
        howItWorks: ["포맷 · 압축: 정렬할지 한 줄로 줄일지 선택", "입력: 로그나 응답에서 복사한 JSON 붙여 넣기", "결과: 줄·키 수를 확인하고 복사"],
        aeo: {
          what: "JSON 포매터는 한 줄로 뭉친 JSON을 들여쓰기와 색으로 구분해 정렬하고, 문법이 틀린 곳을 알려 주는 도구입니다. 한 줄 압축(minify)도 할 수 있고, 붙여 넣은 내용은 이 기기 밖으로 보내지 않습니다.",
          who: "API 응답과 설정 파일을 다루는 개발자, 로그·데이터 페이로드를 확인해야 하는 PM과 데이터 작업자를 위한 도구입니다.",
          how: "입력 칸에 JSON을 붙여 넣으면 이 기기의 브라우저가 바로 읽어 정렬한 결과를 보여 줍니다. 문법 오류가 있으면 오류 내용과, 알 수 있는 경우 줄·열 위치를 토스트로 알려 주고, 들여쓰기 칸 수 변경과 한 줄 압축(minify)도 할 수 있습니다.",
          why: "붙여 넣은 내용이 이 기기 밖으로 나가지 않아 토큰이 든 응답도 정리할 수 있고, 설치나 가입 없이 페이지를 열면 바로 쓸 수 있기 때문입니다.",
        },
        guide: [
          {
            heading: "JSON 포매터는 언제 쓰나요?",
            body: [
              "JSON은 API가 데이터를 주고받는 표준 형식이지만, 실제로 마주치는 JSON은 한 줄로 길게 압축돼 있거나 들여쓰기가 뒤죽박죽인 경우가 많습니다. 이런 문자열은 눈으로 구조를 파악하기 어렵고, 어디서 중괄호가 닫히는지, 어떤 키가 어떤 값에 속하는지 알아보기 어렵습니다. JSON 포매터는 이렇게 뭉친 문자열을 계층에 맞춰 들여쓰고 키·값·문자열·숫자를 색으로 구분해, 데이터의 형태를 즉시 읽을 수 있게 정리합니다.",
              "가장 흔한 사용 상황은 API 응답 확인입니다. 브라우저 개발자 도구나 서버 로그에서 복사한 응답을 붙여넣으면 어떤 필드가 비어 있는지, 배열에 항목이 몇 개인지, 중첩된 객체가 어떻게 구성됐는지 바로 확인할 수 있습니다. 설정 파일(package.json, tsconfig.json 등)을 손보기 전 구조를 파악하거나, 동료가 채팅으로 보낸 한 줄짜리 JSON을 읽기 좋게 펼칠 때도 유용합니다.",
            ],
          },
          {
            heading: "포맷팅과 유효성 검사는 다릅니다",
            body: [
              "이 도구는 두 가지 일을 동시에 합니다. 하나는 보기 좋게 정리하는 포맷팅이고, 다른 하나는 문법이 올바른지 확인하는 유효성 검사입니다. JSON은 마지막 항목 뒤에 쉼표를 붙이거나(trailing comma), 키를 큰따옴표 없이 쓰거나, 작은따옴표로 문자열을 감싸면 규칙 위반입니다. 사람 눈에는 사소해 보여도 파서는 이런 실수에서 멈춥니다.",
              "유효하지 않은 JSON을 붙여 넣으면 브라우저가 알려 주는 오류 내용을 토스트로 보여 주고, 위치 정보가 있으면 줄·열로 바꿔 함께 표시합니다. 긴 페이로드에서 오타 하나를 찾을 때 어디부터 보면 되는지 알 수 있습니다. 오류 문구는 브라우저가 만든 영문이고, 브라우저에 따라 위치 없이 문제 부분 앞뒤 글자만 보여 주기도 합니다. 반대로 데이터 용량을 줄여야 할 때는 압축(minify) 기능으로 모든 공백과 줄바꿈을 제거해 한 줄로 만들 수 있습니다. 코드에 JSON을 인라인으로 넣거나 네트워크 전송량을 아껴야 할 때 쓰입니다.",
            ],
          },
          {
            heading: "토큰이 든 응답을 붙여 넣어도 되나요",
            body: [
              "JSON에는 토큰, 개인정보, 내부 식별자 같은 값이 자주 섞여 있습니다. 온라인 포매터 중에는 입력을 서버로 보내 처리하는 곳도 있어, 붙여 넣은 데이터가 다른 곳에 남을 수 있습니다. 이 JSON 포매터는 읽기·정렬·검사·압축을 모두 이 기기의 브라우저 안에서 하고, 붙여 넣은 내용을 어디로도 보내거나 저장하지 않습니다.",
              "그래서 사내 API 응답이나 인증 토큰이 든 데이터도 붙여 넣을 수 있고, 페이지를 연 뒤에는 인터넷 연결이 끊겨도 동작합니다. 사이트는 방문 통계(Google Analytics)를 쓰지만 붙여 넣은 내용은 담기지 않습니다.",
            ],
          },
          {
            heading: "정렬만 했는데 값이 달라지는 네 가지 경우",
            body: [
              "이 도구는 JSON을 한 번 읽은 뒤 다시 씁니다. 그래서 대부분은 공백만 바뀌지만, 네 가지는 값이나 순서가 달라집니다. {\"id\":9007199254740993,\"price\":1.10,\"b\":1,\"b\":2,\"10\":\"x\",\"2\":\"y\"} 를 넣으면 {\"2\":\"y\",\"10\":\"x\",\"id\":9007199254740992,\"price\":1.1,\"b\":2} 가 나옵니다.",
              "큰 정수는 끝자리가 바뀌고(…993이 …992), 1.10은 1.1이 되고, 같은 키가 두 번 나오면 마지막 값만 남고, 숫자로만 된 키는 작은 수부터 맨 앞에 옵니다. JSON 표준인 RFC 8259도 겹치는 키를 받는 프로그램의 동작은 예측할 수 없다고 적고, 숫자는 배정밀도 범위 안에서 주고받기를 권합니다.",
              "주문 번호처럼 자릿수가 긴 ID는 보내는 쪽에서 문자열(\"9007199254740993\")로 바꾸는 것이 안전합니다. 금액의 끝자리 0이나 겹친 키를 확인해야 한다면 정렬한 결과가 아니라 원문을 보세요.",
            ],
          },
        ],
              examples: [
          {
            title: "로그에서 복사한 한 줄짜리 API 응답 읽기",
            input: "{\"id\":1042,\"user\":{\"name\":\"김서연\",\"roles\":[\"admin\",\"editor\"]},\"active\":true}",
            result: "2칸 들여쓰기로 정리되어 user 객체와 roles 배열의 중첩 구조가 보입니다.",
            note: "터미널 로그나 브라우저 네트워크 탭에서 복사한 응답은 개행이 없어 눈으로 구조를 파악하기 어렵습니다. 붙여넣기만 하면 어떤 필드가 어느 깊이에 있는지 바로 보입니다.",
          },
          {
            title: "파싱이 실패하는데 원인을 못 찾을 때",
            input: "{\"name\":\"kitfolio\",\"tags\":[\"work\",\"tools\",]}",
            result: "배열 마지막 쉼표 근처를 가리키는 오류 메시지가 토스트로 표시됩니다. 문구와 위치 표시 방식은 브라우저마다 다릅니다.",
            note: "마지막 요소 뒤의 쉼표(trailing comma)는 JavaScript 객체 리터럴에서는 허용되지만 JSON 표준에서는 오류입니다. 손으로 편집한 설정 파일에서 가장 자주 나오는 실수라, 오류 위치만 알아도 대부분 바로 고칠 수 있습니다.",
          },
          {
            title: "커밋 전 설정 파일 들여쓰기 통일",
            input: "탭과 공백이 섞여 들여쓰기가 어긋난 package.json 조각",
            result: "전체가 같은 들여쓰기 폭으로 다시 출력되고, 글자로 된 키는 원래 순서를 유지합니다.",
            note: "package.json처럼 키가 글자이고 큰 숫자가 없는 파일이면 diff에는 공백 변경만 남습니다. 숫자로만 된 키나 겹친 키가 있으면 순서와 값이 달라질 수 있습니다.",
          },
        ],
        sources: [
          {
            label: "IETF · RFC 8259 The JavaScript Object Notation (JSON) Data Interchange Format (4절 객체 · 6절 숫자)",
            url: "https://www.rfc-editor.org/rfc/rfc8259.txt",
          },
        ],
        limitations: [
          "JSON5·JSONC 문법은 표준 JSON이 아니므로 오류로 처리됩니다. 주석(//, /* */), 따옴표 없는 키, 작은따옴표 문자열이 들어간 tsconfig.json 같은 파일은 해당 부분을 지운 뒤 넣어야 합니다.",
          "숫자는 JavaScript 표준대로 배정밀도 부동소수점으로 해석됩니다. 2^53(약 9,007조)을 넘는 정수 ID를 다룬다면 표시된 값이 원본과 다를 수 있으니 원문 문자열을 함께 확인하세요.",
          "전체 문서를 브라우저 메모리에서 한 번에 파싱합니다. 수십 MB 이상의 대용량 파일은 탭이 느려질 수 있어 필요한 부분만 잘라 넣는 편이 안전합니다.",
          "포맷팅과 유효성 검사만 합니다. 키 정렬, JSONPath 질의, 스키마 검증, 값 변환 같은 기능은 제공하지 않습니다.",
        ],
      },
      en: {
        card: "Pretty-print pasted JSON with indentation and colors, find syntax errors, or minify it to one line.",
        description:
          "Paste JSON to pretty-print it with indentation and colors, catch syntax errors, or minify it to one line. API responses with tokens stay on your device.",
        howItWorks: [
          "Format or Minify: choose readable lines or one line",
          "Input: paste JSON from a log or response",
          "Result: check line and key counts, then copy",
        ],
        aeo: {
          what: "JSON Formatter is a tool that pretty-prints minified JSON with indentation and colors and reports where the syntax is wrong. It can also minify JSON to one line, and what you paste stays on this device.",
          who: "It is for developers working with API responses and config files, and for PMs or data workers who need to inspect JSON logs and payloads.",
          how: "Paste JSON into the input and your browser parses it on this device and shows the formatted result. For a syntax error, a toast shows the error and, when available, the line and column. You can change the indent width or minify to one line.",
          why: "What you paste never leaves your device, so you can format responses that contain tokens, and the page works without an install or sign-up.",
        },
        guide: [
          {
            heading: "When do you use a JSON formatter?",
            body: [
              "JSON is the standard format APIs use to exchange data, but the JSON you actually encounter is often minified onto a single long line or indented inconsistently. Strings like that are hard to read: it's not obvious where a brace closes, which key owns which value, or how deeply objects are nested. A JSON formatter re-indents the string along its hierarchy and colors keys, values, strings, and numbers differently so the shape of the data becomes readable at a glance.",
              "The most common situation is inspecting an API response. Paste a response copied from your browser's dev tools or a server log and you can immediately see which fields are empty, how many items an array holds, and how nested objects are structured. It's just as useful for understanding a config file (package.json, tsconfig.json) before editing it, or for expanding a one-line JSON blob a teammate dropped into chat.",
            ],
          },
          {
            heading: "Formatting and validation are different",
            body: [
              "This tool does two jobs at once: it pretty-prints the data, and it checks that the syntax is valid. JSON forbids a trailing comma after the last item, requires keys to be wrapped in double quotes, and rejects strings wrapped in single quotes. These look trivial to a human, but a parser stops dead on any of them.",
              "When you paste invalid JSON, a toast shows the error your browser reports, converted to a line and column when the browser gives a position. That tells you where to start looking in a long payload. The message comes from the browser, and some browsers show only the characters around the problem instead of a position. When you need to shrink the data instead, the minify function strips every space and line break into a single line: handy for inlining JSON in code or trimming what you send over the network.",
            ],
          },
          {
            heading: "Can I paste a response that contains tokens?",
            body: [
              "JSON often carries tokens, personal data and internal identifiers. Some online formatters send your input to a server to process it, so pasted data can end up stored elsewhere. This JSON formatter parses, formats, validates and minifies in the browser on this device, and it does not send or save what you paste.",
              "So you can paste internal API responses or data with auth tokens, and once the page is open it keeps working without a connection. The site uses visit statistics (Google Analytics), but what you paste is not included.",
            ],
          },
          {
            heading: "Four cases where formatting changes the data",
            body: [
              "This tool reads the JSON once and writes it back. Usually only whitespace changes, but in four cases values or order change too. Paste {\"id\":9007199254740993,\"price\":1.10,\"b\":1,\"b\":2,\"10\":\"x\",\"2\":\"y\"} and you get {\"2\":\"y\",\"10\":\"x\",\"id\":9007199254740992,\"price\":1.1,\"b\":2}.",
              "Large integers can change in the last digit (…993 becomes …992), 1.10 becomes 1.1, a repeated key keeps only its last value, and keys made only of digits move to the front in ascending order. RFC 8259, the JSON standard, also says that behavior with repeated names is unpredictable and recommends staying within double precision for numbers.",
              "Long IDs such as order numbers are safer as strings (\"9007199254740993\") at the source. To check trailing zeros in an amount or a repeated key, look at the original text rather than the formatted result.",
            ],
          },
        ],
              examples: [
          {
            title: "Reading a one-line API response copied from a log",
            input: "{\"id\":1042,\"user\":{\"name\":\"Seoyeon Kim\",\"roles\":[\"admin\",\"editor\"]},\"active\":true}",
            result: "Two-space indentation shows how the user object and roles array are nested.",
            note: "Responses copied from a terminal log or the browser network tab have no line breaks, so the shape is hard to see. Pasting it shows immediately which field sits at which depth.",
          },
          {
            title: "Parsing fails and you can't find the cause",
            input: "{\"name\":\"kitfolio\",\"tags\":[\"work\",\"tools\",]}",
            result: "A toast shows an error pointing near the trailing comma in the array. The wording and position format depend on the browser.",
            note: "A trailing comma after the last element is legal in a JavaScript object literal but invalid in JSON. It is the most common mistake in hand-edited config files, and knowing the position is usually enough to fix it.",
          },
          {
            title: "Normalizing indentation before a commit",
            input: "A package.json fragment with mixed tabs and spaces",
            result: "Re-emitted with one consistent indent width; keys made of letters keep their order.",
            note: "For a file like package.json, with text keys and no very large numbers, the diff contains whitespace changes only. Digit-only or repeated keys can change order or values.",
          },
        ],
        sources: [
          {
            label: "IETF · RFC 8259 The JavaScript Object Notation (JSON) Data Interchange Format (sections 4 and 6)",
            url: "https://www.rfc-editor.org/rfc/rfc8259.txt",
          },
        ],
        limitations: [
          "JSON5 and JSONC are not standard JSON and are reported as errors. Files like tsconfig.json that contain comments (// or /* */), unquoted keys, or single-quoted strings need those parts removed first.",
          "Numbers are parsed as IEEE-754 doubles, exactly as JavaScript does. If you work with integer IDs above 2^53 (about 9.0 quadrillion), the displayed value may differ from the original, so check the raw string as well.",
          "The whole document is parsed in browser memory at once. Files of tens of megabytes or more can make the tab sluggish, so it is safer to paste only the section you need.",
          "It formats and validates only. There is no key sorting, JSONPath querying, schema validation, or value transformation.",
        ],
      },
    },
    faq: {
      ko: [
        {
          question: "붙여 넣은 JSON이 어딘가에 저장되나요?",
          answer:
            "아니요. 정렬·검사·압축은 이 기기의 브라우저 안에서 끝나고, 붙여 넣은 JSON은 어디로도 보내지 않고 저장하지도 않습니다. 사이트는 방문 통계(Google Analytics)를 쓰지만 붙여 넣은 내용은 담기지 않습니다.",
        },
        {
          question: "JSON 문법 오류는 어떻게 찾아주나요?",
          answer:
            "유효하지 않은 JSON을 붙여 넣으면 브라우저가 알려 주는 오류 내용을 토스트로 보여 주고, 위치 정보가 있으면 줄·열로 함께 표시합니다. 오류 문구는 영문이며 브라우저마다 다릅니다. 고치는 대로 다시 검사합니다.",
        },
        {
          question: "들여쓰기 간격을 바꾸거나 한 줄로 압축할 수 있나요?",
          answer:
            "툴바에서 2칸·4칸·탭 들여쓰기를 선택할 수 있고, 압축 버튼을 누르면 공백을 제거한 한 줄(minify) JSON으로 변환됩니다.",
        },
        {
          question: "어느 정도 크기의 JSON까지 처리할 수 있나요?",
          answer:
            "처리가 브라우저 메모리에서 이루어지므로 일반적인 수 MB 수준의 JSON은 문제없이 다룰 수 있습니다. 매우 큰 파일은 기기 성능에 따라 느려질 수 있습니다.",
        },
      ],
      en: [
        {
          question: "Is the JSON I paste saved anywhere?",
          answer:
            "No. Formatting, validation and minification happen in your browser on this device, and the JSON you paste is not sent or saved. The site uses visit statistics (Google Analytics), but your input is not included.",
        },
        {
          question: "How are syntax errors reported?",
          answer:
            "When you paste invalid JSON, a toast shows the error your browser reports, with the line and column when a position is available. The wording differs by browser. The JSON is checked again as you edit.",
        },
        {
          question: "Can I change the indentation or minify to one line?",
          answer:
            "Pick 2-space, 4-space or tab indentation from the toolbar, or press Minify to strip whitespace into a single-line JSON string.",
        },
        {
          question: "How large a JSON document can it handle?",
          answer:
            "Everything is processed in browser memory, so documents up to a few megabytes work fine. Very large files may slow down depending on your device.",
        },
      ],
    },
    og: {
      ko: {
        title: "JSON 포매터",
        subtitle: "JSON 정렬·오류 확인·압축, 붙여 넣은 값은 기기 안에서만",
      },
      en: {
        title: "JSON Formatter & Validator",
        subtitle: "Format, validate and minify JSON on your own device",
      },
    },
  },
  // 슬랙 메시지 빌더
  // 2026-10-20 추가. 기획: docs/plans/slack-message-builder.md
  {
    slug: "slack-message-builder",
    layout: "ide",
    category: "code-web",
    actions: ["generate", "convert"],
    searchTerms: {
      ko: ["슬랙 웹훅 메시지", "슬랙 블록킷", "슬랙 메시지 빌더", "슬랙 봇 메시지 만들기", "Block Kit JSON", "웹훅 메시지 코드"],
      en: ["slack block kit builder", "slack message builder", "slack webhook message", "build slack bot message", "block kit json", "slack webhook payload"],
    },
    ready: true,
    // 게이트 구조는 갖췄지만 배포 후 노출을 보고 승격한다.
    indexable: false,
    verifiedAt: SLACKMSG_VERIFIED_AT,
    name: { ko: "슬랙 메시지 빌더", en: "Slack Message Builder" },
    relatedTools: ["slack-timestamp-converter", "json-formatter", "kst-utc-converter"],
    seo: {
      ko: {
        title: "슬랙 웹훅 메시지 만들기 | Block Kit JSON·호출 코드까지",
        description:
          "슬랙 웹훅·봇 메시지를 블록으로 쓰면 미리보기와 Block Kit JSON을 만듭니다. curl·Node.js·Python 코드도 복사합니다.",
        keywords: [
          "슬랙 웹훅 메시지",
          "슬랙 메시지 빌더",
          "슬랙 봇 메시지 만들기",
          "슬랙 블록킷",
          "Block Kit 빌더",
          "슬랙 웹훅 메시지",
          "chat.postMessage 예제",
          "슬랙 mrkdwn",
          "슬랙 알림 메시지 포맷",
        ],
      },
      en: {
        title: "Slack Block Kit Builder | JSON with curl, Node.js, Python Code",
        description:
          "Build Slack webhook and bot messages from blocks, preview them, and copy Block Kit JSON with curl, Node.js or Python code. No token, nothing sent.",
        keywords: [
          "slack message builder",
          "slack block kit builder",
          "block kit json generator",
          "slack webhook message format",
          "chat.postMessage blocks example",
          "slack mrkdwn",
          "slack bot message json",
          "slack notification template",
        ],
      },
    },
    content: {
      ko: {
        card: "슬랙 웹훅·봇 메시지를 블록으로 쓰고, Block Kit JSON과 curl·Node.js·Python 호출 코드로 복사합니다.",
        description:
          "슬랙 웹훅·봇 메시지를 블록으로 쓰면 미리보기와 Block Kit JSON을 만듭니다. curl·Node.js·Python 코드도 복사합니다.",
        howItWorks: ["템플릿: 알림 구조로 시작하거나 빈 메시지에서 시작", "블록: 제목·텍스트·필드·버튼 추가", "미리보기와 코드 탭: 모양과 한도 경고 확인", "코드 복사: 채널 ID만 바꿔 실행"],
        aeo: {
          what: "슬랙 메시지 빌더는 블록으로 쓴 슬랙 웹훅·봇 메시지를 Block Kit JSON과 호출 코드로 바꿔 주는 도구입니다. 코드는 chat.postMessage(curl·Node.js·Python)와 Incoming Webhook 형식으로 나오고, 토큰은 환경 변수에서 읽습니다.",
          who: "배포·장애 알림 봇을 만드는 개발자, 릴리즈 노트·공지 봇을 운영하는 PM, 사내 자동화에 슬랙 알림을 붙이는 실무자를 위한 도구입니다.",
          how: "제목·텍스트·필드·버튼 같은 블록을 쌓고 툴바로 mrkdwn 서식을 넣으면, 블록마다 Block Kit 블록 하나로 직렬화하면서 특수 문자를 이스케이프하고 한도를 검사한 뒤 언어별 호출 코드에 그 페이로드를 넣어 줍니다.",
          why: "Block Kit JSON을 손으로 쓰다 생기는 따옴표·이스케이프 실수와 한도 초과 오류를 줄이고, 토큰을 이 페이지에 넣지 않고도 바로 붙여 넣을 수 있는 코드를 얻기 위해서입니다.",
        },
        guide: [
          {
            heading: "Block Kit은 블록을 쌓아 메시지를 만드는 형식입니다",
            body: [
              "슬랙 API로 보내는 메시지는 최상위 `text`와 `blocks` 배열로 이뤄집니다. `blocks`의 각 항목이 화면의 한 덩어리이며, 이 도구는 자주 쓰는 블록을 에디터 블록으로 하나씩 대응시켰습니다. 텍스트는 `section`, 제목은 `header`, 구분선은 `divider`, 두 칸 키·값은 `section`의 `fields`, 작은 회색 글씨는 `context`, 버튼 묶음은 `actions`, 텍스트 옆 버튼 하나는 `section`의 `accessory`가 됩니다.",
              "블록은 메시지당 50개까지 넣을 수 있고, 블록마다 글자 수 한도가 따로 있습니다. 섹션 텍스트는 3,000자, 필드는 10개·각 2,000자, 제목은 150자, 버튼 텍스트는 75자입니다. 한도를 넘으면 슬랙이 요청을 거부하므로, 이 도구는 해당 블록 옆과 출력 아래에 바로 표시합니다.",
            ],
          },
          {
            heading: "mrkdwn은 마크다운과 문법이 다릅니다",
            body: [
              "슬랙 메시지 서식인 mrkdwn에서 굵게는 `*텍스트*`(별표 하나), 기울임은 `_텍스트_`, 취소선은 `~텍스트~`입니다. 일반 마크다운처럼 `**굵게**`를 쓰면 별표가 그대로 보입니다. 링크는 `<https://example.com|표시 텍스트>`, 사용자 멘션은 `<@U0123456789>`, 채널은 `<#C0123456789>`처럼 꺾쇠로 감쌉니다. 목록 문법은 따로 없어 `•` 문자를 줄 앞에 넣습니다.",
              "꺾쇠가 특별한 뜻을 가지므로 본문의 `&`, `<`, `>`는 `&amp;`, `&lt;`, `&gt;`로 바꿔 보내야 합니다. 이 도구는 직접 입력한 문장의 특수 문자만 바꾸고, 툴바로 넣은 링크·멘션·날짜 토큰은 그대로 둡니다. 그래서 `a < b` 같은 문장과 `<@U0123456789>` 멘션이 한 텍스트 안에 있어도 둘 다 의도대로 보입니다.",
            ],
          },
          {
            heading: "chat.postMessage와 Incoming Webhook 중 무엇을 쓸까",
            body: [
              "chat.postMessage는 봇 토큰(`xoxb-`)으로 호출하며 `channel`에 채널 ID를 넣어 원하는 곳에 보냅니다. 응답으로 메시지의 `ts`를 받으므로 스레드 답글이나 메시지 수정으로 이어가기 좋습니다. Incoming Webhook은 앱 설정에서 만든 URL 하나로 정해진 채널에만 보내며, 채널·아이콘·이름을 바꿀 수 없는 대신 토큰 관리가 필요 없습니다.",
              "어느 쪽이든 토큰과 웹훅 URL은 비밀 값입니다. 이 도구의 코드는 `SLACK_BOT_TOKEN`과 `SLACK_WEBHOOK_URL` 환경 변수를 읽도록 만들어져 있고, 페이지에는 토큰 입력란이 없습니다. 실제 토큰을 브라우저 도구에 붙여넣는 습관을 만들지 않기 위해서입니다.",
            ],
          },
        ],
        examples: [
          {
            title: "배포 완료 알림",
            input: "제목 + 텍스트 + 필드 4칸(환경·버전·배포자·소요 시간) + 버튼 2개(변경 사항 링크 · 롤백)",
            result: "blocks 5개 · 대체 텍스트 \"v2.4.0 배포 완료 · production 환경에 배포되었습니다...\"",
            note: "링크 버튼은 `url`, 롤백 버튼은 `action_id`와 `value`를 가집니다. 롤백처럼 클릭을 처리해야 하는 버튼은 앱의 Interactivity 설정과 응답 서버가 따로 필요합니다.",
          },
          {
            title: "장애 알림에 담당자 멘션",
            input: "텍스트에 `<!here>`와 `<@U0123456789>` 삽입 + 대시보드 링크 버튼(accessory)",
            result: "section.text 에 토큰이 이스케이프되지 않고 그대로 들어감",
            note: "멘션은 이름이 아니라 멤버 ID로 써야 알림이 갑니다. 슬랙 프로필의 \"멤버 ID 복사\"로 ID를 얻을 수 있습니다.",
          },
          {
            title: "본문에 비교 기호가 있는 문장",
            input: "텍스트 \"p95 > 3s & 오류율 < 1%\"",
            result: "\"p95 &gt; 3s &amp; 오류율 &lt; 1%\" 로 직렬화",
            note: "이스케이프하지 않으면 슬랙이 `<` 뒤를 링크·멘션 토큰으로 읽으려다 문장 일부가 사라질 수 있습니다.",
          },
        ],
        limitations: [
          "메시지 모양과 코드만 만들고 실제로 보내지는 않습니다. 브라우저에서 토큰으로 API를 부르면 토큰이 노출되므로 발송 기능은 넣지 않았습니다.",
          "버튼 클릭을 처리하려면 앱의 Interactivity 설정과 요청을 받을 서버가 필요합니다. 링크 버튼도 클릭 시 상호작용 요청이 발생합니다.",
          "멘션·채널은 이름을 ID로 바꾸지 못합니다. API를 호출하지 않으므로 멤버 ID·채널 ID를 직접 넣어야 합니다.",
          "미리보기는 구조 확인용 근사치입니다. 실제 모양은 데스크톱·모바일 클라이언트와 테마에 따라 다르므로 최종 확인은 공식 Block Kit Builder나 테스트 채널에서 하세요.",
          "셀렉트 메뉴·날짜 선택기 같은 버튼 외 인터랙티브 요소, 모달·App Home, rich_text 블록 출력, 기존 JSON 불러오기는 지원하지 않습니다.",
          "이미지는 공개 URL만 쓸 수 있습니다. 미리보기는 그 URL에서 이미지를 직접 불러옵니다.",
        ],
        sources: SLACKMSG_SOURCES.map((x) => ({ label: x.label.ko, url: x.url })),
      },
      en: {
        card: "Build Slack webhook and bot messages from blocks, then copy Block Kit JSON and curl, Node.js or Python code.",
        description:
          "Build Slack webhook and bot messages from blocks, preview them, and copy Block Kit JSON with curl, Node.js or Python code. No token, nothing sent.",
        howItWorks: ["Templates: start from a notification layout or a blank message", "Blocks: add headers, text, fields and buttons", "Preview and code tabs: check the layout and limit warnings", "Copy code: change the channel ID and run it"],
        aeo: {
          what: "Slack Message Builder is a tool that turns Slack webhook and bot messages built from blocks into Block Kit JSON and call code. The code covers chat.postMessage (curl, Node.js, Python) and incoming webhooks, and reads the token from an environment variable.",
          who: "It is for developers building deploy and incident alert bots, PMs running release note and announcement bots, and anyone adding Slack notifications to internal automation.",
          how: "You stack blocks such as headers, text, fields and buttons and add mrkdwn formatting from a toolbar. Each block is serialized to one Block Kit block with special characters escaped and limits checked, and the payload is placed into call code for each language.",
          why: "It avoids the quoting, escaping and limit errors that come from writing Block Kit JSON by hand, and gives you code you can paste right away without putting a token into this page.",
        },
        guide: [
          {
            heading: "Block Kit builds a message from stacked blocks",
            body: [
              "A message sent through the Slack API has a top-level `text` and a `blocks` array. Each item in `blocks` is one visual chunk, and this tool maps the common ones to editor blocks: text is a `section`, a header is `header`, a rule is `divider`, two-column key-value pairs are `section` `fields`, small grey text is `context`, a row of buttons is `actions`, and a single button beside text is a `section` `accessory`.",
              "A message can hold up to 50 blocks, and each block has its own character limits: 3,000 for section text, 10 fields of 2,000 characters each, 150 for a header and 75 for button text. Slack rejects requests that go over, so the tool flags the block right away and lists the problem under the output.",
            ],
          },
          {
            heading: "mrkdwn is not Markdown",
            body: [
              "In mrkdwn, Slack's message format, bold is `*text*` with a single asterisk, italic is `_text_` and strikethrough is `~text~`. Writing `**bold**` as in Markdown shows the asterisks. Links are wrapped in angle brackets as `<https://example.com|label>`, user mentions as `<@U0123456789>` and channels as `<#C0123456789>`. There is no list syntax, so put a `•` at the start of each line.",
              "Because angle brackets have meaning, `&`, `<` and `>` in your text must be sent as `&amp;`, `&lt;` and `&gt;`. The tool escapes only the characters you typed and leaves link, mention and date tokens from the toolbar alone, so a sentence like `a < b` and a `<@U0123456789>` mention can sit in the same text and both render as intended.",
            ],
          },
          {
            heading: "chat.postMessage or an incoming webhook?",
            body: [
              "chat.postMessage is called with a bot token (`xoxb-`) and takes a channel ID in `channel`, so you can post anywhere the bot has access. It returns the message `ts`, which you need for thread replies and later edits. An incoming webhook is a single URL created in the app settings that posts to one fixed channel. You cannot change its channel, icon or name, but there is no token to manage.",
              "Both the token and the webhook URL are secrets. The generated code reads them from the `SLACK_BOT_TOKEN` and `SLACK_WEBHOOK_URL` environment variables, and the page has no token field, so you never get into the habit of pasting real tokens into a browser tool.",
            ],
          },
        ],
        examples: [
          {
            title: "Deploy notification",
            input: "Header + text + 4 fields (environment, version, deployed by, duration) + 2 buttons (changes link, roll back)",
            result: "5 blocks · fallback text \"v2.4.0 deployed · Deployed to production...\"",
            note: "The link button has a `url`, and the roll back button has an `action_id` and `value`. Buttons whose clicks you handle need Interactivity enabled in the app and a server to receive the request.",
          },
          {
            title: "Incident alert that mentions the on-call engineer",
            input: "`<!here>` and `<@U0123456789>` in the text + dashboard link button as an accessory",
            result: "The tokens go into section.text as is, without escaping",
            note: "Mentions need the member ID, not the display name, to notify anyone. Use \"Copy member ID\" in the Slack profile to get it.",
          },
          {
            title: "A sentence with comparison signs",
            input: "Text \"p95 > 3s & error rate < 1%\"",
            result: "Serialized as \"p95 &gt; 3s &amp; error rate &lt; 1%\"",
            note: "Without escaping, Slack tries to read what follows `<` as a link or mention token and part of the sentence can disappear.",
          },
        ],
        limitations: [
          "The tool builds the message and code but does not send anything. Calling the API from a browser with a token would expose it, so sending is left out on purpose.",
          "Handling button clicks requires Interactivity in your app and a server to receive requests. Link buttons also trigger an interaction request when clicked.",
          "Mentions and channels cannot be looked up by name. The tool makes no API calls, so enter member IDs and channel IDs yourself.",
          "The preview is an approximation for checking structure. Real rendering differs between desktop and mobile clients and themes, so do a final check in the official Block Kit Builder or a test channel.",
          "Interactive elements other than buttons (select menus, date pickers), modals and App Home, rich_text block output, and importing existing JSON are not supported.",
          "Images must use a public URL. The preview loads the image directly from that URL.",
        ],
        sources: SLACKMSG_SOURCES.map((x) => ({ label: x.label.en, url: x.url })),
      },
    },
    faq: {
      ko: [
        {
          question: "슬랙 웹훅으로 보내는 메시지 형식은 어떻게 되나요?",
          answer:
            "JSON 본문에 최상위 `text`와 `blocks` 배열을 넣어 웹훅 URL로 POST 합니다. Webhook 탭의 curl 코드가 그 형식 그대로이며, 웹훅은 채널이 정해져 있어 `channel` 값을 넣지 않습니다.",
        },
        {
          question: "blocks가 있는데 text(대체 텍스트)도 꼭 넣어야 하나요?",
          answer:
            "넣는 편이 좋습니다. 블록이 있으면 화면에는 블록이 보이지만 푸시 알림·잠금 화면·스크린 리더는 `text`를 씁니다. 이 도구는 제목과 첫 텍스트로 자동 생성하고, 직접 고칠 수도 있습니다.",
        },
        {
          question: "**굵게** 를 썼는데 별표가 그대로 보여요.",
          answer:
            "슬랙 mrkdwn의 굵게는 별표 하나인 `*굵게*`입니다. 툴바의 B 버튼이나 Ctrl/Cmd + B를 쓰면 올바른 문법으로 감싸 줍니다.",
        },
        {
          question: "사용자를 멘션하려면 어떻게 하나요?",
          answer:
            "`<@멤버ID>` 형식으로 넣어야 알림이 갑니다. 툴바의 @ 버튼을 누르면 자리표시 ID가 선택된 상태로 들어가니, 슬랙 프로필의 \"멤버 ID 복사\"로 얻은 값으로 바꿔 넣으세요. 이름(@홍길동)으로는 멘션되지 않습니다.",
        },
        {
          question: "버튼을 눌렀는데 아무 일도 일어나지 않아요.",
          answer:
            "버튼 클릭은 앱의 Interactivity 설정에 등록한 서버로 요청이 갑니다. 이 도구는 메시지 모양만 만들기 때문에 클릭을 처리하는 서버는 따로 구현해야 합니다. 링크 버튼은 서버 없이도 링크를 엽니다.",
        },
        {
          question: "작성한 메시지가 어딘가에 저장되거나 슬랙으로 보내지나요?",
          answer:
            "아니요. 작성·미리보기·코드 생성은 이 기기의 브라우저 안에서 끝나고, 메시지를 저장하거나 슬랙으로 보내지 않습니다. 토큰 입력란이 없고 생성한 코드는 환경 변수에서 토큰을 읽습니다. 예외는 두 가지입니다. 이미지 블록의 미리보기는 적은 URL에서 이미지를 직접 불러오고, Block Kit Builder 링크를 누르면 블록 JSON이 주소에 담겨 Slack 사이트가 열립니다. 사이트는 방문 통계(Google Analytics)를 쓰지만 작성한 내용은 담기지 않습니다.",
        },
      ],
      en: [
        {
          question: "What is the message format for a Slack incoming webhook?",
          answer:
            "POST a JSON body with a top-level `text` and a `blocks` array to the webhook URL. The curl code in the Webhook tab uses exactly that format, and it has no `channel` because a webhook is tied to one channel.",
        },
        {
          question: "Do I still need text (fallback text) if I send blocks?",
          answer:
            "You should include it. With blocks, the message shows the blocks, but push notifications, lock screens and screen readers use `text`. The tool generates it from the header and first text, and you can edit it.",
        },
        {
          question: "I wrote **bold** and the asterisks show up. Why?",
          answer:
            "Bold in Slack mrkdwn uses a single asterisk: `*bold*`. The B button in the toolbar or Ctrl/Cmd + B wraps text with the right syntax.",
        },
        {
          question: "How do I mention a user?",
          answer:
            "Use `<@MEMBER_ID>` so the person is notified. The @ button inserts a placeholder ID already selected, so replace it with the value from \"Copy member ID\" in their Slack profile. A display name like @jane does not mention anyone.",
        },
        {
          question: "I clicked a button and nothing happened.",
          answer:
            "Button clicks are sent to the server registered in your app's Interactivity settings. This tool only builds the message, so you need to implement the server that handles clicks. Link buttons open their link without a server.",
        },
        {
          question: "Is my message saved anywhere or sent to Slack?",
          answer:
            "No. Writing, previewing and generating code happen in your browser on this device, and the message is not saved or sent to Slack. There is no token field, and the generated code reads the token from an environment variable. Two exceptions: the image block preview loads the image from the URL you enter, and the Block Kit Builder link opens the Slack site with the block JSON in the address. The site uses visit statistics (Google Analytics), but what you write is not included.",
        },
      ],
    },
    og: {
      ko: {
        title: "슬랙 메시지 빌더",
        subtitle: "웹훅·봇 메시지를 블록으로 쓰고 Block Kit JSON과 호출 코드로 복사",
      },
      en: {
        title: "Slack Message Builder",
        subtitle: "Build a message from blocks, copy Block Kit JSON and call code",
      },
    },
  },
  // CSS 단위 변환기
  // 2026-09: rem/em/vw/percent/ms 다섯 개 단위 변환기를 이 한 엔트리로 통합.
  // 구 URL(각 /*-to-px, /ms-to-s)은 next.config.js 301로 이 URL의 ?mode=로 연결한다.
  {
    slug: "css-unit-converter",
    layout: "card",
    category: "code-web",
    actions: ["convert"],
    searchTerms: {
      ko: ["px rem 변환", "rem px 계산", "px to rem", "rem을 px로", "px를 rem으로", "em px 변환", "vw 계산"],
      en: ["px to rem", "rem to px", "em to px", "vw to px"],
    },
    ready: true,
    indexable: true,
    name: { ko: "CSS 단위 변환기", en: "CSS Unit Converter" },
    relatedTools: ["tailwind-palette-generator", "css-gradient", "json-formatter"],
    seo: {
      ko: {
        title: "px rem 변환기 | 루트 폰트 크기 바꿔 계산, em·vw·%까지",
        description:
          "px와 rem을 서로 변환합니다. 루트 폰트 크기를 프로젝트 값으로 바꿔 계산하고 em·vw·%·ms도 탭에서 환산합니다.",
        keywords: ["css 단위 변환기", "rem to px", "em to px", "vw to px", "ms to s", "px to rem", "px rem 변환", "rem px 계산", "px to rem 변환"],
      },
      en: {
        title: "PX to REM Converter | Custom Root Size, plus em, vw and %",
        description:
          "Convert px to rem and rem to px using your own root font size. Tabs on the same page also convert em, vw and % to px, and ms to seconds.",
        keywords: ["css unit converter", "rem to px", "em to px", "vw to px", "ms to s", "px to rem", "px to rem converter", "rem to px converter"],
      },
    },
    content: {
      ko: {
        card: "px와 rem을 서로 바꾸고, 탭을 바꿔 em·vw·%·ms도 변환합니다.",
        description:
          "px와 rem을 서로 변환합니다. 루트 폰트 크기를 프로젝트 값으로 바꿔 계산하고 em·vw·%·ms도 탭에서 환산합니다.",
        howItWorks: [
          "단위 탭: 바꿀 단위 쌍 선택",
          "값: 변환할 값 입력, 방향 전환으로 반대 방향 계산",
          "기준값: 루트·부모 폰트 크기나 너비 입력",
          "결과: 변환된 값 복사",
        ],
        aeo: {
          what: "CSS 단위 변환기는 px와 rem을 루트 폰트 크기에 맞춰 서로 바꾸고, em·vw·%·ms도 같은 화면에서 변환하는 도구입니다. em은 부모 폰트 크기, vw는 뷰포트 너비, %는 부모 너비를 기준으로 계산합니다.",
          who: "반응형 레이아웃과 애니메이션을 다루며 상대 단위와 절대 단위를 자주 오가는 프론트엔드 개발자와 UI 디자이너를 위한 도구입니다.",
          how: "상단 탭에서 변환할 단위를 고르고 값과 기준값(루트 폰트 크기, 부모 폰트 크기, 뷰포트 너비 등)을 입력하면 바로 결과를 보여 줍니다. 방향 전환 버튼으로 px → rem처럼 반대 방향도 계산합니다.",
          why: "단위마다 따로 계산기를 찾아다니지 않고 한 페이지에서 다섯 가지 CSS 단위를 전부 변환할 수 있어 반응형 작업의 반복 계산을 줄여줍니다.",
        },
        guide: [
          {
            heading: "다섯 개 CSS 단위를 왜 한 곳에 모았나",
            body: [
              "CSS에는 화면 크기·부모 요소·루트 요소에 따라 실제 크기가 달라지는 상대 단위가 여러 개 있습니다. rem과 em은 폰트 크기를, vw는 뷰포트 너비를, 퍼센트는 부모 요소의 너비를, ms는 애니메이션·트랜지션의 지속 시간을 기준으로 합니다. 다섯 단위 모두 '기준값 × 배율 = 절대값(px 또는 초)'이라는 같은 형태의 계산이지만, 기준값이 무엇인지는 매번 다릅니다.",
              "실무에서는 디자인 시안이 px로 오고 구현은 상대 단위로 하는 경우가 많아, 이 다섯 단위와 px 사이를 하루에도 여러 번 오가게 됩니다. 단위마다 다른 페이지를 열어 계산하는 대신, 탭을 눌러 같은 화면에서 바로 전환할 수 있게 모았습니다.",
            ],
          },
          {
            heading: "rem ↔ px: 루트 폰트 크기가 기준",
            body: [
              "rem(root em)은 HTML 루트 요소의 폰트 크기를 기준으로 합니다. 계산식은 px = rem × 루트 폰트 크기입니다. 기본값 16px 기준으로 1rem = 16px이지만, html { font-size: 62.5% }처럼 루트를 바꾼 프로젝트에서는 값이 달라지므로 루트 폰트 크기 입력을 실제 프로젝트 값과 맞춰야 합니다.",
              "사용자가 브라우저 기본 글자 크기를 키우면 rem으로 잡은 값도 함께 커져 접근성에 유리합니다. 폰트 크기·여백처럼 화면 전체와 함께 스케일되어야 하는 값에 주로 씁니다.",
            ],
          },
          {
            heading: "em ↔ px: 부모 폰트 크기가 기준, 중첩되면 누적",
            body: [
              "em의 계산식은 rem과 같은 px = em × 부모 폰트 크기지만, 기준이 루트가 아니라 해당 요소가 상속받은 부모의 폰트 크기입니다. em으로 폰트 크기를 지정한 요소 안에 또 em을 쓰면 배율이 곱해져 누적되므로, 여러 단계 중첩된 값을 확인할 때는 실제 부모 크기를 정확히 입력해야 합니다.",
              "버튼 padding처럼 '이 요소가 자기 폰트 크기에 비례해 커지길' 원할 때는 em이, 화면 전체 기준의 예측 가능한 값이 필요할 때는 rem이 더 적합합니다.",
            ],
          },
          {
            heading: "vw ↔ px: 뷰포트 너비가 기준",
            body: [
              "vw(viewport width)는 계산식이 px = vw × 뷰포트 너비 ÷ 100으로, 브라우저 창(뷰포트) 전체 너비의 1%를 1vw로 봅니다. 반응형 히어로 타이틀이나 화면 너비에 정비례해 커지는 요소에 자주 쓰입니다.",
              "뷰포트 너비 입력값을 실제 확인하려는 화면 크기(모바일 390px, 데스크톱 1440px 등)로 바꾸면 그 브레이크포인트에서 몇 px이 되는지 바로 알 수 있습니다.",
            ],
          },
          {
            heading: "% ↔ px: 부모 요소의 계산된 너비가 기준",
            body: [
              "퍼센트는 px = % × 부모 너비 ÷ 100으로 계산되며, 여기서 부모 너비는 CSS 선언값이 아니라 브라우저가 실제로 계산한(computed) 값입니다. 부모가 유동적인 레이아웃(flex·grid)에 속해 있다면 이 값 자체가 화면 크기에 따라 달라진다는 점을 기억하세요.",
              "고정폭 컨테이너 안에서 요소 너비를 퍼센트로 설계할 때, 특정 화면 크기에서 실제 몇 px이 되는지 미리 확인하는 용도로 씁니다.",
            ],
          },
          {
            heading: "ms ↔ s: 애니메이션·트랜지션 지속 시간",
            body: [
              "ms와 s는 단순 비례식(1s = 1000ms)이라 기준값 입력이 필요 없습니다. CSS의 transition-duration, animation-duration은 두 단위 모두 허용하므로, 디자인 스펙에 적힌 밀리초 값을 코드에 초 단위로 옮기거나 그 반대로 확인할 때 씁니다.",
              "단위 변환일 뿐이며, 실제 체감 속도는 easing 함수와 애니메이션 대상에 따라 달라진다는 점은 별도로 고려해야 합니다.",
            ],
          },
        ],
        examples: [
          {
            title: "디자인 시안의 px 값을 rem으로 옮기기",
            input: "24px, 루트 폰트 크기 16px",
            result: "1.5rem",
            note: "디자인 도구는 보통 px 값을 주지만 접근성을 지키려면 폰트·여백은 rem으로 구현하는 편이 좋습니다. 루트 폰트 크기를 한 번 맞춰 두면 시안의 값만 바꿔 가며 차례로 확인할 수 있습니다.",
          },
          {
            title: "중첩된 요소의 em 값을 실제 px로 확인하기",
            input: "0.75em, 부모 폰트 크기 20px",
            result: "15px",
            note: "부모 요소의 font-size가 이미 확대·축소된 상태라면 em 값만 보고는 실제 크기를 가늠하기 어렵습니다. 부모의 계산된 폰트 크기를 입력해야 정확한 px 값이 나옵니다.",
          },
          {
            title: "반응형 히어로 타이틀이 화면별로 몇 px인지 확인하기",
            input: "5vw, 뷰포트 너비 1440px",
            result: "72px",
            note: "뷰포트 너비를 390px(모바일)로 바꾸면 같은 5vw가 19.5px이 됩니다. vw로 폰트 크기를 스케일할 때 최소·최대 크기를 벗어나지 않는지 여러 화면 너비에서 확인하는 용도로 씁니다.",
          },
          {
            title: "고정폭 컨테이너 안에서 퍼센트 너비를 px로 환산하기",
            input: "75%, 부모 너비 1200px",
            result: "900px",
            note: "그리드 컬럼이나 사이드바 너비를 퍼센트로 설계했을 때, 특정 브레이크포인트에서 실제 몇 px이 되는지 미리 확인해 다른 고정폭 요소와 나란히 배치할 수 있는지 가늠할 수 있습니다.",
          },
          {
            title: "디자인 스펙의 트랜지션 시간을 CSS 값으로 옮기기",
            input: "300ms",
            result: "0.3s",
            note: "디자인 스펙 문서는 밀리초로, 코드베이스는 초 단위 관례를 쓰는 경우가 섞여 있습니다. transition-duration에 어느 쪽을 적어도 동작은 같으므로 팀 컨벤션에 맞는 쪽으로 바꿔 적으면 됩니다.",
          },
        ],
        limitations: [
          "rem은 루트(html) 요소, em은 부모 요소의 폰트 크기를 기준으로 합니다. em이 여러 단계 중첩되면 배율이 곱해져 누적되므로, 중첩이 깊은 경우 실제 계산값을 개발자 도구에서 함께 확인하세요.",
          "미디어 쿼리 안의 rem·em은 요소의 font-size가 아니라 브라우저 기본 글꼴 크기를 기준으로 해석됩니다. html에 font-size: 10px를 선언했더라도 @media (min-width: 40rem)은 여전히 16px 기준(640px)에 가깝게 동작합니다.",
          "100vw는 세로 스크롤바 너비까지 포함한 뷰포트 전체 너비를 기준으로 하므로, 세로 스크롤바가 있는 페이지에서는 100vw 요소가 콘텐츠 영역보다 살짝 넓어져 가로 스크롤이 생길 수 있습니다.",
          "퍼센트 변환에 쓰는 부모 너비는 CSS 선언값이 아니라 실제 렌더링된 계산값입니다. 유동적인 flex·grid 레이아웃에서는 이 값 자체가 화면 크기·형제 요소 수에 따라 달라지므로, 입력한 부모 너비는 그 순간의 스냅샷으로만 보세요.",
          "border-width처럼 소수점 px가 기기 픽셀에 정확히 떨어지지 않는 속성은 브라우저가 렌더링 시 반올림합니다. 계산기의 값과 개발자 도구에 찍히는 실제 값이 0.5px 정도 다를 수 있습니다.",
        ],
      },
      en: {
        card: "Convert px and rem both ways, and switch tabs for em, vw, % and ms.",
        description:
          "Convert px to rem and rem to px using your own root font size. Tabs on the same page also convert em, vw and % to px, and ms to seconds.",
        howItWorks: [
          "Unit tabs: pick the unit pair",
          "Value: enter the value, and Swap to reverse the direction",
          "Base value: enter the root or parent font size, or a width",
          "Result: copy the converted value",
        ],
        aeo: {
          what: "CSS Unit Converter is a tool that converts px and rem both ways using your root font size, and also converts em, vw, % and ms on the same page. em uses the parent font size, vw the viewport width and % the parent width.",
          who: "It is for front-end developers and UI designers who work with responsive layouts and animations and constantly move between relative and absolute units.",
          how: "Pick a unit pair from the tabs above, enter a value and its base (root font size, parent font size, viewport width, and so on), and the result appears at once. Use Swap to reverse the direction, for example px to rem.",
          why: "Instead of hunting down a separate converter for each unit, you get all five CSS unit conversions on one page, cutting down the repeated math in responsive work.",
        },
        guide: [
          {
            heading: "Why five CSS units live on one page",
            body: [
              "CSS has several relative units whose actual size depends on the screen, the parent element, or the root element. rem and em are relative to a font size, vw to the viewport width, percent to the parent's width, and ms to how long an animation or transition runs. All five reduce to the same shape of math, base value times a multiplier equals an absolute value (px or seconds), but what counts as the base changes every time.",
              "In practice, designs arrive in px while implementation uses relative units, so you move between these five units and px many times a day. Instead of opening a different page for each unit, this page keeps them one tab-click away on the same screen.",
            ],
          },
          {
            heading: "rem to px: relative to the root font size",
            body: [
              "rem (root em) is relative to the HTML root element's font size. The formula is px = rem x root font size. At the default 16px, 1rem = 16px, but a project that changes the root (e.g. html { font-size: 62.5% }) shifts that, so set the root font size input to match your actual project.",
              "When a visitor increases their browser's default text size, values sized in rem grow with it, which helps accessibility. rem is the usual choice for font sizes and spacing that should scale with the whole page.",
            ],
          },
          {
            heading: "em to px: relative to the parent font size, and it compounds when nested",
            body: [
              "em uses the same formula as rem, px = em x parent font size, but the base is the font size the element inherits from its parent, not the root. Using em inside an element that already sets its own font size in em multiplies the ratios together, so when you check a value nested several levels deep, enter the real parent size for an accurate result.",
              "em suits a single element that should scale in proportion to its own font size, like button padding; rem suits values that need to scale predictably against the whole page.",
            ],
          },
          {
            heading: "vw to px: relative to the viewport width",
            body: [
              "vw (viewport width) uses px = vw x viewport width / 100: 1vw is 1% of the browser window's full width. It shows up often in responsive hero titles and elements meant to scale directly with screen width.",
              "Set the viewport width input to the screen size you actually want to check, mobile at 390px, desktop at 1440px, and so on, to see how many pixels that value becomes at that breakpoint.",
            ],
          },
          {
            heading: "Percent to px: relative to the parent's computed width",
            body: [
              "Percent uses px = % x parent width / 100, where the parent width is the browser's actual computed value, not whatever the CSS declares. If the parent sits in a fluid layout (flex or grid), remember that this base value itself changes with the screen size.",
              "It is useful for checking, ahead of time, how many pixels a percentage-based width becomes inside a fixed-width container at a specific screen size.",
            ],
          },
          {
            heading: "ms to s: animation and transition duration",
            body: [
              "ms and s are a plain ratio (1s = 1000ms), so no base value is needed. CSS's transition-duration and animation-duration both accept either unit, so this is for moving a millisecond value from a design spec into seconds in code, or checking it the other way.",
              "This only converts the unit; how fast an animation actually feels still depends on its easing function and what it's animating, which is a separate consideration.",
            ],
          },
        ],
        examples: [
          {
            title: "Porting a px value from a design file to rem",
            input: "24px with a 16px root font size",
            result: "1.5rem",
            note: "Design tools usually hand you px, but font sizes and spacing are better implemented in rem for accessibility. Set the root font size once, then change the value to check each number in the design.",
          },
          {
            title: "Checking the real px value of a nested em",
            input: "0.75em with a 20px parent font size",
            result: "15px",
            note: "If the parent element's font-size has already been scaled up or down, the em value alone doesn't tell you the real size. Enter the parent's computed font size to get an accurate px value.",
          },
          {
            title: "Checking how many px a responsive hero title becomes at different sizes",
            input: "5vw with a 1440px viewport",
            result: "72px",
            note: "Change the viewport width to 390px (mobile) and the same 5vw becomes 19.5px. This is for checking, across several screen widths, that a font size scaled with vw stays within its intended min and max.",
          },
          {
            title: "Converting a percentage width to px inside a fixed-width container",
            input: "75% with a 1200px parent",
            result: "900px",
            note: "When a grid column or sidebar width is designed as a percentage, this checks how many pixels it becomes at a specific breakpoint, so you can tell whether it will line up with other fixed-width elements.",
          },
          {
            title: "Moving a spec's transition duration into a CSS value",
            input: "300ms",
            result: "0.3s",
            note: "Design specs are often written in milliseconds while a codebase's convention is seconds, or the reverse. transition-duration behaves the same either way, so use whichever matches your team's convention.",
          },
        ],
        limitations: [
          "rem is relative to the root (html) element's font size, em to the parent's. When em is nested several levels deep, the ratios multiply and compound, so for deeply nested cases check the actual computed value in DevTools too.",
          "Inside media queries, rem and em resolve against the browser's default font size, not an element's font-size. Even with html { font-size: 10px } declared, @media (min-width: 40rem) still behaves close to the 16px-based value (640px).",
          "100vw is the full viewport width including the vertical scrollbar, so on a page with a vertical scrollbar a 100vw element can end up slightly wider than the content area and cause horizontal scrolling.",
          "The parent width used for percent conversion is the actual rendered, computed value, not whatever the CSS declares. In a fluid flex or grid layout that value itself shifts with screen size and sibling count, so treat the parent width you enter as a snapshot of one moment.",
          "For properties like border-width, where a fractional px doesn't land evenly on a device pixel, the browser rounds it when rendering. The converter's value and what DevTools reports can differ by around half a pixel.",
        ],
      },
    },
    faq: {
      ko: [
        {
          question: "다섯 개 단위를 각각 다른 페이지에서 찾아야 하나요?",
          answer:
            "아니요. 상단 탭에서 rem·em·vw·%·ms 중 원하는 단위를 누르면 같은 페이지 안에서 바로 전환됩니다. URL은 ?mode= 쿼리로 현재 선택한 단위를 반영하지만, 검색 색인용 대표 URL(canonical)은 항상 /css-unit-converter 하나입니다.",
        },
        {
          question: "탭을 누르면 입력했던 값이 사라지나요?",
          answer:
            "네, 단위를 바꾸면 그 단위의 기본값으로 초기화됩니다. 단위마다 기준값의 의미(루트 폰트 크기, 부모 폰트 크기, 뷰포트 너비 등)가 달라 이전 값을 그대로 이어 쓰면 오히려 혼동을 줄 수 있기 때문입니다.",
        },
        {
          question: "rem과 em 중 어떤 걸 써야 하나요?",
          answer:
            "화면 전체 기준으로 예측 가능하게 스케일되길 원하면 rem을, 버튼처럼 특정 요소가 자기 폰트 크기에 비례해 커지길 원하면 em을 쓰는 경우가 많습니다. 다만 이는 관례일 뿐 정해진 규칙은 아닙니다.",
        },
        {
          question: "100vw인데 왜 페이지에 가로 스크롤이 생기나요?",
          answer:
            "세로 스크롤바가 있는 브라우저에서 100vw는 스크롤바 너비를 포함한 값이라, 실제 콘텐츠 영역보다 넓어질 수 있습니다. 요소 너비를 100%로 바꾸거나 box-sizing과 overflow 설정을 함께 확인하세요.",
        },
        {
          question: "입력한 값이 어딘가에 저장되나요?",
          answer: "아니요. 변환은 이 기기의 브라우저 안에서 끝나고, 입력한 값은 어디로도 보내지 않고 저장하지도 않습니다. 탭을 바꾸면 주소의 ?mode= 만 바뀝니다. 사이트는 방문 통계(Google Analytics)를 쓰지만 입력한 값은 담기지 않습니다.",
        },
      ],
      en: [
        {
          question: "Do I need to visit a different page for each of the five units?",
          answer:
            "No. Click rem, em, vw, %, or ms in the tabs above and it switches instantly on the same page. The URL reflects the current unit via a ?mode= query, but the canonical URL used for search indexing is always the single /en/css-unit-converter.",
        },
        {
          question: "Does switching tabs clear the value I entered?",
          answer:
            "Yes, switching units resets the fields to that unit's default. Each unit's base value means something different (root font size, parent font size, viewport width, and so on), so carrying over the previous value would likely cause confusion instead of helping.",
        },
        {
          question: "Should I use rem or em?",
          answer:
            "rem is common when you want predictable scaling relative to the whole page; em is common when a specific element, like button padding, should scale in proportion to its own font size. These are conventions, not hard rules.",
        },
        {
          question: "Why does my page get horizontal scroll even though I used 100vw?",
          answer:
            "In a browser with a vertical scrollbar, 100vw includes the scrollbar's width, so it can end up wider than the actual content area. Try width: 100% instead, or check your box-sizing and overflow settings.",
        },
        {
          question: "Are the values I enter saved anywhere?",
          answer: "No. Conversion happens in your browser on this device, and the values you enter are not sent or saved. Switching tabs only changes ?mode= in the address. The site uses visit statistics (Google Analytics), but your input is not included.",
        },
      ],
    },
    og: {
      ko: { title: "CSS 단위 변환기", subtitle: "px ↔ rem, 루트 폰트 크기를 바꿔 계산하고 em·vw·%·ms까지" },
      en: { title: "CSS Unit Converter", subtitle: "px to rem with your root size, plus em, vw, % and ms" },
    },
  },
  {
    slug: "css-gradient",
    layout: "canvas",
    category: "code-web",
    actions: ["generate"],
    searchTerms: {
      ko: ["CSS 그라데이션", "그라데이션 만들기", "그라데이션 코드", "배경 그라데이션", "CSS 그라디언트", "linear gradient"],
      en: ["css gradient generator", "linear gradient", "make background gradient", "css gradient code"],
    },
    ready: true,
    indexable: true,
    name: { ko: "CSS 그라데이션 생성기", en: "CSS Gradient Generator" },
    relatedTools: ["tailwind-palette-generator", "character-counter", "json-formatter"],
    seo: {
      ko: {
        title: "CSS 그라데이션 생성기 | 정지점 끌어 맞추고 코드 복사",
        description:
          "CSS 그라데이션을 미리보기로 보며 만들고 background 코드를 복사합니다. linear·radial·conic과 정지점을 고릅니다.",
        keywords: ["CSS 그라데이션", "그라데이션 만들기", "그라데이션 코드", "CSS 그라데이션 생성기", "배경 그라데이션", "linear gradient", "CSS 그라디언트", "gradient generator"],
      },
      en: {
        title: "CSS Gradient Generator | Linear, Radial and Conic",
        description:
          "Build a CSS gradient by eye and copy the background code. Pick linear, radial or conic, drag the angle and stops, and the preview and CSS update together.",
        keywords: ["css gradient generator", "linear gradient", "conic gradient", "radial gradient generator", "conic gradient generator", "css background gradient"],
      },
    },
    content: {
      ko: {
        card: "linear·radial·conic 그라데이션을 미리보기로 만들고 CSS 코드를 복사합니다.",
        description:
          "CSS 그라데이션을 미리보기로 보며 만들고 background 코드를 복사합니다. linear·radial·conic과 정지점을 고릅니다.",
        howItWorks: ["타입: linear·radial·conic 선택", "각도 · 중심 위치: 방향과 중심 조절", "색상 정지점: 끌어서 위치를 옮기고 색 고르기", "CSS 복사: background 선언 복사"],
        aeo: {
          what: "CSS 그라데이션 생성기는 linear·radial·conic 그라데이션을 미리보기로 보며 만들고 background CSS 코드로 복사하는 도구입니다. 각도·중심 위치와 색상 정지점을 끌어서 조절합니다.",
          who: "웹사이트 배경·버튼·배너를 만드는 디자이너와 프론트엔드 개발자를 위한 도구입니다.",
          how: "타입과 각도를 고르고 트랙에서 색상 정지점을 드래그하면 미리보기가 실시간으로 갱신되고, 결과 CSS를 바로 복사할 수 있습니다.",
          why: "그라데이션 문법을 외울 필요 없이 눈으로 확인하며 만들 수 있어 시안 작업과 코드 작성이 모두 빨라집니다.",
        },
        guide: [
          {
            heading: "세 가지 그라데이션 타입",
            body: [
              "CSS 그라데이션은 크게 세 종류입니다. linear-gradient는 지정한 각도를 따라 색이 직선으로 번지는 가장 흔한 형태로, 버튼·배경·히어로 섹션에 두루 쓰입니다. radial-gradient는 한 점에서 바깥으로 퍼지는 원형으로 은은한 조명 효과나 스포트라이트 느낌을 낼 때 좋고, conic-gradient는 중심을 축으로 각도에 따라 색이 도는 원뿔형으로 파이 차트나 컬러 휠 같은 표현에 적합합니다.",
              "이 도구에서는 타입을 바꿀 때마다 조절 가능한 옵션(각도, 중심 위치 등)이 함께 바뀌고, 미리보기가 실시간으로 갱신됩니다. 세 타입을 바꿔 보며 어떤 형태가 원하는 느낌에 가까운지 눈으로 비교해 보세요.",
            ],
          },
          {
            heading: "색상 정지점으로 분위기 만들기",
            body: [
              "그라데이션의 인상은 색상 정지점(color stop)의 개수와 위치에서 결정됩니다. 두 색만 잇는 2정지점 그라데이션은 차분해 보이고, 정지점을 여러 개 두면 색이 많은 배경이 됩니다. 정지점 위치를 한쪽으로 몰면 색 전환이 급해지고, 고르게 벌리면 전환이 완만해집니다.",
              "자연스러운 그라데이션을 만드는 요령은 명도뿐 아니라 색상(hue)도 함께 조금씩 옮기는 것입니다. 같은 색의 밝기만 바꾸면 칙칙해 보이기 쉬우므로, 인접한 색상 쪽으로 조금 옮기면 덜 탁해 보입니다.",
            ],
          },
          {
            heading: "복사한 CSS를 바로 쓰기",
            body: [
              "완성된 그라데이션은 background 속성에 그대로 넣을 수 있는 CSS 코드로 복사됩니다. 별도의 이미지 파일이 아니라 코드이기 때문에 화면 크기에 따라 깨지지 않고, 용량 부담도 없으며, 나중에 색만 살짝 바꾸기도 쉽습니다.",
              "linear·radial 그라데이션은 모든 모던 브라우저에서 동작하고 conic-gradient도 최신 브라우저에서 폭넓게 지원됩니다. 이 페이지는 만든 그라데이션을 저장하지 않습니다. 만든 그라데이션을 보관하고 싶다면 생성된 CSS 코드를 복사해 두면 됩니다. 같은 코드를 다시 붙여넣으면 언제든 동일한 결과를 재현할 수 있습니다.",
            ],
          },
        ],
              examples: [
          {
            title: "히어로 섹션 배경용 부드러운 대각선 그라데이션",
            input: "linear · 135deg · #69A5E3 → #0F1B45, 정지점 2개",
            result: "background: linear-gradient(135deg, #69A5E3 0%, #0F1B45 100%);",
            note: "두 색의 명도 차가 작을수록 배경으로 쓰기 편합니다. 명도 차가 크면 그 위에 올라가는 텍스트의 대비가 위치마다 달라져 가독성이 떨어집니다.",
          },
          {
            title: "카드 한쪽에서 퍼지는 원형 하이라이트",
            input: "radial · 중심 30% 20% · #C3DBF4 → #69A5E3, 정지점 2개",
            result: "background: radial-gradient(circle at 30% 20%, #C3DBF4 0%, #69A5E3 100%);",
            note: "중심을 모서리 쪽으로 옮기면 빛이 한쪽에서 들어오는 듯한 배경이 됩니다. 이미지 위에 겹칠 반투명 오버레이는 이 도구가 HEX 색만 다루므로, 복사한 코드의 색을 rgba()로 직접 바꿔 만드세요.",
          },
          {
            title: "원형 진행률 느낌의 conic 그라데이션",
            input: "conic · 각도 0° · 중심 50% 50% · #69A5E3 0% → #C3DBF4 100%",
            result: "background: conic-gradient(from 0deg at 50% 50%, #69A5E3 0%, #C3DBF4 100%);",
            note: "conic에서 정지점의 %는 한 바퀴에 대한 비율입니다(25% = 90°). border-radius: 50%와 함께 쓰면 라이브러리 없이 원형 그래픽을 만들 수 있습니다.",
          },
        ],
        limitations: [
          "생성되는 코드는 표준 CSS 문법입니다. -webkit- 같은 벤더 프리픽스는 붙이지 않으므로, 아주 오래된 브라우저를 지원해야 한다면 별도로 추가하세요.",
          "conic-gradient는 Internet Explorer와 구형 모바일 브라우저에서 동작하지 않습니다. 폴백이 필요하면 background-color를 먼저 선언한 뒤 그라데이션을 덮어쓰세요.",
          "색은 HEX(#RRGGBB)로만 넣을 수 있어 투명도(rgba·알파)가 있는 색은 만들 수 없습니다. 투명한 오버레이가 필요하면 복사한 코드의 색을 직접 바꾸세요.",
          "정지점 끌기와 각도 다이얼은 마우스로 조작합니다. 터치 화면에서는 정지점의 % 위치와 각도 슬라이더를 쓰세요.",
          "그라데이션은 sRGB 색공간에서 보간됩니다. 보색에 가까운 두 색을 이으면 중간에 탁한 회색 구간이 생길 수 있는데, 이때는 중간 정지점을 하나 추가해 경로를 지정하는 편이 낫습니다.",
          "미리보기는 화면 표시용입니다. 인쇄물이나 색 프로파일이 다른 디스플레이에서는 같은 코드라도 다르게 보일 수 있습니다.",
        ],
      },
      en: {
        card: "Build linear, radial and conic gradients with a live preview and copy the CSS.",
        description:
          "Build a CSS gradient by eye and copy the background code. Pick linear, radial or conic, drag the angle and stops, and the preview and CSS update together.",
        howItWorks: ["Type: choose linear, radial or conic", "Angle or center: set the direction and center", "Color stops: drag to move them and pick colors", "Copy the CSS: copy the background declaration"],
        aeo: {
          what: "CSS Gradient Generator is a tool that builds linear, radial and conic gradients with a live preview and copies them as background CSS. You drag the angle, center and color stops to adjust them.",
          who: "It is for designers and front-end developers building website backgrounds, buttons and banners.",
          how: "Pick a type and angle, drag color stops on the track, watch the live preview update, then copy the resulting CSS.",
          why: "You can build gradients by eye without memorizing the syntax, speeding up both mockups and code.",
        },
        guide: [
          {
            heading: "Understanding the three gradient types",
            body: [
              "CSS gradients come in three kinds. linear-gradient spreads color in a straight line along an angle you set: the most common form, used for buttons, backgrounds, and hero sections. radial-gradient radiates outward from a point, great for soft lighting or a spotlight effect, and conic-gradient rotates color around a center by angle, well suited to pie charts and color wheels.",
              "In this tool, switching the type also switches the options you can adjust (angle, center position, and so on), and the preview updates live. The fastest way to choose is to flip between the three types and compare by eye which shape is closest to the feel you want.",
            ],
          },
          {
            heading: "Setting the mood with color stops",
            body: [
              "A gradient's character comes from the number and placement of its color stops. A two-stop gradient between two colors looks calm, while several stops give a more colorful background. Bunching the stops to one side makes the color transition abrupt; spreading them evenly makes it gradual.",
              "The trick to a natural-looking gradient is to shift the hue a little, not just the brightness. Changing only the lightness of a single color tends to look muddy, so nudging toward an adjacent hue keeps it from looking dull.",
            ],
          },
          {
            heading: "Putting the copied CSS to work",
            body: [
              "The finished gradient copies out as CSS you can drop straight into a background property. Because it's code rather than an image file, it never pixelates at different screen sizes, adds no file weight, and is easy to re-tint later.",
              "Linear and radial gradients work in every modern browser, and conic-gradient is widely supported in current ones. This page does not save your gradient, so copy the generated CSS to keep it. The same code reproduces the exact result any time.",
            ],
          },
        ],
              examples: [
          {
            title: "A soft diagonal gradient for a hero background",
            input: "linear · 135deg · #69A5E3 → #0F1B45, two stops",
            result: "background: linear-gradient(135deg, #69A5E3 0%, #0F1B45 100%);",
            note: "The smaller the lightness gap between the two colors, the easier the gradient is to use as a background. A large gap makes text contrast vary across the surface and hurts readability.",
          },
          {
            title: "A round highlight spreading from one corner of a card",
            input: "radial · center 30% 20% · #C3DBF4 → #69A5E3, two stops",
            result: "background: radial-gradient(circle at 30% 20%, #C3DBF4 0%, #69A5E3 100%);",
            note: "Moving the center toward a corner makes light seem to come from one side. For a semi-transparent overlay on an image, change the colors in the copied code to rgba() yourself, because this tool works with HEX colors only.",
          },
          {
            title: "A conic gradient for a circular progress look",
            input: "conic · angle 0° · center 50% 50% · #69A5E3 0% → #C3DBF4 100%",
            result: "background: conic-gradient(from 0deg at 50% 50%, #69A5E3 0%, #C3DBF4 100%);",
            note: "In a conic gradient, a stop's % is a share of the full turn (25% = 90°). Combined with border-radius: 50% it gives a circular graphic without a charting library.",
          },
        ],
        limitations: [
          "The generated code is standard CSS. Vendor prefixes such as -webkit- are not added, so add them yourself if you must support very old browsers.",
          "conic-gradient does not work in Internet Explorer or older mobile browsers. If you need a fallback, declare a background-color first and let the gradient override it.",
          "Colors are entered as HEX (#RRGGBB) only, so colors with transparency (rgba or alpha) cannot be made here. For a transparent overlay, edit the colors in the copied code.",
          "Dragging stops and the angle dial use the mouse. On a touch screen, type the stop's % position and use the angle slider.",
          "Gradients interpolate in the sRGB color space. Blending two near-complementary colors can produce a muddy grey band in the middle; adding an intermediate stop to steer the path usually fixes it.",
          "The preview is for on-screen use. The same code can look different in print or on a display with a different color profile.",
        ],
      },
    },
    faq: {
      ko: [
        {
          question: "어떤 그라데이션 타입을 지원하나요?",
          answer:
            "linear(선형)·radial(원형)·conic(원뿔형) 세 가지 타입을 지원합니다. 타입을 바꾸면 각도·중심 위치 등 조절할 수 있는 옵션이 함께 바뀝니다.",
        },
        {
          question: "색상 정지점은 어떻게 추가하고 옮기나요?",
          answer:
            "그라데이션 트랙의 빈 곳을 클릭하거나 ‘정지점 추가’ 버튼을 누르면 추가됩니다. 정지점을 드래그해 위치를 옮길 수 있고, HEX 색상값과 % 위치를 직접 입력할 수도 있습니다.",
        },
        {
          question: "복사한 CSS는 모든 브라우저에서 동작하나요?",
          answer:
            "linear·radial 그라데이션은 모든 모던 브라우저에서 동작합니다. conic-gradient도 최신 브라우저에서 폭넓게 지원되지만, 매우 오래된 브라우저에서는 표시되지 않을 수 있습니다.",
        },
        {
          question: "만든 그라데이션을 저장할 수 있나요?",
          answer:
            "이 페이지는 만든 그라데이션을 저장하지 않아 새로고침하면 기본값으로 돌아갑니다. 생성된 CSS 코드를 복사해 프로젝트나 메모에 보관하세요. 코드를 다시 붙여 넣는 기능은 없으니, 다시 고칠 때는 코드의 색과 % 값을 보고 정지점을 맞추세요.",
        },
      ],
      en: [
        {
          question: "Which gradient types are supported?",
          answer:
            "Linear, radial and conic gradients are all supported. Switching the type also switches the available options such as angle and center position.",
        },
        {
          question: "How do I add and move color stops?",
          answer:
            "Click an empty spot on the gradient track or press “Add stop”. Drag a stop to reposition it, or type an exact HEX value and % position directly.",
        },
        {
          question: "Will the copied CSS work in every browser?",
          answer:
            "Linear and radial gradients work in all modern browsers. conic-gradient is also widely supported in current browsers, though very old ones may not render it.",
        },
        {
          question: "Can I save a gradient I made?",
          answer:
            "This page does not save it, so a reload returns to the default. Copy the generated CSS into your project or notes. There is no way to paste code back in, so to edit it later, set the stops from the colors and % values in the code.",
        },
      ],
    },
    og: {
      ko: {
        title: "CSS 그라데이션 생성기",
        subtitle: "linear·radial·conic 그라데이션을 보며 만들고 CSS 복사",
      },
      en: {
        title: "CSS Gradient Generator",
        subtitle: "Build linear, radial and conic gradients, then copy the CSS",
      },
    },
  },
  {
    slug: "tailwind-palette-generator",
    layout: "canvas",
    category: "code-web",
    actions: ["generate"],
    searchTerms: {
      ko: ["Tailwind 팔레트", "테일윈드 컬러", "브랜드 색 팔레트", "Tailwind 색상 단계 만들기"],
      en: ["tailwind color generator", "tailwind palette generator", "tailwind color palette generator", "tailwind v4 palette generator", "brand color palette", "tailwind color shades"],
    },
    ready: true,
    indexable: true,
    name: { ko: "Tailwind 팔레트 생성기", en: "Tailwind Palette" },
    relatedTools: ["css-gradient", "json-formatter", "character-counter"],
    seo: {
      ko: {
        title: "Tailwind 컬러 팔레트 생성기 | HEX로 50~950 단계",
        description:
          "HEX 하나로 Tailwind용 50~950 11단계 팔레트를 만듭니다. OKLCH 명도로 밝기를 고르게 나누고 v4 코드로 복사합니다.",
        keywords: ["Tailwind 팔레트 생성기", "Tailwind 색상 생성", "11단계 색상 팔레트", "테일윈드 컬러", "tailwind color generator", "tailwind 색상 팔레트"],
      },
      en: {
        title: "Tailwind Color Generator | 50-950 Shades via OKLCH, v4 @theme",
        description:
          "Turn one HEX into an 11-shade Tailwind palette (50-950) spaced by OKLCH lightness, keeping your color. Copy as v4 @theme, v3 config or CSS variables.",
        keywords: ["tailwind color palette generator", "tailwind palette generator", "tailwind color shades", "11 color palette", "tailwind color generator", "tailwind v4 colors", "tailwind custom color palette"],
      },
    },
    content: {
      ko: {
        card: "베이스 HEX 하나로 Tailwind용 50~950 11단계 팔레트를 만들고 코드로 복사합니다.",
        description:
          "HEX 하나로 Tailwind용 50~950 11단계 팔레트를 만듭니다. OKLCH 명도로 밝기를 고르게 나누고 v4 코드로 복사합니다.",
        howItWorks: ["베이스 색상 · 이름: 브랜드 HEX와 코드에 쓸 이름 입력", "팔레트 (50~950): 단계 확인, 스와치를 눌러 HEX 복사", "코드 형식: v4 @theme·v3 config·CSS 변수 중 선택", "코드: 전체를 복사해 설정 파일에 붙이기"],
        aeo: {
          what: "Tailwind 팔레트 생성기는 베이스 HEX 하나로 Tailwind CSS용 50~950 11단계 팔레트를 만드는 도구입니다. 단계는 OKLCH 명도로 나누고, 입력한 색은 가장 가까운 단계에 그대로 둡니다.",
          who: "Tailwind CSS로 작업하는 프론트엔드 개발자와, 디자인 토큰·컬러 스케일을 정의해야 하는 디자이너를 위한 도구입니다.",
          how: "베이스 HEX를 입력하면 OKLCH 명도 스케일을 따라 50부터 950까지 색이 생성되고, 결과를 스와치 클릭으로 복사하거나 Tailwind config·@theme·CSS 변수 코드로 복사합니다.",
          why: "색상 단계를 손으로 맞출 필요 없이 일관된 명암 스케일을 즉시 얻을 수 있어, 디자인 시스템과 테마 토큰 작업이 빨라집니다.",
        },
              guide: [
          {
            heading: "브랜드 컬러 하나에서 11단계를 만들어야 하는 이유",
            body: [
              "Tailwind로 UI를 만들면 색 하나로는 부족합니다. 버튼 기본 상태에 600, 호버에 700, 눌린 상태에 800, 배경 강조에 50이나 100, 테두리에 200: 이런 식으로 같은 계열 안에서 최소 대여섯 단계가 필요합니다. 그런데 디자인 가이드에서 받는 건 대개 브랜드 컬러 HEX 하나뿐입니다.",
              "손으로 만들려면 HSL의 명도만 균등하게 조정하는 방식을 쓰기 쉬운데, 이렇게 하면 노랑 계열은 중간 단계가 탁해지고 파랑 계열은 어두운 쪽이 뭉개집니다. 사람 눈이 색상마다 밝기를 다르게 느끼기 때문입니다.",
            ],
          },
          {
            heading: "OKLCH로 계산하는 이유",
            body: [
              "이 생성기는 입력한 HEX를 OKLCH 색공간으로 변환한 뒤 단계를 만듭니다. OKLCH는 밝기(L)가 사람이 실제로 느끼는 밝기와 거의 일치하도록 설계된 색공간이라, 같은 L 값이면 노랑이든 파랑이든 비슷한 밝기로 보입니다. 덕분에 색상 계열이 달라도 500은 500끼리, 700은 700끼리 대비가 비슷하게 맞습니다.",
              "먼저 입력한 색의 밝기를 보고 11단계 중 어디에 해당하는지 찾아 그 자리에 고정합니다. 브랜드 컬러가 팔레트 어딘가에 원본 그대로 남아야 하기 때문입니다. 그다음 나머지 단계의 밝기와 채도를 채우되, 색역을 벗어나는 조합은 표현 가능한 범위 안으로 당겨 넣습니다.",
            ],
          },
          {
            heading: "만든 팔레트를 코드에 넣기",
            body: [
              "Tailwind v4는 CSS의 @theme 블록에 --color-{이름}-{단계} 형태로 토큰을 선언합니다. v3라면 tailwind.config.js의 theme.extend.colors에 객체로 넣습니다. 두 형식 모두 복사할 수 있으므로 프로젝트 버전에 맞는 쪽을 고르면 됩니다.",
              "팔레트를 넣은 뒤에는 실제 조합으로 대비를 확인하세요. 본문 텍스트는 배경 대비 4.5:1, 큰 텍스트와 UI 요소는 3:1이 WCAG AA 기준입니다. 경험적으로 흰 배경에는 600 이상, 어두운 배경에는 300 이하가 안전한 출발점이지만, 노랑·연두 계열은 이보다 더 어두운 단계가 필요합니다.",
            ],
          },
        ],
        examples: [
          {
            title: "브랜드 블루로 전체 팔레트 만들기",
            input: "#69A5E3",
            result: "50부터 950까지 11단계가 생성되고, 입력한 색은 명도가 가장 가까운 400에 원본 그대로 들어갑니다 (50은 #F4F8FD, 950은 #00142B).",
            note: "생성 후 자기 브랜드 컬러가 팔레트 안에 그대로 있는지 확인하세요. 있어야 기존 디자인 자산과 색이 어긋나지 않습니다.",
          },
          {
            title: "밝은 파스텔 색을 입력했을 때",
            input: "#A5C9EE (연한 하늘색)",
            result: "입력 색이 300 부근에 배치되고, 600~950 구간이 새로 만들어짐",
            note: "밝은 색을 넣으면 어두운 단계가 전부 새로 생성됩니다. 이 구간이 실제 텍스트·버튼에 쓰이므로 대비를 반드시 확인하세요.",
          },
          {
            title: "Tailwind v4 프로젝트에 적용",
            input: "색상 이름을 brand로 두고 Tailwind v4 형식 복사",
            result: "--color-brand-50 … --color-brand-950 토큰 선언 블록",
            note: "globals.css의 @theme 블록에 붙여 넣으면 bg-brand-600, text-brand-900 같은 클래스가 바로 동작합니다.",
          },
        ],
        limitations: [
          "생성된 팔레트는 출발점이지 최종안이 아닙니다. 실제 제품에서는 특정 단계만 미세 조정하는 경우가 많으므로, 접근성 대비를 확인한 뒤 손으로 다듬는 과정을 건너뛰지 마세요.",
          "무채색(회색) 계열은 채도가 거의 0이라 단계별 차이가 밝기로만 나타납니다. 브랜드 톤이 살짝 섞인 중성 회색을 원한다면 채도가 아주 낮은 색을 입력해야 합니다.",
          "OKLCH 계산 결과가 sRGB 색역을 벗어나면 표현 가능한 범위로 당겨집니다. 형광에 가까운 원색을 넣으면 일부 단계의 채도가 기대보다 낮게 나올 수 있습니다.",
          "코드의 색 값은 HEX로 나옵니다. oklch() 값으로 내보내는 기능은 없습니다.",
          "Tailwind 기본 팔레트와 정확히 같은 값을 재현하지는 않습니다. Tailwind의 기본 색상은 수작업으로 조정된 값이라 어떤 알고리즘으로도 그대로 나오지 않습니다.",
        ],
      },
      en: {
        card: "Turn one base HEX into an 11-shade Tailwind palette (50-950) and copy the code.",
        description:
          "Turn one HEX into an 11-shade Tailwind palette (50-950) spaced by OKLCH lightness, keeping your color. Copy as v4 @theme, v3 config or CSS variables.",
        howItWorks: ["Base color and name: enter your brand HEX and a name for the code", "Palette (50-950): check the steps, click a swatch to copy its HEX", "Code format: choose v4 @theme, v3 config or CSS variables", "Code: copy it all into your config"],
        aeo: {
          what: "Tailwind Palette is a tool that builds an 11-shade Tailwind CSS palette (50-950) from one base HEX. Steps are spaced by OKLCH lightness, and your color stays unchanged at its nearest step.",
          who: "It is for front-end developers working with Tailwind CSS and designers who need to define color scales and design tokens.",
          how: "Enter a base HEX and shades from 50 to 950 are generated along an OKLCH lightness scale; copy a shade by clicking it, or copy the palette as Tailwind config, an @theme block or CSS variables.",
          why: "You get a consistent light-to-dark scale instantly without hand-tuning each step, speeding up design systems and theme tokens.",
        },
              guide: [
          {
            heading: "Why one brand color has to become eleven",
            body: [
              "Building UI in Tailwind, a single color is never enough. A button needs 600 at rest, 700 on hover, 800 when pressed, 50 or 100 for a tinted background, 200 for a border: at least half a dozen steps within the same family. What the design guide hands over, though, is usually one brand hex.",
              "The tempting shortcut is to step the lightness evenly in HSL, but that muddies the middle of yellow ramps and crushes the dark end of blue ones, because the eye reads brightness differently at different hues.",
            ],
          },
          {
            heading: "Why the math runs in OKLCH",
            body: [
              "This generator converts your hex into the OKLCH color space before building the ramp. OKLCH is designed so that its lightness channel matches perceived brightness, which means the same L value looks about equally bright whether the hue is yellow or blue. As a result, 500 sits at a comparable contrast to 500 and 700 to 700 even across different hue families.",
              "It first measures the lightness of your color to find which of the eleven steps it belongs to and pins the original there, so your brand color survives untouched somewhere in the palette. The remaining steps are then filled in, with any combination that falls outside the displayable gamut pulled back into range.",
            ],
          },
          {
            heading: "Getting the palette into your code",
            body: [
              "Tailwind v4 declares tokens in a CSS @theme block as --color-{name}-{step}. On v3 they go into theme.extend.colors in tailwind.config.js as an object. Both formats are available to copy, so pick the one matching your project.",
              "Once it is in, check contrast with the combinations you actually ship. WCAG AA asks for 4.5:1 for body text and 3:1 for large text and UI components. As a rough starting point, 600 and above works on white and 300 and below works on dark backgrounds, though yellow and lime ramps need to go darker still.",
            ],
          },
        ],
        examples: [
          {
            title: "Building a full ramp from a brand blue",
            input: "#69A5E3",
            result: "Eleven steps from 50 to 950, with your color placed unchanged at 400, the step closest in lightness (50 is #F4F8FD, 950 is #00142B)",
            note: "After generating, confirm your brand color is still present verbatim. That is what keeps the palette consistent with existing brand assets.",
          },
          {
            title: "Starting from a light pastel",
            input: "#A5C9EE, a pale sky blue",
            result: "The input lands near 300 and the entire 600-950 range is newly generated",
            note: "A light input means every dark step is invented. Those are the steps used for text and buttons, so check their contrast carefully.",
          },
          {
            title: "Applying it in a Tailwind v4 project",
            input: "Keep the color name brand and copy the Tailwind v4 format",
            result: "A block declaring --color-brand-50 through --color-brand-950",
            note: "Paste it into the @theme block in globals.css and classes like bg-brand-600 and text-brand-900 work immediately.",
          },
        ],
        limitations: [
          "The generated palette is a starting point, not a finished system. Real products usually nudge individual steps, so do not skip the pass where you check accessible contrast and adjust by hand.",
          "Near-grey inputs have almost no chroma, so the steps differ by lightness alone. For a neutral grey that carries a hint of the brand hue, feed in a color with very low but non-zero saturation.",
          "Where the OKLCH result falls outside the sRGB gamut it is clamped back into range. Very vivid, near-fluorescent inputs can therefore produce steps less saturated than expected.",
          "Color values in the code are HEX. There is no option to export oklch() values.",
          "It does not reproduce Tailwind's built-in palettes exactly. Those default colors were hand-tuned, so no algorithm reconstructs them precisely.",
        ],
      },
    },
    faq: {
      ko: [
        {
          question: "팔레트는 어떻게 생성되나요?",
          answer:
            "입력한 베이스 색상의 색조(hue)는 유지하고, OKLCH 색공간의 명도(lightness) 스케일을 따라 50(가장 밝음)부터 950(가장 어두움)까지 11단계를 만듭니다. 채도(chroma)는 600에서 가장 높고 양 끝으로 갈수록 줄어드는 곡선으로 나눕니다. 입력한 색은 명도가 가장 가까운 단계에 그대로 고정됩니다.",
        },
        {
          question: "왜 500이 입력한 색과 다를 수 있나요?",
          answer:
            "입력 색의 밝기에 따라 가장 가까운 단계에 고정되기 때문입니다. 예를 들어 밝은 색을 넣으면 300이나 400에 고정되고, 500은 같은 색조의 중간 명도 색으로 계산됩니다.",
        },
        {
          question: "어떤 형식으로 복사할 수 있나요?",
          answer:
            "스와치를 클릭하면 해당 HEX가 복사됩니다. 전체 팔레트는 Tailwind v4 @theme 블록, Tailwind v3 config 객체, 일반 CSS 변수 세 가지 형식으로 복사할 수 있습니다.",
        },
        {
          question: "입력한 색이 어딘가에 저장되나요?",
          answer:
            "아니요. 색 계산은 이 기기의 브라우저 안에서 끝나고, 입력한 색과 이름은 어디로도 보내지 않고 저장하지도 않습니다. 사이트는 방문 통계(Google Analytics)를 쓰지만 입력한 값은 담기지 않습니다.",
        },
      ],
      en: [
        {
          question: "How is the palette generated?",
          answer:
            "It keeps the hue of your base color and walks an OKLCH lightness scale to build 11 steps from 50 (lightest) to 950 (darkest). Chroma follows a curve that peaks at 600 and drops toward both ends. Your input color is pinned to the step whose lightness is closest to it.",
        },
        {
          question: "Why can 500 differ from the color I entered?",
          answer:
            "Your color is pinned to its nearest step by lightness. If you enter a light color it may pin to 300 or 400, and 500 is computed as the mid-lightness shade of the same hue.",
        },
        {
          question: "What copy formats are available?",
          answer:
            "Click a swatch to copy its HEX. The full palette can be copied as a Tailwind v4 @theme block, a Tailwind v3 config object, or plain CSS variables.",
        },
        {
          question: "Is the color I enter saved anywhere?",
          answer:
            "No. The color math runs in your browser on this device, and the color and name you enter are not sent or saved. The site uses visit statistics (Google Analytics), but your input is not included.",
        },
      ],
    },
    og: {
      ko: {
        title: "Tailwind 팔레트 생성기",
        subtitle: "HEX 하나로 50~950 11단계, v4 @theme 코드까지 복사",
      },
      en: {
        title: "Tailwind Palette",
        subtitle: "50-950 shades from one HEX, copied as v4 @theme",
      },
    },
  },
  {
    slug: "open-graph-preview",
    layout: "canvas",
    category: "code-web",
    actions: ["check"],
    searchTerms: {
      ko: ["카카오톡 링크 미리보기", "OG 이미지 확인", "오픈그래프 미리보기", "카톡 링크 미리보기", "공유 썸네일 확인", "OG 이미지 크기"],
      en: ["open graph preview", "og image checker", "link preview check", "share thumbnail test", "og image size"],
    },
    ready: true,
    indexable: true,
    name: { ko: "OG 미리보기 테스트", en: "Open Graph Preview Tester" },
    relatedTools: ["css-gradient", "tailwind-palette-generator", "character-counter"],
    seo: {
      ko: {
        title: "OG 미리보기 테스트 | 카카오톡·X 등 7개 플랫폼 카드 비교",
        description:
          "OG 이미지와 제목·설명이 카카오톡·X·네이버 블로그 등 7개 플랫폼 링크 카드에서 어떻게 잘리는지 한 화면에서 비교합니다.",
        keywords: [
          "OG 이미지 확인",
          "OG 미리보기",
          "OG 이미지 테스트",
          "오픈그래프 미리보기",
          "카카오톡 링크 미리보기",
          "SNS 공유 이미지",
          "Open Graph 테스트",
          "링크 카드 미리보기",
        ],
      },
      en: {
        title: "Open Graph Preview Tester | 7 Platforms Including KakaoTalk",
        description:
          "See how your OG image, title and description look on KakaoTalk, Facebook, X, Threads, LinkedIn, Naver Blog and Notion. Your image stays on your device.",
        keywords: ["Open Graph preview", "og image checker", "OG image tester", "social media preview", "link card preview", "Facebook link preview", "X card preview", "LinkedIn post preview", "og image preview", "kakaotalk link preview"],
      },
    },
    content: {
      ko: {
        card: "OG 이미지와 제목·설명이 카카오톡·X 등 7개 플랫폼 링크 카드에서 어떻게 보이는지 비교합니다.",
        description:
          "OG 이미지와 제목·설명이 카카오톡·X·네이버 블로그 등 7개 플랫폼 링크 카드에서 어떻게 잘리는지 한 화면에서 비교합니다.",
        howItWorks: [
          "이미지 소스: 파일·이미지 URL·생성 코드 중 선택",
          "제목 · 설명 · 도메인: 카드에 보일 문구 입력",
          "플랫폼: 전체 비교 또는 하나 골라 보기",
          "미리보기와 경고: 잘리는 곳과 경고 확인",
        ],
        aeo: {
          what: "OG 미리보기 테스트는 OG 이미지와 제목·설명이 카카오톡·X 등 7개 플랫폼의 링크 카드에서 어떻게 보이는지 미리 비교하는 도구입니다. 페이지 주소를 크롤링하지 않고, 직접 넣은 이미지와 문구로 카드 모양을 시뮬레이션합니다.",
          who: "웹페이지, 콘텐츠, 캠페인 또는 프로덕트의 공유 이미지를 검수하는 PM, 디자이너와 개발자를 위한 도구입니다.",
          how: "이미지 파일, 이미지 URL 또는 SVG·HTML/CSS 코드를 입력하고 제목과 설명을 추가하면 플랫폼별 프리뷰를 생성합니다.",
          why: "페이지를 배포하기 전에 이미지 크롭, 해상도, 제목과 설명의 잘림 가능성을 확인할 수 있습니다.",
        },
              guide: [
          {
            heading: "링크 카드는 플랫폼마다 다르게 잘린다",
            body: [
              "같은 URL을 공유해도 카카오톡, X, LinkedIn, 네이버 블로그, Notion에서 보이는 모습은 제각각입니다. 이미지 비율이 다르고, 제목을 몇 줄까지 보여줄지가 다르고, 설명을 아예 한 줄만 남기거나 이미지를 오른쪽 작은 썸네일로 밀어 넣기도 합니다. 그래서 한 곳에서 예쁘게 보이도록 맞춘 OG 태그가 다른 곳에서는 제목이 중간에 잘려 의미가 깨지는 일이 흔합니다.",
              "이 도구는 제목·설명·이미지·도메인을 넣고 플랫폼을 바꿔 가며 그 차이를 눈으로 비교하기 위한 것입니다. 실제 배포 전에 어느 플랫폼에서 무엇이 잘리는지 확인하면, 가장 빡빡한 곳을 기준으로 카피를 다듬을 수 있습니다.",
            ],
          },
          {
            heading: "안전하게 통하는 값의 범위",
            body: [
              "이미지는 1200×630(1.91:1)이 가장 무난합니다. 플랫폼마다 카드 이미지 비율이 달라서, 이 도구의 미리보기도 X는 2:1, 네이버 블로그는 정사각형 칸으로 잘라 보여 줍니다. 실제 비율은 플랫폼이 바꿀 수 있으니, 중요한 텍스트나 로고는 가장자리가 아니라 가운데 안전 영역에 두어야 어느 쪽으로 잘려도 살아남습니다.",
              "제목은 대체로 두 줄까지 보이지만 카드 폭이 좁은 곳에서는 더 일찍 끊깁니다. 설명은 X·Threads·LinkedIn처럼 한 줄만 보이는 곳이 있어, 첫 문장에 핵심을 담고 뒤에 부연을 붙이는 순서가 안전합니다. 앞부분에 브랜드명을 반복해서 넣으면 정작 내용이 잘려 나갑니다.",
            ],
          },
          {
            heading: "미리보기가 실제와 다를 때",
            body: [
              "이 도구는 각 플랫폼의 레이아웃 규칙을 재현한 시뮬레이션입니다. 실제 카드는 플랫폼이 URL을 크롤링해 만들기 때문에, 태그를 고쳤는데도 예전 이미지가 계속 뜨는 일이 자주 생깁니다. 대부분 플랫폼이 OG 정보를 캐시하기 때문입니다.",
              "이럴 때는 페이스북 공유 디버거나 카카오 개발자센터의 캐시 초기화처럼 플랫폼이 제공하는 도구에서 캐시를 갱신해야 합니다. 또한 로그인이 필요한 페이지나 robots.txt로 크롤러를 막은 페이지는 아예 카드가 생성되지 않습니다.",
            ],
          },
        ],
        examples: [
          {
            title: "가장 빡빡한 플랫폼 기준으로 제목 다듬기",
            input: "제목 \"Kitfolio | 일하는 사람을 위한 작은 웹 도구 모음: 계산기·생성기·유틸리티\"",
            result: "카카오톡·Facebook에서는 두 줄로 보이지만 좁은 카드에서는 뒷부분이 잘림",
            note: "브랜드명을 앞에 두면 잘렸을 때 남는 것이 브랜드명뿐입니다. 페이지 내용을 앞에, 브랜드명을 뒤에 두는 순서가 더 안전합니다.",
          },
          {
            title: "이미지 비율에 따른 잘림 확인",
            input: "1200×630 이미지 · 플랫폼을 X와 네이버 블로그로 전환",
            result: "X는 위아래가, 네이버 블로그는 좌우가 잘려 다른 영역이 보임",
            note: "로고를 모서리에 배치했다면 한쪽 플랫폼에서는 사라집니다. 중요한 요소는 중앙 60% 안에 두세요.",
          },
          {
            title: "설명 한 줄 플랫폼 대응",
            input: "설명 \"설치 없이 브라우저에서 바로 쓰는 도구 모음입니다. 가입도 필요 없습니다.\"",
            result: "X·LinkedIn에서는 첫 문장만 노출",
            note: "두 번째 문장에 핵심 정보를 두면 주요 플랫폼에서 아예 보이지 않습니다.",
          },
        ],
        limitations: [
          "실제 플랫폼의 렌더링을 그대로 재현하지는 않습니다. 각 서비스는 디자인을 예고 없이 바꾸고 A/B 테스트도 하므로, 이 미리보기는 근사치로 보고 최종 확인은 해당 플랫폼에서 직접 하세요.",
          "URL을 크롤링해 OG 태그를 읽어 오지 않습니다. 제목·설명·이미지를 직접 입력해 비교하는 도구이며, 이미 배포된 페이지의 태그가 무엇인지 조회하려면 각 플랫폼의 공식 디버거를 쓰세요.",
          "플랫폼의 OG 캐시 갱신은 이 도구로 할 수 없습니다. 태그를 바꿨는데 옛 카드가 계속 보인다면 해당 플랫폼 디버거에서 다시 스크랩해야 합니다.",
          "지원 플랫폼은 카카오톡·Facebook·X·Threads·LinkedIn·네이버 블로그·Notion 일곱 가지입니다. 슬랙·디스코드 등 다른 서비스의 카드 형태는 포함되어 있지 않습니다.",
        ],
      },
      en: {
        card: "Compare how an OG image, title and description look in link cards on seven platforms, including KakaoTalk and X.",
        description:
          "See how your OG image, title and description look on KakaoTalk, Facebook, X, Threads, LinkedIn, Naver Blog and Notion. Your image stays on your device.",
        howItWorks: [
          "Image source: choose a file, an image URL or source code",
          "Title, description, domain: enter the text shown on the card",
          "Platform: compare all at once or pick one",
          "Preview and warnings: check crops and warnings",
        ],
        aeo: {
          what: "Open Graph Preview Tester is a tool that compares how an OG image, title and description look in link cards on seven platforms, including KakaoTalk and X. It does not crawl page URLs; it simulates the cards from the image and text you enter.",
          who: "It is designed for product managers, designers, and developers reviewing social sharing assets.",
          how: "The tool accepts an uploaded image, a direct image URL, or SVG and HTML/CSS code, then applies the content to platform-specific preview layouts.",
          why: "It helps identify image cropping, low resolution, and truncated titles or descriptions before a page is published.",
        },
              guide: [
          {
            heading: "Every platform crops link cards differently",
            body: [
              "Share the same URL and it looks different in KakaoTalk, X, LinkedIn, Naver Blog and Notion. Image ratios differ, the number of title lines differs, and some services cut the description to a single line or push the image into a small thumbnail on the right. So OG tags tuned to look good in one place routinely end up with a title truncated mid-phrase somewhere else.",
              "This tool exists to put a title, description, image and domain in one place and flip between platforms to see those differences. Checking before you ship lets you tune the copy against the tightest layout rather than discovering it after the fact.",
            ],
          },
          {
            heading: "Values that hold up across platforms",
            body: [
              "For images, 1200×630 (1.91:1) is the safest default. Card image ratios differ by platform, and this tool's previews crop X to 2:1 and Naver Blog to a square. Platforms can change their ratios, so any critical text or logo belongs in a central safe area rather than near the edges, where it survives either crop.",
              "Titles generally get two lines, but on narrow cards they break sooner. Descriptions are cut to one line on X, Threads and LinkedIn, so lead with the point and put elaboration after it. Repeating the brand name up front means the actual content is what gets truncated.",
            ],
          },
          {
            heading: "When the preview and reality disagree",
            body: [
              "This is a simulation of each platform's layout rules. Real cards are built by the platform crawling your URL, which is why an old image often keeps appearing after you have already fixed the tags: most platforms cache OG data.",
              "The fix is to refresh the cache with a tool the platform provides, such as the Facebook Sharing Debugger or the cache reset in Kakao Developers. Pages behind a login, or blocked from crawlers in robots.txt, will not produce a card at all.",
            ],
          },
        ],
        examples: [
          {
            title: "Tuning a title against the tightest layout",
            input: "Title: \"Kitfolio | Small web tools to calculate, convert, create and check: calculators, generators, utilities\"",
            result: "Two lines on KakaoTalk and Facebook, with the tail cut off on narrower cards",
            note: "Leading with the brand name means the brand name is all that survives truncation. Putting the page subject first and the brand last is safer.",
          },
          {
            title: "Seeing how the image ratio crops",
            input: "A 1200×630 image, switching between X and Naver Blog",
            result: "X trims the top and bottom while Naver Blog trims the sides, exposing different regions",
            note: "A logo tucked into a corner disappears on one of them. Keep anything important within the central 60%.",
          },
          {
            title: "Writing for single-line description platforms",
            input: "Description: \"A set of tools that run in your browser. No installation and no sign-up needed.\"",
            result: "Only the first sentence appears on X and LinkedIn",
            note: "Anything essential placed in the second sentence is invisible on major platforms.",
          },
        ],
        limitations: [
          "It does not reproduce each platform's rendering exactly. Services redesign without notice and run A/B tests, so treat the preview as an approximation and confirm on the platform itself.",
          "It does not crawl a URL to read its OG tags. You enter the title, description and image yourself; to inspect tags on an already-published page, use the platform's official debugger.",
          "It cannot refresh a platform's OG cache. If you changed the tags and the old card persists, re-scrape the URL in that platform's debugger.",
          "Seven platforms are covered: KakaoTalk, Facebook, X, Threads, LinkedIn, Naver Blog and Notion. Card layouts for other services such as Slack or Discord are not included.",
        ],
      },
    },
    faq: {
      ko: [
        {
          question: "OG 미리보기 테스트란 무엇인가요?",
          answer:
            "OG 이미지와 제목, 설명이 주요 플랫폼의 링크 카드에서 어떻게 보일지 비교하는 도구입니다. 이미지 크롭과 텍스트 잘림 가능성을 페이지 배포 전에 확인할 수 있습니다.",
        },
        {
          question: "어떤 방식으로 이미지를 입력할 수 있나요?",
          answer:
            "PNG, JPG, WebP 파일을 직접 첨부하거나 이미지 파일 URL을 입력할 수 있습니다. SVG 또는 정적 HTML/CSS 코드를 이미지로 렌더링하는 방식도 지원합니다.",
        },
        {
          question: "이미지 URL을 불러오지 못하는 이유는 무엇인가요?",
          answer:
            "외부 서버가 이미지 직접 접근을 차단하거나 CORS, 핫링크, 보안 정책을 적용하면 브라우저에서 이미지를 불러오지 못할 수 있습니다. 이 경우 이미지를 직접 첨부하여 확인해야 합니다.",
        },
        {
          question: "실제 플랫폼과 완전히 동일하게 표시되나요?",
          answer:
            "아닙니다. 각 프리뷰는 대표적인 링크 카드 구조를 기준으로 한 시뮬레이션입니다. 실제 결과는 플랫폼 앱 버전, 기기, 이미지 캐시 및 내부 처리 방식에 따라 달라질 수 있습니다.",
        },
        {
          question: "React 또는 Next.js OG 이미지 코드를 실행할 수 있나요?",
          answer:
            "지원하지 않습니다. MVP에서는 SVG와 정적 HTML/CSS 코드만 렌더링하며 JavaScript, React, TSX, Next.js ImageResponse 코드는 실행하지 않습니다.",
        },
        {
          question: "첨부한 이미지와 입력 내용이 어딘가에 저장되나요?",
          answer:
            "아니요. 첨부한 이미지와 입력한 제목·설명은 이 기기의 브라우저 안에서만 쓰이고, 어디로도 올리거나 저장하지 않습니다. 이미지 URL을 넣거나 코드에 외부 이미지가 있으면 브라우저가 그 주소에서 이미지를 직접 불러옵니다. 사이트는 방문 통계(Google Analytics)를 쓰지만 첨부한 이미지나 입력 내용은 담기지 않습니다.",
        },
      ],
      en: [
        {
          question: "What is an Open Graph Preview Tester?",
          answer:
            "It is a browser-based tool that simulates how an Open Graph image, title, and description may appear in link cards across major platforms. You can spot image cropping and text truncation before a page is published.",
        },
        {
          question: "How can I add an Open Graph image?",
          answer:
            "You can upload a PNG, JPG, or WebP file, enter a direct image URL, or render supported SVG and static HTML/CSS code.",
        },
        {
          question: "Why does an image URL fail to load?",
          answer:
            "The remote server may block direct image access through CORS, hotlink protection, or other security policies. Upload the image directly when the remote URL cannot be loaded.",
        },
        {
          question: "Are the previews identical to the actual platforms?",
          answer:
            "No. The previews simulate common link card layouts. Actual results may vary depending on the platform, app version, device, cache, and internal processing rules.",
        },
        {
          question: "Can the tool run React or Next.js Open Graph code?",
          answer:
            "No. The MVP supports SVG and static HTML/CSS only. It does not execute JavaScript, React, TSX, npm packages, or Next.js ImageResponse code.",
        },
        {
          question: "Are my image and text saved anywhere?",
          answer:
            "No. The image you add and the title and description you enter are used only in the browser on this device, and nothing is uploaded or saved. With an image URL, or code that references an external image, the browser loads that image straight from its address. The site uses visit statistics (Google Analytics), but your image and text are not included.",
        },
      ],
    },
    og: {
      ko: {
        title: "OG 미리보기 테스트",
        subtitle: "카카오톡·X 등 7개 플랫폼에서 링크 카드가 어떻게 잘리는지 비교",
      },
      en: {
        title: "Open Graph Preview Tester",
        subtitle: "See how your link card crops on seven platforms, KakaoTalk included",
      },
    },
  },

  // ── 웹 접근성 (accessibility) ────────────────────
  {
    slug: "html-accessibility-checker",
    layout: "ide",
    category: "accessibility",
    actions: ["check"],
    searchTerms: {
      ko: ["웹접근성 검사", "HTML 접근성 검사", "웹접근성 검사 도구", "웹접근성 점검", "alt 속성 검사", "alt 누락 찾기", "이미지 대체 텍스트 검사", "label 없는 입력", "폼 레이블 검사", "헤딩 순서 점검"],
      en: ["html accessibility checker", "paste html accessibility check", "html accessibility validator", "find missing alt", "alt attribute checker", "unlabeled form field", "heading order check"],
    },
    scope: { ko: "WCAG 2.2", en: "WCAG 2.2" },
    ready: true,
    indexable: true,
    verifiedAt: "2026-09-11",
    name: { ko: "HTML 접근성 검사기", en: "HTML Accessibility Checker" },
    // 정적 HTML 검사가 판정하지 못하는 두 영역(렌더링된 색상 대비 · 색상 의존)을
    // 그대로 이어받는 도구만 연결한다. 관련성이 약한 개발 도구를 채워 넣지 않는다.
    relatedTools: ["color-contrast-checker", "color-blindness-simulator", "accessibility-checklist"],
    seo: {
      ko: {
        title: "HTML 웹접근성 검사 | 붙여 넣은 코드로 alt·label·헤딩 점검",
        description:
          "HTML 코드를 붙여 넣어 웹접근성을 검사합니다. alt 누락, 연결 안 된 label, 건너뛴 헤딩, 이름 없는 버튼을 줄 위치로 짚습니다.",
        keywords: [
          "웹접근성 검사",
          "HTML 접근성 검사",
          "HTML 접근성 검사기",
          "웹접근성 검사 도구",
          "마크업 접근성 검사",
          "헤딩 구조 확인",
          "HTML 헤딩 검사",
          "alt 속성 검사",
          "이미지 대체 텍스트 검사",
          "label for 검사",
          "폼 레이블 검사",
          "tabindex 검사",
          "ARIA 검사",
        ],
      },
      en: {
        title: "HTML Accessibility Checker | Paste Markup, See Issues by Line",
        description:
          "Paste HTML to find missing alt, unlinked labels, skipped headings and broken ARIA, each with its line and a suggested fix. Your code stays on this device.",
        keywords: [
          "html accessibility checker",
          "paste html accessibility checker",
          "html accessibility validator",
          "accessibility html validator",
          "html accessibility test",
          "heading structure checker",
          "alt attribute checker",
          "alt text checker",
          "form label checker",
          "label for checker",
          "tabindex checker",
          "aria reference checker",
          "wcag html checker",
        ],
      },
    },
    content: {
      ko: {
        card: "HTML을 붙여 넣으면 alt·label·헤딩·탭 순서 문제를 줄 위치와 함께 찾습니다.",
        description:
          "HTML 코드를 붙여 넣어 웹접근성을 검사합니다. alt 누락, 연결 안 된 label, 건너뛴 헤딩, 이름 없는 버튼을 줄 위치로 짚습니다.",
        howItWorks: [
          "검사 범위: 컴포넌트 일부면 컴포넌트 조각, html·head·body까지 있는 페이지면 전체 문서 고르기",
          "검사할 HTML: 개발자 도구나 빌드 결과에서 복사한 마크업 붙여 넣기",
          "검사하기: 헤딩·랜드마크·레이블·이미지·포커스 규칙으로 검사하기 (처음이면 예시 HTML로 먼저 보기)",
          "결과: 오류 가능성 높음·검토 필요·수동 검사별로 위치를 확인하고 Markdown 보고서로 복사하기",
        ],
        aeo: {
          what: "HTML 접근성 검사기는 붙여 넣은 HTML에서 alt 누락, 연결되지 않은 label, 건너뛴 헤딩 같은 웹접근성 문제를 줄 위치와 함께 찾는 도구입니다. 코드는 실행하지 않고 구조만 읽으며, 붙여 넣은 코드는 이 기기 밖으로 나가지 않습니다.",
          who: "구현 중인 마크업을 PR이나 웹접근성 QA 전에 점검하려는 프론트엔드 개발자, 퍼블리셔, QA 담당자와 PM을 위한 도구입니다.",
          how: "HTML을 렌더링하지 않는 파서로 요소와 속성을 읽고, 규칙별 문제 위치·관련 WCAG 기준·수정 방향과 수동 검사 목록을 보여줍니다.",
          why: "설치나 배포 전에 반복되는 마크업 오류를 빠르게 찾고, 자동 검사 결과를 전체 접근성 준수로 오해하지 않도록 검사 범위를 구분하기 위해 사용합니다.",
        },
        guide: [
          {
            heading: "HTML 접근성 검사기는 무엇을 확인하나요?",
            body: [
              "HTML 접근성 검사기는 화면이 완성되기 전에도 마크업에서 반복적으로 발생하는 문제를 찾는 도구입니다. 헤딩 단계가 갑자기 건너뛰는지, 이미지에 alt가 있는지, 폼 필드와 label이 연결됐는지, 버튼과 링크에 읽을 수 있는 이름이 있는지, ARIA 속성이 실제 요소를 참조하는지 확인할 수 있습니다. 코드 리뷰 전에 실행하면 수정 위치를 좁히고, QA에서는 수동으로 확인할 항목을 놓치지 않는 데 도움이 됩니다.",
              "다만 HTML만으로 웹접근성을 전부 판정할 수는 없습니다. 키보드로 실제 기능을 실행할 수 있는지, 포커스 표시가 보이는지, CSS가 적용된 시각적 순서와 DOM 순서가 일치하는지, 동적 상태가 스크린리더에 전달되는지는 실행 화면에서 확인해야 합니다. 따라서 이 도구는 페이지에 점수를 주지 않고 오류 가능성 높음, 검토 필요, 수동 검사를 나눠 보여줍니다.",
            ],
          },
          {
            heading: "컴포넌트 조각과 전체 문서는 어떻게 다른가요?",
            body: [
              "버튼, 카드, 폼 일부처럼 페이지 안에 들어갈 코드만 검사할 때는 컴포넌트 조각을 선택하세요. 이 범위에서는 해당 조각 안의 헤딩, 이미지, 폼, 이름, ARIA 참조와 포커스 요소를 확인합니다. 조각에는 원래 html의 lang이나 title, main이 없으므로 이런 항목을 오류로 표시하지 않습니다.",
              "페이지 전체 HTML을 붙여넣었다면 전체 문서를 선택하세요. 이 범위에서는 페이지 언어, 제목, 주요 랜드마크와 반복 영역 우회 방법까지 함께 검토합니다. 도구가 전체 문서처럼 보이는 입력을 발견하면 전환을 제안하지만, 검사 범위를 자동으로 바꾸지는 않습니다. 사용자가 어떤 문맥을 검사하는지 아는 것이 오탐을 줄이는 가장 확실한 방법이기 때문입니다.",
            ],
          },
          {
            heading: "헤딩 구조는 왜 중요한가요?",
            body: [
              "헤딩은 글자를 크게 보이게 하는 장식이 아니라 문서의 목차 역할을 합니다. 스크린리더와 보조 기술은 헤딩 목록을 제공하고 사용자가 원하는 섹션으로 바로 이동할 수 있게 합니다. 가장 중요한 제목은 보통 h1, 그 아래 주요 섹션은 h2, 하위 항목은 h3처럼 콘텐츠의 포함 관계를 단계로 표현합니다.",
              "h2 다음에 바로 h4가 나오면 중간 단계가 생략됐다고 느낄 수 있습니다. 반대로 h4에서 h2로 돌아가는 것은 앞선 하위 섹션이 끝난 정상적인 구조일 수 있습니다. 검사기는 아래 단계로 두 칸 이상 내려갈 때만 검토 항목을 만들며, 여러 h1이나 h1 부재는 WCAG 위반으로 단정하지 않고 전체 문서의 구조를 다시 확인하도록 안내합니다.",
              "헤딩 문구 자체가 다음 내용을 정확히 설명하는지도 중요하지만, 이는 문자열만으로 판정할 수 없습니다. 상세, 기타, 더보기처럼 문맥 없이는 목적을 알기 어려운 헤딩이 있다면 사람이 직접 수정 여부를 판단해야 합니다.",
            ],
          },
          {
            heading: "랜드마크는 페이지 탐색을 어떻게 돕나요?",
            body: [
              "header, nav, main, aside, footer와 ARIA landmark role은 페이지를 큰 영역으로 나눕니다. 보조 기술 사용자는 전체 링크를 하나씩 지나가지 않고 주요 콘텐츠나 탐색 영역으로 이동할 수 있습니다. 특히 전체 문서에는 현재 페이지의 핵심 콘텐츠를 나타내는 main이 있는지 확인할 가치가 있습니다.",
              "같은 역할의 랜드마크가 여러 개라면 이름으로 구분해야 합니다. 예를 들어 상단 주요 탐색과 푸터 탐색이 모두 nav라면 각각에 주요 메뉴, 푸터 메뉴 같은 aria-label을 주어 목적을 알려줄 수 있습니다. 이름 없이 navigation이 반복되면 스크린리더의 랜드마크 목록에서도 서로 구분하기 어렵습니다.",
              "랜드마크를 많이 추가하는 것이 목표는 아닙니다. 콘텐츠 구조에 필요한 영역만 사용하고, 반복되는 역할에 명확한 이름을 붙이는 것이 중요합니다. 모든 섹션에 role=\"region\"을 붙이면 탐색 목록이 오히려 복잡해질 수 있습니다.",
            ],
          },
          {
            heading: "폼의 label과 접근 가능한 이름은 무엇이 다른가요?",
            body: [
              "시각적 레이블은 화면에서 사용자가 보는 이름이고, 접근 가능한 이름은 브라우저가 접근성 API를 통해 보조 기술에 전달하는 이름입니다. 일반적인 폼 필드는 label의 for와 input의 id를 정확히 일치시키는 방법이 가장 명확합니다. label 안에 입력 필드를 넣는 암시적 연결도 가능하지만, 명시적 연결은 코드 리뷰와 유지보수에서 관계를 확인하기 쉽습니다.",
              "placeholder는 입력을 시작하면 사라지고 레이블 역할을 안정적으로 대신하지 못합니다. aria-label은 화면에 텍스트가 없는 아이콘 버튼처럼 필요한 상황에 사용할 수 있지만, 보이는 레이블이 있다면 그 문구가 접근 가능한 이름에도 포함되어야 합니다. 화면에 검색이라고 쓰인 버튼의 aria-label이 항목 찾기라면 음성 명령 사용자가 화면에 보이는 말을 그대로 사용해 버튼을 찾기 어려울 수 있습니다.",
              "이 도구는 aria-labelledby, aria-label, 연결된 label, 요소 안의 텍스트와 일부 native 대체값을 이용해 이름 신호를 추정합니다. 실제 accessible name 계산은 CSS 가시성, shadow DOM, host language 규칙과 재귀 관계가 얽힌 표준 알고리즘이므로, 복잡한 custom control은 브라우저 접근성 트리에서도 확인해야 합니다.",
            ],
          },
          {
            heading: "이미지 alt는 존재 여부보다 목적이 중요합니다",
            body: [
              "정보를 전달하는 이미지는 같은 목적을 제공하는 대체 텍스트가 필요합니다. 링크나 버튼 안의 이미지라면 이미지 모양보다 동작의 목적을 설명해야 합니다. 반대로 순수 장식 이미지는 빈 alt를 사용해 보조 기술이 건너뛰게 하는 것이 적절할 수 있습니다. 그래서 검사기는 alt 누락은 높은 가능성 문제로, 빈 alt는 장식 여부를 확인할 검토 항목으로 구분합니다.",
              "alt 값이 image, 사진, banner-final-v3.jpg 같은 형태라면 사용자가 이미지의 의미를 이해하는 데 거의 도움이 되지 않습니다. 파일명이나 일반 단어만 들어간 경우 검사기가 경고하지만, 적절한 설명의 길이나 내용은 자동으로 판단하지 않습니다. 같은 이미지도 뉴스 기사, 상품 카드, 링크 버튼 등 사용 문맥에 따라 필요한 대체 텍스트가 달라집니다.",
              "복잡한 차트와 다이어그램은 짧은 alt 하나만으로 모든 정보를 전달하기 어렵습니다. 핵심 요약을 대체 텍스트에 제공하고, 근처 본문이나 데이터 표에서 상세 내용을 제공하는 방식을 함께 검토하세요.",
            ],
          },
          {
            heading: "ARIA 참조는 왜 끊어지기 쉬운가요?",
            body: [
              "aria-labelledby, aria-describedby, aria-controls 같은 속성은 하나 이상의 요소 ID를 가리킵니다. 컴포넌트를 복제하거나 ID를 변경하면서 참조 속성만 남으면 보조 기술이 이름, 설명 또는 제어 관계를 찾지 못할 수 있습니다. 검사기는 참조된 ID가 문서 안에 실제로 존재하는지 확인하고, 중복 ID도 함께 찾습니다.",
              "ARIA는 native HTML의 의미를 대체하는 만능 패치가 아닙니다. 가능한 경우 button, nav, main, label처럼 이미 역할과 동작이 정의된 HTML 요소를 먼저 사용하세요. custom role의 필수 상태와 키보드 동작 전체를 이 도구가 검증하지는 않으므로, 복잡한 위젯은 WAI-ARIA Authoring Practices와 실제 보조 기술 테스트가 필요합니다.",
            ],
          },
          {
            heading: "tabindex와 예상 탭 순서는 어떻게 읽어야 하나요?",
            body: [
              "대부분의 인터페이스는 DOM 순서와 native 요소의 기본 포커스 동작을 유지하는 편이 안전합니다. tabindex에 1, 2 같은 양수 값을 사용하면 해당 요소들이 일반적인 DOM 순서보다 먼저 이동하고, 코드가 바뀔 때 관리하기 어려운 별도 순서를 만들 수 있습니다. 검사기는 양수 값을 검토 항목으로 표시하고, 숫자 순서와 DOM 순서를 조합해 예상 탭 순서를 보여줍니다.",
              "이 목록은 실제 브라우저 테스트를 대체하지 않습니다. CSS로 숨긴 요소, display: contents, flex와 grid의 order, JavaScript로 열린 모달, 비활성 상태와 shadow DOM은 붙여넣은 HTML만으로 완전히 알 수 없습니다. 결과를 보고 의심되는 위치를 찾은 다음 실제 화면에서 Tab과 Shift+Tab으로 순서를 확인하세요.",
              "tabindex가 -1인 경우는 프로그램으로 포커스를 옮겨야 하지만 일반 탭 순서에는 들어오지 않는 요소에 의도적으로 사용할 수 있습니다. native 버튼이나 링크에 적용됐다면 핵심 기능을 키보드로 놓칠 가능성이 있으므로 사용 이유를 검토해야 합니다.",
            ],
          },
          {
            heading: "자동 검사 결과를 어떻게 해석해야 하나요?",
            body: [
              "오류 가능성 높음은 누락된 alt, 끊어진 label 연결, 이름 없는 버튼처럼 코드만으로도 수정 위치가 비교적 분명한 항목입니다. 검토 필요는 빈 alt가 정말 장식용인지, 건너뛴 헤딩 단계가 문서 구조상 문제인지처럼 문맥을 확인해야 하는 항목입니다. 수동 검사는 포커스 표시, 키보드 트랩, 색상 대비, 동적 상태처럼 실제 화면을 실행해야 확인할 수 있는 항목입니다.",
              "발견 항목이 0개라고 해서 접근성이 완성됐다는 뜻은 아닙니다. 자동 검사는 사람이 볼 범위를 줄이는 필터에 가깝습니다. W3C도 평가 도구가 잠재적인 문제를 빠르게 찾는 데 도움을 주지만 모든 접근성 측면을 판정할 수 없고, 잘못되거나 오해를 부르는 결과가 생길 수 있다고 설명합니다.",
            ],
          },
          {
            heading: "PR 전에 확인하는 권장 순서",
            body: [
              "먼저 구현한 컴포넌트의 HTML 조각을 붙여넣고 높은 가능성 문제부터 수정합니다. 그다음 헤딩 트리와 랜드마크 목록에서 콘텐츠 구조와 영역 이름을 확인하고, 예상 탭 순서에서 양수 tabindex와 이름 없는 상호작용 요소를 찾습니다. 정리가 끝나면 Markdown 보고서를 복사해 PR이나 QA 티켓에 첨부하세요.",
              "마지막은 실제 화면입니다. 키보드 조작, 포커스 표시, 시각적 순서와 동적 상태를 직접 테스트하고, CSS가 적용된 색상 대비는 명도대비 검사기에서 따로 측정하세요. 오류·선택·차트가 색상에만 의존하는지는 색각이상 시뮬레이터로 확인할 수 있습니다.",
            ],
          },
        ],
        examples: [
          {
            title: "내장 예시 HTML을 전체 문서로 검사",
            input: "예시 HTML 버튼으로 불러온 계정 설정 페이지 · 검사 범위 전체 문서",
            result:
              "요소 15개에서 오류 가능성 높음 5건(DOC-001 lang 누락 · DOC-003 빈 title · IMG-001 alt 누락 · FORM-002 끊어진 label[for] · NAME-001 이름 없는 링크)과 검토 필요 4건(HEAD-002 h1 다음 h3 · FORM-003 placeholder만 있는 입력 · NAME-002 보이는 문구와 다른 이름 · FOCUS-001 양수 tabindex)",
            note: "수동 검사 8개는 발견 항목과 무관하게 항상 함께 표시됩니다. 자동 검사에서 잡히지 않는 영역을 시야에서 놓치지 않기 위해서입니다.",
          },
          {
            title: "카드 컴포넌트 조각만 검사",
            input:
              'section 안에 h4 제목, 이미지만 있는 링크(alt 없음), placeholder만 있는 input, onclick 만 있는 div role="button" · 검사 범위 컴포넌트 조각',
            result:
              "요소 6개에서 오류 가능성 높음 2건(IMG-004 이미지 링크에 이름 없음 · IMG-001 alt 누락)과 검토 필요 2건(FORM-003 placeholder만 있는 입력 · FOCUS-003 키보드 경로 없는 클릭 핸들러)",
            note: "같은 조각이라도 h4 하나만 있는 것은 건너뛴 헤딩으로 보지 않습니다. 앞선 헤딩이 없어 단계를 비교할 수 없기 때문이며, 조각 범위에서는 lang·title·main 규칙도 실행되지 않습니다.",
          },
          {
            title: "양수 tabindex가 섞인 폼의 예상 탭 순서 확인",
            input: 'tabindex="1"인 바로가기 링크, 검색 input, 검색 button, tabindex="3"인 도움말 링크 순서로 작성된 form',
            result:
              "예상 탭 순서는 1) tabindex=1 바로가기 링크 2) tabindex=3 도움말 링크 3) 검색 input 4) 검색 button. 양수 tabindex 2건이 검토 필요로 표시됨",
            note: "DOM에서는 도움말 링크가 마지막인데 탭으로는 두 번째로 이동합니다. 양수 값을 모두 제거하면 순서가 DOM 순서와 다시 일치합니다.",
          },
        ],
        limitations: [
          "CSS를 계산하지 않습니다. display, visibility, flex와 grid의 order, 화면 위치, 색상 대비는 붙여넣은 HTML만으로 알 수 없으므로 판정 대상에서 제외하고 수동 검사로 남깁니다.",
          "JavaScript를 실행하지 않습니다. 프레임워크가 연결한 이벤트 핸들러, 스크립트로 열리는 모달, 런타임에 바뀌는 속성은 확인할 수 없고 inline 이벤트 속성만 읽습니다.",
          "React JSX, Vue SFC, Svelte 같은 빌드 전 템플릿 문법은 정확히 해석하지 않습니다. 브라우저가 읽는 HTML로 변환한 뒤 붙여넣거나 프레임워크 전용 린터를 함께 사용하세요.",
          "접근 가능한 이름은 표준 알고리즘 전체가 아니라 제한된 이름 신호로 추정합니다. shadow DOM, slot, pseudo element, CSS로 숨긴 텍스트와 브라우저별 HTML-AAM 동작은 반영되지 않으므로 복잡한 custom control은 접근성 트리에서 다시 확인하세요.",
          "발견 항목이 0개라는 결과는 WCAG나 한국형 웹 콘텐츠 접근성 지침을 준수한다는 뜻이 아닙니다. 이 도구는 점수나 합격 여부를 제공하지 않고, 정적 소스에서 확인 가능한 항목만 다룹니다.",
          "입력은 500,000자, 요소는 20,000개까지 검사합니다. 더 큰 문서는 컴포넌트나 섹션 단위로 나눠 검사하세요.",
          "URL을 입력해 페이지를 가져오거나 사이트 전체를 크롤링하지 않습니다. 붙여넣은 HTML은 렌더링하지 않고 파서로만 읽으므로 이미지·iframe·스타일시트 같은 외부 리소스도 요청하지 않습니다.",
        ],
        sources: [
          {
            label: "W3C · WCAG 2.2 Understanding Non-text Content",
            url: "https://www.w3.org/WAI/WCAG22/Understanding/non-text-content.html",
          },
          {
            label: "W3C · WCAG 2.2 Understanding Info and Relationships",
            url: "https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html",
          },
          {
            label: "W3C · WCAG 2.2 Understanding Focus Order",
            url: "https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html",
          },
          {
            label: "W3C · WCAG 2.2 Understanding Label in Name",
            url: "https://www.w3.org/WAI/WCAG22/Understanding/label-in-name.html",
          },
          {
            label: "W3C · Selecting Web Accessibility Evaluation Tools",
            url: "https://www.w3.org/WAI/test-evaluate/tools/selecting/",
          },
          {
            label: "W3C · Accessible Name and Description Computation",
            url: "https://www.w3.org/TR/accname-1.2/",
          },
        ],
      },
      en: {
        card: "Paste HTML to find alt, label, heading and tab-order issues with their line numbers.",
        description:
          "Paste HTML to find missing alt, unlinked labels, skipped headings and broken ARIA, each with its line and a suggested fix. Your code stays on this device.",
        howItWorks: [
          "Scope: choose HTML fragment for part of a component, or Full document for a page with html, head and body",
          "HTML to check: paste markup copied from browser developer tools or a build",
          "Run check: check headings, landmarks, labels, images and focus (try Sample HTML first)",
          "Results: review locations by high-confidence issue, needs review and manual test, then copy the Markdown report",
        ],
        aeo: {
          what: "The HTML Accessibility Checker finds accessibility issues in pasted HTML, such as missing alt text, unlinked labels and skipped headings, with their line numbers. It reads the structure without running the code, and your code stays on this device.",
          who: "It is for front-end developers, HTML authors, QA testers, designers, and product managers reviewing markup before a pull request or accessibility QA.",
          how: "It parses HTML without rendering it and reports each issue with its source location, related WCAG criterion, suggested fix, and a separate manual-test list.",
          why: "It helps teams find repeatable markup problems before deployment while keeping checks that require rendering or human judgment outside the automatic result.",
        },
        guide: [
          {
            heading: "What does an HTML accessibility checker inspect?",
            body: [
              "An HTML accessibility checker finds repeatable markup problems before a page is fully deployed. It can inspect heading levels, image alt attributes, associations between controls and labels, name signals for buttons and links, ARIA references, landmarks, and the order suggested by tabindex. Running it before a pull request narrows the places that need correction and creates a practical checklist for QA.",
              "Static HTML cannot establish full accessibility. It cannot confirm whether every feature works from a keyboard, whether focus indicators are visible, whether visual and DOM order match after CSS, or whether dynamic status messages reach assistive technology. This tool therefore separates high-confidence issues, items that require review, and checks that must be performed manually. It does not produce a conformance score.",
            ],
          },
          {
            heading: "When should you choose fragment or document scope?",
            body: [
              "Choose HTML fragment for a button, card, form section, or another piece that will be inserted into a larger page. Fragment scope checks headings, images, forms, names, ARIA references, and focusable elements inside that piece. It does not report missing page-level metadata such as a document language, a title, or a main landmark.",
              "Choose Full document when the input represents a complete page. This adds checks for page language, title, primary landmarks, and ways to bypass repeated regions. The tool can suggest document scope when it sees a doctype or document elements, but it does not silently change the selection. Explicit scope prevents page-level rules from becoming false alarms in component reviews.",
            ],
          },
          {
            heading: "Why does heading structure matter?",
            body: [
              "Headings are not merely large text. They communicate the organization of a document, and browsers and assistive technologies can use them for in-page navigation. A common hierarchy uses h1 for the main title, h2 for major sections, and h3 for subsections that belong to an h2.",
              "Moving directly from h2 to h4 can imply a missing level. Moving from h4 back to h2 can be valid because it closes nested sections. The checker only flags jumps that move down by more than one level. A missing or repeated h1 is presented as a review item for full documents, not an automatic WCAG failure.",
              "The wording of each heading must also describe its section, but source analysis cannot reliably judge that meaning. Review vague headings such as More, Other, or Details in their actual content context.",
            ],
          },
          {
            heading: "How do landmarks support navigation?",
            body: [
              "Elements such as header, nav, main, aside, and footer, along with ARIA landmark roles, divide a page into larger regions. Assistive-technology users can move to main content or navigation without traversing every link. A full document should be reviewed for a clear primary content region.",
              "Repeated landmarks need distinct names. If a header and footer both contain a nav element, names such as Primary and Footer applied with aria-label help users distinguish them in a landmark list. Adding more landmarks is not the goal: use only meaningful regions and label repeated roles clearly.",
            ],
          },
          {
            heading: "What is the difference between a label and an accessible name?",
            body: [
              "A visible label is the text a person sees, while an accessible name is the name exposed by the browser through accessibility APIs. For a typical form field, an explicit association between a label's for attribute and the control's id is clear and maintainable. Wrapping a control inside a label can also create an implicit association.",
              "A placeholder disappears when typing begins and is not a stable replacement for a label. An aria-label can name an icon-only control, but when visible text exists, the accessible name should contain that text. A button that visibly says Search but is named Find items can be difficult to operate with speech input because the spoken visible label does not match its programmatic name.",
              "The checker estimates name signals from aria-labelledby, aria-label, associated labels, descendant text, and selected native fallbacks. The complete accessible-name algorithm also depends on host-language rules, hidden content, shadow DOM, and recursive references. Confirm complex custom controls in the browser accessibility tree.",
            ],
          },
          {
            heading: "How should you review image alt text?",
            body: [
              "An informative image needs a text alternative that serves the same purpose. If an image is the only content of a link or button, its alternative should describe the action or destination. A purely decorative image can correctly use an empty alt so assistive technology ignores it. The checker therefore treats a missing alt as a high-confidence issue and an empty alt as an item that requires context.",
              "Values such as image, photo, or banner-final-v3.jpg rarely explain purpose. The checker warns when an alternative looks like a filename, URL, or generic word, but it does not score writing quality. The correct text depends on whether the same image appears in an article, product card, functional link, or decorative layout.",
              "Complex charts and diagrams may need more than a short alt. Provide a concise summary and make detailed information available in nearby text or a data table when appropriate.",
            ],
          },
          {
            heading: "Why do ARIA references break?",
            body: [
              "Attributes such as aria-labelledby, aria-describedby, and aria-controls point to element IDs. Copying a component or renaming an ID without updating every reference can remove a control's name, description, or relationship. The checker identifies missing targets and duplicate IDs.",
              "ARIA is not a universal patch for missing native semantics. Prefer elements such as button, nav, main, and label when they match the intended role and behavior. This tool does not validate every required state and keyboard interaction for custom widgets. Use the WAI-ARIA Authoring Practices and test complex controls with actual assistive technology.",
            ],
          },
          {
            heading: "How should you interpret estimated tab order?",
            body: [
              "Interfaces are usually easier to maintain when DOM order and native focus behavior provide the sequence. Positive tabindex values move those elements before the regular sequence and create a separate ordering system that can become inconsistent as the page changes. The checker marks positive values for review and estimates their order before native focusable elements and elements with tabindex zero.",
              "The list is not a substitute for browser testing. Pasted HTML does not reveal every CSS-hidden element, flex or grid reordering, script-opened dialog, disabled state, shadow root, or focus trap. Use the result to locate suspicious markup, then test Tab and Shift+Tab in the implemented interface.",
              "A tabindex of -1 can be intentional for an element that receives programmatic focus but should not appear in sequential keyboard navigation. When it is added to a native button or link, review whether keyboard users can still reach the feature.",
            ],
          },
          {
            heading: "How should you read the result levels?",
            body: [
              "High-confidence issue covers cases with a relatively clear source location, such as a missing alt, a broken label association, or a native button without a name. Needs review covers cases that depend on context, such as whether an empty alt is truly decorative or whether a heading jump reflects the intended structure. Manual test covers focus visibility, keyboard traps, visual order, contrast, and dynamic updates that require a running page.",
              "Zero automatic findings do not mean the interface is accessible. Automated checks reduce the area a person needs to inspect. W3C guidance also notes that evaluation tools can quickly identify potential issues but cannot test every accessibility aspect and can produce inaccurate or misleading results.",
            ],
          },
          {
            heading: "A practical pre-PR review sequence",
            body: [
              "Start by pasting the component HTML and fixing high-confidence issues first. Review the heading tree and landmark list for meaningful structure and names, then inspect the estimated tab order for positive tabindex values and unnamed controls. When the markup is clean, copy the Markdown report into the pull request or QA ticket.",
              "Finish in the running interface. Test keyboard operation, focus visibility, visual order, and dynamic updates, and measure rendered text, icon, and component colors in the contrast checker. Capture states and charts in the color blindness simulator to find information conveyed by color alone.",
            ],
          },
        ],
        examples: [
          {
            title: "Checking the built-in sample as a full document",
            input: "The account settings page loaded with the Sample HTML button, in full document scope",
            result:
              "Across 15 elements: 5 high-confidence issues (DOC-001 missing lang, DOC-003 empty title, IMG-001 missing alt, FORM-002 broken label association, NAME-001 unnamed link) and 4 review items (HEAD-002 h1 followed by h3, FORM-003 placeholder-only input, NAME-002 visible text missing from the name, FOCUS-001 positive tabindex)",
            note: "The 8 manual checks are always listed regardless of the findings, so the areas automation cannot reach stay in view.",
          },
          {
            title: "Checking a card component in fragment scope",
            input:
              'A section with an h4 heading, an image-only link without alt, a placeholder-only input, and a div with role="button" and only an onclick handler, in fragment scope',
            result:
              "Across 6 elements: 2 high-confidence issues (IMG-004 unnamed image-only link, IMG-001 missing alt) and 2 review items (FORM-003 placeholder-only input, FOCUS-003 click handler with no keyboard path)",
            note: "A lone h4 is not reported as a skipped level, because there is no earlier heading to compare it with. Fragment scope also skips the page-level lang, title and main rules.",
          },
          {
            title: "Reading estimated tab order with positive tabindex",
            input: 'A form containing a skip link with tabindex="1", a search input, a search button, and a help link with tabindex="3", in that source order',
            result:
              "The estimated order is 1) the skip link with tabindex 1, 2) the help link with tabindex 3, 3) the search input, 4) the search button, with 2 positive tabindex values marked for review",
            note: "The help link is last in the DOM but second in the tab sequence. Removing both positive values restores an order that matches the source.",
          },
        ],
        limitations: [
          "CSS is not evaluated. Display, visibility, flex and grid order, screen position and color contrast cannot be derived from pasted HTML, so they stay in the manual-test list rather than the automatic result.",
          "JavaScript is not executed. Framework-attached event handlers, script-opened dialogs and attributes changed at runtime are invisible to the checker, which reads inline event attributes only.",
          "Pre-build template syntax such as React JSX, Vue SFC and Svelte is not parsed accurately. Convert the markup to browser-readable HTML first, or use a framework-specific linter alongside this tool.",
          "Accessible names are estimated from a limited set of name signals rather than the full standard algorithm. Shadow DOM, slots, pseudo elements, CSS-hidden text and browser-specific HTML-AAM behavior are not represented, so confirm complex custom controls in the accessibility tree.",
          "A result with no findings does not mean the markup conforms to WCAG or to another accessibility standard. This tool reports no score and no pass or fail, and covers only what static source can show.",
          "Input is limited to 500,000 characters and 20,000 elements. Check a larger document one component or section at a time.",
          "The checker does not fetch a URL or crawl a site. Pasted HTML is parsed rather than rendered, so external resources such as images, iframes and stylesheets are never requested.",
        ],
        sources: [
          {
            label: "W3C · WCAG 2.2 Understanding Non-text Content",
            url: "https://www.w3.org/WAI/WCAG22/Understanding/non-text-content.html",
          },
          {
            label: "W3C · WCAG 2.2 Understanding Info and Relationships",
            url: "https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html",
          },
          {
            label: "W3C · WCAG 2.2 Understanding Focus Order",
            url: "https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html",
          },
          {
            label: "W3C · WCAG 2.2 Understanding Label in Name",
            url: "https://www.w3.org/WAI/WCAG22/Understanding/label-in-name.html",
          },
          {
            label: "W3C · Selecting Web Accessibility Evaluation Tools",
            url: "https://www.w3.org/WAI/test-evaluate/tools/selecting/",
          },
          {
            label: "W3C · Accessible Name and Description Computation",
            url: "https://www.w3.org/TR/accname-1.2/",
          },
        ],
      },
    },
    faq: {
      ko: [
        {
          question: "HTML 접근성 검사기는 어떤 문제를 찾나요?",
          answer:
            "헤딩 단계, 페이지 언어와 제목, 랜드마크, 이미지 alt, 폼 label 연결, 이름 없는 버튼·링크, 끊어진 ARIA 참조, 양수 tabindex와 예상 탭 순서를 검사합니다. 전체 문서와 컴포넌트 조각은 적용되는 규칙이 다릅니다.",
        },
        {
          question: "검사 결과가 없으면 WCAG 2.2를 준수한 것인가요?",
          answer:
            "아닙니다. 정적 HTML에서 자동으로 확인 가능한 항목만 발견되지 않았다는 뜻입니다. 키보드 조작, 포커스 표시, 색상 대비, 시각적 순서, 동적 상태와 대체 텍스트의 실제 적절성은 구현 화면에서 수동으로 확인해야 합니다.",
        },
        {
          question: "컴포넌트 조각과 전체 문서 중 무엇을 골라야 하나요?",
          answer:
            "컴포넌트나 페이지 일부만 붙여 넣는다면 컴포넌트 조각을, doctype·html·head·body를 포함한 페이지 전체를 검사한다면 전체 문서를 고르세요. 전체 문서에서만 lang, title, main 같은 페이지 수준 항목을 검사합니다.",
        },
        {
          question: "React JSX나 Vue·Svelte 파일도 검사할 수 있나요?",
          answer:
            "지금은 브라우저가 해석하는 HTML만 지원합니다. JSX의 htmlFor, Vue directive, Svelte 문법처럼 빌드 전 템플릿 문법은 정확히 해석하지 않습니다. 실제 렌더링된 HTML을 복사하거나 프레임워크 전용 린터를 함께 사용하세요.",
        },
        {
          question: "붙여 넣은 HTML이 실제 화면에 실행되나요?",
          answer:
            "아닙니다. 코드는 렌더링하거나 활성 DOM에 삽입하지 않고 순수 HTML 파서로 구조만 분석합니다. script, inline event handler와 외부 이미지·iframe을 실행하거나 불러오지 않습니다.",
        },
        {
          question: "붙여 넣은 코드나 검사 결과가 어딘가에 저장되나요?",
          answer:
            "아니요. 검사와 보고서 만들기는 이 기기 안에서 끝나고, 코드와 결과는 Kitfolio 서버로 보내지 않으며 브라우저에도 저장하지 않습니다. 페이지를 새로 고치면 입력과 결과가 지워집니다. 방문 통계(Google Analytics)에는 페이지 방문 같은 사용 정보만 집계되고 붙여 넣은 코드·요소 경로·결과는 담기지 않습니다.",
        },
      ],
      en: [
        {
          question: "What issues does the HTML accessibility checker find?",
          answer:
            "It checks heading levels, page language and title, landmarks, image alt attributes, form-label associations, unnamed buttons and links, broken ARIA references, positive tabindex values, and estimated tab order. Document and fragment scope use different rule sets.",
        },
        {
          question: "Does a result with no findings mean the HTML meets WCAG 2.2?",
          answer:
            "No. It only means the static checks did not find an issue in the pasted markup. Keyboard operation, focus appearance, color contrast, visual order, dynamic states, and the quality of text alternatives still require testing in the implemented interface.",
        },
        {
          question: "Should I choose HTML fragment or full document?",
          answer:
            "Choose HTML fragment for a component or part of a page. Choose full document when the input contains the complete page, including document-level elements. Checks for lang, title, and the primary main landmark only run in document scope.",
        },
        {
          question: "Can the checker inspect React JSX, Vue, or Svelte files?",
          answer:
            "For now it supports browser-readable HTML only. It does not accurately parse framework syntax such as the JSX htmlFor attribute, Vue directives, or Svelte templates. Paste the rendered HTML or use a framework-specific linter alongside this tool.",
        },
        {
          question: "Does the checker execute or render the HTML I paste?",
          answer:
            "No. It parses the structure without inserting the markup into the active page. Scripts and inline event handlers are not executed, and external image or iframe resources are not loaded by the parser.",
        },
        {
          question: "Is my HTML or report saved anywhere?",
          answer:
            "No. The check and the report are made on this device. Your code and results are not sent to Kitfolio servers or saved in the browser, and reloading the page clears them. Site analytics (Google Analytics) count usage such as page visits and never include your code, element paths or results.",
        },
      ],
    },
    og: {
      ko: {
        title: "HTML 접근성 검사기",
        subtitle: "붙여 넣은 HTML에서 alt·label·헤딩 문제를 줄 위치까지",
      },
      en: {
        title: "HTML Accessibility Checker",
        subtitle: "Paste HTML, find alt, label and heading issues by line",
      },
    },
  },
  {
    slug: "color-contrast-checker",
    layout: "canvas",
    category: "accessibility",
    actions: ["check"],
    searchTerms: {
      ko: ["명도대비 검사", "명도대비", "색상 대비 검사", "웹접근성 색상", "웹접근성 색상 검사", "WCAG 대비 비율", "글자색 배경색 대비", "명도대비 4.5:1", "접근성 색상 확인"],
      en: ["color contrast checker", "contrast checker wcag", "wcag contrast ratio", "text contrast ratio", "WCAG 4.5:1 check", "accessible color suggestion"],
    },
    scope: { ko: "WCAG 2.2", en: "WCAG 2.2" },
    ready: true,
    indexable: true,
    verifiedAt: "2026-09-11",
    name: { ko: "명도대비 검사기", en: "Color Contrast Checker" },
    // 색각이상 시뮬레이터가 가장 직접적인 후속 작업이라 open-graph-preview 를 대체한다.
    relatedTools: ["color-blindness-simulator", "accessibility-checklist", "tailwind-palette-generator"],
    seo: {
      ko: {
        title: "명도대비 검사 | 미달이면 가장 가까운 통과 색 제안",
        description:
          "글자색과 배경색의 명도대비가 WCAG 2.2 기준을 넘는지 검사합니다. 미달이면 원래 색조를 살린 가장 가까운 통과 색을 제안합니다.",
        keywords: [
          "명도대비 검사",
          "명도대비",
          "명도 대비 검사기",
          "색상 대비 검사기",
          "WCAG 대비 비율",
          "웹접근성 색상",
          "웹접근성 색상 검사",
          "배경색 글자색 대비",
          "팔레트 접근성 검사",
          "color contrast checker",
        ],
      },
      en: {
        title: "Color Contrast Checker | Get the Closest Passing Color",
        description:
          "Check text and background contrast against WCAG 2.2 for body text, large text and UI. Failing pairs get the closest passing color, and palettes get a full matrix.",
        keywords: [
          "color contrast checker",
          "wcag contrast checker",
          "contrast checker wcag",
          "accessibility color checker",
          "contrast ratio calculator",
          "accessible color palette",
          "palette contrast matrix",
          "foreground background contrast",
        ],
      },
    },
    content: {
      ko: {
        card: "글자색과 배경색의 WCAG 명도대비를 검사하고, 미달하면 가장 가까운 통과 색을 제안합니다.",
        description:
          "글자색과 배경색의 명도대비가 WCAG 2.2 기준을 넘는지 검사합니다. 미달이면 원래 색조를 살린 가장 가까운 통과 색을 제안합니다.",
        howItWorks: [
          "검사 방식: 한 쌍은 단일 색상 검사, 여러 색은 팔레트 감사 고르기",
          "전경색·배경색: 실제 화면에 쓰는 HEX를 넣거나 색상 선택기로 고르기",
          "대비 비율과 판정: 본문 4.5:1, 큰 텍스트·UI 3:1 중 쓰려는 용도의 줄 확인하기",
          "통과 색상 제안: 미달이면 가장 가까운 통과 색을 적용해 다시 검사하기",
        ],
        aeo: {
          what: "명도대비 검사기는 글자색과 배경색의 대비 비율로 WCAG 2.2 통과 여부를 보여주고, 미달하면 가장 가까운 통과 색을 제안하는 도구입니다. 본문·큰 텍스트·UI 기준을 한 화면에서 비교하고, 여러 색은 팔레트 매트릭스로 모든 조합을 한 번에 봅니다.",
          who: "웹과 앱의 텍스트, 버튼, 입력창, 아이콘, 그래프 색상을 검수하는 디자이너와 프론트엔드 개발자를 위한 도구입니다.",
          how: "두 색의 sRGB 상대 휘도로 대비 비율을 계산하고, 여러 색상을 입력하면 모든 전경색·배경색 조합을 매트릭스로 비교합니다.",
          why: "낮은 대비로 인한 가독성 문제를 시안과 구현 단계에서 발견하고, 기준을 통과하는 대체 색상을 더 빠르게 찾기 위해 사용합니다.",
        },
        guide: [
          {
            heading: "웹접근성 명도대비, 무엇을 검사해야 하나요?",
            body: [
              "명도대비는 글자나 인터페이스 요소가 주변 배경과 얼마나 밝고 어둡게 구분되는지를 나타냅니다. 색상이 서로 달라 보여도 밝기가 비슷하면 대비 비율은 낮을 수 있습니다. 반대로 색조가 비슷해도 밝기 차이가 충분하면 더 높은 대비가 나올 수 있습니다.",
              "따라서 브랜드 컬러의 이름이나 육안 인상만으로 판단하지 말고, 실제 화면에서 함께 놓일 전경색과 배경색을 한 쌍으로 검사해야 합니다.",
            ],
          },
          {
            heading: "WCAG 대비 비율은 어떻게 계산되나요?",
            body: [
              "WCAG 2.2는 sRGB 색상의 상대 휘도를 이용합니다. 두 색 중 밝은 색의 상대 휘도를 L1, 어두운 색을 L2라고 하면 대비 비율은 (L1 + 0.05) / (L2 + 0.05)로 계산합니다. 같은 색끼리는 1:1이고 검정과 흰색은 최대 21:1입니다. 이 수치는 색이 예쁜지 평가하는 점수가 아니라, 특정 용도로 쓸 수 있는 최소한의 밝기 차이를 확인하는 기준입니다.",
              "판정 경계에서는 반올림하면 안 됩니다. 실제 계산값이 4.499:1이라면 화면상 4.50에 가까워 보여도 4.5:1 기준을 통과하지 않습니다. 이 도구는 원시 계산값으로 판정하고, 경계에 가까운 값은 소수점 셋째 자리까지 표시합니다.",
            ],
          },
          {
            heading: "본문·큰 글자·UI의 기준은 서로 다릅니다",
            body: [
              "일반 텍스트와 텍스트 이미지는 AA 4.5:1, AAA 7:1입니다. 큰 텍스트는 AA 3:1, AAA 4.5:1로 완화됩니다. UI 컴포넌트와 의미 있는 그래픽은 AA 3:1이며 별도의 AAA 기준이 없습니다.",
              "큰 텍스트는 일반적으로 18pt, CSS 기준 약 24px 이상인 텍스트를 말합니다. 굵은 글자는 14pt, 약 18.5px 이상이면 큰 텍스트 범주에 들어갈 수 있습니다. 다만 획이 매우 얇거나 형태가 특이한 글꼴은 같은 크기라도 실제로 더 흐리게 보일 수 있습니다. 기준을 간신히 통과한 색상이라면 글자 크기만 키우는 편법보다 대비 자체를 여유 있게 높이는 편이 안전합니다.",
              "로고와 순수 장식 텍스트, 비활성 상태의 UI는 일부 대비 요구에서 예외가 될 수 있습니다. 그러나 로고가 링크나 버튼 역할을 하거나, 비활성처럼 보이는 요소가 실제로 조작 가능하다면 별도 검토가 필요합니다.",
            ],
          },
          {
            heading: "버튼·입력창·아이콘은 어디를 재야 하나요?",
            body: [
              "UI 컴포넌트와 의미 있는 그래픽은 요소를 식별하거나 상태를 이해하는 데 필요한 부분이 인접한 색상과 3:1 이상 대비되어야 합니다. 입력창을 알아보는 유일한 단서가 테두리라면 테두리와 바깥 배경을 검사합니다. 체크박스의 체크 표시, 드롭다운 화살표, 선택 상태 표시, 사용자 정의 포커스 링처럼 기능이나 상태를 전달하는 시각 요소도 주변 색상과 비교해야 합니다.",
              "모든 버튼에 반드시 3:1 테두리가 필요한 것은 아닙니다. 버튼의 텍스트나 아이콘, 배치 맥락만으로 컨트롤의 존재가 분명하다면 전체 클릭 영역의 경계까지 표시할 의무는 없습니다. 대신 실제로 식별에 사용되는 텍스트·아이콘·상태 표시는 해당 기준을 충족해야 합니다.",
            ],
          },
          {
            heading: "팔레트 매트릭스는 이렇게 사용하세요",
            body: [
              "팔레트 감사는 각 색상을 전경색과 배경색으로 놓았을 때의 모든 조합을 보여줍니다. 먼저 본문 텍스트와 표면색 조합에서 4.5:1 이상인 셀을 찾고, 버튼 테두리·아이콘·차트 선처럼 비텍스트 요소에는 3:1 이상인 조합을 확인하세요. 브랜드의 강조색이 본문 텍스트에는 부족하더라도 큰 제목이나 굵은 아이콘에는 쓸 수 있습니다.",
              "매트릭스의 통과 셀이 많다고 좋은 팔레트인 것은 아닙니다. 실제 제품에서 함께 배치할 조합만 선택하고, 기본·호버·포커스·선택·오류 상태까지 확인해야 합니다. 같은 색이 밝은 배경에서는 통과하지만 어두운 배경에서는 실패할 수 있으므로 라이트·다크 테마가 있다면 각각 검사하세요.",
            ],
          },
          {
            heading: "기준에 미달한 색상은 어떤 순서로 수정하나요?",
            body: [
              "본문 텍스트라면 배경을 유지하고 글자색을 먼저 더 어둡거나 밝게 조정합니다. 브랜드 컬러를 반드시 유지해야 한다면, 그 색을 텍스트나 아이콘보다 넓은 배경 또는 장식 요소로 역할을 바꾸고 실제 정보에는 별도의 고대비 색상을 쓰는 편이 낫습니다.",
              "UI 테두리나 아이콘은 주변 배경과 3:1 이상이 되도록 조정합니다. 얇은 선은 수치상 통과해도 흐리게 보일 수 있으므로 대비에 여유를 둡니다. 큰 텍스트의 3:1 예외를 적용하려면 실제로 전달되는 크기와 굵기가 큰 텍스트 기준을 충족하는지 먼저 확인해야 합니다. 오류·성공·선택 상태는 색만 바꾸지 말고 텍스트, 아이콘, 패턴 또는 형태를 함께 제공합니다.",
              "이 도구의 수정 후보는 원래 hue를 유지하면서 밝기를 우선 조정하고, 화면에서 표현 가능한 sRGB 색역을 벗어날 때만 채도를 필요한 만큼 낮춥니다. 제안값은 빠른 출발점이지 브랜드 가이드와 실제 화면 검수를 대신하는 최종 정답은 아닙니다.",
            ],
          },
          {
            heading: "높은 명도대비만으로 색상 접근성이 끝나지는 않습니다",
            body: [
              "명도대비 기준과 '색상만으로 정보를 전달하지 말 것'은 별개의 요구사항입니다. 빨간색 오류와 초록색 성공 상태가 각각 배경과 충분히 대비되더라도, 색만 바뀌고 텍스트나 아이콘이 없다면 상태를 구분하지 못하는 사용자가 생깁니다. 오류 문구, 체크 아이콘, 선의 패턴, 직접적인 상태 라벨처럼 색 이외의 단서를 함께 제공해야 합니다.",
              "본문 속 링크를 밑줄 없이 색상만으로 구분한다면 링크색은 주변 일반 텍스트와 3:1 이상 차이가 나야 하고, 포커스나 호버 시에는 밑줄 같은 추가 시각 단서를 제공하는 방식이 권장됩니다. 가장 단순하고 안정적인 방법은 기본 상태에서도 링크에 밑줄이나 명확한 형태 차이를 두는 것입니다.",
            ],
          },
          {
            heading: "배포 전 색상 접근성 체크리스트",
            body: [
              "본문과 placeholder 텍스트가 실제 배경과 4.5:1 이상인지, 3:1 기준을 적용한 제목이 실제로 큰 텍스트 크기와 굵기를 충족하는지 확인합니다. 입력창 테두리, 아이콘, 포커스 표시, 선택 상태도 인접 색상과 3:1 이상이어야 합니다.",
              "라이트·다크 테마와 기본·호버·포커스·선택·오류 상태를 모두 확인하고, 그라디언트나 이미지 위 텍스트는 가장 대비가 낮은 영역에서도 읽히는지 봅니다. 마지막으로 오류와 상태, 차트 범례, 링크를 색상만으로 구분하고 있지 않은지 점검합니다.",
            ],
          },
        ],
        examples: [
          {
            title: "흰 배경 위 연한 회색 본문 텍스트",
            input: "전경색 #9CA3AF · 배경색 #FFFFFF",
            result: "2.54:1 · 본문 AA(4.5:1)는 물론 큰 텍스트·UI 기준(3:1)에도 미달",
            note: "본문 AA를 목표로 두고 전경색을 조정하면 #707782(4.52:1)가 제안됩니다. 회색 톤은 그대로 두고 밝기만 낮춘 값입니다.",
          },
          {
            title: "브랜드 블루 버튼 위의 흰 글자",
            input: "전경색 #FFFFFF · 배경색 #69A5E3",
            result: "2.60:1 · 큰 텍스트와 UI 컴포넌트 기준(3:1), 본문 AA(4.5:1) 모두 미달",
            note: "버튼 라벨이 작은 글자라면 조정 대상을 배경색으로 바꾸세요. #3F7AB5(4.50:1)이 제안되어 흰 글자를 그대로 쓸 수 있습니다.",
          },
          {
            title: "그레이 스케일 팔레트 5색 감사",
            input: "#0F172A #334155 #64748B #E2E8F0 #FFFFFF 붙여넣기",
            result: "5×5 매트릭스 25칸. 같은 색끼리인 5칸은 1:1이고, 나머지 20칸 중 본문 AA 이상이 10칸, 3:1 미만 미달이 6칸",
            note: "#64748B는 흰 배경에서 4.76:1로 본문에 쓸 수 있지만 #E2E8F0 위에서는 3.86:1이라 큰 글자·UI 용도까지만 가능합니다.",
          },
        ],
        limitations: [
          "입력한 두 개의 불투명 단색만 계산합니다. 그라디언트·사진·배경 이미지·반투명 오버레이는 위치마다 실제 배경색이 달라지므로, 가장 대비가 낮은 지점의 색을 직접 골라 따로 검사해야 합니다.",
          "투명도가 포함된 4자리·8자리 알파 HEX와 RGB·HSL·OKLCH 함수 표기는 아직 입력할 수 없습니다. 불투명 3자리·6자리 HEX로 변환해 입력하세요.",
          "한 쌍의 색상이 통과했다는 것은 그 조합이 기준을 만족한다는 뜻일 뿐, 페이지 전체가 WCAG나 한국형 웹 콘텐츠 접근성 지침을 준수한다는 뜻이 아닙니다. 키보드 접근, 대체 텍스트, 구조, 포커스, 상태 전달은 별도로 확인해야 합니다.",
          "수정 후보는 한쪽 색만 조정해서 목표에 도달할 수 있을 때만 제안합니다. 중간 밝기 배경처럼 어느 방향으로도 목표에 도달할 수 없는 조합에서는 억지로 후보를 만들지 않고 반대 색상도 함께 조정하도록 안내합니다.",
          "팔레트 감사는 한 번에 최대 12색까지 검사합니다. 색이 더 많다면 실제 화면에서 함께 쓰이는 색끼리 묶어 나눠 검사하세요.",
          "안티앨리어싱, 디스플레이 상태, 글꼴의 실제 획 두께는 계산에 반영되지 않습니다. 수치상 간신히 통과한 조합은 실제 화면에서 한 번 더 확인하는 편이 안전합니다.",
        ],
        sources: [
          {
            label: "W3C · WCAG 2.2 Understanding Contrast (Minimum)",
            url: "https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html",
          },
          {
            label: "W3C · WCAG 2.2 Understanding Non-text Contrast",
            url: "https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html",
          },
          {
            label: "W3C · WCAG 2.2 Understanding Use of Color",
            url: "https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html",
          },
          {
            label: "한국형 웹 콘텐츠 접근성 지침 2.2",
            url: "https://www.wa.or.kr/board/view.asp?sn=22592",
          },
        ],
      },
      en: {
        card: "Check WCAG contrast for a color pair and get a close passing color when it fails.",
        description:
          "Check text and background contrast against WCAG 2.2 for body text, large text and UI. Failing pairs get the closest passing color, and palettes get a full matrix.",
        howItWorks: [
          "Mode: choose Single pair for one combination or Palette audit for many colors",
          "Foreground and background: enter the HEX values your design uses, or pick them",
          "Ratio and results: check the row for your use, 4.5:1 for body text or 3:1 for large text and UI",
          "Passing suggestions: when a pair fails, apply the closest passing color and check again",
        ],
        aeo: {
          what: "The Color Contrast Checker shows whether a text and background pair meets WCAG 2.2 and suggests the closest passing color when it fails. It compares body text, large text and UI thresholds on one screen, and a palette matrix checks every pair at once.",
          who: "It is for designers and front-end developers reviewing text, controls, icons and data visualization colors for web or app interfaces.",
          how: "It calculates a contrast ratio from the sRGB relative luminance of two colors and compares every foreground and background pair when a palette is provided.",
          why: "It helps teams identify low-contrast combinations during design and implementation and find a close alternative that meets the selected target.",
        },
        guide: [
          {
            heading: "What should you test for accessible color contrast?",
            body: [
              "Color contrast describes how clearly foreground content differs in lightness from its background. Two colors can look different in hue while still having a low contrast ratio if their luminance is similar. The reverse is also true: similar hues can reach a high ratio when their lightness differs enough.",
              "Test the foreground and background colors that will actually appear together instead of judging a brand color by its name or by how it feels on its own.",
            ],
          },
          {
            heading: "How the WCAG contrast ratio is calculated",
            body: [
              "WCAG 2.2 uses the relative luminance of sRGB colors. If L1 is the relative luminance of the lighter color and L2 is that of the darker color, the ratio is (L1 + 0.05) / (L2 + 0.05). Identical colors have a ratio of 1:1, while black and white reach the maximum of 21:1. The ratio is not a visual quality score. It indicates whether a color pair reaches a minimum requirement for a specific use.",
              "Thresholds must be evaluated without rounding. A calculated ratio of 4.499:1 does not meet a 4.5:1 requirement. This tool uses the unrounded value for pass or fail and shows an additional decimal place near a threshold.",
            ],
          },
          {
            heading: "Text, large text and interface elements use different thresholds",
            body: [
              "Normal text and images of text need 4.5:1 for AA and 7:1 for AAA. Large text relaxes to 3:1 for AA and 4.5:1 for AAA. User interface components and meaningful graphics need 3:1 for AA and have no separate AAA threshold.",
              "Large text generally means at least 18pt, approximately 24 CSS pixels, or at least 14pt bold, approximately 18.5 CSS pixels. Very thin or unusual typefaces can appear less legible even when the calculated pair passes. When a result barely reaches the threshold, increasing the contrast is safer than relying on text size alone.",
              "Logotypes, purely decorative text and inactive controls can be exempt from some contrast requirements. A logo that also functions as a control, or a component that only appears disabled, requires separate review.",
            ],
          },
          {
            heading: "What to measure for controls and icons",
            body: [
              "Visual information required to identify a control or understand its state should have at least 3:1 contrast against adjacent colors. If a border is the only cue that an input exists, compare the border with the outer background. Check marks, dropdown arrows, selected-state indicators and custom focus rings should also be compared with the colors next to them.",
              "Not every button needs a 3:1 outline. If text, an icon or the surrounding context already identifies the control, the boundary of the full hit area does not have to be visible. The visual information people actually rely on must still meet its applicable contrast requirement.",
            ],
          },
          {
            heading: "How to use the palette matrix",
            body: [
              "The palette audit compares every color as both foreground and background. Start by finding text-and-surface pairs that reach 4.5:1. Use pairs at or above 3:1 for visible control boundaries, icons and essential chart lines. An accent color that fails for body text may still work for large text or a substantial icon.",
              "A palette is not automatically accessible because it contains many passing cells. Review only combinations that will appear together and include default, hover, focus, selected and error states. Audit light and dark themes separately, because the same foreground color can pass on one surface and fail on another.",
            ],
          },
          {
            heading: "How to fix a failing pair",
            body: [
              "For body text, keep the surface color and adjust the text lighter or darker first. If a brand color must remain unchanged, use it for a larger surface or for decoration and choose a separate high-contrast color for the information itself.",
              "Bring control boundaries and icons above 3:1 against their adjacent colors. Thin lines benefit from extra margin above the minimum. Apply the 3:1 large-text threshold only when the delivered size and weight actually meet the large-text definition. Add text, icons, patterns or shapes to error, success and selected states instead of relying on color alone.",
              "The suggested color keeps the original hue and adjusts lightness first. Chroma is reduced only when necessary to keep a candidate inside the sRGB gamut. Treat the result as a practical starting point, not a replacement for reviewing the actual interface and brand system.",
            ],
          },
          {
            heading: "Contrast is not the same as using color accessibly",
            body: [
              "Meeting a contrast ratio does not satisfy every color requirement. Red error and green success colors can each contrast strongly with the background while still being indistinguishable to a user when color is the only state cue. Add a visible label, icon, pattern or other non-color signal.",
              "When an inline link has no underline and color is the only difference, its color should differ from the surrounding text by at least 3:1 and gain another visual cue on focus or hover. Keeping an underline in the default state is the simpler and more robust choice.",
            ],
          },
          {
            heading: "Pre-release color accessibility checklist",
            body: [
              "Confirm that body text and placeholder text reach 4.5:1 against their actual backgrounds, and that every heading using the 3:1 threshold really is delivered at large-text size and weight. Input boundaries, icons, focus indicators and selected states should reach 3:1 against adjacent colors.",
              "Check light and dark themes along with default, hover, focus, selected and error states, and make sure text over an image or gradient stays readable in its lowest-contrast area. Finally, verify that links, errors, states and chart series are distinguishable without color alone.",
            ],
          },
        ],
        examples: [
          {
            title: "Light grey body text on white",
            input: "Foreground #9CA3AF, background #FFFFFF",
            result: "2.54:1, which misses body AA (4.5:1) and even the 3:1 large text and UI threshold",
            note: "Targeting body AA and adjusting the foreground suggests #707782 at 4.52:1: the same grey tone, only darker.",
          },
          {
            title: "White label on a brand blue button",
            input: "Foreground #FFFFFF, background #69A5E3",
            result: "2.60:1, below both the large text and UI component threshold (3:1) and body AA (4.5:1)",
            note: "If the label is small text, switch the adjusted role to the background. #3F7AB5 at 4.50:1 is suggested, so the white label can stay as it is.",
          },
          {
            title: "Auditing a five-color grey scale",
            input: "Paste #0F172A #334155 #64748B #E2E8F0 #FFFFFF",
            result: "A 5x5 matrix of 25 cells. Five same-color cells are 1:1, and of the remaining 20, ten reach body AA while six fall below 3:1",
            note: "#64748B reaches 4.76:1 on white and works for body text, but only 3.86:1 on #E2E8F0, where it is limited to large text and UI use.",
          },
        ],
        limitations: [
          "Only two opaque solid colors are calculated. Gradients, photographs, background images and translucent overlays create a different effective background across an element, so pick the color at the lowest-contrast point and test it separately.",
          "Four and eight digit alpha HEX values and rgb, hsl or oklch function syntax cannot be entered yet. Convert them to an opaque three or six digit HEX first.",
          "A passing pair means that combination meets the threshold, not that the page conforms to WCAG or to another accessibility standard. Keyboard support, text alternatives, document structure, focus behavior and status communication require separate testing.",
          "A suggestion is offered only when adjusting one color can reach the target. For combinations such as a mid-lightness background, where neither direction reaches the target, no candidate is forced and the tool asks you to adjust the other color too.",
          "The palette audit checks up to 12 colors at a time. For a larger system, split it into groups of colors that actually appear together.",
          "Anti-aliasing, display conditions and the real stroke weight of a typeface are not part of the calculation. A pair that barely passes on paper is worth checking once on the actual screen.",
        ],
        sources: [
          {
            label: "W3C · WCAG 2.2 Understanding Contrast (Minimum)",
            url: "https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html",
          },
          {
            label: "W3C · WCAG 2.2 Understanding Non-text Contrast",
            url: "https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html",
          },
          {
            label: "W3C · WCAG 2.2 Understanding Use of Color",
            url: "https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html",
          },
          {
            label: "Korean Web Content Accessibility Guidelines 2.2",
            url: "https://www.wa.or.kr/board/view.asp?sn=22592",
          },
        ],
      },
    },
    faq: {
      ko: [
        {
          question: "WCAG 2.2에서 일반 텍스트의 최소 명도대비는 얼마인가요?",
          answer:
            "AA 기준은 4.5:1이고 AAA 기준은 7:1입니다. placeholder와 호버·포커스 시 나타나는 텍스트도 실제로 사용자에게 보이는 텍스트라면 같은 기준으로 확인해야 합니다.",
        },
        {
          question: "큰 텍스트에는 왜 3:1 기준을 적용하나요?",
          answer:
            "큰 글자는 획과 면적이 커서 상대적으로 낮은 대비에서도 읽기 쉽기 때문입니다. 일반적으로 18pt(약 24px) 이상 또는 굵은 14pt(약 18.5px) 이상이어야 큰 텍스트로 봅니다.",
        },
        {
          question: "버튼과 아이콘도 4.5:1을 충족해야 하나요?",
          answer:
            "버튼의 텍스트에는 텍스트 기준을 적용합니다. 다만 컨트롤의 존재나 상태를 식별하는 데 필요한 테두리·아이콘·그래픽에는 일반적으로 3:1 기준을 적용합니다.",
        },
        {
          question: "대비 비율을 통과하면 색상 접근성을 모두 충족한 건가요?",
          answer:
            "아닙니다. 오류, 성공, 선택 상태처럼 의미가 있는 정보는 색상만으로 전달해서는 안 됩니다. 텍스트, 아이콘, 패턴 또는 형태를 함께 사용해야 합니다.",
        },
        {
          question: "가장 가까운 통과 색상은 어떻게 찾나요?",
          answer:
            "원래 색조를 유지한 채 밝기를 우선 조정하고, sRGB 색역을 벗어날 때만 채도를 필요한 만큼 낮춥니다. 목표 대비를 만족하는 후보 중 원본과의 지각 거리가 가장 작은 색상을 제안합니다.",
        },
        {
          question: "입력한 색상이나 팔레트가 어딘가에 저장되나요?",
          answer:
            "아니요. 대비 계산과 통과 색 제안은 이 기기 안에서 끝나고, 입력한 색은 Kitfolio 서버로 보내지 않으며 브라우저에도 저장하지 않습니다. 방문 통계(Google Analytics)에는 페이지 방문 같은 사용 정보만 집계되고 입력한 색은 담기지 않습니다.",
        },
      ],
      en: [
        {
          question: "What is the minimum WCAG 2.2 contrast ratio for normal text?",
          answer:
            "The Level AA requirement is 4.5:1 and the Level AAA requirement is 7:1. Visible placeholder text and text shown on hover or focus should be checked against the same applicable threshold.",
        },
        {
          question: "Why can large text use a 3:1 contrast ratio?",
          answer:
            "Larger letterforms are generally easier to read at a lower contrast. Large text is usually at least 18pt, about 24 CSS pixels, or at least 14pt bold, about 18.5 CSS pixels.",
        },
        {
          question: "Do buttons and icons need a 4.5:1 contrast ratio?",
          answer:
            "Button text follows the text requirement. Visual information needed to identify a control or its state, including essential borders, icons and graphics, generally follows the 3:1 non-text contrast requirement.",
        },
        {
          question: "Does a passing ratio make a color system fully accessible?",
          answer:
            "No. Information such as errors, success and selected states should not be communicated by color alone. Add text, an icon, a pattern or another visible cue.",
        },
        {
          question: "How does the checker find the closest passing color?",
          answer:
            "It keeps the original hue, adjusts lightness first, and reduces chroma only when required to stay inside the sRGB gamut. It selects a passing candidate with the shortest perceptual distance from the original color.",
        },
        {
          question: "Are my colors or palette saved anywhere?",
          answer:
            "No. Contrast checks and suggestions run on this device. The colors you enter are not sent to Kitfolio servers or saved in the browser, and site analytics (Google Analytics) count usage such as page visits without your colors.",
        },
      ],
    },
    og: {
      ko: {
        title: "명도대비 검사기",
        subtitle: "미달이면 가장 가까운 통과 색 제안 · 팔레트 매트릭스",
      },
      en: {
        title: "Color Contrast Checker",
        subtitle: "Get the closest passing color, or audit a whole palette",
      },
    },
  },
  {
    slug: "color-blindness-simulator",
    layout: "canvas",
    category: "accessibility",
    actions: ["check"],
    searchTerms: {
      ko: ["색각이상 시뮬레이터", "색약 시뮬레이터", "색각이상 시뮬레이션", "적록색약 시뮬레이션", "색맹이 보는 화면", "시안 색약 검수", "색약 테스트"],
      en: ["color blindness simulator", "colorblind simulator image", "color blindness simulator upload image", "red green color blindness view", "simulate color blindness"],
    },
    ready: true,
    indexable: true,
    verifiedAt: "2026-09-11",
    name: { ko: "색각이상 시뮬레이터", en: "Color Blindness Simulator" },
    relatedTools: ["color-contrast-checker", "tailwind-palette-generator", "css-gradient"],
    seo: {
      ko: {
        title: "색각이상 시뮬레이터 | 적록색약으로 본 시안을 원본과 나란히",
        description:
          "시안·스크린샷을 적록색약 등 색각 조건별로 바꿔 원본과 나란히 비교합니다. 색만으로 구분한 곳을 찾고, 이미지는 어디에도 올라가지 않습니다.",
        keywords: [
          "색각이상 시뮬레이터",
          "색약 시뮬레이터",
          "적록색약 시뮬레이션",
          "색맹 시뮬레이터",
          "색약 시뮬레이션",
          "색각이상 시뮬레이션",
          "색각이상 시안 검수",
          "color blindness simulator",
        ],
      },
      en: {
        title: "Color Blindness Simulator | Check Any Image Side by Side",
        description:
          "See a screenshot or mockup under protan, deutan, tritan and grayscale views, side by side with the original. Images stay on this device and are never uploaded.",
        keywords: [
          "color blindness simulator",
          "color vision deficiency simulator",
          "color blind design checker",
          "protan deutan tritan simulator",
          "accessibility color checker",
          "ui color accessibility",
          "color blind screenshot preview",
          "colorblind simulator image",
          "color blindness simulator upload image",
        ],
      },
    },
    content: {
      ko: {
        card: "시안·스크린샷을 색각 조건별로 바꿔 원본과 나란히 보고, 색만으로 구분한 곳을 찾습니다.",
        description:
          "시안·스크린샷을 적록색약 등 색각 조건별로 바꿔 원본과 나란히 비교합니다. 색만으로 구분한 곳을 찾고, 이미지는 어디에도 올라가지 않습니다.",
        howItWorks: [
          "시안 고르기: 화면 시안이나 스크린샷을 고르거나 끌어다 놓기 (없으면 예시 시안)",
          "보기 유형: Protan·Deutan·Tritan·흑백 점검 중 고르기 (빨강·초록 상태가 있으면 Deutan부터)",
          "시뮬레이션 강도: 100%는 완전한 경우, 낮은 값은 약한 경우로 맞추기",
          "원본과 비교: 색만으로 구분하던 요소가 비슷해지는지 나란히 보고 아이콘·문구 더하기",
        ],
        aeo: {
          what: "색각이상 시뮬레이터는 화면 시안이나 스크린샷을 적록·청황 색각이상과 흑백 조건으로 바꿔 원본과 나란히 보여주는 도구입니다. 색만으로 구분한 상태·차트·링크를 찾는 데 쓰며, 고른 이미지는 이 기기 밖으로 나가지 않습니다.",
          who: "상태색, 차트, 지도, 링크, 선택 요소의 색상 접근성을 검수하는 디자이너, 개발자와 PM을 위한 도구입니다.",
          how: "이미지를 브라우저에서 픽셀 단위로 변환하고 Protan·Deutan·Tritan 유형과 강도 또는 흑백 보기를 원본 옆에 표시합니다.",
          why: "색상 차이가 줄어들었을 때 의미와 상태도 함께 사라지는 디자인 문제를 개발 전달이나 배포 전에 찾기 위해 사용합니다.",
        },
        guide: [
          {
            heading: "색각이상 시뮬레이터로 무엇을 확인해야 하나요?",
            body: [
              "이 도구의 목적은 화면을 낯선 색으로 바꿔 보는 데 있지 않습니다. 색상 차이가 줄어들었을 때 정보의 의미, 상태, 우선순위까지 함께 사라지는지를 확인하는 것이 핵심입니다. 성공과 오류, 활성과 비활성, 차트의 여러 계열처럼 색상이 기능을 맡고 있는 영역을 중심으로 원본과 변환 결과를 비교해야 합니다.",
              "WCAG 2.2는 정보 전달, 동작 표시, 응답 유도, 시각 요소 구분에 색상만을 사용하지 않도록 요구합니다. 색을 없애야 한다는 뜻은 아닙니다. 색상을 쓰되 텍스트, 아이콘, 패턴, 형태, 위치 같은 다른 단서도 함께 제공해야 한다는 뜻입니다.",
            ],
          },
          {
            heading: "Protan·Deutan·Tritan은 무엇이 다른가요?",
            body: [
              "Protan은 적색 계열 신호가 달라지는 조건입니다. 일부 빨강이 어둡게 보이거나 녹색·갈색 계열과 가까워져 오류·성공 배지, 빨강·초록 차트 계열, 어두운 배경 위의 빨간 경고에서 문제가 드러나기 쉽습니다.",
              "Deutan은 녹색 계열 신호가 달라지는 조건입니다. 초록·빨강·갈색·주황의 구분이 함께 줄어들어 승인·대기 상태, 지도 범례, 완료율 색상 단계를 확인하기 좋습니다.",
              "Tritan은 청황 계열이 달라지는 조건입니다. 파랑·초록, 보라·빨강, 노랑·분홍 같은 조합의 차이가 줄어들어 파란 링크와 녹색 상태, 보라·빨강 계열 차트, 노란 강조 영역을 점검할 때 씁니다.",
              "이 구분은 검수할 위치를 찾기 위한 실무 요약입니다. 실제로 보이는 색은 원본 색상, 명도, 채도, 주변 배경과 시뮬레이션 강도에 따라 달라집니다. 이름만 보고 특정 색 조합이 반드시 실패한다고 단정하지 말고 실제 시안을 비교하세요.",
            ],
          },
          {
            heading: "시뮬레이션 강도는 어떻게 사용하나요?",
            body: [
              "강도 0%는 원본이고, 값을 높일수록 선택한 색각 조건에서 색상 차이가 더 크게 줄어든 결과를 보여줍니다. 100%는 가장 강한 조건에서도 정보가 유지되는지 확인하는 보수적인 검수값입니다. 먼저 100%에서 사라지는 구분을 찾고, 40~70% 구간에서도 같은 문제가 나타나는지 비교하면 수정 우선순위를 정하기 쉽습니다.",
              "사람마다 색 지각은 연속적으로 다르고 주변 조명, 디스플레이, 색 프로필도 결과에 영향을 줍니다. 한 강도의 이미지가 모든 사용자의 시야를 그대로 나타낸다고 보지 말고, 여러 조건에서도 의미가 유지되는 디자인을 목표로 삼으세요.",
            ],
          },
          {
            heading: "가장 먼저 봐야 할 화면 요소",
            body: [
              "상태와 피드백: 성공을 초록색으로만, 오류를 빨간색으로만 표시하면 두 색의 차이가 줄었을 때 의미도 사라집니다. 상태 텍스트와 서로 다른 아이콘을 함께 쓰세요. 입력 오류도 테두리 색상만 바꾸지 말고 해당 필드 가까이에 원인과 수정 방법을 적어야 합니다.",
              "차트와 데이터 시각화: 범례와 선·막대가 색으로만 연결되면 일부 계열이 합쳐져 보일 수 있습니다. 선 그래프에는 실선·점선·파선과 데이터 포인트 모양을 조합하고, 막대나 영역에는 패턴·테두리·직접 라벨을 쓸 수 있습니다. 순차 데이터는 색조를 늘리는 것보다 명도 단계를 충분히 벌리는 편이 안정적입니다.",
              "링크·탭·선택 상태: 본문 링크, 활성 탭, 선택된 카드가 색상만 달라지는지 확인하세요. 링크에는 밑줄을, 활성 탭에는 굵기나 하단 표시선을, 선택된 카드에는 체크 아이콘이나 테두리 형태를 더하면 색상 차이가 줄어도 상태가 남습니다.",
              "버튼·입력창·아이콘: 버튼 텍스트와 배경, 입력창 테두리와 바깥 배경, 의미 있는 아이콘과 인접 색상의 명도 차이를 확인해야 합니다. 시뮬레이션에서 흐려 보이는 조합은 명도대비 검사기에 두 색을 넣어 WCAG 비율을 수치로 확인하세요.",
            ],
          },
          {
            heading: "흑백 점검은 왜 필요한가요?",
            body: [
              "흑백 보기는 특정 색각 조건을 나타내는 기능이 아니라, 색상이라는 단서를 완전히 제거하는 스트레스 테스트입니다. 원본에서는 분명했던 상태·계열·선택 요소가 흑백에서 모두 같은 회색으로 합쳐진다면 색상 의존도가 높은 디자인일 가능성이 큽니다.",
              "이 도구의 흑백 변환은 채널 평균이 아니라 상대 휘도를 씁니다. 그래서 두 색의 명도대비 비율은 원본과 똑같이 유지되고 색상 단서만 사라집니다. 흑백에서도 구분되지 않는다면 그것은 대비 문제가 아니라 색상에만 의존한 설계라는 뜻입니다.",
              "흑백에서 모든 색이 서로 달라야 하는 것은 아닙니다. 텍스트 라벨, 아이콘, 패턴, 선의 형태로 같은 정보를 알아볼 수 있다면 목적을 달성한 것입니다. 중요한 질문은 '색이 없어도 원래 의미를 찾을 수 있는가'입니다.",
            ],
          },
          {
            heading: "문제를 발견했을 때 수정하는 순서",
            body: [
              "먼저 의미를 직접 말하는 텍스트 라벨을 추가하고, 성공·오류·주의·선택 상태에 서로 다른 아이콘이나 형태를 씁니다. 차트 계열에는 선 스타일, 포인트 모양, 패턴 또는 직접 라벨을 더합니다.",
              "그다음 전경색과 배경색, 인접한 데이터 색상의 명도 차이를 키웁니다. 중요한 상태를 작은 색 점 하나에 맡기지 말고 충분한 면적과 명확한 위치를 주세요. 수정한 시안은 세 가지 보기와 흑백에서 다시 확인합니다.",
              "색을 전부 없애거나 브랜드 팔레트를 버릴 필요는 없습니다. 색상은 빠른 인지와 강조에 유용합니다. 다만 색상 하나가 사라졌을 때 기능과 의미까지 사라지지 않도록 중복 단서를 설계해야 합니다.",
            ],
          },
          {
            heading: "색각 시뮬레이션과 명도대비 검사는 서로 다릅니다",
            body: [
              "색각 시뮬레이션은 서로 다른 색이 비슷하게 보일 가능성을 시각적으로 찾는 도구입니다. 명도대비 검사는 두 색의 상대 휘도 차이가 WCAG 기준을 충족하는지 수치로 판정합니다. 빨강과 초록이 각각 배경과 충분히 대비되어도 두 상태가 색으로만 구분된다면 여전히 문제가 될 수 있고, 반대로 색상 구분은 남아 있어도 글자와 배경의 명도대비가 부족할 수 있습니다.",
              "따라서 시뮬레이터에서 구분 문제를 찾은 뒤 명도대비 검사기로 실제 텍스트·UI 색상 쌍을 확인하는 순서가 좋습니다. 두 검사는 대체 관계가 아니라 보완 관계입니다.",
            ],
          },
          {
            heading: "배포 전 색상 접근성 체크리스트",
            body: [
              "성공·오류·주의·완료 상태에 텍스트나 아이콘이 함께 있는지, 차트 계열을 선 스타일·패턴·모양 또는 직접 라벨로도 구분할 수 있는지 확인합니다. 링크와 활성 탭, 선택된 카드에도 색상 외의 형태 차이가 있어야 합니다.",
              "글자와 아이콘, 입력창 테두리가 실제 배경과 충분히 대비되는지 보고, 라이트·다크 테마와 기본·호버·포커스·선택·오류 상태를 각각 확인합니다. 마지막으로 Protan·Deutan·Tritan과 흑백 보기에서 핵심 과업을 끝내는 데 필요한 정보가 남아 있는지 점검하세요.",
            ],
          },
        ],
        examples: [
          {
            title: "예시 시안의 상태 점을 Deutan 100%로 보기",
            input: "내장 예시 시안 · Deutan · 강도 100%",
            result: "완료 상태의 초록 #16A34A는 #958951로, 실패 상태의 빨강 #DC2626은 #8F801B로 수렴해 두 색의 대비 비율이 1.47:1에서 1.13:1로 떨어진다",
            note: "라벨 없이 점 색상만으로 상태를 표시한 영역은 사실상 구분되지 않습니다. 상태 텍스트나 서로 다른 아이콘을 함께 두어야 합니다.",
          },
          {
            title: "같은 시안을 Protan 100%와 비교",
            input: "내장 예시 시안 · Protan · 강도 100%",
            result: "같은 두 색이 #A49442와 #635923이 되어 색상은 비슷해지지만 명도 차이는 남아 대비 비율이 2.31:1이 된다",
            note: "유형에 따라 남는 단서가 다릅니다. Deutan에서 사라진 구분이 Protan에서는 밝기로 일부 남을 수 있으므로 세 유형을 모두 확인해야 합니다.",
          },
          {
            title: "흑백 점검으로 색상 의존도 확인",
            input: "내장 예시 시안 · 흑백 점검",
            result: "파란 링크 #2563EB는 #6D6D6D, 본문 글자 #334155는 #404040이 되어 명도대비 2.00:1은 그대로 유지되지만 색상 단서는 완전히 사라진다",
            note: "흑백 점검은 명도 차이를 그대로 두고 색상만 제거합니다. 여기서 합쳐지는 요소가 있다면 밑줄·아이콘·형태 같은 단서를 더해야 합니다.",
          },
        ],
        limitations: [
          "스크린샷에는 호버, 키보드 포커스, 로딩, 오류, 비활성, 드래그 같은 모든 상태가 담기지 않습니다. 중요한 상태마다 별도 이미지를 고르거나 실제 구현 화면에서 다시 확인해야 합니다.",
          "이미지 안의 요소가 색상 외 단서로 충분히 구분되는지는 사람이 판단해야 하므로 이 도구는 자동 합격 점수나 접근성 준수 판정을 제공하지 않습니다.",
          "시뮬레이션은 연구 모델을 사용한 근사 결과입니다. 개인별 색 지각과 실제 디스플레이 환경을 그대로 재현할 수는 없으므로, 픽셀 단위 절대값이 아니라 구분이 사라지는 위치를 찾는 검수 자료로 쓰세요.",
          "넓은 색역으로 저장된 이미지는 브라우저 캔버스의 처리 색 공간으로 변환되면서 원본과 색이 조금 달라질 수 있습니다.",
          "PNG·JPG·WebP만 지원하며 파일은 10MB, 해상도는 40메가픽셀까지 받습니다. 미리보기는 반응 속도를 위해 최대 2메가픽셀로 비율을 유지한 채 축소해 처리합니다.",
          "저시력 흐림, 백내장, 눈부심처럼 색각이상이 아닌 다른 시각 조건은 다루지 않습니다. 대비 부족 영역을 자동으로 표시하는 히트맵도 제공하지 않습니다.",
        ],
        sources: [
          {
            label: "W3C · WCAG 2.2 Understanding Use of Color",
            url: "https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html",
          },
          {
            label: "W3C · WCAG 2.2 Understanding Contrast (Minimum)",
            url: "https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html",
          },
          {
            label: "W3C · WCAG 2.2 Understanding Non-text Contrast",
            url: "https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html",
          },
          {
            label: "Machado, Oliveira, Fernandes · A Physiologically-based Model for Simulation of Color Vision Deficiency (2009)",
            url: "https://pubmed.ncbi.nlm.nih.gov/19834201/",
          },
          {
            label: "National Eye Institute · Types of Color Vision Deficiency",
            url: "https://www.nei.nih.gov/eye-health-information/eye-conditions-and-diseases/color-blindness/types-color-vision-deficiency",
          },
        ],
      },
      en: {
        card: "See a design under color vision conditions next to the original and find what relies on color alone.",
        description:
          "See a screenshot or mockup under protan, deutan, tritan and grayscale views, side by side with the original. Images stay on this device and are never uploaded.",
        howItWorks: [
          "Add a design: choose or drop a mockup or screenshot (or try the sample design)",
          "View: choose Protan, Deutan, Tritan or Grayscale (start with Deutan for red and green states)",
          "Simulation strength: 100% for the full condition, lower values for a milder form",
          "Compare with the original: find elements that only differed by color and add an icon or label",
        ],
        aeo: {
          what: "The Color Blindness Simulator shows a mockup or screenshot under red-green, blue-yellow and grayscale conditions next to the original. Use it to find states, charts and links that rely on color alone; images stay on this device.",
          who: "It is for designers, developers and product managers reviewing color accessibility in status indicators, charts, maps, links and selected controls.",
          how: "It processes image pixels locally and displays protan, deutan, tritan or grayscale views next to the original at the selected simulation strength.",
          why: "It helps teams find places where reduced color differences also remove meaning, state or visual separation before implementation or release.",
        },
        guide: [
          {
            heading: "What should you check with a color blindness simulator?",
            body: [
              "The purpose of this tool is not simply to recolor a screen. It is to reveal whether meaning, state and priority disappear when color differences become less distinct. Compare the original and simulated views around elements where color performs a function, including success and error states, active and inactive controls, and multiple chart series.",
              "WCAG 2.2 requires that color is not the only visual means of conveying information, indicating an action, prompting a response or distinguishing an element. This does not mean removing color. It means pairing color with text, icons, patterns, shapes, position or another visible cue.",
            ],
          },
          {
            heading: "How protan, deutan and tritan views differ",
            body: [
              "Protan describes a change in the red signal. Some reds appear darker or move closer to greens and browns, so red and green status badges, chart series, and red warnings on dark surfaces are where problems tend to show.",
              "Deutan describes a change in the green signal. Differences among greens, reds, browns and oranges decrease together, which makes it useful for approval states, map legends and progress color scales.",
              "Tritan affects the blue-yellow range. Differences can decrease among blue-green, purple-red and yellow-pink combinations, so use it to review blue links next to green states, purple and red charts, and yellow highlights.",
              "Treat these as a guide to where to look, not as a prediction that every listed pair will fail. The visible result depends on the source colors, luminance, saturation, background and the selected strength, so compare the actual design.",
            ],
          },
          {
            heading: "How to use simulation strength",
            body: [
              "At 0%, the result matches the original. Increasing the value reduces color differences according to the selected condition. A 100% view is a conservative stress test for checking whether information survives a strong transformation. Start at 100% to find lost distinctions, then compare intermediate values such as 40% to 70% to prioritize changes.",
              "Color perception varies continuously, and lighting, displays and color profiles also affect the result. Do not treat one setting as a universal view. Design so that meaning remains available across several conditions and strengths.",
            ],
          },
          {
            heading: "Elements to review first",
            body: [
              "Status and feedback: if success is only green and error is only red, the meaning can disappear when those colors move closer together. Add explicit status text and different icons. For form errors, do not rely on a colored border alone; place the cause and suggested correction near the field.",
              "Charts and data visualization: series connected to a legend by color alone can become indistinguishable. Combine solid, dashed and dotted lines with different point shapes, and use patterns, borders or direct labels for bars and areas. For sequential data, sufficiently separated luminance steps are often more reliable than adding more hues.",
              "Links, tabs and selected states: check whether inline links, active tabs and selected cards only change color. Add an underline to links, weight or an indicator line to active tabs, and a check icon or border treatment to selected cards.",
              "Controls and icons: review button text against its fill, input borders against the outer surface, and meaningful icons against adjacent colors. If a pair becomes difficult to see, enter its foreground and background colors in the contrast checker to measure the applicable WCAG ratio.",
            ],
          },
          {
            heading: "Why use a grayscale check?",
            body: [
              "Grayscale is a stress test that removes color as an information cue rather than a representation of any color vision condition. If states, series or selections collapse into the same gray, the design likely relies heavily on hue.",
              "This tool converts to gray using relative luminance rather than a channel average, so the contrast ratio between any two colors stays exactly what it was in the original and only the hue cue is removed. Anything that becomes indistinguishable here is a color-dependence problem, not a contrast problem.",
              "The goal is not to make every color look different in grayscale. The goal is to keep the same information available through labels, icons, patterns, line styles or other visible structure. Ask one practical question: can a user still identify the original meaning when color is removed?",
            ],
          },
          {
            heading: "How to fix a problem",
            body: [
              "Start by adding a text label that states the meaning directly, and use different icons or shapes for success, error, warning and selected states. Add line styles, point shapes, patterns or direct labels to chart series.",
              "Then increase the luminance difference between foreground and background or between adjacent data colors. Do not assign an important state to a tiny color dot; provide sufficient area and clear placement. Recheck the revised design in all three views and in grayscale.",
              "Color remains useful for fast recognition and emphasis. The objective is not to discard a brand palette but to ensure that removing a color difference does not also remove function or meaning.",
            ],
          },
          {
            heading: "Simulation and contrast checking answer different questions",
            body: [
              "A color vision simulation helps locate different colors that may become difficult to distinguish. A contrast checker measures whether the relative luminance between two colors reaches a WCAG threshold. Red and green states can each contrast strongly with their background while still failing when color is the only difference. A pair can also remain different in the simulation while the text-to-background contrast is too low.",
              "Use the simulator to locate a design risk, then measure the actual foreground and background pair in the contrast checker. The two tools complement each other.",
            ],
          },
          {
            heading: "Pre-release color accessibility checklist",
            body: [
              "Confirm that success, error, warning and completion states include text or an icon, and that chart series can be distinguished by line style, pattern, shape or a direct label. Links, active tabs and selected cards should carry a non-color cue as well.",
              "Check that text, icons and input boundaries have sufficient contrast against their actual background, and review light and dark themes along with default, hover, focus, selected and error states. Finally, confirm that the information required to complete the main task remains available in the protan, deutan, tritan and grayscale views.",
            ],
          },
        ],
        examples: [
          {
            title: "Viewing the sample design's status dots at deutan 100%",
            input: "Built-in sample design, deutan, strength 100%",
            result: "The completed state's green #16A34A becomes #958951 and the failed state's red #DC2626 becomes #8F801B, dropping the contrast between them from 1.47:1 to 1.13:1",
            note: "Anywhere status is shown by dot color without a label becomes effectively unreadable. Pair the dot with status text or a distinct icon.",
          },
          {
            title: "Comparing the same design at protan 100%",
            input: "Built-in sample design, protan, strength 100%",
            result: "The same two colors become #A49442 and #635923: the hues converge but a lightness difference remains, so the contrast between them is 2.31:1",
            note: "Different views leave different cues intact. A distinction lost under deutan can partly survive as lightness under protan, so check all three.",
          },
          {
            title: "Using the grayscale check for color dependence",
            input: "Built-in sample design, grayscale check",
            result: "The blue link #2563EB becomes #6D6D6D and body text #334155 becomes #404040, keeping the 2.00:1 contrast ratio intact while the hue cue disappears entirely",
            note: "Grayscale leaves luminance differences untouched and removes only color. Anything that merges here needs an underline, icon or shape cue.",
          },
        ],
        limitations: [
          "A screenshot does not include every hover, keyboard focus, loading, error, disabled or drag state. Upload separate images for important states and review the implemented interface as well.",
          "A person still needs to decide whether non-color cues preserve the information, so this tool does not produce an automatic accessibility score or conformance verdict.",
          "The simulation is an approximation based on a research model. It cannot reproduce every person's color perception or every display environment, so use it to locate lost distinctions rather than as an absolute pixel reference.",
          "Images saved in a wide gamut can shift slightly when the browser canvas converts them into its working color space.",
          "Only PNG, JPG and WebP are supported, up to 10MB and 40 megapixels. The preview is scaled down to at most 2 megapixels, preserving aspect ratio, to keep the controls responsive.",
          "Other visual conditions such as low-vision blur, cataracts or glare are out of scope, and no automatic heatmap of low-contrast areas is provided.",
        ],
        sources: [
          {
            label: "W3C · WCAG 2.2 Understanding Use of Color",
            url: "https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html",
          },
          {
            label: "W3C · WCAG 2.2 Understanding Contrast (Minimum)",
            url: "https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html",
          },
          {
            label: "W3C · WCAG 2.2 Understanding Non-text Contrast",
            url: "https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html",
          },
          {
            label: "Machado, Oliveira, Fernandes · A Physiologically-based Model for Simulation of Color Vision Deficiency (2009)",
            url: "https://pubmed.ncbi.nlm.nih.gov/19834201/",
          },
          {
            label: "National Eye Institute · Types of Color Vision Deficiency",
            url: "https://www.nei.nih.gov/eye-health-information/eye-conditions-and-diseases/color-blindness/types-color-vision-deficiency",
          },
        ],
      },
    },
    faq: {
      ko: [
        {
          question: "색각이상 시뮬레이터는 어떤 디자인을 검사할 수 있나요?",
          answer:
            "웹·앱 화면, 대시보드, 차트, 지도, 배너처럼 PNG·JPG·WebP 이미지로 저장하거나 캡처할 수 있는 시안을 검사할 수 있습니다. 상태색, 차트 계열, 링크와 선택 요소처럼 색상이 기능을 맡는 영역을 중심으로 비교하세요.",
        },
        {
          question: "Protan, Deutan, Tritan 보기는 무엇이 다른가요?",
          answer:
            "Protan과 Deutan은 주로 적록 계열 색상 차이가 줄어드는 조건을, Tritan은 일부 청황 계열 색상 차이가 줄어드는 조건을 보여줍니다. 같은 시안도 유형에 따라 구분하기 어려운 조합이 달라질 수 있습니다.",
        },
        {
          question: "시뮬레이션 강도는 몇 퍼센트로 확인해야 하나요?",
          answer:
            "먼저 100%에서 정보 구분이 유지되는지 확인하고, 40~70% 같은 중간값에서도 비교하세요. 한 값만 통과 기준으로 쓰기보다 여러 강도에서 상태와 의미가 유지되는지 보는 것이 좋습니다.",
        },
        {
          question: "흑백 보기는 왜 제공하나요?",
          answer:
            "색상을 완전히 제거했을 때도 텍스트, 아이콘, 패턴과 형태로 같은 정보를 구분할 수 있는지 확인하기 위해서입니다. 상대 휘도로 변환하므로 두 색의 명도대비 비율은 그대로 유지되고 색상 단서만 사라집니다.",
        },
        {
          question: "시뮬레이션 결과만으로 웹접근성 준수 여부를 알 수 있나요?",
          answer:
            "아닙니다. 시뮬레이션은 색상에만 의존한 디자인 문제를 찾는 검수 단계입니다. 글자와 배경, UI 요소의 실제 대비 비율은 명도대비 검사기로 확인하고 키보드·구조·대체 텍스트 같은 다른 접근성 항목도 별도로 검수해야 합니다.",
        },
        {
          question: "고른 시안 이미지가 어딘가에 저장되나요?",
          answer:
            "아니요. 이미지를 읽고 색을 바꾸는 일은 이 기기 안에서 끝나고, 이미지와 파일명은 Kitfolio 서버로 보내지 않으며 브라우저에도 저장하지 않습니다. 방문 통계(Google Analytics)에는 페이지 방문 같은 사용 정보만 집계되고 이미지나 파일명은 담기지 않습니다.",
        },
      ],
      en: [
        {
          question: "What designs can I check with the color blindness simulator?",
          answer:
            "You can review web and app screens, dashboards, charts, maps and other designs saved or captured as PNG, JPG or WebP. Focus on places where color communicates a state, series, link or selection.",
        },
        {
          question: "What is the difference between protan, deutan and tritan views?",
          answer:
            "Protan and deutan views reduce differences across parts of the red-green range, while tritan affects some blue-yellow combinations. A pair that remains distinct in one view can become difficult to separate in another.",
        },
        {
          question: "Which simulation strength should I use?",
          answer:
            "Start at 100% as a conservative stress test, then compare intermediate values such as 40% to 70%. Review whether meaning and state remain available across several strengths instead of treating one value as a universal threshold.",
        },
        {
          question: "Why does the tool include a grayscale view?",
          answer:
            "Grayscale removes color as an information cue and reveals where labels, icons, patterns or shapes are missing. It converts using relative luminance, so contrast ratios stay exactly as they were and only the hue cue is removed.",
        },
        {
          question: "Does the simulation confirm that a design meets web accessibility requirements?",
          answer:
            "No. The simulation helps find design problems that rely on color alone. Measure actual foreground and background pairs with a contrast checker, and review other requirements such as keyboard support, structure and text alternatives separately.",
        },
        {
          question: "Is my design image saved anywhere?",
          answer:
            "No. The image is read and recolored on this device. The image and its filename are not sent to Kitfolio servers or saved in the browser, and site analytics (Google Analytics) count usage such as page visits without your image or filename.",
        },
      ],
    },
    og: {
      ko: {
        title: "색각이상 시뮬레이터",
        subtitle: "시안의 상태색·차트·선택 요소를 색각 조건별로 비교",
      },
      en: {
        title: "Color Blindness Simulator",
        subtitle: "Compare UI states, charts and controls across color vision conditions",
      },
    },
  },
  {
    slug: "text-scaling-checker",
    layout: "canvas",
    category: "accessibility",
    actions: ["check"],
    searchTerms: {
      ko: ["텍스트 확대 검사", "200% 확대 테스트", "320px 리플로", "WCAG 리플로 테스트", "웹접근성 텍스트 간격", "줄 간격 접근성", "Tailwind 리플로 테스트"],
      en: ["text spacing bookmarklet alternative", "wcag reflow test", "wcag 1.4.12 text spacing", "200% text zoom test", "text spacing check", "320px reflow"],
    },
    scope: { ko: "WCAG 2.2", en: "WCAG 2.2" },
    ready: true,
    indexable: true,
    verifiedAt: "2026-09-13",
    name: { ko: "텍스트 확대·간격 검사기", en: "Text Scaling & Spacing Checker" },
    // 확대 문제가 구조에서 비롯될 때의 다음 검사, 단위 조정, 색상 검사 순서로 잇는다.
    relatedTools: ["html-accessibility-checker", "css-unit-converter", "color-contrast-checker"],
    seo: {
      ko: {
        title: "텍스트 확대·간격 검사 | 200%·320px 리플로를 원본과 나란히",
        description:
          "HTML·CSS·JSX 코드에 200% 확대, 320px 리플로, WCAG 간격을 적용해 원본과 비교합니다. 넘치는 요소 후보도 찾습니다.",
        keywords: [
          "웹접근성 텍스트 확대",
          "웹접근성 글자 크기",
          "200% 확대 테스트",
          "400% 확대 테스트",
          "320px 리플로",
          "WCAG 리플로",
          "텍스트 간격 기준",
          "글자 간격 접근성",
          "줄간격 접근성",
          "WCAG 1.4.12",
          "텍스트 확대 검사기",
          "HTML 확대 테스트",
          "JSX 접근성 검사",
          "React 텍스트 확대 검사",
          "Tailwind 접근성 검사",
          "Tailwind 리플로 테스트",
        ],
      },
      en: {
        title: "Text Scaling & Spacing Checker | Paste Code, Skip the Bookmarklet",
        description:
          "Paste HTML, CSS or JSX with Tailwind and compare 200% text, 320px reflow and WCAG text spacing against the original. Your code stays on this device.",
        keywords: [
          "text scaling checker",
          "wcag text resize test",
          "200 percent text resize",
          "400 percent zoom accessibility",
          "320 css pixel reflow test",
          "wcag reflow checker",
          "wcag reflow test",
          "text spacing bookmarklet",
          "text spacing checker",
          "wcag 1.4.12 test",
          "letter spacing accessibility",
          "line height accessibility",
          "html css accessibility preview",
          "jsx accessibility checker",
          "react text resize test",
          "tailwind accessibility test",
          "tailwind reflow checker",
        ],
      },
    },
    content: {
      ko: {
        card: "코드를 붙여 넣으면 200% 확대, 320px 리플로, WCAG 간격을 적용한 화면을 원본과 나란히 보여줍니다.",
        description:
          "HTML·CSS·JSX 코드에 200% 확대, 320px 리플로, WCAG 간격을 적용해 원본과 비교합니다. 넘치는 요소 후보도 찾습니다.",
        howItWorks: [
          "소스 형식: 마크업은 HTML·텍스트, React 컴포넌트는 JSX·TSX를 고르고 코드와 CSS 붙여 넣기",
          "검사 프리셋: 텍스트 200%·리플로 320px·텍스트 간격 중 고르기",
          "미리보기 적용: 원본과 검사 결과를 나란히 보기 (처음이면 예시 불러오기)",
          "문제 후보: 넘치거나 잘릴 수 있는 요소를 미리보기에서 확인하고 수동 확인 항목 점검하기",
        ],
        aeo: {
          what: "텍스트 확대·간격 검사기는 붙여 넣은 HTML·CSS나 JSX·Tailwind 코드에 200% 글자 확대, 320px 리플로, WCAG 텍스트 간격을 적용해 원본과 나란히 보여주는 도구입니다. 넘치거나 잘리는 요소 후보를 찾으며, 코드는 실행하지 않고 이 기기 밖으로 나가지 않습니다.",
          who: "200% 글자 확대, 320px 반응형 재배치와 사용자 텍스트 간격 변경을 검수하는 퍼블리셔, React 개발자, 디자이너와 QA 담당자를 위한 도구입니다.",
          how: "JSX는 실행하지 않고 구문만 읽어 마크업으로 바꾸고, 마크업에 쓰인 Tailwind 클래스로 CSS를 만든 뒤, 격리된 preview에 텍스트 200%·320 CSS px viewport·WCAG 간격값을 적용해 오버플로와 잘림 후보를 측정합니다.",
          why: "고정 width·height, 줄바꿈 차단과 좁은 control 때문에 확대 시 정보나 기능이 사라지는 문제를 컴포넌트 단계에서, 배포 전에 찾기 위해 사용합니다.",
        },
        guide: [
          {
            heading: "웹접근성에서 글자 크기는 어떻게 검사하나요?",
            body: [
              "WCAG 2.2에는 모든 웹페이지가 반드시 사용해야 하는 하나의 최소 폰트 크기가 정해져 있지 않습니다. 작은 글자가 무조건 괜찮다는 뜻은 아닙니다. 사용자가 브라우저나 사용자 설정으로 텍스트를 키웠을 때 내용과 기능을 잃지 않는지가 핵심 검사 대상입니다. 글자 크기를 하나의 숫자로 고정해 검사하면 화면 크기, 글꼴, 언어와 사용자의 확대 방식에 따라 달라지는 실제 문제를 놓치기 쉽습니다.",
              "이 도구는 세 가지 조건을 분리해 보여줍니다. 텍스트 200%는 글자만 두 배가 됐을 때 고정된 카드와 control이 버티는지 확인합니다. 리플로 320px은 좁은 viewport에서 페이지가 한 방향으로 다시 배치되는지 확인합니다. 텍스트 간격은 사용자가 줄·문단·글자·단어 간격을 넓혀도 정보가 사라지지 않는지 확인합니다.",
            ],
          },
          {
            heading: "텍스트 200%와 브라우저 200% 확대는 같은가요?",
            body: [
              "WCAG 1.4.4의 목적은 텍스트를 최대 200%까지 키워도 내용이나 기능이 잘리거나 가려지지 않게 하는 것입니다. 브라우저는 전체 페이지 zoom, 텍스트 전용 확대, 사용자 글꼴 설정처럼 여러 방식을 제공할 수 있습니다. 이 검사기의 텍스트 200% 프리셋은 각 요소의 계산된 글자 크기만 두 배로 만들고 width·height·padding은 그대로 둡니다. 고정된 컨테이너가 텍스트 증가를 견디는지 빠르게 찾기 위한 보수적인 stress test입니다.",
              "따라서 preview가 실제 브라우저의 full-page zoom과 픽셀 단위로 같지는 않습니다. 운영 화면에서는 Chrome, Edge, Firefox 또는 Safari의 실제 확대 기능으로 100%부터 200% 사이의 단계도 확인해야 합니다. 특히 media query가 바뀌는 구간, sticky header, modal과 form control은 실제 페이지에서 다시 테스트하세요.",
            ],
          },
          {
            heading: "320px 리플로와 400% 확대는 어떤 관계인가요?",
            body: [
              "WCAG 1.4.10은 일반적으로 세로로 읽는 콘텐츠가 320 CSS px 너비에서 정보와 기능을 잃지 않고, 페이지 전체를 가로·세로 두 방향으로 반복 스크롤하지 않도록 요구합니다. 320 CSS px는 시작 viewport가 1280 CSS px일 때 브라우저를 400% 확대한 것과 동등한 폭입니다.",
              "그래서 이 도구는 화면을 단순히 네 배 확대하는 필터를 사용하지 않습니다. 원본 preview의 내부 viewport를 1280px, 검사 preview를 320px로 실제 변경합니다. 이렇게 해야 좁은 화면을 겨냥한 반응형 CSS가 동작하고 여러 열이 쌓이거나 navigation이 재배치되는 모습을 확인할 수 있습니다.",
              "데이터 표, 지도, 다이어그램처럼 의미를 이해하거나 조작하기 위해 2차원 배치가 필요한 영역은 수평 스크롤이 허용될 수 있습니다. 그렇더라도 페이지 전체가 아니라 해당 영역만 스크롤되는지, 표의 각 칸 안 텍스트가 불필요하게 잘리지 않는지는 확인해야 합니다.",
            ],
          },
          {
            heading: "WCAG 텍스트 간격 기준은 무엇인가요?",
            body: [
              "WCAG 1.4.12는 줄 높이 글자 크기의 1.5배, 문단 뒤 간격 2배, 글자 간격 0.12배, 단어 간격 0.16배를 동시에 적용했을 때 콘텐츠나 기능 손실이 없어야 한다고 설명합니다.",
              "이 값을 사이트의 기본 typography로 반드시 사용하라는 기준은 아닙니다. 사용자가 자신의 읽기 필요에 맞춰 author style을 덮어쓸 수 있어야 하고, 그 결과 문구·버튼·입력창·tooltip이 잘리거나 사라지지 않아야 한다는 뜻입니다. 검사기는 현재 값이 기준보다 이미 크다면 줄이지 않고 네 속성만 확대합니다.",
              "언어와 문자 체계에 따라 일부 간격 속성의 효과는 다릅니다. 한글은 띄어쓰기가 있는 문장에서 word-spacing 영향이 나타나지만, 실제 문구가 짧거나 공백이 없다면 차이가 작을 수 있습니다. 한국어·영어·숫자가 섞인 실제 서비스 문구로 확인하는 편이 안전합니다.",
            ],
          },
          {
            heading: "JSX·TSX와 Tailwind 화면은 어떻게 검사하나요?",
            body: [
              "React 프로젝트의 화면은 HTML 파일로 존재하지 않습니다. 브라우저에서 완성된 마크업을 복사해 오려면 이미 화면을 띄운 뒤여야 하고, 그때는 이미 수정 비용이 커진 상태입니다. 소스 형식을 JSX·TSX로 바꾸면 컴포넌트 코드를 그대로 붙여넣어 확대·리플로·간격을 컴포넌트 단계에서 확인할 수 있습니다.",
              "이 도구는 붙여넣은 코드를 실행하지 않습니다. 구문만 읽어 트리를 만들고 거기서 마크업을 조립합니다. className은 class로, style 객체는 CSS 문자열로 바꾸고, cn()·clsx()로 조립한 클래스는 문자열 부분을 모읍니다. 삼항 연산자는 서로 충돌하는 클래스가 함께 붙지 않도록 앞 분기를 사용합니다. 값을 알 수 없는 표현식은 비우지 않고 식 자체를 자리표시자 텍스트로 넣습니다. 글자가 사라지면 확대 검사에서 가장 중요한 길이 정보가 함께 사라지기 때문입니다.",
              "Tailwind 클래스로 스타일 만들기를 켜면 마크업에 실제로 쓰인 클래스만 골라 브라우저 안에서 Tailwind CSS를 만듭니다. CDN 스크립트나 빌드 서버를 부르지 않으므로 입력한 코드가 페이지 밖으로 나가지 않는다는 전제는 그대로입니다. 프로젝트가 정의한 색·간격 토큰이 있다면 @theme 블록을 CSS 입력 영역에 함께 붙여넣으세요. CSS가 만들어지지 않은 클래스는 결과 아래 안내로 따로 알려 줍니다.",
              "대신 컴포넌트 내부는 알 수 없습니다. 직접 만든 컴포넌트는 이름으로 짐작할 수 있으면 대응 요소(Button은 button, Link는 a)로, 아니면 스타일이 걸린 컨테이너로 그립니다. map으로 그리는 목록은 항목 3개로 반복해 좁은 화면에서 줄바꿈이 어떻게 일어나는지 볼 수 있게 합니다. 실제 데이터 길이와 컴포넌트 내부 마크업은 운영 화면에서 다시 확인하세요.",
            ],
          },
          {
            heading: "어떤 CSS에서 확대 문제가 자주 생기나요?",
            body: [
              "고정된 width와 height: 카드에 height 200px와 overflow: hidden을 함께 사용하면 기본 문구는 맞더라도 확대된 문구나 번역된 긴 문구가 잘릴 수 있습니다. 꼭 필요한 경우가 아니라면 자연스러운 높이, min-height, 내부 여백과 줄바꿈을 사용하세요. 고정 width가 320px viewport보다 크면 페이지 전체의 가로 오버플로 원인이 됩니다.",
              "줄바꿈을 막는 white-space: nowrap은 날짜, 코드, 한 줄 label에 유용하지만 긴 버튼 문구나 navigation 전체에 적용하면 좁은 화면에서 벗어날 수 있습니다. 문구가 반드시 한 줄이어야 하는지 확인하고, 필요하면 control이 늘어나거나 해당 영역만 스크롤되도록 설계하세요.",
              "절대 위치와 고정 위치: position absolute로 문구와 아이콘 위치를 픽셀에 맞추면 글자 크기나 줄 수가 바뀔 때 서로 겹칠 수 있습니다. position fixed인 header와 하단 액션도 확대 후 본문을 가릴 수 있습니다. flow layout, flex·grid의 자연스러운 크기 계산과 충분한 padding을 우선하세요.",
              "제한된 line-height와 overflow: 글자 크기는 커지는데 line-height를 고정된 작은 px로 유지하면 위아래 획이 겹치거나 control 안에서 잘릴 수 있습니다. 단일 행 입력처럼 높이가 제한된 컴포넌트도 실제 확대 상태에서 텍스트가 중앙에 보이는지 확인해야 합니다.",
              "viewport 단위만 사용한 글자 크기: font-size를 2vw처럼 viewport 변화에만 의존하게 하면 브라우저 확대와 breakpoint 변화에서 기대한 200% 증가가 나오지 않을 수 있습니다. clamp()를 쓰더라도 rem 기반 최소·기본값과 확대 결과를 함께 확인하세요.",
            ],
          },
          {
            heading: "px를 쓰면 접근성에 실패하고 rem을 쓰면 통과하나요?",
            body: [
              "그렇게 단순하지 않습니다. 현대 브라우저의 full-page zoom은 px로 지정한 글자도 함께 확대할 수 있으므로 px 사용이 곧 WCAG 실패라는 설명은 정확하지 않습니다. 반대로 rem을 사용해도 부모 컨테이너의 height가 고정돼 있거나 overflow를 숨기면 내용은 잘릴 수 있습니다. 최종 판단은 단위 이름이 아니라 확대 후 콘텐츠와 기능이 유지되는지에 달려 있습니다.",
              "다만 rem과 em은 사용자의 기본 글자 크기 설정을 반영하고 글자와 관련된 padding·gap·container가 함께 확장되도록 설계할 때 유용합니다. font-size는 rem, 컴포넌트 내부 간격은 em, 최대 너비는 rem처럼 의도를 나눠 사용할 수 있습니다. 기존 px 값을 바꿀 때는 CSS 단위 변환기를 사용하되, 변환만 하고 끝내지 말고 이 검사기와 실제 브라우저에서 결과를 다시 확인하세요.",
            ],
          },
          {
            heading: "이미지로 된 텍스트는 왜 별도로 봐야 하나요?",
            body: [
              "이미지 안의 글자는 일반 HTML 텍스트처럼 사용자가 글꼴, 크기, 색상과 간격을 바꾸기 어렵고 확대 시 선명도가 떨어질 수 있습니다. 로고처럼 시각 표현이 본질적인 경우를 제외하면 실제 텍스트와 CSS를 사용하는 편이 좋습니다. 이 도구는 외부 이미지를 불러오지 않고 이미지 안의 문자를 인식하지 않으므로, 시안과 구현 화면에서 이미지로 된 텍스트가 있는지 직접 확인해야 합니다.",
            ],
          },
          {
            heading: "검사 결과는 어떻게 해석해야 하나요?",
            body: [
              "페이지 가로 오버플로는 검사 viewport보다 document가 넓어진 상태입니다. 내용 잘림 가능성은 텍스트가 있는 영역에서 scroll 크기가 client box보다 크면서 overflow가 숨겨진 경우입니다. 수평 스크롤 영역 검토는 특정 컴포넌트가 별도 가로 스크롤을 갖는 상태로, 표나 다이어그램이라면 허용 가능한 예외일 수 있습니다.",
              "결과는 원본에도 있던 문제와 이 프리셋에서 새로 생긴 문제를 구분해 보여줍니다. 확대 때문에 생긴 문제인지, 원래부터 좁았던 컨테이너인지를 나눠 보면 수정 우선순위를 정하기 쉽습니다.",
              "자동 후보가 없다고 해서 기준을 통과한 것은 아닙니다. 텍스트끼리 겹쳤는지, 기능을 실행할 수 있는지, 말줄임된 전체 문구가 다른 방법으로 제공되는지와 실제 브라우저 확대는 사람이 확인해야 합니다. preview는 문제를 찾는 지도이지 합격 도장을 찍는 심사관이 아닙니다.",
            ],
          },
          {
            heading: "배포 전 권장 검사 순서",
            body: [
              "먼저 실제 서비스의 대표적인 짧은 문구와 가장 긴 문구를 각각 준비합니다. 텍스트 200%에서 카드, 버튼, 입력창, 탭과 tooltip의 내용 손실을 확인하고, 리플로 320px에서 페이지 전체 가로 스크롤과 고정 UI 가림을 확인합니다. 텍스트 간격에서는 문단·control·배지의 잘림과 겹침을 봅니다.",
              "감지된 요소의 고정 width·height, overflow와 nowrap 사용 이유를 검토한 다음, 실제 운영 화면에서 브라우저 확대와 키보드 조작을 다시 테스트하세요. 구조 문제가 의심되면 HTML 접근성 검사기로 헤딩·랜드마크·DOM 순서를 확인하고, 실제 색상은 명도대비 검사기에서 별도로 측정합니다.",
            ],
          },
        ],
        examples: [
          {
            title: "예시 카드를 텍스트 200%로 검사",
            input: "예시 불러오기로 채운 summary-card (width 560px · height 230px · overflow: hidden) · 프리셋 텍스트 200% · viewport 768px",
            result:
              "후보 1개. section 에서 CLIP-001 세로 내용 잘림 가능성: clientHeight 228px 안에 콘텐츠가 448px",
            note: "글자만 두 배가 됐을 뿐인데 콘텐츠 높이가 카드의 두 배에 가까워집니다. 카드 아래쪽의 저장 버튼과 링크가 화면에서 사라진다는 뜻이라 고정 height 를 min-height 로 바꿔야 합니다.",
          },
          {
            title: "같은 카드를 리플로 320px로 검사",
            input: "같은 입력 · 프리셋 리플로 320px (원본 1280px → 검사 320px)",
            result:
              "후보 2개. 문서 전체에서 REFLOW-001 페이지 가로 오버플로(scrollWidth 560px · clientWidth 320px), section 에서 REFLOW-002 화면 밖으로 벗어난 요소(오른쪽 경계 560px)",
            note: "고정 width 560px 하나가 원인입니다. 카드 안의 문단·버튼도 함께 넘치지만 원인이 되는 가장 바깥 요소만 카드로 묶어 수정 위치를 하나로 좁혀 줍니다.",
          },
          {
            title: "같은 카드를 텍스트 간격으로 검사",
            input: "같은 입력 · 프리셋 텍스트 간격 · viewport 768px",
            result:
              "후보 1개. section 에서 CLIP-001: clientHeight 228px 안에 콘텐츠가 260px. 문단의 line-height 는 28.8px에서 36px로, margin-bottom 은 6px에서 32px로, letter-spacing 은 0에서 1.92px로 늘어납니다",
            note: "글자 크기는 그대로인데 간격만 넓혀도 카드를 넘칩니다. 확대와 간격은 서로 다른 조건이라 프리셋을 나눠 각각 확인해야 하는 이유입니다.",
          },
          {
            title: "Tailwind 컴포넌트를 JSX 그대로 검사",
            input:
              "소스 형식 JSX·TSX · Tailwind 클래스로 스타일 만들기 켬 · 예시 불러오기로 채운 ReleaseSummaryCard (h-[230px] w-[560px] overflow-hidden · 배지 줄에 whitespace-nowrap) · CSS 영역에 @theme { --color-brand: #275583 } · 프리셋 리플로 320px",
            result:
              "후보 2개. 문서 전체에서 REFLOW-001 페이지 가로 오버플로(scrollWidth 560px · clientWidth 320px), section 에서 REFLOW-002 화면 밖으로 벗어난 요소. 안내에 표현식 4개를 자리표시자로 바꿨고 map 목록 1개를 항목 3개로 그렸다고 표시됩니다",
            note: "w-[560px] 하나가 320px 화면을 넘기는 원인입니다. @theme 를 함께 붙여넣었기 때문에 프로젝트 전용 토큰인 text-brand 도 미인식 클래스로 잡히지 않고 실제 색으로 그려집니다.",
          },
        ],
        limitations: [
          "실제 브라우저 확대를 그대로 복제하지 않습니다. 텍스트 200%는 계산된 글자 크기만 두 배로 만드는 보수적인 stress test이고, full-page zoom은 여백·이미지·media query까지 함께 바꿉니다. 최종 확인은 실제 브라우저의 확대 기능으로 해야 합니다.",
          "JavaScript를 실행하지 않습니다. JSX·TSX도 구문만 읽어 마크업으로 바꿉니다. React hydration, 스크립트로 열리는 모달, 런타임에 바뀌는 클래스와 동적 상태는 재현되지 않습니다.",
          "직접 만든 컴포넌트의 내부 마크업은 알 수 없습니다. 이름으로 짐작되는 것(Button·Link·Image 등)은 대응 요소로, 나머지는 스타일이 걸린 컨테이너로 그리거나 자식만 남깁니다. 전개 prop({...props})의 값도 호출하는 쪽에 있어 적용하지 않습니다.",
          "표현식의 실제 값은 알 수 없습니다. {user.name} 같은 부분은 식 자체를 자리표시자 텍스트로 넣으므로 실제 문구 길이와 다릅니다. map 목록은 항목 3개로 고정해 반복합니다.",
          "Tailwind 스타일은 이 도구에 포함된 기본 테마 기준으로 만듭니다. 프로젝트의 tailwind.config·플러그인·@theme 정의를 CSS 입력 영역에 함께 붙여넣지 않으면 해당 클래스는 CSS가 만들어지지 않고 안내에만 표시됩니다.",
          "외부 웹폰트·이미지·stylesheet를 불러오지 않습니다. 시스템 글꼴로 렌더링되므로 실제 운영 화면과 줄바꿈 위치가 달라질 수 있고, 이미지는 크기만 유지한 중립 placeholder로 표시됩니다.",
          "겹침은 자동으로 판정하지 않습니다. 두 텍스트가 실제로 겹쳤는지, 겹침 때문에 기능이 가려졌는지는 preview를 눈으로 확인해야 합니다.",
          "지도·데이터 표·다이어그램이 리플로 예외에 해당하는지 자동으로 분류하지 않습니다. 수평 스크롤 영역은 후보로만 표시하고 예외 여부는 사람이 판단합니다.",
          "입력은 HTML·텍스트 200,000자, CSS 100,000자, 요소 10,000개까지 검사합니다. 더 큰 화면은 컴포넌트 단위로 나눠 검사하세요.",
          "감지 결과가 0개라는 것은 WCAG나 한국형 웹 콘텐츠 접근성 지침을 준수한다는 뜻이 아닙니다. 이 도구는 점수나 합격 여부를 제공하지 않습니다.",
        ],
        sources: [
          {
            label: "W3C · WCAG 2.2 Understanding Resize Text",
            url: "https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html",
          },
          {
            label: "W3C · WCAG 2.2 Understanding Reflow",
            url: "https://www.w3.org/WAI/WCAG22/Understanding/reflow.html",
          },
          {
            label: "W3C · WCAG 2.2 Understanding Text Spacing",
            url: "https://www.w3.org/WAI/WCAG22/Understanding/text-spacing.html",
          },
          {
            label: "W3C · WCAG 2.2 Understanding Images of Text",
            url: "https://www.w3.org/WAI/WCAG22/Understanding/images-of-text.html",
          },
          {
            label: "MDN · iframe sandbox",
            url: "https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/iframe#sandbox",
          },
          {
            label: "MDN · Content Security Policy",
            url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy",
          },
          {
            label: "React · Writing Markup with JSX",
            url: "https://react.dev/learn/writing-markup-with-jsx",
          },
          {
            label: "Tailwind CSS · Theme variables",
            url: "https://tailwindcss.com/docs/theme",
          },
        ],
      },
      en: {
        card: "Paste code to compare 200% text, 320px reflow and WCAG spacing side by side with the original.",
        description:
          "Paste HTML, CSS or JSX with Tailwind and compare 200% text, 320px reflow and WCAG text spacing against the original. Your code stays on this device.",
        howItWorks: [
          "Source format: choose HTML or text for markup, or JSX or TSX for React components, then paste the code and CSS",
          "Test preset: choose 200% text, 320px reflow or text spacing",
          "Build preview: see the original and the test result side by side (try Load sample first)",
          "Candidates: confirm elements that may overflow or clip in the preview, then work through the manual checks",
        ],
        aeo: {
          what: "The Text Scaling & Spacing Checker applies 200% text, 320px reflow and WCAG text spacing to pasted HTML, CSS or JSX with Tailwind and shows the result next to the original. It flags likely overflow and clipping, never runs the code, and keeps it on this device.",
          who: "It is for HTML authors, React developers, designers, and QA testers reviewing 200% text resize, 320px reflow, and user spacing overrides.",
          how: "It converts JSX syntax into markup without executing it, generates CSS for the Tailwind classes it finds, renders the result in isolated previews, applies one WCAG-related preset, and measures horizontal overflow and likely clipped text.",
          why: "It helps teams find fixed dimensions, blocked wrapping, and narrow controls that can hide content or functionality when text is enlarged or spaced out, while the screen is still a component.",
        },
        guide: [
          {
            heading: "How should text size be tested for web accessibility?",
            body: [
              "WCAG 2.2 does not define one minimum font size that every web page must use. That does not make very small text automatically acceptable. The important test is whether people can enlarge or restyle text without losing content or functionality. A single font-size number cannot represent every viewport, typeface, language, and user setting.",
              "This checker separates three conditions. 200% text doubles text size to stress fixed cards and controls. 320px reflow tests whether the layout adapts to a narrow viewport without page-level two-dimensional scrolling. Text spacing checks whether content survives user overrides for line, paragraph, letter, and word spacing.",
            ],
          },
          {
            heading: "Is 200% text the same as 200% browser zoom?",
            body: [
              "WCAG 1.4.4 aims to keep content and functionality available when text is resized up to 200%. Browsers can support this through full-page zoom, text-only resizing, or user font preferences. The checker doubles each element's computed font size while leaving width, height, padding, and other properties unchanged. This is a conservative stress test for containers that do not grow with text.",
              "The result is not a pixel-identical copy of full-page browser zoom. Test the implemented page at intermediate steps from 100% to 200% in the browsers your product supports. Pay particular attention to responsive breakpoints, sticky headers, dialogs, and form controls.",
            ],
          },
          {
            heading: "How are 320px reflow and 400% zoom related?",
            body: [
              "WCAG 1.4.10 expects vertically scrolling content to remain available at a width equivalent to 320 CSS pixels without requiring scrolling in two dimensions. A 320 CSS pixel viewport is equivalent to starting at 1280 CSS pixels and zooming to 400%.",
              "The checker does not create this view by visually scaling an image four times. It uses a 1280px layout viewport for the original and a real 320px layout viewport for the test. Responsive media queries can therefore rearrange columns, navigation, and controls.",
              "Some regions require a two-dimensional layout for their meaning or operation, including data tables, maps, and diagrams. These can be exceptions, but review whether scrolling is limited to the region and whether text inside it remains usable.",
            ],
          },
          {
            heading: "What are the WCAG text spacing values?",
            body: [
              "WCAG 1.4.12 describes four values that must be applicable together without loss of content or functionality: line height at least 1.5 times the font size, space after paragraphs at least 2 times, letter spacing at least 0.12 times, and word spacing at least 0.16 times.",
              "These are not mandatory default typography values. The requirement is that a user can override author styles to these values without clipping text or losing controls. The checker leaves an existing value unchanged when it is already larger and modifies only the four relevant properties.",
              "Some properties have different effects across languages and writing systems. Test realistic product strings, including mixed text, numbers, and longer localized labels.",
            ],
          },
          {
            heading: "How do you check JSX, TSX and Tailwind screens?",
            body: [
              "A React screen does not exist as an HTML file. Copying finished markup out of the browser means the screen already runs somewhere, and by then a layout fix costs more. Switching the source format to JSX or TSX lets you paste component code directly and check resizing, reflow and spacing while the screen is still a component.",
              "The code is never executed. Only its syntax is read into a tree, and the markup is assembled from that tree. className becomes class, a style object becomes a CSS string, and classes assembled with cn() or clsx() are collected from their string parts. A ternary uses the first branch so that conflicting classes are not applied together. Expressions whose values are unknown are not blanked out: the expression source itself becomes placeholder text, because removing the words would also remove the length that resize testing depends on.",
              "Turning on Tailwind class styling generates Tailwind CSS in your browser for exactly the classes found in the markup. No CDN script and no build server is contacted, so the promise that your code never leaves the page still holds. If your project defines its own color or spacing tokens, paste the @theme block into the CSS field as well. Classes that produced no CSS are listed in a notice under the result.",
              "What the tool cannot know is what is inside your components. A component is rendered as the element its name suggests where that is clear (Button becomes button, Link becomes a), and otherwise as a styled container. Mapped lists are repeated three times so you can see how a row of items wraps on a narrow screen. Re-check real data lengths and real component markup in the running app.",
            ],
          },
          {
            heading: "Which CSS patterns commonly break during resizing?",
            body: [
              "Fixed width and height: a card with height 200px and overflow hidden may fit the default copy but clip enlarged or translated text. Prefer natural height, min-height, flexible spacing, and wrapping unless a fixed dimension is essential. A fixed width larger than 320px can create page-level horizontal overflow.",
              "Blocked wrapping: white-space nowrap is useful for dates and code, but it can push long buttons or navigation beyond a narrow viewport. Decide whether one line is essential and allow the control to grow, wrap, or scroll only inside a justified region.",
              "Absolute and fixed positioning: pixel-positioned text and icons can overlap when line count or font size changes. Fixed headers and bottom actions can also obscure content at high zoom. Prefer normal flow and flexible grid or flex sizing where possible.",
              "Restricted line height and overflow: if font size grows while a fixed pixel line height remains small, glyphs and controls can overlap or clip. Test single-line fields and compact components with actual enlarged text.",
              "Viewport-only font sizing: a size such as 2vw can respond to viewport changes in ways that prevent the expected enlargement across zoom and breakpoints. If you use clamp(), combine it with sensible relative minimums and verify the outcome.",
            ],
          },
          {
            heading: "Does px fail accessibility while rem passes?",
            body: [
              "No. Modern full-page browser zoom can enlarge text sized in px, so the claim that px equals failure is not accurate. A rem-based interface can still clip content when its container has a fixed height or hidden overflow. Conformance depends on the result after resizing, not the name of the CSS unit.",
              "Relative units are still useful. rem can respond to a user's default font setting, and em can help spacing and control dimensions grow with local text. Use the CSS unit converter when changing values, then verify the final behavior in this checker and in a real browser.",
            ],
          },
          {
            heading: "Why review images of text separately?",
            body: [
              "Text embedded in an image cannot be restyled like HTML text and may lose clarity when enlarged. Except where a particular visual presentation is essential, use real text and CSS. This checker blocks external images and does not recognize text inside them, so inspect the design and implementation separately for images of text.",
            ],
          },
          {
            heading: "How should you interpret detected candidates?",
            body: [
              "Page horizontal overflow means the document became wider than the test viewport. Possible clipping means a text container has more scroll content than its visible box while overflow is hidden or clipped. Horizontal scroll region identifies a component that scrolls separately and may be justified for a table or diagram.",
              "Every candidate is marked as either already present in the original or introduced by the preset. Separating the two makes it easier to decide what the resize actually broke and what was already too tight.",
              "No detected candidates does not confirm conformance. A person still needs to inspect overlap, available functionality, access to truncated text, and actual browser zoom. The preview narrows the search; it does not replace an accessibility evaluation.",
            ],
          },
          {
            heading: "A practical pre-release sequence",
            body: [
              "Prepare representative short labels and the longest realistic content. Use 200% text to review cards, buttons, fields, tabs, and tooltips, then use 320px reflow to find page-level horizontal scrolling and fixed UI obstruction. Apply text spacing and inspect paragraphs, controls, and badges for clipping or overlap.",
              "Review fixed dimensions, overflow, and nowrap on every detected element, then retest the deployed interface with actual browser zoom and keyboard operation. Use the HTML accessibility checker when structure or DOM order appears incorrect, and measure rendered colors separately with the contrast checker.",
            ],
          },
        ],
        examples: [
          {
            title: "Checking the sample card with 200% text",
            input: "The summary-card loaded by Load sample (width 560px, height 230px, overflow hidden), preset 200% text, viewport 768px",
            result:
              "One candidate. CLIP-001 possible vertical clipping on section: 448px of content inside a 228px clientHeight",
            note: "Only the text doubled, yet the content is nearly twice the height of the card. The save button and link at the bottom disappear, so the fixed height should become a min-height.",
          },
          {
            title: "Checking the same card with 320px reflow",
            input: "The same input, preset 320px reflow (original 1280px, test 320px)",
            result:
              "Two candidates. REFLOW-001 page horizontal overflow on the document (scrollWidth 560px, clientWidth 320px) and REFLOW-002 on section (right edge 560px)",
            note: "A single fixed width of 560px is the cause. The paragraphs and buttons inside overflow too, but only the outermost element is listed so there is one place to fix.",
          },
          {
            title: "Checking the same card with WCAG text spacing",
            input: "The same input, preset text spacing, viewport 768px",
            result:
              "One candidate. CLIP-001 on section: 260px of content inside a 228px clientHeight. Paragraph line height goes from 28.8px to 36px, margin-bottom from 6px to 32px, and letter spacing from 0 to 1.92px",
            note: "Font size never changed, yet wider spacing alone overflows the card. Resizing and spacing are separate conditions, which is why each has its own preset.",
          },
          {
            title: "Checking a Tailwind component as JSX",
            input:
              "Source format JSX or TSX, Tailwind class styling on, the ReleaseSummaryCard loaded by Load sample (h-[230px] w-[560px] overflow-hidden, whitespace-nowrap on the badge row), @theme { --color-brand: #275583 } in the CSS field, preset 320px reflow",
            result:
              "Two candidates. REFLOW-001 page horizontal overflow on the document (scrollWidth 560px, clientWidth 320px) and REFLOW-002 on section. Notices report four expressions turned into placeholders and one mapped list rendered as three items",
            note: "A single w-[560px] is what breaks the 320px viewport. Because the @theme block was pasted along with the component, the project-only token text-brand is not reported as unknown and renders in its real color.",
          },
        ],
        limitations: [
          "This is not a copy of real browser zoom. The 200% text preset doubles computed font sizes only, while full-page zoom also scales spacing, images and media query behavior. Confirm the final result with the browser's own zoom.",
          "JavaScript is not executed. JSX and TSX are read as syntax only and turned into markup. React hydration, script-opened dialogs, runtime class changes and dynamic state are not reproduced.",
          "The markup inside your own components is unknown. Components whose names suggest an element (Button, Link, Image and similar) are rendered as that element; the rest become styled containers or are replaced by their children. Spread props ({...props}) are skipped because their values live in the calling component.",
          "Real expression values are unknown. A part such as {user.name} becomes placeholder text made of the expression source, so its length differs from the real copy, and mapped lists are always repeated three times.",
          "Tailwind styles are generated from the default theme bundled with this tool. Unless your tailwind.config, plugins or @theme definitions are pasted into the CSS field, those classes produce no CSS and are only listed in a notice.",
          "External web fonts, images and stylesheets are never loaded. System fonts change where lines break compared with production, and images appear as neutral placeholders that keep only their dimensions.",
          "Overlap is not detected automatically. Whether two pieces of text actually overlap, and whether that overlap hides functionality, has to be judged by looking at the preview.",
          "Maps, data tables and diagrams are not automatically classified as reflow exceptions. Horizontal scroll regions are listed as candidates and a person decides whether the exception applies.",
          "Input is limited to 200,000 characters of HTML or text, 100,000 characters of CSS, and 10,000 elements. Check a larger screen one component at a time.",
          "Zero detected candidates does not mean the markup conforms to WCAG or to another accessibility standard. This tool reports no score and no pass or fail.",
        ],
        sources: [
          {
            label: "W3C · WCAG 2.2 Understanding Resize Text",
            url: "https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html",
          },
          {
            label: "W3C · WCAG 2.2 Understanding Reflow",
            url: "https://www.w3.org/WAI/WCAG22/Understanding/reflow.html",
          },
          {
            label: "W3C · WCAG 2.2 Understanding Text Spacing",
            url: "https://www.w3.org/WAI/WCAG22/Understanding/text-spacing.html",
          },
          {
            label: "W3C · WCAG 2.2 Understanding Images of Text",
            url: "https://www.w3.org/WAI/WCAG22/Understanding/images-of-text.html",
          },
          {
            label: "MDN · iframe sandbox",
            url: "https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/iframe#sandbox",
          },
          {
            label: "MDN · Content Security Policy",
            url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy",
          },
          {
            label: "React · Writing Markup with JSX",
            url: "https://react.dev/learn/writing-markup-with-jsx",
          },
          {
            label: "Tailwind CSS · Theme variables",
            url: "https://tailwindcss.com/docs/theme",
          },
        ],
      },
    },
    faq: {
      ko: [
        {
          question: "웹접근성에 최소 글자 크기 기준이 있나요?",
          answer:
            "WCAG 2.2는 모든 콘텐츠에 적용되는 하나의 최소 폰트 크기를 정하지 않습니다. 대신 사용자가 텍스트를 최대 200%까지 키워도 내용과 기능이 잘리거나 가려지지 않는지 검사합니다. 작은 기본 글자는 사용성을 해칠 수 있으므로 실제 독해성도 별도로 검토해야 합니다.",
        },
        {
          question: "200% 텍스트 확대와 400% 확대는 무엇이 다른가요?",
          answer:
            "200% 텍스트 프리셋은 글자 크기를 두 배로 만들어 고정 컨테이너의 내성을 확인합니다. 400% 확대와 관련된 리플로 검사는 1280 CSS px viewport가 320 CSS px로 줄어든 조건을 사용해 페이지가 한 방향으로 재배치되는지 확인합니다.",
        },
        {
          question: "WCAG 텍스트 간격 기준값은 무엇인가요?",
          answer:
            "줄 높이 1.5배, 문단 뒤 간격 2배, 글자 간격 0.12배, 단어 간격 0.16배입니다. 사이트가 이 값을 기본 디자인으로 사용해야 한다는 뜻이 아니라, 사용자가 해당 값으로 바꿔도 콘텐츠와 기능이 유지되어야 한다는 뜻입니다.",
        },
        {
          question: "px 대신 rem을 사용하면 확대 문제를 해결할 수 있나요?",
          answer:
            "rem과 em은 사용자 기본 글자 크기와 컴포넌트 내부 비율을 반영하는 데 유용하지만 자동 해결책은 아닙니다. px도 브라우저 확대로 커질 수 있고, rem을 사용해도 고정 height나 숨김 overflow가 있으면 문구가 잘릴 수 있으므로 실제 결과를 검사해야 합니다.",
        },
        {
          question: "React JSX나 TSX 컴포넌트를 그대로 검사할 수 있나요?",
          answer:
            "네. 소스 형식을 JSX·TSX로 바꾸고 컴포넌트 코드를 붙여넣으면 됩니다. 코드는 실행하지 않고 구문만 읽어 마크업으로 바꿉니다. 다만 JavaScript 상태, 컴포넌트 내부 마크업과 실제 데이터 값은 재현하지 않으므로 마지막에는 실제 브라우저에서 다시 테스트하세요.",
        },
        {
          question: "Tailwind 클래스로 만든 화면도 검사할 수 있나요?",
          answer:
            "네. Tailwind 클래스로 스타일 만들기를 켜면 마크업에 쓰인 클래스만 골라 브라우저 안에서 Tailwind CSS를 만들어 미리보기에 적용합니다. 프로젝트가 @theme 로 정의한 색·간격 토큰을 쓰고 있다면 그 블록을 CSS 입력 영역에 함께 붙여넣으세요. CSS가 만들어지지 않은 클래스는 결과 아래 안내에 이름이 표시됩니다.",
        },
        {
          question: "{user.name} 같은 표현식은 어떻게 그려지나요?",
          answer:
            "값을 알 수 없으므로 식 자체를 자리표시자 텍스트로 넣습니다. 빈칸으로 지우면 확대 검사에서 가장 중요한 글자 길이가 사라지기 때문입니다. 자리표시자 길이는 실제 문구와 다르므로 가장 긴 실제 문구로 한 번 더 확인하는 편이 안전합니다. 목록을 그리는 map 은 항목 3개로 반복해 좁은 화면의 줄바꿈을 볼 수 있게 합니다.",
        },
        {
          question: "붙여 넣은 코드가 어딘가에 저장되나요?",
          answer:
            "아니요. 코드 정리, JSX 변환, Tailwind 스타일 만들기, 미리보기와 측정은 이 기기 안에서 끝납니다. Tailwind도 외부 CDN이나 빌드 서버를 부르지 않고, 미리보기는 외부 이미지·웹폰트·stylesheet를 불러오지 않습니다. 코드와 결과는 Kitfolio 서버로 보내지 않으며 브라우저에도 저장하지 않습니다. 방문 통계(Google Analytics)에는 페이지 방문 같은 사용 정보만 집계되고 코드·요소 경로·화면 문구는 담기지 않습니다.",
        },
      ],
      en: [
        {
          question: "Does WCAG define a minimum font size?",
          answer:
            "WCAG 2.2 does not set one minimum font size for all content. It requires text to be resizable up to 200% without loss of content or functionality. Very small default text can still be a usability problem and should be reviewed separately.",
        },
        {
          question: "What is the difference between 200% text and 400% zoom?",
          answer:
            "The 200% text preset doubles computed font sizes to stress fixed containers. The reflow condition associated with 400% zoom uses a 320 CSS pixel viewport, equivalent to zooming a 1280 CSS pixel starting viewport to 400%, and checks whether content reflows in one direction.",
        },
        {
          question: "What are the WCAG text spacing values?",
          answer:
            "They are line height of at least 1.5 times font size, space after paragraphs of at least 2 times font size, letter spacing of at least 0.12 times font size, and word spacing of at least 0.16 times font size. Content must survive these overrides; they are not required default styles.",
        },
        {
          question: "Will replacing px with rem fix text resizing issues?",
          answer:
            "Relative units can help text and related dimensions respond to user settings, but they do not guarantee success. Browser zoom can enlarge px text, while a rem-based component can still clip content because of fixed height or hidden overflow. Test the rendered outcome.",
        },
        {
          question: "Can I test a React JSX or TSX component directly?",
          answer:
            "Yes. Switch the source format to JSX or TSX and paste the component. The code is never executed: its syntax is read and turned into markup. JavaScript state, the markup inside your components, and real data values are not reproduced, so finish the review in the real browser.",
        },
        {
          question: "Does it work with Tailwind classes?",
          answer:
            "Yes. Turn on Tailwind class styling and the checker generates Tailwind CSS in your browser for the classes it finds in the markup, then applies it to both previews. If your project defines color or spacing tokens with @theme, paste that block into the CSS field too. Classes that produced no CSS are named in a notice under the result.",
        },
        {
          question: "How are expressions such as {user.name} rendered?",
          answer:
            "Their values are unknown, so the expression source itself becomes placeholder text. Blanking it out would remove the text length that resize testing depends on. Placeholder length differs from real copy, so re-check with your longest real string. A mapped list is repeated as three items so you can see how the row wraps on a narrow screen.",
        },
        {
          question: "Is my code saved anywhere?",
          answer:
            "No. Cleanup, JSX conversion, Tailwind styling, the preview and measurement all happen on this device. The Tailwind step calls no CDN or build server, and the preview loads no external images, web fonts or stylesheets. Your code and results are not sent to Kitfolio servers or saved in the browser, and site analytics (Google Analytics) count usage such as page visits without your code, element paths or visible copy.",
        },
      ],
    },
    og: {
      ko: {
        title: "텍스트 확대·간격 검사기",
        subtitle: "200% 확대·320px 리플로·WCAG 간격을 한 화면에서 비교",
      },
      en: {
        title: "Text Scaling & Spacing Checker",
        subtitle: "Compare 200% text, 320px reflow and WCAG spacing side by side",
      },
    },
  },
  {
    slug: "accessibility-checklist",
    layout: "card",
    category: "accessibility",
    actions: ["generate", "check"],
    searchTerms: {
      ko: ["웹접근성 체크리스트", "웹접근성 점검표", "KWCAG 2.2 검사항목", "KWCAG 항목", "WCAG 2.2 체크리스트", "웹접근성 인증 준비", "인증 심사 체크리스트", "웹접근성 체크리스트 엑셀"],
      en: ["wcag 2.2 checklist", "wcag 2.2 aa checklist", "web accessibility checklist", "wcag checklist excel", "KWCAG checklist"],
    },
    scope: { ko: "KWCAG 2.2 · WCAG 2.2", en: "KWCAG 2.2 · WCAG 2.2" },
    ready: true,
    indexable: true,
    verifiedAt: "2026-09-12",
    name: { ko: "웹접근성 체크리스트 빌더", en: "Web Accessibility Checklist Builder" },
    // 네 검사 도구보다 앞 단계에서 쓰는 도구라, 항목에서 각 검사 도구로 내려보낸다.
    relatedTools: [
      "html-accessibility-checker",
      "color-contrast-checker",
      "color-blindness-simulator",
      "text-scaling-checker",
    ],
    seo: {
      ko: {
        title: "웹접근성 체크리스트 | KWCAG·WCAG 2.2 항목을 담당별로 관리",
        description:
          "KWCAG·WCAG 2.2 항목으로 웹접근성 체크리스트를 만듭니다. 담당·상태·근거를 기록해 Markdown·CSV로 내보냅니다.",
        keywords: [
          "웹접근성 체크리스트",
          "KWCAG 2.2 검사항목",
          "WCAG 2.2 체크리스트",
          "한국형 웹 콘텐츠 접근성 지침",
          "웹접근성 점검표",
          "웹접근성 인증 준비",
          "접근성 QA",
          "접근성 검사 항목",
          "WCAG AA 체크리스트",
          "접근성 검수 체크리스트",
          "웹접근성 33개 항목",
          "웹접근성 체크리스트 엑셀",
        ],
      },
      en: {
        title: "WCAG 2.2 Accessibility Checklist | Track by Role, Export CSV",
        description:
          "Build a WCAG 2.2 or KWCAG 2.2 checklist for your product's features, track owner, status and evidence, and export Markdown or CSV. Saved in this browser only.",
        keywords: [
          "web accessibility checklist",
          "wcag 2.2 checklist",
          "wcag 2.2 aa checklist",
          "wcag checklist excel",
          "accessibility qa checklist",
          "accessibility audit checklist",
          "wcag aa checklist",
          "website accessibility testing plan",
          "wcag level a criteria list",
          "kwcag 2.2 requirements",
          "accessibility review tracker",
          "accessibility checklist generator",
        ],
      },
    },
    content: {
      ko: {
        card: "KWCAG·WCAG 2.2 항목으로 프로젝트 체크리스트를 만들고 담당·상태·근거를 기록합니다.",
        description:
          "KWCAG·WCAG 2.2 항목으로 웹접근성 체크리스트를 만듭니다. 담당·상태·근거를 기록해 Markdown·CSV로 내보냅니다.",
        howItWorks: [
          "체크리스트 만들기: 프로젝트명·적용 기준·목표 레벨·테스트 환경·운영 유형 고르기",
          "서비스 기능: 입력 폼·동영상·인증 같은 기능이 있는지 답해 관련 없는 항목 걸러 보기",
          "항목별 상태: 통과·이슈·검토 중·해당 없음과 메모·근거 URL 기록하기 (이 브라우저에 자동 저장)",
          "내보내기: Markdown으로 복사·다운로드하거나 CSV로 받아 이슈 트래커나 시트로 옮기기",
        ],
        aeo: {
          what: "웹접근성 체크리스트 빌더는 KWCAG 2.2나 WCAG 2.2 기준을 서비스 기능에 맞는 검토 항목으로 만들고, 항목마다 담당·상태·근거를 기록해 Markdown이나 CSV로 내보내는 도구입니다. 작성한 내용은 이 브라우저에만 저장됩니다.",
          who: "프로젝트 착수부터 출시 전 QA까지 접근성 업무를 나눠야 하는 PM, 서비스 기획자, 디자이너, 퍼블리셔, 프론트엔드 개발자와 QA 담당자에게 적합합니다.",
          how: "적용 기준, WCAG 목표 레벨, 테스트 환경과 서비스 기능을 선택하면 항목이 생성됩니다. 각 항목에서 상태와 메모·근거를 기록하고 역할이나 검사 축으로 필터링한 뒤 문서로 내보냅니다.",
          why: "기준 번호만 있는 긴 목록을 역할과 실행 단계에 맞게 바꾸고, 프로젝트에 없는 기능을 해당 없음 후보로 확인하며, 검토 이력과 이슈를 한 형식으로 전달할 수 있기 때문입니다.",
        },
        guide: [
          {
            heading: "웹접근성 체크리스트는 어떻게 시작해야 하나요?",
            body: [
              "웹접근성 체크리스트는 출시 직전 QA에서 갑자기 꺼내는 문서가 아닙니다. 대체 텍스트의 작성 책임, 색상 시스템, 키보드 인터랙션, 오류 안내와 인증 방식처럼 구조를 바꾸는 항목은 기획과 설계 단계에서 결정해야 수정 비용이 낮습니다. 프로젝트를 시작할 때 기준과 담당을 정하고, 디자인 리뷰와 구현 QA에서 같은 목록을 업데이트하는 방식이 효율적입니다.",
              "첫 단계는 적용 기준을 정하는 것입니다. 국내 웹 프로젝트에서 KWCAG 2.2를 기준으로 사전 점검할지, 국제 기준인 WCAG 2.2의 A 또는 AA를 목표로 할지 팀 안에서 명시해야 합니다. 두 기준은 공통된 원칙이 많지만 번호와 구성, 일부 세부 항목이 같지 않습니다. 따라서 하나를 다른 하나의 단순 번역본으로 취급하면 누락이나 잘못된 완료 판단이 생길 수 있습니다.",
            ],
          },
          {
            heading: "KWCAG 2.2와 WCAG 2.2는 무엇이 다른가요?",
            body: [
              "KWCAG 2.2는 국내 웹 콘텐츠 접근성 표준으로 4개 원칙, 14개 지침, 33개 검사항목을 제시합니다. A·AA·AAA 등급을 사용하지 않습니다. 국내 웹 접근성 품질인증 전문가 심사의 항목도 33개지만, 체크리스트에서 한 번 통과를 선택했다고 실제 인증 준수율이 되는 것은 아닙니다. 인증은 선정된 표본 페이지와 콘텐츠를 기준으로 별도 산정하며 사용자 심사도 포함합니다.",
              "WCAG 2.2는 성공 기준을 A, AA, AAA로 나눕니다. Level AA를 목표로 하면 AA 항목만 고르는 것이 아니라 A와 AA를 모두 포함해야 합니다. 이 도구는 A 31개와 AA 24개, 합쳐서 55개를 생성하고 실무에서 목표로 삼는 일이 드문 AAA는 제외합니다. WCAG 2.2에서 삭제된 4.1.1 Parsing도 포함하지 않습니다.",
              "기준 선택이 곧 법적 의무나 인증 범위를 결정하는 것은 아닙니다. 조직의 계약 조건, 발주 규격, 정책과 최신 심사 기준을 별도로 확인해야 합니다.",
            ],
          },
          {
            heading: "민간과 공공을 선택하면 왜 항목이 달라지지 않나요?",
            body: [
              "접근성은 사용자의 이용 가능성을 다루는 품질 기준입니다. 사이트 운영 주체가 민간인지 공공인지에 따라 적용 법령, 발주 조건, 인증 필요성은 달라질 수 있지만 버튼이 키보드로 동작해야 하는지, 이미지에 적절한 대체 텍스트가 필요한지 같은 기술 검토 항목을 임의로 제거할 근거는 되지 않습니다.",
              "그래서 이 도구의 운영 유형 선택은 보고서의 프로젝트 정보와 안내 문구에만 반영합니다. 공공·품질인증 준비를 고르면 공식 심사를 대체하지 않는다는 경고를 더 분명히 보여줍니다. 실제 항목의 적용 가능성은 사이트가 영상, 인증, 시간 제한, 드래그 같은 기능을 갖는지에 따라 판단합니다.",
            ],
          },
          {
            heading: "목표 레벨은 어떻게 선택하나요?",
            body: [
              "WCAG A는 기본적인 접근 장벽을 다루지만, 일반적인 제품 품질 목표로는 AA를 권장합니다. AA를 선택하면 텍스트 명도대비, 리플로, 텍스트 간격, 비텍스트 명도대비, 가려지지 않는 초점, 최소 타겟 크기 같은 항목이 추가됩니다. 다만 목표 레벨은 계약이나 정책에 따라 정해야 하므로 도구가 대신 결정하지 않습니다.",
              "레벨을 A에서 AA로 올리면 이미 기록한 A 항목의 상태와 메모는 그대로 두고 AA 항목만 미검토로 추가됩니다. 반대로 AA에서 A로 내리면 기록이 남은 AA 항목이 사라지므로 몇 개가 삭제되는지 먼저 확인합니다. KWCAG 2.2 모드에서는 레벨을 선택하지 않습니다. 33개 전체를 만든 뒤 실제 기능에 따라 해당 없음 여부를 검토합니다.",
            ],
          },
          {
            heading: "서비스 기능 질문은 왜 필요한가요?",
            body: [
              "모든 사이트에 녹화 영상, 실시간 방송, 로그인, 시간 제한, 드래그 기능이 있는 것은 아닙니다. 정적인 체크리스트는 이런 항목을 전부 보여주거나 반대로 너무 일찍 제외합니다. 기능 질문은 적용되지 않을 가능성이 높은 항목을 표시해 검토 순서를 줄이는 장치입니다.",
              "하지만 선택 결과만으로 항목을 삭제하면 안 됩니다. 예를 들어 팀이 자동 재생 콘텐츠가 없다고 답했어도 광고, 외부 위젯, 운영 단계의 캐러셀이 추가될 수 있습니다. 그래서 이 도구는 해당 없음 후보만 표시하고 최종 판단은 사용자가 이유를 확인한 뒤 선택하도록 합니다. 키보드 사용 보장, 이름·역할·값, 웹 애플리케이션 접근성처럼 범위가 넓은 항목은 어떤 답변에서도 후보가 되지 않습니다.",
            ],
          },
          {
            heading: "역할 태그는 책임을 어떻게 나누나요?",
            body: [
              "기획 담당은 오류 문구, 시간 제한, 인증, 중복 입력, 도움 정보 같은 절차를 정의합니다. 디자인 담당은 색, 대비, 초점 표현, 타겟 크기와 색 이외의 단서를 설계합니다. 퍼블리싱·개발 담당은 의미 구조, 키보드 동작, ARIA 상태와 실제 인터랙션을 구현합니다.",
              "한 항목에 역할이 여러 개 붙는 것은 책임이 불명확해서가 아닙니다. 접근성 문제는 한 단계에서만 해결되지 않기 때문입니다. 예를 들어 폼 레이블은 기획자가 이름을 정하고, 디자이너가 시각적 라벨을 배치하며, 개발자가 입력 요소와 연결해야 합니다. 팀에서는 역할 태그를 작업을 넘기는 순서로 사용하고 최종 검토 책임자를 별도로 합의하는 것이 좋습니다.",
            ],
          },
          {
            heading: "진행률과 통과 상태는 어떻게 해석해야 하나요?",
            body: [
              "검토 진행률은 팀이 몇 개 항목을 살펴봤는지 보여주는 작업 관리 수치입니다. 접근성 준수율이나 공식 합격 가능성이 아닙니다. 통과는 현재 프로젝트 범위와 확인한 화면에서 문제를 발견하지 못했다는 기록일 뿐, 모든 페이지와 보조기술 조합에서 완전한 준수를 보장하지 않습니다.",
              "이슈는 실패 선언이 아니라 수정 작업의 시작점입니다. 메모에 영향 화면, 재현 방법, 수정 담당과 재검수 조건을 남기면 체크리스트가 단순 보고용 표가 아니라 실행 가능한 백로그가 됩니다. 해당 없음에는 적용되지 않는 이유를 적어 나중에 기능이 추가됐을 때 다시 판단할 수 있게 해야 합니다.",
              "진행률의 분모는 전체 항목에서 해당 없음을 뺀 수입니다. 모든 항목을 해당 없음으로 두면 100%가 되는 대신 검토할 항목이 없다고 표시합니다. 분모가 없는데 완료처럼 보이는 숫자를 만들지 않기 위해서입니다.",
            ],
          },
          {
            heading: "자동 검사 도구와 수동 검수는 어떻게 조합하나요?",
            body: [
              "자동 검사기는 마크업 누락, 일부 대비 값, 특정 속성과 구조를 빠르게 찾는 데 유용합니다. 하지만 대체 텍스트가 상황에 적절한지, 초점 순서가 사용 흐름과 맞는지, 오류 설명이 이해 가능한지, 색 외 단서가 충분한지는 사람의 판단이 필요합니다.",
              "권장 순서는 이렇습니다. 기획 단계에서 서비스 기능과 절차 관련 항목을 분류하고, 디자인 리뷰에서 명도대비·색각 구분·타겟 크기·초점 표현을 확인합니다. 구현 중에는 HTML 구조와 키보드 동작을 검사하고, 확대·리플로·텍스트 간격을 실제 렌더링으로 확인합니다. 그다음 스크린리더와 키보드만 사용한 주요 과업 테스트를 수행하고, 발견한 이슈를 수정한 뒤 다른 화면에 같은 패턴이 없는지 회귀 검수합니다.",
              "Kitfolio의 개별 검사 도구는 이 중 디자인 리뷰와 구현 검사 단계를 돕습니다. 체크리스트는 각 도구의 결과를 자동으로 가져오지 않습니다. 검사한 범위와 수정 링크를 메모나 근거 URL에 직접 남겨야 나중에 무엇을 근거로 통과했는지 확인할 수 있습니다.",
            ],
          },
          {
            heading: "Markdown과 CSV는 언제 사용하나요?",
            body: [
              "Markdown은 GitHub Issue, 저장소 문서, Notion 본문처럼 사람이 읽고 리뷰하는 문서에 적합합니다. 축별 제목과 항목별 상태·메모가 계층적으로 정리됩니다. CSV는 스프레드시트에서 담당별로 필터링하거나 이슈 수를 집계할 때 유용하며, 한국어 Excel에서 깨지지 않도록 UTF-8 BOM을 붙여 내보냅니다.",
              "두 형식 모두 화면 필터와 상관없이 현재 체크리스트 전체를 포함합니다. 받는 사람이 빠진 항목을 알 수 없기 때문입니다. 중요한 프로젝트라면 브라우저 저장만 믿지 말고 정기적으로 파일을 내려받아 보관하세요. 브라우저 데이터 삭제나 다른 기기 사용 시 로컬 상태는 복원되지 않습니다.",
            ],
          },
          {
            heading: "품질인증 준비에 사용할 때 주의할 점",
            body: [
              "이 도구는 심사 준비 범위를 정리하는 데 사용할 수 있지만 품질인증 심사표 자체가 아닙니다. 공식 심사는 페이지 표본 선정, 콘텐츠 단위 판정, 항목별 준수율 산정, 사용자 심사 등 별도 절차를 사용합니다. 심사를 준비한다면 신청 시점의 최신 표준심사 지침과 인증기관 안내를 확인해야 합니다.",
              "체크리스트에서 모든 항목을 통과로 표시했더라도 이를 인증 통과나 준수율 100%로 보고하지 마세요. 내부 문서에는 사전 검토 완료와 검사 범위, 사용한 브라우저·보조기술, 날짜를 함께 기록하는 표현이 정확합니다.",
            ],
          },
          {
            heading: "배포 전 권장 운영 방식",
            body: [
              "프로젝트 착수 시점에는 기준·목표·주요 기능·역할을 정합니다. 와이어프레임 리뷰에서 정보 구조, 오류 절차, 인증, 시간 제한을 확인하고, UI 리뷰에서 색·대비·포커스·타겟과 상태 표현을 확인합니다. 구현 QA에서는 키보드, 의미 구조, 이름·역할·값, 상태 메시지를 확인하고, 출시 전에는 주요 과업을 실제 브라우저와 보조기술로 반복합니다. 출시 후에는 신규 컴포넌트와 운영 콘텐츠가 추가될 때 관련 항목을 다시 엽니다.",
              "접근성은 한 번 완료하고 닫는 인증 스티커가 아니라 제품 변경과 함께 유지해야 하는 품질 조건입니다. 체크리스트의 가장 중요한 값도 완벽해 보이는 숫자가 아니라, 누가 무엇을 언제 다시 확인할지 남기는 데 있습니다.",
            ],
          },
        ],
        examples: [
          {
            title: "국내 공공 리뉴얼 사전 점검",
            input:
              "프로젝트명 고객센터 리뉴얼 · 기준 KWCAG 2.2 · 환경 반응형 웹 · 운영 공공·품질인증 준비 · 기능은 입력 폼과 복합 UI만 있음",
            result:
              "33개 항목 생성. 자막 제공, 자동 재생 금지, 정지 기능 제공, 응답시간 조절, 단일 포인터 입력 지원, 동작 기반 작동, 표의 구성, 고정된 참조 위치 정보, 접근 가능한 인증까지 9개가 해당 없음 후보로 표시됩니다",
            note: "후보 9개는 목록에서 사라지지 않고 배지만 붙습니다. 영상이나 캐러셀이 운영 중에 추가될 수 있으므로 실제 화면을 본 뒤 직접 해당 없음을 선택해야 분모에서 빠집니다. 키보드 사용 보장처럼 범위가 넓은 항목은 어떤 응답에서도 후보가 되지 않습니다.",
          },
          {
            title: "WCAG 목표를 A에서 AA로 올리기",
            input:
              "WCAG 2.2 Level A로 31개를 만들고 1.1.1을 통과로, 2.1.1을 이슈로 기록한 뒤 설정 변경에서 레벨을 AA로 변경",
            result:
              "항목이 55개로 늘고 1.1.1 통과와 2.1.1 이슈 기록은 그대로 유지됩니다. 새로 들어온 AA 24개는 전부 미검토 상태입니다",
            note: "AA 목표는 A를 포함하므로 다시 만들 필요가 없습니다. 반대로 AA에서 A로 내리면 기록이 남은 AA 항목이 몇 개 삭제되는지 먼저 확인 대화상자로 알려줍니다.",
          },
          {
            title: "진행률과 이슈 목록 전달",
            input:
              "55개 중 통과 10 · 이슈 3 · 검토 중 3 · 해당 없음 2 로 기록한 뒤 이슈 먼저 정렬로 확인하고 Markdown 다운로드",
            result:
              "검토 진행률 30%. 분모는 55에서 해당 없음 2를 뺀 53이고 분자는 검토 중·통과·이슈를 더한 16입니다",
            note: "30%는 작업 진행 상황이지 준수율이 아닙니다. 내보낸 Markdown에는 축별 제목 아래 상태·메모·근거·공식 출처가 항목마다 들어가므로 이슈 3건을 그대로 수정 백로그로 옮길 수 있습니다.",
          },
        ],
        limitations: [
          "사이트를 크롤링하거나 자동으로 진단하지 않습니다. URL을 넣어 점수를 받는 도구가 아니라 검토해야 할 항목을 만들고 기록을 남기는 도구입니다.",
          "품질인증 합격 여부를 예측하지 않고 인증마크를 발급하지도 않습니다. 공식 심사는 표본 페이지 선정, 항목별 준수율 산정, 전문가 심사와 사용자 심사를 별도로 수행합니다.",
          "민간·공공 구분이나 법적 의무 여부를 판정하지 않습니다. 운영 유형 선택은 프로젝트 정보와 안내 문구에만 반영됩니다.",
          "WCAG는 Level A와 AA만 제공하고 AAA는 포함하지 않습니다. WCAG 2.2에서 제거된 4.1.1 Parsing도 포함하지 않습니다.",
          "모바일 네이티브 앱 접근성 항목은 다루지 않습니다. 웹과 모바일 웹을 기준으로 작성돼 있습니다.",
          "한 번에 한 프로젝트만 저장합니다. 새 체크리스트를 만들면 이전 기록은 이 브라우저에서 사라지므로 먼저 내보내야 합니다.",
          "브라우저 로컬 저장이라 다른 기기·다른 브라우저와 동기화되지 않고, 시크릿 모드 종료나 브라우저 데이터 삭제 후에는 복구할 수 없습니다.",
          "연결된 네 가지 검사 도구의 결과를 자동으로 가져오지 않습니다. 도구로 이동해 확인한 내용은 직접 메모와 근거 URL에 남겨야 합니다.",
        ],
        sources: [
          { label: "W3C · WCAG 2.2 Recommendation", url: "https://www.w3.org/TR/WCAG22/" },
          {
            label: "W3C · How to Meet WCAG 2.2 Quick Reference",
            url: "https://www.w3.org/WAI/WCAG22/quickref/",
          },
          {
            label: "한국정보접근성인증평가원 · 한국형 웹 콘텐츠 접근성 지침 2.2",
            url: "https://www.wa.or.kr/board/view.asp?BoardID=0004&sn=22592",
          },
          {
            label: "한국정보접근성인증평가원 · 정보통신접근성 품질인증 표준심사 지침 (2025-01-01 시행)",
            url: "https://www.wa.or.kr/board/view.asp?BoardID=0004&sn=35560",
          },
        ],
      },
      en: {
        card: "Turn KWCAG or WCAG 2.2 requirements into a project checklist and track owner, status and evidence.",
        description:
          "Build a WCAG 2.2 or KWCAG 2.2 checklist for your product's features, track owner, status and evidence, and export Markdown or CSV. Saved in this browser only.",
        howItWorks: [
          "Build a checklist: choose the project name, standard, target level, test environment and organization type",
          "Product features: answer whether you have forms, video, authentication and so on to set aside unrelated items",
          "Status per item: record passed, issue, in review or not applicable with notes and evidence URLs (saved automatically in this browser)",
          "Export: copy or download Markdown, or download CSV for an issue tracker or sheet",
        ],
        aeo: {
          what: "The Web Accessibility Checklist Builder turns KWCAG 2.2 or WCAG 2.2 requirements into review items for your product's features and tracks owner, status and evidence for export to Markdown or CSV. Your work is saved in this browser only.",
          who: "It is designed for product managers, designers, front-end developers, publishers, and QA specialists coordinating accessibility work from planning through release review.",
          how: "Choose a standard, WCAG target level, test environment, and the features present in your product. Review the generated items, record status and evidence, filter the list, and export it.",
          why: "It converts standards into actionable, role-based tasks, highlights likely non-applicable items without hiding them, preserves local progress, and creates a consistent handoff document.",
        },
        guide: [
          {
            heading: "How should you start a web accessibility checklist?",
            body: [
              "An accessibility checklist should begin before release QA. Decisions about alternative text ownership, color systems, keyboard interaction, error recovery, and authentication can affect product structure, and resolving them during planning and design is usually cheaper than fixing them after implementation.",
              "Start by naming the standard and target the project will use. Then keep the same checklist through requirements, design review, implementation, and release testing so that decisions and evidence stay connected to the criteria they belong to.",
            ],
          },
          {
            heading: "How are KWCAG 2.2 and WCAG 2.2 different?",
            body: [
              "KWCAG 2.2 is a Korean web content accessibility standard organized into four principles, 14 guidelines, and 33 requirements. It does not use A, AA, and AAA levels. WCAG 2.2 organizes success criteria into those three conformance levels, and a WCAG AA target includes both Level A and Level AA criteria.",
              "The standards overlap in purpose, but their numbering, grouping, and some requirements differ. Do not treat one as a direct translation of the other. This builder keeps them as separate datasets: KWCAG generates all 33 requirements, while WCAG generates 31 Level A criteria, or 55 criteria when AA is selected. Level AAA is out of scope, and 4.1.1 Parsing is excluded because it was removed in WCAG 2.2.",
            ],
          },
          {
            heading: "Why does organization type not remove requirements?",
            body: [
              "Public and private organizations may have different legal, procurement, or certification obligations, but organization type alone does not determine whether a control needs a keyboard interface or an image needs an appropriate text alternative. The selection is therefore recorded as project context and changes the guidance shown, not the technical checklist.",
              "Product features are far more useful for identifying likely non-applicable items. Media, authentication, time limits, gestures, and motion input each flag a specific set of criteria for review.",
            ],
          },
          {
            heading: "How should you choose a WCAG target level?",
            body: [
              "Level A covers foundational barriers. Level AA adds requirements commonly used as a product accessibility target, including minimum contrast, reflow, text spacing, non-text contrast, focus that is not obscured, and minimum target size. The correct target may be set by policy, contract, or regulation, so the builder does not decide it for the team.",
              "Raising the target from A to AA keeps the status and notes you already recorded on Level A items and adds the AA criteria as not started. Lowering it back to A removes AA items, so the builder first tells you how many of them already carry a record. KWCAG mode has no level control and always includes all 33 requirements.",
            ],
          },
          {
            heading: "Why are some items marked as not applicable candidates?",
            body: [
              "A product without prerecorded media may not need a caption review, and a product without authentication may not need an authentication criterion. However, a setup answer is not enough to prove that a requirement is inapplicable. Embedded content, an advertisement, or a feature added after launch can change the scope at any time.",
              "The builder therefore highlights candidates but keeps them visible and inside the progress denominator. A reviewer must explicitly choose Not applicable and should record the reason. Broad criteria such as keyboard operation, name, role, value, and overall web application accessibility are never flagged as candidates, because no single feature answer can rule them out.",
            ],
          },
          {
            heading: "How should roles share accessibility work?",
            body: [
              "Planning roles define flows such as error recovery, timing, authentication, redundant entry, and help. Designers specify color, contrast, focus presentation, target size, and non-color cues. Developers implement semantics, keyboard behavior, programmatic names, roles, values, and status announcements.",
              "Many criteria need more than one role. A form label, for example, is named during planning, positioned during design, and associated with its input during implementation. Treat role tags as a handoff path and agree on one final reviewer for each product area.",
            ],
          },
          {
            heading: "What does review progress mean?",
            body: [
              "Review progress measures workflow completion. It is not a conformance score, an accessibility percentage, or a certification prediction. Passed means no issue was found in the reviewed scope; it does not prove that every page, state, browser, and assistive technology combination conforms.",
              "Use Issue to start remediation work, and record the affected screen, reproduction steps, owner, and retest condition in the note. Record a reason for every Not applicable decision so it can be reconsidered when the product changes.",
              "The denominator is the total number of items minus the ones you marked Not applicable. When every item is Not applicable the builder reports that there is nothing to review instead of showing 100%, because a full bar with no denominator reads as completion that never happened.",
            ],
          },
          {
            heading: "How should automated and manual tests be combined?",
            body: [
              "Automated checks can find missing markup, some contrast problems, and specific structural failures. Human review is still needed to judge alternative text quality, logical focus order, understandable errors, complete non-color cues, and real task completion.",
              "A practical sequence is to classify product features and process requirements during planning, review contrast, color differentiation, target size, and focus design next, inspect HTML structure and keyboard behavior during implementation, test resizing, reflow, and text spacing in the rendered interface, complete key tasks with keyboard-only and screen reader workflows, then fix issues and run regression checks across reused patterns.",
              "The individual Kitfolio checkers support the design review and implementation steps. The checklist never collects their output automatically, so record what you tested and link the fix in the note and evidence fields.",
            ],
          },
          {
            heading: "When should you use Markdown or CSV export?",
            body: [
              "Markdown works well for repository documentation, issues, and readable review notes, grouping items under each review axis with their status, notes, and sources. CSV is useful for spreadsheet filtering, ownership views, and issue counts, and it carries a UTF-8 byte order mark so Korean text opens correctly in Excel.",
              "Both exports contain the complete current checklist regardless of the filters on screen, because the person receiving the file cannot tell which items were hidden. Browser storage is convenient but it is not a durable backup, so export important work regularly, especially before clearing browser data or moving to another device.",
            ],
          },
          {
            heading: "Can this checklist be used for Korean accessibility certification?",
            body: [
              "It can organize pre-review work, but it is not the official assessment sheet and cannot predict certification. Formal assessment can include page sampling, content-level evaluation, item-level conformance calculations, and user testing. Always confirm the current assessment instructions at the time of application.",
              "Describe the output as a pre-review record together with the scope you tested, the browsers and assistive technology you used, and the date. Do not describe it as proof of certification or as 100% conformance.",
            ],
          },
        ],
        examples: [
          {
            title: "Pre-review for a Korean public sector redesign",
            input:
              "Project Support center redesign, standard KWCAG 2.2, responsive web, public sector or certification prep, with only forms and composite UI answered as present",
            result:
              "33 items generated. Nine appear as not applicable candidates: captions, no automatic audio playback, pause control, adjustable response time, single pointer input, motion actuation, table structure, fixed reference location, and accessible authentication",
            note: "Those nine stay in the list with a badge rather than disappearing. Video or a carousel can be added after launch, so they leave the denominator only when a reviewer looks at the real screens and selects Not applicable. Broad items such as keyboard accessibility are never flagged, whatever you answer.",
          },
          {
            title: "Raising a WCAG target from A to AA",
            input:
              "Build 31 Level A items, mark 1.1.1 as Passed and 2.1.1 as Issue, then change the target level to AA in the settings card",
            result:
              "The list grows to 55 items while the 1.1.1 pass and the 2.1.1 issue stay exactly as recorded. The 24 newly added AA criteria all start as Not started",
            note: "An AA target includes Level A, so there is no need to rebuild. Going back down to A instead asks for confirmation and names how many AA items with a record would be deleted.",
          },
          {
            title: "Handing over progress and an issue list",
            input:
              "Of 55 items: 10 passed, 3 issues, 3 in review, 2 not applicable, sorted with Issues first, then exported as Markdown",
            result:
              "Review progress 30%. The denominator is 55 minus the 2 not applicable items, and the numerator is the 16 items in review, passed, or flagged as issues",
            note: "30% describes workflow, not conformance. The exported Markdown lists status, note, evidence, and the official source under each axis heading, so the three issues move straight into a remediation backlog.",
          },
        ],
        limitations: [
          "It does not crawl a site or run an automated audit. You do not enter a URL and receive a score; you generate the items to review and keep the record.",
          "It does not predict a certification result or issue any conformance mark. Formal assessment runs its own sampling, item-level scoring, expert review, and user testing.",
          "It does not decide whether a legal obligation applies to your organization. The organization type only changes project context and the guidance shown.",
          "WCAG coverage is Level A and AA only. Level AAA is excluded, and 4.1.1 Parsing is excluded because it was removed in WCAG 2.2.",
          "Mobile native app accessibility is out of scope. The requirements are written for web and mobile web.",
          "Only one project is stored at a time. Starting a new checklist removes the previous record from this browser, so export it first.",
          "Local browser storage does not sync across devices or browsers, and it cannot be recovered after clearing site data or closing a private window.",
          "Results from the four linked checkers are never imported automatically. Anything you verify in those tools has to be written back into the note and evidence fields yourself.",
        ],
        sources: [
          { label: "W3C · WCAG 2.2 Recommendation", url: "https://www.w3.org/TR/WCAG22/" },
          {
            label: "W3C · How to Meet WCAG 2.2 Quick Reference",
            url: "https://www.w3.org/WAI/WCAG22/quickref/",
          },
          {
            label: "Korean Web Content Accessibility Guidelines 2.2",
            url: "https://www.wa.or.kr/board/view.asp?BoardID=0004&sn=22592",
          },
          {
            label:
              "Korean ICT Accessibility Quality Certification Standard Assessment Guidelines (effective 2025-01-01)",
            url: "https://www.wa.or.kr/board/view.asp?BoardID=0004&sn=35560",
          },
        ],
      },
    },
    faq: {
      ko: [
        {
          question: "웹접근성 체크리스트는 자동 검사 결과인가요?",
          answer:
            "아닙니다. 표준 항목을 프로젝트 업무로 관리하기 위한 도구입니다. 일부 항목은 연결된 검사 도구로 확인할 수 있지만 최종 판단에는 실제 화면, 키보드와 보조기술을 사용한 수동 검수가 필요합니다.",
        },
        {
          question: "WCAG 2.2에서 AA를 선택하면 A 항목도 포함되나요?",
          answer:
            "네. AA 목표는 Level A와 Level AA 성공 기준을 함께 포함합니다. 이 도구에서는 A 31개와 AA 24개, 총 55개 기준을 생성합니다. AAA는 제공하지 않고, WCAG 2.2에서 제거된 4.1.1 Parsing도 포함하지 않습니다.",
        },
        {
          question: "KWCAG 2.2에도 A와 AA 레벨이 있나요?",
          answer:
            "아닙니다. KWCAG 2.2는 4개 원칙, 14개 지침, 33개 검사항목으로 구성되며 A·AA·AAA 레벨을 사용하지 않습니다. 그래서 KWCAG를 선택하면 레벨 입력이 사라지고 33개 전체가 생성됩니다.",
        },
        {
          question: "공공기관을 선택하면 체크 항목이 더 많아지나요?",
          answer:
            "운영 유형만으로 기술 항목을 추가하거나 제거하지 않습니다. 공공·품질인증 준비 선택은 안내와 내보내기 정보에 반영되며, 실제 항목 적용 가능성은 서비스 기능과 공식 요구사항을 확인해 판단해야 합니다.",
        },
        {
          question: "체크리스트 데이터는 어디에 저장되나요?",
          answer:
            "지금 쓰는 브라우저에만 저장되고 Kitfolio 서버로 보내지 않습니다. 방문 통계(Google Analytics)에는 고른 기준·목표 레벨·테스트 환경·운영 유형, 항목 수·이슈 수, 내보낸 형식 같은 사용 정보만 집계되고 프로젝트명·메모·근거 URL은 담기지 않습니다. 브라우저 데이터를 지우거나 다른 기기에서 열면 복원되지 않으므로 중요한 결과는 Markdown이나 CSV로 내려받으세요.",
        },
        {
          question: "모든 항목을 통과로 표시하면 웹 접근성 인증을 받을 수 있나요?",
          answer:
            "아닙니다. 이 결과는 내부 사전 검토 기록이며 공식 인증 판정이 아닙니다. 실제 인증은 최신 심사 지침에 따른 표본 선정, 전문가 심사와 사용자 심사 등 별도 절차를 거칩니다. 진행률도 준수율이 아니라 검토한 항목의 비율입니다.",
        },
      ],
      en: [
        {
          question: "Does this accessibility checklist automatically audit my website?",
          answer:
            "No. It organizes standards into project review tasks. Linked tools can help inspect selected issues, but conformance still requires testing the rendered product with keyboard and assistive technology workflows.",
        },
        {
          question: "Does WCAG 2.2 Level AA include Level A criteria?",
          answer:
            "Yes. An AA target includes all Level A and Level AA success criteria. The builder generates 31 A criteria and 24 AA criteria, for a total of 55. Level AAA is not offered, and 4.1.1 Parsing is excluded because it was removed in WCAG 2.2.",
        },
        {
          question: "Does KWCAG 2.2 use A and AA levels?",
          answer:
            "No. KWCAG 2.2 is organized into four principles, 14 guidelines, and 33 requirements without A, AA, or AAA levels. Choosing KWCAG hides the level control and generates all 33 requirements.",
        },
        {
          question: "Does choosing a public organization add more checklist items?",
          answer:
            "No items are added or removed based only on organization type. The choice changes project context and certification guidance. Applicability still depends on product features and current official requirements.",
        },
        {
          question: "Where is my checklist data stored?",
          answer:
            "Only in the browser you are using. It is not sent to Kitfolio servers. Site analytics (Google Analytics) count usage such as the chosen standard, target level, environment and organization type, item and issue counts and export format, and never include your project name, notes or evidence URLs. Clearing browser data or switching devices loses the saved state, so export important work as Markdown or CSV.",
        },
        {
          question: "Does a completed checklist prove accessibility certification?",
          answer:
            "No. It is a pre-review workflow record, not a formal conformance or certification decision. Formal assessment uses its own sampling, expert review, user testing, and scoring procedures, and review progress reports how much you reviewed rather than how much conforms.",
        },
      ],
    },
    og: {
      ko: {
        title: "웹접근성 체크리스트 빌더",
        subtitle: "KWCAG·WCAG 2.2 항목을 역할·상태·근거와 함께 관리",
      },
      en: {
        title: "Web Accessibility Checklist Builder",
        subtitle: "Turn WCAG 2.2 criteria into a tracked, exportable review list",
      },
    },
  },
];

/* ---------------- helpers ---------------- */
/** 공개 페이지 단위 도구 목록: 허브 카드 · sitemap · 허브 ItemList JSON-LD 의 단일 출처.
 *  도구 하나 = 독립 URL 페이지 하나(`/<slug>` · `/en/<slug>`)다. 페이지 안의 `?mode=` 탭은
 *  별도 도구가 아니므로 카드·sitemap 항목을 만들지 않는다. 레지스트리 순서 = 카테고리 순서. */
export function publishedTools(): Tool[] {
  return TOOLS.filter((t) => t.ready);
}

export function getTool(slug: string): Tool {
  const t = TOOLS.find((x) => x.slug === slug);
  if (!t) throw new Error(`Unknown tool slug: ${slug}`);
  return t;
}

/** 도구가 검색 색인 대상인지(=noindex 아닌지). AdUnit 등 광고 렌더링 가드가 참조하는 단일 출처. */
export function isToolIndexable(slug: string): boolean {
  return getTool(slug).indexable;
}

/** KO는 루트, EN은 /en 프리픽스. path는 KO 기준 경로('/json-formatter', '/'). */
export function localizedHref(lang: Lang, path: string): string {
  if (lang === "ko") return path;
  return path === "/" ? "/en" : "/en" + path;
}

function ogLocale(lang: Lang) {
  return lang === "ko" ? "ko_KR" : "en_US";
}

/** 도구 페이지 메타데이터 (title/description/keywords/canonical/hreflang/OG) */
export function buildToolMetadata(slug: string, lang: Lang): Metadata {
  const t = getTool(slug);
  const s = t.seo[lang];
  const path = "/" + t.slug;
  const koUrl = path;
  const enUrl = "/en" + path;
  const url = lang === "ko" ? koUrl : enUrl;
  return {
    title: { absolute: brandedTitle(s.title!, lang) },
    description: s.description!,
    keywords: s.keywords,
    // 2026-09: noindex 정책 전면 폐기, 전 페이지 색인 허용 (URL 통합 작업지시서 결정 G).
    // indexable 필드 자체는 남겨둔다: sitemap 포함 여부·허브 ItemList JSON-LD·
    // AdUnit 광고 가드(isToolIndexable)가 여전히 이 값을 참조하므로, 앞으로
    // 콘텐츠가 덜 갖춰진 새 도구를 추가할 때도 안전장치로 계속 쓴다.
    alternates: {
      canonical: url,
      languages: { ko: koUrl, en: enUrl, "x-default": koUrl },
    },
    openGraph: {
      title: `${t.og?.[lang].title ?? s.title!} | Kitfolio`,
      description: t.og?.[lang].subtitle ?? s.description!,
      url,
      siteName: SITE.name,
      type: "website",
      locale: ogLocale(lang),
    },
  };
}

/** 허브 메타데이터 */
export function buildHubMetadata(lang: Lang): Metadata {
  const s = HUB.seo[lang];
  const koUrl = "/";
  const enUrl = "/en";
  const url = lang === "ko" ? koUrl : enUrl;
  return {
    title: { absolute: s.title },
    description: s.description,
    keywords: s.keywords,
    alternates: {
      canonical: url,
      languages: { ko: koUrl, en: enUrl, "x-default": koUrl },
    },
    openGraph: {
      title: s.title,
      description: s.description,
      url,
      siteName: SITE.name,
      type: "website",
      locale: ogLocale(lang),
    },
  };
}

/** 도구 페이지 JSON-LD: WebApplication + BreadcrumbList (+ FAQ가 있으면 FAQPage).
 *  - name: 도구명(h1 과 같은 값), description: 정의 문장(화면 상단과 같은 출처)
 *  - dateModified: 외부 기준을 검증한 날짜(verifiedAt)가 있는 도구만. 근거 없는 날짜는 넣지 않는다.
 *  - image: 라우트별 opengraph-image (빌드 시 정적 생성되는 1200×630 PNG) */
export function toolJsonLd(slug: string, lang: Lang) {
  const t = getTool(slug);
  const url = SITE.url + localizedHref(lang, "/" + t.slug);
  const cat = categoryOf(t.category);
  const app = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: t.name[lang],
    url,
    description: toolDefinition(t, lang),
    image: url + "/opengraph-image",
    applicationCategory: cat.appCategory,
    operatingSystem: "Any (web browser)",
    browserRequirements: "Requires JavaScript",
    inLanguage: lang === "ko" ? "ko-KR" : "en-US",
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: "0", priceCurrency: lang === "ko" ? "KRW" : "USD" },
    ...(t.verifiedAt ? { dateModified: t.verifiedAt } : {}),
    publisher: PUBLISHER_JSONLD,
  };
  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: SITE.name, item: SITE.url + localizedHref(lang, "/") },
      { "@type": "ListItem", position: 2, name: cat.label[lang], item: SITE.url + categoryHref(lang, t.category) },
      { "@type": "ListItem", position: 3, name: t.name[lang], item: url },
    ],
  };
  const qa = t.faq?.[lang] ?? [];
  if (qa.length === 0) return [app, breadcrumb];
  return [
    app,
    breadcrumb,
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: qa.map(({ question, answer }) => ({
        "@type": "Question",
        name: question,
        acceptedAnswer: { "@type": "Answer", text: answer },
      })),
    },
  ];
}

/** 허브 JSON-LD (WebSite + ItemList) */
export function hubJsonLd(lang: Lang) {
  const baseUrl = SITE.url + localizedHref(lang, "/");
  return [
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: SITE.name,
      url: baseUrl,
      description: HUB.seo[lang].description,
      inLanguage: lang === "ko" ? "ko-KR" : "en-US",
      publisher: PUBLISHER_JSONLD,
    },
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      // 허브 카드와 같은 목록: 공개 페이지 전체 (publishedTools)
      itemListElement: publishedTools().map((t, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: t.name[lang],
        url: SITE.url + localizedHref(lang, "/" + t.slug),
      })),
    },
  ];
}


/* ============================================================
   ⑦ 콘텐츠 품질 게이트: indexable 도구 검증

   "검색 랜딩 페이지로 내보내도 되는가"를 구조로 판정한다.
   글자 수가 아니라 **필수 콘텐츠 구조의 존재 여부**를 본다:
   단순 AEO/FAQ만 있는 페이지는 indexable 이 될 수 없다.

   scripts/validate-content.ts 에서 실행 (npm run validate:content).
   ============================================================ */

/** indexable 도구가 갖춰야 하는 최소 구조 */
const INDEXABLE_RULES = {
  /** 심화 가이드 최소 섹션 수 */
  minGuideSections: 2,
  /** 실전 예제 최소 개수 */
  minExamples: 1,
  /** 제약·엣지케이스 최소 개수 */
  minLimitations: 2,
  /** FAQ 최소 개수 */
  minFaq: 3,
  /** 관련 도구 최소 개수 */
  minRelated: 1,
} as const;

export type ValidationIssue = { slug: string; problems: string[] };

/**
 * indexable=true 인 모든 도구가 품질 조건을 만족하는지 검사한다.
 * 위반 도구의 slug 와 누락 필드 목록을 반환 (빈 배열 = 통과).
 *
 * 언어별로 따로 검사한다: 한쪽 언어만 완성된 도구는 indexable 이 될 수 없다.
 */
export function validateIndexableTools(): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const langs: Lang[] = ["ko", "en"];

  for (const t of TOOLS) {
    if (!t.indexable) continue;
    const problems: string[] = [];

    if (!t.ready) problems.push("ready=false 인데 indexable=true (색인 대상은 동작하는 도구여야 함)");
    if ((t.relatedTools?.length ?? 0) < INDEXABLE_RULES.minRelated) {
      problems.push(`relatedTools: ${INDEXABLE_RULES.minRelated}개 이상 필요`);
    }
    for (const s of t.relatedTools ?? []) {
      if (!TOOLS.some((x) => x.slug === s)) problems.push(`relatedTools: 알 수 없는 slug "${s}"`);
    }

    for (const lang of langs) {
      const seo = t.seo[lang];
      const c = t.content[lang];
      const at = (msg: string) => problems.push(`[${lang}] ${msg}`);

      if (!seo?.title?.trim()) at("seo.title 누락");
      if (!seo?.description?.trim()) at("seo.description 누락");
      if (!c?.description?.trim()) at("content.description 누락");
      if (!c?.howItWorks?.length) at("content.howItWorks 누락");
      if (!c?.aeo) at("content.aeo 누락 (What/Who/How/Why)");

      const guide = c?.guide ?? [];
      if (guide.length < INDEXABLE_RULES.minGuideSections) {
        at(`content.guide: 섹션 ${INDEXABLE_RULES.minGuideSections}개 이상 필요 (현재 ${guide.length})`);
      }
      if (guide.some((g) => !g.heading?.trim() || !g.body?.length)) {
        at("content.guide: heading 또는 body 가 빈 섹션이 있음");
      }

      const examples = c?.examples ?? [];
      if (examples.length < INDEXABLE_RULES.minExamples) {
        at(`content.examples: 실전 예제 ${INDEXABLE_RULES.minExamples}개 이상 필요 (현재 ${examples.length})`);
      }
      if (examples.some((e) => !e.title?.trim() || !e.input?.trim() || !e.result?.trim())) {
        at("content.examples: title/input/result 가 빈 항목이 있음");
      }

      const limitations = c?.limitations ?? [];
      if (limitations.length < INDEXABLE_RULES.minLimitations) {
        at(`content.limitations: 엣지케이스·제약 ${INDEXABLE_RULES.minLimitations}개 이상 필요 (현재 ${limitations.length})`);
      }

      if ((t.faq?.[lang]?.length ?? 0) < INDEXABLE_RULES.minFaq) {
        at(`faq: ${INDEXABLE_RULES.minFaq}개 이상 필요 (현재 ${t.faq?.[lang]?.length ?? 0})`);
      }
      if (!t.og?.[lang]) at("og 누락 (개별 OG 메타데이터 필수)");

      // 외부 기준에 의존하는 도구는 출처와 검증일을 함께 요구한다.
      if (c?.sources?.length && !t.verifiedAt) {
        at("sources 가 있으면 verifiedAt(최근 검증일)도 필요");
      }
    }

    if (problems.length) issues.push({ slug: t.slug, problems });
  }
  return issues;
}
