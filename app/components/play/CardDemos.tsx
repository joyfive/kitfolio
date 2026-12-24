"use client";

/* 한끗UI 002 카드 12종. 움직임 라이브러리 없이 CSS · React · Pointer Events 로만 만든다.
   시간과 크기는 영상과 같은 값이고, 프롬프트(app/lib/play/web/card.ts)에 적은 숫자와 맞춘다. */
import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { cx, useTimer, vars, type DemoProps } from "./demo";
import { Land, PlayIcon, type Place } from "./icons";
import s from "./CardDemos.module.css";

type Trip = { k: Place; name: string; days: string };
const TRIPS: Trip[] = [
  { k: "jeju", name: "제주", days: "2박 3일" },
  { k: "busan", name: "부산", days: "1박 2일" },
  { k: "kyoto", name: "교토", days: "3박 4일" },
  { k: "lisbon", name: "리스본", days: "6박 7일" },
];
const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
const isCalm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function Photo({ t, big, bare }: { t: Trip; big?: boolean; bare?: boolean }) {
  return (
    <span className={cx(s.photo, big && s.big)}>
      <Land k={t.k} />
      {!bare && <span className={s.cap}><b>{t.name}</b> <span>{t.days}</span></span>}
    </span>
  );
}

/* 1 하나씩 등장 */
function Appear({ value }: DemoProps) {
  const [run, setRun] = useState(0);
  return (
    <div className={cx(s.root, s.col)}>
      <ul className={s.grid} key={`${run}-${value}`}>
        {TRIPS.map((t, i) => (
          <li key={t.k} className={cx(s.tile, s.appear)} style={vars({ "--delay": `${Math.round(i * value * 1000)}ms` })}><Photo t={t} /></li>
        ))}
      </ul>
      <button type="button" className={s.small} onClick={() => setRun(run + 1)}><PlayIcon n="replay" size={18} />다시 보기</button>
    </div>
  );
}

/* 2 손끝에서 떠오르기 */
function Lift() {
  return (
    <div className={cx(s.root, s.two)}>
      {TRIPS.slice(0, 2).map((t) => (
        <button key={t.k} type="button" className={cx(s.tile, s.lift)}><Photo t={t} /></button>
      ))}
    </div>
  );
}

/* 3 기울어지는 카드 */
function Tilt() {
  const ref = useRef<HTMLButtonElement>(null);
  // x, y 는 카드 안 위치(0~1). 가운데가 0.5 다.
  const set = (x: number, y: number, live: boolean) => {
    const el = ref.current;
    if (!el) return;
    el.classList.toggle(s.live, live);
    el.style.setProperty("--ry", `${((x - 0.5) * 44).toFixed(2)}deg`);
    el.style.setProperty("--rx", `${((0.5 - y) * 24).toFixed(2)}deg`);
    el.style.setProperty("--sh", `${(x * 110 - 5).toFixed(1)}%`);
    el.style.setProperty("--dx", `${((0.5 - x) * 40).toFixed(1)}px`);
  };
  const at = useRef({ x: 0.5, y: 0.5 });
  const move = (e: PointerEvent<HTMLElement>) => {
    // 기울어진 카드가 아니라 움직이지 않는 바깥 상자를 기준으로 잰다
    const r = e.currentTarget.getBoundingClientRect();
    set(clamp((e.clientX - r.left) / r.width, 0, 1), clamp((e.clientY - r.top) / r.height, 0, 1), true);
  };
  const rest = () => {
    at.current = { x: 0.5, y: 0.5 };
    set(0.5, 0.5, false);
  };
  const key = (e: KeyboardEvent) => {
    const d = { ArrowLeft: [-0.25, 0], ArrowRight: [0.25, 0], ArrowUp: [0, -0.25], ArrowDown: [0, 0.25] }[e.key];
    if (!d) return;
    e.preventDefault();
    at.current = { x: clamp(at.current.x + d[0], 0, 1), y: clamp(at.current.y + d[1], 0, 1) };
    set(at.current.x, at.current.y, false);
  };
  return (
    <div className={cx(s.root, s.middle)}>
      <div className={s.tiltBox} onPointerDown={move} onPointerMove={move} onPointerUp={(e) => { if (e.pointerType !== "mouse") rest(); }} onPointerLeave={rest} onPointerCancel={rest}>
        <button ref={ref} type="button" className={cx(s.tile, s.tilt)} onKeyDown={key} onBlur={rest}>
          <Photo t={TRIPS[0]} big />
          <span className={s.shine} />
        </button>
      </div>
    </div>
  );
}

/* 4 상세 화면으로 펼쳐지기 */
const PLANS = [["첫째 날", "성산 일출봉"], ["둘째 날", "비자림 숲길"]];
function Expand() {
  const tiles = useRef<(HTMLButtonElement | null)[]>([]);
  const close = useRef<HTMLButtonElement>(null);
  const [on, setOn] = useState<{ i: number; from: Record<string, string> } | null>(null);
  const [full, setFull] = useState(false);
  const timer = useTimer();
  const open = (i: number) => {
    const el = tiles.current[i];
    if (!el || on) return;
    setOn({ i, from: { "--x": `${el.offsetLeft}px`, "--y": `${el.offsetTop}px`, "--w": `${el.offsetWidth}px`, "--h": `${el.offsetHeight}px` } });
  };
  useEffect(() => {
    if (!on) return;
    // 카드가 있던 자리에서 한 번 그린 뒤에 넓힌다
    close.current?.getBoundingClientRect();
    setFull(true);
    close.current?.focus({ preventScroll: true });
  }, [on]);
  const shut = () => {
    if (!on || !full) return;
    setFull(false);
    tiles.current[on.i]?.focus({ preventScroll: true });
    timer.start(() => setOn(null), isCalm() ? 0 : 450);
  };
  return (
    <div className={cx(s.root, s.bleed, full && s.opened)} onKeyDown={(e) => { if (e.key === "Escape") shut(); }}>
      <div className={s.grid}>
        {TRIPS.map((t, i) => (
          <button key={t.k} ref={(el) => { tiles.current[i] = el; }} type="button" className={cx(s.tile, s.pick, on?.i === i && s.gone)} onClick={() => open(i)} tabIndex={full ? -1 : 0} aria-hidden={full} aria-label={`${t.name} ${t.days} 자세히 보기`}><Photo t={t} /></button>
        ))}
      </div>
      {on && (
        <div className={s.sheet} style={vars(on.from)} role="group" aria-label={`${TRIPS[on.i].name} 상세`}>
          <div className={s.hero}>
            <Photo t={TRIPS[on.i]} big />
            <button ref={close} type="button" className={s.round} onClick={shut} aria-label="닫기"><PlayIcon n="close" size={20} /></button>
          </div>
          <ul className={s.plans}>
            {PLANS.map(([a, b], i) => (
              <li key={a} style={vars({ "--i": i })}><b>{a}</b>{TRIPS[on.i].k === "jeju" ? b : ["도착해서 산책", "전망대와 시장"][i]}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

/* 5 뒤집어 일정 보기 */
function Flip() {
  const [back, setBack] = useState(false);
  return (
    <div className={cx(s.root, s.middle, s.deep)}>
      <button type="button" className={cx(s.flip, back && s.flipped)} onClick={() => setBack(!back)}>
        <span className={s.face} aria-hidden={back}><Photo t={TRIPS[2]} big /></span>
        <span className={cx(s.face, s.backFace)} aria-hidden={!back}>
          <b>교토 일정</b>
          {["기온 거리", "아라시야마", "후시미", "니시키 시장"].map((x, i) => <span key={x}><i>{i + 1}일</i> {x}</span>)}
        </span>
      </button>
    </div>
  );
}

/* 6 밀어서 찜하기 */
const SAVE_AT = 94;
function SwipeRow({ t }: { t: Trip }) {
  const [saved, setSaved] = useState(false);
  const [dx, setDx] = useState(0);
  const [live, setLive] = useState(false);
  const start = useRef<number | null>(null);
  const now = useRef(0);
  const ready = dx >= SAVE_AT;
  const end = (ok: boolean) => {
    if (start.current === null) return;
    start.current = null;
    if (ok && now.current >= SAVE_AT) setSaved((v) => !v);
    now.current = 0;
    setLive(false);
    setDx(0);
  };
  return (
    <div className={cx(s.swipe, ready && s.ready)}>
      <span className={s.under} aria-hidden="true"><PlayIcon n="heart" size={36} /></span>
      <div
        className={cx(s.tile, s.over, live && s.live)}
        style={vars({ "--x": `${dx}px` })}
        onPointerDown={(e) => {
          if ((e.target as HTMLElement).closest("button")) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          start.current = e.clientX;
          setLive(true);
        }}
        onPointerMove={(e) => {
          if (start.current === null) return;
          const d = Math.max(0, e.clientX - start.current);
          // 확정 지점을 지나면 뻑뻑해진다
          now.current = d < SAVE_AT ? d : SAVE_AT + (d - SAVE_AT) * 0.2;
          setDx(now.current);
        }}
        onPointerUp={() => end(true)}
        onPointerCancel={() => end(false)}
      >
        <Photo t={t} />
        <button type="button" className={cx(s.round, s.save, saved && s.saved)} aria-pressed={saved} aria-label={`${t.name} 찜하기`} onClick={() => setSaved(!saved)}>
          <span key={String(saved)} className={saved ? s.pop : undefined}><PlayIcon n="heart" size={22} /></span>
        </button>
      </div>
    </div>
  );
}
function SwipeSave() {
  return <div className={cx(s.root, s.rows)}><SwipeRow t={TRIPS[1]} /><SwipeRow t={TRIPS[3]} /></div>;
}

/* 7 쌓인 카드 넘기기 */
function Stack() {
  const [first, setFirst] = useState(0);
  const [fly, setFly] = useState<{ i: number; dir: number } | null>(null);
  const [dx, setDx] = useState<number | null>(null);
  const start = useRef(0);
  const timer = useTimer();
  const n = TRIPS.length;
  const next = (dir = 1) => {
    if (fly) return;
    setDx(null);
    setFly({ i: first, dir });
    setFirst((first + 1) % n);
    timer.start(() => setFly(null), isCalm() ? 0 : 420);
  };
  const up = (ok: boolean) => {
    if (dx === null) return;
    if (ok && Math.abs(dx) > 70) next(Math.sign(dx));
    else setDx(null);
  };
  return (
    <div className={cx(s.root, s.bleed, s.col)}>
      <div className={s.pile}>
        {TRIPS.map((t, i) => {
          const flying = fly?.i === i;
          const depth = (i - first + n) % n;
          const held = depth === 0 && dx !== null && !flying;
          const move = flying ? `translateX(${fly.dir * 340}px) rotate(${fly.dir * 22}deg)` : held ? `translateX(${dx}px) rotate(${dx * 0.065}deg)` : `translateY(${depth * 14}px) scale(${1 - depth * 0.07})`;
          return (
            <div
              key={t.k}
              className={cx(s.tile, s.sheetCard, held && s.live, flying && s.flying, depth === n - 1 && !flying && s.last)}
              style={{ ...vars({ "--m": move }), zIndex: flying ? n + 1 : n - depth }}
              aria-hidden={depth !== 0}
              onPointerDown={(e) => { if (depth || fly) return; e.currentTarget.setPointerCapture(e.pointerId); start.current = e.clientX; setDx(0); }}
              onPointerMove={(e) => { if (held) setDx(e.clientX - start.current); }}
              onPointerUp={() => up(true)}
              onPointerCancel={() => up(false)}
            >
              <Photo t={t} big />
            </div>
          );
        })}
      </div>
      <button type="button" className={s.small} onClick={() => next()}>다음 카드<PlayIcon n="right" size={18} /></button>
      <span className="sr-only" aria-live="polite">{TRIPS[first].name} {TRIPS[first].days}</span>
    </div>
  );
}

/* 8 끌어서 순서 바꾸기 */
const STOPS = ["성산 일출봉", "우도 배 타기", "흑돼지 저녁"];
function Reorder() {
  const [order, setOrder] = useState([0, 1, 2]);
  const [drag, setDrag] = useState<{ id: number; y: number } | null>(null);
  const [picked, setPicked] = useState<number | null>(null);
  const [say, setSay] = useState("");
  const g = useRef({ y: 0, from: 0, pitch: 1, moved: false });
  const swallow = useRef(false);
  const place = (id: number, to: number) => {
    const at = clamp(to, 0, order.length - 1);
    if (order.indexOf(id) === at) return;
    const rest = order.filter((x) => x !== id);
    rest.splice(at, 0, id);
    setOrder(rest);
    setSay(`${STOPS[id]}, ${at + 1}번째로 옮겼습니다`);
  };
  const down = (e: PointerEvent<HTMLButtonElement>, id: number) => {
    const row = e.currentTarget.parentElement;
    if (!row) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    g.current = { y: e.clientY, from: order.indexOf(id), pitch: row.offsetHeight + 8, moved: false };
    setDrag({ id, y: g.current.from * g.current.pitch });
  };
  const move = (e: PointerEvent, id: number) => {
    if (drag?.id !== id) return;
    const { y, from, pitch } = g.current;
    const dy = e.clientY - y;
    if (Math.abs(dy) > 4) { g.current.moved = true; setPicked(null); }
    const top = clamp(from * pitch + dy, -12, 2 * pitch + 12);
    setDrag({ id, y: top });
    place(id, Math.round(top / pitch));
  };
  const up = () => {
    if (!drag) return;
    setDrag(null);
    if (g.current.moved) {
      swallow.current = true;
      setTimeout(() => { swallow.current = false; }, 0);
    }
  };
  // 끌지 않고도 옮길 수 있는 길: 손잡이를 누르고 옮길 자리의 손잡이를 누르거나, 위아래 화살표를 쓴다
  const click = (id: number) => {
    if (swallow.current) return;
    if (picked === null) { setPicked(id); setSay(`${STOPS[id]}을 골랐습니다. 옮길 자리의 손잡이를 누르세요`); return; }
    if (picked !== id) place(picked, order.indexOf(id));
    setPicked(null);
  };
  const key = (e: KeyboardEvent, id: number) => {
    if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
    e.preventDefault();
    place(id, order.indexOf(id) + (e.key === "ArrowUp" ? -1 : 1));
  };
  return (
    <div className={cx(s.root, s.list)}>
      {STOPS.map((name, id) => {
        const at = order.indexOf(id);
        const held = drag?.id === id;
        return (
          <div key={name} className={cx(s.row, held && s.held, picked === id && s.picked)} style={vars({ "--y": held ? `${drag.y}px` : `calc(${at} * (100% + 8px))` })}>
            <i className="num">{at + 1}</i>
            <b>{name}</b>
            <button type="button" className={s.grip} aria-label={`${name}, ${at + 1}번째. 순서 바꾸기`} aria-pressed={picked === id} onPointerDown={(e) => down(e, id)} onPointerMove={(e) => move(e, id)} onPointerUp={up} onPointerCancel={up} onClick={() => click(id)} onKeyDown={(e) => key(e, id)}><PlayIcon n="grip" /></button>
          </div>
        );
      })}
      <span className="sr-only" aria-live="polite">{say}</span>
    </div>
  );
}

/* 9 보관함으로 날아가기 */
function FlyToBag() {
  const card = useRef<HTMLDivElement>(null);
  const bag = useRef<HTMLSpanElement>(null);
  const [count, setCount] = useState(0);
  const [flights, setFlights] = useState<{ id: number; x: number; y: number }[]>([]);
  const id = useRef(0);
  const land = (f: number) => {
    setFlights((v) => v.filter((x) => x.id !== f));
    setCount((c) => Math.min(99, c + 1));
  };
  const add = () => {
    const a = card.current?.getBoundingClientRect();
    const b = bag.current?.getBoundingClientRect();
    if (!a || !b || isCalm()) return setCount((c) => Math.min(99, c + 1));
    id.current += 1;
    setFlights((v) => [...v, { id: id.current, x: b.left + b.width / 2 - a.left - a.width / 2, y: b.top + b.height / 2 - a.top - a.height / 2 }]);
  };
  return (
    <div className={cx(s.root, s.col)}>
      <div className={s.top}>
        <b>제주 여행</b>
        <span ref={bag} className={s.bag}>
          <span key={count} className={count ? s.bump : undefined}><PlayIcon n="bag" size={26} /></span>
          {count > 0 && <em className="num">{count}</em>}
        </span>
      </div>
      <div ref={card} className={s.from}>
        <span className={s.tile}><Photo t={TRIPS[0]} /></span>
        {flights.map((f) => (
          <span key={f.id} className={s.flyX} style={vars({ "--x": `${f.x}px`, "--y": `${f.y}px` })} aria-hidden="true" onAnimationEnd={(e) => { if (e.target === e.currentTarget) land(f.id); }}>
            <span className={s.flyY}><span className={cx(s.tile, s.flyCard)}><Photo t={TRIPS[0]} bare /></span></span>
          </span>
        ))}
      </div>
      <button type="button" className={cx(s.small, s.main)} onClick={add}>보관함에 담기</button>
      <span className="sr-only" aria-live="polite">{count ? `보관함에 ${count}개` : ""}</span>
    </div>
  );
}

/* 10 마감되면 흐려지기 */
function SoldOut() {
  const [left, setLeft] = useState(2);
  const [asked, setAsked] = useState(false);
  const timer = useTimer();
  const press = () => {
    if (left) return setLeft(left - 1);
    if (asked) return;
    setAsked(true);
    timer.start(() => { setAsked(false); setLeft(2); }, 1800);
  };
  return (
    <div className={cx(s.root, s.col)}>
      <div className={cx(s.from, !left && s.closed)}>
        <span className={s.tile}><Photo t={TRIPS[3]} /></span>
        <span className={s.badge} aria-live="polite">{left ? `남은 자리 ${left}` : "마감"}</span>
      </div>
      <button type="button" className={cx(s.small, left > 0 && s.main)} onClick={press} aria-disabled={asked}>
        {asked ? <><PlayIcon n="check" size={18} />알림을 신청했습니다</> : left ? "예약하기" : "빈자리 알림 받기"}
      </button>
    </div>
  );
}

/* 11 접히고 펴지는 묶음 */
function Group() {
  const [open, setOpen] = useState(false);
  return (
    <div className={cx(s.root, s.col)}>
      <div className={s.top}>
        <b>다가오는 여행</b>
        <button type="button" className={s.link} aria-expanded={open} onClick={() => setOpen(!open)}>{open ? "접기" : "3개 모두 보기"}</button>
      </div>
      <div className={cx(s.list, s.group, open && s.unfolded)}>
        {TRIPS.slice(0, 3).map((t, i) => (
          <div key={t.k} className={s.row} style={{ ...vars({ "--i": i }), zIndex: 3 - i }} aria-hidden={!open && i > 0} onClick={open ? undefined : () => setOpen(true)}>
            <span className={cx(s.tile, s.mini)}><Photo t={t} bare /></span>
            <b>{t.name}</b>
            <span className={s.sub}>{t.days}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* 12 사진이 살짝 늦게 따라오기 */
function Parallax() {
  const box = useRef<HTMLUListElement>(null);
  const raf = useRef(0);
  const paint = useCallback(() => {
    raf.current = 0;
    const el = box.current;
    if (!el) return;
    const mid = el.scrollLeft + el.clientWidth / 2;
    for (const c of el.children as HTMLCollectionOf<HTMLElement>) {
      const off = clamp((c.offsetLeft - el.offsetLeft + c.offsetWidth / 2 - mid) / c.offsetWidth, -1, 1);
      c.style.setProperty("--p", `${(-off * 15).toFixed(2)}%`);
    }
  }, []);
  useEffect(() => {
    paint();
    return () => cancelAnimationFrame(raf.current);
  }, [paint]);
  const go = (d: number) => {
    const el = box.current;
    const c = el?.children[0] as HTMLElement | undefined;
    if (el && c) el.scrollBy({ left: d * (c.offsetWidth + 12), behavior: isCalm() ? "auto" : "smooth" });
  };
  return (
    <div className={cx(s.root, s.bleed, s.col)}>
      <ul ref={box} className={s.rail} tabIndex={0} aria-label="여행지" onScroll={() => { if (!raf.current) raf.current = requestAnimationFrame(paint); }}>
        {TRIPS.map((t) => <li key={t.k} className={cx(s.tile, s.slide)}><Photo t={t} big /></li>)}
      </ul>
      <div className={s.pair}>
        <button type="button" className={s.small} onClick={() => go(-1)}><PlayIcon n="left" size={18} />이전</button>
        <button type="button" className={s.small} onClick={() => go(1)}>다음<PlayIcon n="right" size={18} /></button>
      </div>
    </div>
  );
}

export const CARD_DEMOS: Record<string, (p: DemoProps) => ReactNode> = {
  appear: Appear,
  lift: Lift,
  tilt: Tilt,
  expand: Expand,
  flip: Flip,
  "swipe-save": SwipeSave,
  stack: Stack,
  reorder: Reorder,
  "fly-to-bag": FlyToBag,
  "sold-out": SoldOut,
  group: Group,
  parallax: Parallax,
};
