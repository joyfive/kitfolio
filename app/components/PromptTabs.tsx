"use client";

import { useEffect, useState } from "react";
import { trackEvent } from "../lib/analytics";
import { copyText } from "../lib/clipboard";
import type { PromptTabContent } from "../lib/prompts";
import type { Lang } from "../lib/content";
import styles from "./PromptTabs.module.css";

const tabs = ["prompt", "skill"] as const;
type Tab = typeof tabs[number];

type Context = { slug: string; lang: Lang };

function CopyButton({ slug, lang, text, command, onFailure }: Context & {
  text: string;
  command?: string;
  onFailure?: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const label = lang === "ko"
    ? (command ? "명령어 복사" : "프롬프트 복사")
    : (command ? "Copy command" : "Copy prompt");
  const action = command ? "skill_command" : "prompt";
  async function copy() {
    setBusy(true);
    trackEvent(action + "_copy_click", { slug, locale: lang, command });
    try {
      await copyText(text);
      trackEvent(action + "_copy_success", { slug, locale: lang, command });
    } catch {
      trackEvent(action + "_copy_error", { slug, locale: lang, command, error_type: "clipboard" });
      onFailure?.();
    } finally {
      setBusy(false);
    }
  }
  return (
    <button type="button" className={command ? "btn btn-ghost" : "btn btn-primary"}
      aria-label={command ? label + " " + command : undefined}
      disabled={busy} onClick={copy}>
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
        <rect x="8" y="8" width="13" height="13" rx="3" />
        <path d="M15 5V4a2 2 0 0 0-2-2H5a3 3 0 0 0-3 3v8a2 2 0 0 0 2 2h1" />
      </svg>
      {label}
    </button>
  );
}

export default function PromptTabs({ text, content, slug, lang }: Context & {
  text: string;
  content: PromptTabContent;
}) {
  const ko = lang === "ko";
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
    trackEvent("prompt_tab_select", { slug, locale: lang, tab: next });
  }

  return (
    <section className={styles.tabs} aria-label={ko ? "실행 방법" : "How to run"}>
      <div role="tablist" aria-label={ko ? "방법 선택" : "Choose method"}>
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
            {content.labels[id]}
          </button>
        ))}
      </div>
      <div role="tabpanel" id="prompt-panel" aria-labelledby="prompt-tab" hidden={tab !== "prompt"}>
        <div className={content.previewHtml ? styles.preview : undefined}>
          {content.previewHtml && <div dangerouslySetInnerHTML={{ __html: content.previewHtml }} />}
          <div className={styles.actions}>
            <CopyButton slug={slug} lang={lang} text={text} onFailure={() => setExpanded(true)} />
            <button type="button" className={styles.expand} aria-controls="primary-prompt-text"
              aria-expanded={expanded} onClick={() => {
                if (!expanded) trackEvent("prompt_expand", { slug, locale: lang });
                setExpanded(!expanded);
              }}>
              {ko ? (expanded ? "프롬프트 접기" : "프롬프트 전문 보기")
                : (expanded ? "Collapse prompt" : "Show full prompt")}
              {" · "}{text.length.toLocaleString(lang)}{ko ? "자" : " characters"}
            </button>
          </div>
        </div>
        <pre hidden={!expanded} id="primary-prompt-text"><code>{text}</code></pre>
        <div className={styles.prose} dangerouslySetInnerHTML={{ __html: content.instructionsHtml }} />
      </div>
      <div role="tabpanel" id="skill-panel" aria-labelledby="skill-tab" hidden={tab !== "skill"}>
        {content.skillBlocks.map((block, index) => "html" in block ? (
          <div className={styles.prose} key={index} dangerouslySetInnerHTML={{ __html: block.html }} />
        ) : (
          <div className={styles.command} key={index}>
            <pre><code>{block.command}</code></pre>
            <CopyButton slug={slug} lang={lang} text={block.command} command={String(block.number)} />
          </div>
        ))}
      </div>
    </section>
  );
}
