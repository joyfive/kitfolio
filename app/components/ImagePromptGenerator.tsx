"use client";

import { useState } from "react";
import Link from "next/link";
import PageHead from "./PageHead";
import ToolGuide from "./ToolGuide";
import RelatedTools from "./RelatedTools";
import { useLang, useT, type Dict } from "../lib/i18n";
import { copyText } from "../lib/clipboard";
import { localizedHref } from "../lib/content";
import {
  COMPOSITIONS,
  COMPOSITION_IDS,
  PRESETS,
  RATIOS,
  RATIO_IDS,
  buildPrompt,
  checklist,
  followUps,
  normalizeHex,
  presetOf,
  ratioLabel,
  type CompositionId,
  type PromptInput,
  type PromptLang,
  type RatioId,
} from "../lib/imageprompt/build";

const SLUG = "image-prompt-generator";

// 컨트롤 마이크로카피만 로컬 dict. 페이지 콘텐츠는 content.ts 레지스트리.
const DICT: Dict = {
  ko: {
    "ip.inputHead": "프롬프트 재료",
    "ip.preset": "용도",
    "ip.subject": "주제",
    "ip.subjectHint": "무엇을 그릴지 한 문장으로 쓰세요.",
    "ip.privacy": "입력한 내용은 이 기기 밖으로 나가지 않고 저장되지도 않습니다.",
    "ip.purpose": "사용처",
    "ip.audience": "보는 사람",
    "ip.style": "스타일",
    "ip.composition": "구도",
    "ip.ratio": "비율",
    "ip.colors": "색 (HEX, 최대 3개)",
    "ip.colorN": "색",
    "ip.text": "넣을 문구",
    "ip.textPh": "비우면 글자 없이 만듭니다. 줄마다 한 문구.",
    "ip.reference": "참고 이미지를 함께 첨부할게요",
    "ip.avoid": "피할 것",
    "ip.avoidPh": "예) 사람 손, 얼음",
    "ip.outLang": "프롬프트 언어",
    "ip.result": "완성 프롬프트",
    "ip.copy": "복사",
    "ip.empty": "주제를 입력하면 이미지 생성 AI에 붙여 넣을 프롬프트가 여기에 나옵니다.",
    "ip.follow": "수정 요청",
    "ip.followHint": "첫 결과에서 한두 가지만 바꿀 때 이어서 붙여 넣으세요. [대괄호]는 바꿔 쓰세요.",
    "ip.checks": "생성 후 확인할 것",
    "ip.next": "다음 단계",
    "ip.nextSize": "사진 크기 조절·자르기로 {size}에 맞추기",
    "ip.nextOg": "OG 미리보기 테스트로 공유 카드 확인",
    "ip.nextContrast": "명도대비 검사기로 글자색 확인",
    "ip.nextCompress": "사진 용량 줄이기로 올리기 전 용량 줄이기",
  },
  en: {
    "ip.inputHead": "Prompt ingredients",
    "ip.preset": "Use",
    "ip.subject": "Subject",
    "ip.subjectHint": "Describe what to draw in one sentence.",
    "ip.privacy": "What you enter stays on this device and is not saved.",
    "ip.purpose": "Used for",
    "ip.audience": "Audience",
    "ip.style": "Style",
    "ip.composition": "Composition",
    "ip.ratio": "Aspect ratio",
    "ip.colors": "Colors (HEX, up to 3)",
    "ip.colorN": "Color",
    "ip.text": "Text to include",
    "ip.textPh": "Leave empty for no text. One line per phrase.",
    "ip.reference": "I will attach a reference image",
    "ip.avoid": "Avoid",
    "ip.avoidPh": "e.g. hands, ice cubes",
    "ip.outLang": "Prompt language",
    "ip.result": "Your prompt",
    "ip.copy": "Copy",
    "ip.empty": "Enter a subject and the prompt to paste into an image AI appears here.",
    "ip.follow": "Follow-up edits",
    "ip.followHint": "Paste one after the first result to change one or two things. Replace the [brackets].",
    "ip.checks": "Check after generating",
    "ip.next": "Next steps",
    "ip.nextSize": "Fit it to {size} with Resize and Crop Image",
    "ip.nextOg": "Check the share card in the Open Graph Preview Tester",
    "ip.nextContrast": "Check text color in the Color Contrast Checker",
    "ip.nextCompress": "Shrink the file with Compress Image before uploading",
  },
};

function CopyIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <rect x="4" y="4" width="8.5" height="10" rx="1.5" />
      <path d="M3.5 12H3a1 1 0 01-1-1V3a1 1 0 011-1h8a1 1 0 011 1v.5" />
    </svg>
  );
}

export default function ImagePromptGenerator() {
  const { lang } = useLang();
  const t = useT(DICT);

  const first = PRESETS[0];
  const [preset, setPreset] = useState(first.id);
  const [subject, setSubject] = useState(first.sample.subject[lang]);
  const [purpose, setPurpose] = useState(first.sample.purpose[lang]);
  const [audience, setAudience] = useState("");
  const [style, setStyle] = useState(first.styles[0].id);
  const [composition, setComposition] = useState<CompositionId>(first.composition);
  const [ratio, setRatio] = useState<RatioId>(first.ratio);
  const [colors, setColors] = useState<string[]>(["", "", ""]);
  const [text, setText] = useState("");
  const [reference, setReference] = useState(true);
  const [avoid, setAvoid] = useState("");
  const [outLang, setOutLang] = useState<PromptLang>(lang);

  const p = presetOf(preset);

  // 용도를 바꾸면 그 용도의 기본 스타일·구도·비율로 맞춘다.
  // 주제·사용처는 이전 용도의 예시 그대로일 때만 새 예시로 바꾸고, 직접 쓴 값은 둔다.
  function pickPreset(id: string) {
    const next = presetOf(id);
    if (subject === p.sample.subject[lang]) setSubject(next.sample.subject[lang]);
    if (purpose === p.sample.purpose[lang]) setPurpose(next.sample.purpose[lang]);
    setPreset(next.id);
    setStyle(next.styles[0].id);
    setComposition(next.composition);
    setRatio(next.ratio);
  }

  const input: PromptInput = { preset, subject, purpose, audience, style, composition, colors, ratio, text, reference, avoid };
  // 문자열 조립뿐이라 렌더마다 다시 계산해도 가볍다
  const prompt = buildPrompt(input, outLang);
  const edits = prompt ? followUps(input, outLang) : [];
  const checks = prompt ? checklist(input, lang) : [];

  const r = RATIOS[ratio];
  const hasText = text.trim().length > 0;
  const hasColor = colors.some((c) => normalizeHex(c));
  const next: { href: string; label: string }[] = [
    { href: localizedHref(lang, "/image-resizer-cropper"), label: t("ip.nextSize").replace("{size}", `${r.w}×${r.h}px`) },
  ];
  if (preset === "og") next.push({ href: localizedHref(lang, "/open-graph-preview"), label: t("ip.nextOg") });
  if (hasText && hasColor) next.push({ href: localizedHref(lang, "/color-contrast-checker"), label: t("ip.nextContrast") });
  next.push({ href: localizedHref(lang, "/image-optimizer"), label: t("ip.nextCompress") });

  async function copy(v: string) {
    try {
      await copyText(v);
    } catch {
      /* copyText 가 실패 토스트를 띄운다 */
    }
  }

  function setColor(i: number, v: string) {
    setColors((cur) => cur.map((c, j) => (j === i ? v : c)));
  }

  return (
    <>
      <PageHead slug={SLUG} />

      <div className="ip-work">
        {/* ── 입력 ── */}
        <div className="fw-inputs">
          <div className="fw-inputs-head">
            <span className="lbl">{t("ip.inputHead")}</span>
          </div>

          <div className="fw-form">
            <div className="fw-field">
              <span className="fw-field-lbl" id="ip-preset-lbl">{t("ip.preset")}</span>
              <div className="ip-presets" role="group" aria-labelledby="ip-preset-lbl">
                {PRESETS.map((x) => (
                  <button
                    key={x.id}
                    type="button"
                    className={preset === x.id ? "is-active" : ""}
                    aria-pressed={preset === x.id}
                    onClick={() => pickPreset(x.id)}
                  >
                    {x.label[lang]}
                  </button>
                ))}
              </div>
            </div>

            <label className="fw-field">
              <span className="fw-field-lbl">{t("ip.subject")}</span>
              <textarea
                className="rz-input ip-area"
                rows={2}
                value={subject}
                placeholder={p.sample.subject[lang]}
                onChange={(e) => setSubject(e.target.value)}
              />
            </label>
            {/* 안심 문구: 첫 입력 바로 아래 */}
            <div className="privacy rz-privacy">
              <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                <path d="M8 1.5l5 2v3.5c0 3-2.1 5.4-5 6.5-2.9-1.1-5-3.5-5-6.5V3.5z" />
                <path d="M6 8l1.5 1.5L10.5 6.5" />
              </svg>
              <span>{t("ip.privacy")}</span>
            </div>

            <div className="ip-row">
              <label className="fw-field">
                <span className="fw-field-lbl">{t("ip.purpose")}</span>
                <span className="fw-field-input">
                  <input type="text" value={purpose} placeholder={p.sample.purpose[lang]} onChange={(e) => setPurpose(e.target.value)} />
                </span>
              </label>
              <label className="fw-field">
                <span className="fw-field-lbl">{t("ip.audience")}</span>
                <span className="fw-field-input">
                  <input type="text" value={audience} placeholder={p.sample.audience[lang]} onChange={(e) => setAudience(e.target.value)} />
                </span>
              </label>
            </div>

            <div className="ip-row">
              <label className="fw-field">
                <span className="fw-field-lbl">{t("ip.style")}</span>
                <span className="fw-field-input">
                  <select className="al-select" value={style} onChange={(e) => setStyle(e.target.value)}>
                    {p.styles.map((s) => (
                      <option key={s.id} value={s.id}>{s.label[lang]}</option>
                    ))}
                  </select>
                </span>
              </label>
              <label className="fw-field">
                <span className="fw-field-lbl">{t("ip.composition")}</span>
                <span className="fw-field-input">
                  <select className="al-select" value={composition} onChange={(e) => setComposition(e.target.value as CompositionId)}>
                    {COMPOSITION_IDS.map((c) => (
                      <option key={c} value={c}>{COMPOSITIONS[c].label[lang]}</option>
                    ))}
                  </select>
                </span>
              </label>
            </div>

            <label className="fw-field">
              <span className="fw-field-lbl">{t("ip.ratio")}</span>
              <span className="fw-field-input">
                <select className="al-select" value={ratio} onChange={(e) => setRatio(e.target.value as RatioId)}>
                  {RATIO_IDS.map((id) => (
                    <option key={id} value={id}>{ratioLabel(id, lang)}</option>
                  ))}
                </select>
              </span>
            </label>

            <div className="fw-field">
              <span className="fw-field-lbl">{t("ip.colors")}</span>
              <div className="ip-colors">
                {colors.map((c, i) => {
                  const hex = normalizeHex(c);
                  return (
                    <div className="qr-color-row" key={i}>
                      <span className={`swatch${hex ? "" : " is-empty"}`} style={hex ? { background: hex } : undefined}>
                        <input
                          type="color"
                          aria-label={`${t("ip.colorN")} ${i + 1}`}
                          value={hex ? hex.toLowerCase() : "#000000"}
                          onChange={(e) => setColor(i, e.target.value.toUpperCase())}
                        />
                      </span>
                      <input
                        className="hex-in"
                        type="text"
                        maxLength={7}
                        placeholder="#000000"
                        aria-label={`${t("ip.colorN")} ${i + 1} HEX`}
                        value={c}
                        onChange={(e) => setColor(i, e.target.value)}
                      />
                    </div>
                  );
                })}
              </div>
            </div>

            <label className="fw-field">
              <span className="fw-field-lbl">{t("ip.text")}</span>
              <textarea
                className="rz-input ip-area"
                rows={2}
                value={text}
                placeholder={t("ip.textPh")}
                onChange={(e) => setText(e.target.value)}
              />
            </label>

            <label className="fw-field">
              <span className="fw-field-lbl">{t("ip.avoid")}</span>
              <span className="fw-field-input">
                <input type="text" value={avoid} placeholder={t("ip.avoidPh")} onChange={(e) => setAvoid(e.target.value)} />
              </span>
            </label>

            <div className="fw-checks">
              <label className="fw-check">
                <input type="checkbox" checked={reference} onChange={(e) => setReference(e.target.checked)} />
                <span>{t("ip.reference")}</span>
              </label>
            </div>

            <div className="fw-field">
              <span className="fw-field-lbl">{t("ip.outLang")}</span>
              <div className="seg" role="group" aria-label={t("ip.outLang")}>
                {(["ko", "en"] as const).map((l) => (
                  <button
                    key={l}
                    type="button"
                    className={outLang === l ? "is-active" : ""}
                    aria-pressed={outLang === l}
                    onClick={() => setOutLang(l)}
                  >
                    {l === "ko" ? "한국어" : "English"}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* ── 결과 ── */}
        <div className="fw-results">
          {!prompt ? (
            <div className="sc-placeholder">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                <path d="M4 7h16M4 12h10M4 17h7" />
              </svg>
              <p>{t("ip.empty")}</p>
            </div>
          ) : (
            <>
              <div className="fw-emph-card primary">
                <div className="rz-main-head">
                  <div className="ec-label">{t("ip.result")}</div>
                  <button type="button" className="rz-copy rz-copy-light" onClick={() => copy(prompt)}>
                    <CopyIcon />
                    <span>{t("ip.copy")}</span>
                  </button>
                </div>
                <pre className="ip-out" lang={outLang} aria-live="polite">{prompt}</pre>
              </div>

              <div className="fw-breakdown">
                <h3>{t("ip.follow")}</h3>
                <p className="rz-note ip-note">{t("ip.followHint")}</p>
                {edits.map((e) => (
                  <div className="bd-row rz-row" key={e}>
                    <span className="k ip-edit" lang={outLang}>{e}</span>
                    <button type="button" className="rz-copy" aria-label={`${t("ip.copy")}: ${e}`} onClick={() => copy(e)}>
                      <CopyIcon />
                    </button>
                  </div>
                ))}
              </div>

              <div className="fw-breakdown">
                <h3>{t("ip.checks")}</h3>
                <ul className="ip-checks">
                  {checks.map((c) => (
                    <li key={c}>{c}</li>
                  ))}
                </ul>
              </div>

              <div className="fw-breakdown">
                <h3>{t("ip.next")}</h3>
                <ul className="ip-next">
                  {next.map((n) => (
                    <li key={n.href}>
                      <Link href={n.href}>{n.label} →</Link>
                    </li>
                  ))}
                </ul>
              </div>
            </>
          )}
        </div>
      </div>

      <ToolGuide slug={SLUG} />
      <RelatedTools slug={SLUG} />
    </>
  );
}
