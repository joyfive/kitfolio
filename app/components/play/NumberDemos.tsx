"use client";

/* 한끗UI 006 숫자 12종. 움직임 라이브러리 없이 CSS · React · Pointer Events 로만 만든다.
   시간과 크기는 영상과 같은 값이고, 프롬프트(app/lib/play/web/number.ts)에 적은 숫자와 맞춘다. */
import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { cx, glide, useProgress, useTimer, vars, type DemoProps } from "./demo";
import { PlayIcon } from "./icons";
import s from "./NumberDemos.module.css";

const won = (n: number) => Math.round(n).toLocaleString("ko-KR");
const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
const out = (t: number) => 1 - (1 - t) ** 3;

/** 자리마다 0~9 띠를 굴린다. 오른쪽 끝에서 세어 key 를 주므로 자릿수가 늘어도 같은 자리가 이어진다. */
function Roll({ text, className }: { text: string; className?: string }) {
  const chars = [...text];
  let order = 0;
  return (
    <span className={cx(s.rollBox, className)}>
      <span className="sr-only">{text}</span>
      {chars.map((c, i) => {
        const key = chars.length - i;
        if (!/\d/.test(c)) return <span key={`c${key}`} aria-hidden="true">{c}</span>;
        return <span key={key} className={s.slot} aria-hidden="true"><i style={vars({ "--d": Number(c), "--i": order++ })}>{Array.from({ length: 10 }, (_, d) => <b key={d}>{d}</b>)}</i></span>;
      })}
    </span>
  );
}
/** 앞 값에서 새 값까지 세어 가는 숫자 */
function useCount(first: number) {
  const { p, go, set } = useProgress(first);
  return { n: p, to: useCallback((v: number, ms: number, ease = out) => go(v, ms, undefined, ease), [go]), set };
}
const Btn = ({ children, onClick, soft, off, label }: { children: ReactNode; onClick: () => void; soft?: boolean; off?: boolean; label?: string }) => (
  <button type="button" className={cx(s.btn, soft && s.soft)} onClick={onClick} aria-disabled={off || undefined} aria-label={label}>{children}</button>
);

/* 1 굴러가는 합계. value: 0 폭 제각각, 1 3초 동안, 2 0.6초 안에 */
function Total({ value }: DemoProps) {
  const [sum, setSum] = useState(12500);
  const c = useCount(12500);
  const first = useRef(true);
  const now = useRef(12500);
  const add = useCallback((v: number) => {
    now.current = now.current + v > 99999 ? v : now.current + v;
    setSum(now.current);
    c.to(now.current, value === 1 ? 3000 : 1400, (t) => t);
  }, [c.to, value]);
  // 방식을 바꾸면 바로 한 번 더해 차이를 보여 준다
  useEffect(() => { if (first.current) { first.current = false; return; } add(9500); }, [value, add]);
  return (
    <div className={cx(s.root, s.col)}>
      <p className={s.label}>오늘 쓴 돈</p>
      <div className={cx(s.huge, value === 0 && s.loose)}>
        {value === 2 ? <Roll text={won(sum)} /> : <><span className="sr-only">{won(sum)}</span><span aria-hidden="true">{won(c.n)}</span></>}
      </div>
      <div className={s.pair}>
        <Btn onClick={() => add(9500)}>점심 9,500</Btn>
        <Btn onClick={() => add(14800)}>택시 14,800</Btn>
      </div>
    </div>
  );
}

/* 2 위아래로 바뀌는 날짜 (2026년 12월 21일은 월요일) */
const WEEK = ["월", "화", "수", "목", "금", "토", "일"];
function DateFlip() {
  const [i, setI] = useState(3);
  return (
    <div className={cx(s.root, s.col)}>
      <div className={s.dateRow}>
        <button type="button" className={s.round} aria-label="이전 날" onClick={() => setI(Math.max(0, i - 1))} aria-disabled={i === 0}><PlayIcon n="left" /></button>
        <div className={s.date}>
          <span>12월</span>
          <div aria-hidden="true"><i style={vars({ "--i": i })}>{WEEK.map((w, k) => <b key={w} className={k === i ? s.here : undefined}>{21 + k}</b>)}</i></div>
          <span className="sr-only" aria-live="polite">{`12월 ${21 + i}일 ${WEEK[i]}요일`}</span>
        </div>
        <button type="button" className={s.round} aria-label="다음 날" onClick={() => setI(Math.min(6, i + 1))} aria-disabled={i === 6}><PlayIcon n="right" /></button>
      </div>
      <div className={s.week}>{WEEK.map((w, k) => <button key={w} type="button" aria-pressed={k === i} aria-label={`${21 + k}일 ${w}요일`} onClick={() => setI(k)}><span>{w}</span></button>)}</div>
    </div>
  );
}

/* 3 쓰는 만큼 줄어드는 잔액 */
const BUYS: [string, number][] = [["커피", 4800], ["점심", 9500], ["책", 18000]];
function Balance() {
  const c = useCount(120000);
  const [left, setLeft] = useState(120000);
  const [last, setLast] = useState<{ text: string; key: number } | null>(null);
  const [hot, setHot] = useState(false);
  const timer = useTimer();
  const pay = (name: string, v: number) => {
    const key = (last?.key ?? 0) + 1;
    if (v > left) { setLast({ text: `${name}, 남은 돈이 모자랍니다`, key }); return; }
    setLeft(left - v);
    c.to(left - v, 280);
    setLast({ text: `${name} ${won(v)}원을 썼습니다`, key });
    setHot(true);
    timer.start(() => setHot(false), 280);
  };
  const low = left < 18000;
  return (
    <div className={cx(s.root, s.col)}>
      <p className={s.label}>남은 돈</p>
      <div className={cx(s.huge, hot && s.hot)}><span aria-hidden="true">{won(c.n)}<small>원</small></span></div>
      <p key={last?.key} className={s.last} role="status">{last ? `${last.text}. ` : "무엇을 샀는지 골라 보세요"}{last && <span className="sr-only">남은 돈 {won(left)}원</span>}</p>
      <div className={s.pair}>
        {low ? <Btn onClick={() => { setLeft(120000); c.to(120000, 600); setLast(null); }}>12만원 다시 채우기</Btn> : BUYS.map(([n, v]) => <Btn key={n} soft label={`${n} ${won(v)}원 쓰기`} onClick={() => pay(n, v)}><span>{n}<small>{won(v)}</small></span></Btn>)}
      </div>
    </div>
  );
}

/* 4 차오르는 저축액. 물 위와 아래의 글자색이 경계에서 나뉜다. */
function Saving() {
  const { p, go } = useProgress(0.35);
  const [goal, setGoal] = useState(0.35);
  const spring = (t: number) => 1 - Math.exp(-5.2 * t) * Math.cos(5.4 * t);
  const add = () => { const n = goal >= 1 ? 0.1 : Math.min(1, goal + 0.15); setGoal(n); go(n, 1300, undefined, spring); };
  const face = <><span>여행 자금</span><b>{won(Math.round(clamp(p, 0, 1) * 100) * 10000)}</b><span>목표 1,000,000원</span></>;
  return (
    <div className={cx(s.root, s.col)}>
      <div className={s.tank} style={vars({ "--p": clamp(p, 0, 1.05) })}>
        <div className={s.face} aria-hidden="true">{face}</div>
        <div className={cx(s.face, s.water)} aria-hidden="true">{face}</div>
        <span className="sr-only" role="status">{`여행 자금 ${won(goal * 1000000)}원, 목표의 ${Math.round(goal * 100)}%`}</span>
      </div>
      <Btn onClick={add}>{goal >= 1 ? "처음부터 다시" : "15만원 넣기"}</Btn>
    </div>
  );
}

/* 5 남은 시간 카운트다운. 1초씩 빼지 않고 끝나는 시각에서 지금을 뺀다. */
function Countdown() {
  const [sec, setSec] = useState(2 * 3600 + 59 * 60 + 11);
  const end = useRef(0);
  useEffect(() => {
    if (!end.current) end.current = Date.now() + sec * 1000;
    const id = setInterval(() => setSec(Math.max(0, Math.ceil((end.current - Date.now()) / 1000))), 200);
    return () => clearInterval(id);
    // 처음 한 번만 끝나는 시각을 정한다
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const jump = (n: number) => { end.current = Date.now() + n * 1000; setSec(n); };
  const parts = [Math.floor(sec / 3600), Math.floor(sec / 60) % 60, sec % 60].map((x) => String(x).padStart(2, "0"));
  const soon = sec <= 10;
  return (
    <div className={cx(s.root, s.col, s.mid)}>
      <b className={s.title}>{sec === 0 ? "특가를 마감했습니다" : soon ? "곧 마감합니다" : "오늘 특가 마감까지"}</b>
      <div className={cx(s.clock, soon && s.soon)} role="timer" aria-label={`${Number(parts[0])}시간 ${Number(parts[1])}분 남음`}>
        {parts.map((v, i) => <div key={i} aria-hidden="true"><div><b key={v}>{v}</b></div><span>{["시간", "분", "초"][i]}</span></div>)}
      </div>
      <Btn soft onClick={() => jump(soon ? 2 * 3600 + 59 * 60 + 11 : 10)}>{soon ? "처음 시간으로" : "10초 남기기"}</Btn>
    </div>
  );
}

/* 6 막대로 차는 예산 */
const PLAN: [string, number, number][] = [["식비", 82, 6], ["교통", 46, 12], ["쇼핑", 94, 8]];
function Budget() {
  const [on, setOn] = useState(false);
  const [v, setV] = useState(PLAN.map(([, x]) => x));
  const timer = useTimer();
  useEffect(() => { timer.start(() => setOn(true), 60); }, [timer.start]);
  return (
    <div className={cx(s.root, s.col, s.plan)}>
      {PLAN.map(([n, , step], i) => {
        const x = v[i];
        const over = x > 100;
        return (
          <button key={n} type="button" className={cx(s.budget, over && s.over)} onClick={() => setV(v.map((y, k) => (k === i ? (y > 100 ? PLAN[i][1] : y + step) : y)))} aria-label={`${n} ${over ? `예산을 ${x - 100}% 넘겼습니다. 처음으로 되돌리기` : `예산의 ${x}%. 더 쓰기`}`}>
            <span><b>{n}</b><em>{over ? `${x - 100}% 넘었습니다` : `${x}%`}</em></span>
            <i key={over ? "o" : "n"}><i style={vars({ "--p": on ? Math.min(1, x / 100) : 0, "--i": i })} /></i>
          </button>
        );
      })}
    </div>
  );
}

/* 7 그래프 따라가는 금액 */
const DAYS = [8200, 15400, 11800, 24600, 19300, 32100, 27400];
const at = (u: number) => { const i = Math.min(5, Math.floor(u)); const f = u - i; const k = f * f * (3 - 2 * f); return DAYS[i] + (DAYS[i + 1] - DAYS[i]) * k; };
const gx = (u: number) => 12 + (u / 6) * 328;
const gy = (v: number) => 116 - (v / 34000) * 100;
const LINE = Array.from({ length: 121 }, (_, i) => `${i ? "L" : "M"}${gx(i / 20).toFixed(1)} ${gy(at(i / 20)).toFixed(1)}`).join("");
function Graph() {
  const [u, setU] = useState(3);
  const [drag, setDrag] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const move = (x: number) => { const r = box.current?.getBoundingClientRect(); if (r) setU(clamp((((x - r.left) / r.width) * 352 - 12) / 328, 0, 1) * 6); };
  const v = Math.round(at(u) / 100) * 100;
  const day = WEEK[Math.round(u)];
  return (
    <div className={cx(s.root, s.col)}>
      <p className={s.label}>{day}요일에 쓴 돈</p>
      <div className={s.huge} aria-hidden="true"><span>{won(v)}<small>원</small></span></div>
      <div
        ref={box}
        className={cx(s.graph, drag && s.dragging)}
        onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); setDrag(true); move(e.clientX); }}
        onPointerMove={(e) => { if (drag) move(e.clientX); }}
        onPointerUp={() => { setDrag(false); setU((x) => Math.round(x)); }}
        onPointerCancel={() => { setDrag(false); setU((x) => Math.round(x)); }}
      >
        <input type="range" min={0} max={6} step={1} value={Math.round(u)} aria-label="요일" aria-valuetext={`${day}요일 ${won(v)}원`} onChange={(e) => setU(Number(e.target.value))} />
        <svg viewBox="0 0 352 128" preserveAspectRatio="none" aria-hidden="true">
          <path d={`${LINE}V128H12z`} className={s.fill} /><path d={LINE} className={s.line} vectorEffect="non-scaling-stroke" />
        </svg>
        <i className={s.stem} style={{ left: `${(gx(u) / 352) * 100}%`, top: `${(gy(at(u)) / 128) * 100}%` }} />
      </div>
    </div>
  );
}

/* 8 목표까지 도는 원 */
function Goal() {
  const { p, go } = useProgress(0.5);
  const [goal, setGoal] = useState(50);
  const add = () => { const n = goal >= 100 ? 25 : goal + 25; setGoal(n); go(n / 100, 950, undefined, glide); };
  const done = p >= 1 && goal === 100;
  return (
    <div className={cx(s.root, s.col, s.mid)}>
      <div className={cx(s.goal, done && s.reach)}>
        <svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="50" /><circle cx="60" cy="60" r="50" pathLength={1} style={{ strokeDashoffset: 1 - p }} /></svg>
        <div aria-hidden="true"><span>{done ? "이번 달 목표" : "모으는 중"}</span><b>{done ? "달성" : `${Math.round(p * 100)}%`}</b></div>
        <span className="sr-only" role="status">{goal === 100 ? "이번 달 목표를 달성했습니다" : `목표의 ${goal}%를 모았습니다`}</span>
      </div>
      <Btn onClick={add}>{goal >= 100 ? "처음부터 다시" : "저축하기"}</Btn>
    </div>
  );
}

/* 9 늘어나는 응원 수. 1만부터는 줄여 쓴다. */
const short = (n: number) => (n < 10000 ? won(n) : `${(Math.floor(n / 1000) / 10).toFixed(1).replace(/\.0$/, "")}만`);
function Cheers() {
  const [n, setN] = useState(9996);
  const [ups, setUps] = useState<number[]>([]);
  const id = useRef(0);
  const add = () => { id.current += 1; const k = id.current; setN((x) => x + 1); setUps((v) => [...v.slice(-5), k]); };
  return (
    <div className={cx(s.root, s.col, s.mid)}>
      <p className={s.label}>한 달 무지출 도전, 응원해 주세요</p>
      <div className={s.cheer}>
        <button type="button" aria-label="좋아요" onClick={add}><span key={n} className={ups.length ? s.beat : undefined}><PlayIcon n="heart" size={38} /></span></button>
        {ups.map((k) => <i key={k} style={vars({ "--x": `${((k * 37) % 30) - 15}px` })} aria-hidden="true" onAnimationEnd={() => setUps((v) => v.filter((x) => x !== k))}>+1</i>)}
      </div>
      <div className={cx(s.huge, s.likes)}><Roll text={short(n)} /></div>
      <p className={s.sub} role="status">{n < 10000 ? `1만까지 ${10000 - n}번 남았습니다` : `정확히 ${won(n)}번입니다`}</p>
    </div>
  );
}

/* 10 순위가 바뀌는 목록 */
const RANK: [string, number, number][] = [["식비", 182000, 124000], ["쇼핑", 96000, 158000], ["교통", 64000, 71000], ["카페", 38000, 83000]];
function Rank() {
  const [w, setW] = useState(0);
  const pos = (k: number) => RANK.map((r, i) => ({ i, v: r[k + 1] as number })).sort((a, b) => b.v - a.v).map((x) => x.i);
  const now = pos(w);
  const was = pos(0);
  return (
    <div className={cx(s.root, s.col)}>
      <div className={s.seg} role="group" aria-label="기간">{["지난주", "이번 주"].map((x, i) => <button key={x} type="button" aria-pressed={w === i} onClick={() => setW(i)}>{x}</button>)}</div>
      <ol className={s.rank}>
        {/* 읽는 순서도 순위와 같게 하려고 aria-posinset 대신 순위를 글로 넣는다 */}
        {RANK.map((r, i) => {
          const at = now.indexOf(i);
          const d = was.indexOf(i) - at;
          return (
            <li key={r[0]} style={vars({ "--at": at })}>
              <span className={s.no}><span className="sr-only">{at + 1}위</span><span aria-hidden="true">{at + 1}</span></span><b>{r[0]}</b>
              {w === 1 && d !== 0 && <em className={d > 0 ? s.rise : undefined}>{d > 0 ? "▲" : "▼"} {Math.abs(d)}<span className="sr-only">{d > 0 ? "계단 올랐습니다" : "계단 내렸습니다"}</span></em>}
              <Roll text={won(r[w + 1] as number)} />
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/* 11 튀어 오르는 알림 숫자 */
function Badge() {
  const [n, setN] = useState(8);
  const text = n > 99 ? "99+" : String(n);
  return (
    <div className={cx(s.root, s.col, s.mid)}>
      <div className={s.bell}>
        <PlayIcon n="bell" size={64} stroke={1.8} />
        {n > 0 ? <span key={n > 0 ? "on" : "off"} className={s.badge}><b key={n}>{text}</b></span> : null}
      </div>
      <p className={s.label} role="status">{n ? `읽지 않은 알림 ${n}개` : "모두 읽었습니다"}</p>
      <div className={s.pair}>
        <Btn onClick={() => setN(n + 1)}>1개 받기</Btn>
        <Btn soft onClick={() => setN(n + 45)}>45개 받기</Btn>
        <Btn soft off={!n} onClick={() => setN(0)}>모두 읽기</Btn>
      </div>
    </div>
  );
}

/* 12 끌어서 정하는 금액. 10px 에 1,000원씩 바뀐다. */
const TOP = 300;
function Scrub() {
  const [v, setV] = useState(50);
  const [live, setLive] = useState(false);
  const from = useRef({ x: 0, v: 0 });
  const put = (x: number) => setV(clamp(x, 0, TOP));
  const end = () => { setLive(false); setV((x) => Math.round(x)); };
  const n = Math.round(v);
  const key = (e: KeyboardEvent) => {
    const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 10, PageDown: -10 }[e.key];
    if (d === undefined && e.key !== "Home" && e.key !== "End") return;
    e.preventDefault();
    put(e.key === "Home" ? 0 : e.key === "End" ? TOP : n + (d ?? 0));
  };
  return (
    <div className={cx(s.root, s.col)}>
      <p className={s.label}>하루에 쓸 돈</p>
      <div className={s.huge} aria-hidden="true"><span>{won(n * 1000)}<small>원</small></span></div>
      <div
        className={cx(s.dial, live && s.live)}
        role="slider"
        tabIndex={0}
        aria-label="하루에 쓸 돈"
        aria-valuemin={0}
        aria-valuemax={TOP * 1000}
        aria-valuenow={n * 1000}
        aria-valuetext={`${won(n * 1000)}원`}
        style={vars({ "--v": v })}
        onKeyDown={key}
        onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); from.current = { x: e.clientX, v }; setLive(true); }}
        onPointerMove={(e) => { if (live) put(from.current.v - (e.clientX - from.current.x) / 10); }}
        onPointerUp={end}
        onPointerCancel={end}
      ><i /></div>
      <div className={s.pair}>
        <Btn soft off={n === 0} label="1,000원 빼기" onClick={() => put(n - 1)}><PlayIcon n="minus" /></Btn>
        <Btn soft off={n === TOP} label="1,000원 더하기" onClick={() => put(n + 1)}><PlayIcon n="plus" /></Btn>
      </div>
    </div>
  );
}

export const NUMBER_DEMOS: Record<string, (p: DemoProps) => ReactNode> = {
  total: Total,
  "date-flip": DateFlip,
  balance: Balance,
  saving: Saving,
  countdown: Countdown,
  budget: Budget,
  graph: Graph,
  goal: Goal,
  cheers: Cheers,
  rank: Rank,
  badge: Badge,
  scrub: Scrub,
};
