/*
  한국 음력 ↔ 양력 변환 (화면용, 외부 라이브러리 없음)
  데이터: ./table.ts (scripts/gen-lunar-table.ts 로 생성)
  지원 범위: 양력 1901-01-01 ~ 2100-12-31
*/
import { LUNAR_FIRST_YEAR, LUNAR_YEARS } from "./table";

export const SOLAR_MIN = { year: 1901, month: 1, day: 1 };
export const SOLAR_MAX = { year: 2100, month: 12, day: 31 };

const DAY_MS = 86400000;
const epochDay = (y: number, m: number, d: number) => Date.UTC(y, m - 1, d) / DAY_MS;
const MIN_DAY = epochDay(SOLAR_MIN.year, SOLAR_MIN.month, SOLAR_MIN.day);
const MAX_DAY = epochDay(SOLAR_MAX.year, SOLAR_MAX.month, SOLAR_MAX.day);

export type LunarDate = { year: number; month: number; day: number; leap: boolean };
export type SolarDate = { year: number; month: number; day: number; weekday: number };

type Month = { month: number; leap: boolean; start: number; days: number };

function yearRow(lunarYear: number) {
  return LUNAR_YEARS[lunarYear - LUNAR_FIRST_YEAR];
}

function monthsOf(lunarYear: number): Month[] | null {
  const row = yearRow(lunarYear);
  if (!row) return null;
  const [start, leapMonth, bits] = row;
  const count = leapMonth ? 13 : 12;
  const out: Month[] = [];
  let day = start;
  let num = 0;
  for (let i = 0; i < count; i++) {
    const leap = leapMonth > 0 && i === leapMonth;
    if (!leap) num++;
    const days = bits & (1 << i) ? 30 : 29;
    out.push({ month: num, leap, start: day, days });
    day += days;
  }
  return out;
}

function toSolar(day: number): SolarDate {
  const d = new Date(day * DAY_MS);
  return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate(), weekday: d.getUTCDay() };
}

/** 그해 그 달에 윤달이 있는가 */
export function hasLeapMonth(lunarYear: number, month: number): boolean {
  const row = yearRow(lunarYear);
  return !!row && row[1] === month;
}

/** 음력 달의 날 수 (29 또는 30). 없는 달이면 0 */
export function lunarMonthDays(lunarYear: number, month: number, leap: boolean): number {
  const m = monthsOf(lunarYear)?.find((x) => x.month === month && x.leap === leap);
  return m ? m.days : 0;
}

export type ConvertError = "outOfRange" | "invalidDate";

/** 양력 → 음력 */
export function solarToLunar(year: number, month: number, day: number): LunarDate | ConvertError {
  const d = new Date(Date.UTC(year, month - 1, day));
  if (d.getUTCFullYear() !== year || d.getUTCMonth() !== month - 1 || d.getUTCDate() !== day) return "invalidDate";
  const n = d.getTime() / DAY_MS;
  if (n < MIN_DAY || n > MAX_DAY) return "outOfRange";
  let y = year;
  while (yearRow(y) && yearRow(y)[0] > n) y--;
  const months = monthsOf(y);
  if (!months) return "outOfRange";
  for (const m of months) {
    if (n < m.start + m.days) return { year: y, month: m.month, day: n - m.start + 1, leap: m.leap };
  }
  return "outOfRange";
}

/** 음력 → 양력 */
export function lunarToSolar(year: number, month: number, day: number, leap: boolean): SolarDate | ConvertError {
  const months = monthsOf(year);
  if (!months) return "outOfRange";
  const m = months.find((x) => x.month === month && x.leap === leap);
  if (!m || day < 1 || day > m.days) return "invalidDate";
  const n = m.start + day - 1;
  if (n < MIN_DAY || n > MAX_DAY) return "outOfRange";
  return toSolar(n);
}

export const isError = <T>(r: T | ConvertError): r is ConvertError => typeof r === "string";

const GAN = ["甲", "乙", "丙", "丁", "戊", "己", "庚", "辛", "壬", "癸"];
const ZHI = ["子", "丑", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥"];

/** 음력 연도의 간지 (한자) 와 띠 번호 (0 = 쥐) */
export function yearGanzhi(lunarYear: number): { ganzhi: string; animal: number } {
  const g = (((lunarYear - 4) % 10) + 10) % 10;
  const z = (((lunarYear - 4) % 12) + 12) % 12;
  return { ganzhi: GAN[g] + ZHI[z], animal: z };
}
