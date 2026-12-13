/* ============================================================
   한글 로마자 변환 엔진: 국어의 로마자 표기법 (문화체육관광부 고시 제2014-42호)

   - 일반(general): 발음대로 적는다. 연음 · 자음 동화(비음화·유음화) · 구개음화 ·
     ㅎ 축약을 반영하고 된소리되기는 반영하지 않는다 (제3장 제1항).
     체언으로 보고 ㄱ·ㄷ·ㅂ 뒤의 ㅎ 은 밝혀 적는다 (제1항 [붙임], 묵호 Mukho).
   - 인명(name): 성과 이름을 띄어 쓰고, 이름 안의 음운 변화는 반영하지 않는다 (제4항).
   - 주소(address): 도·시·군·구·읍·면·리·동·가 앞에 붙임표를 넣고,
     붙임표 앞뒤의 음운 변화는 반영하지 않는다 (제5항). 시·군·읍은 생략할 수 있다.

   형태소 정보가 필요한 규칙(ㄴ 첨가 · 사전에 따른 예외 발음 · 용언의 ㅎ 축약)은
   글자만으로 판단할 수 없어 반영하지 않는다. 화면 안내·FAQ 에 같은 내용을 적는다.
   ============================================================ */

export type RomanizeMode = "general" | "name" | "address";
export const ROMANIZE_MODES: RomanizeMode[] = ["general", "name", "address"];

export type RomanizeOptions = {
  /** 고유 명사처럼 단어 첫 글자를 대문자로 (제3항). 인명·주소는 항상 켠다. */
  capitalize?: boolean;
  /** 발음 혼동 우려가 있는 음절 사이에 붙임표 (제2항: Jung-ang, Ban-gudae) */
  hyphenAmbiguous?: boolean;
  /** 주소: 시·군·읍 생략 (제5항 [붙임]) */
  omitSiGunEup?: boolean;
};

const CHO = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ";
const JUNG = ["ㅏ", "ㅐ", "ㅑ", "ㅒ", "ㅓ", "ㅔ", "ㅕ", "ㅖ", "ㅗ", "ㅘ", "ㅙ", "ㅚ", "ㅛ", "ㅜ", "ㅝ", "ㅞ", "ㅟ", "ㅠ", "ㅡ", "ㅢ", "ㅣ"];
const JONG = ["", "ㄱ", "ㄲ", "ㄳ", "ㄴ", "ㄵ", "ㄶ", "ㄷ", "ㄹ", "ㄺ", "ㄻ", "ㄼ", "ㄽ", "ㄾ", "ㄿ", "ㅀ", "ㅁ", "ㅂ", "ㅄ", "ㅅ", "ㅆ", "ㅇ", "ㅈ", "ㅊ", "ㅋ", "ㅌ", "ㅍ", "ㅎ"];

const VOWEL_ROMAN: Record<string, string> = {
  ㅏ: "a", ㅐ: "ae", ㅑ: "ya", ㅒ: "yae", ㅓ: "eo", ㅔ: "e", ㅕ: "yeo", ㅖ: "ye",
  ㅗ: "o", ㅘ: "wa", ㅙ: "wae", ㅚ: "oe", ㅛ: "yo", ㅜ: "u", ㅝ: "wo", ㅞ: "we",
  ㅟ: "wi", ㅠ: "yu", ㅡ: "eu", ㅢ: "ui", ㅣ: "i",
};

const ONSET_ROMAN: Record<string, string> = {
  ㄱ: "g", ㄲ: "kk", ㄴ: "n", ㄷ: "d", ㄸ: "tt", ㄹ: "r", ㅁ: "m", ㅂ: "b", ㅃ: "pp",
  ㅅ: "s", ㅆ: "ss", ㅇ: "", ㅈ: "j", ㅉ: "jj", ㅊ: "ch", ㅋ: "k", ㅌ: "t", ㅍ: "p", ㅎ: "h",
};

/** 받침 대표음 (제2장 [붙임 1]: 자음 앞·어말의 ㄱ·ㄷ·ㅂ 은 k·t·p) */
const CODA_REP: Record<string, string> = {
  "": "", ㄱ: "ㄱ", ㄲ: "ㄱ", ㅋ: "ㄱ", ㄳ: "ㄱ", ㄺ: "ㄱ",
  ㄴ: "ㄴ", ㄵ: "ㄴ", ㄶ: "ㄴ",
  ㄷ: "ㄷ", ㅅ: "ㄷ", ㅆ: "ㄷ", ㅈ: "ㄷ", ㅊ: "ㄷ", ㅌ: "ㄷ", ㅎ: "ㄷ",
  ㄹ: "ㄹ", ㄼ: "ㄹ", ㄽ: "ㄹ", ㄾ: "ㄹ", ㅀ: "ㄹ",
  ㅁ: "ㅁ", ㄻ: "ㅁ",
  ㅂ: "ㅂ", ㅍ: "ㅂ", ㅄ: "ㅂ", ㄿ: "ㅂ",
  ㅇ: "ㅇ",
};
const CODA_ROMAN: Record<string, string> = { "": "", ㄱ: "k", ㄴ: "n", ㄷ: "t", ㄹ: "l", ㅁ: "m", ㅂ: "p", ㅇ: "ng" };

/** 겹받침 + 모음: 앞 자음은 남고 뒤 자음이 넘어간다 (닭이 → 달기) */
const SPLIT: Record<string, [string, string]> = {
  ㄳ: ["ㄱ", "ㅅ"], ㄵ: ["ㄴ", "ㅈ"], ㄺ: ["ㄹ", "ㄱ"], ㄻ: ["ㄹ", "ㅁ"], ㄼ: ["ㄹ", "ㅂ"],
  ㄽ: ["ㄹ", "ㅅ"], ㄾ: ["ㄹ", "ㅌ"], ㄿ: ["ㄹ", "ㅍ"], ㅄ: ["ㅂ", "ㅅ"],
};

/** 세 음절 이상 단어 끝의 이 음절은 앞말에 붙는 말(路·量·欄·論·料)로 보고 ㄴ+ㄹ 을 ㄴㄴ 으로 읽는다 (신문로 [신문노]) */
const NN_SUFFIX = new Set(["로", "량", "란", "론", "료"]);

const NASAL: Record<string, string> = { ㄱ: "ㅇ", ㄷ: "ㄴ", ㅂ: "ㅁ" };
const ASPIRATE: Record<string, string> = { ㄱ: "ㅋ", ㄷ: "ㅌ", ㅈ: "ㅊ" };

type Syl = { on: string; v: string; co: string };

const H_START = 0xac00;
const H_END = 0xd7a3;

export function isHangulSyllable(ch: string): boolean {
  const c = ch.charCodeAt(0);
  return c >= H_START && c <= H_END;
}

function decompose(ch: string): Syl {
  const i = ch.charCodeAt(0) - H_START;
  return { on: CHO[Math.floor(i / 588)], v: JUNG[Math.floor((i % 588) / 28)], co: JONG[i % 28] };
}

/** 두 음절 경계에 표기법 제3장 제1항의 음운 변화를 적용한다 (a 의 받침, b 의 초성을 바꾼다). */
function applyBoundary(a: Syl, b: Syl, suffixNn = false): void {
  const c = a.co;
  if (!c) return;

  // 1) 모음으로 시작하는 음절 앞: 연음
  if (b.on === "ㅇ") {
    if (c === "ㅇ") return;
    if (c === "ㅎ") { a.co = ""; return; } // 좋아 → 조아
    if (c === "ㄶ") { a.co = ""; b.on = "ㄴ"; return; } // 않아 → 아나
    if (c === "ㅀ") { a.co = ""; b.on = "ㄹ"; return; } // 싫어 → 시러
    let moved: string;
    if (SPLIT[c]) { a.co = SPLIT[c][0]; moved = SPLIT[c][1]; }
    else { a.co = ""; moved = c; }
    // 구개음화: ㄷ·ㅌ + 이 → 지·치 (해돋이 haedoji, 같이 gachi)
    if (b.v === "ㅣ" && moved === "ㄷ") moved = "ㅈ";
    else if (b.v === "ㅣ" && moved === "ㅌ") moved = "ㅊ";
    b.on = moved;
    return;
  }

  // 2) ㅎ 받침 + ㄱ·ㄷ·ㅈ → ㅋ·ㅌ·ㅊ (좋고 joko, 놓다 nota, 많고 manko, 싫다 silta)
  if (c === "ㅎ" || c === "ㄶ" || c === "ㅀ") {
    const rest = c === "ㅎ" ? "" : c === "ㄶ" ? "ㄴ" : "ㄹ";
    if (ASPIRATE[b.on]) { a.co = rest; b.on = ASPIRATE[b.on]; return; }
    if (b.on === "ㅅ" || b.on === "ㅎ") { a.co = rest; return; } // 좋소 → 조소 (된소리 미반영)
    if (b.on === "ㄴ") {
      if (c === "ㅀ") { a.co = "ㄹ"; b.on = "ㄹ"; return; } // 싫니 → 실리
      a.co = "ㄴ"; return; // 놓는 → 논는, 않는 → 안는
    }
    a.co = rest || "ㄷ";
  }

  // 3) ㄺ + ㄱ → ㄹ (맑게 → 말게, 된소리 미반영)
  if (a.co === "ㄺ" && b.on === "ㄱ") { a.co = "ㄹ"; return; }

  const rep = CODA_REP[a.co] ?? a.co;
  a.co = rep;

  // 4) ㅎ 으로 시작하는 음절: 체언으로 보고 ㅎ 을 밝혀 적는다 (묵호 Mukho, 집현전 Jiphyeonjeon)
  if (b.on === "ㅎ") return;

  // 5) 유음화 · 비음화
  if (b.on === "ㄹ") {
    if (rep === "ㄴ" && suffixNn) { b.on = "ㄴ"; return; } // 신문로 Sinmunno, 생산량 → 생산냥
    if (rep === "ㄴ" || rep === "ㄹ") { a.co = "ㄹ"; return; } // 신라 Silla, 물레 mulle
    b.on = "ㄴ"; // 종로 Jongno, 독립 → 독닙
    if (NASAL[rep]) a.co = NASAL[rep]; // → 동닙 dongnip, 왕십리 Wangsimni
    return;
  }
  if (b.on === "ㄴ" || b.on === "ㅁ") {
    if (rep === "ㄹ" && b.on === "ㄴ") { b.on = "ㄹ"; return; } // 별내 Byeollae
    if (NASAL[rep]) a.co = NASAL[rep]; // 백마 Baengma, 신문로 Sinmunno
  }
}

/** 낱자로 된 음절을 로마자 조각(초성·모음·받침)으로 바꾼다. */
function syllableParts(s: Syl, prevCoda: string): { on: string; v: string; co: string } {
  let on = ONSET_ROMAN[s.on] ?? "";
  // ㄹㄹ 은 ll (제2장 [붙임 2])
  if (s.on === "ㄹ" && prevCoda === "ㄹ") on = "l";
  const co = CODA_ROMAN[CODA_REP[s.co] ?? s.co] ?? "";
  return { on, v: VOWEL_ROMAN[s.v], co };
}

const VOWEL_CHARS = new Set(["a", "e", "i", "o", "u", "w", "y"]);
/** 앞 음절의 끝 모음과 뒤 음절의 첫 모음이 붙어 다른 모음 표기로 읽히는 쌍 (세운 seun, 해운대 haeun) */
const VOWEL_CLASH = new Set(["ae", "eo", "eu", "oe", "ui"]);

/** 발음 혼동 우려가 있는 경계인가 (제2항: Jung-ang, Ban-gudae, Se-un, Hae-undae) */
function ambiguous(prev: string, next: string, prevCo: string): boolean {
  if (!prev || !next) return false;
  const first = next[0];
  if (prevCo === "n" && first === "g") return true; // 반구 bangu → ban-gu / bang-u
  if (prevCo === "ng" && VOWEL_CHARS.has(first) && first !== "w" && first !== "y") return true; // 중앙 jungang
  if (prevCo === "ng" && (first === "w" || first === "y")) return true;
  if (!prevCo && VOWEL_CLASH.has(prev[prev.length - 1] + first)) return true;
  return false;
}

/** 한글 음절 배열 하나를 로마자로. phonetic=false 면 음절마다 따로 적는다(인명 이름). */
function romanizeSyllables(chars: string[], phonetic: boolean, hyphen: "none" | "ambiguous" | "all"): string {
  const syls = chars.map(decompose);
  if (phonetic) {
    for (let i = 0; i < syls.length - 1; i++) {
      const suffixNn = syls.length >= 3 && i === syls.length - 2 && NN_SUFFIX.has(chars[i + 1]);
      applyBoundary(syls[i], syls[i + 1], suffixNn);
    }
  }
  let out = "";
  let prevCoda = "";
  let prevCoRoman = "";
  let prevStr = "";
  syls.forEach((s, i) => {
    const p = syllableParts(s, prevCoda);
    const str = p.on + p.v + p.co;
    if (i > 0) {
      if (hyphen === "all" || (hyphen === "ambiguous" && ambiguous(prevStr, str, prevCoRoman))) out += "-";
    }
    out += str;
    prevCoda = CODA_REP[s.co] ?? s.co;
    prevCoRoman = p.co;
    prevStr = str;
  });
  return out;
}

function cap(s: string): string {
  return s ? s[0].toUpperCase() + s.slice(1) : s;
}

/** 텍스트에서 한글 음절 덩어리만 바꾸고 나머지(공백·숫자·문장부호·영문)는 그대로 둔다. */
function mapHangulRuns(text: string, fn: (run: string[]) => string): string {
  let out = "";
  let run: string[] = [];
  const flush = () => {
    if (run.length) out += fn(run);
    run = [];
  };
  for (const ch of Array.from(text)) {
    if (isHangulSyllable(ch)) run.push(ch);
    else { flush(); out += ch; }
  }
  flush();
  return out;
}

/* ---------------- 일반 ---------------- */

export function romanizeGeneral(text: string, opts: RomanizeOptions = {}): string {
  const hyphen = opts.hyphenAmbiguous ? "ambiguous" : "none";
  // 단어 첫 글자 대문자: 공백 다음에 오는 한글 덩어리만 (문장 중간의 숫자·영문 뒤는 그대로)
  let atWordStart = true;
  let out = "";
  let run: string[] = [];
  const flush = () => {
    if (!run.length) return;
    const r = romanizeSyllables(run, true, hyphen);
    out += opts.capitalize && atWordStart ? cap(r) : r;
    atWordStart = false;
    run = [];
  };
  for (const ch of Array.from(text)) {
    if (isHangulSyllable(ch)) { run.push(ch); continue; }
    flush();
    out += ch;
    atWordStart = /\s/.test(ch);
  }
  flush();
  return out;
}

/* ---------------- 인명 ---------------- */

/** 두 글자 성 (이름이 세 글자 이상일 때만 성으로 본다) */
const DOUBLE_SURNAMES = ["남궁", "황보", "제갈", "선우", "독고", "사공", "서문", "동방"];

/** 여권 등에서 흔히 쓰는 성 표기 예 (표기법은 성의 표기를 따로 정한다고만 두었다: 제4항 [붙임 2]) */
export const SURNAME_COMMON: Record<string, string[]> = {
  김: ["Kim"], 이: ["Lee", "Yi", "Rhee"], 박: ["Park"], 최: ["Choi"], 정: ["Jung", "Jeong", "Chung"],
  강: ["Kang"], 조: ["Cho", "Jo"], 윤: ["Yoon", "Yun"], 장: ["Jang", "Chang"], 임: ["Lim", "Im"],
  한: ["Han"], 오: ["Oh"], 서: ["Seo", "Suh"], 신: ["Shin"], 권: ["Kwon"], 황: ["Hwang"],
  안: ["Ahn"], 송: ["Song"], 류: ["Ryu", "Yoo"], 유: ["Yoo", "Yu"], 전: ["Jeon", "Jun"],
  홍: ["Hong"], 고: ["Ko", "Go"], 문: ["Moon"], 양: ["Yang"], 손: ["Son", "Sohn"],
  배: ["Bae"], 백: ["Baek", "Paik"], 허: ["Heo", "Huh"], 남: ["Nam"], 노: ["Noh", "Roh"],
  하: ["Ha"], 곽: ["Kwak"], 성: ["Sung", "Seong"], 차: ["Cha"], 주: ["Joo", "Ju"], 우: ["Woo"],
  구: ["Koo", "Gu"], 민: ["Min"], 진: ["Jin"], 지: ["Ji"], 엄: ["Um", "Eom"], 채: ["Chae"],
  원: ["Won"], 천: ["Cheon", "Chun"], 방: ["Bang"], 공: ["Kong"], 현: ["Hyun"], 변: ["Byun"],
  길: ["Gil", "Kil"], 남궁: ["Namkoong", "Namgoong"], 선우: ["Sunwoo"], 제갈: ["Jegal"],
};

export type NameResult = {
  /** 입력한 이름 (한글) */
  source: string;
  surname: string;
  given: string;
  /** 표기법대로: 성 + 띄어쓰기 + 이름 붙여 씀 (Hong Gildong) */
  standard: string;
  /** 이름 음절 사이 붙임표 허용 표기 (Hong Gil-dong) */
  hyphenated: string;
  /** 성의 로마자 (표기표 그대로) */
  surnameRoman: string;
  /** 흔히 쓰는 성 표기 예 */
  surnameCommon: string[];
};

/** 이름 한 개(한글만)를 성 · 이름으로 나눈다. 공백이 있으면 앞 덩어리가 성이다. */
function splitName(raw: string): { surname: string; given: string } | null {
  const parts = raw.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return null;
  if (parts.length >= 2) return { surname: parts[0], given: parts.slice(1).join("") };
  const w = parts[0];
  if (w.length >= 3 && DOUBLE_SURNAMES.includes(w.slice(0, 2))) return { surname: w.slice(0, 2), given: w.slice(2) };
  return { surname: w.slice(0, 1), given: w.slice(1) };
}

export function romanizeName(raw: string): NameResult | null {
  const clean = Array.from(raw).filter((ch) => isHangulSyllable(ch) || /\s/.test(ch)).join("").trim();
  const sp = splitName(clean);
  if (!sp || !sp.surname) return null;
  const surnameRoman = cap(romanizeSyllables(Array.from(sp.surname), false, "none"));
  const givenChars = Array.from(sp.given);
  const given = givenChars.length ? cap(romanizeSyllables(givenChars, false, "none")) : "";
  const givenH = givenChars.length ? cap(romanizeSyllables(givenChars, false, "all")) : "";
  return {
    source: clean,
    surname: sp.surname,
    given: sp.given,
    surnameRoman,
    standard: given ? `${surnameRoman} ${given}` : surnameRoman,
    hyphenated: givenH ? `${surnameRoman} ${givenH}` : surnameRoman,
    surnameCommon: (SURNAME_COMMON[sp.surname] ?? []).filter((s) => s !== surnameRoman),
  };
}

/** 줄마다 이름 하나 */
export function romanizeNames(text: string): NameResult[] {
  return text
    .split(/\n|,/)
    .map((l) => romanizeName(l))
    .filter((r): r is NameResult => r !== null);
}

/* ---------------- 주소 ---------------- */

const UNIT_ROMAN: Record<string, string> = {
  도: "do", 시: "si", 군: "gun", 구: "gu", 읍: "eup", 면: "myeon", 리: "ri", 동: "dong", 가: "ga",
};
/** 특별시·광역시 등은 앞 이름 + 행정 단위로 본다 (서울특별시 → Seoul-si, 생략 시 Seoul) */
const COMPOUND_UNITS: Array<[string, string]> = [
  ["특별자치시", "시"], ["특별자치도", "도"], ["특별시", "시"], ["광역시", "시"],
];
const OMITTABLE = new Set(["시", "군", "읍"]);

function romanizeAddressToken(token: string, opts: RomanizeOptions): string {
  let base = token;
  let unit = "";
  for (const [suffix, u] of COMPOUND_UNITS) {
    if (base.endsWith(suffix) && base.length > suffix.length) { base = base.slice(0, -suffix.length); unit = u; break; }
  }
  if (!unit) {
    const last = base.slice(-1);
    if (UNIT_ROMAN[last] && base.length >= 2 && isHangulSyllable(last)) { unit = last; base = base.slice(0, -1); }
  }
  const hyphen = opts.hyphenAmbiguous ? "ambiguous" : "none";
  const conv = (s: string) => mapHangulRuns(s, (run) => cap(romanizeSyllables(run, true, hyphen)));
  if (!unit) return conv(token);
  // 봉천1동 → Bongcheon 1-dong (숫자는 단위와 붙는다)
  const m = base.match(/^(.*?)(\d+)$/);
  const name = m ? m[1] : base;
  const num = m ? m[2] : "";
  if (!num && OMITTABLE.has(unit) && opts.omitSiGunEup) return conv(name);
  const head = name ? conv(name) : "";
  const tail = `${num}${num || head ? "-" : ""}${UNIT_ROMAN[unit]}`;
  return head && num ? `${head} ${tail}` : `${head}${tail}`;
}

export function romanizeAddress(text: string, opts: RomanizeOptions = {}): string {
  return text
    .split("\n")
    .map((line) => line.split(/(\s+)/).map((tok) => (/^\s*$/.test(tok) ? tok : romanizeAddressToken(tok, opts))).join(""))
    .join("\n");
}

/* ---------------- 공통 ---------------- */

export function hasHangul(text: string): boolean {
  return Array.from(text).some(isHangulSyllable);
}

export function romanize(text: string, mode: RomanizeMode, opts: RomanizeOptions = {}): string {
  if (mode === "name") return romanizeNames(text).map((r) => r.standard).join("\n");
  if (mode === "address") return romanizeAddress(text, opts);
  return romanizeGeneral(text, opts);
}
