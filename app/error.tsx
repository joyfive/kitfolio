"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { routeLang } from "./lib/i18n";

const COPY = {
  ko: {
    title: "페이지를 불러오지 못했습니다",
    body: "사이트가 업데이트되는 중이거나 연결이 끊겼을 수 있습니다. 새로고침하면 대부분 해결됩니다.",
    action: "새로고침",
  },
  en: {
    title: "This page did not load",
    body: "The site may have just been updated, or the connection dropped. Reloading usually fixes it.",
    action: "Reload",
  },
};

function isChunkError(error: Error): boolean {
  return (
    error.name === "ChunkLoadError" ||
    /Loading (CSS )?chunk|dynamically imported module|module script failed/i.test(error.message)
  );
}

/**
 * 렌더 오류 화면. 배포 직후 이전 HTML 이 사라진 /_next 청크를 부르면 ChunkLoadError 가 나는데,
 * 이때는 새 HTML 을 받으면 해결되므로 한 번만 자동으로 새로고침한다.
 */
export default function ErrorPage({ error }: { error: Error & { digest?: string } }) {
  const lang = routeLang(usePathname() || "/");
  const c = COPY[lang];

  useEffect(() => {
    if (!isChunkError(error)) return;
    // 이미 새로고침한 화면에서 또 실패했다면 반복하지 않고 버튼만 보여 준다
    const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
    if (nav?.type === "reload") return;
    window.location.reload();
  }, [error]);

  return (
    <div className="kf-legal" lang={lang}>
      <h1>{c.title}</h1>
      <p>{c.body}</p>
      <button type="button" className="btn btn-primary" onClick={() => window.location.reload()}>
        {c.action}
      </button>
    </div>
  );
}
