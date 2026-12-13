"use client";

import { useRef, useState } from "react";
import type { Lang } from "../lib/content";
import { copyText } from "../lib/clipboard";

const LABELS = {
  ko: { title: "프롬프트", expand: "프롬프트 전문 보기", collapse: "프롬프트 접기", copy: "프롬프트 복사", success: "프롬프트를 복사했어요.", failure: "복사할 수 없습니다. 아래 원문을 직접 선택해 주세요." },
  en: { title: "Prompt", expand: "Show full prompt", collapse: "Collapse prompt", copy: "Copy prompt", success: "Prompt copied.", failure: "Could not copy. Select the prompt below to copy it manually." },
};

export default function PrimaryPrompt({ text, lang }: { text: string; lang: Lang }) {
  const labels = LABELS[lang];
  const [isLoading, setIsLoading] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const copying = useRef(false);
  const firstBreak = text.indexOf("\n\n");
  const canExpand = firstBreak > 0 && text.length > 280;
  async function copy() {
    if (copying.current) return;
    copying.current = true;
    setIsLoading(true);
    try {
      await copyText(text, { success: labels.success, fail: labels.failure });
    } catch {
      setIsExpanded(true);
    } finally {
      copying.current = false;
      setIsLoading(false);
    }
  }

  return (
    <section className="kf-primary-prompt" aria-labelledby="primary-prompt-heading">
      <div className="kf-primary-prompt-head">
        <h2 id="primary-prompt-heading">{labels.title}</h2>
        <button type="button" className="btn btn-primary" aria-busy={isLoading} aria-disabled={isLoading} onClick={copy}>
          <span className="kf-prompt-copy-indicator" aria-hidden="true">{isLoading && <span className="pdf-spinner" />}</span>
          {labels.copy}
        </button>
      </div>
      <pre id="primary-prompt-text"><code>{canExpand && !isExpanded ? text.slice(0, firstBreak) : text}</code></pre>
      {canExpand && (
        <button type="button" className="btn btn-ghost kf-prompt-expand" aria-controls="primary-prompt-text" aria-expanded={isExpanded} onClick={() => setIsExpanded((value) => !value)}>
          {isExpanded ? labels.collapse : labels.expand}
        </button>
      )}
    </section>
  );
}
