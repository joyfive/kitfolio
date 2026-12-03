"use client";

import { useToastOnChange } from "../lib/toast";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import PageHead from "./PageHead";
import ToolGuide from "./ToolGuide";
import RelatedTools from "./RelatedTools";
import QrToolTabs from "./QrToolTabs";
import { useT, type Dict } from "../lib/i18n";
import { createQrMatrix, type QrErrorLevel, type QrMatrix } from "../lib/qr/createQrMatrix";
import {
  forcesHighEc,
  iconPath,
  SHAPE_ORDER,
  type QrShape,
} from "../lib/qr/qrShapes";
import {
  renderArtCanvas,
  renderArtSvg,
  type ArtOptions,
} from "../lib/qr/art";
import { validateQrOutput } from "../lib/qr/validateQrOutput";
import { normalizeUrl } from "../lib/qr/url";

// 컨트롤 마이크로카피만 로컬 dict. 페이지 콘텐츠(제목·설명·FAQ)는 content.ts.
const DICT: Dict = {
  ko: {
    "g.url": "링크 (URL)",
    "g.urlPh": "https://example.com",
    "g.privacy": "입력한 링크는 이 기기 밖으로 나가지 않고 저장되지도 않습니다. QR 이미지도 이 기기에서 만듭니다.",
    "g.quality": "인식 품질",
    "g.q.M": "일반",
    "g.q.Q": "높음",
    "g.q.H": "최고",
    "g.res": "PNG 해상도",
    "g.shape": "모양",
    "g.s.square": "사각형",
    "g.s.rounded": "라운드",
    "g.s.arch": "아치형",
    "g.s.heart": "하트형",
    "g.ecFixed": "아치형·하트형은 잘 읽히도록 인식 품질이 최고로 고정됩니다.",
    "g.printNote":
      "아치형·하트형은 QR 둘레에 장식을 더하므로 기본 QR보다 조금 크게(약 3cm 이상) 인쇄하세요.",
    "g.fg": "QR 색상",
    "g.bg": "배경 색상",
    "g.png": "PNG 다운로드",
    "g.svg": "SVG 다운로드",
    "g.preview": "QR 코드 미리보기",
    "g.contrast": "색 대비가 낮아 읽히지 않을 수 있습니다.",
    "g.st.ok": "이 기기에서 QR 코드가 읽히는 것을 확인했습니다.",
    "g.st.fail":
      "지금 설정으로는 QR 코드를 읽지 못했습니다. 색 대비를 높이거나 인식 품질을 바꿔 보세요.",
    "g.st.unconfirmed":
      "이 모양과 링크 조합은 이 기기에서 읽히는지 확인하지 못했습니다. 휴대폰 카메라로 직접 읽어 본 뒤 쓰세요.",
  },
  en: {
    "g.url": "Link (URL)",
    "g.urlPh": "https://example.com",
    "g.privacy": "The link you enter stays on this device and is not saved. The QR image is made on this device too.",
    "g.quality": "Recognition quality",
    "g.q.M": "Normal",
    "g.q.Q": "High",
    "g.q.H": "Maximum",
    "g.res": "PNG resolution",
    "g.shape": "Shape",
    "g.s.square": "Square",
    "g.s.rounded": "Rounded",
    "g.s.arch": "Arch",
    "g.s.heart": "Heart",
    "g.ecFixed": "Arch and heart are fixed to Maximum quality so they scan reliably.",
    "g.printNote":
      "Arch and heart add decoration around the QR, so print them a little larger than a plain code (about 3 cm / 1.2 in or more).",
    "g.fg": "QR color",
    "g.bg": "Background color",
    "g.png": "Download PNG",
    "g.svg": "Download SVG",
    "g.preview": "QR code preview",
    "g.contrast": "Low color contrast may reduce scannability.",
    "g.st.ok": "Checked: this QR code reads correctly on this device.",
    "g.st.fail":
      "This QR code could not be read with the current settings. Raise the color contrast or change the recognition quality.",
    "g.st.unconfirmed":
      "Could not confirm that this shape and link scan on this device. Test it with your phone camera before using it.",
  },
};

const LEVELS: QrErrorLevel[] = ["M", "Q", "H"];
const RESOLUTIONS = [512, 1024, 2048] as const;

type GenStatus =
  | "empty"
  | "invalid"
  | "validating"
  | "ok"
  | "unconfirmed"
  | "fail";

/* 상대 휘도 기반 대비비 (WCAG): 낮으면 경고 */
function relLuminance(hex: string): number {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return 0;
  const int = parseInt(m[1], 16);
  const ch = [(int >> 16) & 255, (int >> 8) & 255, int & 255].map((v) => {
    const u = v / 255;
    return u <= 0.03928 ? u / 12.92 : ((u + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
}
function contrastRatio(a: string, b: string): number {
  const la = relLuminance(a);
  const lb = relLuminance(b);
  const hi = Math.max(la, lb);
  const lo = Math.min(la, lb);
  return (hi + 0.05) / (lo + 0.05);
}

function isHex6(v: string): boolean {
  return /^#[0-9a-fA-F]{6}$/.test(v);
}

/** 모양 미리보기 아이콘: 실루엣 지오메트리 재사용 (아치형·하트형도 정확) */
function ShapeIcon({ shape }: { shape: QrShape }) {
  return (
    <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden focusable="false">
      <path d={iconPath(shape, 3, 3, 14)} fill="currentColor" />
    </svg>
  );
}

export default function QrCodeGenerator() {
  const t = useT(DICT);

  const [url, setUrl] = useState("");
  const [level, setLevel] = useState<QrErrorLevel>("Q");
  const [resolution, setResolution] = useState<(typeof RESOLUTIONS)[number]>(1024);
  const [shape, setShape] = useState<QrShape>("square");
  const [fg, setFg] = useState("#000000");
  const [bg, setBg] = useState("#FFFFFF");
  const [fgText, setFgText] = useState("#000000");
  const [bgText, setBgText] = useState("#FFFFFF");

  const [status, setStatus] = useState<GenStatus>("empty");
  const previewRef = useRef<HTMLCanvasElement>(null);
  const matrixRef = useRef<QrMatrix | null>(null);
  const normalizedRef = useRef<string | null>(null);
  const runToken = useRef(0);

  const opts: ArtOptions = useMemo(() => ({ fg, bg }), [fg, bg]);

  const ecFixed = forcesHighEc(shape);
  const ecLevel: QrErrorLevel = ecFixed ? "H" : level;

  const lowContrast = useMemo(() => contrastRatio(fg, bg) < 3, [fg, bg]);
  // 색 대비 경고와 인식 검증 결과는 화면에 그리지 않고 토스트로 알린다
  useToastOnChange(lowContrast ? t("g.contrast") : null, "warning");
  useToastOnChange(status === "ok" ? t("g.st.ok") : null, "success");
  useToastOnChange(status === "unconfirmed" ? t("g.st.unconfirmed") : null, "warning");
  useToastOnChange(status === "fail" ? t("g.st.fail") : null, "error");

  // URL·모양·색상·품질 변경 시 debounce 후 생성 + 자체 판독 검증
  useEffect(() => {
    const token = ++runToken.current;
    const timer = setTimeout(async () => {
      const trimmed = url.trim();
      if (!trimmed) {
        matrixRef.current = null;
        normalizedRef.current = null;
        setStatus("empty");
        return;
      }
      const normalized = normalizeUrl(trimmed);
      if (!normalized) {
        matrixRef.current = null;
        normalizedRef.current = null;
        setStatus("invalid");
        return;
      }
      setStatus("validating");
      try {
        const matrix = await createQrMatrix(normalized, ecLevel);
        if (token !== runToken.current) return;
        matrixRef.current = matrix;
        normalizedRef.current = normalized;
        // 미리보기 렌더 (CSS 로 축소)
        if (previewRef.current) {
          renderArtCanvas(previewRef.current, matrix, shape, opts, 512);
        }
        const ok = await validateQrOutput(matrix, shape, opts, normalized);
        if (token !== runToken.current) return;
        // 감성 코드(장식)는 ZXing 이 보수적이라 오탐이 잦다 → 차단 대신 권고.
        // 사각형·라운드은 ZXing 이 정확하므로 실패 시 하드 차단 유지.
        setStatus(ok ? "ok" : ecFixed ? "unconfirmed" : "fail");
      } catch {
        if (token !== runToken.current) return;
        matrixRef.current = null;
        setStatus("fail");
      }
    }, 260);
    return () => clearTimeout(timer);
  }, [url, ecLevel, shape, opts]);

  const canDownload =
    (status === "ok" || status === "unconfirmed") && matrixRef.current !== null;

  const triggerDownload = useCallback((href: string, filename: string) => {
    const a = document.createElement("a");
    a.href = href;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }, []);

  const downloadPng = useCallback(() => {
    const matrix = matrixRef.current;
    if (!matrix || (status !== "ok" && status !== "unconfirmed")) return;
    const canvas = document.createElement("canvas");
    renderArtCanvas(canvas, matrix, shape, opts, resolution);
    canvas.toBlob((blob) => {
      if (!blob) return;
      const href = URL.createObjectURL(blob);
      triggerDownload(href, "kitfolio-qr-code.png");
      setTimeout(() => URL.revokeObjectURL(href), 1000);
    }, "image/png");
  }, [status, resolution, shape, opts, triggerDownload]);

  const downloadSvg = useCallback(() => {
    const matrix = matrixRef.current;
    if (!matrix || (status !== "ok" && status !== "unconfirmed")) return;
    const svg = renderArtSvg(matrix, shape, opts);
    const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
    const href = URL.createObjectURL(blob);
    triggerDownload(href, "kitfolio-qr-code.svg");
    setTimeout(() => URL.revokeObjectURL(href), 1000);
  }, [status, shape, opts, triggerDownload]);

  function onFgText(v: string) {
    let next = v.trim();
    if (next && !next.startsWith("#")) next = "#" + next;
    setFgText(next);
    if (isHex6(next)) setFg(next);
  }
  function onBgText(v: string) {
    let next = v.trim();
    if (next && !next.startsWith("#")) next = "#" + next;
    setBgText(next);
    if (isHex6(next)) setBg(next);
  }

  const showPreview =
    status === "ok" ||
    status === "unconfirmed" ||
    status === "fail" ||
    status === "validating";

  return (
    <>
      <PageHead slug="qr-code-generator" />
      <QrToolTabs active="generator" />

      <div className="qr-gen-work">
        {/* 입력: 링크 + 설정 */}
        <div className="qr-panel">
          <div className="qr-panel-inner">
            {/* URL */}
            <div className="field-group">
              <label className="field-label" htmlFor="qr-url">
                {t("g.url")}
              </label>
              <input
                id="qr-url"
                className="qr-url-in"
                type="url"
                inputMode="url"
                maxLength={2048}
                placeholder={t("g.urlPh")}
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                autoComplete="off"
                spellCheck={false}
              />
              <p className="privacy">
                <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                  <path d="M8 1.5l5 2v3.5c0 3-2.1 5.4-5 6.5-2.9-1.1-5-3.5-5-6.5V3.5z" />
                  <path d="M6 8l1.5 1.5L10.5 6.5" />
                </svg>
                <span>{t("g.privacy")}</span>
              </p>
            </div>

            {/* 인식 품질 (감성 코드는 H 고정) */}
            <div className="field-group">
              <span className="field-label">{t("g.quality")}</span>
              <div
                className={"type-seg" + (ecFixed ? " is-locked" : "")}
                role="group"
                aria-label={t("g.quality")}
              >
                {LEVELS.map((lv) => {
                  const active = ecFixed ? lv === "H" : level === lv;
                  return (
                    <button
                      key={lv}
                      type="button"
                      className={active ? "is-active" : ""}
                      aria-pressed={active}
                      disabled={ecFixed}
                      onClick={() => setLevel(lv)}
                    >
                      {t("g.q." + lv)}
                    </button>
                  );
                })}
              </div>
              {ecFixed && <p className="qr-note">{t("g.ecFixed")}</p>}
            </div>

            {/* PNG 해상도 */}
            <div className="field-group">
              <span className="field-label">{t("g.res")}</span>
              <div className="type-seg" role="group" aria-label={t("g.res")}>
                {RESOLUTIONS.map((r) => (
                  <button
                    key={r}
                    type="button"
                    className={resolution === r ? "is-active" : ""}
                    aria-pressed={resolution === r}
                    onClick={() => setResolution(r)}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>

            {/* QR 전체 모양 (실루엣) */}
            <div className="field-group">
              <span className="field-label">{t("g.shape")}</span>
              <div className="qr-shapes" role="group" aria-label={t("g.shape")}>
                {SHAPE_ORDER.map((sh) => (
                  <button
                    key={sh}
                    type="button"
                    className={"qr-shape" + (shape === sh ? " is-active" : "")}
                    aria-pressed={shape === sh}
                    onClick={() => setShape(sh)}
                  >
                    <ShapeIcon shape={sh} />
                    <span>{t("g.s." + sh)}</span>
                  </button>
                ))}
              </div>
              {ecFixed && <p className="qr-note">{t("g.printNote")}</p>}
            </div>

            {/* 색상 */}
            <div className="qr-colors">
              <div className="field-group">
                <label className="field-label" htmlFor="qr-fg-hex">
                  {t("g.fg")}
                </label>
                <div className="qr-color-row">
                  <span className="swatch" style={{ background: fg }}>
                    <input
                      type="color"
                      aria-label={t("g.fg")}
                      value={isHex6(fg) ? fg : "#000000"}
                      onChange={(e) => {
                        setFg(e.target.value);
                        setFgText(e.target.value.toUpperCase());
                      }}
                    />
                  </span>
                  <input
                    id="qr-fg-hex"
                    className="hex-in"
                    type="text"
                    maxLength={7}
                    value={fgText.toUpperCase()}
                    onChange={(e) => onFgText(e.target.value)}
                  />
                </div>
              </div>
              <div className="field-group">
                <label className="field-label" htmlFor="qr-bg-hex">
                  {t("g.bg")}
                </label>
                <div className="qr-color-row">
                  <span className="swatch" style={{ background: bg }}>
                    <input
                      type="color"
                      aria-label={t("g.bg")}
                      value={isHex6(bg) ? bg : "#FFFFFF"}
                      onChange={(e) => {
                        setBg(e.target.value);
                        setBgText(e.target.value.toUpperCase());
                      }}
                    />
                  </span>
                  <input
                    id="qr-bg-hex"
                    className="hex-in"
                    type="text"
                    maxLength={7}
                    value={bgText.toUpperCase()}
                    onChange={(e) => onBgText(e.target.value)}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 미리보기 + 검증 + 다운로드 */}
        <div className="qr-preview">
          <div className="qr-canvas-wrap">
            {showPreview ? (
              <canvas
                ref={previewRef}
                className="qr-canvas"
                role="img"
                aria-label={t("g.preview")}
              />
            ) : (
              <div className="qr-canvas-empty" aria-hidden>
                <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="6" y="6" width="14" height="14" rx="2" />
                  <rect x="28" y="6" width="14" height="14" rx="2" />
                  <rect x="6" y="28" width="14" height="14" rx="2" />
                  <path d="M28 28h6M40 28v6M28 40h6M40 34v8" strokeLinecap="round" />
                </svg>
              </div>
            )}
          </div>

          <div className="qr-dl">
            <button
              type="button"
              className="btn btn-primary"
              disabled={!canDownload}
              onClick={downloadPng}
            >
              {t("g.png")}
            </button>
            <button
              type="button"
              className="btn btn-outline"
              disabled={!canDownload}
              onClick={downloadSvg}
            >
              {t("g.svg")}
            </button>
          </div>
        </div>
      </div>

      <ToolGuide slug="qr-code-generator" />
      <RelatedTools slug="qr-code-generator" />
    </>
  );
}
