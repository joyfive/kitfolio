import Image from "next/image";
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { EPISODES, LINEUP, PLAY_HOME, episodePath } from "../../lib/play/web";
import { Land, PlayIcon } from "./icons";
import s from "./PlayHome.module.css";

/** 최신 편 카드에 보이는 짧은 예시 */
const ART: Record<string, ReactNode> = {
  button: <i>담기</i>,
  card: <span className={s.tiles}>{(["jeju", "busan", "kyoto", "lisbon"] as const).map((k) => <Land key={k} k={k} />)}</span>,
  menu: <span className={s.pop}><span>보내기</span><span>앨범에 넣기</span><span>지우기</span></span>,
  loading: <span className={s.wait}><b>12초 남았습니다</b><i /></span>,
  input: <span className={s.field}><span>010-1234-56</span><b>숫자 두 자리가 빠졌습니다</b></span>,
  number: <span className={s.sum}><small>이번 달에 쓴 돈</small><b>{["3", "1", "5", ",", "1", "0", "0"].map((c, i) => <i key={i} style={{ "--i": i } as CSSProperties}>{c}</i>)}</b></span>,
};

export default function PlayHome() {
  const latest = EPISODES[EPISODES.length - 1];
  return (
    <div className={s.root}>
      <header className={s.head}>
        <Image src="/play/hankkeut-ui.png" alt="" width={96} height={96} priority />
        <h1>{PLAY_HOME.heading}</h1>
        <p>{PLAY_HOME.lead}</p>
      </header>

      <Link className={s.latest} href={episodePath(latest.slug)}>
        <span className={s.latestText}>
          <span className={s.tag}>최신 {latest.no}</span>
          <b>{latest.heading}</b>
          <span>{latest.items.map((i) => i.name).slice(0, 4).join(", ")} 등 {latest.items.length}종</span>
          <span className={s.go}>직접 만져 보기<PlayIcon n="arrow" size={20} /></span>
        </span>
        <span className={s.art} aria-hidden="true">{ART[latest.slug] ?? ART.button}</span>
      </Link>

      <section>
        <h2>전체 편</h2>
        <ul className={s.grid}>
          {LINEUP.map((e) => {
            const open = EPISODES.find((x) => x.slug === e.slug);
            const body = (
              <>
                <span className="num">{e.no}</span>
                <b>{e.topic}</b>
                <span>{e.teaser}</span>
                <em>{open ? `${open.items.length}종 만져 보기` : "준비 중"}</em>
              </>
            );
            return <li key={e.slug}>{open ? <Link href={episodePath(e.slug)}>{body}</Link> : <div className={s.soon}>{body}</div>}</li>;
          })}
        </ul>
      </section>

      <section className={s.about}>
        <h2>이렇게 쓰세요</h2>
        <ol>
          <li><b>만져 봅니다.</b> 영상에서 본 움직임을 손끝으로 확인합니다.</li>
          <li><b>이름을 압니다.</b> 디자이너와 개발자가 실제로 부르는 이름이라 검색하고 부탁하기 쉬워집니다.</li>
          <li><b>프롬프트를 가져갑니다.</b> 쓰고 있는 AI 도구에 붙여 넣으면 같은 움직임을 만들 수 있습니다.</li>
        </ol>
      </section>
    </div>
  );
}
