/*
  한국 음력 표 생성: npm run gen:lunar-table

  · 음력 1900~2049년: korean-lunar-calendar (한국천문연구원 역서 기반 표, MIT) 에서 그대로 읽는다.
  · 음력 2050~2100년: 한국천문연구원 변환 서비스가 2050년까지만 제공하므로,
    app/lib/lunar/astro.ts 로 합삭·중기를 한국 표준시(UTC+9)로 판정해 계산한다.
    같은 계산이 1912~2049년(한국 표준시 UTC+9 · UTC+8:30 시기 포함)에서 위 표와
    모든 달의 초하루가 일치하는 것을 app/lib/lunar/__tests__ 가 검사한다.

  결과: app/lib/lunar/table.ts (화면은 이 표만 읽는다. 외부 라이브러리를 번들에 넣지 않는다)
*/
import { writeFileSync } from "node:fs";
import KoreanLunarCalendar from "korean-lunar-calendar";
import { lunarYearMonths, type LunarMonthSpan } from "../app/lib/lunar/astro.ts";

const FIRST = 1900;
const LAST = 2100;
const TABLE_UNTIL = 2049;

function epochDay(y: number, m: number, d: number): number {
  return Date.UTC(y, m - 1, d) / 86400000;
}

function libStart(y: number, m: number, leap: boolean): number | null {
  const c = new KoreanLunarCalendar();
  if (!c.setLunarDate(y, m, 1, leap)) return null;
  const s = c.getSolarCalendar();
  return epochDay(s.year, s.month, s.day);
}

/** 표 라이브러리에서 한 해의 달 목록 (윤달 포함, 순서대로) */
function libYear(y: number): LunarMonthSpan[] {
  const starts: { month: number; leap: boolean; start: number }[] = [];
  for (let m = 1; m <= 12; m++) {
    const s = libStart(y, m, false);
    if (s === null) throw new Error(`no ${y}-${m}`);
    starts.push({ month: m, leap: false, start: s });
    const l = libStart(y, m, true);
    if (l !== null) starts.push({ month: m, leap: true, start: l });
  }
  const next = libStart(y + 1, 1, false);
  if (next === null) throw new Error(`no ${y + 1}-1`);
  return starts.map((x, i) => ({
    year: y,
    ...x,
    days: (i + 1 < starts.length ? starts[i + 1].start : next) - x.start,
  }));
}

export function buildRows(): [number, number, number][] {
  const rows: [number, number, number][] = [];
  for (let y = FIRST; y <= LAST; y++) {
    const months = y <= TABLE_UNTIL ? libYear(y) : lunarYearMonths(y, 9);
    if (months[0].month !== 1 || months[0].leap) throw new Error(`year ${y} does not start at month 1`);
    const leapIdx = months.findIndex((x) => x.leap);
    const leapMonth = leapIdx < 0 ? 0 : months[leapIdx].month;
    let bits = 0;
    months.forEach((x, i) => {
      if (x.days !== 29 && x.days !== 30) throw new Error(`year ${y} month ${x.month} has ${x.days} days`);
      if (x.days === 30) bits |= 1 << i;
    });
    rows.push([months[0].start, leapMonth, bits]);
  }
  return rows;
}

if (process.argv[1] && process.argv[1].endsWith("gen-lunar-table.ts")) {
  const rows = buildRows();
  const body = rows.map((r) => `  [${r[0]}, ${r[1]}, ${r[2]}],`).join("\n");
  const out = `// 자동 생성 파일: npm run gen:lunar-table (scripts/gen-lunar-table.ts). 직접 고치지 않는다.
// 한국 음력 ${FIRST}~${LAST}년. 행 = [음력 1월 1일의 Unix epoch 일수, 윤달 번호(0 = 없음), 달 길이 비트(윤달 포함 순서, 1 = 30일)]
// ${FIRST}~${TABLE_UNTIL}년: 한국천문연구원 역서 기반 표(korean-lunar-calendar) · ${TABLE_UNTIL + 1}~${LAST}년: 합삭·중기를 한국 표준시로 계산
export const LUNAR_FIRST_YEAR = ${FIRST};
export const LUNAR_TABLE_SOURCE_UNTIL = ${TABLE_UNTIL};
export const LUNAR_YEARS: readonly (readonly [number, number, number])[] = [
${body}
];
`;
  writeFileSync(new URL("../app/lib/lunar/table.ts", import.meta.url), out);
  console.log(`wrote ${rows.length} years`);
}
