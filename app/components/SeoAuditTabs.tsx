"use client";

import { useEffect, useState } from "react";
import { trackEvent } from "../lib/analytics";
import { copyText } from "../lib/clipboard";
import styles from "./SeoAuditTabs.module.css";

const slug = "website-seo-audit";
const tabs = ["prompt", "skill"] as const;
type Tab = typeof tabs[number];
const commands = [
  ["마켓플레이스 추가", "/plugin marketplace add AgriciDaniel/claude-seo"],
  ["스킬 설치", "/plugin install claude-seo@agricidaniel-claude-seo"],
  ["검수용 브라우저와 Python 환경 준비", "/seo setup"],
  ["{사이트}를 내 사이트 주소로 바꿔 실행", "/seo audit {사이트}"],
];

function CopyButton({ text, command, onFailure }: {
  text: string;
  command?: string;
  onFailure?: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const action = command ? "skill_command" : "prompt";
  async function copy() {
    setBusy(true);
    trackEvent(action + "_copy_click", { slug, command });
    try {
      await copyText(text);
      trackEvent(action + "_copy_success", { slug, command });
    } catch {
      onFailure?.();
    } finally {
      setBusy(false);
    }
  }
  return (
    <button type="button" className={command ? "btn btn-ghost" : "btn btn-primary"}
      aria-label={command ? command + " 명령어 복사" : undefined}
      disabled={busy} onClick={copy}>
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
        <rect x="8" y="8" width="13" height="13" rx="3" />
        <path d="M15 5V4a2 2 0 0 0-2-2H5a3 3 0 0 0-3 3v8a2 2 0 0 0 2 2h1" />
      </svg>
      {command ? "명령어 복사" : "프롬프트 복사"}
    </button>
  );
}

export default function SeoAuditTabs({ text }: { text: string }) {
  const [tab, setTab] = useState<Tab>("prompt");
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    const sync = () => setTab(new URLSearchParams(location.search).get("tab") === "skill" ? "skill" : "prompt");
    sync();
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);

  function select(next: Tab) {
    if (next === tab) return;
    const url = new URL(location.href);
    if (next === "skill") url.searchParams.set("tab", next);
    else url.searchParams.delete("tab");
    window.history.pushState(null, "", url);
    setTab(next);
    trackEvent("prompt_tab_select", { slug, tab: next });
  }

  return (
    <section className={styles.audit} aria-label="SEO 검수">
      <div role="tablist" aria-label="검수 방법">
        {tabs.map((id) => (
          <button key={id} type="button" role="tab" id={id + "-tab"}
            aria-controls={id + "-panel"} aria-selected={tab === id} tabIndex={tab === id ? 0 : -1}
            onClick={() => select(id)}
            onKeyDown={(event) => {
              if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
              event.preventDefault();
              const next = event.key === "Home" ? "prompt" : event.key === "End" ? "skill"
                : tab === "skill" ? "prompt" : "skill";
              select(next);
              document.getElementById(next + "-tab")?.focus();
            }}>
            {id === "prompt" ? "프롬프트로 바로 검수" : "스킬로 보고서까지"}
          </button>
        ))}
      </div>
      <div role="tabpanel" id="prompt-panel" aria-labelledby="prompt-tab" hidden={tab !== "prompt"}>
        <div className={styles.preview}>
          <img src="/prompts/pricing.svg" width="332" height="126"
            alt="가상 결과 예시. 가격 페이지 /pricing의 제목이 홈이에요. 제목에 요금제를 넣으세요. 근거는 HTML의 title 태그예요." />
          <div className={styles.actions}>
            <CopyButton text={text} onFailure={() => setExpanded(true)} />
            <button type="button" className={styles.expand} aria-controls="audit-text"
              aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
              {expanded ? "프롬프트 접기" : "프롬프트 전문 보기"} · {text.length.toLocaleString("ko-KR")}자
            </button>
          </div>
        </div>
        <pre hidden={!expanded} id="audit-text"><code>{text}</code></pre>
        <ol>
          <li>복사한 프롬프트에 사이트 주소와 종류를 넣으세요.</li>
          <li>웹을 읽는 AI에 붙여 넣으세요. 접근이 어렵다면 사이트맵과 HTML을 주세요.</li>
          <li>먼저 고칠 항목과 근거를 보고, 미검수 목록에서 빠진 페이지를 확인하세요.</li>
        </ol>
      </div>
      <div role="tabpanel" id="skill-panel" aria-labelledby="skill-tab" hidden={tab !== "skill"}>
        <p>더 깊이 보고 싶다면 Claude Code에서 <a href="https://github.com/AgriciDaniel/claude-seo#install">Claude SEO</a>를 설치하세요. 아래 명령어를 한 줄씩 실행하면 검수 보고서와 수정 계획을 파일로 받을 수 있어요.</p>
        {commands.map(([label, command]) => (
          <div className={styles.command} key={command}>
            <strong>{label}</strong>
            <pre><code>{command}</code></pre>
            <CopyButton text={command} command={label} />
          </div>
        ))}
        <figure>
          <img src="/prompts/report.svg" width="332" height="116" loading="lazy"
            alt="보고서 파일 구성 예시. 종합 검수 결과는 FULL-AUDIT-REPORT.md, 수정 계획은 ACTION-PLAN.md에서 확인해요." />
          <figcaption><a href="https://github.com/AgriciDaniel/claude-seo/blob/main/screenshots/seo-audit-demo.webp">공식 실행 예시</a>에 나온 파일 구성이에요. 먼저 수정 계획을 열고, 근거가 궁금한 항목은 종합 보고서에서 찾아보세요.</figcaption>
        </figure>
      </div>
    </section>
  );
}
