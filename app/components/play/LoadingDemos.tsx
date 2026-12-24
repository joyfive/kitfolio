"use client";

/* 한끗UI 004 로딩 12종. 움직임 라이브러리 없이 CSS · React · Pointer Events 로만 만든다.
   시간과 크기는 영상과 같은 값이고, 프롬프트(app/lib/play/web/loading.ts)에 적은 숫자와 맞춘다. */
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { cx, glide, useProgress, useTimer, vars, type DemoProps } from "./demo";
import { Land, PlayIcon, type Place } from "./icons";
import s from "./LoadingDemos.module.css";

const Plane = ({ size = 24 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M22 12c0-.9-.8-1.500-1.800-1.500H15L9.500 3H7.300l2.600 7.500H5L3.200 8H1.600l1.200 4-1.200 4h1.600L5 13.500h4.900L7.300 21h2.200l5.500-7.500h5.200c1 0 1.800-.6 1.800-1.500z" /></svg>
);
const Spin = ({ size = 24 }: { size?: number }) => <i className={s.spin} style={{ width: size, height: size }} aria-hidden="true" />;

type Air = { time: string; price: string };
const FLIGHTS: Air[] = [{ time: "10:20", price: "58,000원" }, { time: "12:05", price: "64,000원" }, { time: "15:40", price: "71,000원" }];
const Flight = ({ f, children, className }: { f: Air; children?: ReactNode; className?: string }) => (
  <div className={cx(s.flight, className)}><span className={s.badge}><Plane /></span><b>{f.time} 출발</b><span className="num">{f.price}</span>{children}</div>
);

/** 남은 양을 보여 주는 막대. 숫자는 5초 단위로만 바꿔 읽을 틈을 준다. */
function Meter({ p, label }: { p: number; label: string }) {
  const n = Math.round(p * 100);
  return (
    <div className={s.meter} role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={n} style={vars({ "--p": p })}>
      <span>{n}%</span><i /><span className={s.over} aria-hidden="true">{n}%</span>
    </div>
  );
}
const left = (sec: number) => (sec <= 3 ? "거의 다 됐습니다" : `약 ${Math.ceil(sec / 5) * 5}초 남았습니다`);

/* 1 자리를 잡아 두는 뼈대. value: 0 1초 미만, 1 1~10초, 2 10초 이상 */
const WAIT = [300, 2600, 12000];
function Skeleton({ value }: DemoProps) {
  const [busy, setBusy] = useState(true);
  const [turn, setTurn] = useState(0);
  const { p, go, set } = useProgress();
  const run = useCallback(() => {
    setBusy(true);
    set(0);
    go(1, WAIT[value], () => { setBusy(false); setTurn((t) => t + 1); });
  }, [value, go, set]);
  useEffect(run, [run]);
  const long = busy && value === 2;
  return (
    <div className={cx(s.root, s.col)}>
      <div className={s.top}><b>서울에서 제주</b><button type="button" className={s.small} onClick={() => { if (!busy) run(); }} aria-disabled={busy}>다시 찾기</button></div>
      {long ? (
        <div className={s.long}>
          <b>항공권을 찾고 있습니다</b>
          <p>{left(12 * (1 - p))}</p>
          <Meter p={p} label="항공권 찾기" />
          <p>{p < 0.45 ? "항공사에 연결하는 중" : "요금을 비교하는 중"}</p>
        </div>
      ) : (
        <div className={s.list} aria-busy={busy}>
          {FLIGHTS.map((f, i) => (
            <div key={f.time} className={s.slot}>
              {!(busy && value === 1) && <Flight key={turn} f={f} />}
              <span className={cx(s.bone, busy && value === 1 && s.show)} style={vars({ "--i": i })} aria-hidden="true"><i /><i /><i /></span>
            </div>
          ))}
        </div>
      )}
      <span className="sr-only" aria-live="polite">{busy ? (value ? "항공권을 찾는 중입니다" : "") : "항공권 3개를 찾았습니다"}</span>
    </div>
  );
}

/* 2 단계가 차는 예약 진행 */
const STEPS = ["좌석 고르기", "탑승객 정보", "결제"];
function Steps() {
  const [n, setN] = useState(0);
  return (
    <div className={cx(s.root, s.col)}>
      <ol className={s.steps}>
        {STEPS.map((x, i) => (
          <li key={x} className={cx(i < n && s.did, i === n && s.now)} aria-current={i === n ? "step" : undefined}>
            <span className={s.dot}>{i < n ? <PlayIcon n="check" size={20} stroke={3.4} draw /> : i + 1}</span>{x}
            <span className="sr-only">{i < n ? "마침" : ""}</span>
          </li>
        ))}
      </ol>
      <button type="button" className={cx(s.main, n === 3 && s.soft)} onClick={() => setN(n === 3 ? 0 : n + 1)}>{n === 3 ? "처음부터 다시" : `${STEPS[n]} 마치기`}</button>
    </div>
  );
}

/* 3 길을 따라 나는 비행기 */
const curve = (u: number) => ({ x: (1 - u) ** 2 * 40 + 2 * u * (1 - u) * 176 + u * u * 312, y: (1 - u) ** 2 * 132 + 2 * u * (1 - u) * -52 + u * u * 132 });
function Route() {
  const { p, go, set } = useProgress(0.35);
  const a = curve(p);
  const n = curve(Math.min(1, p + 0.01));
  const m = curve(Math.max(0, p - 0.01));
  const r = (Math.atan2(n.y - m.y, n.x - m.x) * 180) / Math.PI;
  const pct = Math.round(p * 100);
  return (
    <div className={cx(s.root, s.col)}>
      <svg className={s.route} viewBox="0 0 352 160" aria-hidden="true">
        <path d="M40 132Q176 -52 312 132" className={s.dots} />
        <path d="M40 132Q176 -52 312 132" className={s.flown} pathLength={1} style={{ strokeDashoffset: 1 - lengthAt(p) }} />
        <circle cx="40" cy="132" r="9" className={s.city} />
        <circle cx="312" cy="132" r="9" className={cx(s.city, p < 1 && s.yet)} />
        <text x="40" y="158">서울</text><text x="312" y="158">제주</text>
        <text x="176" y="132" className={s.pct}>{pct}%</text>
        <g transform={`translate(${a.x} ${a.y}) rotate(${r})`}><g transform="translate(-24 -24) scale(2)" className={s.fly}><path d="M22 12c0-.9-.8-1.500-1.800-1.500H15L9.500 3H7.300l2.600 7.500H5L3.200 8H1.600l1.200 4-1.200 4h1.600L5 13.500h4.900L7.300 21h2.200l5.500-7.500h5.200c1 0 1.800-.6 1.800-1.500z" /></g></g>
      </svg>
      <div className={s.pair}>
        <input type="range" min={0} max={100} value={pct} aria-label="진행률" aria-valuetext={`${pct}%`} onChange={(e) => set(Number(e.target.value) / 100)} />
        <button type="button" className={s.small} onClick={() => { set(0); go(1, 1050, undefined, glide); }}>출발</button>
      </div>
    </div>
  );
}
/** 곡선에서 u 까지의 길이 비율. 선의 끝이 비행기와 어긋나지 않게 한다. */
const LENGTHS = (() => {
  const out = [0];
  for (let i = 1; i <= 50; i++) { const a = curve((i - 1) / 50); const b = curve(i / 50); out.push(out[i - 1] + Math.hypot(b.x - a.x, b.y - a.y)); }
  return out.map((x) => x / out[50]);
})();
function lengthAt(u: number) {
  const i = Math.min(49, Math.floor(u * 50));
  return LENGTHS[i] + (LENGTHS[i + 1] - LENGTHS[i]) * (u * 50 - i);
}

/* 4 버튼 안에서 도는 원 */
function InButton() {
  const [st, setSt] = useState<"idle" | "busy" | "done">("idle");
  const timer = useTimer();
  const run = () => {
    if (st !== "idle") return;
    setSt("busy");
    timer.start(() => { setSt("done"); timer.start(() => setSt("idle"), 1800); }, 1500);
  };
  return (
    <div className={cx(s.root, s.col, s.centerY)}>
      <Flight f={FLIGHTS[0]} />
      <button type="button" className={cx(s.main, s.book, st !== "idle" && s.wide, st === "done" && s.ok)} onClick={run} aria-disabled={st !== "idle"} aria-busy={st === "busy"}>
        <span className={s.gap}>{st === "done" ? <PlayIcon n="check" size={28} stroke={3.4} draw /> : <Spin size={26} />}</span>
        {{ idle: "예약하기", busy: "예약하는 중", done: "예약했습니다" }[st]}
      </button>
      <span className="sr-only" aria-live="polite">{st === "busy" ? "예약하는 중입니다" : st === "done" ? "예약했습니다" : ""}</span>
    </div>
  );
}

/* 5 발권되는 탑승권 */
function Ticket() {
  const [n, setN] = useState(0);
  const timer = useTimer();
  const next = (k: number) => { setN(k); if (k < 4) timer.start(() => next(k + 1), 250); };
  const run = () => { if (n === 0) next(1); else if (n === 4) { setN(0); } };
  return (
    <div className={cx(s.root, s.col)}>
      <div className={s.printer}>
        <div className={s.window}><div className={s.paper} style={vars({ "--n": n })} aria-hidden={n < 4}>
          <b>탑승권</b>
          <p><span>서울에서 제주</span><b>10:20</b></p>
          <p><span>좌석</span><b>12A</b></p>
          <p className={s.sum}><span>합계</span><b>58,000원</b></p>
        </div></div>
        <div className={s.mouth}><i className={n === 4 ? s.ready : undefined} /></div>
      </div>
      <button type="button" className={cx(s.main, n === 4 && s.soft)} onClick={run} aria-disabled={n > 0 && n < 4}>{n === 0 ? "발권하기" : n < 4 ? "발권하는 중" : "새로 발권하기"}</button>
      <span className="sr-only" aria-live="polite">{n === 4 ? "탑승권이 나왔습니다" : ""}</span>
    </div>
  );
}

/* 6 당겨서 새로고침 */
const FRESH: Air[] = [{ time: "09:15", price: "49,000원" }, { time: "08:30", price: "46,000원" }, { time: "07:50", price: "43,000원" }];
function Pull() {
  const [dy, setDy] = useState(0);
  const [st, setSt] = useState<"idle" | "drag" | "busy">("idle");
  const [n, setN] = useState(0);
  const y0 = useRef(0);
  const timer = useTimer();
  const load = () => { setSt("busy"); setDy(56); timer.start(() => { setN((x) => x + 1); setSt("idle"); setDy(0); }, 1100); };
  const end = (ok: boolean) => { if (st !== "drag") return; if (ok && dy >= 56) load(); else { setSt("idle"); setDy(0); } };
  const rows = [...(n ? [FRESH[(n - 1) % 3]] : []), ...FLIGHTS].slice(0, 3);
  return (
    <div className={cx(s.root, s.bleed)}>
      <div className={cx(s.puller, st === "busy" && s.turning)} style={vars({ "--dy": `${dy}px`, "--o": Math.min(1, dy / 34), "--r": `${dy * 4}deg` })} aria-hidden="true"><PlayIcon n="replay" size={24} stroke={2.8} /></div>
      <div
        className={cx(s.sheet, st === "drag" && s.live)}
        style={{ transform: `translateY(${dy}px)` }}
        onPointerDown={(e) => { if (st !== "idle" || (e.target as HTMLElement).closest("button")) return; e.currentTarget.setPointerCapture(e.pointerId); y0.current = e.clientY; setSt("drag"); }}
        onPointerMove={(e) => { if (st === "drag") { const d = Math.max(0, e.clientY - y0.current); setDy(75 * (1 - Math.exp(-d / 75))); } }}
        onPointerUp={() => end(true)}
        onPointerCancel={() => end(false)}
      >
        <div className={s.top}><b>서울에서 제주</b><button type="button" className={s.small} onClick={() => { if (st === "idle") load(); }} aria-disabled={st === "busy"}>새로고침</button></div>
        <div className={s.list}>{rows.map((f, i) => <Flight key={f.time} f={f} className={i === 0 && n > 0 ? s.fresh : undefined} />)}</div>
      </div>
      <span className="sr-only" aria-live="polite">{st === "busy" ? "새로 찾는 중입니다" : n ? "새 항공권이 들어왔습니다" : ""}</span>
    </div>
  );
}

/* 7 또렷해지는 사진 */
function Blur() {
  const [on, setOn] = useState(false);
  const [k, setK] = useState(0);
  const timer = useTimer();
  useEffect(() => { setOn(false); timer.start(() => setOn(true), 800); }, [k, timer.start]);
  const place: Place[] = ["jeju", "lisbon", "kyoto"];
  return (
    <div className={cx(s.root, s.col)}>
      <div className={s.photo}>
        <div key={k} className={cx(s.blur, on && s.sharp)}><Land k={place[k % 3]} /></div>
        <b>{["제주", "리스본", "교토"][k % 3]}</b>
      </div>
      <button type="button" className={cx(s.main, s.soft)} onClick={() => setK(k + 1)}>다른 사진 불러오기</button>
    </div>
  );
}

/* 8 완료 체크와 색종이. 조각마다 가로는 일정하게, 세로는 솟았다 떨어지게 한다. */
const COLORS = ["var(--color-glacier)", "var(--color-lemon)", "var(--color-navy)", "var(--color-glacier-300)"];
const BITS = Array.from({ length: 34 }, (_, i) => {
  const rnd = (k: number) => { const x = Math.sin(k * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
  const an = Math.PI * (0.08 + 0.84 * rnd(i));
  const v = 60 + 130 * rnd(i + 50);
  return { "--x": `${Math.round(Math.cos(an) * v * 1.1)}px`, "--up": `${-Math.round(20 + Math.sin(an) * v * 0.45)}px`, "--spin": `${Math.round(360 + 540 * rnd(i + 90))}deg`, "--c": COLORS[i % 4], "--w": i % 3 ? "6px" : "9px" };
});
function Confetti() {
  const [k, setK] = useState(0);
  return (
    <div className={cx(s.root, s.col, s.done)}>
      {k > 0 ? (
        <div key={k} className={s.party} role="status">
          <div className={s.seal}><PlayIcon n="check" size={46} stroke={3.4} draw /></div>
          <div aria-hidden="true">{BITS.map((b, i) => <i key={i} className={s.bit} style={vars(b)} />)}</div>
          <b>예약을 마쳤습니다</b>
          <p>서울에서 제주, 10:20 출발</p>
        </div>
      ) : <div className={s.party}><Flight f={FLIGHTS[0]} /></div>}
      <button type="button" className={cx(s.main, k > 0 && s.soft)} onClick={() => setK(k + 1)}>{k ? "한 번 더 보기" : "예약 마치기"}</button>
    </div>
  );
}

/* 9 남은 시간 막대. 연결이 느려지면 남은 시간만 다시 계산하고 막대는 뒤로 가지 않는다. */
function TimeLeft() {
  const { p, go, set } = useProgress();
  const [on, setOn] = useState(false);
  const [slow, setSlow] = useState(false);
  const full = (sl: boolean) => (sl ? 40 : 15);
  const run = (from: number, sl: boolean) => { setOn(true); set(from); go(1, full(sl) * 1000 * (1 - from), () => setOn(false)); };
  const end = p >= 1;
  return (
    <div className={cx(s.root, s.col, s.centerY)}>
      <div className={s.say}><b>{end ? "일정표를 받았습니다" : on ? left(full(slow) * (1 - p)) : "여행 일정표"}</b><p>{end ? "내려받기 폴더에 있습니다" : on ? (slow ? "연결이 느려 조금 더 걸립니다" : "일정표를 받는 중입니다") : "PDF, 24MB"}</p></div>
      <Meter p={p} label="일정표 받기" />
      <div className={s.pair}>
        {on ? (
          <>
            <button type="button" className={cx(s.main, s.soft)} aria-pressed={slow} onClick={() => { setSlow(!slow); run(p, !slow); }}>느린 연결로</button>
            <button type="button" className={cx(s.main, s.soft)} onClick={() => { set(0); setOn(false); setSlow(false); }}>취소</button>
          </>
        ) : <button type="button" className={s.main} onClick={() => run(0, slow)}>{end ? "다시 받기" : "일정표 받기"}</button>}
      </div>
      <span className="sr-only" aria-live="polite">{end ? "일정표를 받았습니다" : ""}</span>
    </div>
  );
}

/* 10 파일마다 올라가는 목록 */
const UP: [Place, string, number, number][] = [["jeju", "제주 바다", 1400, 0], ["busan", "부산 야경", 3200, 0], ["kyoto", "교토 골목", 2000, 0]];
function Uploads() {
  const { p, go, set } = useProgress();
  const total = 3200;
  const each = UP.map(([, , ms]) => Math.min(1, (p * total) / ms));
  const n = each.filter((x) => x === 1).length;
  const busy = p > 0 && p < 1;
  return (
    <div className={cx(s.root, s.col)}>
      <ul className={s.files}>
        {UP.map(([k, name], i) => (
          <li key={name} className={each[i] === 1 ? s.up : undefined}>
            <span className={s.pic}><Land k={k} /></span>
            <span className={s.name}><b>{name}</b><i style={vars({ "--p": each[i] })} /></span>
            <span className={s.state}>{each[i] === 1 ? <PlayIcon n="check" size={22} stroke={3.2} draw /> : <span className="num">{Math.round(each[i] * 100)}%</span>}</span>
          </li>
        ))}
      </ul>
      <button type="button" className={cx(s.main, p > 0 && s.soft)} aria-disabled={busy} onClick={() => { if (!busy) { set(0); go(1, total); } }}>{busy ? `3장 중 ${n}장 올렸습니다` : p ? "다시 올리기" : "사진 3장 올리기"}</button>
      <span className="sr-only" aria-live="polite">{p === 1 ? "사진 3장을 모두 올렸습니다" : ""}</span>
    </div>
  );
}

/* 11 끊기면 다시 시도. 받아 둔 곳부터 잇는다. */
function Retry() {
  const { p, go, set } = useProgress();
  const [st, setSt] = useState<"idle" | "busy" | "cut" | "done">("idle");
  const start = () => { set(0); setSt("busy"); go(0.6, 1800, () => setSt("cut")); };
  const again = () => { setSt("busy"); go(1, 1300, () => setSt("done")); };
  const [title, sub] = {
    idle: ["오프라인 지도", "제주 전체, 60MB"],
    busy: ["지도를 받는 중입니다", "다른 화면으로 가도 계속 받습니다"],
    cut: ["연결이 끊겼습니다", "60%까지 받아 두었습니다"],
    done: ["지도를 받았습니다", "인터넷 없이도 볼 수 있습니다"],
  }[st];
  return (
    <div className={cx(s.root, s.col, s.centerY)}>
      <div className={s.say} aria-live="polite"><b>{title}</b><p>{sub}</p></div>
      <div className={cx(s.keep, st === "cut" && s.cut)}><Meter p={p} label="지도 받기" /></div>
      <button type="button" className={cx(s.main, (st === "busy" || st === "done") && s.soft)} aria-disabled={st === "busy"} onClick={() => { if (st === "cut") again(); else if (st !== "busy") start(); }}>{{ idle: "지도 받기", busy: "받는 중", cut: "이어서 받기", done: "처음부터 다시" }[st]}</button>
    </div>
  );
}

/* 12 먼저 보여 주고 나중에 저장 */
function Optimistic() {
  const [on, setOn] = useState(false);
  const [st, setSt] = useState<"idle" | "busy" | "saved" | "fail">("idle");
  const [fail, setFail] = useState(false);
  const saved = useRef(false);
  const timer = useTimer();
  const flip = () => {
    const next = !on;
    setOn(next);
    setSt("busy");
    timer.start(() => {
      if (fail) { setOn(saved.current); setSt("fail"); return; }
      saved.current = next;
      setSt("saved");
    }, 1200);
  };
  return (
    <div className={cx(s.root, s.col, s.centerY)}>
      <Flight f={FLIGHTS[0]} className={st === "fail" ? s.shake : undefined}>
        <button type="button" className={cx(s.heart, on && s.liked)} aria-pressed={on} aria-label="10:20 항공권 찜하기" onClick={flip}><PlayIcon n="heart" size={26} /></button>
      </Flight>
      <p className={cx(s.saving, st === "fail" && s.bad)} role="status">{{ idle: "하트를 눌러 보세요", busy: on ? "찜했습니다. 저장하는 중" : "찜을 풀었습니다. 저장하는 중", saved: "저장했습니다", fail: "저장하지 못해 되돌렸습니다" }[st]}</p>
      <button type="button" className={cx(s.main, s.soft)} aria-pressed={fail} onClick={() => setFail(!fail)}>{fail ? "저장 실패 흉내 끄기" : "저장 실패 흉내 켜기"}</button>
    </div>
  );
}

export const LOADING_DEMOS: Record<string, (p: DemoProps) => ReactNode> = {
  skeleton: Skeleton,
  steps: Steps,
  route: Route,
  "in-button": InButton,
  ticket: Ticket,
  pull: Pull,
  blur: Blur,
  confetti: Confetti,
  "time-left": TimeLeft,
  uploads: Uploads,
  retry: Retry,
  optimistic: Optimistic,
};
