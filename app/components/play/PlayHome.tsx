import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { EPISODES, LINEUP, PLAY_HOME, episodePath } from "../../lib/play/web";
import { Land } from "./icons";
import s from "./PlayHome.module.css";

/** 카드에 보이는 짧은 예시 */
const ART: Record<string, ReactNode> = {
  button: <i>담기</i>,
  card: <span className={s.tiles}>{(["jeju", "busan", "kyoto", "lisbon"] as const).map((k) => <Land key={k} k={k} />)}</span>,
  menu: <span className={s.pop}><span>보내기</span><span>앨범에 넣기</span><span>지우기</span></span>,
  loading: <span className={s.wait}><b>12초 남았습니다</b><i /></span>,
  input: <span className={s.field}><span>010-1234-56</span><b>숫자 두 자리가 빠졌습니다</b></span>,
  number: <span className={s.sum}><small>이번 달에 쓴 돈</small><b>{["3", "1", "5", ",", "1", "0", "0"].map((c, i) => <i key={i} style={{ "--i": i } as CSSProperties}>{c}</i>)}</b></span>,
};

export default function PlayHome() {
  return (
    <div className={s.root}>
      <header className={s.head}>
        <h1>{PLAY_HOME.heading}</h1>
        <p>{PLAY_HOME.lead}</p>
      </header>

      <ul className={s.grid}>
        {LINEUP.map((e) => {
          const open = EPISODES.find((x) => x.slug === e.slug);
          const body = (
            <>
              <span className={s.art} aria-hidden="true">{ART[e.slug]}</span>
              <span className={s.text}>
                <b>{e.topic}</b>
                <span>{e.teaser}</span>
                <em>{open ? `${open.items.length}종 만져 보기` : "준비 중"}</em>
              </span>
            </>
          );
          return <li key={e.slug}>{open ? <Link href={episodePath(e.slug)}>{body}</Link> : <div className={s.soon}>{body}</div>}</li>;
        })}
      </ul>

      <section className={s.about}>
        <h2>내 프로젝트에 적용하는 법</h2>
        <ol>
          <li><b>만져 보고 고릅니다.</b> 눌러 보고 끌어 보며 내 화면에 맞는 움직임을 찾습니다.</li>
          <li><b>이름과 라이브러리를 확인합니다.</b> 정확한 요소명, 쓸 만한 라이브러리, 쓰지 말아야 할 때를 함께 봅니다.</li>
          <li><b>편한 방법으로 가져갑니다.</b> 프롬프트를 복사해 AI 도구에 붙여 넣거나, 스킬 파일을 프로젝트에 넣거나, 라이브러리 설치 명령을 복사합니다.</li>
        </ol>
      </section>
    </div>
  );
}
