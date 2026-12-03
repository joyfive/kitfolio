// 화면 번들은 쓰지 않는다. 한국 음력 표 생성(scripts/gen-lunar-table.ts)과 테스트 전용.
declare module "lunar-javascript" {
  class Solar {
    static fromDate(date: Date): Solar;
    static fromYmd(year: number, month: number, day: number): Solar;
    getYear(): number;
    getMonth(): number;
    getDay(): number;
    getWeek(): number;
    getWeekInChinese(): string;
    getLunar(): Lunar;
    toYmd(): string;
  }

  class Lunar {
    static fromYmd(year: number, month: number, day: number): Lunar;
    getYear(): number;
    /** Negative value = intercalation (leap) month */
    getMonth(): number;
    getDay(): number;
    getSolar(): Solar;
    getYearInGanZhi(): string;
    getMonthInGanZhi(): string;
    getDayInGanZhi(): string;
    getYearShengXiao(): string;
  }

  /** 寿星 천문 계산 (app/lib/lunar/astro.ts 가 쓰는 함수만) */
  const ShouXingUtil: {
    msaLonT(w: number): number;
    saLonT(w: number): number;
    dtT(t: number): number;
  };

  export { Solar, Lunar, ShouXingUtil };
}
