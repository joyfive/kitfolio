"use client";

/* 한끗UI 003 메뉴 12종. 움직임 라이브러리 없이 CSS · React · Pointer Events 로만 만든다.
   시간과 크기는 영상과 같은 값이고, 프롬프트(app/lib/play/web/menu.ts)에 적은 숫자와 맞춘다. */
import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type ReactNode } from "react";
import { cx, useTimer, vars, type DemoProps } from "./demo";
import { Land, PlayIcon, type Place, type PlayIconName } from "./icons";
import s from "./MenuDemos.module.css";

const SHOTS: { k: Place; name: string }[] = [
  { k: "jeju", name: "제주 사진" },
  { k: "lisbon", name: "리스본 사진" },
  { k: "busan", name: "부산 사진" },
  { k: "kyoto", name: "교토 사진" },
  { k: "busan", name: "부산 바다 사진" },
  { k: "jeju", name: "제주 오름 사진" },
];
const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
const focusFirst = (el: HTMLElement | null) => el?.querySelector<HTMLElement>("[role^=menuitem], button")?.focus({ preventScroll: true });

/** 메뉴 안의 키보드: 위아래로 이동, Esc 로 닫기 */
const menuKeys = (close: () => void) => (e: KeyboardEvent<HTMLElement>) => {
  if (e.key === "Escape") { e.stopPropagation(); close(); return; }
  const d = { ArrowDown: 1, ArrowUp: -1 }[e.key];
  if (!d) return;
  e.preventDefault();
  const all = [...e.currentTarget.querySelectorAll<HTMLElement>("[role^=menuitem]")];
  all[(all.indexOf(document.activeElement as HTMLElement) + d + all.length) % all.length]?.focus();
};

function Item({ n, children, red, onClick, more }: { n?: PlayIconName; children: ReactNode; red?: boolean; onClick?: () => void; more?: boolean }) {
  return (
    <button type="button" role="menuitem" className={cx(s.item, red && s.red)} onClick={onClick} aria-haspopup={more || undefined}>
      {n && <PlayIcon n={n} size={20} />}{children}{more && <PlayIcon n="right" size={18} className={s.end} />}
    </button>
  );
}
const Shots = () => <div className={s.shots} aria-hidden="true">{SHOTS.map((x, i) => <span key={i} className={s.shot}><Land k={x.k} /></span>)}</div>;

/* 1 누른 자리에서 열리기. value: 0 한 점에서, 1 화면 가운데, 2 누른 자리 */
const MW = 148;
const MH = 104;
type Spot = { x: number; y: number; left: number; top: number; key: number };
function OpenAt({ value }: DemoProps) {
  const root = useRef<HTMLDivElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const from = useRef<HTMLElement | null>(null);
  const [at, setAt] = useState<Spot | null>(null);
  const first = useRef(true);
  const openAt = (x: number, y: number) => {
    const w = root.current?.clientWidth ?? 0;
    const h = root.current?.clientHeight ?? 0;
    // 오른쪽이나 아래가 모자라면 반대쪽으로 연다
    const left = x + MW + 8 > w ? Math.max(8, x - MW) : x;
    const top = y + MH + 8 > h ? Math.max(8, y - MH) : y;
    setAt((v) => ({ x: x - left, y: y - top, left, top, key: (v?.key ?? 0) + 1 }));
  };
  const press = (e: MouseEvent<HTMLButtonElement>) => {
    const r = root.current?.getBoundingClientRect();
    if (!r) return;
    const b = e.currentTarget.getBoundingClientRect();
    from.current = e.currentTarget;
    // 키보드로 눌렀으면 좌표가 없으니 사진 가운데에서 연다
    if (e.detail === 0) openAt(b.left + b.width / 2 - r.left, b.top + b.height / 2 - r.top);
    else openAt(e.clientX - r.left, e.clientY - r.top);
  };
  useEffect(() => {
    if (at && from.current) focusFirst(menu.current);
  }, [at]);
  // 아래에서 방식을 바꾸면 바로 한 번 열어 차이를 보여 준다
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    from.current = null;
    openAt((root.current?.clientWidth ?? 0) * 0.24, (root.current?.clientHeight ?? 0) * 0.3);
  }, [value]);
  const close = () => { setAt(null); from.current?.focus({ preventScroll: true }); };
  const mode = [s.fromDot, s.fromMiddle, s.fromPress][value] ?? s.fromPress;
  return (
    <div ref={root} className={cx(s.root, s.bleed)}>
      <div className={s.shots}>
        {SHOTS.map((x, i) => <button key={i} type="button" className={s.shot} aria-haspopup="menu" aria-label={`${x.name} 메뉴 열기`} onClick={press} tabIndex={at ? -1 : 0}><Land k={x.k} /></button>)}
      </div>
      {at && (
        <>
          <div className={cx(s.away, value === 1 && s.dimmed)} onClick={close} />
          <div
            key={at.key}
            ref={menu}
            role="menu"
            aria-label="사진 메뉴"
            className={cx(s.menu, s.spot, mode)}
            style={value === 1 ? undefined : { left: at.left, top: at.top, ...vars({ "--ox": `${at.x}px`, "--oy": `${at.y}px` }) }}
            onKeyDown={menuKeys(close)}
          >
            <Item n="share" onClick={close}>보내기</Item>
            <Item n="trash" red onClick={close}>지우기</Item>
          </div>
        </>
      )}
    </div>
  );
}

/* 2 아래에서 올라오는 선택창 · 7 끌어내려 닫기 */
const CLOSE_AT = 86;
function SheetBase({ start, label }: { start: boolean; label: string }) {
  const [open, setOpen] = useState(start);
  const [dy, setDy] = useState<number | null>(null);
  const y0 = useRef(0);
  const moved = useRef(false);
  const sheet = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const show = () => { setOpen(true); setTimeout(() => sheet.current?.querySelector<HTMLElement>("[role=menuitem]")?.focus({ preventScroll: true }), 0); };
  const close = () => { setOpen(false); setTimeout(() => trigger.current?.focus({ preventScroll: true }), 0); };
  const end = (ok: boolean) => {
    if (dy === null) return;
    if (ok && dy > CLOSE_AT) close();
    setDy(null);
  };
  const p = open ? clamp(1 - (dy ?? 0) / 225, 0, 1) : 0;
  return (
    <div className={cx(s.root, s.bleed, dy !== null && s.live)} style={vars({ "--p": p, "--dy": `${dy ?? 0}px` })}>
      <div className={s.behind}>
        <Shots />
        <button ref={trigger} type="button" className={cx(s.pill, s.float)} onClick={show} inert={open} aria-haspopup="menu" aria-expanded={open}>{label}</button>
      </div>
      <div className={s.scrim} onClick={close} style={{ pointerEvents: open ? "auto" : "none" }} />
      <div ref={sheet} className={cx(s.sheet, open && s.up)} inert={!open} onKeyDown={menuKeys(close)}>
        <button
          type="button"
          className={s.handle}
          aria-label="닫기"
          onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); y0.current = e.clientY; moved.current = false; setDy(0); }}
          onPointerMove={(e) => { if (dy === null) return; const d = e.clientY - y0.current; if (Math.abs(d) > 4) moved.current = true; setDy(d < 0 ? d * 0.15 : d); }}
          onPointerUp={() => end(true)}
          onPointerCancel={() => end(false)}
          onClick={() => { if (!moved.current) close(); moved.current = false; }}
        ><i /></button>
        <div role="menu" aria-label="사진 메뉴">
          <Item n="share" onClick={close}>보내기</Item>
          <Item n="folder" onClick={close}>앨범에 넣기</Item>
          <Item n="trash" red onClick={close}>지우기</Item>
        </div>
      </div>
    </div>
  );
}
const Sheet = () => <SheetBase start={false} label="사진 메뉴 열기" />;
const DragClose = () => <SheetBase start label="다시 열기" />;

/* 3 따라가는 배경 */
const PLACES: [string, number][] = [["모든 사진", 248], ["찜한 사진", 36], ["여행", 91], ["사람", 74]];
function Follow() {
  const [on, setOn] = useState(0);
  return (
    <div className={cx(s.root, s.middle)}>
      <nav className={cx(s.menu, s.follow)} aria-label="사진 분류" style={vars({ "--i": on })}>
        <span className={s.thumb} aria-hidden="true" />
        {PLACES.map(([name, n], i) => (
          <button key={name} type="button" className={cx(s.place, on === i && s.on)} aria-current={on === i ? "true" : undefined} onClick={() => setOn(i)}>{name}<span>{n}</span></button>
        ))}
      </nav>
    </div>
  );
}

/* 4 옆으로 넘어가는 메뉴 */
function Sub() {
  const [deep, setDeep] = useState(false);
  const [say, setSay] = useState("");
  const main = useRef<HTMLDivElement>(null);
  const sub = useRef<HTMLDivElement>(null);
  const go = (d: boolean) => {
    setDeep(d);
    setTimeout(() => {
      if (d) focusFirst(sub.current);
      else main.current?.querySelectorAll<HTMLElement>("[role=menuitem]")[1]?.focus({ preventScroll: true });
    }, 0);
  };
  return (
    <div className={cx(s.root, s.middle)}>
      <div className={cx(s.menu, s.panes, deep && s.deep)}>
        <div ref={main} role="menu" aria-label="사진 메뉴" className={s.pane} inert={deep} onKeyDown={menuKeys(() => {})}>
          <Item n="share" onClick={() => setSay("보내기를 골랐습니다")}>보내기</Item>
          <Item n="folder" more onClick={() => go(true)}>앨범에 넣기</Item>
          <Item n="trash" red onClick={() => setSay("지우기를 골랐습니다")}>지우기</Item>
        </div>
        <div ref={sub} role="menu" aria-label="앨범에 넣기" className={cx(s.pane, s.second)} inert={!deep} onKeyDown={(e) => { if (e.key === "ArrowLeft") go(false); else menuKeys(() => go(false))(e); }}>
          <button type="button" role="menuitem" className={cx(s.item, s.back)} onClick={() => go(false)} aria-label="이전 메뉴로"><PlayIcon n="left" size={18} />앨범에 넣기</button>
          {["제주 2박 3일", "부산 바다", "교토 가을"].map((x, i) => <div key={x} role="none" className={s.late} style={vars({ "--i": i })}><Item onClick={() => { setSay(`${x} 앨범에 넣었습니다`); go(false); }}>{x}</Item></div>)}
        </div>
      </div>
      <span className="sr-only" aria-live="polite">{say}</span>
    </div>
  );
}

/* 5 길게 눌러 미리 보기 */
function LongPress() {
  const root = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const from = useRef<HTMLElement | null>(null);
  const [hold, setHold] = useState<number | null>(null);
  const [on, setOn] = useState<{ i: number; r: { x: number; y: number; w: number; h: number } } | null>(null);
  const [short, setShort] = useState(false);
  const [liked, setLiked] = useState(false);
  const timer = useTimer();
  const swallow = useRef(false);
  const open = (i: number, el: HTMLElement) => {
    const a = root.current?.getBoundingClientRect();
    if (!a) return;
    const b = el.getBoundingClientRect();
    from.current = el;
    timer.clear();
    setHold(null);
    setShort(false);
    setOn({ i, r: { x: b.left - a.left, y: b.top - a.top, w: b.width, h: b.height } });
  };
  // 사진이 있던 자리에서 미리 보기 자리로 커진다
  useLayoutEffect(() => {
    const el = box.current;
    if (!on || !el) return;
    el.style.setProperty("--from", `translate(${on.r.x - el.offsetLeft}px, ${on.r.y - el.offsetTop}px) scale(${on.r.w / el.offsetWidth}, ${on.r.h / el.offsetHeight})`);
  }, [on]);
  // 사진 목록의 inert 가 풀린 다음에 초점을 돌려준다
  const close = () => { setOn(null); setTimeout(() => from.current?.focus({ preventScroll: true }), 0); };
  const stop = () => { if (hold !== null) { timer.clear(); setHold(null); } };
  return (
    <div ref={root} className={cx(s.root, s.bleed)}>
      <div className={cx(s.shots, on !== null && s.blurred)} inert={on !== null}>
        {SHOTS.map((x, i) => (
          <button
            key={i}
            type="button"
            className={cx(s.shot, s.press, hold === i && s.holding)}
            aria-haspopup="menu"
            aria-label={`${x.name} 미리 보기`}
            onPointerDown={(e) => {
              if (e.button) return;
              const el = e.currentTarget;
              setShort(false);
              setHold(i);
              timer.start(() => { swallow.current = true; open(i, el); }, 400);
            }}
            onPointerUp={stop}
            onPointerLeave={stop}
            onPointerCancel={stop}
            onContextMenu={(e) => { e.preventDefault(); if (!on) open(i, e.currentTarget); }}
            onClick={(e) => {
              if (e.detail === 0) open(i, e.currentTarget);
              else if (!swallow.current) setShort(true);
              swallow.current = false;
            }}
          ><Land k={x.k} /></button>
        ))}
      </div>
      {short && !on && <p className={s.note} role="status">조금 더 길게 눌러 보세요</p>}
      {on && (
        <>
          <div className={s.away} onPointerDown={close} />
          <div className={s.peek}>
            <div ref={box} className={s.peekShot}><Land k={SHOTS[on.i].k} /></div>
            <div role="menu" aria-label={`${SHOTS[on.i].name} 메뉴`} className={cx(s.menu, s.peekMenu)} onKeyDown={menuKeys(close)} ref={(el) => { if (el && !el.contains(document.activeElement)) focusFirst(el); }}>
              <Item n="heart" onClick={() => { setLiked(!liked); close(); }}>{liked ? "찜 풀기" : "찜하기"}</Item>
              <Item n="share" onClick={close}>보내기</Item>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

/* 6 둥글게 펼쳐지는 메뉴 */
const AROUND = ([["heart", "찜"], ["share", "공유"], ["plus", "추가"], ["save", "저장"]] as [PlayIconName, string][]).map(([n, label], i) => {
  const a = Math.PI * (1.06 + 0.295 * i);
  return { n, label, x: Math.round(Math.cos(a) * 120), y: Math.round(Math.sin(a) * 127) };
});
function Radial() {
  const [open, setOpen] = useState(false);
  const [pick, setPick] = useState<number | null>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const timer = useTimer();
  const close = () => { setOpen(false); setPick(null); trigger.current?.focus({ preventScroll: true }); };
  const choose = (i: number) => { setPick(i); timer.start(close, 500); };
  return (
    <div className={cx(s.root, s.radial, open && s.opened)} onKeyDown={menuKeys(close)}>
      <div role="menu" aria-label="빠른 메뉴" inert={!open}>
        {AROUND.map((x, i) => (
          <button key={x.label} type="button" role="menuitem" className={cx(s.petal, pick === i && s.chosen)} style={vars({ "--x": `${x.x}px`, "--y": `${x.y}px`, "--i": i })} onClick={() => choose(i)}>
            <span><PlayIcon n={x.n} size={26} stroke={2.2} /></span>{x.label}
          </button>
        ))}
      </div>
      <button ref={trigger} type="button" className={s.hub} aria-haspopup="menu" aria-expanded={open} aria-label={open ? "빠른 메뉴 닫기" : "빠른 메뉴 열기"} onClick={() => { timer.clear(); setPick(null); setOpen(!open); }}><PlayIcon n="plus" size={32} stroke={2.8} /></button>
      <span className="sr-only" aria-live="polite">{pick === null ? "" : `${AROUND[pick].label}을 골랐습니다`}</span>
    </div>
  );
}

/* 8 버튼이 메뉴로 커지기 */
function Morph() {
  const [open, setOpen] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const show = () => { setOpen(true); setTimeout(() => focusFirst(panel.current), 0); };
  const close = () => { setOpen(false); setTimeout(() => trigger.current?.focus({ preventScroll: true }), 0); };
  return (
    <div className={cx(s.root, s.bleed)}>
      <div className={s.faint}><Shots /></div>
      {open && <div className={s.away} onClick={close} />}
      <div className={cx(s.morph, open && s.grown)}>
        <button ref={trigger} type="button" className={s.fab} aria-haspopup="menu" aria-expanded={open} aria-label="만들기" onClick={show} inert={open}><PlayIcon n="plus" size={32} stroke={2.8} /></button>
        <div ref={panel} role="menu" aria-label="만들기" className={s.morphList} inert={!open} onKeyDown={menuKeys(close)}>
          {([["plus", "사진 올리기"], ["folder", "앨범 만들기"], ["link", "친구 초대"]] as [PlayIconName, string][]).map(([n, x], i) => <div key={x} role="none" className={s.late} style={vars({ "--i": i })}><Item n={n} onClick={close}>{x}</Item></div>)}
        </div>
      </div>
    </div>
  );
}

/* 9 검색하면 줄어드는 목록 */
const ALBUMS = ["제주 바다", "제주 오름", "부산 바다", "교토 가을"];
const has = (name: string, q: string) => name.replace(/ /g, "").includes(q.replace(/ /g, ""));
function Filter() {
  const [text, setText] = useState("");
  const [q, setQ] = useState("");
  const change = (v: string, composing: boolean) => {
    setText(v);
    const next = v.trim();
    // 한글은 '제'를 치는 동안 'ㅈ'을 거친다. 조합 중에 결과가 없으면 앞의 결과를 그대로 둔다.
    if (composing && !ALBUMS.some((a) => has(a, next))) return;
    setQ(next);
  };
  const count = ALBUMS.filter((a) => has(a, q)).length;
  const mark = (a: string) => {
    const i = q ? a.indexOf(q) : -1;
    return i < 0 ? a : <>{a.slice(0, i)}<mark>{q}</mark>{a.slice(i + q.length)}</>;
  };
  return (
    <div className={cx(s.root, s.col)}>
      <div className={s.search}>
        <PlayIcon n="search" size={20} />
        <input type="text" enterKeyHint="search" value={text} placeholder="앨범 찾기" aria-label="앨범 찾기" autoComplete="off" onChange={(e) => change(e.target.value, (e.nativeEvent as InputEvent).isComposing)} onCompositionEnd={(e) => change(e.currentTarget.value, false)} />
        {text && <button type="button" aria-label="지우기" onClick={(e) => { change("", false); e.currentTarget.parentElement?.querySelector("input")?.focus(); }}><PlayIcon n="close" size={18} /></button>}
      </div>
      <ul className={s.results}>
        {ALBUMS.map((a) => <li key={a} className={has(a, q) ? undefined : s.hide} aria-hidden={!has(a, q)}><div><span>{mark(a)}</span></div></li>)}
      </ul>
      {count === 0 && <p className={s.empty}>찾는 앨범이 없습니다</p>}
      <span className="sr-only" aria-live="polite">{q ? `앨범 ${count}개` : ""}</span>
    </div>
  );
}

/* 10 체크가 그려지는 여러 개 선택 */
function Multi() {
  const [on, setOn] = useState<number[]>([]);
  const flip = (i: number) => setOn((v) => (v.includes(i) ? v.filter((x) => x !== i) : [...v, i]));
  return (
    <div className={cx(s.root, s.col)}>
      <div className={s.shots}>
        {SHOTS.map((x, i) => (
          <button key={i} type="button" className={cx(s.shot, s.choice, on.includes(i) && s.checked)} aria-pressed={on.includes(i)} aria-label={`${x.name} 고르기`} onClick={() => flip(i)}>
            <span><Land k={x.k} /></span>
            <i><PlayIcon n="check" size={16} stroke={3.4} draw /></i>
          </button>
        ))}
      </div>
      <div className={s.top}>
        <b className="num" aria-live="polite">{on.length ? `${on.length}장 골랐습니다` : "사진을 골라 주세요"}</b>
        <button type="button" className={s.link} onClick={() => setOn(on.length ? [] : SHOTS.map((_, i) => i))}>{on.length ? "모두 풀기" : "모두 고르기"}</button>
      </div>
    </div>
  );
}

/* 11 밑줄이 따라가는 탭 */
const TABS = [
  { name: "사진", count: "248장", k: ["jeju", "lisbon", "busan"] },
  { name: "앨범", count: "12개", k: ["kyoto", "jeju", "lisbon"] },
  { name: "함께 보는 앨범", count: "3개", k: ["busan", "kyoto", "jeju"] },
] as const;
function Tabs() {
  const [on, setOn] = useState(0);
  const list = useRef<HTMLDivElement>(null);
  const place = (i: number) => {
    const el = list.current?.children[i] as HTMLElement | undefined;
    if (!el || !list.current) return;
    list.current.style.setProperty("--x", `${el.offsetLeft}px`);
    list.current.style.setProperty("--w", String(el.offsetWidth / 100));
  };
  useLayoutEffect(() => {
    place(on);
    const again = () => place(on);
    window.addEventListener("resize", again);
    // 글꼴이 늦게 오면 폭이 바뀐다
    document.fonts?.ready.then(again).catch(() => {});
    return () => window.removeEventListener("resize", again);
  }, [on]);
  const key = (e: KeyboardEvent) => {
    const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!d) return;
    e.preventDefault();
    const n = (on + d + TABS.length) % TABS.length;
    setOn(n);
    (list.current?.children[n] as HTMLElement | undefined)?.focus();
  };
  return (
    <div className={cx(s.root, s.col)}>
      <div ref={list} role="tablist" aria-label="보관함" className={s.tabs} onKeyDown={key}>
        {TABS.map((t, i) => <button key={t.name} type="button" role="tab" id={`menu-tab-${i}`} aria-controls="menu-tabpanel" aria-selected={on === i} tabIndex={on === i ? 0 : -1} onClick={() => setOn(i)}>{t.name}</button>)}
        <span className={s.line} aria-hidden="true" />
      </div>
      <div key={on} role="tabpanel" id="menu-tabpanel" aria-labelledby={`menu-tab-${on}`} className={s.panel}>
        <b>{TABS[on].count}</b>
        <div>{TABS[on].k.map((k) => <span key={k} className={s.shot}><Land k={k} /></span>)}</div>
      </div>
    </div>
  );
}

/* 12 실행 취소가 붙은 알림 */
const FILES: [Place, string][] = [["jeju", "제주 바다"], ["kyoto", "교토 골목"], ["busan", "부산 야경"]];
function Undo() {
  const [gone, setGone] = useState<number[]>([]);
  const [toast, setToast] = useState<{ i: number; key: number } | null>(null);
  const remove = (i: number) => { setGone([...gone, i]); setToast((t) => ({ i, key: (t?.key ?? 0) + 1 })); };
  const undo = () => { if (!toast) return; setGone(gone.filter((x) => x !== toast.i)); setToast(null); };
  const empty = gone.length === FILES.length;
  return (
    <div className={cx(s.root, s.bleed)}>
      <ul className={s.files}>
        {FILES.map(([k, name], i) => (
          <li key={name} className={gone.includes(i) ? s.hide : undefined} inert={gone.includes(i)}>
            <div><span className={s.shot}><Land k={k} /></span><b>{name}</b><button type="button" aria-label={`${name} 지우기`} onClick={() => remove(i)}><PlayIcon n="trash" size={20} /></button></div>
          </li>
        ))}
      </ul>
      {empty && !toast && <button type="button" className={cx(s.pill, s.refill)} onClick={() => setGone([])}>사진 다시 채우기</button>}
      <div aria-live="polite">
        {toast && (
          <div key={toast.key} className={s.toast}>
            <span>사진을 지웠습니다</span>
            <button type="button" onClick={undo}>실행 취소</button>
            <i aria-hidden="true" onAnimationEnd={() => setToast(null)} />
          </div>
        )}
      </div>
    </div>
  );
}

export const MENU_DEMOS: Record<string, (p: DemoProps) => ReactNode> = {
  "open-at": OpenAt,
  sheet: Sheet,
  follow: Follow,
  sub: Sub,
  "long-press": LongPress,
  radial: Radial,
  "drag-close": DragClose,
  morph: Morph,
  filter: Filter,
  multi: Multi,
  tabs: Tabs,
  undo: Undo,
};
