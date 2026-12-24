/* ============================================================
   한끗UI 플레이그라운드 (/play/web) 단일 출처.

   편 하나 = 페이지 하나(/play/web/<slug>) = EPISODES 항목 하나.
   EPISODES 에 넣으면 목록 카드 · sitemap · 메타데이터 · JSON-LD · 스킬 문서가 따라온다.
   LINEUP 은 아직 열지 않은 편까지 포함한 순서이고, EPISODES 에 없는 편은 링크 없이 보인다.
   국문 전용이다 (EN 페이지 없음 → 메뉴·hreflang 도 KO 만).
   ============================================================ */
import type { Metadata } from "next";
import { SITE, brandedTitle } from "../../content";
import { BUTTON } from "./button";
import { CARD } from "./card";
import { INPUT } from "./input";
import { LOADING } from "./loading";
import { MENU } from "./menu";
import { NUMBER } from "./number";
import { PLAY_WEB_PATH, episodePath } from "./skill";
import type { PlayEntry, PlayEpisode } from "./types";

export { PLAY_WEB_PATH, buildSkill, episodePath } from "./skill";
export type { PlayEntry, PlayEpisode, PlayItem, PlayRuler } from "./types";

export const EPISODES: PlayEpisode[] = [BUTTON, CARD, MENU, LOADING, INPUT, NUMBER];

export const LINEUP: PlayEntry[] = [
  { no: "001", slug: "button", topic: "버튼", teaser: "3%만 줄이면 누르는 맛이 납니다." },
  { no: "002", slug: "card", topic: "카드", teaser: "0.05초씩 늦추면 순서가 보입니다." },
  { no: "003", slug: "menu", topic: "메뉴", teaser: "누른 자리에서 열려야 합니다." },
  { no: "004", slug: "loading", topic: "로딩", teaser: "기다릴 시간을 알려 주세요." },
  { no: "005", slug: "input", topic: "입력란", teaser: "칸을 나갈 때 알려 주세요." },
  { no: "006", slug: "number", topic: "숫자", teaser: "숫자 폭부터 맞추세요." },
];

export const PLAY_HOME = {
  name: "한끗UI",
  heading: "한끗UI",
  lead: "실무 디자이너가 화면의 한끗 차이를 짚어 줍니다. 영상에 나온 움직임을 직접 만져 보고, 이름과 프롬프트를 가져가세요.",
  seo: {
    title: "한끗UI 플레이그라운드 | 만져 보는 UI 인터랙션",
    description: "버튼, 카드, 메뉴처럼 자주 쓰는 화면 요소의 움직임을 직접 만져 봅니다. 명칭과 라이브러리, 프롬프트까지 한자리에서 가져가세요.",
  },
};

export function getEpisode(slug: string): PlayEpisode | undefined {
  return EPISODES.find((e) => e.slug === slug);
}

/** sitemap 용 경로. 국문만 있다. */
export const playPaths = () => [PLAY_WEB_PATH, ...EPISODES.map((e) => episodePath(e.slug))];

export function buildPlayMetadata(path: string, seo: { title: string; description: string }): Metadata {
  return {
    title: { absolute: brandedTitle(seo.title, "ko") },
    description: seo.description,
    alternates: { canonical: path, languages: { ko: path, "x-default": path } },
    openGraph: {
      title: seo.title,
      description: seo.description,
      url: path,
      siteName: SITE.name,
      type: "website",
      locale: "ko_KR",
    },
  };
}

const crumb = (position: number, name: string, path: string) => ({
  "@type": "ListItem",
  position,
  name,
  item: SITE.url + path,
});

export function playHomeJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: PLAY_HOME.seo.title,
    description: PLAY_HOME.seo.description,
    url: SITE.url + PLAY_WEB_PATH,
    inLanguage: "ko-KR",
    mainEntity: {
      "@type": "ItemList",
      itemListElement: EPISODES.map((e, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: e.seo.title,
        url: SITE.url + episodePath(e.slug),
      })),
    },
  };
}

export function episodeJsonLd(ep: PlayEpisode) {
  const url = SITE.url + episodePath(ep.slug);
  return [
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: ep.heading,
      description: ep.seo.description,
      url,
      inLanguage: "ko-KR",
      image: url + "/opengraph-image",
      mainEntity: {
        "@type": "ItemList",
        numberOfItems: ep.items.length,
        itemListElement: ep.items.map((it, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: `${it.name} (${it.terms[0].en})`,
          description: it.summary,
        })),
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [crumb(1, SITE.name, "/"), crumb(2, PLAY_HOME.name, PLAY_WEB_PATH), crumb(3, ep.topic, episodePath(ep.slug))],
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: ep.faq.map((f) => ({
        "@type": "Question",
        name: f.question,
        acceptedAnswer: { "@type": "Answer", text: f.answer },
      })),
    },
  ];
}
