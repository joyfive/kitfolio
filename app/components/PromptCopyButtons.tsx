"use client";

import { useEffect } from "react";
import { copyText } from "../lib/clipboard";

/**
 * 본문 코드 블록(pre)마다 복사 버튼을 붙인다.
 * 프롬프트 글의 핵심은 "그대로 붙여 넣을 문장"이고, 그 문장은 코드 블록에 쓴다.
 * 본문 HTML 은 서버에서 렌더되므로, 버튼만 클라이언트에서 덧붙인다 (본문 텍스트는 SSR 그대로).
 */
export default function PromptCopyButtons({
  targetId,
  copyLabel,
}: {
  targetId: string;
  copyLabel: string;
}) {
  useEffect(() => {
    const root = document.getElementById(targetId);
    if (!root) return;
    const wrappers = Array.from(root.querySelectorAll("pre"), (pre) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "kf-prompt-copy";
      btn.textContent = copyLabel;
      btn.addEventListener("click", async () => {
        if (btn.getAttribute("aria-busy") === "true") return;
        btn.setAttribute("aria-busy", "true");
        btn.setAttribute("aria-disabled", "true");
        const spinner = document.createElement("span");
        spinner.className = "pdf-spinner";
        spinner.setAttribute("aria-hidden", "true");
        btn.prepend(spinner);
        const text = pre.querySelector("code")?.textContent ?? pre.textContent ?? "";
        try {
          await copyText(text.replace(/\n$/, ""));
        } catch {
          /* 클립보드 권한이 없으면 사용자가 직접 선택해 복사한다 */
        } finally {
          spinner.remove();
          btn.removeAttribute("aria-busy");
          btn.removeAttribute("aria-disabled");
        }
      });
      const wrap = document.createElement("div");
      wrap.className = "kf-prompt-pre";
      pre.parentNode?.insertBefore(wrap, pre);
      wrap.appendChild(pre);
      wrap.appendChild(btn);
      return { pre, wrap };
    });
    return () => {
      for (const { pre, wrap } of wrappers) wrap.replaceWith(pre);
    };
  }, [targetId, copyLabel]);
  return null;
}
