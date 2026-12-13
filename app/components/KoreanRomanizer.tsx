"use client";

import { useMemo, useState } from "react";
import PageHead from "./PageHead";
import ToolGuide from "./ToolGuide";
import RelatedTools from "./RelatedTools";
import { useT, type Dict } from "../lib/i18n";
import { copyText } from "../lib/clipboard";
import {
  ROMANIZE_MODES,
  hasHangul,
  romanizeAddress,
  romanizeGeneral,
  romanizeNames,
  type RomanizeMode,
} from "../lib/romanize/romanize";

const SLUG = "korean-romanizer";

// 컨트롤 마이크로카피만 로컬 dict. 페이지 콘텐츠는 content.ts 레지스트리.
const DICT: Dict = {
  ko: {
    "rz.inputHead": "한글 입력",
    "rz.modeLabel": "표기 대상",
    "rz.mode.general": "일반",
    "rz.mode.name": "인명",
    "rz.mode.address": "주소",
    "rz.placeholder.general": "예) 종로 신문로 왕십리",
    "rz.placeholder.name": "예) 홍길동 (줄마다 이름 하나)",
    "rz.placeholder.address": "예) 서울특별시 종로구 청운동",
    "rz.privacy": "입력한 이름과 주소는 이 기기 밖으로 나가지 않고 저장되지도 않습니다.",
    "rz.optLabel": "표기 옵션",
    "rz.optCap": "단어 첫 글자 대문자",
    "rz.optHyphen": "혼동 시 붙임표 (Jung-ang)",
    "rz.optOmit": "시·군·읍 생략",
    "rz.hint.general": "발음 변화(종로 Jongno, 신라 Silla)를 반영하고 된소리는 적지 않습니다. 이름·지명 같은 명사로 보고 바꿉니다.",
    "rz.hint.name": "성과 이름을 띄어 쓰고, 이름 안의 발음 변화는 적지 않습니다. 두 글자 성(남궁·황보 등)은 자동으로 나눕니다. 성과 이름 사이를 띄어 입력해도 됩니다.",
    "rz.hint.address": "도·시·군·구·읍·면·리·동·가 앞에 붙임표를 넣습니다. 도로명(대로·로·길)은 일반 낱말처럼 바뀝니다.",
    "rz.result": "로마자 표기",
    "rz.copy": "복사",
    "rz.empty": "왼쪽에 한글을 입력하면 로마자 표기가 여기에 나옵니다.",
    "rz.words": "낱말별 표기",
    "rz.nameStd": "표기법",
    "rz.nameHyphen": "붙임표",
    "rz.nameCommon": "흔히 쓰는 성 표기",
    "rz.nameNote": "성의 표기는 표기법에 따로 정해지지 않았습니다. 이미 여권이나 가족이 쓰는 표기가 있다면 그 표기를 따르세요.",
  },
  en: {
    "rz.inputHead": "Korean text",
    "rz.modeLabel": "What to convert",
    "rz.mode.general": "General",
    "rz.mode.name": "Name",
    "rz.mode.address": "Address",
    "rz.placeholder.general": "e.g. 종로 신문로 왕십리",
    "rz.placeholder.name": "e.g. 홍길동 (one name per line)",
    "rz.placeholder.address": "e.g. 서울특별시 종로구 청운동",
    "rz.privacy": "The names and addresses you enter stay on this device and are not saved.",
    "rz.optLabel": "Options",
    "rz.optCap": "Capitalize first letter",
    "rz.optHyphen": "Hyphen where ambiguous (Jung-ang)",
    "rz.optOmit": "Drop si, gun and eup",
    "rz.hint.general": "Sound changes (Jongno, Silla) are applied and tensing is not written. Text is treated as nouns such as names and places.",
    "rz.hint.name": "Surname and given name are separated by a space, and sound changes inside the given name are not written. Two-syllable surnames such as 남궁 are split automatically, or put a space after the surname.",
    "rz.hint.address": "A hyphen goes before do, si, gun, gu, eup, myeon, ri, dong and ga. Road names (daero, ro, gil) are converted like ordinary words.",
    "rz.result": "Romanization",
    "rz.copy": "Copy",
    "rz.empty": "Enter Korean text and the romanization appears here.",
    "rz.words": "Word by word",
    "rz.nameStd": "Standard",
    "rz.nameHyphen": "Hyphenated",
    "rz.nameCommon": "Common surname spelling",
    "rz.nameNote": "The standard does not fix surname spellings. If a passport or your family already uses one, keep it.",
  },
};

const SAMPLES: Record<RomanizeMode, string> = {
  general: "종로 신문로 왕십리",
  name: "김민지",
  address: "서울특별시 종로구 청운동",
};

const EXAMPLE_INDEX: Record<RomanizeMode, number> = { general: 0, name: 1, address: 2 };

function CopyIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <rect x="4" y="4" width="8.5" height="10" rx="1.5" />
      <path d="M3.5 12H3a1 1 0 01-1-1V3a1 1 0 011-1h8a1 1 0 011 1v.5" />
    </svg>
  );
}

export default function KoreanRomanizer() {
  const t = useT(DICT);

  const [mode, setMode] = useState<RomanizeMode>("general");
  const [texts, setTexts] = useState<Record<RomanizeMode, string>>(SAMPLES);
  const [capitalize, setCapitalize] = useState(true);
  const [hyphen, setHyphen] = useState(false);
  const [omit, setOmit] = useState(false);

  const text = texts[mode];
  const setText = (v: string) => setTexts((cur) => ({ ...cur, [mode]: v }));

  const names = useMemo(() => (mode === "name" ? romanizeNames(text) : []), [mode, text]);

  const output = useMemo(() => {
    if (!hasHangul(text)) return "";
    if (mode === "name") return names.map((n) => n.standard).join("\n");
    if (mode === "address") return romanizeAddress(text, { hyphenAmbiguous: hyphen, omitSiGunEup: omit });
    return romanizeGeneral(text, { capitalize, hyphenAmbiguous: hyphen });
  }, [mode, text, names, capitalize, hyphen, omit]);

  // 낱말별 표기: 일반·주소에서 한글이 든 낱말만, 중복 없이 최대 12개
  const words = useMemo(() => {
    if (mode === "name" || !output) return [];
    const src = text.split(/\s+/).filter(Boolean);
    const seen = new Set<string>();
    const rows: { ko: string; roman: string }[] = [];
    for (const w of src) {
      if (!hasHangul(w) || seen.has(w)) continue;
      seen.add(w);
      const roman =
        mode === "address"
          ? romanizeAddress(w, { hyphenAmbiguous: hyphen, omitSiGunEup: omit })
          : romanizeGeneral(w, { capitalize, hyphenAmbiguous: hyphen });
      rows.push({ ko: w, roman });
      if (rows.length >= 12) break;
    }
    return rows;
  }, [mode, text, output, capitalize, hyphen, omit]);

  async function copy(v: string) {
    try {
      await copyText(v);
    } catch {
      /* copyText 가 실패 토스트를 띄운다 */
    }
  }

  async function paste() {
    try {
      const tx = await navigator.clipboard.readText();
      setText(text + tx);
    } catch {
      /* ignore */
    }
  }

  return (
    <>
      <PageHead slug={SLUG} />

      <div className="rz-work">
        {/* ── 입력 ── */}
        <div className="fw-inputs">
          <div className="fw-inputs-head">
            <span className="lbl">{t("rz.inputHead")}</span>
            <span className="spacer" />
            <button className="mini-act" type="button" onClick={paste}>
              <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                <rect x="3.5" y="2.5" width="9" height="11" rx="1.5" />
                <path d="M6 2.5V2a1 1 0 011-1h2a1 1 0 011 1v.5" />
              </svg>
              <span>{t("common.paste")}</span>
            </button>
            <button className="mini-act" type="button" onClick={() => setText("")}>
              <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                <path d="M3 4h10M5.5 4V3a1 1 0 011-1h3a1 1 0 011 1v1M6 7v4M10 7v4M4 4l.7 8a1 1 0 001 .9h4.6a1 1 0 001-.9L12 4" />
              </svg>
              <span>{t("common.clear")}</span>
            </button>
          </div>

          <div className="fw-form">
            <div className="fw-field">
              <span className="fw-field-lbl">{t("rz.modeLabel")}</span>
              <div className="seg sc-seg" role="group" aria-label={t("rz.modeLabel")}>
                {ROMANIZE_MODES.map((m) => (
                  <button
                    key={m}
                    type="button"
                    className={mode === m ? "is-active" : ""}
                    aria-pressed={mode === m}
                    onClick={() => setMode(m)}
                  >
                    {t(`rz.mode.${m}`)}
                  </button>
                ))}
              </div>
            </div>

            <div className="fw-field">
              <textarea
                className="rz-input"
                aria-label={t("rz.inputHead")}
                lang="ko"
                spellCheck={false}
                rows={3}
                placeholder={t(`rz.placeholder.${mode}`)}
                value={text}
                onChange={(e) => setText(e.target.value)}
              />
            </div>

            {/* 안심 문구: 이름·주소를 넣는 칸 바로 아래 */}
            <div className="privacy rz-privacy">
              <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                <path d="M8 1.5l5 2v3.5c0 3-2.1 5.4-5 6.5-2.9-1.1-5-3.5-5-6.5V3.5z" />
                <path d="M6 8l1.5 1.5L10.5 6.5" />
              </svg>
              <span>{t("rz.privacy")}</span>
            </div>

            {mode !== "name" ? (
              <div className="fw-field">
                <span className="fw-field-lbl">{t("rz.optLabel")}</span>
                <div className="fw-checks">
                  {mode === "general" ? (
                    <label className="fw-check">
                      <input type="checkbox" checked={capitalize} onChange={(e) => setCapitalize(e.target.checked)} />
                      <span>{t("rz.optCap")}</span>
                    </label>
                  ) : null}
                  <label className="fw-check">
                    <input type="checkbox" checked={hyphen} onChange={(e) => setHyphen(e.target.checked)} />
                    <span>{t("rz.optHyphen")}</span>
                  </label>
                  {mode === "address" ? (
                    <label className="fw-check">
                      <input type="checkbox" checked={omit} onChange={(e) => setOmit(e.target.checked)} />
                      <span>{t("rz.optOmit")}</span>
                    </label>
                  ) : null}
                </div>
              </div>
            ) : null}

            <p className="sv-hint">{t(`rz.hint.${mode}`)}</p>
          </div>
        </div>

        {/* ── 결과 ── */}
        <div className="fw-results">
          {!output ? (
            <div className="sc-placeholder">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                <path d="M4 7h16M4 12h10M4 17h7" />
              </svg>
              <p>{t("rz.empty")}</p>
            </div>
          ) : (
            <>
              <div className="fw-emph-card primary rz-main">
                <div className="rz-main-head">
                  <div className="ec-label">{t("rz.result")}</div>
                  <button type="button" className="rz-copy rz-copy-light" onClick={() => copy(output)}>
                    <CopyIcon />
                    <span>{t("rz.copy")}</span>
                  </button>
                </div>
                <div className={`rz-out${output.length > 48 ? " is-long" : ""}`} lang="ko-Latn" aria-live="polite">
                  {output}
                </div>
              </div>

              {mode === "name" ? (
                <div className="fw-breakdown rz-names">
                  {names.map((n, i) => {
                    const commonFull = n.surnameCommon.map((s) =>
                      n.given ? `${s} ${n.standard.slice(n.surnameRoman.length + 1)}` : s,
                    );
                    const rows: { k: string; v: string }[] = [
                      { k: t("rz.nameStd"), v: n.standard },
                      ...(n.hyphenated !== n.standard ? [{ k: t("rz.nameHyphen"), v: n.hyphenated }] : []),
                      ...commonFull.map((v) => ({ k: t("rz.nameCommon"), v })),
                    ];
                    return (
                      <div className="rz-name" key={`${n.source}-${i}`}>
                        <h3 lang="ko">{n.source}</h3>
                        {rows.map((r) => (
                          <div className="bd-row rz-row" key={r.k + r.v}>
                            <span className="k">{r.k}</span>
                            <span className="v">{r.v}</span>
                            <button type="button" className="rz-copy" aria-label={`${t("rz.copy")}: ${r.v}`} onClick={() => copy(r.v)}>
                              <CopyIcon />
                            </button>
                          </div>
                        ))}
                      </div>
                    );
                  })}
                  <p className="rz-note">{t("rz.nameNote")}</p>
                </div>
              ) : words.length > 1 ? (
                <div className="fw-breakdown">
                  <h3>{t("rz.words")}</h3>
                  {words.map((w) => (
                    <div className="bd-row rz-row" key={w.ko}>
                      <span className="k" lang="ko">{w.ko}</span>
                      <span className="v">{w.roman}</span>
                      <button type="button" className="rz-copy" aria-label={`${t("rz.copy")}: ${w.roman}`} onClick={() => copy(w.roman)}>
                        <CopyIcon />
                      </button>
                    </div>
                  ))}
                </div>
              ) : null}
            </>
          )}
        </div>
      </div>

      <ToolGuide slug={SLUG} exampleIndex={EXAMPLE_INDEX[mode]} />
      <RelatedTools slug={SLUG} />
    </>
  );
}
