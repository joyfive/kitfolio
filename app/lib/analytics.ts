/* ============================================================
   GA4 커스텀 이벤트 (도구 공통).

   경로 (2026-12-20 GTM 이관): trackEvent → window.dataLayer.push →
   GTM 커스텀 이벤트 트리거 → GTM GA4 이벤트 태그 → GA4.
   GTM 은 layout.tsx 의 <GoogleTagManager> 가 로드하고, 페이지뷰는 GTM 안의
   Google 태그가 수집한다. 이 모듈은 커스텀 이벤트만 담당한다.
   GTM 이 아직 로드되지 않았어도 dataLayer 큐에 쌓였다가 로드 후 처리된다.
   새 이벤트·파라미터를 추가하면 GTM 에도 트리거·태그·DLV 변수를 만든다
   (docs/plans/gtm-setup.md).

   ── 이름 규칙 (2026-09, 이 파일이 최초 정의) ──────────────
   전 도구 공통 접두사 `tool_` + 동사. 도구 구분은 이름이 아니라 `slug`
   파라미터로 한다. 도구가 늘어도 이벤트 이름은 늘지 않는다.

     tool_view      도구 페이지 진입
     tool_input     유효한 입력이 처음 들어옴
     tool_run       주요 실행 액션(CTA)
     tool_result    실행 결과 (성공 건수 포함)
     tool_error     실행 실패
     tool_download  결과 내려받기

   ── 보내지 않는 값 ────────────────────────────────────────
   파일명·이미지 내용·입력 텍스트·Object URL 처럼 사용자 파일이나 입력을
   식별할 수 있는 값은 어떤 파라미터로도 보내지 않는다. 크기 같은 수치는
   버킷(구간)으로 변환해 보낸다.
   ============================================================ */

export type AnalyticsParams = Record<string, string | number | boolean | undefined>;

type DataLayerWindow = Window & { dataLayer?: unknown[] };

/**
 * 커스텀 이벤트 전송. GTM 이 없는 환경(개발·차단됨)에서는 큐에만 쌓이고 아무 일도 없다.
 * 분석이 도구 동작을 막아서는 안 되므로 어떤 예외도 밖으로 던지지 않는다.
 */
export function trackEvent(name: string, params: AnalyticsParams = {}): void {
  if (typeof window === "undefined") return;
  try {
    const w = window as DataLayerWindow;
    const clean: AnalyticsParams = {};
    for (const [k, v] of Object.entries(params)) {
      if (v !== undefined) clean[k] = v;
    }
    w.dataLayer = w.dataLayer || [];
    w.dataLayer.push({ event: name, ...clean });
  } catch {
    // 분석 실패는 무시한다.
  }
}
