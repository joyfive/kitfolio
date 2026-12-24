"use client";

/* 한끗UI 005 입력란 12종. 움직임 라이브러리 없이 CSS · React 로만 만든다.
   시간과 크기는 영상과 같은 값이고, 프롬프트(app/lib/play/web/input.ts)에 적은 숫자와 맞춘다.
   입력한 내용은 어디에도 저장하거나 보내지 않는다. 계측에도 넣지 않는다. */
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type InputHTMLAttributes, type KeyboardEvent, type ReactNode, type Ref } from "react";
import { cx, vars, type DemoProps } from "./demo";
import { PlayIcon } from "./icons";
import s from "./InputDemos.module.css";

/** 휴대폰에서 자판을 열지 않고도 볼 수 있게 예시 글을 한 글자씩 넣어 준다. */
function useTyper(set: (v: string) => void) {
  const id = useRef<ReturnType<typeof setInterval> | null>(null);
  const put = useRef(set);
  put.current = set;
  const stop = useCallback(() => { if (id.current) clearInterval(id.current); id.current = null; }, []);
  const type = useCallback((text: string, ms = 85) => {
    stop();
    let n = 0;
    put.current("");
    id.current = setInterval(() => { n += 1; put.current(text.slice(0, n)); if (n >= text.length) stop(); }, ms);
  }, [stop]);
  useEffect(() => stop, [stop]);
  return { type, stop };
}
const Sample = ({ onClick, children = "예시 넣기" }: { onClick: () => void; children?: ReactNode }) => <button type="button" className={s.sample} onClick={onClick}>{children}</button>;

type FieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, "onChange" | "value"> & { value: string; onValue: (v: string) => void; inputRef?: Ref<HTMLInputElement> };
/** 자동 완성과 맞춤법 표시가 예시를 가리지 않게 끈 입력란 */
const Box = ({ onValue, inputRef, className, ...p }: FieldProps) => (
  <input {...p} ref={inputRef} className={cx(s.box, className)} autoComplete="off" autoCorrect="off" autoCapitalize="off" spellCheck={false} data-1p-ignore data-lpignore="true" onChange={(e) => onValue(e.target.value)} />
);
const digits = (v: string, max: number) => v.replace(/\D/g, "").slice(0, max);
const phone = (v: string) => { const d = digits(v, 11); return [d.slice(0, 3), d.slice(3, 7), d.slice(7)].filter(Boolean).join("-"); };

/** 줄표나 빈칸이 들어가도 커서가 치던 숫자 뒤에 남게 한다. */
function useMasked(format: (v: string) => string) {
  const [value, setValue] = useState("");
  const ref = useRef<HTMLInputElement>(null);
  const keep = useRef<number | null>(null);
  const put = (v: string) => {
    const el = ref.current;
    if (el && document.activeElement === el) keep.current = v.slice(0, el.selectionStart ?? v.length).replace(/\D/g, "").length;
    setValue(format(v));
  };
  useLayoutEffect(() => {
    if (keep.current === null || !ref.current) return;
    let n = keep.current;
    let i = 0;
    while (i < value.length && n > 0) { if (/\d/.test(value[i])) n -= 1; i += 1; }
    keep.current = null;
    ref.current.setSelectionRange(i, i);
  });
  return { value, put, setValue: (v: string) => setValue(format(v)), ref };
}

/* 1 위로 올라가는 이름표. value: 0 치는 중, 1 칸을 나갈 때, 2 제출한 뒤 */
const KO = ["", "한", "두", "세", "네", "다섯", "여섯", "일곱", "여덟", "아홉", "열"];
function Float({ value }: DemoProps) {
  const tel = useMasked(phone);
  const [name, setName] = useState("");
  const [left, setLeft] = useState({ tel: false, name: false });
  const [sent, setSent] = useState<"" | "bad" | "ok">("");
  const nameRef = useRef<HTMLInputElement>(null);
  const id = useId();
  useEffect(() => { setLeft({ tel: false, name: false }); setSent(""); }, [value]);
  const gap = 11 - digits(tel.value, 11).length;
  const telBad = gap > 0 && (value === 0 ? tel.value !== "" : value === 1 ? left.tel : sent === "bad");
  const nameBad = !name.trim() && (value === 1 ? left.name : value === 2 && sent === "bad");
  const telMsg = value === 1 ? (gap === 11 ? "휴대폰 번호를 입력해 주세요" : `숫자 ${KO[gap]} 자리가 빠졌습니다`) : "번호가 틀렸습니다";
  const send = () => {
    const ok = gap === 0 && name.trim() !== "";
    setSent(ok ? "ok" : "bad");
    if (value === 1 && !ok) { setLeft({ tel: true, name: true }); (gap ? tel.ref : nameRef).current?.focus(); }
  };
  return (
    <form className={cx(s.root, s.form)} noValidate onSubmit={(e) => { e.preventDefault(); send(); }}>
      <div className={cx(s.float, telBad && s.bad)}>
        <Box id={`${id}t`} inputRef={tel.ref} value={tel.value} onValue={(v) => { tel.put(v); if (value === 2) setSent(""); }} placeholder=" " inputMode="numeric" aria-invalid={telBad} aria-describedby={`${id}te`} onBlur={(e) => setLeft((l) => ({ ...l, tel: l.tel || e.target.value !== "" }))} />
        <label htmlFor={`${id}t`}>휴대폰 번호</label>
        <p id={`${id}te`} className={s.msg} aria-live="polite">{telBad && <span><PlayIcon n="alert" size={16} />{telMsg}</span>}</p>
      </div>
      <div className={cx(s.float, nameBad && s.bad)}>
        <Box id={`${id}n`} inputRef={nameRef} value={name} onValue={(v) => { setName(v); if (value === 2) setSent(""); }} placeholder=" " aria-invalid={nameBad} aria-describedby={`${id}ne`} />
        <label htmlFor={`${id}n`}>예매자 이름</label>
        <p id={`${id}ne`} className={s.msg} aria-live="polite">{nameBad && <span><PlayIcon n="alert" size={16} />이름을 입력해 주세요</span>}</p>
      </div>
      <button type="submit" className={cx(s.main, sent === "ok" && s.ok)}>{sent === "ok" ? "예매했습니다" : "예매하기"}</button>
    </form>
  );
}

/* 2 알아서 끊어 주는 번호 */
function Split() {
  const tel = useMasked(phone);
  const { type, stop } = useTyper(tel.setValue);
  const id = useId();
  return (
    <div className={cx(s.root, s.col)}>
      <label htmlFor={id} className={s.label}>휴대폰 번호</label>
      <Box id={id} className={s.big} inputRef={tel.ref} value={tel.value} onValue={(v) => { stop(); tel.put(v); }} inputMode="numeric" placeholder="010-0000-0000" aria-describedby={`${id}h`} />
      <p id={`${id}h`} className={s.help}>숫자만 치면 줄표가 들어갑니다</p>
      <Sample onClick={() => type("01012345678")} />
    </div>
  );
}

/* 3 맞으면 그려지는 체크 */
function Check() {
  const [v, setV] = useState("");
  const { type, stop } = useTyper(setV);
  const ok = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(v);
  const id = useId();
  return (
    <div className={cx(s.root, s.col)}>
      <label htmlFor={id} className={s.label}>이메일</label>
      <div className={s.wrap}>
        <Box id={id} className={cx(s.big, s.mail, ok && s.good)} type="email" value={v} onValue={(x) => { stop(); setV(x); }} placeholder="name@example.com" aria-describedby={`${id}h`} />
        {ok && <span className={s.tick}><PlayIcon n="check" size={22} stroke={3.4} draw /></span>}
      </div>
      <p id={`${id}h`} className={s.help} aria-live="polite">{ok ? "예매 내역을 이 주소로 보냅니다" : "예매 내역을 받을 주소를 적어 주세요"}</p>
      <Sample onClick={() => type("sky@example.com", 60)} />
    </div>
  );
}

/* 4 따라 써지는 카드 */
const four = (v: string) => digits(v, 16).replace(/(.{4})(?=.)/g, "$1 ");
function CardNo() {
  const no = useMasked(four);
  const { type, stop } = useTyper(no.setValue);
  const d = digits(no.value, 16);
  return (
    <div className={cx(s.root, s.col, s.cardCol)}>
      <div className={s.scene} aria-hidden="true">
        <div className={s.plate} style={vars({ "--ry": `${d.length ? Math.round(-16 + (32 * d.length) / 16) : -12}deg` })}>
          <i /><b>{Array.from({ length: 4 }, (_, g) => <span key={g}>{Array.from({ length: 4 }, (_, k) => d[g * 4 + k] ?? "•").join("")}</span>)}</b><small>공연 예매 카드</small>
        </div>
      </div>
      <div className={s.row}>
        <Box inputRef={no.ref} value={no.value} onValue={(v) => { stop(); no.put(v); }} inputMode="numeric" placeholder="0000 0000 0000 0000" aria-label="예시 카드 번호" />
        <Sample onClick={() => type("0000000000000000", 60)}>예시</Sample>
      </div>
    </div>
  );
}

/* 5 넘어가는 인증번호. 입력란은 하나이고 칸 여섯 개는 그림이다. */
function Otp() {
  const [v, setV] = useState("");
  const [focus, setFocus] = useState(false);
  const { type, stop } = useTyper(setV);
  const done = v.length === 6;
  const id = useId();
  return (
    <div className={cx(s.root, s.col, s.mid)}>
      <label htmlFor={id} className={s.title} aria-live="polite">{done ? "확인했습니다" : "인증번호 6자리"}</label>
      <div className={cx(s.otp, done && s.wave)}>
        {Array.from({ length: 6 }, (_, i) => <span key={i} className={cx(focus && !done && i === v.length && s.cur)} style={vars({ "--i": i })} aria-hidden="true">{v[i] && <b>{v[i]}</b>}</span>)}
        <input id={id} value={v} inputMode="numeric" autoComplete="one-time-code" maxLength={6} onFocus={() => setFocus(true)} onBlur={() => setFocus(false)} onSelect={(e) => { const n = e.currentTarget.value.length; if (e.currentTarget.selectionStart !== n) e.currentTarget.setSelectionRange(n, n); }} onChange={(e) => { stop(); setV(digits(e.target.value, 6)); }} />
      </div>
      <Sample onClick={() => type("482915", 130)}>{done ? "다시 넣기" : "예시 넣기"}</Sample>
    </div>
  );
}

/* 6 채워지는 비밀번호 조건 */
const RULES: [string, (v: string) => boolean][] = [["8자 이상", (v) => v.length >= 8], ["숫자 넣기", (v) => /\d/.test(v)], ["기호 넣기", (v) => /[^\p{L}\p{N}\s]/u.test(v)]];
function Rules() {
  const [v, setV] = useState("");
  const { type, stop } = useTyper(setV);
  const met = RULES.filter(([, f]) => f(v)).length;
  const id = useId();
  return (
    <div className={cx(s.root, s.col, s.rulesCol)}>
      <div className={s.row}>
        <Box type="password" value={v} onValue={(x) => { stop(); setV(x); }} placeholder="새 비밀번호" aria-label="새 비밀번호" aria-describedby={id} />
        <Sample onClick={() => type("stage7box!", 110)}>예시</Sample>
      </div>
      <div className={s.bars} aria-hidden="true">{[0, 1, 2].map((i) => <i key={i} className={cx(i < met && s.fill, met === 3 && s.full)} />)}</div>
      <ul id={id} className={s.rules}>
        {RULES.map(([x, f]) => { const on = f(v); return <li key={x} className={on ? s.met : undefined}><span><PlayIcon n="check" size={16} stroke={3.6} /></span>{x}<span className="sr-only">{on ? "맞음" : "아직"}</span></li>; })}
      </ul>
      <span className="sr-only" aria-live="polite">{v ? `조건 3개 중 ${met}개를 맞췄습니다` : ""}</span>
    </div>
  );
}

/* 7 남은 글자 수를 세는 원 */
const MAX = 30;
function Count() {
  const [v, setV] = useState("");
  const { type, stop } = useTyper(setV);
  const n = [...v].length;
  const rest = MAX - n;
  const id = useId();
  return (
    <div className={cx(s.root, s.col)}>
      <div className={s.head}><label htmlFor={id} className={s.label}>공연 후기</label><Sample onClick={() => type("무대가 가까워서 배우의 표정까지 다 보였어요", 60)} /></div>
      <div className={s.area}>
        <textarea id={id} className={s.box} value={v} placeholder="어떤 점이 좋았나요?" autoComplete="off" aria-describedby={`${id}c`} onChange={(e) => { stop(); setV(e.target.value); }} />
        <span className={cx(s.ring, rest <= 8 && s.near, rest < 0 && s.over)} aria-hidden="true">
          <svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="17" /><circle cx="20" cy="20" r="17" pathLength={1} style={{ strokeDashoffset: 1 - Math.min(1, n / MAX) }} /></svg>
          <b>{rest}</b>
        </span>
      </div>
      <span id={`${id}c`} className="sr-only" aria-live="polite">{rest < 0 ? `${-rest}자 넘었습니다` : rest <= 8 ? `${rest}자 남았습니다` : ""}</span>
    </div>
  );
}

/* 8 태그로 바뀌는 단어 */
function Tags() {
  const [tags, setTags] = useState(["뮤지컬"]);
  const [v, setV] = useState("");
  const [say, setSay] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const id = useId();
  const add = () => {
    const x = v.replace(/[,\s]+/g, " ").trim();
    if (!x) return;
    if (!tags.includes(x)) setTags([...tags, x].slice(0, 5));
    setSay(tags.includes(x) ? `${x} 태그가 이미 있습니다` : tags.length > 4 ? "태그는 5개까지 넣습니다" : `${x} 태그를 넣었습니다`);
    setV("");
  };
  const drop = (x: string) => { setTags(tags.filter((t) => t !== x)); setSay(`${x} 태그를 지웠습니다`); input.current?.focus({ preventScroll: true }); };
  const key = (e: KeyboardEvent<HTMLInputElement>) => {
    // 한글을 조합하는 중의 Enter 는 글자를 확정하는 키라서 넘긴다
    if (e.nativeEvent.isComposing) return;
    if (e.key === "Enter" || e.key === ",") { e.preventDefault(); add(); }
    else if (e.key === "Backspace" && !v && tags.length) drop(tags[tags.length - 1]);
  };
  return (
    <div className={cx(s.root, s.col)}>
      <label htmlFor={id} className={s.label}>보고 싶은 공연</label>
      <div className={s.tags} onClick={(e) => { if (e.target === e.currentTarget) input.current?.focus(); }}>
        {tags.map((x) => <span key={x} className={s.tag}>{x}<button type="button" aria-label={`${x} 지우기`} onClick={() => drop(x)}><PlayIcon n="close" size={16} stroke={3} /></button></span>)}
        <input id={id} ref={input} value={v} maxLength={8} enterKeyHint="done" autoComplete="off" placeholder={tags.length < 5 ? "단어 입력" : ""} aria-describedby={`${id}h`} onChange={(e) => setV(e.target.value)} onKeyDown={key} />
      </div>
      <div className={s.head}><p id={`${id}h`} className={s.help}>엔터나 쉼표로 넣습니다</p><Sample onClick={add}>넣기</Sample></div>
      <span className="sr-only" aria-live="polite">{say}</span>
    </div>
  );
}

/* 9 비밀번호 보이기 */
function Reveal() {
  const [v, setV] = useState("stage7box!");
  const [show, setShow] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const id = useId();
  const flip = () => {
    const el = input.current;
    const at = el?.selectionStart ?? v.length;
    const here = document.activeElement === el;
    setShow(!show);
    // type 이 바뀌면 커서가 맨 앞으로 가는 브라우저가 있어 치던 자리로 돌려놓는다
    if (here) requestAnimationFrame(() => el?.setSelectionRange(at, at));
  };
  return (
    <div className={cx(s.root, s.col, s.mid2)}>
      <label htmlFor={id} className={s.label}>비밀번호</label>
      <div className={s.wrap}>
        <Box id={id} inputRef={input} className={cx(s.big, s.secret)} type={show ? "text" : "password"} value={v} onValue={setV} />
        <button type="button" className={cx(s.eye, show && s.seen)} aria-pressed={show} aria-label="비밀번호 보기" onPointerDown={(e) => e.preventDefault()} onClick={flip}>
          <PlayIcon n="eye" size={26} /><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4l16 16" pathLength={1} /></svg>
        </button>
      </div>
      <p className={s.help}>{show ? "주변에 보는 사람이 없는지 확인하세요" : "눈 모양을 누르면 보입니다"}</p>
    </div>
  );
}

/* 10 늘어나는 메모 칸 */
function Grow() {
  const [v, setV] = useState("");
  const ref = useRef<HTMLTextAreaElement>(null);
  const { type, stop } = useTyper(setV);
  const id = useId();
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const before = el.offsetHeight;
    el.style.transition = "none";
    el.style.height = "0px";
    const next = Math.min(148, Math.max(52, el.scrollHeight + 4));
    el.style.height = `${before}px`;
    el.style.overflowY = el.scrollHeight > 148 ? "auto" : "hidden";
    void el.offsetHeight;
    el.style.transition = "";
    el.style.height = `${next}px`;
  }, [v]);
  return (
    <div className={cx(s.root, s.col)}>
      <div className={s.head}><label htmlFor={id} className={s.label}>요청 사항</label><Sample onClick={() => type("휠체어 자리로 부탁드립니다. 일행 두 명이 같이 갑니다. 옆자리에 붙여 주시고, 입구에서 가까운 쪽이면 더 좋겠습니다.", 40)} /></div>
      <textarea id={id} ref={ref} className={cx(s.box, s.grow)} rows={1} value={v} placeholder="한 줄로 시작합니다" autoComplete="off" onChange={(e) => { stop(); setV(e.target.value); }} />
    </div>
  );
}

/* 11 한 번에 지우기 */
function Clear() {
  const [v, setV] = useState("주말 저녁 뮤지컬");
  const [old, setOld] = useState("");
  const [key, setKey] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const clear = () => { setOld(v); setKey(key + 1); setV(""); input.current?.focus({ preventScroll: true }); };
  return (
    <div className={cx(s.root, s.col, s.mid2)}>
      <div className={cx(s.wrap, s.find)}>
        <PlayIcon n="search" size={22} />
        <Box inputRef={input} className={s.big} value={v} onValue={(x) => { setV(x); setOld(""); }} placeholder="공연 찾기" aria-label="공연 찾기" enterKeyHint="search" />
        {!v && old && <span key={key} className={s.gone} aria-hidden="true">{old}</span>}
        <button type="button" className={cx(s.x, v !== "" && s.shown)} aria-label="입력한 내용 지우기" tabIndex={v ? 0 : -1} onClick={clear}><span><PlayIcon n="close" size={16} stroke={3} /></span></button>
      </div>
      <div className={s.head}>
        <p className={s.help} aria-live="polite">{old && !v ? "지웠습니다" : v ? "오른쪽 버튼으로 한 번에 지웁니다" : "글자를 넣으면 버튼이 나옵니다"}</p>
        {old && !v && <Sample onClick={() => { setV(old); setOld(""); input.current?.focus({ preventScroll: true }); }}>되돌리기</Sample>}
      </div>
    </div>
  );
}

/* 12 추천 검색어 */
const WORDS = ["뮤지컬 주말", "뮤지컬 할인", "연극 대학로", "연극 주말", "콘서트 서울", "콘서트 연말"];
function Suggest() {
  const [v, setV] = useState("");
  const [open, setOpen] = useState(false);
  const [on, setOn] = useState(-1);
  const id = useId();
  const q = v.trim();
  const list = WORDS.filter((w) => !q || w.includes(q)).slice(0, 3);
  const show = open && list.length > 0;
  const choose = (w: string) => { setV(w); setOpen(false); setOn(-1); };
  const key = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.nativeEvent.isComposing) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      setOpen(true);
      setOn((i) => (e.key === "ArrowDown" ? (i + 1) % list.length : (i <= 0 ? list.length : i) - 1));
    } else if (e.key === "Enter" && show && on >= 0) { e.preventDefault(); choose(list[on]); }
    else if (e.key === "Escape") { setOpen(false); setOn(-1); }
  };
  return (
    <div className={cx(s.root, s.col)}>
      <div className={cx(s.wrap, s.find)}>
        <PlayIcon n="search" size={22} />
        <Box className={s.big} value={v} onValue={(x) => { setV(x); setOpen(true); setOn(-1); }} placeholder="공연 찾기" role="combobox" aria-label="공연 찾기" aria-expanded={show} aria-controls={`${id}l`} aria-autocomplete="list" aria-activedescendant={show && on >= 0 ? `${id}${on}` : undefined} onFocus={() => setOpen(true)} onClick={() => setOpen(true)} onBlur={() => setOpen(false)} onKeyDown={key} />
      </div>
      <ul id={`${id}l`} role="listbox" aria-label="추천 검색어" className={cx(s.list, show && s.open)}>
        {show && list.map((w, i) => {
          const at = q ? w.indexOf(q) : -1;
          return (
            <li key={w} id={`${id}${i}`} role="option" aria-selected={i === on} style={vars({ "--i": i })} onPointerDown={(e) => e.preventDefault()} onClick={() => choose(w)}>
              <PlayIcon n="search" size={18} /><span>{at < 0 ? w : <>{w.slice(0, at)}<em>{q}</em>{w.slice(at + q.length)}</>}</span>
            </li>
          );
        })}
      </ul>
      {!show && <p className={s.help} role="status">{open && q ? "맞는 추천이 없습니다. 그대로 찾아도 됩니다" : v ? `「${v}」 결과를 보여 줍니다` : "칸을 누르면 추천이 열립니다"}</p>}
    </div>
  );
}

export const INPUT_DEMOS: Record<string, (p: DemoProps) => ReactNode> = {
  "float-label": Float,
  "auto-split": Split,
  "valid-check": Check,
  "card-number": CardNo,
  otp: Otp,
  "password-rules": Rules,
  "count-ring": Count,
  tags: Tags,
  reveal: Reveal,
  "auto-grow": Grow,
  clear: Clear,
  suggest: Suggest,
};
