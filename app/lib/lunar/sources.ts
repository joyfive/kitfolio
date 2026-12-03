/* ============================================================
   음력 양력 변환기: 공식 출처 · 검증일

   변환 표는 1901~2050년을 한국천문연구원 역서 기반 표로, 2051~2100년을
   합삭·중기의 한국 표준시 판정으로 만든다 (scripts/gen-lunar-table.ts).
   화면에 노출되는 출처는 이 파일이 단일 출처다 (content.ts 가 가져다 쓴다).
   ============================================================ */

/** 한국천문연구원 음양력 변환 결과와 표본을 대조한 날짜 (app/lib/lunar/__tests__) */
export const LUNAR_VERIFIED_AT = "2026-12-03";

/** 공식 출처: 기관 1차 자료만 */
export const LUNAR_SOURCES: {
  label: { ko: string; en: string };
  url: string;
}[] = [
  {
    label: {
      ko: "한국천문연구원 천문우주지식정보 · 음양력 변환 (양력 2050년 12월 31일까지)",
      en: "Korea Astronomy and Space Science Institute · Lunar and solar calendar conversion (through 31 December 2050)",
    },
    url: "https://astro.kasi.re.kr/life/pageView/8",
  },
];
