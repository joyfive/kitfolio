"use client";

import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import PageHead from "./PageHead";
import { getTool, localizedHref } from "../lib/content";
import { useLang } from "../lib/i18n";
import { PDF_WORKFLOWS } from "../lib/pdf/workflow-copy";
import { guideFigure } from "../lib/guide-figures";
import ToolSupport from "./ToolSupport";
import RelatedTools from "./RelatedTools";
import PdfToolTabs, { type PdfTab } from "./PdfToolTabs";
import PdfMerge from "./PdfMerge";
import PdfSplit from "./PdfSplit";
import PdfRotate from "./PdfRotate";
import PdfPageDelete from "./PdfPageDelete";

const SLUG = "pdf-tools";
const TABS: PdfTab[] = ["merge", "split", "rotate", "page-delete"];

/** PDF 합치기·나누기 페이지 (합치기·나누기·회전·페이지 삭제 탭) 셸.
 *  탭 전환은 ?mode= 쿼리스트링과 동기화되며, 각 작업은 자기 파일 상태를 독립적으로 관리한다. */
export default function PdfTools({ defaultTab }: { defaultTab: PdfTab }) {
  const pathname = usePathname();
  const { lang } = useLang();
  const tool = getTool(SLUG);
  const ko = lang === "ko";
  const [tab, setTab] = useState<PdfTab>(defaultTab);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("mode") as PdfTab | null;
    if (q && (TABS as string[]).includes(q)) setTab(q);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function switchTab(next: PdfTab) {
    if (next === tab) return;
    setTab(next);
    const query = new URLSearchParams(window.location.search);
    query.set("mode", next);
    window.history.replaceState(null, "", `${pathname}?${query}${window.location.hash}`);
  }

  return (
    <>
      <div id="tool" tabIndex={-1} className="kf-support-tool">
        <PageHead slug={SLUG} toolAnchor={false} />
        <a className="kf-support-link" href="#guide">{ko ? "선택한 작업의 사용 가이드" : "Guide for the selected task"} ↓</a>
        <PdfToolTabs active={tab} onChange={switchTab} />

        {tab === "merge" && <PdfMerge />}
        {tab === "split" && <PdfSplit />}
        {tab === "rotate" && <PdfRotate />}
        {tab === "page-delete" && <PdfPageDelete />}
      </div>

      <ToolSupport
        lang={lang}
        guide={{ ...PDF_WORKFLOWS[lang][tab], figure: guideFigure(SLUG, lang, tab) }}
        faq={tool.faq?.[lang] ?? []}
        reading={{
          title: ko ? "PDF를 합치면 압축도 될까요?" : "Does merging compress a PDF?",
          text: ko
            ? "합치기는 페이지를 정한 순서대로 이어 붙이기만 합니다. 이미지 품질을 낮춰 용량을 줄이는 압축은 하지 않습니다. 페이지마다 크기와 방향은 원본 그대로 남으므로, 옆으로 누운 페이지가 있으면 먼저 회전 탭에서 돌린 뒤 합치세요."
            : "Merging only joins the pages in your chosen order. It does not compress, which would lower image quality to make the file smaller. Each page keeps its original size and orientation, so turn any sideways pages in the Rotate tab before merging.",
          limitations: tool.content[lang].limitations,
        }}
        articleHref={localizedHref(lang, "/blog/pdf-tasks-in-browser")}
      />
      <RelatedTools slug={SLUG} />
    </>
  );
}
