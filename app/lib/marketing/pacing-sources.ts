/* ============================================================
   광고 예산 페이싱 계산기: 공식 출처 · 확인일
   화면에 노출되는 출처는 이 파일이 단일 출처다 (content.ts 가 가져다 쓴다).
   ============================================================ */

/** 플랫폼 문서와 마지막으로 대조한 날짜 */
export const PACING_VERIFIED_AT = "2026-12-03";

/** 공식 출처: 플랫폼 공식 고객센터 문서만 */
export const PACING_SOURCES: {
  label: { ko: string; en: string };
  url: string;
}[] = [
  {
    label: {
      ko: "Google Ads 고객센터 · 초과게재 및 평균 일일 예산에 대한 정보 (하루 최대 2배, 월 30.4배 이하)",
      en: "Google Ads Help · About overdelivery and average daily budgets (up to 2x a day, at most 30.4x a month)",
    },
    url: "https://support.google.com/google-ads/answer/1704443",
  },
];
