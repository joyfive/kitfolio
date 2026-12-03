/* ============================================================
   유연근무 잔여시간 계산기: 공휴일 표(app/lib/holidays.ts)의 공식 출처 · 확인일
   화면에 노출되는 출처는 이 파일이 단일 출처다 (content.ts 가 가져다 쓴다).
   ============================================================ */

/** 공휴일 표를 법령 원문과 마지막으로 대조한 날짜 */
export const FLEXWORK_VERIFIED_AT = "2026-12-03";

/** 공식 출처: 기관 1차 자료만 */
export const FLEXWORK_SOURCES: {
  label: { ko: string; en: string };
  url: string;
}[] = [
  {
    label: {
      ko: "국가법령정보센터 · 관공서의 공휴일에 관한 규정 (2026. 4. 30. 개정: 노동절·제헌절 공휴일, 선거일·대체공휴일)",
      en: "Korean Law Information Center · Regulations on Holidays of Government Offices (amended 30 April 2026: Labour Day, Constitution Day, election days, substitute holidays)",
    },
    url: "https://www.law.go.kr/법령/관공서의공휴일에관한규정",
  },
  {
    label: {
      ko: "국가법령정보센터 · 공직선거법 제34조 (임기만료 선거의 선거일)",
      en: "Korean Law Information Center · Public Official Election Act, Art. 34 (election day for regular elections)",
    },
    url: "https://www.law.go.kr/법령/공직선거법/제34조",
  },
];
