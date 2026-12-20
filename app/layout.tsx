import type { Metadata } from "next";
import { GoogleTagManager } from "@next/third-parties/google";
import "./globals.css";
import { LangProvider } from "./lib/i18n";
import { HUB, SITE } from "./lib/content";
import SiteHeader from "./components/SiteHeader";
import SiteFooter from "./components/SiteFooter";
import ToastHost from "./components/ToastHost";
import { getPromptSlugs } from "./lib/prompts";

const ADSENSE_CLIENT = "ca-pub-7537584957079478";
// GA4(G-BW26VT6W47)는 GTM 컨테이너 안의 Google 태그가 로드한다. 여기서 GA4 를 직접
// 로드하면 페이지뷰·이벤트가 두 번 수집되므로 GTM 하나만 둔다. 운영(Vercel)에는 반드시 값이 있어야 한다.
const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID;

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: HUB.seo.ko.title,
    template: "%s | Kitfolio",
  },
  description: HUB.seo.ko.description,
  // 파비콘: 네이버는 href 절대 경로·같은 rel 하나, 구글은 PNG·ICO(SVG 미지원)·48px 초과를 요구한다.
  // app/icon.svg 파일 규칙은 상대 경로 SVG 를 내보내므로 쓰지 않고 public PNG 를 절대 주소로 건다.
  icons: {
    icon: [{ url: `${SITE.url}/favicon-96.png`, type: "image/png", sizes: "96x96" }],
    apple: [{ url: `${SITE.url}/apple-touch-icon.png`, sizes: "180x180" }],
  },
  // 사이트 확인용 메타태그 (AdSense · 네이버 서치어드바이저)
  other: {
    "google-adsense-account": ADSENSE_CLIENT,
    "naver-site-verification": "2674011389c2cf98abc4b445f1edf09e973f6e74",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // 모든 라우트의 초기 SSR HTML 은 lang="ko" 로 내려간다 (KO = 기본/x-default).
  // 루트 레이아웃은 서버 컴포넌트라 경로를 알 수 없어 라우트별로 바꿀 수 없다.
  // /en 은 app/en/layout.tsx 의 lang="en" 래퍼와 헤더·푸터 엘리먼트로 서브트리를
  // 표기하고, documentElement.lang 은 hydration 이후 SetHtmlLang 이 보정한다.
  // 루트까지 SSR 로 맞추려면 route group 재구성이 필요하다 (미적용).
  return (
    <html lang="ko">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap"
          rel="stylesheet"
        />
        <link
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.css"
          rel="stylesheet"
        />
        {/* Google AdSense 로더 (모든 페이지 공통, head 삽입) */}
        <script
          async
          src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`}
          crossOrigin="anonymous"
        />
      </head>
      <body>
        {/* 공통 레이아웃: 헤더 / 본문(max 1216px) / 푸터.
            헤더·푸터는 URL에서 언어를 스스로 도출한다. */}
        {/* 업무 프롬프트 메뉴는 그 언어로 공개된 글이 있을 때만 보인다 */}
        <SiteHeader
          promptLangs={{ ko: getPromptSlugs("ko").length > 0, en: getPromptSlugs("en").length > 0 }}
        />
        <main className="kf-main">
          {/* 루트 = KO. /en 서브트리가 LangProvider lang="en"으로 덮어씀 */}
          <LangProvider lang="ko">{children}</LangProvider>
        </main>
        <SiteFooter />
        <ToastHost />
      </body>
      {/* GTM → GA4 (페이지뷰는 GTM 의 Google 태그, 커스텀 이벤트는 dataLayer) */}
      {GTM_ID ? <GoogleTagManager gtmId={GTM_ID} /> : null}
    </html>
  );
}
