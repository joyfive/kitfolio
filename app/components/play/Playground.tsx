"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type ComponentType, type ReactNode } from "react";
import { trackEvent } from "../../lib/analytics";
import { copyText } from "../../lib/clipboard";
import { downloadBlob } from "../../lib/downloadBlob";
import { toast } from "../../lib/toast";
import { installCommand } from "../../lib/play/install";
import { PLAY_WEB_PATH, buildSkill, promptText } from "../../lib/play/web/skill";
import type { PlayChoice, PlayEpisode, PlayItem, PlayRuler } from "../../lib/play/web/types";
import type { DemoProps } from "./demo";
import { PlayIcon } from "./icons";
import s from "./Playground.module.css";

/** 편마다 예시 묶음을 따로 받는다. 다른 편의 예시까지 내려받지 않게 한다. */
const pick = (map: Record<string, (p: DemoProps) => ReactNode>) =>
  function Demo({ id, value }: DemoProps & { id: string }) {
    const One = map[id];
    return <One value={value} />;
  };
const DEMOS: Record<string, ComponentType<DemoProps & { id: string }>> = {
  button: dynamic(() => import("./ButtonDemos").then((m) => pick(m.BUTTON_DEMOS))),
  number: dynamic(() => import("./NumberDemos").then((m) => pick(m.NUMBER_DEMOS))),
  input: dynamic(() => import("./InputDemos").then((m) => pick(m.INPUT_DEMOS))),
  loading: dynamic(() => import("./LoadingDemos").then((m) => pick(m.LOADING_DEMOS))),
  menu: dynamic(() => import("./MenuDemos").then((m) => pick(m.MENU_DEMOS))),
  card: dynamic(() => import("./CardDemos").then((m) => pick(m.CARD_DEMOS))),
};

/** 파일 내려받기를 막는 앱 안 브라우저. 이때는 스킬을 파일 대신 복사로 준다. */
const IN_APP = /Instagram|FBAN|FBAV|KAKAOTALK|Threads|musical_ly|NAVER\(inapp/i;

export default function Playground({ ep, siteUrl }: { ep: PlayEpisode; siteUrl: string }) {
  const [i, setI] = useState(0);
  const [value, setValue] = useState(ep.ruler?.answer ?? ep.choice?.start ?? 0);
  const stage = useRef<HTMLDivElement>(null);
  const item = ep.items[i];
  const Demo = DEMOS[ep.slug];
  const slug = `play-web-${ep.slug}`;

  // 공유 링크(?item=)로 들어오면 그 요소부터 연다. 정적 페이지라 브라우저에서 한 번만 읽는다.
  useEffect(() => {
    const n = Number(new URLSearchParams(window.location.search).get("item"));
    if (Number.isInteger(n) && n >= 1 && n <= ep.items.length) setI(n - 1);
  }, [ep.items.length]);

  const select = useCallback(
    (n: number, scroll = false) => {
      const next = (n + ep.items.length) % ep.items.length;
      setI(next);
      const url = new URL(window.location.href);
      if (next) url.searchParams.set("item", String(next + 1));
      else url.searchParams.delete("item");
      window.history.replaceState(window.history.state, "", url);
      const box = stage.current?.getBoundingClientRect();
      if (scroll && box && box.top < 0) {
        const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        stage.current?.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" });
      }
    },
    [ep.items.length],
  );

  const copyPrompt = async () => {
    try {
      await copyText(promptText(item), { success: `「${item.name}」 프롬프트를 복사했습니다` });
      trackEvent("tool_run", { slug, action: "copy_prompt", item: item.id });
    } catch {
      /* 실패 안내는 copyText 가 띄운다 */
    }
  };
  const copyBit = async (text: string, action: "copy_name" | "copy_install") => {
    try {
      await copyText(text, { success: action === "copy_name" ? `「${text}」 요소명을 복사했습니다` : "설치 명령을 복사했습니다" });
      trackEvent("tool_run", { slug, action, item: item.id });
    } catch {
      /* 실패 안내는 copyText 가 띄운다 */
    }
  };
  const copySkill = async () => {
    try {
      await copyText(buildSkill(ep, siteUrl), { success: "스킬 내용을 복사했습니다.\nSKILL.md 파일로 저장해 쓰세요." });
      trackEvent("tool_run", { slug, action: "copy_skill" });
    } catch {
      /* 실패 안내는 copyText 가 띄운다 */
    }
  };
  const getSkill = () => {
    if (IN_APP.test(navigator.userAgent)) return void copySkill();
    downloadBlob(new Blob([buildSkill(ep, siteUrl)], { type: "text/markdown;charset=utf-8" }), "SKILL.md");
    toast.success("SKILL.md 파일을 내려받았습니다");
    trackEvent("tool_download", { slug, format: "md" });
  };
  const share = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: `${ep.topic} 인터랙션: ${item.name} (${item.terms[0].en})`, url });
      } catch {
        /* 사용자가 공유 창을 닫은 경우 */
      }
      return;
    }
    copyText(url, { success: "링크를 복사했습니다" }).catch(() => {});
  };

  return (
    <div className={s.root}>
      <div className={s.strip}>
        <Link href={PLAY_WEB_PATH} className={s.brand}>
          <PlayIcon n="left" size={20} />UI 플레이그라운드
        </Link>
        <button type="button" className={s.share} onClick={share}><PlayIcon n="share" size={18} />공유</button>
      </div>
      <header className={s.head}>
        <h1>{ep.heading}</h1>
        <p>{ep.lead}</p>
      </header>

      <div className={s.work}>
        <section className={s.left} aria-label="체험">
          <div ref={stage} className={s.stage}>
            <div className={s.canvas} key={item.id}><Demo id={item.id} value={value} /></div>
          </div>
          <div className={s.nav}>
            <button type="button" onClick={() => select(i - 1)} aria-label="이전 요소"><PlayIcon n="left" /></button>
            <p aria-live="polite"><b>{item.name}</b><span lang="en">{item.terms[0].en}</span><span className="num">{i + 1} / {ep.items.length}</span></p>
            <button type="button" onClick={() => select(i + 1)} aria-label="다음 요소"><PlayIcon n="right" /></button>
          </div>
          <p className={s.hint}>{item.hint}</p>
          <p className={s.calm}>움직임 줄이기 설정이 켜져 있어 크기 변화와 이동을 뺐습니다.</p>
          {i === 0 && ep.ruler && <Ruler r={ep.ruler} value={value} onChange={setValue} />}
          {i === 0 && ep.choice && <Choice c={ep.choice} value={value} onChange={setValue} />}
        </section>

        <div className={s.right}>
          <nav className={s.grid} aria-label={`${ep.topic} ${ep.items.length}종`}>
            {ep.items.map((it, n) => (
              <button key={it.id} type="button" className={n === i ? s.on : undefined} aria-current={n === i ? "true" : undefined} onClick={() => select(n, true)}>
                <span className="num">{n + 1}</span>
                {it.name}
                <small lang="en">{it.terms[0].en}</small>
              </button>
            ))}
          </nav>
          {ep.items.map((it, n) => (
            <Info key={it.id} it={it} hidden={n !== i} onCopy={copyPrompt} onBit={copyBit} />
          ))}
        </div>
      </div>

      <section className={s.skill}>
        <div>
          <h2>{ep.topic} {ep.items.length}종을 스킬 하나로</h2>
          <p>
            {ep.items.length}종의 프롬프트와 값, 예외를 SKILL.md 한 파일에 담았습니다. Claude Code를 쓴다면 프로젝트의 <code>.claude/skills/{ep.skill.name}/</code> 폴더에 넣고 &lsquo;{ep.skill.example}&rsquo;처럼 말하면 됩니다.
          </p>
        </div>
        <div className={s.skillActions}>
          <button type="button" className="btn btn-primary" onClick={getSkill}><PlayIcon n="down" />스킬 받기</button>
          <button type="button" className="btn btn-ghost" onClick={copySkill}>내용 복사</button>
        </div>
      </section>

      <div className={s.bar}>
        <button type="button" className="btn btn-primary" onClick={copyPrompt}><PlayIcon n="copy" />프롬프트 복사</button>
        <button type="button" className={`btn ${s.barSub}`} onClick={getSkill}>스킬 받기</button>
      </div>
    </div>
  );
}

function Info({ it, hidden, onCopy, onBit }: { it: PlayItem; hidden: boolean; onCopy: () => void; onBit: (text: string, action: "copy_name" | "copy_install") => void }) {
  return (
    <article className={s.info} hidden={hidden}>
      <h2>{it.name}<small lang="en">{it.terms[0].en}</small></h2>
      <p className={s.summary}>{it.summary}</p>

      <div className={s.block}>
        <h3>요소명</h3>
        <dl className={s.terms}>
          {it.terms.map((t) => (
            <div key={t.en}>
              <dt lang="en">{t.en}</dt>
              <dd>{t.ko}</dd>
              <dd className={s.copyName}><button type="button" aria-label={`${t.en} 복사`} onClick={() => onBit(t.en, "copy_name")}><PlayIcon n="copy" size={18} /></button></dd>
            </div>
          ))}
        </dl>
      </div>

      <div className={s.prompt}>
        <h3>프롬프트</h3>
        <p>{promptText(it)}</p>
        <button type="button" className="btn btn-primary" onClick={onCopy}><PlayIcon n="copy" />프롬프트 복사</button>
      </div>

      <div className={s.block}>
        <h3>라이브러리</h3>
        <p className={s.made}>{it.made}</p>
        <ul className={s.libs}>
          {it.libs.map((l) => {
            const cmd = installCommand(l);
            return (
            <li key={l.name}>
              <a href={l.url} target="_blank" rel="noopener noreferrer">
                <b>{l.name}</b><span>{l.use}</span><PlayIcon n="arrow" size={18} />
                <span className="sr-only">(새 창)</span>
              </a>
              {cmd && <button type="button" aria-label={`${l.name} 설치 명령 복사`} onClick={() => onBit(cmd, "copy_install")}><code>{cmd}</code><PlayIcon n="copy" size={18} /></button>}
            </li>
            );
          })}
        </ul>
      </div>

      <div className={s.block}>
        <h3>이유와 예외</h3>
        <ul className={s.tips}>{it.tips.map((t) => <li key={t}>{t}</li>)}</ul>
      </div>
    </article>
  );
}

function Ruler({ r, value, onChange }: { r: PlayRuler; value: number; onChange: (v: number) => void }) {
  const span = Math.abs(r.to - r.from);
  const steps = Math.round(span / r.step);
  const pos = Math.round(Math.abs(value - r.from) / r.step);
  const answerPos = Math.round(Math.abs(r.answer - r.from) / r.step);
  const good = Math.abs(value - r.answer) <= r.tolerance;
  const say = good ? r.say.answer : Math.abs(pos - answerPos) <= (r.nearSteps ?? 1) ? r.say.near : pos < answerPos ? r.say.weak : r.say.strong;
  const toValue = (n: number) => Number((r.from + Math.sign(r.to - r.from) * n * r.step).toFixed(2));
  const show = (v: number) => v.toFixed(2) + (r.unit ?? "");
  return (
    <div className={s.ruler}>
      <Say>{say}</Say>
      <div className={s.gauge}>
        <label htmlFor="play-ruler">{r.label}</label>
        <output className={good ? s.good : undefined} htmlFor="play-ruler">{show(value)}</output>
        <div className={s.scale} aria-hidden="true">
          {Array.from({ length: steps + 1 }, (_, n) => (
            <i key={n} className={n === pos ? s.here : n % 5 === 0 ? s.long : undefined} />
          ))}
        </div>
        <input id="play-ruler" type="range" min={0} max={steps} step={1} value={pos} aria-valuetext={show(value)} onChange={(e) => onChange(toValue(Number(e.target.value)))} />
      </div>
      <div className={s.presets}>
        {[r.from, r.to, r.answer].map((v) => (
          <button key={v} type="button" aria-pressed={v === value} onClick={() => onChange(v)}>{show(v)}</button>
        ))}
      </div>
    </div>
  );
}

function Say({ children }: { children: ReactNode }) {
  return <p className={s.say} aria-live="polite">{children}</p>;
}

function Choice({ c, value, onChange }: { c: PlayChoice; value: number; onChange: (v: number) => void }) {
  return (
    <div className={s.ruler}>
      <Say>{c.options[value].say}</Say>
      <div className={s.choice}>
        <p id="play-choice">{c.label}{c.options[value].note && <span className={s.good}>{c.options[value].note}</span>}</p>
        <div className={s.presets} role="group" aria-labelledby="play-choice">
          {c.options.map((o, i) => <button key={o.name} type="button" aria-pressed={i === value} onClick={() => onChange(i)}>{o.name}</button>)}
        </div>
      </div>
    </div>
  );
}
