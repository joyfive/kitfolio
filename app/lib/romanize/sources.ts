/* ============================================================
   한글 로마자 변환기: 공식 출처 · 확인일

   변환 규칙은 국립국어원 어문 규범의 「국어의 로마자 표기법」
   (문화체육관광부 고시 제2014-42호, 2014. 12. 5.) 본문과 예시를 따른다.
   화면에 노출되는 출처는 이 파일이 단일 출처다 (content.ts 가 가져다 쓴다).
   ============================================================ */

/** 표기법 본문(제2장 표기 일람 · 제3장 표기상의 유의점)과 엔진 테스트 예시를 대조한 날짜 */
export const ROMANIZE_VERIFIED_AT = "2026-12-13";

/** 공식 출처: 기관 1차 자료만 */
export const ROMANIZE_SOURCES: {
  label: { ko: string; en: string };
  url: string;
}[] = [
  {
    label: {
      ko: "국립국어원 어문 규범 · 국어의 로마자 표기법 (문화체육관광부 고시 제2014-42호)",
      en: "National Institute of Korean Language · Romanization of Korean (Ministry of Culture, Sports and Tourism Notice No. 2014-42)",
    },
    url: "https://korean.go.kr/kornorms/regltn/regltnView.do?regltn_code=0004",
  },
];
