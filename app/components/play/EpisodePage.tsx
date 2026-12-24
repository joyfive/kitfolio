import Link from "next/link";
import { SITE } from "../../lib/content";
import { EPISODES, LINEUP, episodePath, type PlayEpisode } from "../../lib/play/web";
import Playground from "./Playground";
import { PlayIcon } from "./icons";
import s from "./Playground.module.css";

/** 플레이그라운드 한 편. 위는 체험, 아래는 이유와 질문 (서버에서 렌더해 검색에 그대로 남는다). */
export default function EpisodePage({ ep }: { ep: PlayEpisode }) {
  const at = LINEUP.findIndex((e) => e.slug === ep.slug);
  const next = LINEUP.slice(at + 1).find((e) => EPISODES.some((x) => x.slug === e.slug));
  return (
    <>
      <Playground ep={ep} siteUrl={SITE.url} />
      <div className={s.more}>
        {ep.notes.map((n) => (
          <section key={n.heading}>
            <h2>{n.heading}</h2>
            {n.body.map((p) => <p key={p}>{p}</p>)}
          </section>
        ))}
        <section>
          <h2>자주 묻는 질문</h2>
          <dl className={s.faq}>
            {ep.faq.map((f) => (
              <div key={f.question}><dt>{f.question}</dt><dd>{f.answer}</dd></div>
            ))}
          </dl>
        </section>
        <section className={s.sources}>
          <h2>참고한 자료</h2>
          <ul>
            {ep.sources.map((x) => (
              <li key={x.url}><a href={x.url} target="_blank" rel="noopener noreferrer">{x.label} →</a></li>
            ))}
          </ul>
        </section>
        {/* 아직 열지 않은 편은 링크를 만들지 않는다 */}
        {next && (
          <Link className={s.next} href={episodePath(next.slug)}>
            <span className="num">{next.no}</span>
            <b>다음은 {next.topic}입니다</b>
            <span>{next.teaser}</span>
            <PlayIcon n="arrow" />
          </Link>
        )}
      </div>
    </>
  );
}
