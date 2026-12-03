"use client";

import { useRef, useState } from "react";
import { useT, type Dict } from "../lib/i18n";

// 안심 문구: 파일을 고르는 순간 바로 아래에 둔다 (copy-rewrite-plan 3-2).
// PDF 코드(components/Pdf*, lib/pdf)에는 fetch·저장·trackEvent 가 없다 (2026-12-03 확인).
const DICT: Dict = {
  ko: { "pdf.privacy": "고른 파일은 이 기기 안에서만 열리고 어디에도 올라가지 않습니다." },
  en: { "pdf.privacy": "Your files open on this device only. Nothing is uploaded." },
};

/** PDF 파일 선택 드롭존: 클릭/드래그 앤 드롭. 라벨 문구는 부모(도구 DICT)에서 주입하고,
 *  안심 문구는 네 탭 공통이라 여기서 바로 아래에 그린다. */
export default function PdfDropzone({
  onFiles,
  multiple = false,
  disabled = false,
  title,
  hint,
  compact = false,
}: {
  onFiles: (files: FileList | null) => void;
  multiple?: boolean;
  disabled?: boolean;
  title: string;
  hint?: string;
  compact?: boolean;
}) {
  const t = useT(DICT);
  const inputRef = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);

  const open = () => {
    if (!disabled) inputRef.current?.click();
  };

  return (
    <div>
      <div
        className={
          "pdf-drop" +
          (over ? " is-over" : "") +
          (disabled ? " is-disabled" : "") +
          (compact ? " is-compact" : "")
        }
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          if (!disabled) onFiles(e.dataTransfer.files);
        }}
        onClick={open}
        role="button"
        tabIndex={disabled ? -1 : 0}
        aria-disabled={disabled}
        onKeyDown={(e) => {
          if ((e.key === "Enter" || e.key === " ") && !disabled) {
            e.preventDefault();
            open();
          }
        }}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          aria-hidden
        >
          <path d="M12 16V4M7 9l5-5 5 5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" strokeLinecap="round" />
        </svg>
        <p className="pdf-drop-title">{title}</p>
        {hint && <span className="pdf-drop-hint">{hint}</span>}
        <input
          ref={inputRef}
          type="file"
          accept="application/pdf,.pdf"
          multiple={multiple}
          hidden
          onChange={(e) => {
            onFiles(e.target.files);
            e.target.value = "";
          }}
        />
      </div>
      <p className="privacy">
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <path d="M8 1.5l5 2v3.5c0 3-2.1 5.4-5 6.5-2.9-1.1-5-3.5-5-6.5V3.5z" />
          <path d="M6 8l1.5 1.5L10.5 6.5" />
        </svg>
        <span>{t("pdf.privacy")}</span>
      </p>
    </div>
  );
}
