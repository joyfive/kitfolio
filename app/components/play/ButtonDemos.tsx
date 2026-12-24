"use client";

/* 한끗UI 001 버튼 12종. 움직임 라이브러리 없이 CSS · React · Pointer Events 로만 만든다.
   시간과 크기는 영상과 같은 값이고, 프롬프트(app/lib/play/web/button.ts)에 적은 숫자와 맞춘다. */
import { useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { Cup, PlayIcon } from "./icons";
import s from "./ButtonDemos.module.css";

export type DemoProps = { scale: number };
const cx = (...c: (string | false | undefined)[]) => c.filter(Boolean).join(" ");
const won = (n: number) => `${n.toLocaleString("ko-KR")}원`;
const vars = (v: Record<string, string | number>) => v as CSSProperties;

/** 언마운트와 다시 시작을 챙기는 타이머 */
function useTimer() {
  const id = useRef<ReturnType<typeof setTimeout> | null>(null);
  const clear = useCallback(() => {
    if (id.current) clearTimeout(id.current);
    id.current = null;
  }, []);
  const start = useCallback(
    (fn: () => void, ms: number) => {
      clear();
      id.current = setTimeout(fn, ms);
    },
    [clear],
  );
  useEffect(() => clear, [clear]);
  return { start, clear };
}

/** 누르는 동안 true. 아주 짧게 눌러도 반응이 보이도록 최소 시간을 둔다. */
function usePress(min = 160) {
  const [pressed, setPressed] = useState(false);
  const at = useRef(0);
  const { start, clear } = useTimer();
  const down = useCallback(() => {
    clear();
    at.current = performance.now();
    setPressed(true);
  }, [clear]);
  const up = useCallback(() => {
    start(() => setPressed(false), Math.max(0, min - (performance.now() - at.current)));
  }, [min, start]);
  const isKey = (e: KeyboardEvent) => e.key === " " || e.key === "Enter";
  return {
    pressed,
    handlers: {
      onPointerDown: down,
      onPointerUp: up,
      onPointerLeave: up,
      onPointerCancel: up,
      onBlur: up,
      onKeyDown: (e: KeyboardEvent) => {
        if (isKey(e) && !e.repeat) down();
      },
      onKeyUp: (e: KeyboardEvent) => {
        if (isKey(e)) up();
      },
    },
  };
}

function Item({ price = 4800 }: { price?: number }) {
  return (
    <div className={s.item}>
      <span className={s.thumb}><Cup /></span>
      <span className={s.itemText}>
        <b>아이스 라떼</b>
        <span className={s.sub}>{won(price)}</span>
      </span>
    </div>
  );
}

function Amount({ label }: { label: string }) {
  return (
    <div className={s.amount}>
      <span className={s.sub}>{label}</span>
      <b>14,400원</b>
    </div>
  );
}

function Press({ scale }: DemoProps) {
  const { pressed, handlers } = usePress();
  const moves = scale < 1;
  return (
    <>
      <Item />
      <button
        type="button"
        className={cx(s.btn, s.press, pressed && moves && s.pressed)}
        style={vars({ "--t": pressed && moves ? `translateY(3px) scale(${scale})` : "none" })}
        {...handlers}
      >
        담기
      </button>
    </>
  );
}

/** 바뀐 숫자가 위아래로 굴러간다 */
function RollNumber({ value }: { value: number }) {
  const prev = useRef(value);
  const [pair, setPair] = useState<{ from: number; to: number; key: number }>({ from: value, to: value, key: 0 });
  useEffect(() => {
    if (prev.current === value) return;
    const from = prev.current;
    prev.current = value;
    setPair((p) => ({ from, to: value, key: p.key + 1 }));
  }, [value]);
  const dir = pair.to > pair.from ? 1 : -1;
  return (
    <span className={s.roll} aria-hidden="true">
      <span key={pair.key} className={pair.key ? s.rollIn : undefined} style={vars({ "--d": dir })}>{pair.to}</span>
      {pair.key > 0 && <span key={`o${pair.key}`} className={s.rollOut} style={vars({ "--d": dir })}>{pair.from}</span>}
    </span>
  );
}

function Stepper() {
  const [n, setN] = useState(0);
  const open = n > 0;
  const wasOpen = useRef(false);
  const add = useRef<HTMLButtonElement>(null);
  const plus = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (open === wasOpen.current) return;
    wasOpen.current = open;
    (open ? plus : add).current?.focus({ preventScroll: true });
  }, [open]);
  return (
    <>
      <Item price={4800 * Math.max(1, n)} />
      <div className={cx(s.btn, s.stepper, open && s.open)} role="group" aria-label="아이스 라떼 수량">
        <button ref={add} type="button" className={s.stepAdd} onClick={() => setN(1)} tabIndex={open ? -1 : 0} aria-hidden={open}>담기</button>
        <button type="button" className={cx(s.stepKey, s.minus)} onClick={() => setN(n - 1)} tabIndex={open ? 0 : -1} aria-hidden={!open} aria-label="하나 빼기"><PlayIcon n="minus" /></button>
        <span className={s.stepNum}><RollNumber value={Math.max(1, n)} /></span>
        <button ref={plus} type="button" className={cx(s.stepKey, s.plus)} onClick={() => setN(Math.min(9, n + 1))} tabIndex={open ? 0 : -1} aria-hidden={!open} aria-label="하나 더하기"><PlayIcon n="plus" /></button>
      </div>
      <span className="sr-only" aria-live="polite">{open ? `${n}개` : ""}</span>
    </>
  );
}

function LoadDone() {
  const [st, setSt] = useState<"idle" | "loading" | "done">("idle");
  const timer = useTimer();
  const run = () => {
    if (st !== "idle") return;
    setSt("loading");
    timer.start(() => {
      setSt("done");
      timer.start(() => setSt("idle"), 2200);
    }, 1500);
  };
  return (
    <>
      <Amount label="아이스 라떼 외 2개" />
      <div className={s.center}>
        <button type="button" className={cx(s.btn, s.load, s[st])} onClick={run} aria-disabled={st !== "idle"} aria-label={st === "loading" ? "주문하는 중" : undefined}>
          <span className={s.loadIdle} aria-hidden={st !== "idle"}>주문하기</span>
          <span className={s.spinner} aria-hidden="true" />
          <span className={s.loadDone} aria-hidden={st !== "done"}><PlayIcon n="check" stroke={3} draw />주문했습니다</span>
        </button>
      </div>
      <span className="sr-only" aria-live="polite">{st === "loading" ? "주문하는 중입니다" : st === "done" ? "주문했습니다" : ""}</span>
    </>
  );
}

/** 조각 위치는 고정값이라 서버와 브라우저가 같다 */
const BITS = Array.from({ length: 14 }, (_, i) => {
  const a = (i / 14) * Math.PI * 2;
  const r = 42 + ((i * 37) % 11) * 2.2;
  return { x: Math.round(Math.cos(a) * r), y: Math.round(Math.sin(a) * r), z: 7 + ((i * 5) % 5) };
});

function Heart() {
  const [on, setOn] = useState(false);
  const [burst, setBurst] = useState(0);
  const toggle = () => {
    if (!on) setBurst((b) => b + 1);
    setOn(!on);
  };
  return (
    <div className={s.photo}>
      <Cup />
      <button type="button" className={cx(s.heart, on && s.liked)} onClick={toggle} aria-pressed={on} aria-label="좋아요">
        <span key={burst} className={on ? s.heartPop : undefined}><PlayIcon n="heart" size={30} stroke={2.2} /></span>
        {on && (
          <span key={`b${burst}`} aria-hidden="true">
            {BITS.map((b, i) => (
              <i key={i} className={s.bit} style={vars({ "--x": `${b.x}px`, "--y": `${b.y}px`, "--z": `${b.z}px` })} />
            ))}
          </span>
        )}
      </button>
    </div>
  );
}

function Progress() {
  const [v, setV] = useState<number | null>(null);
  const raf = useRef(0);
  const timer = useTimer();
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  const run = () => {
    if (v !== null) return;
    const t0 = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, Math.max(0, now - t0) / 1600);
      setV(p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2);
      if (p < 1) raf.current = requestAnimationFrame(tick);
      else timer.start(() => setV(null), 2000);
    };
    raf.current = requestAnimationFrame(tick);
  };
  const pct = Math.round((v ?? 0) * 100);
  const text = v === null ? "영수증 받기" : v >= 1 ? "영수증을 받았습니다" : `받는 중 ${pct}%`;
  return (
    <>
      <div className={s.receipt} aria-hidden="true">
        <i /><i /><i /><i />
        <b>14,400원</b>
      </div>
      <button type="button" className={cx(s.btn, s.fill)} onClick={run} aria-disabled={v !== null}>
        <span>{text}</span>
        <span className={s.fillTop} style={{ clipPath: `inset(0 ${100 - (v ?? 0) * 100}% 0 0)` }} aria-hidden="true">{text}</span>
      </button>
      {v !== null && <span className="sr-only" role="progressbar" aria-label="영수증 받기" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} />}
    </>
  );
}

function HoldDelete() {
  const [st, setSt] = useState<"idle" | "holding" | "done">("idle");
  const [short, setShort] = useState(false);
  const timer = useTimer();
  const down = () => {
    if (st !== "idle") return;
    setShort(false);
    setSt("holding");
    timer.start(() => {
      setSt("done");
      timer.start(() => setSt("idle"), 2000);
    }, 850);
  };
  const up = () => {
    if (st !== "holding") return;
    timer.clear();
    setSt("idle");
    setShort(true);
  };
  const isKey = (e: KeyboardEvent) => e.key === " " || e.key === "Enter";
  const face = (
    <>
      <PlayIcon n={st === "done" ? "check" : "trash"} />
      {st === "done" ? "지웠습니다" : "길게 눌러 지우기"}
    </>
  );
  return (
    <>
      <div className={s.ask}>
        <b>주문 내역을<br />모두 지울까요?</b>
        <span className={s.sub} aria-live="polite">{st === "done" ? "주문 내역을 지웠습니다." : short ? "계속 누르고 있어야 지워집니다." : "지우면 되돌릴 수 없습니다."}</span>
      </div>
      <button
        type="button"
        className={cx(s.btn, s.hold, s[st])}
        style={vars({ "--t": st === "holding" ? "scale(.98)" : "none" })}
        onPointerDown={(e) => { if (e.button === 0) down(); }}
        onPointerUp={up}
        onPointerLeave={up}
        onPointerCancel={up}
        onBlur={up}
        onContextMenu={(e) => e.preventDefault()}
        onKeyDown={(e) => { if (isKey(e)) { e.preventDefault(); if (!e.repeat) down(); } }}
        onKeyUp={(e) => { if (isKey(e)) up(); }}
      >
        <span>{face}</span>
        <span className={s.holdTop} aria-hidden="true">{face}</span>
      </button>
    </>
  );
}

const KNOB = 52;
const GAP = 6;
function SlidePay() {
  const track = useRef<HTMLDivElement>(null);
  const drag = useRef<{ start: number; max: number; moved: boolean } | null>(null);
  const [p, setP] = useState(0);
  const [st, setSt] = useState<"idle" | "drag" | "ready" | "done">("idle");
  const timer = useTimer();
  const swallow = useRef(false);

  const finish = () => {
    setP(1);
    setSt("done");
    timer.start(() => { setP(0); setSt("idle"); }, 2200);
  };
  const down = (e: PointerEvent<HTMLButtonElement>) => {
    if (st === "done" || !track.current) return;
    timer.clear();
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { start: e.clientX, max: track.current.clientWidth - KNOB - GAP * 2, moved: false };
  };
  const move = (e: PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.start;
    if (!d.moved && Math.abs(dx) < 4) return;
    d.moved = true;
    setSt("drag");
    setP(Math.min(1, Math.max(0, dx / d.max)));
  };
  const up = () => {
    const d = drag.current;
    drag.current = null;
    if (!d?.moved) return;
    swallow.current = true;
    setTimeout(() => { swallow.current = false; }, 0);
    if (p >= 0.85) finish();
    else { setP(0); setSt("idle"); }
  };
  // 끌지 않고도 결제할 수 있는 길: 손잡이를 두 번 누르거나 엔터를 누른다
  const click = () => {
    if (swallow.current || st === "done") return;
    if (st === "ready") { finish(); return; }
    setSt("ready");
    timer.start(() => setSt("idle"), 3000);
  };
  return (
    <>
      <Amount label="결제할 금액" />
      <div ref={track} className={cx(s.track, st === "drag" && s.dragging, st === "done" && s.paid)} style={vars({ "--p": p })}>
        <span className={s.trackFill} />
        <span className={s.trackText} style={{ opacity: st === "done" ? 0 : Math.max(0, 1 - p * 1.4) }} aria-live="polite">{st === "ready" ? "한 번 더 누르면 결제" : "밀어서 결제"}</span>
        <span className={s.trackDone} aria-live="polite">{st === "done" ? "결제했습니다" : ""}</span>
        <button
          type="button"
          className={s.knob}
          aria-label={st === "ready" ? "한 번 더 눌러 결제" : "밀거나 두 번 눌러 결제"}
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={up}
          onClick={click}
          onKeyDown={(e) => { if (e.key === "Enter" && !e.repeat) { e.preventDefault(); if (st !== "done") finish(); } }}
        >
          <PlayIcon n={st === "done" ? "check" : "next"} size={26} stroke={2.8} draw={st === "done"} className={st === "done" ? s.drawn : undefined} />
        </button>
      </div>
    </>
  );
}

function Glow() {
  const ref = useRef<HTMLButtonElement>(null);
  const raf = useRef(0);
  const pos = useRef({ x: 60, y: 10, tx: 60, ty: 10, last: 0 });
  const step = useCallback((now: number) => {
    const q = pos.current;
    // 120ms 늦게: 남은 거리를 시간에 맞춰 줄인다
    const k = 1 - Math.exp(-Math.min(64, now - q.last) / 120);
    q.last = now;
    q.x += (q.tx - q.x) * k;
    q.y += (q.ty - q.y) * k;
    ref.current?.style.setProperty("--mx", `${q.x}px`);
    ref.current?.style.setProperty("--my", `${q.y}px`);
    raf.current = Math.hypot(q.tx - q.x, q.ty - q.y) > 0.3 ? requestAnimationFrame(step) : 0;
  }, []);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  const move = (e: PointerEvent) => {
    if (!ref.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = ref.current.getBoundingClientRect();
    pos.current.tx = e.clientX - r.left;
    pos.current.ty = e.clientY - r.top;
    if (!raf.current) {
      pos.current.last = performance.now();
      raf.current = requestAnimationFrame(step);
    }
  };
  return (
    <div className={s.dark} onPointerMove={move} onPointerDown={move}>
      <button ref={ref} type="button" className={s.glow}><span>주문하기</span></button>
    </div>
  );
}

const ROLL_TEXT = "지금 주문하기";
function TextRoll() {
  const [run, setRun] = useState(false);
  const play = () => setRun(true);
  return (
    <Center>
      <button type="button" className={cx(s.btn, s.rollBtn, run && s.rolling)} onPointerEnter={(e) => { if (e.pointerType === "mouse") play(); }} onClick={play}>
        <span className="sr-only">{ROLL_TEXT}</span>
        <span className={s.letters} aria-hidden="true">
          {[...ROLL_TEXT].map((c, i, all) => (
            <span key={i} className={s.letter} style={vars({ "--i": i })} data-c={c === " " ? "\u00a0" : c} onAnimationEnd={i === all.length - 1 ? () => setRun(false) : undefined}>
              {c === " " ? "\u00a0" : c}
            </span>
          ))}
        </span>
      </button>
    </Center>
  );
}

function Center({ children }: { children: ReactNode }) {
  return <div className={s.middle}>{children}</div>;
}

function ArrowNudge() {
  const { pressed, handlers } = usePress(240);
  return (
    <Center>
      <button type="button" className={cx(s.btn, s.nudge, pressed && s.nudged)} {...handlers}>
        메뉴 보러 가기<PlayIcon n="arrow" />
      </button>
    </Center>
  );
}

function CopyDone() {
  const [ok, setOk] = useState(false);
  const timer = useTimer();
  return (
    <>
      <div className={s.ask}>
        <span className={s.sub}>주문 번호</span>
        <b className="num">A-1042</b>
      </div>
      <button type="button" className={cx(s.btn, s.soft, s.copy, ok && s.copied)} onClick={() => { setOk(true); timer.start(() => setOk(false), 1600); }}>
        <span className={s.swap} aria-hidden="true"><PlayIcon n="copy" /><PlayIcon n="check" stroke={3} /></span>
        <span className={s.stack}>
          <span aria-hidden={ok}>주문 번호 복사</span>
          <span aria-hidden={!ok}>복사했습니다</span>
        </span>
      </button>
      <span className="sr-only" aria-live="polite">{ok ? "복사했습니다" : ""}</span>
    </>
  );
}

function Shake() {
  const [n, setN] = useState(0);
  const ref = useRef<HTMLButtonElement>(null);
  const shake = () => {
    setN((v) => v + 1);
    const el = ref.current;
    if (!el) return;
    // 이어서 눌러도 처음부터 다시 흔들린다
    el.classList.remove(s.shaking);
    void el.offsetWidth;
    el.classList.add(s.shaking);
  };
  return (
    <>
      <div className={s.ask}>
        <span className={s.sub}>12월 1일까지</span>
        <b>아메리카노 쿠폰</b>
      </div>
      <div>
        <button ref={ref} type="button" className={cx(s.btn, s.shake)} onClick={shake} onAnimationEnd={(e) => e.currentTarget.classList.remove(s.shaking)} aria-describedby="shake-why">쿠폰 쓰기</button>
        <p id="shake-why" className={s.why} aria-live="assertive">{n ? <span key={n}>기한이 지난 쿠폰입니다.</span> : null}</p>
      </div>
    </>
  );
}

export const BUTTON_DEMOS: Record<string, (p: DemoProps) => ReactNode> = {
  press: Press,
  stepper: Stepper,
  "load-done": LoadDone,
  heart: Heart,
  progress: Progress,
  "hold-delete": HoldDelete,
  "slide-pay": SlidePay,
  glow: Glow,
  "text-roll": TextRoll,
  "arrow-nudge": ArrowNudge,
  "copy-done": CopyDone,
  shake: Shake,
};
